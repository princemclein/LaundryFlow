const router = require("express").Router();
const { statuses, listOrders, orderDetails } = require("./orderQueries");

class OrderError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

async function transaction(pool, work) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const result = await work(db);
    await db.query("COMMIT");
    return result;
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
}

function validId(id) {
  return ["number", "string"].includes(typeof id) && /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
}

async function addPayment(db, orderId, amount, method) {
  const { parseStaffPaymentAmount } = await import("../../src/staff/utils/staffOrderPayment.js");
  const value = parseStaffPaymentAmount(amount);
  if (!value || !["Cash", "GCash"].includes(method)) {
    throw new OrderError("Enter a valid payment amount and method.");
  }
  const { rows } = await db.query(
    `INSERT INTO public.payments (order_id, amount_paid, payment_method)
     SELECT order_id, $2, $3 FROM public.order_payment_summary
     WHERE order_id = $1 AND outstanding_balance >= $2 RETURNING payment_id`,
    [orderId, value, method.toLowerCase()],
  );
  if (!rows.length) throw new OrderError("Payment exceeds the outstanding balance.", 409);
}

router.get("/", async (req, res) => {
  res.json({ orders: await listOrders(req.app.locals.db) });
});

router.get("/:number", async (req, res) => {
  const order = await orderDetails(req.app.locals.db, req.params.number);
  if (!order) throw new OrderError("Order not found.", 404);
  res.json(order);
});

router.post("/", async (req, res) => {
  const { isValidOrderQuantity } = await import("../../src/staff/utils/orderCalculations.js");
  if (req.account.role !== "staff") return res.status(403).json({ message: "Sign in as staff to receive orders." });
  const staffId = req.account.id;
  const { customerId, items, estimatedCompletion, amountPaid = 0, paymentMethod } = req.body ?? {};
  if (!validId(customerId) || !validId(staffId)) throw new OrderError("Select a customer.");
  if (!Array.isArray(items) || !items.length || items.some((item) => !validId(item?.serviceId))
    || new Set(items.map((item) => String(item.serviceId))).size !== items.length) {
    throw new OrderError("Choose at least one service and add each service only once.");
  }
  if (estimatedCompletion != null && (typeof estimatedCompletion !== "string"
    || !/^\d{4}-\d{2}-\d{2}$/.test(estimatedCompletion))) throw new OrderError("Invalid completion date.");

  const saved = await transaction(req.app.locals.db, async (db) => {
    const services = await db.query(
      `SELECT service_id, price, pricing_unit FROM public.services
       WHERE is_active AND service_id = ANY($1::bigint[]) FOR SHARE`,
      [items.map((item) => item.serviceId)],
    );
    const catalog = new Map(services.rows.map((s) => [String(s.service_id), s]));
    for (const item of items) {
      const service = catalog.get(String(item.serviceId));
      if (!service || Number(service.price) !== item.price || service.pricing_unit !== item.unit) {
        throw new OrderError("Services or prices changed. Refresh and review the order.", 409);
      }
      if (!isValidOrderQuantity(item.quantity, service.pricing_unit)) throw new OrderError("Invalid service quantity.");
    }
    const { rows: [order] } = await db.query(
      `INSERT INTO public.orders (customer_id, staff_id, estimated_completion_at)
       SELECT c.customer_id, s.staff_id, $3::date::timestamp AT TIME ZONE 'Asia/Manila'
       FROM public.customers c CROSS JOIN public.staff s
       WHERE c.customer_id = $1 AND s.staff_id = $2 AND s.is_active
       AND ($3::date IS NULL OR $3::date >= (now() AT TIME ZONE 'Asia/Manila')::date)
       FOR SHARE OF s RETURNING order_id, tracking_number`,
      [customerId, staffId, estimatedCompletion],
    );
    if (!order) throw new OrderError("Check the customer, active staff member and completion date.");
    await db.query(
      `INSERT INTO public.order_items (order_id, service_id, quantity)
       SELECT $1, service_id, quantity FROM unnest($2::bigint[], $3::numeric[]) AS items(service_id, quantity)`,
      [order.order_id, items.map((i) => i.serviceId), items.map((i) => i.quantity)],
    );
    await db.query(
      `INSERT INTO public.order_status_history (order_id, new_status, staff_id) VALUES ($1, 'received', $2)`,
      [order.order_id, staffId],
    );
    if (amountPaid !== 0) await addPayment(db, order.order_id, amountPaid, paymentMethod);
    return orderDetails(db, order.tracking_number);
  });
  res.status(201).json(saved);
});

async function changeOrder(req, res, change) {
  const { number } = req.params;
  const saved = await transaction(req.app.locals.db, async (db) => {
    const { rows: [order] } = await db.query(
      "SELECT order_id, status FROM public.orders WHERE tracking_number = $1 FOR UPDATE", [number],
    );
    if (!order) throw new OrderError("Order not found.", 404);
    if (order.status === "cancelled") throw new OrderError("Order already cancelled.", 409);
    const { rows: [balance] } = await db.query(
      "SELECT outstanding_balance FROM public.order_payment_summary WHERE order_id = $1", [order.order_id],
    );
    if (req.body?.balance !== Number(balance.outstanding_balance) || req.body?.previousStatus !== statuses[order.status]) {
      throw new OrderError("Order changed. Refresh and review the latest details.", 409);
    }
    await change(db, order);
    return orderDetails(db, number);
  });
  res.json(saved);
}

router.post("/:number/payments", (req, res) => changeOrder(req, res, (db, order) =>
  addPayment(db, order.order_id, req.body.amount, req.body.method)));

router.patch("/:number/status", (req, res) => changeOrder(req, res, async (db, order) => {
  const next = Object.keys(statuses).find((key) => statuses[key] === req.body.status);
  if (!next || next === order.status || order.status === "released") throw new OrderError("Invalid status change.");
  if (next === "released" && (order.status !== "ready_for_pickup"
    || (req.body.balance > 0 && req.body.confirmBalance !== true))) {
    throw new OrderError("Mark the order ready for pickup and confirm any unpaid balance before release.");
  }
  await db.query(
    `UPDATE public.orders SET status = $1::public.order_status, picked_up_at = CASE WHEN $1::public.order_status = 'released' THEN now() END
     WHERE order_id = $2`, [next, order.order_id],
  );
  await db.query(
    `INSERT INTO public.order_status_history (order_id, previous_status, new_status, staff_id, admin_id)
     VALUES ($1, $2, $3, $4, $5)`,
    [order.order_id, order.status, next, req.account.role === "staff" ? req.account.id : null,
      req.account.role === "admin" ? req.account.id : null],
  );
}));

router.use((error, req, res, next) => {
  if (error instanceof OrderError) return res.status(error.status).json({ message: error.message });
  if (["22003", "22008", "22007"].includes(error.code)) {
    return res.status(400).json({ message: "Check the order quantities, total and completion date." });
  }
  next(error);
});

module.exports = router;

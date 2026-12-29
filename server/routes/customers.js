const router = require("express").Router();

const fields = `customer_id AS id, full_name AS name, coalesce(phone_number, '') AS "phoneNumber"`;
const summary = `SELECT ${fields}, created_at AS "dateRegistered",
    coalesce(t.orders, 0)::int AS "totalOrders", coalesce(t.spent, 0) AS "totalSpent"
  FROM public.customers c
  LEFT JOIN (
    SELECT o.customer_id, count(*) AS orders, sum(p.total_paid) AS spent
    FROM public.orders o JOIN public.order_payment_summary p USING (order_id)
    GROUP BY o.customer_id
  ) t USING (customer_id)`;

router.param("id", (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(400).json({ message: "Invalid customer ID." });
  }
  next();
});

router.get("/", async (req, res) => {
  const query = req.query.selection === "true"
    ? `SELECT ${fields} FROM public.customers ORDER BY full_name, customer_id`
    : `${summary} ORDER BY customer_id DESC`;
  const { rows } = await req.app.locals.db.query(query);
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const db = req.app.locals.db;
  const params = [req.params.id];
  const { rows } = await db.query(`${summary} WHERE customer_id = $1`, params);
  if (!rows.length) return res.status(404).json({ message: "Customer not found." });
  const history = await db.query(
    `SELECT o.tracking_number AS "trackingNumber", o.received_at AS "dateReceived",
      o.total_amount AS "totalAmount", initcap(replace(o.status::text, '_', ' ')) AS "orderStatus",
      string_agg(s.service_name, ', ' ORDER BY i.order_item_id) AS services
     FROM public.orders o
     LEFT JOIN public.order_items i USING (order_id)
     LEFT JOIN public.services s USING (service_id)
     WHERE o.customer_id = $1 GROUP BY o.order_id ORDER BY o.received_at DESC`,
    params,
  );
  res.json({ ...rows[0], orders: history.rows });
});

async function saveCustomer(req, res) {
  const { normalizePhone, validateCustomerForm } = await import("../../src/utils/validateCustomerForm.js");
  const { name, phoneNumber } = req.body ?? {};
  const errors = validateCustomerForm({ name, phoneNumber });
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Check the customer details.", errors });
  }
  const { id } = req.params;
  const db = req.app.locals.db;
  const values = [name.trim(), normalizePhone(phoneNumber)];
  const { rows } = id
    ? await db.query(
      `UPDATE public.customers SET full_name = $1, phone_number = $2
       WHERE customer_id = $3 RETURNING ${fields}`, [...values, id],
    )
    : await db.query(
      `INSERT INTO public.customers (full_name, phone_number) VALUES ($1, $2) RETURNING ${fields}`,
      values,
    );
  if (!rows.length) return res.status(404).json({ message: "Customer not found." });
  res.status(id ? 200 : 201).json(rows[0]);
}

router.post("/", saveCustomer);
router.put("/:id", saveCustomer);
module.exports = router;

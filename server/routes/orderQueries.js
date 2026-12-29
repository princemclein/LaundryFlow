
const statuses = {
  received: "Received", washing: "Washing", drying: "Drying",
  folding_packaging: "Folding and Packaging", ready_for_pickup: "Ready for Pickup",
  released: "Released", on_hold: "On Hold", cancelled: "Cancelled",
};
const methods = { cash: "Cash", gcash: "GCash", bank_transfer: "Bank Transfer", other: "Other" };
const dates = new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", dateStyle: "medium" });
const amounts = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });

const overview = `o.tracking_number AS "trackingNumber", o.status, o.received_at,
  to_char(o.received_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD') AS "receivedAt",
  o.estimated_completion_at, o.total_amount, p.total_paid, p.outstanding_balance, p.payment_status`;
const source = `FROM public.orders o JOIN public.order_payment_summary p USING (order_id)`;
const privateSource = `${source} JOIN public.customers c USING (customer_id)`;

function formatOrder(row) {
  return {
    trackingNumber: row.trackingNumber, orderStatus: statuses[row.status],
    receivedAt: row.receivedAt, dateReceived: dates.format(new Date(row.received_at)),
    estimatedCompletion: row.estimated_completion_at && dates.format(new Date(row.estimated_completion_at)),
    totalAmount: amounts.format(row.total_amount),
    paymentStatus: { paid: "Paid", partially_paid: "Partially Paid", unpaid: "Unpaid" }[row.payment_status],
    totalAmountValue: Number(row.total_amount), amountPaidValue: Number(row.total_paid),
    outstandingBalance: Number(row.outstanding_balance),
  };
}

async function listOrders(db) {
  const { rows } = await db.query(
    `SELECT ${overview}, c.full_name AS customer ${privateSource} ORDER BY o.received_at DESC`,
  );
  return rows.map((row) => ({ ...formatOrder(row), customer: row.customer }));
}

async function trackOrder(db, number) {
  const { rows } = await db.query(
    `SELECT ${overview} ${source} WHERE o.tracking_number = $1`, [number],
  );
  return rows[0] && formatOrder(rows[0]);
}

async function orderDetails(db, number) {
  const { pricingUnits } = await import("../../src/utils/validateServiceForm.js");
  const { rows: [row] } = await db.query(
    `SELECT ${overview}, o.order_id, c.full_name, c.phone_number, o.picked_up_at,
      s.full_name AS receiver
     ${privateSource} JOIN public.staff s USING (staff_id)
     WHERE o.tracking_number = $1`, [number],
  );
  if (!row) return null;
  const id = [row.order_id];
  const items = await db.query(
    `SELECT s.service_name, s.pricing_unit, i.quantity, i.unit_price, i.subtotal
     FROM public.order_items i JOIN public.services s USING (service_id)
     WHERE i.order_id = $1 ORDER BY i.order_item_id`, id,
  );
  const payments = await db.query(
    `SELECT amount_paid, payment_method, payment_reference, paid_at
     FROM public.payments WHERE order_id = $1 ORDER BY payment_id DESC`, id,
  );
  const history = await db.query(
    `SELECT h.previous_status, h.new_status, h.changed_at, coalesce(s.full_name, a.full_name) AS actor
     FROM public.order_status_history h LEFT JOIN public.staff s USING (staff_id)
     LEFT JOIN public.admins a USING (admin_id)
     WHERE h.order_id = $1 ORDER BY h.status_history_id DESC`, id,
  );
  return {
    ...formatOrder(row), customer: row.full_name, phoneNumber: row.phone_number,
    receiver: row.receiver, actualPickupDate: row.picked_up_at,
    services: items.rows.map((i) => ({
      name: i.service_name, pricingUnit: pricingUnits[i.pricing_unit], quantity: Number(i.quantity),
      unitPrice: amounts.format(i.unit_price), subtotal: amounts.format(i.subtotal),
    })),
    paymentRecords: payments.rows.map((p) => ({
      amount: Number(p.amount_paid), method: methods[p.payment_method],
      reference: p.payment_reference, paidAt: p.paid_at,
    })),
    statusHistory: history.rows.map((h) => ({
      previousStatus: statuses[h.previous_status], newStatus: statuses[h.new_status],
      changedAt: h.changed_at, actor: h.actor,
    })),
  };
}

async function listPayments(db) {
  // Aggregate balances separately so split payments don't multiply an order's balance.
  const { rows: [row] } = await db.query(`
    SELECT coalesce(sum(p.amount_paid), 0) AS received,
      (SELECT coalesce(sum(b.outstanding_balance), 0)
       FROM public.order_payment_summary b JOIN public.orders o USING (order_id)
       WHERE o.status <> 'cancelled') AS outstanding,
      coalesce(json_agg(json_build_object(
        'id', p.payment_id::text, 'reference', p.payment_reference,
        'trackingNumber', o.tracking_number, 'customer', c.full_name,
        'amount', p.amount_paid, 'method', p.payment_method, 'paidAt', p.paid_at,
        'paymentDate', to_char(p.paid_at AT TIME ZONE 'Asia/Manila', 'YYYY-MM-DD')
      ) ORDER BY p.paid_at DESC, p.payment_id DESC), '[]') AS payments
    FROM public.payments p JOIN public.orders o USING (order_id)
    JOIN public.customers c USING (customer_id)
  `);
  return {
    totalReceived: Number(row.received),
    outstandingBalance: Number(row.outstanding),
    payments: row.payments.map((payment) => ({ ...payment, method: methods[payment.method] })),
  };
}

module.exports = { statuses, listOrders, trackOrder, orderDetails, listPayments };

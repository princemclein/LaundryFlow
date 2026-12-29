const router = require("express").Router();
const { statuses } = require("./orderQueries");

function statusCounts(counts) {
  return Object.fromEntries(Object.entries(statuses).map(([key, label]) => [label, counts?.[key] ?? 0]));
}

async function recentActivity(db, limit) {
  const { rows } = await db.query(`
    SELECT o.tracking_number AS "trackingNumber", events.* FROM (
      SELECT order_id, changed_at AS "occurredAt", new_status AS status, null::numeric AS amount,
        status_history_id AS id FROM public.order_status_history
      UNION ALL
      SELECT order_id, paid_at, null, amount_paid, payment_id FROM public.payments
    ) events JOIN public.orders o USING (order_id)
    ORDER BY "occurredAt" DESC, amount NULLS LAST, id DESC LIMIT $1`, [limit]);
  return rows.map((row) => ({
    trackingNumber: row.trackingNumber, occurredAt: row.occurredAt,
    status: statuses[row.status], amount: row.amount,
  }));
}

router.get("/dashboard", async (req, res) => {
  const db = req.app.locals.db;
  if (req.query.view === "activity") return res.json({ activity: await recentActivity(db, null) });

  const staff = req.query.view === "staff";
  const { rows: [summary] } = await db.query(`
    WITH shop AS (SELECT (now() AT TIME ZONE 'Asia/Manila')::date AS today),
    records AS (
      SELECT o.*, p.outstanding_balance, c.full_name
      FROM public.orders o JOIN public.order_payment_summary p USING (order_id)
      JOIN public.customers c USING (customer_id)
    ), attention AS (
      SELECT tracking_number AS "trackingNumber", full_name AS customer, status,
        to_char(received_at AT TIME ZONE 'Asia/Manila', 'Mon DD, YYYY') AS "dateReceived",
        to_char(estimated_completion_at AT TIME ZONE 'Asia/Manila', 'Mon DD, YYYY') AS "estimatedCompletion",
        outstanding_balance AS balance, received_at
      FROM records WHERE status IN ('received', 'on_hold', 'ready_for_pickup')
        OR (NOT $1::boolean AND status <> 'cancelled' AND outstanding_balance > 0)
      ORDER BY received_at, order_id LIMIT $2
    )
    SELECT count(*) FILTER (WHERE status NOT IN ('released','cancelled'))::int AS active,
      count(*) FILTER (WHERE (received_at AT TIME ZONE 'Asia/Manila')::date = shop.today)::int AS "receivedToday",
      coalesce(sum(outstanding_balance) FILTER (WHERE status <> 'cancelled'), 0) AS outstanding,
      (SELECT coalesce(sum(amount_paid), 0) FROM public.payments, shop
       WHERE (paid_at AT TIME ZONE 'Asia/Manila')::date = shop.today) AS sales,
      (SELECT json_object_agg(status, n) FROM (SELECT status, count(*) n FROM records GROUP BY status) counts) AS counts,
      (SELECT json_agg(attention ORDER BY received_at, "trackingNumber") FROM attention) AS attention
    FROM records, shop`, [staff, req.query.view === "attention" || staff ? null : 5]);
  summary.sales = Number(summary.sales);
  summary.outstanding = Number(summary.outstanding);
  summary.counts = statusCounts(summary.counts);
  summary.attention = (summary.attention ?? []).map((row) => ({ ...row, status: statuses[row.status] }));
  if (req.query.view !== "attention") summary.activity = await recentActivity(db, 5);
  if (staff) {
    const { counts, receivedToday, attention, activity } = summary;
    return res.json({ counts, receivedToday, attention, activity });
  }
  res.json(summary);
});

function validDate(value) {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

router.get("/reports", async (req, res) => {
  const { range = "month", start, end, page = "1", pageSize = "5" } = req.query;
  if (typeof page !== "string" || !/^[1-9]\d{0,8}$/.test(page) || !["5", "10", "20", "50"].includes(pageSize)) {
    return res.status(400).json({ message: "Choose a valid sales page and page size." });
  }
  if (!["today", "week", "month", "custom"].includes(range)
    || (range === "custom" && (!validDate(start) || !validDate(end) || start > end))) {
    return res.status(400).json({ message: "Choose a valid report date range." });
  }
  const { rows: [report] } = await req.app.locals.db.query(`
    WITH shop AS (SELECT (now() AT TIME ZONE 'Asia/Manila')::date AS today),
    dates AS (
      SELECT CASE $1 WHEN 'custom' THEN $2::date WHEN 'today' THEN today
        ELSE date_trunc($1, today::timestamp)::date END AS first_day,
        CASE WHEN $1 = 'custom' THEN $3::date ELSE today END AS last_day FROM shop
    ), period AS (
      SELECT first_day::timestamp AT TIME ZONE 'Asia/Manila' AS since,
        (last_day + 1)::timestamp AT TIME ZONE 'Asia/Manila' AS until FROM dates
    ), orders_in_range AS (
      SELECT o.order_id, o.status, p.outstanding_balance
      FROM public.orders o JOIN public.order_payment_summary p USING (order_id), period
      WHERE o.received_at >= since AND o.received_at < until
    ), sales AS (
      SELECT p.payment_id, p.payment_reference, p.paid_at, p.amount_paid, o.tracking_number,
        (p.paid_at AT TIME ZONE 'Asia/Manila')::date AS day
      FROM public.payments p JOIN public.orders o USING (order_id), period
      WHERE p.paid_at >= since AND p.paid_at < until
    ), services AS (
      SELECT s.service_name AS name, count(DISTINCT i.order_id) AS orders, sum(i.subtotal) AS billed
      FROM orders_in_range o JOIN public.order_items i USING (order_id)
      JOIN public.services s USING (service_id) WHERE o.status <> 'cancelled'
      GROUP BY s.service_id
    ), sale_count AS (
      SELECT count(*)::int AS total FROM sales
    ), recent AS (
      SELECT coalesce(nullif(payment_reference, ''), payment_id::text) AS reference,
        tracking_number AS "trackingNumber", paid_at AS "paidAt", amount_paid AS amount, payment_id::text AS id
      FROM sales ORDER BY paid_at DESC, payment_id DESC
      LIMIT $4 OFFSET LEAST($5::bigint, (SELECT ((total - 1) / $4::bigint) * $4 FROM sale_count))
    )
    SELECT count(*)::int AS orders, count(*) FILTER (WHERE status = 'released')::int AS completed,
      coalesce(sum(outstanding_balance) FILTER (WHERE status <> 'cancelled'), 0) AS outstanding,
      (SELECT coalesce(sum(amount_paid), 0) FROM sales) AS sales,
      (SELECT total FROM sale_count) AS "saleCount",
      (SELECT json_object_agg(status, n) FROM (SELECT status, count(*) n FROM orders_in_range GROUP BY status) counts) AS counts,
      (SELECT json_agg(d ORDER BY day) FROM (SELECT day, sum(amount_paid) AS amount FROM sales GROUP BY day) d) AS daily,
      (SELECT json_agg(services ORDER BY billed DESC, name) FROM services) AS services,
      (SELECT json_agg(recent ORDER BY "paidAt" DESC, id::bigint DESC) FROM recent) AS recent
    FROM orders_in_range`, [range, range === "custom" ? start : null, range === "custom" ? end : null,
      Number(pageSize), (Number(page) - 1) * Number(pageSize)]);
  const pageCount = Math.max(1, Math.ceil(report.saleCount / Number(pageSize)));
  res.json({ ...report, page: Math.min(Number(page), pageCount), pageCount, pageSize: Number(pageSize),
    sales: Number(report.sales), outstanding: Number(report.outstanding),
    counts: statusCounts(report.counts), daily: report.daily ?? [],
    services: report.services ?? [], recent: report.recent ?? [] });
});

module.exports = router;

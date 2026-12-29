const router = require("express").Router();
const loadServiceForm = () => import("../../src/utils/validateServiceForm.js");

const fields = `service_id AS id, service_name AS name, coalesce(description, '') AS description,
  price, pricing_unit, is_active AS "isAvailable"`;

function formatService({ pricing_unit, price, ...service }, pricingUnits) {
  return { ...service, price: Number(price), pricingUnit: pricingUnits[pricing_unit] };
}

async function sendService(res, row, status = 200) {
  if (!row) return res.status(404).json({ message: "Service not found." });
  const { pricingUnits } = await loadServiceForm();
  res.status(status).json(formatService(row, pricingUnits));
}

router.param("id", (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(400).json({ message: "Invalid service ID." });
  }
  next();
});

router.get("/", async (req, res) => {
  const filter = req.query.available === "true" ? "WHERE is_active" : "";
  const { rows } = await req.app.locals.db.query(
    `SELECT ${fields} FROM public.services ${filter} ORDER BY service_id DESC`,
  );
  const { pricingUnits } = await loadServiceForm();
  res.json(rows.map(row => formatService(row, pricingUnits)));
});

router.get("/:id", async (req, res) => {
  const { rows } = await req.app.locals.db.query(
    `SELECT ${fields} FROM public.services WHERE service_id = $1`, [req.params.id],
  );
  return sendService(res, rows[0]);
});

async function saveService(req, res) {
  const { pricingUnits, validateServiceForm } = await loadServiceForm();
  const { name, description, price, pricingUnit, isAvailable } = req.body ?? {};
  const errors = validateServiceForm({ name, description, price, pricingUnit, isAvailable });
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Check the service details.", errors });
  }

  const { id } = req.params;
  const unit = Object.keys(pricingUnits).find((key) => pricingUnits[key] === pricingUnit);
  const values = [name.trim(), description.trim(), Number(price), unit, isAvailable];
  const { rows } = id
    ? await req.app.locals.db.query(
      `UPDATE public.services SET service_name = $1, description = $2, price = $3,
        pricing_unit = $4, is_active = coalesce($5, is_active)
        WHERE service_id = $6 RETURNING ${fields}`,
      [...values, id],
    )
    : await req.app.locals.db.query(
      `INSERT INTO public.services (service_name, description, price, pricing_unit, is_active)
        VALUES ($1, $2, $3, $4, coalesce($5, true)) RETURNING ${fields}`,
      values,
    );
  return sendService(res, rows[0], id ? 200 : 201);
}

router.post("/", saveService);
router.put("/:id", saveService);
router.patch("/:id/availability", async (req, res) => {
  const { isAvailable } = req.body ?? {};
  if (typeof isAvailable !== "boolean") {
    return res.status(400).json({ message: "Choose available or unavailable." });
  }
  const { rows } = await req.app.locals.db.query(
    `UPDATE public.services SET is_active = $1 WHERE service_id = $2 RETURNING ${fields}`,
    [isAvailable, req.params.id],
  );
  return sendService(res, rows[0]);
});

module.exports = router;

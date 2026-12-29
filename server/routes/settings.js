const router = require("express").Router();

const businessFields = `shop_name AS "shopName", contact_number AS "contactNumber",
  business_email AS "businessEmail", business_address AS "businessAddress",
  pickup_instructions AS "pickupInstructions"`;

router.get("/", async (req, res) => {
  const { rows } = await req.app.locals.db.query(
    `SELECT ${businessFields}, operating_hours AS "operatingHours"
     FROM public.business_settings WHERE id = 1`,
  );
  res.json(rows[0] ?? null);
});

router.put("/business", async (req, res) => {
  const { validateBusinessInfo } = await import("../../src/utils/validateSettings.js");
  const data = req.body ?? {};
  const errors = validateBusinessInfo(data);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Check the business information.", errors });
  }
  const { rows } = await req.app.locals.db.query(
    `INSERT INTO public.business_settings
       (shop_name, contact_number, business_email, business_address, pickup_instructions)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (id) DO UPDATE SET
       shop_name = excluded.shop_name, contact_number = excluded.contact_number,
       business_email = excluded.business_email, business_address = excluded.business_address,
       pickup_instructions = excluded.pickup_instructions
     RETURNING ${businessFields}`,
    [data.shopName.trim(), data.contactNumber.trim(), data.businessEmail.trim(),
      data.businessAddress.trim(), data.pickupInstructions?.trim() || null],
  );
  res.json(rows[0]);
});

router.put("/hours", async (req, res) => {
  const { daysOfWeek, validateOperatingHours } = await import("../../src/utils/validateSettings.js");
  const hours = req.body ?? {};
  if (Object.keys(hours).length !== 7 || !daysOfWeek.every((day) => Object.hasOwn(hours, day))) {
    return res.status(400).json({ message: "Include all seven days of the week." });
  }
  const errors = validateOperatingHours(hours);
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Check the operating hours.", errors });
  }
  const schedule = {};
  for (const day of daysOfWeek) {
    const { enabled, openingTime, closingTime } = hours[day];
    schedule[day] = enabled
      ? { enabled, openingTime, closingTime }
      : { enabled, openingTime: "", closingTime: "" };
  }
  const { rows } = await req.app.locals.db.query(
    "UPDATE public.business_settings SET operating_hours = $1 WHERE id = 1 RETURNING operating_hours",
    [schedule],
  );
  if (!rows.length) return res.status(409).json({ message: "Save business information first." });
  res.json(rows[0].operating_hours);
});

module.exports = router;

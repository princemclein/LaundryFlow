const router = require("express").Router();
const { validateStaffForm } = require("../../src/utils/validateStaffForm.js");

const fields = `staff_id AS id, full_name AS name, coalesce(email, '') AS email,
  CASE WHEN is_active THEN 'Active' ELSE 'Deactivated' END AS status,
  created_at AS "dateAdded"`;

router.param("id", (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(400).json({ message: "Invalid staff ID." });
  }
  next();
});

router.get("/", async (req, res) => {
  const result = await req.app.locals.db.query(
    req.query.selection === "true"
      ? "SELECT staff_id AS id, full_name AS name FROM public.staff WHERE is_active ORDER BY full_name"
      : `SELECT ${fields} FROM public.staff ORDER BY staff_id DESC`,
  );
  res.json(result.rows);
});

async function saveStaff(req, res) {
  const { name, email } = req.body ?? {};
  const errors = validateStaffForm({ name, email });
  if (Object.keys(errors).length) {
    return res.status(400).json({ message: "Check the name and email address.", errors });
  }

  const { id } = req.params;
  const values = [name.trim(), email.trim()];
  try {
    const result = id
      ? await req.app.locals.db.query(
        `UPDATE public.staff SET full_name = $1, email = $2 WHERE staff_id = $3 RETURNING ${fields}`,
        [...values, id],
      )
      : await req.app.locals.db.query(
        `INSERT INTO public.staff (full_name, email) VALUES ($1, $2) RETURNING ${fields}`,
        values,
      );
    if (!result.rows.length) return res.status(404).json({ message: "Staff member not found." });
    res.status(id ? 200 : 201).json(result.rows[0]);
  } catch (error) {
    if (error.code !== "23505" || error.constraint !== "staff_email_unique") throw error;
    const message = "This email address already belongs to a staff member.";
    res.status(409).json({ message, errors: { email: message } });
  }
}

router.post("/", saveStaff);
router.put("/:id", saveStaff);
router.patch("/:id/status", async (req, res) => {
  const { isActive } = req.body ?? {};
  if (typeof isActive !== "boolean") {
    return res.status(400).json({ message: "Choose active or deactivated." });
  }
  const result = await req.app.locals.db.query(
    `UPDATE public.staff SET is_active = $1 WHERE staff_id = $2 RETURNING ${fields}`,
    [isActive, req.params.id],
  );
  if (!result.rows.length) return res.status(404).json({ message: "Staff member not found." });
  res.json(result.rows[0]);
});

module.exports = router;

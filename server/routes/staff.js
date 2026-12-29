const router = require("express").Router();

const fields = `staff_id AS id, full_name AS name, coalesce(email, '') AS email,
  CASE WHEN is_active THEN 'Active' ELSE 'Deactivated' END AS status,
  auth_user_id IS NOT NULL AS linked, created_at AS "dateAdded",
  EXISTS (SELECT FROM auth.users u WHERE u.id = staff.auth_user_id AND u.deleted_at IS NULL AND u.email_confirmed_at IS NOT NULL) AS confirmed`;

router.param("id", (req, res, next, id) => {
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(400).json({ message: "Invalid staff ID." });
  }
  next();
});

router.get("/", async (req, res) => {
  const result = await req.app.locals.db.query(
    `SELECT ${fields} FROM public.staff ORDER BY staff_id DESC`,
  );
  res.json(result.rows);
});

async function saveStaff(req, res) {
  const { validateStaffForm } = await import("../../src/utils/validateStaffForm.js");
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
        `UPDATE public.staff SET full_name = $1, email = $2 WHERE staff_id = $3 AND (auth_user_id IS NULL OR lower(email) = lower($2)) RETURNING ${fields}`,
        [...values, id],
      )
      : await req.app.locals.db.query(
        `INSERT INTO public.staff (full_name, email) VALUES ($1, $2) RETURNING ${fields}`,
        values,
      );
    if (!result.rows.length) return res.status(404).json({ message: "Staff member missing or linked email cannot be changed." });
    res.status(id ? 200 : 201).json(result.rows[0]);
  } catch (error) {
    if (error.code !== "23505" || error.constraint !== "staff_email_unique") throw error;
    const message = "This email address already belongs to a staff member.";
    res.status(409).json({ message, errors: { email: message } });
  }
}

router.post("/:id/invite", async (req, res) => {
  const db = req.app.locals.db;
  // Reserve a send slot atomically, including while the provider request is in flight.
  const { rows: [staff] } = await db.query(
    `UPDATE public.staff SET invited_at = now()
     WHERE staff_id = $1 AND is_active AND email IS NOT NULL
       AND (invited_at IS NULL OR invited_at < now() - interval '1 minute')
       AND NOT EXISTS (SELECT FROM auth.users u WHERE u.id = staff.auth_user_id AND u.deleted_at IS NULL AND u.email_confirmed_at IS NOT NULL)
       AND NOT EXISTS (SELECT FROM public.admins a WHERE lower(btrim(a.email)) = lower(btrim(staff.email)))
     RETURNING email, auth_user_id`, [req.params.id],
  );
  if (!staff) return res.status(409).json({ message: "Check staff status and email. Wait a minute between invites. Existing users can reset their password." });
  let result;
  try {
    result = await req.app.locals.invite(staff.email);
  } catch {
    return res.status(502).json({ message: "Invitation delivery could not be confirmed. Try again later." });
  }
  if (result.status === 503) return res.status(503).json({ message: "Check the server invitation configuration." });
  if (result.status === 429) return res.status(429).json({ message: "Too many invitations. Try again later." });
  if (!result.id) {
    return res.status(409).json({ message: "Invitation failed. Check the address and existing Supabase accounts." });
  }
  // Only a fresh invitation can replace a deleted identity. Recheck the original link atomically.
  const { rows: [saved] } = await db.query(
    `UPDATE public.staff SET auth_user_id = $1 WHERE staff_id = $2 AND email = $3 AND is_active
       AND auth_user_id IS NOT DISTINCT FROM $4::uuid
       AND (auth_user_id = $1 OR NOT EXISTS (
         SELECT FROM auth.users old WHERE old.id = staff.auth_user_id AND old.deleted_at IS NULL
       ))
       AND EXISTS (SELECT FROM auth.users u WHERE u.id = $1 AND u.deleted_at IS NULL
         AND u.invited_at IS NOT NULL AND u.email_confirmed_at IS NULL AND lower(u.email) = lower($3))
       AND NOT EXISTS (SELECT FROM public.admins a WHERE a.auth_user_id = $1)
     RETURNING ${fields}`,
    [result.id, req.params.id, staff.email, staff.auth_user_id],
  );
  if (!saved) return res.status(409).json({ message: "Staff details changed. Refresh before sending a new invitation." });
  res.json(saved);
});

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

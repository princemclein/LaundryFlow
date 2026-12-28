const path = require("node:path");
const { createPool } = require("./db");

require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

async function provision() {
  const [, , uid, name] = process.argv;
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(uid) || !name?.trim() || name.trim().length > 150) {
    throw new Error('Usage: node server/first-admin.js <Supabase user UUID> "Full Name"');
  }
  const db = createPool(process.env.DATABASE_URL);
  if (!db) throw new Error("Set DATABASE_URL in server/.env first.");
  try {
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      await client.query("LOCK TABLE public.admins IN SHARE ROW EXCLUSIVE MODE");
      const { rows } = await client.query(
        `INSERT INTO public.admins (auth_user_id, full_name, email)
         SELECT id, $2, email FROM auth.users
         WHERE id = $1 AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL
         AND NOT EXISTS (SELECT FROM public.admins)
         RETURNING admin_id`,
        [uid, name.trim()],
      );
      if (!rows.length) throw new Error("An admin already exists or the user is missing or unconfirmed.");
      await client.query("COMMIT");
      console.log("First LaundryFlow admin linked.");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } finally {
    await db.end();
  }
}

provision().catch((error) => {
  console.error(error.code ? "Could not link the admin. Check database setup." : error.message);
  process.exitCode = 1;
});

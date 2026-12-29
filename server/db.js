const path = require("node:path");
const { Pool } = require("pg");

function createPool(connectionString) {
  if (!connectionString) return null;

  const url = URL.parse(connectionString);
  if (!url?.hostname || !["postgres:", "postgresql:"].includes(url.protocol)) {
    throw new Error("DATABASE_URL must be a PostgreSQL connection URI.");
  }
  if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    url.searchParams.set("sslmode", "verify-full");
  }
  if (url.hostname.endsWith(".pooler.supabase.com") && !url.searchParams.has("sslrootcert")) {
    url.searchParams.set("sslrootcert", path.join(__dirname, "prod-ca-2021.crt"));
  }

  const pool = new Pool({
    connectionString: url.href,
    max: 5,
    connectionTimeoutMillis: 5000,
    query_timeout: 10000,
  });
  pool.on("error", () => console.error("Idle PostgreSQL connection failed."));
  return pool;
}

async function checkDatabase(pool) {
  if (!pool) throw new Error("DATABASE_URL is missing.");
  // Verify the MVP schema and read access without returning customer records.
  await pool.query(`
    SELECT o.tracking_number, s.outstanding_balance
    FROM public.orders o
    JOIN public.order_payment_summary s USING (order_id)
      CROSS JOIN laundryflow_private.request_limits
      CROSS JOIN laundryflow_private.session_activity
    LIMIT 0
  `);
}

module.exports = { createPool, checkDatabase };

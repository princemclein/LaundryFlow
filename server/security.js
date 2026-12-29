const { createHash } = require("node:crypto");
const { isIP } = require("node:net");

function requestGroup(method, path) {
  if (/^\/tracking(?:\/|$)/i.test(path)) return "tracking";
  if (method === "POST" && /^\/staff\/[^/]+\/invite\/?$/i.test(path)) return "invite";
  return "api";
}

const limits = { tracking: 30, invite: 10, api: 180 };

async function checkLimit(pool, group, address) {
  const bucket = createHash("sha256").update(group + ":" + address).digest("hex");
  const { rows } = await pool.query(
    `INSERT INTO laundryflow_private.request_limits AS r (bucket, minute, hits)
     VALUES ($1, date_trunc('minute', now()), 1)
     ON CONFLICT (bucket) DO UPDATE SET minute = excluded.minute,
       hits = CASE WHEN r.minute = excluded.minute THEN r.hits + 1 ELSE 1 END
     RETURNING hits, 60 - floor(extract(second FROM now())) AS retry`,
    [bucket],
  );
  // Periodic cleanup keeps the state bounded without a separate scheduled job.
  if (Math.random() < 0.01) {
    await pool.query(`WITH expired AS (
      DELETE FROM laundryflow_private.request_limits WHERE minute < now() - interval '10 minutes'
    ) DELETE FROM laundryflow_private.session_activity WHERE last_seen < now() - interval '1 day'`);
  }
  return rows[0].hits > limits[group] ? Number(rows[0].retry) : 0;
}

function apiSecurity(pool, limit = checkLimit, log = console.info) {
  return async (req, res, next) => {
    res.set("Cache-Control", "no-store");
    const group = requestGroup(req.method, req.path);
    const resource = req.path.split("/")[1].toLowerCase();
    const known = ["auth", "session", "staff", "settings", "orders", "customers", "services",
      "payments", "reports", "dashboard", "tracking", "pickup-instructions", "health"];
    res.once("finish", () => {
      if (res.statusCode < 400 && req.method === "GET" && resource !== "session") return;
      log(JSON.stringify({
        event: "laundryflow.security", time: new Date().toISOString(),
        severity: res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warning" : "info",
        resource: group === "invite" ? group : known.includes(resource) ? resource : "other",
        method: req.method, status: res.statusCode,
        role: req.account?.role, actor: req.account?.id, mfa: req.account?.mfa,
      }));
    });
    if (!pool || req.path === "/health") return next();
    const forwarded = process.env.VERCEL === "1" && req.get("x-vercel-forwarded-for");
    const address = forwarded && isIP(forwarded) ? forwarded : req.socket.remoteAddress;
    try {
      const retry = await limit(pool, group, address);
      if (retry) {
        res.set("Retry-After", String(retry));
        return res.status(429).json({ message: "Too many requests. Please try again in a minute." });
      }
    } catch {
      return res.status(503).json({ message: "Request checks unavailable. Please try again later." });
    }
    next();
  };
}

module.exports = { apiSecurity, checkLimit };

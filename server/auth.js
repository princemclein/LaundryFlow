function authConfig(env) {
  const key = env.SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!/^sb_publishable_[\w-]+$/.test(key ?? "")) return null;
  const db = URL.parse(env.DATABASE_URL);
  const ref = db?.hostname.endsWith(".pooler.supabase.com")
    ? /^postgres\.([a-z0-9]{20})$/.exec(db.username)?.[1]
    : /^db\.([a-z0-9]{20})\.supabase\.co$/.exec(db?.hostname)?.[1];
  const url = env.SUPABASE_URL?.trim() || (ref && `https://${ref}.supabase.co`);
  if (!url || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) return null;
  return { url, key };
}

function createAuth(
  pool,
  config = authConfig(process.env),
  request = fetch,
  secret = process.env.SUPABASE_SECRET_KEY,
) {
  return {
    config,
    async invite(email) {
      if (!config || !/^sb_secret_[\w-]+$/.test(secret ?? ""))
        return { status: 503 };
      const response = await request(`${config.url}/auth/v1/invite`, {
        method: "POST",
        headers: { apikey: secret, "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) return { status: response.status };
      const user = await response.json();
      if (!user.id || user.email?.toLowerCase() !== email.toLowerCase())
        return { status: 502 };
      return { id: user.id };
    },
    async verify(token) {
      if (!config) return null;
      const response = await request(`${config.url}/auth/v1/user`, {
        headers: { apikey: config.key, Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(8000),
        redirect: "error",
      });
      if (response.status === 401 || response.status === 403) return null;
      if (!response.ok) throw new Error("Auth unavailable");
      const user = await response.json();
      if (!user.id || !user.email_confirmed_at || !user.email) return null;

      // Only read the session ID after Supabase has authenticated this access token.
      const { session_id } = JSON.parse(
        Buffer.from(token.split(".")[1], "base64url").toString(),
      );
      if (!session_id) return null;
      const { rows } = await pool.query(
        `SELECT a.admin_id, s.staff_id, coalesce(a.full_name, s.full_name) AS name
         FROM auth.sessions session
         JOIN auth.users u ON u.id = session.user_id
         LEFT JOIN public.admins a ON a.auth_user_id = u.id
         LEFT JOIN public.staff s ON s.is_active AND s.auth_user_id = u.id AND lower(btrim(s.email)) = lower(u.email)
         WHERE session.id = $1 AND u.id = $2 AND u.email_confirmed_at IS NOT NULL
           AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until <= now())`,
        [session_id, user.id],
      );
      const account = rows[0];
      if (!account) return null;
      if (account.admin_id)
        return { role: "admin", id: account.admin_id, name: account.name };
      if (account.staff_id)
        return { role: "staff", id: account.staff_id, name: account.name };
      return null;
    },
  };
}

function staffAccess(req) {
  const { method, path, query } = req;
  if (method === "GET") {
    return (
      path === "/session" ||
      (path === "/dashboard" && query.view === "staff") ||
      (path === "/customers" && query.selection === "true") ||
      (path === "/services" && query.available === "true") ||
      /^\/orders(?:\/[^/]+)?$/.test(path)
    );
  }
  if (method === "POST")
    return (
      ["/customers", "/orders"].includes(path) ||
      /^\/orders\/[^/]+\/payments$/.test(path)
    );
  return method === "PATCH" && /^\/orders\/[^/]+\/status$/.test(path);
}

function requireAccount(auth) {
  return async (req, res, next) => {
    const token = /^Bearer ([^\s]+)$/i.exec(
      req.get("authorization") ?? "",
    )?.[1];
    if (!token)
      return res.status(401).json({ message: "Sign in to continue." });
    try {
      req.account = await auth.verify(token);
    } catch {
      return res
        .status(503)
        .json({ message: "Could not verify access. Please try again." });
    }
    if (!req.account)
      return res.status(401).json({
        message:
          "Session expired or account inactive. Sign in again or contact the shop admin.",
      });
    if (
      req.account.role !== "admin" &&
      !(req.account.role === "staff" && staffAccess(req))
    ) {
      return res
        .status(403)
        .json({ message: "You do not have access to this page." });
    }
    next();
  };
}

module.exports = { authConfig, createAuth, requireAccount };

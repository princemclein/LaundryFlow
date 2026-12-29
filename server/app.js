const { createAuth, requireAccount } = require("./auth");
const { apiSecurity } = require("./security");
const analytics = require("./routes/analytics");
const express = require("express");
const cors = require("cors");
const { checkDatabase } = require("./db");
const orders = require("./routes/orders");
const { trackOrder, listPayments } = require("./routes/orderQueries");
const staff = require("./routes/staff");
const services = require("./routes/services");
const customers = require("./routes/customers");
const settings = require("./routes/settings");

function createApp(
  pool,
  clientOrigin = "http://localhost:5173",
  auth = createAuth(pool),
  security = apiSecurity(pool),
) {
  const app = express();
  app.locals.db = pool;
  app.locals.invite = auth.invite;
  app.disable("x-powered-by");
  app.use(cors({ origin: clientOrigin }));
  app.use("/api", security);
  app.use(express.json());

  app.get("/", (req, res) => {
    res.json({ message: "LaundryFlow is running!" });
  });
  app.get("/api/health", (req, res) => {
    res.json({ app: "LaundryFlow", status: "ONLINE" });
  });
  app.get("/api/health/db", async (req, res) => {
    res.set("Cache-Control", "no-store");
    try {
      await checkDatabase(req.app.locals.db);
      res.json({ database: "CONNECTED" });
    } catch {
      res.status(503).json({ database: "UNAVAILABLE" });
    }
  });
  app.get("/api/tracking/:number", async (req, res) => {
    res.set("Cache-Control", "no-store");
    if (!pool)
      return res.status(503).json({ message: "Database unavailable." });
    const order = await trackOrder(pool, req.params.number.toUpperCase());
    if (!order)
      return res
        .status(404)
        .json({ message: "Order not found. Check your tracking number." });
    res.json(order);
  });
  app.get("/api/pickup-instructions", async (req, res) => {
    if (!pool)
      return res.status(503).json({ message: "Database unavailable." });
    const { rows } = await pool.query(
      "SELECT pickup_instructions FROM public.business_settings WHERE id = 1",
    );
    res.json({ pickupInstructions: rows[0]?.pickup_instructions ?? null });
  });

  app.get("/api/auth/config", (req, res) => {
    res.set("Cache-Control", "no-store");
    if (!auth.config)
      return res
        .status(503)
        .json({
          message:
            "Sign-in setup is incomplete. Configure Supabase Auth on the server.",
        });
    res.json({ url: auth.config.url, key: auth.config.key });
  });

  app.use("/api", (req, res, next) => {
    const hosted =
      clientOrigin.startsWith("https://") &&
      req.hostname === new URL(clientOrigin).hostname;
    const local =
      ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      ) &&
      ["localhost", "127.0.0.1", "[::1]"].includes(req.hostname) &&
      !req.get("x-forwarded-for") &&
      !req.get("forwarded");
    const origin = req.get("origin");
    if ((!local && !hosted) || (origin && origin !== clientOrigin)) {
      return res.status(403).json({ message: "Request origin not allowed." });
    }
    if (!pool)
      return res.status(503).json({ message: "Database unavailable." });
    res.set("Cache-Control", "no-store");
    next();
  });
  app.use("/api", requireAccount(auth));
  app.get("/api/session", (req, res) => res.json(req.account));
  app.use("/api", analytics);
  app.use("/api/staff", staff);
  app.use("/api/orders", orders);
  app.get("/api/payments", async (req, res) => {
    res.json(await listPayments(pool));
  });
  app.use("/api/services", services);
  app.use("/api/customers", customers);
  app.use("/api/settings", settings);
  app.use((req, res) => res.status(404).json({ message: "Route not found." }));
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ message: "Invalid JSON." });
    }
    if (error.type === "entity.too.large") {
      return res.status(413).json({ message: "Request body too large." });
    }
    res.status(500).json({ message: "Internal server error." });
  });
  return app;
}

module.exports = createApp;

const express = require("express");
const cors = require("cors");
const { checkDatabase } = require("./db");
const orders = require("./routes/orders");

function createApp(pool, clientOrigin = "http://localhost:5173") {
  const app = express();
  app.locals.db = pool;
  app.use(cors({ origin: clientOrigin }));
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
  app.use("/api/orders", orders);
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

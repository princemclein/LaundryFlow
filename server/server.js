const path = require("node:path");
const createApp = require("./app");
const { createPool, checkDatabase } = require("./db");

require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

const pool = createPool(process.env.DATABASE_URL);
if (!pool)
  console.warn("Set DATABASE_URL in server/.env to connect PostgreSQL.");

if (process.argv.includes("--check-db")) {
  checkDatabase(pool)
    .then(() => console.log("Connected to the LaundryFlow database."))
    .catch((error) => {
      console.error("Database check failed.", error.code ?? "");
      process.exitCode = 1;
    })
    .finally(() => pool?.end());
} else {
  const port = Number(process.env.PORT || 5000);
  const app = createApp(pool, process.env.CLIENT_ORIGIN);
  const server = app.listen(port, (error) => {
    if (error) {
      console.error(
        error.code === "EADDRINUSE"
          ? `Port ${port} is already in use. Stop the running API before starting another copy.`
          : `LaundryFlow API failed to start: ${error.message}`,
      );
      process.exitCode = 1;
      return pool?.end();
    }
    console.log("LaundryFlow API listening on port", server.address().port);
  });

  function shutdown() {
    server.close(() => pool?.end());
  }
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

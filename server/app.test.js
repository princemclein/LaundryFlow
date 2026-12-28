const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const createApp = require("./app");
const { createPool } = require("./db");

async function start(t, pool) {
  const server = createApp(pool).listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  return (path, options) => fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
}

test("API remains available when database configuration is missing", async (t) => {
  const request = await start(t, createPool(""));
  const health = await request("/api/health", { headers: { Origin: "http://localhost:5173" } });
  assert.equal(health.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.deepEqual(await health.json(), { app: "LaundryFlow", status: "ONLINE" });
  assert.equal((await request("/api/health/db")).status, 503);
});

test("database readiness checks the schema and keeps errors private", async (t) => {
  const pool = { query: t.mock.fn() };
  const request = await start(t, pool);
  const ready = await request("/api/health/db");
  assert.equal(ready.status, 200);
  assert.match(pool.query.mock.calls[0].arguments[0], /public\.order_payment_summary/);
  pool.query.mock.mockImplementation(async () => { throw new Error("private details"); });
  const unavailable = await request("/api/health/db");
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { database: "UNAVAILABLE" });
});

test("existing order routes preserve the demo response and validate JSON", async (t) => {
  const request = await start(t, null);
  const response = await request("/api/orders");
  assert.equal((await response.json()).orders[0].trackingNumber, "LF-2026-001");
  const post = (body) => request("/api/orders", {
    method: "POST", headers: { "Content-Type": "application/json" }, body,
  });
  const order = { customerName: "Test", service: "Wash", quantity: 2 };
  assert.equal((await post(JSON.stringify(order))).status, 201);
  assert.equal((await post(JSON.stringify({ ...order, quantity: -1 }))).status, 400);
  assert.equal((await post("{")).status, 400);
});

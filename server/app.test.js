const assert = require("node:assert/strict");
const { once } = require("node:events");
const test = require("node:test");
const createApp = require("./app");
const { createPool } = require("./db");

async function start(
  t,
  pool,
  auth = { verify: async () => ({ role: "admin", id: "1" }) },
  origin,
  security = (_req, _res, next) => next(),
) {
  const server = createApp(pool, origin, auth, security).listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  return (path, options = {}) =>
    fetch(`http://127.0.0.1:${server.address().port}${path}`, {
      ...options,
      headers: { Authorization: "Bearer test", ...options.headers },
    });
}

test("API remains available when database configuration is missing", async (t) => {
  const request = await start(t, createPool(""));
  const health = await request("/api/health", {
    headers: { Origin: "http://localhost:5173" },
  });
  assert.equal(
    health.headers.get("access-control-allow-origin"),
    "http://localhost:5173",
  );
  assert.deepEqual(await health.json(), {
    app: "LaundryFlow",
    status: "ONLINE",
  });
  assert.equal((await request("/api/health/db")).status, 503);
});

test("database readiness checks the schema and keeps errors private", async (t) => {
  const pool = { query: t.mock.fn() };
  const request = await start(t, pool);
  const ready = await request("/api/health/db");
  assert.equal(ready.status, 200);
  assert.match(
    pool.query.mock.calls[0].arguments[0],
    /public\.order_payment_summary/,
  );
  pool.query.mock.mockImplementation(async () => {
    throw new Error("private details");
  });
  const unavailable = await request("/api/health/db");
  assert.equal(unavailable.status, 503);
  assert.deepEqual(await unavailable.json(), { database: "UNAVAILABLE" });
});

test("order creation rejects malformed items and duplicate services before writing", async (t) => {
  const pool = { connect: t.mock.fn() };
  const request = await start(t, pool, {
    verify: async () => ({ role: "staff", id: "1" }),
  });
  for (const items of [[], [null], [{ serviceId: 1 }, { serviceId: "1" }]]) {
    const response = await request(
      "/api/orders",
      json("POST", { customerId: 1, staffId: 1, items }),
    );
    assert.equal(response.status, 400);
  }
  assert.equal(pool.connect.mock.callCount(), 0);
});

test("a price change rolls the order back and releases the client", async (t) => {
  const db = {
    query: t.mock.fn(async () => ({
      rows: [{ service_id: "1", price: "55", pricing_unit: "per_kg" }],
    })),
    release: t.mock.fn(),
  };
  const request = await start(
    t,
    { connect: async () => db },
    { verify: async () => ({ role: "staff", id: "1" }) },
  );
  const response = await request(
    "/api/orders",
    json("POST", {
      staffId: "1",
      customerId: "2",
      items: [{ serviceId: "1", price: 50, unit: "per_kg", quantity: 1 }],
    }),
  );
  assert.equal(response.status, 409);
  assert.equal(db.query.mock.calls.at(-1).arguments[0], "ROLLBACK");
  assert.equal(db.release.mock.callCount(), 1);
});

test("public tracking exposes progress and balances without private data", async (t) => {
  const pool = {
    query: t.mock.fn(async () => ({
      rows: [
        {
          trackingNumber: "LF-123",
          status: "ready_for_pickup",
          received_at: "2026-01-10",
          total_amount: "100",
          total_paid: "75",
          outstanding_balance: "25",
          payment_status: "partially_paid",
          full_name: "Private",
          phone_number: "Private",
          payment_reference: "Private",
        },
      ],
    })),
  };
  const request = await start(t, pool);
  const response = await request("/api/tracking/lf-123");
  assert.equal(response.headers.get("cache-control"), "no-store");
  const data = await response.json();
  assert.equal(data.orderStatus, "Ready for Pickup");
  assert.equal(data.outstandingBalance, 25);
  assert.doesNotMatch(JSON.stringify(data), /Private/);
  assert.deepEqual(pool.query.mock.calls[0].arguments[1], ["LF-123"]);
});

function json(method, body) {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

test("management routes reject untrusted origins and missing database connections", async (t) => {
  const request = await start(t, null);
  for (const path of [
    "/api/staff",
    "/api/settings",
    "/api/services",
    "/api/customers",
    "/api/orders",
    "/api/payments",
    "/api/dashboard",
    "/api/reports",
  ]) {
    assert.equal((await request(path)).status, 503);
    assert.equal(
      (await request(path, { headers: { Origin: "https://example.org" } }))
        .status,
      403,
    );
    assert.equal(
      (await request(path, { headers: { "X-Forwarded-For": "192.0.2.1" } }))
        .status,
      403,
    );
  }
});

test("hosted API accepts forwarded requests but still requires authentication and a trusted origin", async (t) => {
  const origin = "https://127.0.0.1";
  const request = await start(t, {}, undefined, origin);
  const headers = { Origin: origin, "X-Forwarded-For": "192.0.2.1" };
  assert.equal((await request("/api/session", { headers })).status, 200);
  assert.equal(
    (
      await request("/api/session", {
        headers: { ...headers, Authorization: "" },
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await request("/api/session", {
        headers: { ...headers, Origin: "https://example.org" },
      })
    ).status,
    403,
  );
});

test("payment monitoring shows outstanding balances even before the first payment", async (t) => {
  const request = await start(t, {
    query: async () => ({
      rows: [{ received: "0", outstanding: "120.50", payments: [] }],
    }),
  });
  const result = await request("/api/payments");
  assert.equal(result.status, 200);
  assert.equal(result.headers.get("cache-control"), "no-store");
  assert.deepEqual(await result.json(), {
    totalReceived: 0,
    outstandingBalance: 120.5,
    payments: [],
  });
});

test("payments retain separate transactions, references and local payment dates", async (t) => {
  const payments = [
    {
      id: "2",
      trackingNumber: "LF-1",
      amount: 30,
      method: "gcash",
      reference: "REF-2",
      paymentDate: "2026-12-28",
    },
    {
      id: "1",
      trackingNumber: "LF-1",
      amount: 20,
      method: "cash",
      reference: null,
      paymentDate: "2026-12-27",
    },
  ];
  const request = await start(t, {
    query: async () => ({
      rows: [{ received: "50.00", outstanding: "70.50", payments }],
    }),
  });
  assert.deepEqual(await (await request("/api/payments")).json(), {
    totalReceived: 50,
    outstandingBalance: 70.5,
    payments: [
      { ...payments[0], method: "GCash" },
      { ...payments[1], method: "Cash" },
    ],
  });
});

test("invalid admin input never reaches the database", async (t) => {
  const pool = { query: t.mock.fn() };
  const request = await start(t, pool);
  assert.equal(
    (await request("/api/staff", json("POST", { name: {}, email: "test" })))
      .status,
    400,
  );
  assert.equal((await request("/api/staff/0", json("PUT", {}))).status, 400);
  assert.equal(
    (await request("/api/staff/1/status", json("PATCH", { isActive: "false" })))
      .status,
    400,
  );
  assert.equal((await request("/api/services/0")).status, 400);
  assert.equal((await request("/api/customers/0")).status, 400);
  assert.equal(
    (
      await request(
        "/api/customers",
        json("POST", { name: {}, phoneNumber: [] }),
      )
    ).status,
    400,
  );
  assert.equal(
    (await request("/api/services", json("POST", { name: [], price: -1 })))
      .status,
    400,
  );
  assert.equal(
    (
      await request(
        "/api/services/1/availability",
        json("PATCH", { isAvailable: "true" }),
      )
    ).status,
    400,
  );
  assert.equal(
    (await request("/api/settings/business", json("PUT", { shopName: " " })))
      .status,
    400,
  );
  assert.equal(
    (await request("/api/settings/hours", json("PUT", {}))).status,
    400,
  );
  assert.equal(pool.query.mock.callCount(), 0);
});

test("customer saves normalize Philippine mobile numbers and edits target the requested ID", async (t) => {
  const customer = { id: "8", name: "Ana", phoneNumber: "09175550142" };
  const pool = { query: t.mock.fn(async () => ({ rows: [customer] })) };
  const request = await start(t, pool);
  const input = { name: " Ana ", phoneNumber: "+63 (917) 555-0142" };
  const created = await request("/api/customers", json("POST", input));
  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), customer);
  assert.deepEqual(pool.query.mock.calls[0].arguments[1], [
    "Ana",
    "09175550142",
  ]);
  const edited = await request("/api/customers/8", json("PUT", input));
  assert.equal(edited.status, 200);
  assert.deepEqual(pool.query.mock.calls[1].arguments[1], [
    "Ana",
    "09175550142",
    "8",
  ]);
  pool.query.mock.mockImplementation(async () => ({ rows: [] }));
  assert.equal((await request("/api/customers/8")).status, 404);
  assert.equal(
    (await request("/api/customers/8", json("PUT", input))).status,
    404,
  );
});

test("customer details scope order history to the selected record", async (t) => {
  const pool = {
    query: t.mock.fn(async (sql) => ({
      rows: sql.includes("tracking_number")
        ? [{ trackingNumber: "LF-1" }]
        : [{ id: "9" }],
    })),
  };
  const request = await start(t, pool);
  const details = await request("/api/customers/9");
  assert.deepEqual(await details.json(), {
    id: "9",
    orders: [{ trackingNumber: "LF-1" }],
  });
  assert.deepEqual(
    pool.query.mock.calls.map(({ arguments: args }) => args[1]),
    [["9"], ["9"]],
  );
  await request("/api/customers?selection=true");
  assert.doesNotMatch(
    pool.query.mock.calls[2].arguments[0],
    /total_paid|orders/,
  );
});

test("service edits use database units and return numeric prices and display labels", async (t) => {
  const row = {
    id: "7",
    name: "Wash",
    description: "Wash only",
    pricing_unit: "per_kg",
    price: "45.50",
    isAvailable: false,
  };
  const pool = { query: t.mock.fn(async () => ({ rows: [row] })) };
  const request = await start(t, pool);
  const body = {
    name: "Wash",
    description: "Wash only",
    pricingUnit: "Per kilogram",
    price: 45.5,
    isAvailable: false,
  };
  const created = await request(
    "/api/services",
    json("POST", { ...body, name: " Wash " }),
  );
  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), { ...body, id: "7" });
  assert.deepEqual(pool.query.mock.calls[0].arguments[1], [
    "Wash",
    "Wash only",
    45.5,
    "per_kg",
    false,
  ]);
  assert.deepEqual(await (await request("/api/services/7")).json(), {
    ...body,
    id: "7",
  });
  const updated = await request("/api/services/7", json("PUT", body));
  assert.equal(updated.status, 200);
  assert.deepEqual(pool.query.mock.calls[2].arguments[1], [
    "Wash",
    "Wash only",
    45.5,
    "per_kg",
    false,
    "7",
  ]);
  pool.query.mock.mockImplementation(async () => ({ rows: [] }));
  assert.equal((await request("/api/services/7")).status, 404);
  assert.equal(
    (await request("/api/services/7", json("PUT", body))).status,
    404,
  );
});

test("service availability changes preserve records and staff can request only active services", async (t) => {
  const pool = { query: t.mock.fn(async () => ({ rows: [] })) };
  const request = await start(t, pool);
  const patch = json("PATCH", { isAvailable: false });
  assert.equal(
    (await request("/api/services/7/availability", patch)).status,
    404,
  );
  assert.deepEqual(pool.query.mock.calls[0].arguments[1], [false, "7"]);
  await request("/api/services");
  await request("/api/services?available=true");
  assert.doesNotMatch(pool.query.mock.calls[1].arguments[0], /WHERE is_active/);
  assert.match(pool.query.mock.calls[2].arguments[0], /WHERE is_active/);
});

test("staff changes handle duplicate email and missing staff without leaking database errors", async (t) => {
  const pool = { query: t.mock.fn(async () => ({ rows: [] })) };
  const request = await start(t, pool);
  const body = { name: " Staff ", email: " staff@example.test " };
  assert.equal((await request("/api/staff/7", json("PUT", body))).status, 404);
  assert.deepEqual(pool.query.mock.calls[0].arguments[1], [
    "Staff",
    "staff@example.test",
    "7",
  ]);
  pool.query.mock.mockImplementation(async () => {
    throw Object.assign(new Error("private details"), {
      code: "23505",
      constraint: "staff_email_unique",
    });
  });
  const duplicate = await request("/api/staff", json("POST", body));
  assert.equal(duplicate.status, 409);
  assert.match((await duplicate.json()).errors.email, /already belongs/);
});

test("hours require a saved shop and only pickup instructions are public", async (t) => {
  const { daysOfWeek } = await import("../src/utils/validateSettings.js");
  const pool = { query: t.mock.fn(async () => ({ rows: [] })) };
  const request = await start(t, pool);
  const hours = Object.fromEntries(
    daysOfWeek.map((day) => [day, { enabled: false }]),
  );
  assert.equal(
    (await request("/api/settings/hours", json("PUT", hours))).status,
    409,
  );
  pool.query.mock.mockImplementation(async () => ({
    rows: [
      {
        pickup_instructions: "Bring your receipt.",
        business_email: "private@example.test",
      },
    ],
  }));
  const result = await request("/api/pickup-instructions");
  assert.deepEqual(await result.json(), {
    pickupInstructions: "Bring your receipt.",
  });
});

test("reports reject invalid periods and use bound inclusive dates", async (t) => {
  const query = t.mock.fn(async () => ({
    rows: [{ sales: "35.50", saleCount: 11, outstanding: "10", counts: { released: 1 } }],
  }));
  const request = await start(t, { query });
  for (const params of [
    "range=unknown",
    "page=0",
    "page=1.5",
    "page=1&page=2",
    "pageSize=100",
    "range=custom",
    "range=custom&start=2026-02-29&end=2026-03-01",
    "range=custom&start=2026-05-02&end=2026-05-01",
  ]) {
    assert.equal((await request("/api/reports?" + params)).status, 400);
  }
  assert.equal(query.mock.callCount(), 0);
  const response = await request(
    "/api/reports?range=custom&start=2026-05-01&end=2026-05-01",
  );
  assert.deepEqual(query.mock.calls[0].arguments[1], [
    "custom",
    "2026-05-01",
    "2026-05-01",
    5,
    0,
  ]);
  const report = await response.json();
  assert.equal(report.page, 1);
  assert.equal(report.pageCount, 3);
  assert.equal(report.pageSize, 5);
  assert.equal(report.sales, 35.5);
  assert.equal(report.counts.Released, 1);
  assert.equal(report.counts.Washing, 0);
  assert.deepEqual(report.services, []);
});

test("recent sales page independently of the full report totals", async (t) => {
  const query = t.mock.fn(async () => ({
    rows: [{ sales: "220", outstanding: "0", saleCount: 11, recent: [{ id: "1", amount: 20 }] }],
  }));
  const request = await start(t, { query });
  const report = await (await request("/api/reports?range=week&page=2&pageSize=10")).json();
  assert.deepEqual(query.mock.calls[0].arguments[1], ["week", null, null, 10, 10]);
  assert.equal(report.page, 2);
  assert.equal(report.pageCount, 2);
  assert.equal(report.sales, 220);
  assert.equal(report.recent.length, 1);
  const last = await (await request("/api/reports?page=99")).json();
  assert.equal(last.page, 3);
});

test("dashboard maps stage labels, balances and recent activity", async (t) => {
  const query = t.mock.fn(async () => ({
    rows: [
      {
        sales: "20.45",
        outstanding: "12.00",
        counts: { ready_for_pickup: 1 },
        attention: [{ status: "ready_for_pickup", trackingNumber: "LF-1" }],
      },
    ],
  }));
  query.mock.mockImplementationOnce(
    async () => ({
      rows: [{ status: "folding_packaging", trackingNumber: "LF-1" }],
    }),
    1,
  );
  const request = await start(t, { query });
  const response = await request("/api/dashboard");
  assert.equal(response.headers.get("cache-control"), "no-store");
  const data = await response.json();
  assert.equal(data.counts["Ready for Pickup"], 1);
  assert.equal(data.attention[0].status, "Ready for Pickup");
  assert.equal(data.outstanding, 12);
  assert.equal(data.activity[0].status, "Folding and Packaging");
});

test("private routes require a valid session regardless of client-supplied roles", async (t) => {
  const verify = t.mock.fn(async () => null);
  const request = await start(t, {}, { verify });
  const missing = await request("/api/session", {
    headers: { Authorization: "" },
  });
  assert.equal(missing.status, 401);
  assert.equal(verify.mock.callCount(), 0);
  assert.equal(
    (await request("/api/staff", { headers: { "X-Role": "admin" } })).status,
    401,
  );
  verify.mock.mockImplementation(async () => {
    throw new Error("private");
  });
  assert.equal((await request("/api/orders")).status, 503);
});

test("staff cannot access admin operations or request full customer or service lists", async (t) => {
  const staff = { id: "4", name: "Receiver", role: "staff" };
  const request = await start(
    t,
    { query: async () => ({ rows: [] }) },
    { verify: async () => staff },
  );
  assert.deepEqual(await (await request("/api/session")).json(), staff);
  for (const path of [
    "staff",
    "settings",
    "payments",
    "reports",
    "dashboard",
    "customers",
    "services",
  ]) {
    assert.equal((await request("/api/" + path)).status, 403);
  }
  for (const path of [
    "orders",
    "customers?selection=true",
    "services?available=true",
  ]) {
    assert.equal((await request("/api/" + path)).status, 200);
  }
  assert.equal((await request("/api/services", json("POST", {}))).status, 403);
  assert.equal(
    (await request("/api/staff/4/status", json("PATCH", { isActive: true })))
      .status,
    403,
  );
});

test("only a publishable key can be exposed by the Auth configuration", () => {
  const { authConfig } = require("./auth");
  const settings = { SUPABASE_URL: "https://example.supabase.co" };
  assert.equal(
    authConfig({ ...settings, SUPABASE_PUBLISHABLE_KEY: "sb_secret_sample" }),
    null,
  );
  assert.deepEqual(
    authConfig({
      ...settings,
      SUPABASE_PUBLISHABLE_KEY: "sb_publishable_sample",
    }),
    { url: settings.SUPABASE_URL, key: "sb_publishable_sample" },
  );
});

test("verified identities are checked against current database access on every request", async () => {
  const { createAuth } = require("./auth");
  const token =
    "test." +
    Buffer.from(JSON.stringify({ session_id: "session-1" })).toString(
      "base64url",
    ) +
    ".test";
  let active = true;
  const query = async (_sql, params) => {
    assert.deepEqual(params, ["session-1", "user-1"]);
    return { rows: active ? [{ staff_id: "2", name: "Test" }] : [] };
  };
  const auth = createAuth(
    { query },
    { url: "https://example.supabase.co", key: "example" },
    async () =>
      Response.json({
        id: "user-1",
        email_confirmed_at: "today",
        email: "staff@example.test",
        user_metadata: { role: "admin" },
      }),
  );
  assert.deepEqual(await auth.verify(token), {
    id: "2",
    name: "Test",
    role: "staff",
  });
  active = false;
  assert.equal(await auth.verify(token), null);
});

test("admin access requires a verified TOTP factor and an authenticated AAL2 session", async (t) => {
  const { createAuth } = require("./auth");
  const pool = { query: async () => ({ rows: [{ admin_id: "1", name: "Owner" }] }) };
  const user = { id: "owner", email: "owner@example.test", email_confirmed_at: "today", factors: [] };
  const auth = createAuth(pool, { url: "https://example.test", key: "test" }, async () => Response.json(user));
  const request = await start(t, pool, auth);
  const options = aal => ({
    headers: { Authorization: "Bearer test." + Buffer.from(JSON.stringify({ session_id: "session", aal })).toString("base64url") + ".test" },
  });
  const session = async aal => (await request("/api/session", options(aal))).json();
  assert.deepEqual(await session("aal1"), { mfa: "enroll" });
  assert.equal((await request("/api/staff", options("aal1"))).status, 403);
  user.factors.push({ factor_type: "totp", status: "unverified" });
  assert.deepEqual(await session("aal2"), { mfa: "enroll" });
  user.factors[0].status = "verified";
  assert.deepEqual(await session("aal1"), { mfa: "verify" });
  assert.equal((await request("/api/reports", options("aal1"))).status, 403);
  assert.deepEqual(await session("aal2"), { role: "admin", id: "1", name: "Owner" });
});

test("request limits run before authentication and audit logs omit private input", async (t) => {
  const { apiSecurity } = require("./security");
  const logs = [];
  const verify = t.mock.fn();
  const limit = t.mock.fn(async () => 17);
  const request = await start(t, {}, { verify }, undefined, apiSecurity({}, limit, line => logs.push(line)));
  for (const [path, group] of [["tracking/LF-PRIVATE", "tracking"], ["staff/9/invite", "invite"], ["reports", "api"]]) {
    const result = await request("/api/" + path + "?email=private@example.test", {
      method: group === "invite" ? "POST" : "GET",
      headers: { Authorization: "Bearer private-token" },
    });
    assert.equal(result.status, 429);
    assert.equal(result.headers.get("retry-after"), "17");
    assert.equal(limit.mock.calls.at(-1).arguments[1], group);
  }
  assert.equal(logs.length, 3);
  assert.doesNotMatch(logs.join(""), /private|Bearer|127\.0\.0\.1/i);
  limit.mock.mockImplementation(async () => { throw new Error("private"); });
  assert.equal((await request("/api/session")).status, 503);
  assert.equal(verify.mock.callCount(), 0);
});

test("staff invitations require an admin and use only the stored recipient", async (t) => {
  const invite = t.mock.fn(async () => ({ id: "auth-id" }));
  const query = t.mock.fn(async (sql, params) => {
    if (params.length === 1) return { rows: [{ email: "team@example.test", auth_user_id: null }] };
    assert.deepEqual(params, ["auth-id", "8", "team@example.test", null]);
    return { rows: [{ id: "8", linked: true }] };
  });
  let role = "staff";
  const request = await start(
    t,
    { query },
    { invite, verify: async () => ({ role }) },
  );
  const body = json("POST", { email: "ignored@example.test", role: "admin" });
  assert.equal((await request("/api/staff/8/invite", body)).status, 403);
  assert.equal(query.mock.callCount(), 0);
  role = "admin";
  assert.equal((await request("/api/staff/8/invite", body)).status, 200);
  assert.deepEqual(invite.mock.calls[0].arguments, ["team@example.test"]);
  query.mock.mockImplementation(async () => ({ rows: [] }));
  assert.equal((await request("/api/staff/8/invite", body)).status, 409);
  assert.equal(invite.mock.callCount(), 1);
});

test("a renewed invitation checks the original staff identity before saving a replacement", async (t) => {
  const query = t.mock.fn(async (_sql, params) => {
    if (params.length === 1) {
      return { rows: [{ email: "team@example.test", auth_user_id: "previous" }] };
    }
    assert.deepEqual(params, ["replacement", "8", "team@example.test", "previous"]);
    return { rows: [] };
  });
  const request = await start(t, { query }, {
    invite: async () => ({ id: "replacement" }),
    verify: async () => ({ role: "admin" }),
  });
  const response = await request("/api/staff/8/invite", { method: "POST" });
  assert.equal(response.status, 409);
  assert.equal(query.mock.callCount(), 2);
});

test("invitation credentials stay server-side and mismatched identities are rejected", async (t) => {
  const { createAuth } = require("./auth");
  const config = {
    url: "https://example.supabase.co",
    key: "sb_publishable_test",
  };
  const auth = createAuth(
    {},
    config,
    async (url, options) => {
      assert.equal(url, config.url + "/auth/v1/invite");
      assert.equal(options.headers.apikey, "sb_secret_test");
      assert.equal(options.redirect, "error");
      return Response.json({ id: "unused", email: "other@example.test" });
    },
    "sb_secret_test",
  );
  assert.equal((await auth.invite("staff@example.test")).status, 502);
  const request = await start(t, {}, auth);
  assert.deepEqual(await (await request("/api/auth/config")).json(), config);
});

const test = require("node:test");
const assert = require("node:assert/strict");

process.env.MOMO_API_KEY = "test-key";
process.env.DB_HOST = "localhost";

const db = require("../src/db");
db.pool.query = async (sql, params) => {
  if (sql.includes("SELECT 1")) return { rows: [{ "?column?": 1 }] };
  if (sql.includes("FROM payments WHERE idempotency_key")) return { rows: [] };
  if (sql.includes("INSERT INTO payments")) {
    return { rows: [{ id: 1, transaction_id: params[0], phone: params[1], amount: params[2], currency: params[3], status: "PENDING", provider_reference: params[4], operator: params[5], idempotency_key: params[6], created_at: new Date().toISOString(), updated_at: new Date().toISOString() }] };
  }
  if (sql.includes("COUNT(*)::int AS total")) {
    return { rows: [{ total: 1, success: 0, failed: 0, pending: 1, success_volume: 0 }] };
  }
  if (sql.includes("WHERE id=$1")) return { rows: [{ id: 1, transaction_id: "TX-1", phone: "+237670000000", amount: 1000, currency: "XAF", status: "PENDING", provider_reference: "MOMO-1", operator: "MTN", created_at: new Date().toISOString(), updated_at: new Date().toISOString() }] };
  if (sql.includes("SELECT * FROM payments")) return { rows: [] };
  return { rows: [] };
};

const app = require("../src/app");

function startServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, "127.0.0.1", () => resolve(server));
  });
}

test("GET /api/health returns ok", async () => {
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/health`);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.status, "ok");
  server.close();
});

test("POST /api/payments rejects missing api key", async () => {
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: "+237670000000", amount: 1000 })
  });
  assert.equal(res.status, 401);
  server.close();
});

test("POST /api/payments creates pending payment with valid key", async () => {
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-api-key": "test-key" },
    body: JSON.stringify({ phone: "+237670000000", amount: 1000, currency: "XAF" })
  });
  const body = await res.json();
  assert.equal(res.status, 201);
  assert.equal(body.phone, "+237670000000");
  assert.equal(body.status, "PENDING");
  assert.equal(body.operator, "MTN");
  server.close();
});

test("GET /api/payments/stats returns stats", async () => {
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/payments/stats`, { headers: { "x-api-key": "test-key" } });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.total, 1);
  server.close();
});

test("GET /api/payments/:id returns payment", async () => {
  const server = await startServer();
  const base = `http://127.0.0.1:${server.address().port}`;
  const res = await fetch(`${base}/api/payments/1`, { headers: { "x-api-key": "test-key" } });
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.id, 1);
  server.close();
});

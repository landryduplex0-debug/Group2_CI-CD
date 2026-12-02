const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { pool } = require("./db");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

function requireApiKey(req, res, next) {
  const expected = process.env.MOMO_API_KEY;
  if (!expected) return res.status(500).json({ error: "Server missing MOMO_API_KEY" });
  const provided = req.header("x-api-key");
  if (!provided || provided !== expected) {
    return res.status(401).json({ error: "Invalid API key" });
  }
  next();
}

function detectOperator(phone) {
  const p = String(phone).replace(/\D/g, "");
  const local = p.startsWith("237") ? p.slice(3) : p;
  if (/^(67|68|650|651|652|653|654)/.test(local)) return "MTN";
  if (/^(69|655|656|657|658|659)/.test(local)) return "Orange";
  return "Unknown";
}

function finalizePayment(id) {
  const status = Math.random() < 0.1 ? "FAILED" : "SUCCESS";
  pool.query(
    "UPDATE payments SET status=$1, updated_at=NOW() WHERE id=$2 AND status='PENDING' RETURNING *",
    [status, id]
  ).catch((err) => console.error("Finalize payment error:", err.message));
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", db: "disconnected", message: err.message });
  }
});

app.post("/api/payments", requireApiKey, async (req, res) => {
  const { phone, amount, currency = "XAF", idempotencyKey } = req.body || {};
  if (!phone || !/^\+?\d{9,15}$/.test(String(phone))) {
    return res.status(400).json({ error: "Valid phone is required" });
  }
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return res.status(400).json({ error: "Amount must be a positive number" });
  }
  const idem = idempotencyKey ? String(idempotencyKey).slice(0, 128) : null;
  try {
    if (idem) {
      const existing = await pool.query("SELECT * FROM payments WHERE idempotency_key=$1", [idem]);
      if (existing.rows[0]) return res.status(200).json(existing.rows[0]);
    }
    const transactionId = `TX-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const providerRef = `MOMO-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    const operator = detectOperator(phone);
    const result = await pool.query(
      `INSERT INTO payments (transaction_id, phone, amount, currency, status, provider_reference, operator, idempotency_key)
       VALUES ($1,$2,$3,$4,'PENDING',$5,$6,$7) RETURNING *`,
      [transactionId, phone, numAmount, currency, providerRef, operator, idem]
    );
    const payment = result.rows[0];
    const delay = 1500 + Math.floor(Math.random() * 2500);
    setTimeout(() => finalizePayment(payment.id), delay);
    res.status(201).json(payment);
  } catch (err) {
    if (err.code === "23505" && idem) {
      const existing = await pool.query("SELECT * FROM payments WHERE idempotency_key=$1", [idem]);
      if (existing.rows[0]) return res.status(200).json(existing.rows[0]);
    }
    res.status(500).json({ error: "Failed to create payment", message: err.message });
  }
});

app.get("/api/payments", requireApiKey, async (req, res) => {
  const { status, phone } = req.query || {};
  const params = [];
  const where = [];
  if (status) { params.push(String(status).toUpperCase()); where.push(`status=$${params.length}`); }
  if (phone) { params.push(`%${String(phone)}%`); where.push(`phone ILIKE $${params.length}`); }
  const sql = `SELECT * FROM payments ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 50`;
  try {
    const result = await pool.query(sql, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch payments", message: err.message });
  }
});

app.get("/api/payments/stats", requireApiKey, async (_req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status='SUCCESS')::int AS success,
        COUNT(*) FILTER (WHERE status='FAILED')::int AS failed,
        COUNT(*) FILTER (WHERE status='PENDING')::int AS pending,
        COALESCE(SUM(amount) FILTER (WHERE status='SUCCESS'),0)::float AS success_volume
      FROM payments
    `);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats", message: err.message });
  }
});

app.get("/api/payments/:id", requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid id" });
  try {
    const result = await pool.query("SELECT * FROM payments WHERE id=$1", [id]);
    if (!result.rows[0]) return res.status(404).json({ error: "Payment not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch payment", message: err.message });
  }
});

module.exports = app;

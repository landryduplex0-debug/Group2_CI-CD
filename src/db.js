const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "momo",
  password: process.env.DB_PASSWORD || "momo_pass",
  database: process.env.DB_NAME || "momodb",
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS payments (
      id SERIAL PRIMARY KEY,
      transaction_id VARCHAR(64) UNIQUE NOT NULL,
      phone VARCHAR(32) NOT NULL,
      amount NUMERIC(12,2) NOT NULL,
      currency VARCHAR(8) NOT NULL DEFAULT 'XAF',
      status VARCHAR(16) NOT NULL,
      provider_reference VARCHAR(64),
      operator VARCHAR(32),
      idempotency_key VARCHAR(128),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  await pool.query(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS operator VARCHAR(32);`);
  await pool.query(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128);`);
  await pool.query(`ALTER TABLE payments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_idempotency_key ON payments(idempotency_key) WHERE idempotency_key IS NOT NULL;`);
}

module.exports = { pool, initDb };

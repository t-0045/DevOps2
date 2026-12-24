const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.POSTGRES_DB || 'tasks',
  user: process.env.POSTGRES_USER || 'taskuser',
  password: process.env.POSTGRES_PASSWORD || 'change-me'
});

async function initialize() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id SERIAL PRIMARY KEY,
      title VARCHAR(160) NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      status VARCHAR(20) NOT NULL DEFAULT 'open',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const count = await pool.query('SELECT COUNT(*)::int AS count FROM tasks');
  if (count.rows[0].count === 0) {
    await pool.query(
      `INSERT INTO tasks (title, description, status) VALUES
       ('הקמת סביבת Docker', 'בניית Images והרצה מקומית', 'done'),
       ('פריסת API', 'העלאת השירות ל-Kubernetes', 'open')`
    );
  }
}

module.exports = { pool, initialize };

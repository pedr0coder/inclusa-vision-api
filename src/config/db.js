// Pool MySQL (mysql2/promise). Banco principal do projeto.
// Em modo mock (USE_MOCK_DB=true) o pool nem é criado - ver src/db/store.js.
const mysql = require('mysql2/promise');

const useMock = process.env.USE_MOCK_DB === 'true';

let pool = null;

function getPool() {
  if (useMock) return null;
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'inclusa',
      password: process.env.DB_PASSWORD || 'inclusa123',
      database: process.env.DB_NAME || 'inclusa_vision',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

async function query(sql, params = []) {
  const p = getPool();
  if (!p) throw new Error('DB_MOCK_MODE');
  const [rows] = await p.execute(sql, params);
  return rows;
}

async function ping() {
  if (useMock) return { mode: 'mock', ok: true };
  const p = getPool();
  await p.query('SELECT 1 AS ok');
  return { mode: 'mysql', ok: true };
}

module.exports = { getPool, query, ping, useMock };

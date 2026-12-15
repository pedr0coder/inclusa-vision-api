// npm run migrate - aplica schema.sql no MySQL configurado no .env
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'schema.sql'), 'utf8');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'inclusa',
    password: process.env.DB_PASSWORD || 'inclusa123',
    multipleStatements: true,
  });
  await conn.query(sql);
  await conn.end();
  // eslint-disable-next-line no-console
  console.log('Migrate OK: schema aplicado.');
}

main().catch((e) => { console.error(e); process.exit(1); });

// npm run seed - aplica seed.sql no MySQL configurado no .env
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'seed.sql'), 'utf8');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'inclusa',
    password: process.env.DB_PASSWORD || 'inclusa123',
    database: process.env.DB_NAME || 'inclusa_vision',
    multipleStatements: true,
  });
  await conn.query(sql);
  await conn.end();
  // eslint-disable-next-line no-console
  console.log('Seed OK: dados de exemplo inseridos (usuários de teste com senha "senha123").');
}

main().catch((e) => { console.error(e); process.exit(1); });

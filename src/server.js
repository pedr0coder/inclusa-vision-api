const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  // eslint-disable-next-line no-console
  console.log(`Inclusa Vision API rodando em http://localhost:${PORT} (modo: ${db.useMock ? 'mock, sem MySQL' : 'mysql'})`);
  try {
    const banco = await db.ping();
    // eslint-disable-next-line no-console
    console.log(`Banco: ${banco.mode} OK`);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.log('Aviso: MySQL indisponível no momento. /health responde 503 para o banco; suba com: docker compose up -d (ou USE_MOCK_DB=true para testar sem banco).');
  }
});

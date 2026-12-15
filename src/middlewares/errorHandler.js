// Converte erros do MySQL / gerais em respostas JSON sem vazar stack em produção.
function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  // eslint-disable-next-line no-console
  console.error(err);
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Registro duplicado (e-mail ou número já existe).' });
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(503).json({ erro: 'Banco de dados indisponível. Verifique se o MySQL está rodando (docker compose up -d).' });
  }
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}

module.exports = errorHandler;

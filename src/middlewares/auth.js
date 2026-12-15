const jwt = require('jsonwebtoken');

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ erro: 'Token não informado. Envie Authorization: Bearer <token>.' });
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET || 'troque-este-segredo-por-um-forte');
    return next();
  } catch (e) {
    return res.status(401).json({ erro: 'Token inválido ou expirado.' });
  }
}

module.exports = auth;

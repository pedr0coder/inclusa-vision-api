const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../db/store');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, nome: user.nome },
    process.env.JWT_SECRET || 'troque-este-segredo-por-um-forte',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
}

// POST /api/auth/register - { nome, email, senha }
router.post('/register', async (req, res, next) => {
  try {
    const { nome, email, senha } = req.body || {};
    if (!nome || !email || !senha) return res.status(400).json({ erro: 'Informe nome, email e senha.' });
    if (senha.length < 6) return res.status(400).json({ erro: 'A senha precisa ter ao menos 6 caracteres.' });
    if (await store.findUserByEmail(email)) return res.status(409).json({ erro: 'E-mail já cadastrado.' });
    const senha_hash = await bcrypt.hash(senha, 10);
    const user = await store.createUser({ nome, email, senha_hash });
    return res.status(201).json({ usuario: user, token: signToken(user) });
  } catch (e) { return next(e); }
});

// POST /api/auth/login - { email, senha }
router.post('/login', async (req, res, next) => {
  try {
    const { email, senha } = req.body || {};
    if (!email || !senha) return res.status(400).json({ erro: 'Informe email e senha.' });
    const user = await store.findUserByEmail(email);
    if (!user) return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    const ok = await bcrypt.compare(senha, user.senha_hash);
    if (!ok) return res.status(401).json({ erro: 'E-mail ou senha inválidos.' });
    const safe = { id: user.id, nome: user.nome, email: user.email };
    return res.json({ usuario: safe, token: signToken(safe) });
  } catch (e) { return next(e); }
});

// GET /api/auth/me - precisa do token
const auth = require('../middlewares/auth');
router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await store.findUserById(req.usuario.id);
    if (!user) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    return res.json({ usuario: user });
  } catch (e) { return next(e); }
});

module.exports = router;

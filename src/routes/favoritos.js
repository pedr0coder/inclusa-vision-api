const express = require('express');
const store = require('../db/store');
const auth = require('../middlewares/auth');

const router = express.Router();

// Todas as rotas de favoritos exigem login - o favorito é sempre do usuário do token.
router.use(auth);

// GET /api/favoritos - linhas favoritas do usuário logado
router.get('/', async (req, res, next) => {
  try {
    const linhas = await store.listFavoritos(req.usuario.id);
    return res.json({ data: linhas, total: linhas.length });
  } catch (e) { return next(e); }
});

// POST /api/favoritos - { linha_id }
router.post('/', async (req, res, next) => {
  try {
    const { linha_id } = req.body || {};
    if (!linha_id) return res.status(400).json({ erro: 'Informe linha_id.' });
    const linha = await store.addFavorito(req.usuario.id, linha_id);
    if (!linha) return res.status(404).json({ erro: 'Linha não encontrada.' });
    return res.status(201).json(linha);
  } catch (e) { return next(e); }
});

// DELETE /api/favoritos/:linhaId
router.delete('/:linhaId', async (req, res, next) => {
  try {
    const ok = await store.removeFavorito(req.usuario.id, req.params.linhaId);
    if (!ok) return res.status(404).json({ erro: 'Favorito não encontrado.' });
    return res.status(204).send();
  } catch (e) { return next(e); }
});

module.exports = router;

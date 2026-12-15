const express = require('express');
const store = require('../db/store');
const auth = require('../middlewares/auth');
const { parsePagination, parseBoolean } = require('../utils/pagination');

const router = express.Router();

// GET /api/linhas?search=simus&acessivel=true&page=1&limit=10
router.get('/', async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req);
    const result = await store.listLinhas({
      search: req.query.search || undefined,
      acessivel: parseBoolean(req.query.acessivel),
      page, limit,
    });
    return res.json(result);
  } catch (e) { return next(e); }
});

// GET /api/linhas/:id
router.get('/:id', async (req, res, next) => {
  try {
    const linha = await store.getLinha(req.params.id);
    if (!linha) return res.status(404).json({ erro: 'Linha não encontrada.' });
    return res.json(linha);
  } catch (e) { return next(e); }
});

// GET /api/linhas/:id/paradas - itinerário em ordem
router.get('/:id/paradas', async (req, res, next) => {
  try {
    const linha = await store.getLinha(req.params.id);
    if (!linha) return res.status(404).json({ erro: 'Linha não encontrada.' });
    const paradas = await store.listParadasByLinha(req.params.id);
    return res.json({ linha, paradas });
  } catch (e) { return next(e); }
});

// Escrita exige login (o app cria/edita linhas só para usuários autenticados)
router.post('/', auth, async (req, res, next) => {
  try {
    const { numero, nome, origem, destino, acessivel, ativa } = req.body || {};
    if (!numero || !nome || !origem || !destino) {
      return res.status(400).json({ erro: 'Informe numero, nome, origem e destino.' });
    }
    const linha = await store.createLinha({ numero, nome, origem, destino, acessivel, ativa });
    return res.status(201).json(linha);
  } catch (e) { return next(e); }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const linha = await store.updateLinha(req.params.id, req.body || {});
    if (!linha) return res.status(404).json({ erro: 'Linha não encontrada.' });
    return res.json(linha);
  } catch (e) { return next(e); }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const ok = await store.deleteLinha(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Linha não encontrada.' });
    return res.status(204).send();
  } catch (e) { return next(e); }
});

module.exports = router;

const express = require('express');
const store = require('../db/store');
const auth = require('../middlewares/auth');
const { parsePagination, parseBoolean } = require('../utils/pagination');

const router = express.Router();

// GET /api/paradas?search=terminal&acessivel=true&page=1&limit=10
router.get('/', async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req);
    const result = await store.listParadas({
      search: req.query.search || undefined,
      acessivel: parseBoolean(req.query.acessivel),
      page, limit,
    });
    return res.json(result);
  } catch (e) { return next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const parada = await store.getParada(req.params.id);
    if (!parada) return res.status(404).json({ erro: 'Parada não encontrada.' });
    return res.json(parada);
  } catch (e) { return next(e); }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { nome, endereco, latitude, longitude, acessivel } = req.body || {};
    if (!nome || !endereco) return res.status(400).json({ erro: 'Informe nome e endereco.' });
    const parada = await store.createParada({ nome, endereco, latitude, longitude, acessivel });
    return res.status(201).json(parada);
  } catch (e) { return next(e); }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const parada = await store.updateParada(req.params.id, req.body || {});
    if (!parada) return res.status(404).json({ erro: 'Parada não encontrada.' });
    return res.json(parada);
  } catch (e) { return next(e); }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const ok = await store.deleteParada(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Parada não encontrada.' });
    return res.status(204).send();
  } catch (e) { return next(e); }
});

module.exports = router;

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

// Saúde da API + do banco (não derruba o servidor se o MySQL estiver fora)
app.get('/health', async (req, res) => {
  try {
    const banco = await db.ping();
    return res.json({ status: 'ok', banco: banco.mode, projeto: 'inclusa-vision-api' });
  } catch (e) {
    return res.status(503).json({ status: 'ok', banco: 'indisponivel', erro: 'MySQL fora do ar. Rode: docker compose up -d' });
  }
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/linhas', require('./routes/linhas'));
app.use('/api/paradas', require('./routes/paradas'));
app.use('/api/favoritos', require('./routes/favoritos'));

app.use((req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(errorHandler);

module.exports = app;

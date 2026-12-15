// Camada de dados: mesma interface para MySQL e para o modo mock.
// MySQL é o banco principal. O mock (USE_MOCK_DB=true) usa os arrays de
// memoryData.js e existe só para testar a API sem subir o MySQL.
const db = require('../config/db');
const mem = require('./memoryData');

const isMock = () => process.env.USE_MOCK_DB === 'true';

function paginate(items, page, limit) {
  const total = items.length;
  const start = (page - 1) * limit;
  return { data: items.slice(start, start + limit), total, page, limit, totalPages: Math.ceil(total / limit) };
}

function matchSearch(row, search, fields) {
  if (!search) return true;
  const s = search.toLowerCase();
  return fields.some((f) => String(row[f] ?? '').toLowerCase().includes(s));
}

// ---------- Usuários ----------
async function findUserByEmail(email) {
  if (isMock()) return mem.usuarios.find((u) => u.email === email) || null;
  const rows = await db.query('SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ? LIMIT 1', [email]);
  return rows[0] || null;
}

async function findUserById(id) {
  if (isMock()) return mem.usuarios.find((u) => u.id === Number(id)) || null;
  const rows = await db.query('SELECT id, nome, email FROM usuarios WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function createUser({ nome, email, senha_hash }) {
  if (isMock()) {
    const id = Math.max(...mem.usuarios.map((u) => u.id)) + 1;
    const user = { id, nome, email, senha_hash };
    mem.usuarios.push(user);
    return { id, nome, email };
  }
  const r = await db.query('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)', [nome, email, senha_hash]);
  return { id: r.insertId, nome, email };
}

// ---------- Linhas ----------
async function listLinhas({ search, acessivel, page, limit }) {
  if (isMock()) {
    let items = mem.linhas.filter((l) => matchSearch(l, search, ['numero', 'nome', 'origem', 'destino']));
    if (acessivel !== undefined) items = items.filter((l) => l.acessivel === Number(acessivel));
    return paginate(items, page, limit);
  }
  const where = [];
  const params = [];
  if (search) { where.push('(numero LIKE ? OR nome LIKE ? OR origem LIKE ? OR destino LIKE ?)'); params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`); }
  if (acessivel !== undefined) { where.push('acessivel = ?'); params.push(Number(acessivel)); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [count] = await db.query(`SELECT COUNT(*) AS total FROM linhas ${clause}`, params);
  const rows = await db.query(`SELECT * FROM linhas ${clause} ORDER BY numero LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);
  return { data: rows, total: count.total, page, limit, totalPages: Math.ceil(count.total / limit) };
}

async function getLinha(id) {
  if (isMock()) return mem.linhas.find((l) => l.id === Number(id)) || null;
  const rows = await db.query('SELECT * FROM linhas WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function createLinha(d) {
  if (isMock()) {
    const id = Math.max(...mem.linhas.map((l) => l.id)) + 1;
    const linha = { id, acessivel: 1, ativa: 1, ...d };
    mem.linhas.push(linha);
    return linha;
  }
  const r = await db.query('INSERT INTO linhas (numero, nome, origem, destino, acessivel, ativa) VALUES (?, ?, ?, ?, ?, ?)',
    [d.numero, d.nome, d.origem, d.destino, d.acessivel ?? 1, d.ativa ?? 1]);
  return getLinha(r.insertId);
}

async function updateLinha(id, d) {
  if (isMock()) {
    const linha = mem.linhas.find((l) => l.id === Number(id));
    if (!linha) return null;
    Object.assign(linha, d);
    return linha;
  }
  const fields = [];
  const params = [];
  for (const k of ['numero', 'nome', 'origem', 'destino', 'acessivel', 'ativa']) {
    if (d[k] !== undefined) { fields.push(`${k} = ?`); params.push(d[k]); }
  }
  if (!fields.length) return getLinha(id);
  await db.query(`UPDATE linhas SET ${fields.join(', ')} WHERE id = ?`, [...params, id]);
  return getLinha(id);
}

async function deleteLinha(id) {
  if (isMock()) {
    const i = mem.linhas.findIndex((l) => l.id === Number(id));
    if (i === -1) return false;
    mem.linhas.splice(i, 1);
    return true;
  }
  const r = await db.query('DELETE FROM linhas WHERE id = ?', [id]);
  return r.affectedRows > 0;
}

async function listParadasByLinha(linhaId) {
  if (isMock()) {
    return mem.linhaParada
      .filter((lp) => lp.linha_id === Number(linhaId))
      .sort((a, b) => a.ordem - b.ordem)
      .map((lp) => ({ ...mem.paradas.find((p) => p.id === lp.parada_id), ordem: lp.ordem, tempo_estimado_minutos: lp.tempo_estimado_minutos }));
  }
  return db.query(
    `SELECT p.*, lp.ordem, lp.tempo_estimado_minutos
     FROM linha_parada lp JOIN paradas p ON p.id = lp.parada_id
     WHERE lp.linha_id = ? ORDER BY lp.ordem`, [linhaId]);
}

// ---------- Paradas ----------
async function listParadas({ search, acessivel, page, limit }) {
  if (isMock()) {
    let items = mem.paradas.filter((p) => matchSearch(p, search, ['nome', 'endereco']));
    if (acessivel !== undefined) items = items.filter((p) => p.acessivel === Number(acessivel));
    return paginate(items, page, limit);
  }
  const where = [];
  const params = [];
  if (search) { where.push('(nome LIKE ? OR endereco LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }
  if (acessivel !== undefined) { where.push('acessivel = ?'); params.push(Number(acessivel)); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const [count] = await db.query(`SELECT COUNT(*) AS total FROM paradas ${clause}`, params);
  const rows = await db.query(`SELECT * FROM paradas ${clause} ORDER BY nome LIMIT ? OFFSET ?`, [...params, limit, (page - 1) * limit]);
  return { data: rows, total: count.total, page, limit, totalPages: Math.ceil(count.total / limit) };
}

async function getParada(id) {
  if (isMock()) return mem.paradas.find((p) => p.id === Number(id)) || null;
  const rows = await db.query('SELECT * FROM paradas WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

async function createParada(d) {
  if (isMock()) {
    const id = Math.max(...mem.paradas.map((p) => p.id)) + 1;
    const parada = { id, acessivel: 1, ...d };
    mem.paradas.push(parada);
    return parada;
  }
  const r = await db.query('INSERT INTO paradas (nome, endereco, latitude, longitude, acessivel) VALUES (?, ?, ?, ?, ?)',
    [d.nome, d.endereco, d.latitude ?? null, d.longitude ?? null, d.acessivel ?? 1]);
  return getParada(r.insertId);
}

async function updateParada(id, d) {
  if (isMock()) {
    const p = mem.paradas.find((x) => x.id === Number(id));
    if (!p) return null;
    Object.assign(p, d);
    return p;
  }
  const fields = [];
  const params = [];
  for (const k of ['nome', 'endereco', 'latitude', 'longitude', 'acessivel']) {
    if (d[k] !== undefined) { fields.push(`${k} = ?`); params.push(d[k]); }
  }
  if (!fields.length) return getParada(id);
  await db.query(`UPDATE paradas SET ${fields.join(', ')} WHERE id = ?`, [...params, id]);
  return getParada(id);
}

async function deleteParada(id) {
  if (isMock()) {
    const i = mem.paradas.findIndex((p) => p.id === Number(id));
    if (i === -1) return false;
    mem.paradas.splice(i, 1);
    return true;
  }
  const r = await db.query('DELETE FROM paradas WHERE id = ?', [id]);
  return r.affectedRows > 0;
}

// ---------- Favoritos ----------
async function listFavoritos(usuarioId) {
  if (isMock()) {
    return mem.favoritos
      .filter((f) => f.usuario_id === Number(usuarioId))
      .map((f) => mem.linhas.find((l) => l.id === f.linha_id))
      .filter(Boolean);
  }
  return db.query(
    `SELECT l.* FROM favoritos f JOIN linhas l ON l.id = f.linha_id
     WHERE f.usuario_id = ? ORDER BY f.created_at DESC`, [usuarioId]);
}

async function addFavorito(usuarioId, linhaId) {
  const linha = await getLinha(linhaId);
  if (!linha) return null;
  if (isMock()) {
    if (mem.favoritos.some((f) => f.usuario_id === Number(usuarioId) && f.linha_id === Number(linhaId))) return linha;
    mem.favoritos.push({ id: Math.max(...mem.favoritos.map((f) => f.id)) + 1, usuario_id: Number(usuarioId), linha_id: Number(linhaId) });
    return linha;
  }
  await db.query('INSERT IGNORE INTO favoritos (usuario_id, linha_id) VALUES (?, ?)', [usuarioId, linhaId]);
  return linha;
}

async function removeFavorito(usuarioId, linhaId) {
  if (isMock()) {
    const i = mem.favoritos.findIndex((f) => f.usuario_id === Number(usuarioId) && f.linha_id === Number(linhaId));
    if (i === -1) return false;
    mem.favoritos.splice(i, 1);
    return true;
  }
  const r = await db.query('DELETE FROM favoritos WHERE usuario_id = ? AND linha_id = ?', [usuarioId, linhaId]);
  return r.affectedRows > 0;
}

module.exports = {
  isMock, findUserByEmail, findUserById, createUser,
  listLinhas, getLinha, createLinha, updateLinha, deleteLinha, listParadasByLinha,
  listParadas, getParada, createParada, updateParada, deleteParada,
  listFavoritos, addFavorito, removeFavorito,
};

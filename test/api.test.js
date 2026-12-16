// Testes automatizados da API com o runner nativo do Node (node:test).
// Rodam em modo mock (USE_MOCK_DB=true), sem precisar de MySQL no ar.
// Comando: npm test
process.env.USE_MOCK_DB = 'true';
process.env.JWT_SECRET = 'segredo-de-teste';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let server;
let base;
let token;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function req(method, path, { body, auth } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = `Bearer ${auth}`;
  const res = await fetch(base + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, json: text ? JSON.parse(text) : null };
}

test('GET /health responde ok em modo mock', async () => {
  const r = await req('GET', '/health');
  assert.equal(r.status, 200);
  assert.equal(r.json.status, 'ok');
  assert.equal(r.json.banco, 'mock');
});

test('GET /api/linhas lista com paginação', async () => {
  const r = await req('GET', '/api/linhas?page=1&limit=2');
  assert.equal(r.status, 200);
  assert.equal(r.json.data.length, 2);
  assert.equal(r.json.total, 5);
  assert.equal(r.json.totalPages, 3);
});

test('GET /api/linhas busca por texto e filtra acessível', async () => {
  const busca = await req('GET', '/api/linhas?search=simus');
  assert.equal(busca.json.total, 1);
  assert.equal(busca.json.data[0].numero, '101');
  const acessiveis = await req('GET', '/api/linhas?acessivel=true');
  assert.ok(acessiveis.json.data.every((l) => l.acessivel === 1));
  assert.equal(acessiveis.json.total, 4);
});

test('GET /api/linhas/:id e itinerário em ordem', async () => {
  const linha = await req('GET', '/api/linhas/1');
  assert.equal(linha.status, 200);
  assert.equal(linha.json.numero, '101');
  const it = await req('GET', '/api/linhas/1/paradas');
  assert.equal(it.status, 200);
  assert.equal(it.json.paradas.length, 5);
  const ordens = it.json.paradas.map((p) => p.ordem);
  assert.deepEqual(ordens, [...ordens].sort((a, b) => a - b));
});

test('GET /api/linhas/:id inexistente retorna 404', async () => {
  const r = await req('GET', '/api/linhas/9999');
  assert.equal(r.status, 404);
});

test('GET /api/paradas lista, busca e detalha', async () => {
  const lista = await req('GET', '/api/paradas?limit=100');
  assert.equal(lista.json.total, 12);
  const busca = await req('GET', '/api/paradas?search=terminal');
  assert.ok(busca.json.total >= 2);
  const uma = await req('GET', '/api/paradas/1');
  assert.equal(uma.json.nome, 'Terminal São Paulo');
  const nao = await req('GET', '/api/paradas/9999');
  assert.equal(nao.status, 404);
});

test('POST /api/auth/register valida campos e senha curta', async () => {
  const sem = await req('POST', '/api/auth/register', { body: { nome: 'X' } });
  assert.equal(sem.status, 400);
  const curta = await req('POST', '/api/auth/register', {
    body: { nome: 'Teste', email: 'curta@teste.com', senha: '123' },
  });
  assert.equal(curta.status, 400);
});

test('POST /api/auth/register cria usuário e devolve token', async () => {
  const r = await req('POST', '/api/auth/register', {
    body: { nome: 'Usuária Teste', email: 'nova@teste.com', senha: 'senha123' },
  });
  assert.equal(r.status, 201);
  assert.equal(r.json.usuario.email, 'nova@teste.com');
  assert.ok(r.json.token);
  token = r.json.token;
});

test('POST /api/auth/register com email repetido retorna 409', async () => {
  const r = await req('POST', '/api/auth/register', {
    body: { nome: 'Outra', email: 'nova@teste.com', senha: 'senha123' },
  });
  assert.equal(r.status, 409);
});

test('POST /api/auth/login aceita seed e recusa senha errada', async () => {
  const ok = await req('POST', '/api/auth/login', {
    body: { email: 'ana@teste.com', senha: 'senha123' },
  });
  assert.equal(ok.status, 200);
  assert.ok(ok.json.token);
  const errada = await req('POST', '/api/auth/login', {
    body: { email: 'ana@teste.com', senha: 'errada123' },
  });
  assert.equal(errada.status, 401);
  const sem = await req('POST', '/api/auth/login', { body: {} });
  assert.equal(sem.status, 400);
});

test('GET /api/auth/me exige token válido', async () => {
  const sem = await req('GET', '/api/auth/me');
  assert.equal(sem.status, 401);
  const invalido = await req('GET', '/api/auth/me', { auth: 'token-lixo' });
  assert.equal(invalido.status, 401);
  const ok = await req('GET', '/api/auth/me', { auth: token });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.usuario.email, 'nova@teste.com');
});

test('Escrita de linhas exige login e funciona autenticada', async () => {
  const sem = await req('POST', '/api/linhas', {
    body: { numero: '999', nome: 'Teste', origem: 'A', destino: 'B' },
  });
  assert.equal(sem.status, 401);
  const criada = await req('POST', '/api/linhas', {
    auth: token,
    body: { numero: '999', nome: 'Linha Teste', origem: 'A', destino: 'B' },
  });
  assert.equal(criada.status, 201);
  const id = criada.json.id;
  const editada = await req('PUT', `/api/linhas/${id}`, {
    auth: token,
    body: { nome: 'Linha Teste Editada' },
  });
  assert.equal(editada.json.nome, 'Linha Teste Editada');
  const removida = await req('DELETE', `/api/linhas/${id}`, { auth: token });
  assert.equal(removida.status, 204);
  const sumiu = await req('GET', `/api/linhas/${id}`);
  assert.equal(sumiu.status, 404);
});

test('POST /api/linhas sem campos obrigatórios retorna 400', async () => {
  const r = await req('POST', '/api/linhas', { auth: token, body: { numero: '1' } });
  assert.equal(r.status, 400);
});

test('Escrita de paradas autenticada: criar, editar, remover', async () => {
  const criada = await req('POST', '/api/paradas', {
    auth: token,
    body: { nome: 'Parada Teste', endereco: 'Rua Teste, 1' },
  });
  assert.equal(criada.status, 201);
  const id = criada.json.id;
  const editada = await req('PUT', `/api/paradas/${id}`, {
    auth: token,
    body: { acessivel: 0 },
  });
  assert.equal(editada.json.acessivel, 0);
  const removida = await req('DELETE', `/api/paradas/${id}`, { auth: token });
  assert.equal(removida.status, 204);
});

test('Favoritos: listar, adicionar, duplicar sem erro e remover', async () => {
  const semLogin = await req('GET', '/api/favoritos');
  assert.equal(semLogin.status, 401);
  const vazia = await req('GET', '/api/favoritos', { auth: token });
  assert.equal(vazia.json.total, 0);
  const add = await req('POST', '/api/favoritos', { auth: token, body: { linha_id: 2 } });
  assert.equal(add.status, 201);
  assert.equal(add.json.numero, '203');
  const dup = await req('POST', '/api/favoritos', { auth: token, body: { linha_id: 2 } });
  assert.equal(dup.status, 201);
  const lista = await req('GET', '/api/favoritos', { auth: token });
  assert.equal(lista.json.total, 1);
  const inexistente = await req('POST', '/api/favoritos', { auth: token, body: { linha_id: 9999 } });
  assert.equal(inexistente.status, 404);
  const semCampo = await req('POST', '/api/favoritos', { auth: token, body: {} });
  assert.equal(semCampo.status, 400);
  const removido = await req('DELETE', '/api/favoritos/2', { auth: token });
  assert.equal(removido.status, 204);
  const deNovo = await req('DELETE', '/api/favoritos/2', { auth: token });
  assert.equal(deNovo.status, 404);
});

test('Rota desconhecida retorna 404 em JSON', async () => {
  const r = await req('GET', '/api/nao-existe');
  assert.equal(r.status, 404);
  assert.ok(r.json.erro);
});

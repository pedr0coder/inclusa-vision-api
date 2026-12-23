# Inclusa Vision API

[![CI](https://github.com/pedr0coder/inclusa-vision-api/actions/workflows/ci.yml/badge.svg)](https://github.com/pedr0coder/inclusa-vision-api/actions/workflows/ci.yml)

API backend do **Inclusa Vision** - acessibilidade no transporte público para pessoas com deficiência visual, em Sorocaba/SP.

Site do projeto: [inclusavision.com.br](https://inclusavision.com.br)

## O problema

Quem tem deficiência visual depende do ônibus para se deslocar, mas a informação sobre linhas, paradas e itinerários é difícil de acessar: não dá para saber se o ônibus é acessível, onde ele para, nem salvar as linhas que a pessoa usa todo dia. O app Inclusa Vision resolve a ponta do usuário (navegação acessível, linhas, comando de voz); esta API é o backend dele: guarda usuários, linhas, paradas, itinerários e favoritos, com autenticação.

## Arquitetura

```
inclusa-vision-api/
├── schema.sql / seed.sql   # banco MySQL: tabelas + dados de exemplo (Sorocaba)
├── docker-compose.yml      # sobe o MySQL 8.0 local com schema + seed
├── docs/queries.sql        # 10 consultas SQL de exemplo
└── src/
    ├── server.js           # sobe o servidor
    ├── app.js              # Express, rotas, /health, tratamento de erro
    ├── config/db.js        # pool MySQL (mysql2/promise)
    ├── db/store.js         # camada de dados (MySQL; mock em memória p/ testes)
    ├── db/memoryData.js    # dados do seed em memória (só p/ USE_MOCK_DB=true)
    ├── middlewares/        # auth JWT, errorHandler
    ├── routes/             # auth, linhas, paradas, favoritos
    └── utils/              # paginação e filtros
```

- **Stack:** Node.js 18+ (Express 4), MySQL 8.0 (`mysql2/promise`), JWT + bcryptjs.
- **Auth:** registro/login com senha hasheada (bcrypt, custo 10) e token JWT (`Authorization: Bearer <token>`, 7 dias). Rotas de leitura são públicas; criar/editar/excluir e favoritos exigem login.
- **Banco principal: MySQL.** O modo mock (`USE_MOCK_DB=true`) existe só para testar a API sem subir o MySQL - ele usa os mesmos dados do `seed.sql` em memória e **não** substitui o banco em produção.

## Diagrama ER (texto)

```
usuarios 1───* favoritos *───1 linhas
linhas   1───* linha_parada *───1 paradas
```

| Tabela | Campos principais | Relações |
|---|---|---|
| `usuarios` | id, nome, email (único), senha_hash | 1:N favoritos |
| `linhas` | id, numero (único), nome, origem, destino, acessivel, ativa | 1:N linha_parada, 1:N favoritos |
| `paradas` | id, nome, endereco, latitude, longitude, acessivel | 1:N linha_parada |
| `linha_parada` | id, linha_id, parada_id, ordem, tempo_estimado_minutos | FK linhas + paradas, única (linha_id, parada_id) e (linha_id, ordem) |
| `favoritos` | id, usuario_id, linha_id | FK usuarios + linhas, única (usuario_id, linha_id) |

Índices em `email`, `numero`, `(ativa, acessivel)`, `nome` de parada e `usuario_id` em favoritos. Todas as FKs usam `ON DELETE CASCADE`.

## Como rodar em 3 comandos

```bash
cp .env.example .env        # 1. configurar (opcional: os padrões já batem com o docker-compose)
docker compose up -d        # 2. subir o MySQL com schema + seed
npm install && npm run dev  # 3. instalar e rodar a API em http://localhost:3000
```

Sem Docker, rode o MySQL local e aplique o banco na mão:

```bash
npm run migrate   # aplica schema.sql
npm run seed      # aplica seed.sql (usuários de teste com senha "senha123")
npm start
```

### Testar sem MySQL (modo mock)

```bash
USE_MOCK_DB=true npm run dev
# ou: USE_MOCK_DB=true PORT=3000 node src/server.js
```

> **O que foi testado:** em 15/12/2026 a API foi validada contra um banco real compatível com MySQL - MariaDB 10.11 local (não o MySQL 8.0 oficial do `docker-compose.yml`, que segue sem teste neste ambiente por não haver Docker aqui). `npm run migrate` e `npm run seed` aplicados (inclusive duas vezes, sem duplicar dados), as 10 consultas de `docs/queries.sql` executadas e os endpoints principais testados de ponta a ponta: `/health` com `banco: "mysql"`, listagem/busca de linhas e paradas, itinerário, login com usuário do seed, favoritos (criar/listar/remover) e escrita autenticada. Antes disso, o servidor também já subia em modo mock (`USE_MOCK_DB=true`).

### Testes automatizados

```bash
npm test
```

A suíte em `test/api.test.js` usa o runner nativo do Node (`node:test`, sem dependência extra) e roda em modo mock, sem precisar de MySQL no ar. São 16 testes cobrindo `/health`, listagem, busca, filtro e paginação de linhas e paradas, itinerário, registro, login, token JWT, escrita autenticada e favoritos, incluindo os erros 400, 401, 404 e 409.

## Endpoints

Base: `http://localhost:3000`. Respostas em JSON. Listas usam paginação: `?page=1&limit=10` (padrão 10, máximo 100).

### Saúde

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/health` | - | Status da API e do banco (`mysql`, `mock` ou `indisponivel`) |

```bash
curl http://localhost:3000/health
# {"status":"ok","banco":"mock","projeto":"inclusa-vision-api"}
```

### Auth - `/api/auth`

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | - | Cria usuário e devolve token |
| POST | `/api/auth/login` | - | Login e devolve token |
| GET | `/api/auth/me` | Sim | Dados do usuário do token |

```bash
# Registro
curl -X POST http://localhost:3000/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Pedro","email":"pedro@teste.com","senha":"senha123"}'
# {"usuario":{"id":4,"nome":"Pedro","email":"pedro@teste.com"},"token":"eyJ..."}

# Login (usuário de teste do seed)
curl -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana@teste.com","senha":"senha123"}'
# {"usuario":{"id":1,"nome":"Ana Souza","email":"ana@teste.com"},"token":"eyJ..."}
```

Guarde o token: `TOKEN=eyJ...` e use `-H "Authorization: Bearer $TOKEN"` nas rotas protegidas.

### Linhas - `/api/linhas`

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/linhas?search=&acessivel=&page=&limit=` | - | Lista com busca e filtro |
| GET | `/api/linhas/:id` | - | Uma linha |
| GET | `/api/linhas/:id/paradas` | - | Itinerário da linha, em ordem |
| POST | `/api/linhas` | Sim | Cria linha |
| PUT | `/api/linhas/:id` | Sim | Atualiza linha |
| DELETE | `/api/linhas/:id` | Sim | Remove linha |

```bash
# Listar linhas acessíveis buscando "simus"
curl "http://localhost:3000/api/linhas?search=simus&acessivel=true"
# {"data":[{"id":1,"numero":"101","nome":"Terminal São Paulo x Jardim Simus","origem":"Terminal São Paulo","destino":"Jardim Simus","acessivel":1,"ativa":1}],"total":1,"page":1,"limit":10,"totalPages":1}

# Itinerário da linha 101
curl http://localhost:3000/api/linhas/1/paradas
# {"linha":{...},"paradas":[{"id":1,"nome":"Terminal São Paulo","ordem":1,"tempo_estimado_minutos":0}, ...]}

# Criar linha (precisa de token)
curl -X POST http://localhost:3000/api/linhas \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"numero":"601","nome":"Terminal São Paulo x Vila Angélica","origem":"Terminal São Paulo","destino":"Vila Angélica","acessivel":true}'
```

### Paradas - `/api/paradas`

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/paradas?search=&acessivel=&page=&limit=` | - | Lista com busca e filtro |
| GET | `/api/paradas/:id` | - | Uma parada |
| POST | `/api/paradas` | Sim | Cria parada |
| PUT | `/api/paradas/:id` | Sim | Atualiza parada |
| DELETE | `/api/paradas/:id` | Sim | Remove parada |

```bash
curl "http://localhost:3000/api/paradas?search=terminal&limit=5"
```

### Favoritos - `/api/favoritos` (sempre com token)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/favoritos` | Sim | Linhas favoritas do usuário logado |
| POST | `/api/favoritos` | Sim | Favorita uma linha - `{ "linha_id": 1 }` |
| DELETE | `/api/favoritos/:linhaId` | Sim | Desfavorita |

```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/api/favoritos
# {"data":[{"id":1,"numero":"101","nome":"Terminal São Paulo x Jardim Simus",...}],"total":2}

curl -X POST http://localhost:3000/api/favoritos \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"linha_id":2}'
```

## Consultas SQL de exemplo

Em `docs/queries.sql` há 10 consultas prontas, entre elas:

1. Linhas acessíveis ordenadas pelo número
2. Busca de linhas por texto
3. Itinerário completo de uma linha, em ordem
4. Quantas paradas cada linha tem
5. Paradas acessíveis
6. Favoritos de um usuário
7. Linhas mais favoritadas (ranking)
8. Paradas que atendem mais de uma linha
9. Tempo total de viagem por linha
10. Usuários e quantos favoritos cada um tem

## Dados de exemplo (seed)

- **5 linhas** de Sorocaba: 101 (São Paulo × Jardim Simus), 203 (Santo Antônio × Vila Hortência), 301 (São Paulo × Éden), 402 (Santo Antônio × Jardim Iguatemi, sem acessibilidade), 507 (São Paulo × Cajuru).
- **12 paradas** reais de exemplo (terminais, praça, shopping, bairros) com latitude/longitude.
- **3 usuários de teste**, todos com senha `senha123`: Ana Souza (`ana@teste.com`), Carlos Lima (`carlos@teste.com`), Mariana Alves (`mariana@teste.com`).
- Favoritos de exemplo já ligados entre eles.

## Próximos passos

- [x] Validar com banco real compatível com MySQL (MariaDB 10.11 local, 15/12/2026): `npm run migrate && npm run seed` + endpoints principais.
- [ ] Validar também com o MySQL 8.0 oficial via `docker compose up -d` em uma máquina com Docker.
- [x] Testes automatizados: suíte com 16 testes usando o runner nativo do Node (`npm test`), rodando em modo mock e no CI do GitHub Actions.
- [ ] Paginação/filtro também em `/api/linhas/:id/paradas` e busca por proximidade (latitude/longitude).
- [x] Publicar no GitHub como repositório próprio e fixar no perfil.

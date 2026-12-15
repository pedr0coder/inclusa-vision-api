-- Inclusa Vision - consultas SQL de exemplo
-- Rode no MySQL: mysql -u inclusa -p inclusa_vision < docs/queries.sql
-- (ou copie cada consulta e rode no seu cliente MySQL favorito)

-- 1. Todas as linhas acessíveis, ordenadas pelo número
SELECT id, numero, nome, origem, destino
FROM linhas
WHERE acessivel = 1 AND ativa = 1
ORDER BY numero;

-- 2. Buscar linhas por texto (nome, origem ou destino)
SELECT id, numero, nome, origem, destino
FROM linhas
WHERE nome LIKE '%Simus%' OR origem LIKE '%Simus%' OR destino LIKE '%Simus%';

-- 3. Itinerário completo de uma linha, em ordem (linha 101)
SELECT p.nome AS parada, p.endereco, lp.ordem, lp.tempo_estimado_minutos
FROM linha_parada lp
JOIN paradas p ON p.id = lp.parada_id
WHERE lp.linha_id = 1
ORDER BY lp.ordem;

-- 4. Quantas paradas cada linha tem
SELECT l.numero, l.nome, COUNT(lp.parada_id) AS total_paradas
FROM linhas l
LEFT JOIN linha_parada lp ON lp.linha_id = l.id
GROUP BY l.id, l.numero, l.nome
ORDER BY total_paradas DESC;

-- 5. Paradas acessíveis em Sorocaba
SELECT nome, endereco
FROM paradas
WHERE acessivel = 1
ORDER BY nome;

-- 6. Linhas favoritas de um usuário (Ana, id 1) com os dados da linha
SELECT u.nome AS usuario, l.numero, l.nome AS linha, l.origem, l.destino
FROM favoritos f
JOIN usuarios u ON u.id = f.usuario_id
JOIN linhas l ON l.id = f.linha_id
WHERE f.usuario_id = 1;

-- 7. Linhas mais favoritadas (ranking)
SELECT l.numero, l.nome, COUNT(f.id) AS total_favoritos
FROM linhas l
LEFT JOIN favoritos f ON f.linha_id = l.id
GROUP BY l.id, l.numero, l.nome
ORDER BY total_favoritos DESC, l.numero;

-- 8. Paradas que atendem mais de uma linha (pontos de integração)
SELECT p.nome, COUNT(DISTINCT lp.linha_id) AS total_linhas
FROM paradas p
JOIN linha_parada lp ON lp.parada_id = p.id
GROUP BY p.id, p.nome
HAVING total_linhas > 1
ORDER BY total_linhas DESC;

-- 9. Tempo médio de viagem por linha (até a última parada)
SELECT l.numero, MAX(lp.tempo_estimado_minutos) AS tempo_total_minutos
FROM linhas l
JOIN linha_parada lp ON lp.linha_id = l.id
GROUP BY l.id, l.numero
ORDER BY tempo_total_minutos DESC;

-- 10. Usuários cadastrados e quantos favoritos cada um tem
SELECT u.nome, u.email, COUNT(f.id) AS total_favoritos
FROM usuarios u
LEFT JOIN favoritos f ON f.usuario_id = u.id
GROUP BY u.id, u.nome, u.email
ORDER BY total_favoritos DESC;

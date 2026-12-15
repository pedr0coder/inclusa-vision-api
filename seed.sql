-- Inclusa Vision - seed de exemplo (Sorocaba/SP)
-- Senha de todos os usuários de teste: senha123
-- Hash bcrypt gerado com bcryptjs, custo 10:
--   $2a$10$0qW/xz6vNV27M7vSdJX3JOXtyyAygCql0lZAvmArViE4i/Gf6h8qy
-- Ids explicitos: linha_parada/favoritos referenciam esses ids e o seed pode ser
-- re-executado sem duplicar registros (ON DUPLICATE KEY UPDATE).
-- Rode com: mysql -u inclusa -p inclusa_vision < seed.sql
USE inclusa_vision;

INSERT INTO usuarios (id, nome, email, senha_hash) VALUES
  (1, 'Ana Souza', 'ana@teste.com', '$2a$10$0qW/xz6vNV27M7vSdJX3JOXtyyAygCql0lZAvmArViE4i/Gf6h8qy'),
  (2, 'Carlos Lima', 'carlos@teste.com', '$2a$10$0qW/xz6vNV27M7vSdJX3JOXtyyAygCql0lZAvmArViE4i/Gf6h8qy'),
  (3, 'Mariana Alves', 'mariana@teste.com', '$2a$10$0qW/xz6vNV27M7vSdJX3JOXtyyAygCql0lZAvmArViE4i/Gf6h8qy')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

INSERT INTO linhas (id, numero, nome, origem, destino, acessivel, ativa) VALUES
  (1, '101', 'Terminal São Paulo x Jardim Simus', 'Terminal São Paulo', 'Jardim Simus', 1, 1),
  (2, '203', 'Terminal Santo Antônio x Vila Hortência', 'Terminal Santo Antônio', 'Vila Hortência', 1, 1),
  (3, '301', 'Terminal São Paulo x Éden', 'Terminal São Paulo', 'Éden', 1, 1),
  (4, '402', 'Terminal Santo Antônio x Jardim Iguatemi', 'Terminal Santo Antônio', 'Jardim Iguatemi', 0, 1),
  (5, '507', 'Terminal São Paulo x Cajuru', 'Terminal São Paulo', 'Cajuru', 1, 1)
ON DUPLICATE KEY UPDATE nome = VALUES(nome), origem = VALUES(origem), destino = VALUES(destino);

INSERT INTO paradas (id, nome, endereco, latitude, longitude, acessivel) VALUES
  (1, 'Terminal São Paulo', 'Av. Afonso Vergueiro, 1230 - Centro, Sorocaba - SP', -23.5015000, -47.4580000, 1),
  (2, 'Terminal Santo Antônio', 'Av. Afonso Vergueiro, 2500 - Vila Hortência, Sorocaba - SP', -23.5120000, -47.4720000, 1),
  (3, 'Praça Coronel Fernando Prestes', 'Praça Cel. Fernando Prestes - Centro, Sorocaba - SP', -23.5002000, -47.4589000, 1),
  (4, 'Shopping Iguatemi Esplanada', 'Av. Gisele Constantino, 1850 - Parque Bela Vista, Sorocaba - SP', -23.5210000, -47.4860000, 1),
  (5, 'Parque das Águas', 'Av. Dom Aguirre, 1400 - Jardim dos Estados, Sorocaba - SP', -23.5070000, -47.4520000, 1),
  (6, 'Av. Itavuvu, 1200', 'Av. Itavuvu, 1200 - Vila Olímpia, Sorocaba - SP', -23.4950000, -47.4410000, 0),
  (7, 'Jardim Simus', 'Rua Antônio Silva Saladino, 300 - Jardim Simus, Sorocaba - SP', -23.4890000, -47.4300000, 1),
  (8, 'Vila Hortência', 'Rua Chile, 500 - Vila Hortência, Sorocaba - SP', -23.5150000, -47.4700000, 1),
  (9, 'Éden', 'Av. Independência, 800 - Éden, Sorocaba - SP', -23.5300000, -47.4200000, 1),
  (10, 'Jardim Iguatemi', 'Av. Adão Pereira de Camargo, 700 - Jardim Iguatemi, Sorocaba - SP', -23.5250000, -47.4900000, 1),
  (11, 'Cajuru', 'Estrada do Cajuru, 1500 - Cajuru, Sorocaba - SP', -23.5400000, -47.4000000, 1),
  (12, 'Aparecidinha', 'Av. Três de Março, 2000 - Aparecidinha, Sorocaba - SP', -23.4800000, -47.4600000, 0)
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

-- Itinerários (linha -> paradas em ordem)
INSERT INTO linha_parada (linha_id, parada_id, ordem, tempo_estimado_minutos) VALUES
  (1, 1, 1, 0), (1, 3, 2, 6), (1, 5, 3, 12), (1, 6, 4, 18), (1, 7, 5, 26),
  (2, 2, 1, 0), (2, 8, 2, 8), (2, 3, 3, 15), (2, 4, 4, 24),
  (3, 1, 1, 0), (3, 3, 2, 7), (3, 5, 3, 14), (3, 9, 4, 30),
  (4, 2, 1, 0), (4, 8, 2, 6), (4, 10, 3, 18), (4, 4, 4, 25),
  (5, 1, 1, 0), (5, 12, 2, 10), (5, 3, 3, 18), (5, 11, 4, 32)
ON DUPLICATE KEY UPDATE tempo_estimado_minutos = VALUES(tempo_estimado_minutos);

INSERT INTO favoritos (usuario_id, linha_id) VALUES
  (1, 1), (1, 3),
  (2, 2),
  (3, 1), (3, 5)
ON DUPLICATE KEY UPDATE usuario_id = VALUES(usuario_id);

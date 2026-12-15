-- Inclusa Vision - schema MySQL 8.0
-- Banco: inclusa_vision
-- Rode com: mysql -u inclusa -p inclusa_vision < schema.sql
-- ou deixe o docker-compose aplicar na primeira subida.

CREATE DATABASE IF NOT EXISTS inclusa_vision
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inclusa_vision;

-- Usuários (login/cadastro do app)
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_usuarios_email (email)
) ENGINE=InnoDB;

-- Linhas de ônibus
CREATE TABLE IF NOT EXISTS linhas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(20) NOT NULL UNIQUE,
  nome VARCHAR(150) NOT NULL,
  origem VARCHAR(150) NOT NULL,
  destino VARCHAR(150) NOT NULL,
  acessivel TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = ônibus com acessibilidade (rampa, áudio)',
  ativa TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_linhas_numero (numero),
  INDEX idx_linhas_ativa_acessivel (ativa, acessivel),
  FULLTEXT INDEX ft_linhas_nome (nome, origem, destino)
) ENGINE=InnoDB;

-- Paradas / pontos de ônibus
CREATE TABLE IF NOT EXISTS paradas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  endereco VARCHAR(255) NOT NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  acessivel TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = parada acessível (piso tátil, rampa)',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_paradas_nome (nome)
) ENGINE=InnoDB;

-- Relação N:N linha <-> parada, com ordem do itinerário
CREATE TABLE IF NOT EXISTS linha_parada (
  id INT AUTO_INCREMENT PRIMARY KEY,
  linha_id INT NOT NULL,
  parada_id INT NOT NULL,
  ordem INT NOT NULL COMMENT 'posição da parada no itinerário da linha',
  tempo_estimado_minutos INT NULL COMMENT 'minutos desde o início da linha até esta parada',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_linha_parada (linha_id, parada_id),
  UNIQUE KEY uk_linha_ordem (linha_id, ordem),
  INDEX idx_lp_parada (parada_id),
  CONSTRAINT fk_lp_linha FOREIGN KEY (linha_id) REFERENCES linhas (id) ON DELETE CASCADE,
  CONSTRAINT fk_lp_parada FOREIGN KEY (parada_id) REFERENCES paradas (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Linhas favoritas de cada usuário
CREATE TABLE IF NOT EXISTS favoritos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  linha_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_favorito (usuario_id, linha_id),
  INDEX idx_favoritos_usuario (usuario_id),
  CONSTRAINT fk_fav_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_linha FOREIGN KEY (linha_id) REFERENCES linhas (id) ON DELETE CASCADE
) ENGINE=InnoDB;

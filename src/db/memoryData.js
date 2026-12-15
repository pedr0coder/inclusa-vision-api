// Dados em memória com o MESMO formato do seed.sql.
// Usado só quando USE_MOCK_DB=true (teste sem MySQL). Não é o banco principal.
const HASH_SENHA123 = '$2a$10$0qW/xz6vNV27M7vSdJX3JOXtyyAygCql0lZAvmArViE4i/Gf6h8qy'; // senha123

const usuarios = [
  { id: 1, nome: 'Ana Souza', email: 'ana@teste.com', senha_hash: HASH_SENHA123 },
  { id: 2, nome: 'Carlos Lima', email: 'carlos@teste.com', senha_hash: HASH_SENHA123 },
  { id: 3, nome: 'Mariana Alves', email: 'mariana@teste.com', senha_hash: HASH_SENHA123 },
];

const linhas = [
  { id: 1, numero: '101', nome: 'Terminal São Paulo x Jardim Simus', origem: 'Terminal São Paulo', destino: 'Jardim Simus', acessivel: 1, ativa: 1 },
  { id: 2, numero: '203', nome: 'Terminal Santo Antônio x Vila Hortência', origem: 'Terminal Santo Antônio', destino: 'Vila Hortência', acessivel: 1, ativa: 1 },
  { id: 3, numero: '301', nome: 'Terminal São Paulo x Éden', origem: 'Terminal São Paulo', destino: 'Éden', acessivel: 1, ativa: 1 },
  { id: 4, numero: '402', nome: 'Terminal Santo Antônio x Jardim Iguatemi', origem: 'Terminal Santo Antônio', destino: 'Jardim Iguatemi', acessivel: 0, ativa: 1 },
  { id: 5, numero: '507', nome: 'Terminal São Paulo x Cajuru', origem: 'Terminal São Paulo', destino: 'Cajuru', acessivel: 1, ativa: 1 },
];

const paradas = [
  { id: 1, nome: 'Terminal São Paulo', endereco: 'Av. Afonso Vergueiro, 1230 - Centro, Sorocaba - SP', latitude: -23.5015, longitude: -47.458, acessivel: 1 },
  { id: 2, nome: 'Terminal Santo Antônio', endereco: 'Av. Afonso Vergueiro, 2500 - Vila Hortência, Sorocaba - SP', latitude: -23.512, longitude: -47.472, acessivel: 1 },
  { id: 3, nome: 'Praça Coronel Fernando Prestes', endereco: 'Praça Cel. Fernando Prestes - Centro, Sorocaba - SP', latitude: -23.5002, longitude: -47.4589, acessivel: 1 },
  { id: 4, nome: 'Shopping Iguatemi Esplanada', endereco: 'Av. Gisele Constantino, 1850 - Parque Bela Vista, Sorocaba - SP', latitude: -23.521, longitude: -47.486, acessivel: 1 },
  { id: 5, nome: 'Parque das Águas', endereco: 'Av. Dom Aguirre, 1400 - Jardim dos Estados, Sorocaba - SP', latitude: -23.507, longitude: -47.452, acessivel: 1 },
  { id: 6, nome: 'Av. Itavuvu, 1200', endereco: 'Av. Itavuvu, 1200 - Vila Olímpia, Sorocaba - SP', latitude: -23.495, longitude: -47.441, acessivel: 0 },
  { id: 7, nome: 'Jardim Simus', endereco: 'Rua Antônio Silva Saladino, 300 - Jardim Simus, Sorocaba - SP', latitude: -23.489, longitude: -47.43, acessivel: 1 },
  { id: 8, nome: 'Vila Hortência', endereco: 'Rua Chile, 500 - Vila Hortência, Sorocaba - SP', latitude: -23.515, longitude: -47.47, acessivel: 1 },
  { id: 9, nome: 'Éden', endereco: 'Av. Independência, 800 - Éden, Sorocaba - SP', latitude: -23.53, longitude: -47.42, acessivel: 1 },
  { id: 10, nome: 'Jardim Iguatemi', endereco: 'Av. Adão Pereira de Camargo, 700 - Jardim Iguatemi, Sorocaba - SP', latitude: -23.525, longitude: -47.49, acessivel: 1 },
  { id: 11, nome: 'Cajuru', endereco: 'Estrada do Cajuru, 1500 - Cajuru, Sorocaba - SP', latitude: -23.54, longitude: -47.4, acessivel: 1 },
  { id: 12, nome: 'Aparecidinha', endereco: 'Av. Três de Março, 2000 - Aparecidinha, Sorocaba - SP', latitude: -23.48, longitude: -47.46, acessivel: 0 },
];

const linhaParada = [
  { linha_id: 1, parada_id: 1, ordem: 1, tempo_estimado_minutos: 0 },
  { linha_id: 1, parada_id: 3, ordem: 2, tempo_estimado_minutos: 6 },
  { linha_id: 1, parada_id: 5, ordem: 3, tempo_estimado_minutos: 12 },
  { linha_id: 1, parada_id: 6, ordem: 4, tempo_estimado_minutos: 18 },
  { linha_id: 1, parada_id: 7, ordem: 5, tempo_estimado_minutos: 26 },
  { linha_id: 2, parada_id: 2, ordem: 1, tempo_estimado_minutos: 0 },
  { linha_id: 2, parada_id: 8, ordem: 2, tempo_estimado_minutos: 8 },
  { linha_id: 2, parada_id: 3, ordem: 3, tempo_estimado_minutos: 15 },
  { linha_id: 2, parada_id: 4, ordem: 4, tempo_estimado_minutos: 24 },
  { linha_id: 3, parada_id: 1, ordem: 1, tempo_estimado_minutos: 0 },
  { linha_id: 3, parada_id: 3, ordem: 2, tempo_estimado_minutos: 7 },
  { linha_id: 3, parada_id: 5, ordem: 3, tempo_estimado_minutos: 14 },
  { linha_id: 3, parada_id: 9, ordem: 4, tempo_estimado_minutos: 30 },
  { linha_id: 4, parada_id: 2, ordem: 1, tempo_estimado_minutos: 0 },
  { linha_id: 4, parada_id: 8, ordem: 2, tempo_estimado_minutos: 6 },
  { linha_id: 4, parada_id: 10, ordem: 3, tempo_estimado_minutos: 18 },
  { linha_id: 4, parada_id: 4, ordem: 4, tempo_estimado_minutos: 25 },
  { linha_id: 5, parada_id: 1, ordem: 1, tempo_estimado_minutos: 0 },
  { linha_id: 5, parada_id: 12, ordem: 2, tempo_estimado_minutos: 10 },
  { linha_id: 5, parada_id: 3, ordem: 3, tempo_estimado_minutos: 18 },
  { linha_id: 5, parada_id: 11, ordem: 4, tempo_estimado_minutos: 32 },
];

const favoritos = [
  { id: 1, usuario_id: 1, linha_id: 1 },
  { id: 2, usuario_id: 1, linha_id: 3 },
  { id: 3, usuario_id: 2, linha_id: 2 },
  { id: 4, usuario_id: 3, linha_id: 1 },
  { id: 5, usuario_id: 3, linha_id: 5 },
];

module.exports = { usuarios, linhas, paradas, linhaParada, favoritos };

/* =========================================================
   ARQUIVO: fulltime-core/private/js/db-indices.js
   DESCRIÇÃO: Catálogo e aplicador idempotente de índices estratégicos MySQL
   TECNOLOGIAS: Node.js (ES6+), MySQL 8.0+ / MariaDB (mysql2/promise)
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const INDICES_ESTRATEGICOS = Object.freeze([
  { tabela: 'clientes', nome: 'idx_clientes_cidade_uf', colunas: 'cidade, estado' },
  { tabela: 'clientes', nome: 'idx_clientes_data_cadastro', colunas: 'data_cadastro' },
  { tabela: 'fornecedores', nome: 'idx_fornecedores_cidade_uf', colunas: 'cidade, estado' },
  { tabela: 'fornecedores', nome: 'idx_fornecedores_data_cadastro', colunas: 'data_cadastro' },
  { tabela: 'produtos', nome: 'idx_produtos_status', colunas: 'status' },
  { tabela: 'produtos', nome: 'idx_produtos_marca', colunas: 'marca' },
  { tabela: 'produtos', nome: 'idx_produtos_estoque', colunas: 'status, estoque, estoque_minimo' },
  { tabela: 'orcamentos', nome: 'idx_orcamentos_data_cadastro', colunas: 'data_cadastro' },
  { tabela: 'ordens_servico', nome: 'idx_ordens_servico_status_data', colunas: 'status, data_abertura' },
  { tabela: 'ordens_servico', nome: 'idx_ordens_servico_prioridade', colunas: 'prioridade' },
  { tabela: 'menu_sistema', nome: 'idx_menu_sistema_contexto_loc_ordem', colunas: 'contexto, localizacao, ativo, ordem' },
  { tabela: 'creditos', nome: 'idx_creditos_ordem', colunas: 'ordem' },
  { tabela: 'empresas', nome: 'idx_empresas_ativa', colunas: 'ativa' }
]);

async function garantirIndices(pool, opcoes = {}) {
  const { silencioso = true } = opcoes;
  const aplicados = [];

  for (const idx of INDICES_ESTRATEGICOS) {
    try {
      const [tabelas] = await pool.query(
        'SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? LIMIT 1',
        [idx.tabela]
      );
      if (!tabelas.length) continue;

      const [existentes] = await pool.query(
        'SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ? LIMIT 1',
        [idx.tabela, idx.nome]
      );
      if (existentes.length) continue;

      await pool.query(`ALTER TABLE \`${idx.tabela}\` ADD INDEX \`${idx.nome}\` (${idx.colunas})`);
      aplicados.push(`${idx.tabela}.${idx.nome}`);
    } catch (err) {
      if (!silencioso) throw err;
    }
  }

  return aplicados;
}

module.exports = { INDICES_ESTRATEGICOS, garantirIndices };
/* =========================================================
   ARQUIVO: fulltime-ERP/private/js/orcamentos-schema.js
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const CREATE_TABLE_ORCAMENTOS_SQL = `
  CREATE TABLE IF NOT EXISTS orcamentos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    cliente VARCHAR(255) NOT NULL,
    valor_total DECIMAL(14,2) NOT NULL,
    data_cadastro DATETIME(3) NOT NULL,
    data_alteracao DATETIME(3) NOT NULL,
    INDEX idx_orcamentos_cliente (cliente),
    INDEX idx_orcamentos_data_cadastro (data_cadastro)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_TABLE_ORCAMENTO_ITENS_SQL = `
  CREATE TABLE IF NOT EXISTS orcamento_itens (
    orcamento_id INT UNSIGNED NOT NULL,
    sequencia SMALLINT UNSIGNED NOT NULL,
    descricao VARCHAR(1000) NOT NULL,
    quantidade INT UNSIGNED NOT NULL,
    valor_unitario DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(14,2) NOT NULL,
    PRIMARY KEY (orcamento_id, sequencia),
    CONSTRAINT fk_orcamento_itens_orcamento
      FOREIGN KEY (orcamento_id) REFERENCES orcamentos(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const ORCAMENTOS_UI_SCHEMA = {
  entidade: 'orcamentos', tabela: 'orcamentos', tituloSingular: 'Orçamento', tituloPlural: 'Orçamentos',
  rotaBase: '/orcamentos', departamentoRbac: 'orcamentos',
  grupos: [{ id: 'geral', titulo: 'Dados Gerais do Cliente', ordem: 1 }],
  campos: [
    { campo: 'id', rotulo: 'ID', tipo: 'pk', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'contagem' } },
    { campo: 'cliente', rotulo: 'Cliente', tipo: 'texto', obrigatorio: true, maxLength: 255, tab: { visivel: true, destaque: true }, cad: { visivel: true, grupo: 'geral', col: 'col-12', slot: 'clienteSearch', placeholder: 'Nome, razão social ou CPF/CNPJ do cliente' }, rel: { visivel: true } },
    { campo: 'qtdItens', rotulo: 'Qtd. Itens', tipo: 'pk', tab: { visivel: true, alinhamento: 'center' }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'soma' } },
    { campo: 'valor_total', viewField: 'valorTotal', rotulo: 'Valor Total', tipo: 'moeda', tab: { visivel: true, alinhamento: 'end', destaque: true }, cad: { visivel: false }, rel: { visivel: true, alinhamento: 'end', totalizar: 'soma' } },
    { campo: 'dataCadastro', rotulo: 'Cadastro', tipo: 'texto', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true } },
    { campo: 'dataAlteracao', rotulo: 'Alteração', tipo: 'texto', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: false } }
  ]
};
module.exports = { CREATE_TABLE_ORCAMENTOS_SQL, CREATE_TABLE_ORCAMENTO_ITENS_SQL, ORCAMENTOS_UI_SCHEMA };
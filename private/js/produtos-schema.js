/* =========================================================
   ARQUIVO: fulltime-ERP/private/js/produtos-schema.js
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const CREATE_TABLE_PRODUTOS_SQL = `
  CREATE TABLE IF NOT EXISTS produtos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(60) NOT NULL UNIQUE,
    codigo_barras VARCHAR(100) NULL UNIQUE,
    sku VARCHAR(100) NULL UNIQUE,
    nome VARCHAR(255) NOT NULL,
    marca VARCHAR(150) NULL,
    categoria VARCHAR(150) NULL,
    unidade VARCHAR(20) NOT NULL DEFAULT 'UN',
    ncm VARCHAR(20) NULL,
    cest VARCHAR(20) NULL,
    preco_custo DECIMAL(12,2) NOT NULL DEFAULT 0,
    preco_venda DECIMAL(12,2) NOT NULL DEFAULT 0,
    estoque DECIMAL(12,3) NOT NULL DEFAULT 0,
    estoque_minimo DECIMAL(12,3) NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'Ativo',
    descricao TEXT NULL,
    imagem_base64 LONGTEXT NULL,
    imagem_nome VARCHAR(255) NULL,
    local_imagem VARCHAR(255) NULL,
    nome_arquivo_imagem VARCHAR(255) NULL,
    data_cadastro DATETIME(3) NOT NULL,
    data_alteracao DATETIME(3) NOT NULL,
    INDEX idx_produtos_nome (nome),
    INDEX idx_produtos_categoria (categoria),
    INDEX idx_produtos_status (status),
    INDEX idx_produtos_marca (marca),
    INDEX idx_produtos_estoque (status, estoque, estoque_minimo)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const PRODUTOS_UI_SCHEMA = {
  entidade: 'produtos', tabela: 'produtos', tituloSingular: 'Produto', tituloPlural: 'Produtos',
  rotaBase: '/produtos', departamentoRbac: 'produtos',
  grupos: [
    { id: 'identificacao', titulo: 'Dados do Produto', ordem: 1 },
    { id: 'precos_estoque', titulo: 'Preços e Estoque', ordem: 2 },
    { id: 'midia_detalhes', titulo: 'Descrição', ordem: 3 }
  ],
  campos: [
    { campo: 'id', rotulo: 'ID', tipo: 'pk', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'contagem' } },
    { campo: 'status', rotulo: 'Status', tipo: 'select', valorPadrao: 'Ativo', opcoes: ['Ativo', 'Inativo'], badges: { Ativo: 'text-bg-primary', Inativo: 'text-bg-warning' }, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-3' }, rel: { visivel: true } },
    { campo: 'nome', rotulo: 'Nome do Produto', tipo: 'texto', obrigatorio: true, maxLength: 255, tab: { visivel: true, destaque: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-6' }, rel: { visivel: true } },
    { campo: 'codigo', rotulo: 'Código', tipo: 'texto', obrigatorio: true, maxLength: 60, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-3' }, rel: { visivel: true } },
    { campo: 'codigo_barras', viewField: 'codigoBarras', rotulo: 'Código de Barras', tipo: 'texto', maxLength: 100, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-5', slot: 'barcode' }, rel: { visivel: false } },
    { campo: 'sku', rotulo: 'SKU', tipo: 'texto', maxLength: 100, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'marca', rotulo: 'Marca', tipo: 'texto', maxLength: 150, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'categoria', rotulo: 'Categoria', tipo: 'texto', maxLength: 150, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-5' }, rel: { visivel: true } },
    { campo: 'unidade', rotulo: 'Unidade', tipo: 'select', valorPadrao: 'UN', opcoes: ['UN', 'KG', 'CX', 'LT', 'MT', 'PC'], tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-3' }, rel: { visivel: true } },
    { campo: 'ncm', rotulo: 'NCM', tipo: 'texto', maxLength: 20, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-6' }, rel: { visivel: false } },
    { campo: 'cest', rotulo: 'CEST', tipo: 'texto', maxLength: 20, tab: { visivel: true }, cad: { visivel: true, grupo: 'identificacao', col: 'col-md-6' }, rel: { visivel: false } },
    { campo: 'preco_custo', viewField: 'precoCusto', rotulo: 'Preço de Custo', tipo: 'moeda', tab: { visivel: true }, cad: { visivel: true, grupo: 'precos_estoque', col: 'col-md-6', inputType: 'number', step: '0.01' }, rel: { visivel: true, totalizar: 'soma' } },
    { campo: 'preco_venda', viewField: 'precoVenda', rotulo: 'Preço de Venda', tipo: 'moeda', tab: { visivel: true, destaque: true }, cad: { visivel: true, grupo: 'precos_estoque', col: 'col-md-6', inputType: 'number', step: '0.01' }, rel: { visivel: true, totalizar: 'soma' } },
    { campo: 'estoque', rotulo: 'Estoque', tipo: 'decimal3', tab: { visivel: true, alertaSeMenorQue: 'estoqueMinimo' }, cad: { visivel: true, grupo: 'precos_estoque', col: 'col-md-6', inputType: 'number', step: '0.001' }, rel: { visivel: true, totalizar: 'soma' } },
    { campo: 'estoque_minimo', viewField: 'estoqueMinimo', rotulo: 'Estoque Mínimo', tipo: 'decimal3', tab: { visivel: true }, cad: { visivel: true, grupo: 'precos_estoque', col: 'col-md-6', inputType: 'number', step: '0.001' }, rel: { visivel: true } },
    { campo: 'descricao', rotulo: 'Descrição', tipo: 'textarea', tab: { visivel: false }, cad: { visivel: true, grupo: 'midia_detalhes', col: 'col-12', rows: 4 }, rel: { visivel: false } }
  ]
};
module.exports = { CREATE_TABLE_PRODUTOS_SQL, PRODUTOS_UI_SCHEMA };
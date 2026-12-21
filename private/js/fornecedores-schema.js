/* =========================================================
   ARQUIVO: fulltime-ERP/private/js/fornecedores-schema.js
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const CREATE_TABLE_FORNECEDORES_SQL = `
  CREATE TABLE IF NOT EXISTS fornecedores (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    razao_social VARCHAR(200) NOT NULL,
    cnpj VARCHAR(14) NOT NULL UNIQUE,
    nome_fantasia VARCHAR(200) NULL,
    ie VARCHAR(30) NULL,
    data_abertura DATE NULL,
    porte VARCHAR(60) NULL,
    regime_tributario VARCHAR(80) NULL,
    nome_responsavel VARCHAR(200) NULL,
    cargo VARCHAR(100) NULL,
    telefone VARCHAR(30) NULL,
    celular VARCHAR(30) NULL,
    email VARCHAR(254) NULL,
    cep VARCHAR(9) NULL,
    rua VARCHAR(255) NULL,
    numero VARCHAR(40) NULL,
    bairro VARCHAR(150) NULL,
    cidade VARCHAR(150) NULL,
    estado CHAR(2) NULL,
    observacoes TEXT NULL,
    data_cadastro DATETIME(3) NOT NULL,
    data_alteracao DATETIME(3) NOT NULL,
    INDEX idx_fornecedores_razao (razao_social),
    INDEX idx_fornecedores_fantasia (nome_fantasia),
    INDEX idx_fornecedores_cidade_uf (cidade, estado),
    INDEX idx_fornecedores_data_cadastro (data_cadastro)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const FORNECEDORES_UI_SCHEMA = {
  entidade: 'fornecedores', tabela: 'fornecedores', tituloSingular: 'Fornecedor', tituloPlural: 'Fornecedores',
  rotaBase: '/fornecedores', departamentoRbac: 'fornecedores',
  grupos: [
    { id: 'empresa', titulo: 'Dados da Empresa', ordem: 1 },
    { id: 'contato', titulo: 'Responsável / Contato', ordem: 2 },
    { id: 'endereco', titulo: 'Endereço', ordem: 3 },
    { id: 'obs', titulo: 'Observações', ordem: 4 }
  ],
  campos: [
    { campo: 'id', rotulo: 'ID', tipo: 'pk', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'contagem' } },
    { campo: 'razao_social', viewField: 'razaoSocial', rotulo: 'Razão Social', tipo: 'texto', obrigatorio: true, maxLength: 200, tab: { visivel: true, destaque: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-8' }, rel: { visivel: true } },
    { campo: 'cnpj', rotulo: 'CNPJ', tipo: 'texto', obrigatorio: true, maxLength: 18, tab: { visivel: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-4', placeholder: '00.000.000/0000-00' }, rel: { visivel: true } },
    { campo: 'nome_fantasia', viewField: 'nomeFantasia', rotulo: 'Nome Fantasia', tipo: 'texto', maxLength: 200, tab: { visivel: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-8' }, rel: { visivel: true } },
    { campo: 'ie', rotulo: 'IE', tipo: 'texto', maxLength: 11, tab: { visivel: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'data_abertura', viewField: 'dataAbertura', rotulo: 'Abertura', tipo: 'data', tab: { visivel: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-4', inputType: 'date' }, rel: { visivel: false } },
    { campo: 'porte', rotulo: 'Porte', tipo: 'select', opcaoVazia: 'Selecione', opcoes: ['MEI', 'ME', 'EPP', 'Média', 'Grande'], tab: { visivel: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'regime_tributario', viewField: 'regimeTributario', rotulo: 'Regime Tributário', tipo: 'select', opcaoVazia: 'Selecione', opcoes: ['Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'MEI'], tab: { visivel: true }, cad: { visivel: true, grupo: 'empresa', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'nome_responsavel', viewField: 'nomeResponsavel', rotulo: 'Responsável', tipo: 'texto', maxLength: 200, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-8' }, rel: { visivel: true } },
    { campo: 'cargo', rotulo: 'Cargo', tipo: 'texto', maxLength: 100, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'telefone', rotulo: 'Telefone', tipo: 'texto', maxLength: 14, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4', placeholder: '(51) 3333-3333' }, rel: { visivel: true } },
    { campo: 'celular', rotulo: 'Celular', tipo: 'texto', maxLength: 16, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4', placeholder: '(51) 99999-9999' }, rel: { visivel: true } },
    { campo: 'email', rotulo: 'E-mail', tipo: 'texto', maxLength: 254, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4', inputType: 'email' }, rel: { visivel: true } },
    { campo: 'cep', rotulo: 'CEP', tipo: 'texto', maxLength: 9, tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-3', placeholder: '00000-000' }, rel: { visivel: false } },
    { campo: 'rua', rotulo: 'Rua', tipo: 'texto', maxLength: 255, tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-7' }, rel: { visivel: false } },
    { campo: 'numero', rotulo: 'Número', tipo: 'texto', maxLength: 40, tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-2' }, rel: { visivel: false } },
    { campo: 'bairro', rotulo: 'Bairro', tipo: 'texto', maxLength: 150, tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'cidade', rotulo: 'Cidade', tipo: 'texto', maxLength: 150, tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'estado', rotulo: 'Estado', tipo: 'select', opcaoVazia: 'Selecione', opcoes: '@estados', tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'observacoes', rotulo: 'Observações', tipo: 'textarea', tab: { visivel: true }, cad: { visivel: true, grupo: 'obs', col: 'col-12', rows: 4 }, rel: { visivel: false } }
  ]
};
module.exports = { CREATE_TABLE_FORNECEDORES_SQL, FORNECEDORES_UI_SCHEMA };
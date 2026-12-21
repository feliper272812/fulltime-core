/* =========================================================
   ARQUIVO: fulltime-ERP/private/js/clientes-schema.js
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const CREATE_TABLE_CLIENTES_SQL = `
  CREATE TABLE IF NOT EXISTS clientes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('PF', 'PJ') NOT NULL,
    documento VARCHAR(14) NOT NULL UNIQUE,
    documento_valido TINYINT(1) NOT NULL DEFAULT 1,
    nome_razao VARCHAR(200) NOT NULL,
    nome_fantasia VARCHAR(200) NULL,
    data_nascimento DATE NULL,
    rg VARCHAR(30) NULL,
    sexo VARCHAR(20) NULL,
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
    INDEX idx_clientes_tipo (tipo),
    INDEX idx_clientes_nome_razao (nome_razao),
    INDEX idx_clientes_nome_fantasia (nome_fantasia),
    INDEX idx_clientes_cidade_uf (cidade, estado),
    INDEX idx_clientes_data_cadastro (data_cadastro)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CLIENTES_UI_SCHEMA = {
  entidade: 'clientes', tabela: 'clientes', tituloSingular: 'Cliente', tituloPlural: 'Clientes',
  rotaBase: '/clientes', departamentoRbac: 'clientes',
  grupos: [
    { id: 'pf', domId: 'blocoPF', titulo: 'Dados Pessoais', ordem: 1, condicaoTipo: 'PF' },
    { id: 'pj', domId: 'blocoPJ', titulo: 'Dados da Empresa', ordem: 2, condicaoTipo: 'PJ' },
    { id: 'contato', titulo: 'Contato', ordem: 3 },
    { id: 'endereco', titulo: 'Endereço', ordem: 4 },
    { id: 'obs', titulo: 'Observações', ordem: 5 }
  ],
  campos: [
    { campo: 'id', rotulo: 'ID', tipo: 'pk', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'contagem' } },
    { campo: 'tipo', rotulo: 'Tipo', tipo: 'select', opcoes: ['PF', 'PJ'], badges: { PJ: 'text-bg-primary', PF: 'text-bg-success' }, tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true } },
    { campo: 'nome_razao', viewField: 'nomeRazao', rotulo: 'Nome / Razão Social', tipo: 'texto', obrigatorio: true, maxLength: 200, tab: { visivel: true, destaque: true }, cad: { visivel: false }, rel: { visivel: true } },
    { campo: 'nome_fantasia', viewField: 'nomeFantasia', rotulo: 'Nome Fantasia', tipo: 'texto', maxLength: 200, tab: { visivel: true }, cad: { visivel: true, grupo: 'pj', col: 'col-md-8' }, rel: { visivel: true } },
    { campo: 'documento', rotulo: 'CPF / CNPJ', tipo: 'texto', obrigatorio: true, maxLength: 18, tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true } },
    { campo: 'nomeCompleto', rotulo: 'Nome Completo', tipo: 'texto', obrigatorio: true, maxLength: 200, tab: { visivel: false }, cad: { visivel: true, grupo: 'pf', col: 'col-12' }, rel: { visivel: false } },
    { campo: 'data_nascimento', viewField: 'dataNascimento', rotulo: 'Data de Nascimento', tipo: 'data', tab: { visivel: false }, cad: { visivel: true, grupo: 'pf', col: 'col-md-4', inputType: 'date' }, rel: { visivel: false } },
    { campo: 'rg', rotulo: 'RG', tipo: 'texto', maxLength: 30, tab: { visivel: false }, cad: { visivel: true, grupo: 'pf', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'sexo', rotulo: 'Sexo', tipo: 'select', opcaoVazia: 'Selecione', opcoes: ['Masculino', 'Feminino', 'Outro'], tab: { visivel: false }, cad: { visivel: true, grupo: 'pf', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'razaoSocial', rotulo: 'Razão Social', tipo: 'texto', obrigatorio: true, maxLength: 200, tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-12' }, rel: { visivel: false } },
    { campo: 'ie', rotulo: 'Inscrição Estadual', tipo: 'texto', maxLength: 30, tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'data_abertura', viewField: 'dataAbertura', rotulo: 'Data de Abertura', tipo: 'data', tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-md-4', inputType: 'date' }, rel: { visivel: false } },
    { campo: 'porte', rotulo: 'Porte', tipo: 'select', opcaoVazia: 'Selecione', opcoes: ['MEI', 'ME', 'EPP', 'Média', 'Grande'], tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'regime_tributario', viewField: 'regimeTributario', rotulo: 'Regime Tributário', tipo: 'select', opcaoVazia: 'Selecione', opcoes: ['Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'MEI'], tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'nome_responsavel', viewField: 'nomeResponsavel', rotulo: 'Responsável', tipo: 'texto', maxLength: 200, tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'cargo', rotulo: 'Cargo', tipo: 'texto', maxLength: 100, tab: { visivel: false }, cad: { visivel: true, grupo: 'pj', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'telefone', rotulo: 'Telefone', tipo: 'texto', maxLength: 30, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'celular', rotulo: 'Celular', tipo: 'texto', maxLength: 30, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'email', rotulo: 'E-mail', tipo: 'texto', maxLength: 254, tab: { visivel: true }, cad: { visivel: true, grupo: 'contato', col: 'col-md-4', inputType: 'email' }, rel: { visivel: true } },
    { campo: 'cep', rotulo: 'CEP', tipo: 'texto', maxLength: 9, tab: { visivel: false }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-3' }, rel: { visivel: false } },
    { campo: 'rua', rotulo: 'Rua', tipo: 'texto', maxLength: 255, tab: { visivel: false }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-7' }, rel: { visivel: false } },
    { campo: 'numero', rotulo: 'Número', tipo: 'texto', maxLength: 40, tab: { visivel: false }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-2' }, rel: { visivel: false } },
    { campo: 'bairro', rotulo: 'Bairro', tipo: 'texto', maxLength: 150, tab: { visivel: false }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'cidade', rotulo: 'Cidade', tipo: 'texto', maxLength: 150, tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'estado', rotulo: 'Estado', tipo: 'select', opcaoVazia: 'Selecione', opcoes: '@estados', tab: { visivel: true }, cad: { visivel: true, grupo: 'endereco', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'observacoes', rotulo: 'Observações', tipo: 'textarea', tab: { visivel: false }, cad: { visivel: true, grupo: 'obs', col: 'col-12', rows: 4 }, rel: { visivel: false } }
  ]
};
module.exports = { CREATE_TABLE_CLIENTES_SQL, CLIENTES_UI_SCHEMA };
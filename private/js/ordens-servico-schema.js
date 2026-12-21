/* =========================================================
   ARQUIVO: fulltime-ERP/private/js/ordens-servico-schema.js
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const CREATE_TABLE_ORDENS_SERVICO_SQL = `
  CREATE TABLE IF NOT EXISTS ordens_servico (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    data_abertura DATE NOT NULL,
    status ENUM('Aberta', 'Em Andamento', 'Finalizada', 'Cancelada') NOT NULL DEFAULT 'Aberta',
    prioridade ENUM('Baixa', 'Média', 'Alta', 'Urgente') NOT NULL DEFAULT 'Média',
    cliente_nome VARCHAR(255) NOT NULL,
    cliente_telefone VARCHAR(30) NULL,
    equipamento VARCHAR(150) NULL,
    marca VARCHAR(100) NULL,
    modelo VARCHAR(100) NULL,
    numero_serie VARCHAR(150) NULL,
    acessorios TEXT NULL,
    relato_problema TEXT NOT NULL,
    servico_executado TEXT NULL,
    mao_de_obra DECIMAL(12,2) NOT NULL DEFAULT 0,
    pecas DECIMAL(12,2) NOT NULL DEFAULT 0,
    desconto DECIMAL(12,2) NOT NULL DEFAULT 0,
    valor_total DECIMAL(14,2) NOT NULL DEFAULT 0,
    observacoes TEXT NULL,
    data_cadastro DATETIME(3) NOT NULL,
    data_alteracao DATETIME(3) NOT NULL,
    INDEX idx_ordens_servico_cliente (cliente_nome),
    INDEX idx_ordens_servico_status (status),
    INDEX idx_ordens_servico_data (data_abertura),
    INDEX idx_ordens_servico_status_data (status, data_abertura),
    INDEX idx_ordens_servico_prioridade (prioridade)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const ORDENS_SERVICO_UI_SCHEMA = {
  entidade: 'ordens_servico', tabela: 'ordens_servico', tituloSingular: 'Ordem de Serviço', tituloPlural: 'Ordens de Serviço',
  rotaBase: '/os', departamentoRbac: 'ordens_servico',
  grupos: [
    { id: 'dados_os', titulo: 'Dados da Ordem de Serviço', ordem: 1 },
    { id: 'cliente', titulo: 'Dados do Cliente', ordem: 2 },
    { id: 'equipamento', titulo: 'Equipamento / Produto', ordem: 3 },
    { id: 'relato', titulo: 'Relato do Problema', ordem: 4 },
    { id: 'servico', titulo: 'Serviço Executado', ordem: 5 },
    { id: 'valores', titulo: 'Valores', ordem: 6 },
    { id: 'obs', titulo: 'Observações', ordem: 7 }
  ],
  campos: [
    { campo: 'id', rotulo: 'Número', tipo: 'pk', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'contagem' } },
    { campo: 'numeroOS', rotulo: 'Número da OS', tipo: 'texto', tab: { visivel: false }, cad: { visivel: true, grupo: 'dados_os', col: 'col-md-3', disabled: true, inputClass: 'bg-body-secondary text-muted' }, rel: { visivel: false } },
    { campo: 'data_abertura', viewField: 'dataAbertura', rotulo: 'Data', tipo: 'data', obrigatorio: true, tab: { visivel: true }, cad: { visivel: true, grupo: 'dados_os', col: 'col-md-3', inputType: 'date' }, rel: { visivel: true } },
    { campo: 'status', rotulo: 'Status', tipo: 'select', opcoes: ['Aberta', 'Em Andamento', 'Finalizada', 'Cancelada'], badges: { Finalizada: 'text-bg-success', Cancelada: 'text-bg-danger', 'Em Andamento': 'text-bg-primary', Aberta: 'text-bg-secondary' }, tab: { visivel: true }, cad: { visivel: true, grupo: 'dados_os', col: 'col-md-3' }, rel: { visivel: true } },
    { campo: 'prioridade', rotulo: 'Prioridade', tipo: 'select', opcoes: ['Baixa', 'Média', 'Alta', 'Urgente'], tab: { visivel: true }, cad: { visivel: true, grupo: 'dados_os', col: 'col-md-3' }, rel: { visivel: true } },
    { campo: 'cliente_nome', viewField: 'cliente', rotulo: 'Cliente', tipo: 'texto', obrigatorio: true, maxLength: 255, tab: { visivel: true, destaque: true }, cad: { visivel: true, grupo: 'cliente', col: 'col-md-8', slot: 'clienteSearch', actionBuscar: 'buscarClienteOS' }, rel: { visivel: true } },
    { campo: 'cliente_telefone', viewField: 'telefone', rotulo: 'Telefone', tipo: 'texto', maxLength: 30, tab: { visivel: false }, cad: { visivel: true, grupo: 'cliente', col: 'col-md-4', inputType: 'tel' }, rel: { visivel: false } },
    { campo: 'equipamento', rotulo: 'Equipamento', tipo: 'texto', maxLength: 150, tab: { visivel: true }, cad: { visivel: true, grupo: 'equipamento', col: 'col-md-4' }, rel: { visivel: true } },
    { campo: 'marca', rotulo: 'Marca', tipo: 'texto', maxLength: 100, tab: { visivel: false }, cad: { visivel: true, grupo: 'equipamento', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'modelo', rotulo: 'Modelo', tipo: 'texto', maxLength: 100, tab: { visivel: false }, cad: { visivel: true, grupo: 'equipamento', col: 'col-md-4' }, rel: { visivel: false } },
    { campo: 'numero_serie', viewField: 'numeroSerie', rotulo: 'Número de Série', tipo: 'texto', maxLength: 150, tab: { visivel: false }, cad: { visivel: true, grupo: 'equipamento', col: 'col-md-6' }, rel: { visivel: false } },
    { campo: 'acessorios', rotulo: 'Acessórios', tipo: 'texto', maxLength: 5000, tab: { visivel: false }, cad: { visivel: true, grupo: 'equipamento', col: 'col-md-6' }, rel: { visivel: false } },
    { campo: 'relato_problema', viewField: 'relatoProblema', rotulo: 'Relato do Problema', tipo: 'textarea', obrigatorio: true, tab: { visivel: false }, cad: { visivel: true, grupo: 'relato', col: 'col-12', rows: 4 }, rel: { visivel: false } },
    { campo: 'servico_executado', viewField: 'servicoExecutado', rotulo: 'Serviço Executado', tipo: 'textarea', tab: { visivel: false }, cad: { visivel: true, grupo: 'servico', col: 'col-12', rows: 4 }, rel: { visivel: false } },
    { campo: 'mao_de_obra', viewField: 'maoDeObra', rotulo: 'Mão de Obra (R$)', tipo: 'moeda', tab: { visivel: false }, cad: { visivel: true, grupo: 'valores', col: 'col-md-3', inputType: 'number', step: '0.01', inputClass: 'valor-os' }, rel: { visivel: true, totalizar: 'soma' } },
    { campo: 'pecas', rotulo: 'Peças (R$)', tipo: 'moeda', tab: { visivel: false }, cad: { visivel: true, grupo: 'valores', col: 'col-md-3', inputType: 'number', step: '0.01', inputClass: 'valor-os' }, rel: { visivel: true, totalizar: 'soma' } },
    { campo: 'desconto', rotulo: 'Desconto (R$)', tipo: 'moeda', tab: { visivel: false }, cad: { visivel: true, grupo: 'valores', col: 'col-md-3', inputType: 'number', step: '0.01', inputClass: 'valor-os' }, rel: { visivel: false } },
    { campo: 'valor_total', viewField: 'valorTotal', rotulo: 'Total', tipo: 'moeda', tab: { visivel: true, alinhamento: 'end', destaque: true }, cad: { visivel: true, grupo: 'valores', col: 'col-md-3', inputType: 'number', disabled: true, inputClass: 'bg-body-secondary text-success fw-bold' }, rel: { visivel: true, alinhamento: 'end', totalizar: 'soma' } },
    { campo: 'observacoes', rotulo: 'Observações', tipo: 'textarea', tab: { visivel: false }, cad: { visivel: true, grupo: 'obs', col: 'col-12', rows: 3 }, rel: { visivel: false } }
  ]
};
module.exports = { CREATE_TABLE_ORDENS_SERVICO_SQL, ORDENS_SERVICO_UI_SCHEMA };
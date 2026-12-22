/* =========================================================
   ARQUIVO: fulltime-core/private/js/usuarios-schema.js
   DESCRIÇÃO: DDL e Metadados Data-Driven UI (TAB, CAD, REL e AX) para Usuários
   TECNOLOGIAS: Node.js (CommonJS), MySQL 8.0+
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const CREATE_TABLE_USUARIOS_SQL = `
  CREATE TABLE IF NOT EXISTS usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(100) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    departamento VARCHAR(100) NOT NULL DEFAULT 'Geral',
    perfil VARCHAR(30) NOT NULL DEFAULT 'operador',
    imagem MEDIUMTEXT NULL,
    data_cadastro DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    data_alteracao DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    INDEX idx_usuarios_departamento (departamento),
    INDEX idx_usuarios_perfil (perfil)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const CREATE_TABLE_USUARIO_PERMISSOES_SQL = `
  CREATE TABLE IF NOT EXISTS usuario_permissoes (
    usuario_id INT UNSIGNED NOT NULL,
    departamento VARCHAR(60) NOT NULL,
    pode_visualizar TINYINT(1) NOT NULL DEFAULT 0,
    pode_criar TINYINT(1) NOT NULL DEFAULT 0,
    pode_editar TINYINT(1) NOT NULL DEFAULT 0,
    pode_excluir TINYINT(1) NOT NULL DEFAULT 0,
    pode_exportar TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (usuario_id, departamento),
    CONSTRAINT fk_usuario_permissoes_usuario
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const PERFIS_USUARIO = {
  admin: { codigo: 'admin', rotulo: 'Administrador', badge: 'bg-danger', descricao: 'Acesso Irrestrito ao Sistema' },
  gerente: { codigo: 'gerente', rotulo: 'Gerente', badge: 'bg-warning text-dark', descricao: 'Controle Total nos Módulos Operacionais' },
  operador: { codigo: 'operador', rotulo: 'Operador', badge: 'bg-primary', descricao: 'Consulta e Exportação nos Módulos Operacionais' },
  custom: { codigo: 'custom', rotulo: 'Personalizado', badge: 'bg-info text-dark', descricao: 'Permissões Específicas por Departamento' }
};

const LABELS_DEPARTAMENTOS = {
  clientes: 'Clientes',
  fornecedores: 'Fornecedores',
  produtos: 'Produtos',
  orcamentos: 'Orçamentos',
  ordens_servico: 'Ordens de Serviço',
  financeiro: 'Financeiro',
  retaguarda: 'Retaguarda',
  usuarios: 'Usuários',
  empresa: 'Empresa',
  creditos: 'Créditos (Apoiadores)'
};

const USUARIOS_UI_SCHEMA = {
  entidade: 'usuarios',
  tabela: 'usuarios',
  tituloSingular: 'Usuário',
  tituloPlural: 'Usuários',
  rotaBase: '/usuarios',
  departamentoRbac: 'usuarios',
  grupos: [
    { id: 'acesso', titulo: 'Dados de Acesso e Lotação', ordem: 1 },
    { id: 'permissoes', titulo: 'Permissões por Departamento / Módulo', ordem: 2 },
    { id: 'avatar', titulo: 'Imagem do Usuário', ordem: 3 }
  ],
  campos: [
    { campo: 'id', rotulo: 'ID', tipo: 'pk', tab: { visivel: true }, cad: { visivel: false }, rel: { visivel: true, totalizar: 'contagem' } },
    { campo: 'usuario', rotulo: 'Usuário', tipo: 'texto', obrigatorio: true, maxLength: 100, busca: { ativo: true, padrao: 'texto' }, tab: { visivel: true, destaque: true }, cad: { visivel: true, grupo: 'acesso', col: 'col-md-9' }, rel: { visivel: true } },
    { campo: 'senha', rotulo: 'Senha', tipo: 'senha', obrigatorio: false, maxLength: 255, tab: { visivel: false }, cad: { visivel: true, grupo: 'acesso', col: 'col-md-6', inputType: 'password' }, rel: { visivel: false } },
    { campo: 'departamento', rotulo: 'Departamento', tipo: 'texto', obrigatorio: true, maxLength: 100, busca: { ativo: true, padrao: 'texto' }, tab: { visivel: true }, cad: { visivel: true, grupo: 'acesso', col: 'col-md-6' }, rel: { visivel: true } },
    { campo: 'perfil', rotulo: 'Perfil', tipo: 'select', obrigatorio: true, opcoes: ['operador', 'gerente', 'custom', 'admin'], busca: { ativo: true, padrao: 'texto' }, tab: { visivel: true }, cad: { visivel: true, grupo: 'acesso', col: 'col-md-12' }, rel: { visivel: true } },
    { campo: 'imagem', rotulo: 'Avatar', tipo: 'imagem', tab: { visivel: false }, cad: { visivel: true, grupo: 'avatar', col: 'col-12' }, rel: { visivel: false } }
  ]
};

module.exports = {
  CREATE_TABLE_USUARIOS_SQL,
  CREATE_TABLE_USUARIO_PERMISSOES_SQL,
  PERFIS_USUARIO,
  LABELS_DEPARTAMENTOS,
  USUARIOS_UI_SCHEMA
};
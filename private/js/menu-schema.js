const CREATE_MENU_SISTEMA_SQL = `
  CREATE TABLE IF NOT EXISTS menu_sistema (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_unico VARCHAR(80) NOT NULL UNIQUE,
    projeto VARCHAR(20) NOT NULL DEFAULT 'todos',
    contexto VARCHAR(20) NOT NULL DEFAULT 'todos',
    localizacao VARCHAR(40) NOT NULL DEFAULT 'navbar_principal',
    rotulo VARCHAR(100) NOT NULL,
    rota VARCHAR(200) NOT NULL,
    icone VARCHAR(30) DEFAULT '',
    ordem INT NOT NULL DEFAULT 100,
    departamento_rbac VARCHAR(60) DEFAULT '',
    acao_rbac VARCHAR(30) DEFAULT 'visualizar',
    estilo_destaque VARCHAR(30) DEFAULT 'padrao',
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_menu_sistema_contexto_loc_ordem (contexto, localizacao, ativo, ordem)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const ITENS_MENU_PADRAO = [
  ['nav_inicio', 'todos', 'todos', 'navbar_principal', 'Inicio', '/', '', 10, '', 'visualizar', 'padrao'],
  ['erp_clientes', 'todos', 'erp', 'navbar_principal', 'Clientes', '/clientes', '', 20, 'clientes', 'visualizar', 'padrao'],
  ['erp_fornecedores', 'todos', 'erp', 'navbar_principal', 'Fornecedor', '/fornecedores', '', 30, 'fornecedores', 'visualizar', 'padrao'],
  ['erp_produtos', 'todos', 'erp', 'navbar_principal', 'Produto', '/produtos', '', 40, 'produtos', 'visualizar', 'padrao'],
  ['erp_orcamentos', 'todos', 'erp', 'navbar_principal', 'Orçamentos', '/orcamentos', '', 50, 'orcamentos', 'visualizar', 'padrao'],
  ['erp_os', 'todos', 'erp', 'navbar_principal', 'O.S.', '/os', '', 60, 'ordens_servico', 'visualizar', 'padrao'],
  ['erp_retaguarda_drop', 'todos', 'erp', 'navbar_principal', 'Retaguarda', '#menuRetaguarda', '', 70, 'retaguarda', 'visualizar', 'dropdown'],
  ['suite_ir_apps', 'suite', 'erp', 'navbar_principal', 'Sistema', '/?contexto=apps', '', 90, '', 'visualizar', 'aviso'],
  ['apps_empresa', 'todos', 'apps', 'navbar_principal', 'Empresa', '/empresa', '', 20, 'empresa', 'visualizar', 'padrao'],
  ['apps_edicoes', 'todos', 'apps', 'navbar_principal', 'Edições', '/edicoes', '', 30, '', 'visualizar', 'padrao'],
  ['apps_md', 'todos', 'apps', 'navbar_principal', 'Editor MD', '/markdown-editor', '', 40, '', 'visualizar', 'padrao'],
  ['apps_json', 'todos', 'apps', 'navbar_principal', 'JSON Reader', '/jsonreader5', '', 50, '', 'visualizar', 'padrao'],
  ['apps_rembg', 'todos', 'apps', 'navbar_principal', 'Remover Fundo', '/remover-fundo', '', 60, '', 'visualizar', 'padrao'],
  ['apps_webrtc', 'todos', 'apps', 'navbar_principal', 'Video Chat', '/video-chat', '', 70, '', 'visualizar', 'padrao'],
  ['apps_apresentador', 'todos', 'apps', 'navbar_principal', 'Apresentação', '/apresentador', '', 80, '', 'visualizar', 'padrao'],
  ['apps_conversor', 'todos', 'apps', 'navbar_principal', 'Conversor', '/conversor-webm-mp4', '', 90, '', 'visualizar', 'padrao'],
  ['suite_pdv', 'suite', 'apps', 'navbar_principal', 'PDV', '/pdv', '', 95, '', 'visualizar', 'padrao'],
  ['apps_retaguarda', 'todos', 'apps', 'navbar_principal', 'Retaguarda', '/retaguarda', '', 100, 'retaguarda', 'visualizar', 'padrao'],
  ['apps_creditos', 'todos', 'apps', 'navbar_principal', 'Créditos', '/creditos', '', 110, 'creditos', 'visualizar', 'padrao'],
  ['suite_ir_erp', 'suite', 'apps', 'navbar_principal', 'ERP', '/?contexto=erp', '', 120, '', 'visualizar', 'aviso'],
  ['ret_usuarios', 'todos', 'erp', 'dropdown_retaguarda', 'Usuários & Permissões', '/usuarios', '', 10, 'usuarios', 'visualizar', 'padrao'],
  ['ret_empresa', 'todos', 'erp', 'dropdown_retaguarda', 'Empresa & Configurações', '/empresa', '', 20, 'empresa', 'visualizar', 'padrao'],
  ['ret_creditos', 'todos', 'erp', 'dropdown_retaguarda', 'Créditos', '/creditos', '', 30, 'creditos', 'visualizar', 'padrao'],
  ['perf_about', 'todos', 'todos', 'dropdown_perfil_topo', 'Sobre', '/about', '', 10, '', 'visualizar', 'padrao'],
  ['perf_creditos', 'todos', 'todos', 'dropdown_perfil_topo', 'Créditos e Apoiadores', '/creditos/apresentacao', '🤝', 20, '', 'visualizar', 'padrao'],
  ['perf_empresa', 'todos', 'todos', 'dropdown_perfil_topo', 'Dados da Empresa', '/empresa', '🏢', 30, 'empresa', 'visualizar', 'sucesso'],
  ['perf_usr_novo', 'todos', 'todos', 'dropdown_perfil_topo', 'Cadastro de Usuários', '/usuarios/novo', '', 40, 'usuarios', 'criar', 'padrao'],
  ['perf_usr_tab', 'todos', 'todos', 'dropdown_perfil_topo', 'Tabela de Usuários', '/usuarios', '', 50, 'usuarios', 'visualizar', 'padrao'],
  ['perf_cli_novo', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Cadastro de Clientes', '/clientes/novo', '', 10, 'clientes', 'criar', 'padrao'],
  ['perf_cli_tab', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Tabela de Clientes', '/clientes', '', 20, 'clientes', 'visualizar', 'padrao'],
  ['perf_forn_novo', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Cadastro de Fornecedores', '/fornecedores/novo', '', 30, 'fornecedores', 'criar', 'padrao'],
  ['perf_forn_tab', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Tabela de Fornecedores', '/fornecedores', '', 40, 'fornecedores', 'visualizar', 'padrao'],
  ['perf_prod_novo', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Cadastro de Produtos', '/produtos/novo', '', 50, 'produtos', 'criar', 'padrao'],
  ['perf_prod_tab', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Tabela de Produtos', '/produtos', '', 60, 'produtos', 'visualizar', 'padrao'],
  ['perf_orc_novo', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Cadastro de Orçamentos', '/orcamentos/novo', '', 70, 'orcamentos', 'criar', 'padrao'],
  ['perf_orc_tab', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Tabela de Orçamentos', '/orcamentos', '', 80, 'orcamentos', 'visualizar', 'padrao'],
  ['perf_os_novo', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Cadastro de Ordens de Serviço', '/os/novo', '', 90, 'ordens_servico', 'criar', 'padrao'],
  ['perf_os_tab', 'todos', 'erp', 'dropdown_perfil_atalhos', 'Tabela de Ordens de Serviço', '/os', '', 100, 'ordens_servico', 'visualizar', 'padrao'],
  ['perf_terra', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Terra', '/terra', '', 10, '', 'visualizar', 'padrao'],
  ['perf_fulltime', 'todos', 'apps', 'dropdown_perfil_atalhos', 'FullTime', '/fulltime', '', 20, '', 'visualizar', 'padrao'],
  ['perf_brasil', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Brasil', '/brasil', '', 30, '', 'visualizar', 'padrao'],
  ['perf_rs', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Rio Grande do Sul', '/rs', '', 40, '', 'visualizar', 'padrao'],
  ['perf_canoas', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Canoas', '/canoas', '', 50, '', 'visualizar', 'padrao'],
  ['perf_sesc', 'todos', 'apps', 'dropdown_perfil_atalhos', 'SESC', '/sesc', '', 60, '', 'visualizar', 'padrao'],
  ['perf_const', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Constantino', '/constantino', '', 70, '', 'visualizar', 'padrao'],
  ['perf_pt', 'todos', 'apps', 'dropdown_perfil_atalhos', 'PT', '/pt', '', 80, '', 'visualizar', 'padrao'],
  ['perf_felipe', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Felipe Rodrigues', '/felipe', '', 90, '', 'visualizar', 'padrao'],
  ['perf_gabriel', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Gabriel Constantino', '/gabriel-constantino', '', 100, '', 'visualizar', 'padrao'],
  ['perf_webrtc', 'todos', 'apps', 'dropdown_perfil_atalhos', 'Video Chat', '/video-chat', '', 110, '', 'visualizar', 'padrao']
];

async function garantirTabelaMenus(conexao) {
  await conexao.query(CREATE_MENU_SISTEMA_SQL);
  for (const item of ITENS_MENU_PADRAO) {
    await conexao.query(
      'INSERT IGNORE INTO menu_sistema (codigo_unico, projeto, contexto, localizacao, rotulo, rota, icone, ordem, departamento_rbac, acao_rbac, estilo_destaque, ativo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)',
      item
    );
  }
}

module.exports = { CREATE_MENU_SISTEMA_SQL, ITENS_MENU_PADRAO, garantirTabelaMenus };
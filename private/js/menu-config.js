const { ITENS_MENU_PADRAO, garantirTabelaMenus } = require('./menu-schema');

const CACHE_TTL_MS = 3000;
let cacheMenus = null;
let cacheExpiraEm = 0;

function limparCacheMenus() {
  cacheMenus = null;
  cacheExpiraEm = 0;
}

function normalizarItemMenu(row) {
  return {
    id: Number(row.id) || 0,
    codigoUnico: String(row.codigo_unico || row.codigoUnico || '').trim(),
    projeto: String(row.projeto || 'todos').trim().toLowerCase(),
    contexto: String(row.contexto || 'todos').trim().toLowerCase(),
    localizacao: String(row.localizacao || 'navbar_principal').trim().toLowerCase(),
    rotulo: String(row.rotulo || '').trim(),
    rota: String(row.rota || '/').trim(),
    icone: String(row.icone || '').trim(),
    ordem: Number(row.ordem) || 100,
    departamentoRbac: String(row.departamento_rbac || row.departamentoRbac || '').trim(),
    acaoRbac: String(row.acao_rbac || row.acaoRbac || 'visualizar').trim(),
    estiloDestaque: String(row.estilo_destaque || row.estiloDestaque || 'padrao').trim(),
    ativo: Boolean(Number(row.ativo !== undefined ? row.ativo : 1))
  };
}

function obterFallbackMemoria() {
  return ITENS_MENU_PADRAO.map((arr, idx) => ({
    id: idx + 1,
    codigoUnico: arr[0],
    projeto: arr[1],
    contexto: arr[2],
    localizacao: arr[3],
    rotulo: arr[4],
    rota: arr[5],
    icone: arr[6],
    ordem: arr[7],
    departamentoRbac: arr[8],
    acaoRbac: arr[9],
    estiloDestaque: arr[10],
    ativo: true
  }));
}

async function carregarTodosItensAtivos(conexao) {
  const agora = Date.now();
  if (cacheMenus && cacheMenus.length > 0 && agora < cacheExpiraEm) return cacheMenus;
  if (!conexao) return obterFallbackMemoria();
  try {
    await garantirTabelaMenus(conexao);
    const [rows] = await conexao.query('SELECT * FROM menu_sistema WHERE ativo = 1 ORDER BY ordem ASC, id ASC');
    const lista = Array.isArray(rows) && rows.length > 0 ? rows.map(normalizarItemMenu) : obterFallbackMemoria();
    cacheMenus = lista;
    cacheExpiraEm = agora + CACHE_TTL_MS;
    return cacheMenus;
  } catch (_) {
    return obterFallbackMemoria();
  }
}

async function obterMenusPorContexto(conexao, { modoProjeto = 'erp', contextoAtivo = 'erp' } = {}) {
  const todos = await carregarTodosItensAtivos(conexao);
  const modo = String(modoProjeto || 'erp').toLowerCase();
  const ctx = String(contextoAtivo || (modo === 'apps' ? 'apps' : 'erp')).toLowerCase();

  const filtrados = todos.filter((item) => {
    if (ctx === 'pdv' && item.codigoUnico === 'nav_inicio') return false;
    const matchProjeto = item.projeto === 'todos' || item.projeto === modo;
    const matchContexto = item.contexto === 'todos' || item.contexto === ctx;
    return matchProjeto && matchContexto;
  });

  return {
    navbarPrincipal: filtrados.filter((i) => i.localizacao === 'navbar_principal'),
    dropdownRetaguarda: filtrados.filter((i) => i.localizacao === 'dropdown_retaguarda'),
    dropdownPerfilTopo: filtrados.filter((i) => i.localizacao === 'dropdown_perfil_topo'),
    dropdownPerfilAtalhos: filtrados.filter((i) => i.localizacao === 'dropdown_perfil_atalhos')
  };
}

async function listarTodosMenus(conexao) {
  await garantirTabelaMenus(conexao);
  const [rows] = await conexao.query('SELECT * FROM menu_sistema ORDER BY localizacao ASC, ordem ASC, id ASC');
  return rows.map(normalizarItemMenu);
}

async function salvarItemMenu(conexao, dados) {
  await garantirTabelaMenus(conexao);
  const idNum = dados.id ? Number(dados.id) : null;
  const rotulo = String(dados.rotulo || '').trim().slice(0, 100);
  const rota = String(dados.rota || '').trim().slice(0, 200);
  if (!rotulo || !rota) throw new Error('Rótulo e Rota são obrigatórios.');

  const projeto = ['todos', 'erp', 'apps', 'suite', 'pdv'].includes(dados.projeto) ? dados.projeto : 'todos';
  const contexto = ['todos', 'erp', 'apps', 'pdv'].includes(dados.contexto) ? dados.contexto : 'todos';
  const localizacao = ['navbar_principal', 'dropdown_retaguarda', 'dropdown_perfil_topo', 'dropdown_perfil_atalhos'].includes(dados.localizacao) ? dados.localizacao : 'navbar_principal';
  const icone = String(dados.icone || '').trim().slice(0, 30);
  const ordem = Number.isFinite(Number(dados.ordem)) ? Number(dados.ordem) : 100;
  const departamentoRbac = String(dados.departamentoRbac || '').trim().slice(0, 60);
  const acaoRbac = String(dados.acaoRbac || 'visualizar').trim().slice(0, 30);
  const estiloDestaque = ['padrao', 'sucesso', 'aviso', 'perigo', 'dropdown'].includes(dados.estiloDestaque) ? dados.estiloDestaque : 'padrao';
  const ativo = dados.ativo === false || dados.ativo === '0' ? 0 : 1;

  if (idNum && Number.isInteger(idNum) && idNum > 0) {
    await conexao.query(
      'UPDATE menu_sistema SET projeto=?, contexto=?, localizacao=?, rotulo=?, rota=?, icone=?, ordem=?, departamento_rbac=?, acao_rbac=?, estilo_destaque=?, ativo=? WHERE id=?',
      [projeto, contexto, localizacao, rotulo, rota, icone, ordem, departamentoRbac, acaoRbac, estiloDestaque, ativo, idNum]
    );
  } else {
    const slug = ('custom_' + rotulo.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + Date.now()).slice(0, 80);
    await conexao.query(
      'INSERT INTO menu_sistema (codigo_unico, projeto, contexto, localizacao, rotulo, rota, icone, ordem, departamento_rbac, acao_rbac, estilo_destaque, ativo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [slug, projeto, contexto, localizacao, rotulo, rota, icone, ordem, departamentoRbac, acaoRbac, estiloDestaque, ativo]
    );
  }
  limparCacheMenus();
}

async function alternarAtivoMenu(conexao, id) {
  await garantirTabelaMenus(conexao);
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum <= 0) throw new Error('ID inválido.');
  await conexao.query('UPDATE menu_sistema SET ativo = IF(ativo = 1, 0, 1) WHERE id = ?', [idNum]);
  limparCacheMenus();
}

async function excluirItemMenu(conexao, id) {
  await garantirTabelaMenus(conexao);
  const idNum = Number(id);
  if (!Number.isInteger(idNum) || idNum <= 0) throw new Error('ID inválido.');
  await conexao.query('DELETE FROM menu_sistema WHERE id = ?', [idNum]);
  limparCacheMenus();
}

module.exports = {
  limparCacheMenus,
  obterMenusPorContexto,
  listarTodosMenus,
  salvarItemMenu,
  alternarAtivoMenu,
  excluirItemMenu
};
/* =========================================================
   ARQUIVO: fulltime-core/routes/empresa.js
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
/* =========================================================
   ARQUIVO: routes/empresa.js
   Gestão de Empresas (White-Label MySQL + .env + Logotipos)
   ========================================================= */

const express = require('express');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const router = express.Router();

const {
  ESTADOS,
  exigirAutenticacao,
  obterConexao
} = require('../private/js/shared');

const {
  validarCNPJ,
  formatarCNPJ,
  normalizarCNPJ
} = require('../private/js/shared');

const {
  listarEmpresas,
  obterEmpresaAtiva,
  salvarEmpresa,
  ativarEmpresaPorId
} = require('../private/js/empresa-config');

const { EMPRESA_FULLTIME_PADRAO } = require('../private/js/empresa-schema');
const { listarTodosTemas, salvarTema, clonarTema, restaurarTemaPadrao, excluirTema } = require('../private/js/temas-config');
const { listarTodosMenus, salvarItemMenu, alternarAtivoMenu, excluirItemMenu } = require('../private/js/menu-config');
const { DEPARTAMENTOS_SISTEMA, exigirPermissao } = require('../middlewares/permissoesMiddleware');

const PASTA_LOGOTIPOS = path.resolve(__dirname, '..', 'public', 'images', 'Logotipos');

async function listarLogotiposHost() {
  try {
    const arquivos = await fsp.readdir(PASTA_LOGOTIPOS);
    return arquivos
      .filter((nome) => /\.(png|jpe?g|webp|gif|svg)$/i.test(nome))
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
      .map((nome) => ({ nome, url: `/images/Logotipos/${nome}` }));
  } catch (_) {
    return [];
  }
}

router.use(exigirAutenticacao);

router.get('/', exigirPermissao('empresa', 'visualizar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    const empresas = await listarEmpresas(conexao);
    const temas = await listarTodosTemas(conexao);
    const menus = await listarTodosMenus(conexao);
    const abasPermitidas = new Set(['empresa', 'about', 'menus', 'temas']);
    const abaAtiva = abasPermitidas.has(req.query.aba) ? req.query.aba : 'empresa';
    const temaIdQuery = Number(req.query.temaId);
    const temaEdicao = req.query.novoTema === '1' ? null : (temas.find((t) => t.id === temaIdQuery) || temas[0] || null);
    const menuIdQuery = Number(req.query.menuId);
    const menuEdicao = req.query.novoMenu === '1' ? null : (menus.find((m) => m.id === menuIdQuery) || null);
    const empresaAtiva = await obterEmpresaAtiva(conexao, { ignorarCache: true });

    const modoNovo = req.query.novo === '1';
    const idQuery = Number(req.query.id);
    let empresaEdicao = null;

    if (modoNovo) {
      empresaEdicao = {
        id: '',
        razaoSocial: '',
        nomeFantasia: '',
        cnpj: '',
        telefone: '',
        email: '',
        cidade: '',
        uf: '',
        logotipoSistema: EMPRESA_FULLTIME_PADRAO.logotipoSistema,
        logotipoTerra: EMPRESA_FULLTIME_PADRAO.logotipoTerra,
        ativa: true
      };
    } else if (Number.isInteger(idQuery) && idQuery > 0) {
      empresaEdicao = empresas.find((e) => e.id === idQuery) || empresaAtiva;
    } else {
      empresaEdicao = empresaAtiva;
    }

    res.render('empresa/configEmpresa', {
      pageTitle: 'Configurações da Empresa',
      empresas, temas, temaEdicao, menus, menuEdicao, departamentosSistema: DEPARTAMENTOS_SISTEMA, abaAtiva, modoEditar: req.query.editar === '1', novoMenu: req.query.novoMenu === '1', modoEditar: req.query.editar === '1', novoMenu: req.query.novoMenu === '1',
      empresaAtiva,
      empresaEdicao,
      estados: ESTADOS,
      logotiposDisponiveis: await listarLogotiposHost(),
      modoNovo,
      sucesso: req.query.sucesso || '',
      erro: req.query.erro || ''
    });
  } catch (err) {
    res.status(500).render('empresa/configEmpresa', {
      pageTitle: 'Configurações da Empresa',
      empresas: [], temas: [], temaEdicao: null, menus: [], menuEdicao: null, departamentosSistema: DEPARTAMENTOS_SISTEMA, abaAtiva: 'empresa',
      empresaAtiva: res.locals.empresa,
      empresaEdicao: res.locals.empresa,
      estados: ESTADOS,
      logotiposDisponiveis: await listarLogotiposHost(),
      modoNovo: false,
      modoEditar: req.query.editar === '1',
      sucesso: '',
      erro: `Erro ao carregar dados da empresa: ${err.message}`
    });
  } finally {
    if (conexao) {
      try { await conexao.end(); } catch (_) {}
    }
  }
});

router.post('/upload-logotipo', exigirPermissao('empresa', 'editar'), async (req, res) => {
  try {
    const { dataUrl, nomeArquivo } = req.body || {};
    const match = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/i);
    if (!match) {
      return res.status(400).json({ sucesso: false, mensagem: 'Formato de imagem inválido (use PNG, JPG, WEBP ou GIF).' });
    }
    const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ sucesso: false, mensagem: 'Imagem excede o limite de 5 MB.' });
    }
    await fsp.mkdir(PASTA_LOGOTIPOS, { recursive: true });
    const baseLimpa = String(nomeArquivo || 'logo-empresa').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40) || 'logo-empresa';
    const nomeFinal = `${baseLimpa}-${Date.now()}.${ext}`;
    await fsp.writeFile(path.join(PASTA_LOGOTIPOS, nomeFinal), buffer);
    return res.json({ sucesso: true, url: `/images/Logotipos/${nomeFinal}`, nome: nomeFinal });
  } catch (err) {
    return res.status(500).json({ sucesso: false, mensagem: err.message || 'Erro ao salvar imagem no servidor.' });
  }
});

router.post('/', (req, res, next) => {
  const acao = String(req.body?.id || '').trim() ? 'editar' : 'criar';
  return exigirPermissao('empresa', acao)(req, res, next);
}, async (req, res) => {
  const idRaw = String(req.body.id || '').trim();
  const razaoSocial = String(req.body.razaoSocial || '').trim();
  const nomeFantasia = String(req.body.nomeFantasia || '').trim();
  const cnpjInformado = String(req.body.cnpj || '').trim();
  const telefone = String(req.body.telefone || '').trim();
  const email = String(req.body.email || '').trim();
  const cidade = String(req.body.cidade || '').trim();
  const uf = String(req.body.uf || '').trim().toUpperCase().slice(0, 2);
  const logotipoSistema = String(req.body.logotipoSistema || '').trim();
  const logotipoTerra = String(req.body.logotipoTerra || '').trim();
  const ativarAgora = req.body.ativa !== '0';

  let conexao;
  try {
    if (!razaoSocial || !nomeFantasia || !cnpjInformado) {
      throw new Error('Preencha Razão Social, Nome Fantasia e CNPJ.');
    }

    const cnpjLimpo = normalizarCNPJ(cnpjInformado);
    if (!validarCNPJ(cnpjLimpo)) {
      throw new Error('CNPJ inválido. Verifique os dígitos verificadores informados.');
    }

    const cnpjFormatado = formatarCNPJ(cnpjLimpo);

    conexao = await obterConexao();
    const salva = await salvarEmpresa(conexao, {
      id: idRaw ? Number(idRaw) : null,
      razaoSocial,
      nomeFantasia,
      cnpj: cnpjFormatado,
      telefone,
      email,
      cidade,
      uf,
      logotipoSistema,
      logotipoTerra,
      ativa: ativarAgora
    });

    const msg = encodeURIComponent(`Empresa "${salva.nomeFantasia}" salva no MySQL e sincronizada no .env com sucesso!`);
    return res.redirect(`/empresa?id=${salva.id}&sucesso=${msg}`);
  } catch (err) {
    const msgErro = encodeURIComponent(err.message || 'Erro ao salvar dados da empresa.');
    const destino = idRaw ? `/empresa?id=${encodeURIComponent(idRaw)}&erro=${msgErro}` : `/empresa?novo=1&erro=${msgErro}`;
    return res.redirect(destino);
  } finally {
    if (conexao) {
      try { await conexao.end(); } catch (_) {}
    }
  }
});

router.post('/:id/ativar', exigirPermissao('empresa', 'editar'), async (req, res) => {
  const id = Number(req.params.id);
  let conexao;
  try {
    conexao = await obterConexao();
    const ativada = await ativarEmpresaPorId(conexao, id);
    const msg = encodeURIComponent(`Empresa "${ativada.nomeFantasia}" definida como ativa no MySQL e .env!`);
    return res.redirect(`/empresa?id=${ativada.id}&sucesso=${msg}`);
  } catch (err) {
    const msgErro = encodeURIComponent(err.message || 'Erro ao ativar empresa.');
    return res.redirect(`/empresa?erro=${msgErro}`);
  } finally {
    if (conexao) {
      try { await conexao.end(); } catch (_) {}
    }
  }
});

router.post('/temas/salvar', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    const idSalvo = await salvarTema(conexao, {
      id: req.body.temaId || null,
      nome: req.body.nome,
      icone: req.body.icone,
      modoBase: req.body.modoBase,
      ordem: req.body.ordem,
      ativo: req.body.ativo !== '0',
      cores: {
        bodyBg: req.body.corBodyBg, bodyColor: req.body.corBodyColor,
        headingColor: req.body.corHeading, primary: req.body.corPrimary,
        success: req.body.corSuccess, tertiaryBg: req.body.corTertiaryBg,
        secondaryBg: req.body.corSecondaryBg, borderColor: req.body.corBorder,
        linkColor: req.body.corLink
      }
    });
    return res.redirect(`/empresa?aba=temas&temaId=${idSalvo}&sucesso=${encodeURIComponent('Tema salvo no MySQL com sucesso!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=temas&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/temas/:id/clonar', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    const novoId = await clonarTema(conexao, req.params.id);
    return res.redirect(`/empresa?aba=temas&temaId=${novoId}&sucesso=${encodeURIComponent('Tema clonado! Edite as cores e salve.')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=temas&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/temas/:id/restaurar', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    await restaurarTemaPadrao(conexao, req.params.id);
    return res.redirect(`/empresa?aba=temas&temaId=${encodeURIComponent(req.params.id)}&sucesso=${encodeURIComponent('Tema padrão restaurado para as cores originais!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=temas&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/temas/:id/excluir', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    await excluirTema(conexao, req.params.id);
    return res.redirect(`/empresa?aba=temas&sucesso=${encodeURIComponent('Tema customizado excluído com sucesso!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=temas&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/about/salvar', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    const salva = await salvarSobreEmpresa(conexao, {
      id: req.body.id || 1,
      aboutTitulo: req.body.aboutTitulo,
      aboutSubtitulo: req.body.aboutSubtitulo,
      aboutTexto: req.body.aboutTexto,
      aboutLogotipo: req.body.aboutLogotipo
    });
    return res.redirect(`/empresa?aba=about&id=${salva.id}&sucesso=${encodeURIComponent('Página Sobre (About) salva com sucesso!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=about&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/menus/salvar', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    await salvarItemMenu(conexao, req.body || {});
    return res.redirect(`/empresa?aba=menus&sucesso=${encodeURIComponent('Item de menu salvo com sucesso!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=menus&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/menus/:id/toggle', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    await alternarAtivoMenu(conexao, req.params.id);
    return res.redirect(`/empresa?aba=menus&sucesso=${encodeURIComponent('Status do item de menu atualizado!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=menus&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

router.post('/menus/:id/excluir', exigirPermissao('empresa', 'editar'), async (req, res) => {
  let conexao;
  try {
    conexao = await obterConexao();
    await excluirItemMenu(conexao, req.params.id);
    return res.redirect(`/empresa?aba=menus&sucesso=${encodeURIComponent('Item de menu excluído com sucesso!')}`);
  } catch (err) {
    return res.redirect(`/empresa?aba=menus&erro=${encodeURIComponent(err.message)}`);
  } finally {
    if (conexao) try { await conexao.end(); } catch (_) {}
  }
});

module.exports = router;
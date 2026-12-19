/* =========================================================
   ARQUIVO: fulltime-core/public/js/aba-menus-preview.js
   DESCRIÇÃO: Pré-visualização ao vivo e controle de alterações na gestão de menus (FTDom)
   TECNOLOGIAS: JavaScript ES6+, Bootstrap 5.3, FTDom
   TEMAS: Light, Dark, Auto
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const MAPA_CORES_LABEL = {
  padrao: 'small fw-bold text-danger',
  dropdown: 'small fw-bold text-danger',
  sucesso: 'small fw-bold text-danger',
  aviso: 'small fw-bold text-danger',
  perigo: 'small fw-bold text-danger'
};

const CAMPOS_MONITORADOS = new Set(['menuRotulo', 'menuIcone', 'menuRota', 'menuEstilo', 'menuLocalizacao']);
const CLASSES_FUNDO_NAV = ['bg-success', 'bg-primary', 'bg-dark', 'bg-secondary', 'bg-info', 'bg-warning', 'bg-danger', 'bg-body-tertiary'];

let formularioMenuAlterado = false;

window.confirmarEnvioMenuCritico = function confirmarEnvioMenuCritico() {
  const ok = window.confirm('Tem certeza que deseja salvar esta alteração?');
  if (ok) {
    formularioMenuAlterado = false;
  }
  return ok;
};

function sincronizarCorNavbarComTema() {
  const barraPreview = document.getElementById('previewNavbarBarra');
  const navbarReal = document.querySelector('header nav.navbar, body > nav.navbar');
  if (!barraPreview || !navbarReal) return;

  CLASSES_FUNDO_NAV.forEach((cls) => barraPreview.classList.remove(cls));
  const fundoAtivo = CLASSES_FUNDO_NAV.find((cls) => navbarReal.classList.contains(cls)) || 'bg-success';
  barraPreview.classList.add(fundoAtivo);

  const ehFundoClaro = fundoAtivo === 'bg-warning' || fundoAtivo === 'bg-info' || fundoAtivo === 'bg-body-tertiary';
  barraPreview.classList.toggle('navbar-light', ehFundoClaro);
  barraPreview.classList.toggle('navbar-dark', !ehFundoClaro);
}

function atualizarPreviewAoVivo() {
  sincronizarCorNavbarComTema();

  const labelFoco = document.getElementById('previewItemRascunho');
  if (!labelFoco) return;

  const idEdicao = (document.querySelector('#formConfigMenu input[name="id"]')?.value || '').trim();
  const rotulo = (document.getElementById('menuRotulo')?.value || '').trim();
  const icone = (document.getElementById('menuIcone')?.value || '').trim();
  const rota = (document.getElementById('menuRota')?.value || '').trim();
  const estilo = document.getElementById('menuEstilo')?.value || 'padrao';
  const localizacao = document.getElementById('menuLocalizacao')?.value || 'navbar_principal';

  if (!rotulo && !rota) {
    labelFoco.classList.add('d-none');
    return;
  }

  labelFoco.className = MAPA_CORES_LABEL[estilo] || MAPA_CORES_LABEL.padrao;
  const tagModo = idEdicao ? `Editando #${idEdicao}: ` : 'Novo: ';
  const prefixoLocal = localizacao !== 'navbar_principal' ? `[${localizacao.replace('dropdown_', '')}] ` : '';
  labelFoco.textContent = `${tagModo}${prefixoLocal}${icone ? icone + ' ' : ''}${rotulo || 'Sem Rótulo'}`;
  labelFoco.title = rota || '/rota';
}

function iniciarPluginsPreviewMenu() {
  if (!window.FTDom || typeof window.FTDom.registrarPlugin !== 'function') {
    window.setTimeout(iniciarPluginsPreviewMenu, 50);
    return;
  }

  window.FTDom.registrarPlugin('id', {
    nome: 'menu-preview-dirty',
    handle(evento, alvo) {
      if (evento.type === 'input' && alvo.closest('#formConfigMenu')) {
        formularioMenuAlterado = true;
        if (CAMPOS_MONITORADOS.has(alvo.id)) {
          atualizarPreviewAoVivo();
        }
      }
    }
  });

  window.FTDom.registrarPlugin('href', {
    nome: 'menu-guard-navegacao',
    handle(evento, alvo) {
      if (evento.type !== 'click' || !formularioMenuAlterado) return;
      const href = alvo.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
      if (!window.confirm('Você realmente deseja descartar a alteração?')) {
        evento.preventDefault();
        evento.stopImmediatePropagation();
      } else {
        formularioMenuAlterado = false;
      }
    }
  });

  window.FTDom.registrarPlugin('data-tema', {
    nome: 'menu-preview-tema',
    handle(evento) {
      if (evento.type === 'click') {
        window.setTimeout(sincronizarCorNavbarComTema, 50);
      }
    }
  });

  atualizarPreviewAoVivo();
}

iniciarPluginsPreviewMenu();
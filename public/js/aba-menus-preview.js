/* =========================================================
   ARQUIVO: fulltime-core/public/js/aba-menus-preview.js
   DESCRIÇÃO: Pré-visualização ao vivo, expansão de dropdowns e controle de alterações (FTDom)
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
  if (ok) formularioMenuAlterado = false;
  return ok;
};

function sincronizarCorNavbarComTema() {
  const barra = document.getElementById('previewNavbarBarra');
  const navReal = document.querySelector('header nav.navbar, body > nav.navbar');
  if (!barra || !navReal) return;
  CLASSES_FUNDO_NAV.forEach((cls) => barra.classList.remove(cls));
  const fundo = CLASSES_FUNDO_NAV.find((cls) => navReal.classList.contains(cls)) || 'bg-success';
  barra.classList.add(fundo);
  const claro = fundo === 'bg-warning' || fundo === 'bg-info' || fundo === 'bg-body-tertiary';
  barra.classList.toggle('navbar-light', claro);
  barra.classList.toggle('navbar-dark', !claro);
}

function destacarDropdownEmEdicao() {
  const loc = document.getElementById('menuLocalizacao')?.value || 'navbar_principal';
  const barra = document.getElementById('previewNavbarBarra');
  if (!barra || !window.bootstrap?.Dropdown) return;
  let sel = null;
  if (loc === 'dropdown_retaguarda') sel = '.btn-group.dropdown > .dropdown-toggle-split';
  else if (loc === 'dropdown_perfil_topo' || loc === 'dropdown_perfil_atalhos') sel = '.dropdown:first-child > .dropdown-toggle';
  const btn = sel ? barra.querySelector(sel) : null;
  if (btn && !btn.classList.contains('show')) window.bootstrap.Dropdown.getOrCreateInstance(btn).show();
}

function atualizarPreviewAoVivo() {
  sincronizarCorNavbarComTema();
  const label = document.getElementById('previewItemRascunho');
  if (!label) return;
  const idEd = (document.querySelector('#formConfigMenu input[name="id"]')?.value || '').trim();
  const rotulo = (document.getElementById('menuRotulo')?.value || '').trim();
  const icone = (document.getElementById('menuIcone')?.value || '').trim();
  const rota = (document.getElementById('menuRota')?.value || '').trim();
  const estilo = document.getElementById('menuEstilo')?.value || 'padrao';
  const loc = document.getElementById('menuLocalizacao')?.value || 'navbar_principal';
  if (!rotulo && !rota) { label.classList.add('d-none'); return; }
  label.className = MAPA_CORES_LABEL[estilo] || MAPA_CORES_LABEL.padrao;
  const tag = idEd ? `Editando #${idEd}: ` : 'Novo: ';
  const pref = loc !== 'navbar_principal' ? `[${loc.replace('dropdown_', '')}] ` : '';
  label.textContent = `${tag}${pref}${icone ? icone + ' ' : ''}${rotulo || 'Sem Rótulo'}`;
  label.title = rota || '/rota';
}

function iniciarPluginsPreviewMenu() {
  if (!window.FTDom || typeof window.FTDom.registrarPlugin !== 'function') {
    window.setTimeout(iniciarPluginsPreviewMenu, 50);
    return;
  }
  window.FTDom.registrarPlugin('id', {
    nome: 'menu-preview-dirty',
    handle(ev, alvo) {
      if ((ev.type === 'input' || ev.type === 'change') && alvo.closest('#formConfigMenu')) {
        formularioMenuAlterado = true;
        if (CAMPOS_MONITORADOS.has(alvo.id)) {
          atualizarPreviewAoVivo();
          if (alvo.id === 'menuLocalizacao') destacarDropdownEmEdicao();
        }
      }
    }
  });
  window.FTDom.registrarPlugin('href', {
    nome: 'menu-guard-navegacao',
    handle(ev, alvo) {
      if (ev.type !== 'click' || !formularioMenuAlterado) return;
      const href = alvo.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
      if (!window.confirm('Você realmente deseja descartar a alteração?')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
      } else {
        formularioMenuAlterado = false;
      }
    }
  });
  window.FTDom.registrarPlugin('data-tema', {
    nome: 'menu-preview-tema',
    handle(ev) { if (ev.type === 'click') window.setTimeout(sincronizarCorNavbarComTema, 50); }
  });
  atualizarPreviewAoVivo();
  window.setTimeout(destacarDropdownEmEdicao, 100);
}
iniciarPluginsPreviewMenu();
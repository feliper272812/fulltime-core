/* =========================================================
   ARQUIVO: fulltime-core/public/js/aba-menus-preview.js
   DESCRIÇÃO: Pré-visualização visual ao vivo da barra de navegação na gestão de menus (FTDomBus)
   TECNOLOGIAS: JavaScript ES6+, Bootstrap 5.3, FTDomBus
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

function tratarEventoFormularioMenu(evento) {
  const alvoEl = evento && evento.target;
  if (alvoEl && CAMPOS_MONITORADOS.has(alvoEl.id)) {
    atualizarPreviewAoVivo();
  }
}

function registrarDelegacaoPreview() {
  if (window.FTDomBus && typeof window.FTDomBus.on === 'function') {
    window.FTDomBus.on('input', '#formConfigMenu', tratarEventoFormularioMenu);
    window.FTDomBus.on('change', '#formConfigMenu', tratarEventoFormularioMenu);
    window.FTDomBus.on('click', '[data-tema], .dropdown-item', () => {
      window.setTimeout(sincronizarCorNavbarComTema, 50);
    });
  }
  atualizarPreviewAoVivo();
}

registrarDelegacaoPreview();
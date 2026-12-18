/* =========================================================
   ARQUIVO: fulltime-core/public/js/aba-menus-preview.js
   DESCRIÇÃO: Pré-visualização visual ao vivo da barra de navegação na gestão de menus (FTDomBus)
   TECNOLOGIAS: JavaScript ES6+, Bootstrap 5.3, FTDomBus
   TEMAS: Light, Dark, Auto
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const MAPA_ESTILOS_NAV = {
  padrao: 'nav-link px-2',
  dropdown: 'nav-link dropdown-toggle px-2',
  sucesso: 'btn btn-sm btn-success ms-1',
  aviso: 'btn btn-sm btn-warning text-dark ms-1',
  perigo: 'btn btn-sm btn-danger ms-1'
};

const CAMPOS_MONITORADOS = new Set(['menuRotulo', 'menuIcone', 'menuRota', 'menuEstilo', 'menuLocalizacao']);

function atualizarPreviewAoVivo() {
  const previewChip = document.getElementById('previewItemRascunho');
  if (!previewChip) return;

  const rotulo = (document.getElementById('menuRotulo')?.value || '').trim();
  const icone = (document.getElementById('menuIcone')?.value || '').trim();
  const rota = (document.getElementById('menuRota')?.value || '').trim();
  const estilo = document.getElementById('menuEstilo')?.value || 'padrao';
  const localizacao = document.getElementById('menuLocalizacao')?.value || 'navbar_principal';

  if (!rotulo && !rota) {
    previewChip.classList.add('d-none');
    return;
  }

  previewChip.classList.remove('d-none');
  const spanEl = previewChip.querySelector('span');
  if (spanEl) {
    spanEl.className = MAPA_ESTILOS_NAV[estilo] || MAPA_ESTILOS_NAV.padrao;
    const prefixo = localizacao !== 'navbar_principal' ? `[${localizacao.replace('dropdown_', '')}] ` : '';
    spanEl.textContent = `${prefixo}${icone ? icone + ' ' : ''}${rotulo || 'Novo Item'}`;
    spanEl.title = rota || '/rota';
  }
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
  } else {
    document.addEventListener('input', tratarEventoFormularioMenu);
    document.addEventListener('change', tratarEventoFormularioMenu);
  }
  atualizarPreviewAoVivo();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', registrarDelegacaoPreview);
} else {
  registrarDelegacaoPreview();
}

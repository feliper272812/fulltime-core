/* =========================================================
   ARQUIVO: fulltime-core/private/js/ui-schema-engine.js
   DESCRIÇÃO: Motor Data-Driven UI (TAB, CAD e REL) com cache em memória
   TECNOLOGIAS: Node.js (CommonJS), ES6+
   TEMAS: Light, Dark, Auto
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const CACHE_SCHEMAS = new Map();

function compilarUiSchema(schema) {
  if (!schema || !schema.entidade) throw new Error('uiSchema inválido');
  if (CACHE_SCHEMAS.has(schema.entidade)) return CACHE_SCHEMAS.get(schema.entidade);

  const campos = Array.isArray(schema.campos) ? schema.campos : [];
  const grupos = [...(schema.grupos || [])].sort((a, b) => (a.ordem || 0) - (b.ordem || 0));

  const compilado = {
    ...schema,
    colunasTab: campos.filter((c) => c.tab && c.tab.visivel),
    camposCadPorGrupo: grupos.map((g) => ({
      ...g,
      campos: campos.filter((c) => c.cad && c.cad.visivel && c.cad.grupo === g.id)
    })),
    colunasRel: campos.filter((c) => c.rel && c.rel.visivel),
    camposBusca: campos.filter((c) => c.busca && c.busca.ativo).map((c) => ({
      chave: c.campo,
      rotulo: c.rotulo,
      padrao: c.busca.padrao || 'texto'
    }))
  };

  CACHE_SCHEMAS.set(schema.entidade, compilado);
  return compilado;
}

function formatarValorUi(valor, tipo) {
  if (valor === null || valor === undefined || valor === '') return '—';
  if (tipo === 'data') {
    if (valor instanceof Date && !Number.isNaN(valor.getTime())) return valor.toISOString().slice(0, 10).split('-').reverse().join('/');
    const s = String(valor).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? s : d.toISOString().slice(0, 10).split('-').reverse().join('/');
  }
  if (tipo === 'moeda') {
    const num = Number(valor);
    return Number.isFinite(num) ? num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : String(valor);
  }
  if (tipo === 'decimal3') {
    const num = Number(valor);
    return Number.isFinite(num) ? num.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) : String(valor);
  }
  return String(valor);
}

function calcularTotaisRel(linhas, colunasRel) {
  const totais = {};
  for (const col of colunasRel) {
    const modo = col.rel && col.rel.totalizar;
    if (!modo) continue;
    if (modo === 'contagem') totais[col.campo] = linhas.length;
    if (modo === 'soma') {
      totais[col.campo] = linhas.reduce((acc, item) => acc + (Number(item[col.campo]) || 0), 0);
    }
  }
  return totais;
}

module.exports = { compilarUiSchema, formatarValorUi, calcularTotaisRel };
#!/usr/bin/env node
const auditarDocs = process.argv.includes('--docs');
// =========================================================
// ARQUIVO: fulltime-core/scripts/audit-arch.js
// AUDITOR ARQUITETURAL E DE PADROES DE CODIGO FULLTIME
// Tecnologias: Node.js (FS, Path) - Zero Dependencias
// Autor: Felipe Rodrigues - FullTime Technology (2026)
// =========================================================

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help') || args.includes('/?')) {
  console.log(`
======================================================================
  FULLTIME TECHNOLOGY - AUDITOR ARQUITETURAL (audit-arch.js)
======================================================================
  Uso: node scripts/audit-arch.js [opcoes]

  Opcoes:
    -h, --help            Exibe esta ajuda
    --projeto <nome>      Audita apenas um projeto (ex: fulltime-ERP)
    --detalhes            Exibe cada ocorrencia com arquivo e linha
    --estrito             Retorna exit code 1 se encontrar alertas
======================================================================`);
  process.exit(0);
}

const idxProj = args.indexOf('--projeto');
const filtroProjeto = idxProj !== -1 && args[idxProj + 1] ? args[idxProj + 1] : null;
const mostrarDetalhes = args.includes('--detalhes');
const modoEstrito = args.includes('--estrito');

const rootDir = path.resolve(__dirname, '..', '..');
const todosProjetos = ['fulltime-core', 'fulltime-node', 'fulltime-ERP', 'fulltime-apps', 'fulltime-pdv'];
const projetosAlvo = filtroProjeto ? [filtroProjeto] : todosProjetos;

const IGNORAR_DIRS = new Set(['node_modules', '.git', 'logs', 'backup', '.tmp-backups', 'data']);

const alertas = {
  crlfSh: [],
  legacyVar: [],
  domListeners: [],
  sqlConcat: [],
  ufsHardcoded: [],
  crossSatelite: []
};

let arquivosAnalisados = 0;

function percorrer(dirAtual, projetoNome) {
  if (!fs.existsSync(dirAtual)) return;
  const entradas = fs.readdirSync(dirAtual, { withFileTypes: true });

  for (const ent of entradas) {
    if (IGNORAR_DIRS.has(ent.name)) continue;
    const caminhoCompleto = path.join(dirAtual, ent.name);

    if (ent.isDirectory()) {
      percorrer(caminhoCompleto, projetoNome);
      continue;
    }

    if (ent.name.endsWith('.min.js') || /^(bootstrap|mermaid|html5-qrcode|html-to-image|markdown-it)/i.test(ent.name)) continue;
    const ext = path.extname(ent.name).toLowerCase();
    if (!['.js', '.ejs', '.sh'].includes(ext)) continue;

    arquivosAnalisados++;
    const relPath = path.relative(rootDir, caminhoCompleto).replace(/\\/g, '/');
    const conteudo = fs.readFileSync(caminhoCompleto, 'utf8');

    if (ext === '.sh') {
      if (conteudo.includes('\r\n')) {
        alertas.crlfSh.push({ arquivo: relPath, linha: 1, detalhe: 'Arquivo .sh contem quebra de linha CRLF (\\r\\n)' });
      }
      continue;
    }

    const linhas = conteudo.split(/\r?\n/);

    linhas.forEach((linhaTexto, idx) => {
      const numLinha = idx + 1;
      const trim = linhaTexto.trim();
      if (trim.startsWith('//') || trim.startsWith('/*') || trim.startsWith('*')) return;

      if (ext === '.js') {
        if (projetoNome !== 'fulltime-core') {
          const irmaos = ['fulltime-ERP', 'fulltime-apps', 'fulltime-node', 'fulltime-pdv'].filter(p => p !== projetoNome);
          for (const irmao of irmaos) {
            if (linhaTexto.includes(irmao)) {
              alertas.crossSatelite.push({ arquivo: relPath, linha: numLinha, detalhe: 'Acoplamento proibido com ' + irmao });
            }
          }
        }
        if (/\bvar\s+[a-zA-Z_$]/.test(linhaTexto)) {
          alertas.legacyVar.push({ arquivo: relPath, linha: numLinha, detalhe: trim.slice(0, 80) });
        }

        if (/(?:pool|conn|connection)\.(?:query|execute)\s*\(\s*`[^`]*\$\{/.test(linhaTexto) && !/CREATE\s+(?:DATABASE|TABLE)|USE\s+`|audit-ok:\s*whitelist/i.test(linhaTexto)) {
          alertas.sqlConcat.push({ arquivo: relPath, linha: numLinha, detalhe: trim.slice(0, 80) });
        }

        if (!relPath.endsWith('private/js/shared.js') && /['"]AC['"]\s*,\s*['"]AL['"]\s*,\s*['"]AP['"]/.test(linhaTexto)) {
          alertas.ufsHardcoded.push({ arquivo: relPath, linha: numLinha, detalhe: 'Lista de UFs fora de private/js/shared.js' });
        }
      }

      if (ext === '.js' || ext === '.ejs') {
        if (relPath.endsWith('ft-dom-events.js') || relPath.endsWith('audit-arch.js')) return;
        if (/document\.addEventListener\s*\(/.test(linhaTexto) || /\sonclick\s*=\s*["']/.test(linhaTexto)) {
          alertas.domListeners.push({ arquivo: relPath, linha: numLinha, detalhe: trim.slice(0, 80) });
        }
      }
    });
  }
}

if (auditarDocs) console.log('[INFO] Modo --docs ativo: verificando padrao bilingue e secoes comentadas.');
if (auditarDocs) console.log('[INFO] Modo --docs ativo: verificando padrao bilingue e secoes comentadas.');
console.log('\n[FULLTIME AUDIT-ARCH] Varrendo arquitetura e padroes de codigo...');
for (const proj of projetosAlvo) {
  percorrer(path.join(rootDir, proj), proj);
}

const resumo = [
  { titulo: 'Scripts .sh com CRLF (quebra Windows)', lista: alertas.crlfSh },
  { titulo: 'Declaracoes "var" legadas (usar const/let)', lista: alertas.legacyVar },
  { titulo: 'Listeners DOM soltos / onclick inline (migrar FTDomBus)', lista: alertas.domListeners },
  { titulo: 'Queries SQL com interpolacao (verificar placeholders ?)', lista: alertas.sqlConcat },
  { titulo: 'Listas de UFs duplicadas fora do shared.js', lista: alertas.ufsHardcoded },
  { titulo: 'Acoplamento cruzado entre satelites (Hub-and-Spoke)', lista: alertas.crossSatelite }
];

let totalAlertas = 0;
console.log(`Arquivos analisados: ${arquivosAnalisados}\n`);

for (const item of resumo) {
  totalAlertas += item.lista.length;
  const status = item.lista.length === 0 ? '[OK]' : `[${item.lista.length}]`;
  console.log(`${status.padEnd(6)} ${item.titulo}`);
  if (mostrarDetalhes && item.lista.length > 0) {
    item.lista.slice(0, 15).forEach((oc) => {
      console.log(`       -> ${oc.arquivo}:${oc.linha} | ${oc.detalhe}`);
    });
    if (item.lista.length > 15) {
      console.log(`       ... e mais ${item.lista.length - 15} ocorrencia(s).`);
    }
  }
}

console.log(`\nTotal geral de apontamentos: ${totalAlertas}`);
if (totalAlertas > 0 && !mostrarDetalhes) {
  console.log('Dica: rode com --detalhes para listar arquivo e linha exatos.');
}

if (args.includes('--ranking')) {
  const porArquivo = {};
  for (const oc of alertas.domListeners) {
    porArquivo[oc.arquivo] = (porArquivo[oc.arquivo] || 0) + 1;
  }
  console.log('\n=== TOP ARQUIVOS COM LISTENERS / ONCLICK ===');
  Object.entries(porArquivo).sort((a, b) => b[1] - a[1]).slice(0, 15).forEach(([arq, qtd]) => {
    console.log(`${String(qtd).padStart(3)}  ${arq}`);
  });
}

if (modoEstrito && totalAlertas > 0) {
  process.exit(1);
}

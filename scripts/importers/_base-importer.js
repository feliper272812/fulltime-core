const fs = require('fs');
const path = require('path');

function dataHoraParaMySQL(v) {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v).trim());
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 23).replace('T', ' ');
}

function resolverContexto() {
  const coreDir = path.resolve(__dirname, '..', '..');
  const rootDir = path.resolve(coreDir, '..');
  const arg = process.argv.find(a => a.startsWith('--satelite='));
  let satRoot = arg ? path.resolve(rootDir, arg.split('=')[1]) : process.cwd();
  if (!fs.existsSync(path.join(satRoot, 'private', 'js'))) satRoot = path.join(rootDir, 'fulltime-ERP');

  const sharedMod = require(path.join(coreDir, 'private', 'js', 'shared'));
  const shared = typeof sharedMod.criarShared === 'function' ? sharedMod.criarShared(satRoot) : sharedMod;
  const erpData = path.join(rootDir, 'fulltime-ERP', 'data');

  const caminhoJson = n => fs.existsSync(path.join(satRoot, 'data', n)) ? path.join(satRoot, 'data', n) : path.join(erpData, n);
  const resolverModulo = n => {
    const c = path.join(coreDir, 'private', 'js', `${n}.js`);
    if (fs.existsSync(c)) return require(c);
    const s = path.join(satRoot, 'private', 'js', `${n}.js`);
    if (fs.existsSync(s)) return require(s);
    throw new Error(`Módulo não encontrado: ${n}.js`);
  };

  return { coreDir, rootDir, satRoot, shared, caminhoJson, resolverModulo, dataHoraParaMySQL };
}

module.exports = { resolverContexto, dataHoraParaMySQL };
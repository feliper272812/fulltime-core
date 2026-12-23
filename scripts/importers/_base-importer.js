const fs = require('fs');
const path = require('path');

function resolverContexto() {
  const coreDir = path.resolve(__dirname, '..', '..');
  const rootDir = path.resolve(coreDir, '..');
  const argSat = process.argv.find(a => a.startsWith('--satelite='));
  let satRoot = argSat
    ? path.resolve(rootDir, argSat.split('=')[1])
    : process.cwd();

  if (!fs.existsSync(path.join(satRoot, 'private', 'js'))) {
    satRoot = path.join(rootDir, 'fulltime-ERP');
  }

  const sharedMod = require(path.join(coreDir, 'private', 'js', 'shared'));
  const shared = typeof sharedMod.criarShared === 'function' ? sharedMod.criarShared(satRoot) : sharedMod;
  const erpDataDir = path.join(rootDir, 'fulltime-ERP', 'data');

  function caminhoJson(nomeArquivo) {
    const local = path.join(satRoot, 'data', nomeArquivo);
    return fs.existsSync(local) ? local : path.join(erpDataDir, nomeArquivo);
  }

  return { coreDir, rootDir, satRoot, shared, caminhoJson };
}

module.exports = { resolverContexto };
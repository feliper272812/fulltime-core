/* =========================================================
   ARQUIVO: fulltime-core/private/js/db-lifecycle.js
   DESCRIÇÃO: Motor centralizado de Reset Operacional (Produção)
              e Seed Idempotente de Tabelas Vazias (Testes).
   TECNOLOGIAS: Node.js (CommonJS), MySQL2/Promise, @fulltime/core
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const { execFileSync } = require('child_process');

async function resetarTabelasOperacionais(shared, tabelasOperacionais, opcoes = {}) {
  if (!opcoes.confirmar) {
    throw new Error('Operação bloqueada: passe --confirmar-limpeza para zerar as tabelas operacionais.');
  }
  const conn = await shared.obterConexao();
  try {
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const tabela of tabelasOperacionais) {
      const [existe] = await conn.query('SHOW TABLES LIKE ?', [tabela]);
      if (!existe.length) {
        console.log(`  [PULAR] Tabela "${tabela}" não existe.`);
        continue;
      }
      await conn.query(`TRUNCATE TABLE \`${tabela}\``);
      console.log(`  [LIMPA] Tabela "${tabela}" zerada (AUTO_INCREMENT reiniciado).`);
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
  } finally {
    conn.release();
  }
}

async function validarEPopularVazias(shared, manifestoSeeds, opcoes = {}) {
  const nodeBin = opcoes.nodeBin || process.execPath;
  const conn = await shared.obterConexao();
  const pendentes = [];

  try {
    for (const item of manifestoSeeds) {
      const [existe] = await conn.query('SHOW TABLES LIKE ?', [item.tabela]);
      if (!existe.length) {
        console.log(`  [AVISO] Tabela "${item.tabela}" ainda não criada no MySQL.`);
        continue;
      }
      const [rows] = await conn.query(`SELECT COUNT(*) AS total FROM \`${item.tabela}\``);
      const total = Number(rows[0].total || 0);
      if (total > 0) {
        console.log(`  [OK]    ${item.tabela.padEnd(20)} -> ${total} registro(s) (preservada)`);
      } else {
        console.log(`  [VAZIA] ${item.tabela.padEnd(20)} -> 0 registro(s) (agendada para seed)`);
        pendentes.push(item);
      }
    }
  } finally {
    conn.release();
  }

  for (const item of pendentes) {
    console.log(`\n[SEED] Populando "${item.tabela}" via ${item.script}...`);
    execFileSync(nodeBin, [item.script], { stdio: 'inherit' });
  }
}

module.exports = { resetarTabelasOperacionais, validarEPopularVazias };
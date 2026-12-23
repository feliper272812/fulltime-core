/* =========================================================
   ARQUIVO: fulltime-core/scripts/importers/import-orcamentos-json.js
   DESCRIÇÃO: Importador centralizado de orçamentos e itens via JSON.
   TECNOLOGIAS: Node.js (CommonJS), MySQL2/Promise, @fulltime/core
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const fs = require('fs');
const path = require('path');
const { resolverContexto } = require('./_base-importer');

async function importarOrcamentos() {
  const { satRoot, shared, caminhoJson } = resolverContexto();
  const { normalizarOrcamento, dataHoraParaMySQL } = require(path.join(satRoot, 'private', 'js', 'orcamentos-utils'));
  const { CREATE_TABLE_ORCAMENTOS_SQL, CREATE_TABLE_ORCAMENTO_ITENS_SQL } = require(path.join(satRoot, 'private', 'js', 'orcamentos-schema'));

  const dados = JSON.parse(fs.readFileSync(caminhoJson('cadOrcamentos.json'), 'utf8'));
  const orcamentos = dados.map(normalizarOrcamento);

  const conn = await shared.obterConexao();
  try {
    await conn.query(CREATE_TABLE_ORCAMENTOS_SQL);
    await conn.query(CREATE_TABLE_ORCAMENTO_ITENS_SQL);
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM orcamentos');
    if (Number(total) > 0) {
      console.log(`[PULAR] orcamentos já possui ${total} registro(s).`);
      return;
    }
    await conn.beginTransaction();
    for (const o of orcamentos) {
      await conn.execute(
        'INSERT INTO orcamentos (id, cliente, valor_total, data_cadastro, data_alteracao) VALUES (?, ?, ?, ?, ?)',
        [o.id, o.cliente, o.valorTotal, dataHoraParaMySQL(o.dataCadastro), dataHoraParaMySQL(o.dataAlteracao)]
      );
      for (let i = 0; i < o.itens.length; i++) {
        const it = o.itens[i];
        await conn.execute(
          'INSERT INTO orcamento_itens (orcamento_id, sequencia, descricao, quantidade, valor_unitario, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
          [o.id, i + 1, it.descricao, it.quantidade, it.valorUnitario, it.subtotal]
        );
      }
    }
    await conn.commit();
    console.log(`[OK] orcamentos: ${orcamentos.length} orçamento(s) importado(s).`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

if (require.main === module) importarOrcamentos().catch(e => { console.error('[ERRO orcamentos]:', e.message); process.exitCode = 1; });
module.exports = { importarOrcamentos };
/* =========================================================
   ARQUIVO: fulltime-core/scripts/importers/import-ordens-servico-json.js
   DESCRIÇÃO: Importador centralizado de ordens de serviço via JSON.
   TECNOLOGIAS: Node.js (CommonJS), MySQL2/Promise, @fulltime/core
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const fs = require('fs');
const path = require('path');
const { resolverContexto } = require('./_base-importer');

async function importarOrdensServico() {
  const { satRoot, shared, caminhoJson } = resolverContexto();
  const { normalizarOrdemServico, dataHoraParaMySQL } = require(path.join(satRoot, 'private', 'js', 'ordens-servico-utils'));
  const { CREATE_TABLE_ORDENS_SERVICO_SQL } = require(path.join(satRoot, 'private', 'js', 'ordens-servico-schema'));

  const caminho = caminhoJson('ordensServico.json');
  const dados = fs.existsSync(caminho) ? JSON.parse(fs.readFileSync(caminho, 'utf8')) : [];
  const lista = Array.isArray(dados) ? dados : (dados.ordensServico || dados.ordens || []);
  if (!lista.length) {
    console.log('[PULAR] ordensServico.json não encontrado ou vazio.');
    return;
  }
  const ordens = lista.map(normalizarOrdemServico);

  const conn = await shared.obterConexao();
  try {
    await conn.query(CREATE_TABLE_ORDENS_SERVICO_SQL);
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM ordens_servico');
    if (Number(total) > 0) {
      console.log(`[PULAR] ordens_servico já possui ${total} registro(s).`);
      return;
    }
    await conn.beginTransaction();
    for (const os of ordens) {
      const cols = [
        'data_abertura', 'status', 'prioridade', 'cliente_nome', 'cliente_telefone',
        'equipamento', 'marca', 'modelo', 'numero_serie', 'acessorios',
        'relato_problema', 'servico_executado', 'mao_de_obra', 'pecas',
        'desconto', 'valor_total', 'observacoes', 'data_cadastro', 'data_alteracao'
      ];
      const vals = [
        os.dataAbertura, os.status, os.prioridade, os.cliente, os.telefone || null,
        os.equipamento || null, os.marca || null, os.modelo || null, os.numeroSerie || null,
        os.acessorios || null, os.relatoProblema, os.servicoExecutado || null, os.maoDeObra,
        os.pecas, os.desconto, os.valorTotal, os.observacoes || null,
        dataHoraParaMySQL(os.dataCadastro), dataHoraParaMySQL(os.dataAlteracao)
      ];
      if (os.id !== null) { cols.unshift('id'); vals.unshift(os.id); }
      await conn.execute(`INSERT INTO ordens_servico (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`, vals);
    }
    await conn.commit();
    console.log(`[OK] ordens_servico: ${ordens.length} OS importada(s).`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

if (require.main === module) importarOrdensServico().catch(e => { console.error('[ERRO ordens_servico]:', e.message); process.exitCode = 1; });
module.exports = { importarOrdensServico };
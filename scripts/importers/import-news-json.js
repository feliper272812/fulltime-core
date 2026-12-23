/* =========================================================
   ARQUIVO: fulltime-core/scripts/importers/import-news-json.js
   DESCRIÇÃO: Importador centralizado de edições e matérias via JSON.
   TECNOLOGIAS: Node.js (CommonJS), MySQL2/Promise, @fulltime/core
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */
const fs = require('fs');
const path = require('path');
const { resolverContexto } = require('./_base-importer');

async function importarNews() {
  const { rootDir, satRoot, shared } = resolverContexto();
  const { normalizarEdicao, normalizarMateria, selecionarEdicoesMaisRecentes } = require(path.join(satRoot, 'private', 'js', 'news-utils'));
  const { CREATE_TABLE_EDICOES_SQL, CREATE_TABLE_MATERIAS_SQL } = require(path.join(satRoot, 'private', 'js', 'news-schema'));

  let dirNews = path.join(satRoot, 'data', 'news');
  if (!fs.existsSync(dirNews)) dirNews = path.join(rootDir, 'fulltime-ERP', 'data', 'news');
  if (!fs.existsSync(dirNews)) { console.log('[PULAR] Pasta data/news não encontrada.'); return; }

  const arquivos = fs.readdirSync(dirNews).filter(n => /^(edicao|materia)-.+\.json$/i.test(n)).sort();
  const edicoes = [];
  for (const nome of arquivos) {
    const d = JSON.parse(fs.readFileSync(path.join(dirNews, nome), 'utf8'));
    if (d && !Array.isArray(d) && Array.isArray(d.materias)) edicoes.push({ ...d, arquivoFonte: nome });
  }
  const recentes = selecionarEdicoesMaisRecentes(edicoes);

  const conn = await shared.obterConexao();
  try {
    await conn.query(CREATE_TABLE_EDICOES_SQL);
    await conn.query(CREATE_TABLE_MATERIAS_SQL);
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM edicoes');
    if (Number(total) > 0) { console.log(`[PULAR] edicoes já possui ${total} registro(s).`); return; }

    await conn.beginTransaction();
    for (const raw of recentes) {
      const ed = normalizarEdicao(raw);
      await conn.execute(
        'INSERT INTO edicoes (id, numero, data, titulo, status, responsavel, observacao, arquivo, criado_em, atualizado_em, fechada_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [ed.id, ed.numero, ed.data, ed.titulo, ed.status, ed.responsavel, ed.observacao, ed.arquivo, ed.criadoEm, ed.atualizadoEm, ed.fechadaEm]
      );
      for (const mRaw of raw.materias) {
        const m = normalizarMateria(mRaw);
        await conn.execute(
          'INSERT INTO materias (edicao_id, id, coluna, ordem, tipo, status, categoria, titulo, link, resumo, autor, tempo, imagem, legenda, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
          [ed.id, m.id, m.coluna, m.ordem, m.tipo, m.status, m.categoria, m.titulo, m.link, m.resumo, m.autor, m.tempo, m.imagem, m.legenda, m.criadoEm, m.atualizadoEm]
        );
      }
    }
    await conn.commit();
    console.log(`[OK] news: ${recentes.length} edição(ões) importada(s).`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

if (require.main === module) importarNews().catch(e => { console.error('[ERRO news]:', e.message); process.exitCode = 1; });
module.exports = { importarNews };
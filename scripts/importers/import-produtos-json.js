const fs = require('fs');
const path = require('path');
const { resolverContexto } = require('./_base-importer');

async function importarProdutos() {
  const { satRoot, shared, caminhoJson } = resolverContexto();
  const { normalizarProduto, dataHoraParaMySQL } = require(path.join(satRoot, 'private', 'js', 'produtos-utils'));
  const { CREATE_TABLE_PRODUTOS_SQL } = require(path.join(satRoot, 'private', 'js', 'produtos-schema'));

  const dados = JSON.parse(fs.readFileSync(caminhoJson('cadProdutos.json'), 'utf8'));
  const produtos = dados.map(normalizarProduto);

  const conn = await shared.obterConexao();
  try {
    await conn.query(CREATE_TABLE_PRODUTOS_SQL);
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM produtos');
    if (Number(total) > 0) {
      console.log(`[PULAR] produtos já possui ${total} registro(s).`);
      return;
    }
    await conn.beginTransaction();
    for (const p of produtos) {
      await conn.execute(
        `INSERT INTO produtos (
          id, codigo, codigo_barras, sku, nome, marca, categoria, unidade, ncm, cest,
          preco_custo, preco_venda, estoque, estoque_minimo, status, descricao,
          imagem_base64, imagem_nome, local_imagem, nome_arquivo_imagem,
          data_cadastro, data_alteracao
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id, p.codigo, p.codigoBarras || null, p.sku || null, p.nome,
          p.marca || null, p.categoria || null, p.unidade, p.ncm || null, p.cest || null,
          p.precoCusto, p.precoVenda, p.estoque, p.estoqueMinimo, p.status,
          p.descricao || null, p.imagemBase64 || null, p.imagemNome || null,
          p.local || null, p.nomeArquivoImagem || null,
          dataHoraParaMySQL(p.dataCadastro), dataHoraParaMySQL(p.dataAlteracao)
        ]
      );
    }
    await conn.commit();
    console.log(`[OK] produtos: ${produtos.length} registro(s) importado(s).`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

if (require.main === module) importarProdutos().catch(e => { console.error('[ERRO produtos]:', e.message); process.exitCode = 1; });
module.exports = { importarProdutos };
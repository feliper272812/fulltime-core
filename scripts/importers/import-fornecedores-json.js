const fs = require('fs');
const path = require('path');
const { resolverContexto } = require('./_base-importer');

async function importarFornecedores() {
  const { satRoot, shared, caminhoJson } = resolverContexto();
  const { normalizarFornecedor, gerarCNPJFicticio, normalizarCNPJ, validarCNPJ, dataHoraParaMySQL } = require(path.join(satRoot, 'private', 'js', 'fornecedores-utils'));
  const { CREATE_TABLE_FORNECEDORES_SQL } = require(path.join(satRoot, 'private', 'js', 'fornecedores-schema'));

  const dados = JSON.parse(fs.readFileSync(caminhoJson('cadFornecedores.json'), 'utf8'));
  const ocupados = new Set(dados.map(i => normalizarCNPJ(i && i.cnpj)).filter(validarCNPJ));
  const fornecedores = dados.map(item => {
    const reg = { ...item };
    if (!validarCNPJ(reg.cnpj)) {
      reg.cnpj = gerarCNPJFicticio(ocupados);
      ocupados.add(reg.cnpj);
    }
    return normalizarFornecedor(reg);
  });

  const conn = await shared.obterConexao();
  try {
    await conn.query(CREATE_TABLE_FORNECEDORES_SQL);
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM fornecedores');
    if (Number(total) > 0) {
      console.log(`[PULAR] fornecedores já possui ${total} registro(s).`);
      return;
    }
    await conn.beginTransaction();
    for (const f of fornecedores) {
      await conn.execute(
        `INSERT INTO fornecedores (
          id, razao_social, cnpj, nome_fantasia, ie, data_abertura, porte,
          regime_tributario, nome_responsavel, cargo, telefone, celular, email,
          cep, rua, numero, bairro, cidade, estado, observacoes, data_cadastro, data_alteracao
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          f.id, f.razaoSocial, f.cnpj, f.nomeFantasia || null, f.ie || null,
          f.dataAbertura, f.porte || null, f.regimeTributario || null, f.nomeResponsavel || null,
          f.cargo || null, f.telefone || null, f.celular || null, f.email || null,
          f.cep || null, f.rua || null, f.numero || null, f.bairro || null,
          f.cidade || null, f.estado || null, f.observacoes || null,
          dataHoraParaMySQL(f.dataCadastro), dataHoraParaMySQL(f.dataAlteracao)
        ]
      );
    }
    await conn.commit();
    console.log(`[OK] fornecedores: ${fornecedores.length} registro(s) importado(s).`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

if (require.main === module) importarFornecedores().catch(e => { console.error('[ERRO fornecedores]:', e.message); process.exitCode = 1; });
module.exports = { importarFornecedores };
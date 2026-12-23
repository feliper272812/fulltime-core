const fs = require('fs');
const path = require('path');
const { resolverContexto } = require('./_base-importer');

async function importarClientes() {
  const { coreDir, satRoot, shared, caminhoJson } = resolverContexto();
  const { CREATE_TABLE_CLIENTES_SQL } = require(path.join(coreDir, 'private', 'js', 'clientes-schema'));
  const { normalizarCliente, dataHoraParaMySQL } = require(path.join(satRoot, 'private', 'js', 'clientes'));

  const pf = JSON.parse(fs.readFileSync(caminhoJson('cadclientesPF.json'), 'utf8'));
  const pj = JSON.parse(fs.readFileSync(caminhoJson('cadclientesPJ.json'), 'utf8'));
  const todos = [
    ...pf.map(r => normalizarCliente({ ...r, tipo: 'PF', documento: r.cpf })),
    ...pj.map(r => normalizarCliente({ ...r, tipo: 'PJ', documento: r.cnpj }))
  ];

  const conn = await shared.obterConexao();
  try {
    await conn.query(CREATE_TABLE_CLIENTES_SQL);
    const [[{ total }]] = await conn.query('SELECT COUNT(*) AS total FROM clientes');
    if (Number(total) > 0) {
      console.log(`[PULAR] clientes já possui ${total} registro(s).`);
      return;
    }
    await conn.beginTransaction();
    for (const cli of todos) {
      const cad = dataHoraParaMySQL(cli.dataCadastro);
      const alt = dataHoraParaMySQL(cli.dataAlteracao || cli.dataCadastro);
      await conn.execute(
        `INSERT INTO clientes (
          tipo, documento, documento_valido, nome_razao, nome_fantasia,
          data_nascimento, rg, sexo, ie, data_abertura, porte, regime_tributario,
          nome_responsavel, cargo, telefone, celular, email, cep, rua, numero,
          bairro, cidade, estado, observacoes, data_cadastro, data_alteracao
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          cli.tipo, cli.documento, cli.documentoValido ? 1 : 0, cli.nomeRazao,
          cli.nomeFantasia || null, cli.dataNascimento, cli.rg || null, cli.sexo || null,
          cli.ie || null, cli.dataAbertura, cli.porte || null, cli.regimeTributario || null,
          cli.nomeResponsavel || null, cli.cargo || null, cli.telefone || null,
          cli.celular || null, cli.email || null, cli.cep || null, cli.rua || null,
          cli.numero || null, cli.bairro || null, cli.cidade || null, cli.estado || null,
          cli.observacoes || null, cad, alt
        ]
      );
    }
    await conn.commit();
    console.log(`[OK] clientes: ${todos.length} registro(s) importado(s).`);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    if (shared.pool) await shared.pool.end();
  }
}

if (require.main === module) importarClientes().catch(e => { console.error('[ERRO clientes]:', e.message); process.exitCode = 1; });
module.exports = { importarClientes };
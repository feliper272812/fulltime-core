// =========================================================
// ARQUIVO: fulltime-core/routes/graphqlRoutes.js
// ENDPOINT ÚNICO GRAPHQL (NODE.JS + MYSQL) SEM OVER-FETCHING
// Tecnologias: Node.js, Express 5, MySQL2/Promise
// Autor: Felipe Rodrigues - FullTime Technology (2026)
// =========================================================

const CAMPOS_PERMITIDOS = {
  produtos: ['id', 'codigo', 'codigo_barras', 'sku', 'nome', 'marca', 'categoria', 'unidade', 'preco_custo', 'preco_venda', 'estoque', 'estoque_minimo', 'status'],
  clientes: ['id', 'tipo', 'documento', 'nome_razao', 'nome_fantasia', 'telefone', 'celular', 'email', 'cidade', 'estado'],
  ordens_servico: ['id', 'data_abertura', 'status', 'prioridade', 'cliente_nome', 'equipamento', 'marca', 'modelo', 'valor_total'],
  empresas: ['id', 'razao_social', 'nome_fantasia', 'cnpj', 'telefone', 'email', 'cidade', 'uf', 'ativa']
};

function extrairSelecoes(queryStr) {
  const blocos = {};
  const regexBloco = /(\w+)\s*(?:\(([^)]*)\))?\s*\{([^{}]+)\}/g;
  let match;

  while ((match = regexBloco.exec(queryStr)) !== null) {
    const entidade = match[1];
    const argsBrutos = match[2] || '';
    const camposBrutos = match[3] || '';

    if (!CAMPOS_PERMITIDOS[entidade]) continue;

    const campos = camposBrutos
      .split(/[\s,]+/)
      .map((c) => c.trim())
      .filter((c) => CAMPOS_PERMITIDOS[entidade].includes(c));

    const limitMatch = argsBrutos.match(/limit\s*:\s*(\d+)/i);
    const idMatch = argsBrutos.match(/id\s*:\s*(\d+)/i);

    blocos[entidade] = {
      campos: campos.length > 0 ? campos : ['id'],
      limit: limitMatch ? Math.min(Math.max(parseInt(limitMatch[1], 10), 1), 100) : 20,
      id: idMatch ? parseInt(idMatch[1], 10) : null
    };
  }

  return blocos;
}

function criarGraphqlRouter(expressLib, pool) {
  const router = expressLib.Router();

  const autenticarGraphql = (req, res, next) => {
    const tokenHeader = req.get('X-Agent-Token');
    const tokenEnv = process.env.AX_AGENT_TOKEN;
    if (req.session && req.session.usuario) return next();
    if (tokenEnv && tokenHeader && tokenHeader === tokenEnv) return next();
    return res.status(401).json({ errors: [{ message: 'Não autenticado. Inicie sessão ou envie X-Agent-Token.' }] });
  };

  router.get('/', autenticarGraphql, (req, res) => {
    res.type('html').send(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>FullTime GraphQL Explorer</title>
  <link href="https://jsdelivr.net" rel="stylesheet">
</head>
<body class="bg-dark text-light p-4">
  <div class="container">
    <h3 class="mb-3">⚡ FullTime GraphQL API Explorer (Node.js + MySQL)</h3>
    <div class="row g-3">
      <div class="col-md-6">
        <label class="form-label">Query GraphQL</label>
        <textarea id="gqlQuery" class="form-control font-monospace bg-black text-success" rows="12">query {
  produtos(limit: 5) {
    id
    codigo
    nome
    preco_venda
    estoque
    status
  }
  empresas(limit: 1) {
    id
    nome_fantasia
    cnpj
    cidade
    uf
  }
}</textarea>
        <button id="btnExecutarGql" type="button" class="btn btn-primary mt-3">▶ Executar Query</button>
      </div>
      <div class="col-md-6">
        <label class="form-label">Resposta JSON</label>
        <pre id="gqlResp" class="p-3 rounded bg-black text-info border border-secondary" style="min-height: 310px;">Clique em Executar Query...</pre>
      </div>
    </div>
  </div>
  <script>
    const executarGql = async () => {
      const query = document.getElementById('gqlQuery').value;
      const respEl = document.getElementById('gqlResp');
      respEl.textContent = 'Consultando MySQL...';
      const r = await fetch('/api/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      const json = await r.json();
      respEl.textContent = JSON.stringify(json, null, 2);
    };
    const btnGql = document.getElementById('btnExecutarGql');
    if (btnGql) btnGql.onclick = executarGql;
  </script>
</body>
</html>`);
  });

  router.post('/', autenticarGraphql, async (req, res) => {
    try {
      const { query } = req.body || {};
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ errors: [{ message: 'Campo "query" obrigatório no corpo JSON.' }] });
      }

      const selecoes = extrairSelecoes(query);
      const entidades = Object.keys(selecoes);

      if (entidades.length === 0) {
        return res.status(400).json({
          errors: [{ message: 'Nenhuma entidade válida selecionada. Disponíveis: produtos, clientes, ordens_servico, empresas.' }]
        });
      }

      const data = {};

      for (const entidade of entidades) {
        const { campos, limit, id } = selecoes[entidade];
        const colunasSql = campos.map((c) => `\`${c}\``).join(', ');
        const limiteSeguro = Number.isInteger(limit) ? limit : 20;

        try {
          if (id !== null) {
            const [rows] = await pool.query(`SELECT ${colunasSql} FROM \`${entidade}\` WHERE id = ? LIMIT 1`, [Number(id)]); // audit-ok: whitelist
            data[entidade] = rows[0] || null;
          } else {
            const [rows] = await pool.query(`SELECT ${colunasSql} FROM \`${entidade}\` ORDER BY id DESC LIMIT ${limiteSeguro}`); // audit-ok: whitelist
            data[entidade] = rows;
          }
        } catch (sqlErr) {
          if (sqlErr && sqlErr.code === 'ER_NO_SUCH_TABLE') {
            data[entidade] = id !== null ? null : [];
          } else {
            throw sqlErr;
          }
        }
      }

      return res.json({ data });
    } catch (err) {
      return res.status(500).json({ errors: [{ message: err.message }] });
    }
  });

  return router;
}

module.exports = { criarGraphqlRouter };
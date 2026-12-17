// =========================================================
// ARQUIVO: fulltime-core/scripts/test-smoke.js
// SMOKE TEST AUTOMATIZADO POS-START (ROTAS, GRAPHQL E AX)
// Tecnologias: Node.js (Fetch Nativo) - Zero Dependencias
// Autor: Felipe Rodrigues - FullTime Technology (2026)
// =========================================================
const fs = require('fs');
const path = require('path');

const baseUrl = process.argv[2] || 'http://127.0.0.1:8080';

function lerTokenAx() {
  for (const p of ['fulltime-node', 'fulltime-ERP', 'fulltime-apps']) {
    const envFile = path.resolve(__dirname, '..', '..', p, '.env');
    if (fs.existsSync(envFile)) {
      const m = fs.readFileSync(envFile, 'utf8').match(/^AX_AGENT_TOKEN=(.+)$/m);
      if (m) return m[1].trim();
    }
  }
  return process.env.AX_AGENT_TOKEN || '';
}

(async () => {
  console.log(`\n[SMOKE TEST] Testando ambiente em ${baseUrl}...\n`);
  const token = lerTokenAx();
  let falhas = 0;

  const checar = async (nome, url, opts, esperado) => {
    try {
      const res = await fetch(baseUrl + url, opts);
      const ok = esperado.includes(res.status);
      console.log(`${ok ? '[OK]  ' : '[ERRO]'} ${nome} (${url}) -> HTTP ${res.status}`);
      if (!ok) falhas++;
    } catch (e) {
      console.log(`[ERRO] ${nome} (${url}) -> ${e.message}`);
      falhas++;
    }
  };

  await checar('Rota Publica Raiz', '/', { redirect: 'manual' }, [200, 302]);
  await checar('Manifesto AX llms.txt', '/llms.txt', {}, [200]);
  await checar('Pagina Contingencia Nginx 503.html (internal)', '/503.html', {}, [200, 404, 503]);
  await checar('Bloqueio Rota Protegida', '/usuarios', { redirect: 'manual' }, [302, 401]);
  await checar('Bloqueio GraphQL sem Auth', '/api/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"query":"{ empresas { id } }"}'
  }, [401]);

  if (token) {
    await checar('Consulta GraphQL Autenticada', '/api/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Agent-Token': token },
      body: '{"query":"{ empresas(limit:1) { id nome_fantasia } }"}'
    }, [200]);
  }

  console.log(`\nResultado: ${falhas === 0 ? 'SUCESSO TOTAL' : falhas + ' falha(s)'}`);
  process.exit(falhas === 0 ? 0 : 1);
})();
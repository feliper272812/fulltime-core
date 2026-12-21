# 07 — API GraphQL Centralizada (Node.js + MySQL)

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Objetivo e Benefícios Arquiteturais

O módulo `fulltime-core/routes/graphqlRoutes.js` disponibiliza um **endpoint único (`/api/graphql`)** sobre o pool `mysql2/promise`, resolvendo dois gargalos clássicos de APIs REST tradicionais:

* **Eliminação de Over-Fetching:** O cliente solicita exatamente as colunas necessárias (ex.: `id`, `nome`, `preco_venda`), reduzindo tráfego de rede em conexões móveis (Termux / 4G) e consumo de memória.
* **Eliminação de Under-Fetching:** Uma única requisição `POST /api/graphql` agrega dados de múltiplas tabelas (`produtos`, `clientes`, `ordens_servico`, `empresas`) sem múltiplas viagens HTTP.
* **Whitelist Estrita de Colunas:** Apenas campos explicitamente autorizados em `CAMPOS_PERMITIDOS` são projetados nas queries SQL parametrizadas, prevenindo injeção SQL e exposição de campos sensíveis (`senha_hash`).

---

## 2. Exemplo de Uso (`POST /api/graphql`)

```graphql
query {
  produtos(limit: 5) {
    id
    codigo
    nome
    preco_venda
    estoque
  }
  empresas(limit: 1) {
    id
    nome_fantasia
    cnpj
  }
}
```

### Integração no `FullTimeServer`
Para ativar no servidor base (`fulltime-core/src/FullTimeServer.js`):
```js
const { criarGraphqlRouter } = require('../routes/graphqlRoutes');
this.app.use('/api/graphql', criarGraphqlRouter(this.pool));
```

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **15. API GraphQL Centralizada**.

<!-- =========================================================
     ARQUIVO: fulltime-core/Docs/22-DATABASE-RESET-VS-SEEDING.md
     DESCRIÇÃO: Padrão arquitetural de limpeza operacional (Reset)
                e população automática de testes (Seeding) no MySQL.
     TECNOLOGIAS: Node.js, MySQL 8.0+ / MariaDB, @fulltime/core
     AUTOR: Felipe Rodrigues - FullTime Technology (2026)
     ========================================================= -->

# Estratégia de Dados: Database Reset vs. Database Seeding

Este documento define o padrão oficial do ecossistema **FullTime Technology** para diferenciar ambientes de **Instalação Nova (Produção)** de ambientes de **Homologação e Testes** sem comprometer configurações críticas do sistema.

---

## 1. Separação de Camadas no Banco de Dados

Para evitar perda acidental de acesso ou configurações estruturais, todas as tabelas do MySQL são classificadas em dois grupos:

| Camada | Exemplos de Tabelas | Comportamento no Reset de Produção | Comportamento no Seed de Testes |
| :--- | :--- | :--- | :--- |
| **Núcleo & Governança (`@fulltime/core`)** | `empresas`, `usuarios`, `perfis`, `permissoes`, `nav_itens`, `configuracoes` | **Preservada** (nunca é apagada) | **Preservada** (apenas garante registros mínimos como empresa `FullTime` e admin) |
| **Operacional & Cadastros (Satélites)** | `clientes`, `fornecedores`, `produtos`, `orcamentos`, `ordens_servico`, `vendas` | **Zerada (`TRUNCATE`)** na instalação limpa | **Populada automaticamente** via JSON se `COUNT(*) === 0` |

---

## 2. Fluxo 1: Instalação Nova (`db:reset-producao`)

Utilizado quando o sistema é implantado para um novo cliente ou ambiente limpo:

1. **Trava de Segurança:** Exige o parâmetro explícito `--confirmar-limpeza` (ou variável de instalação) para impedir execução acidental em bancos ativos.
2. **Ordem de Limpeza (Integridade Referencial):**
   * Remove primeiro tabelas dependentes/filhas (`orcamento_itens`, `os_itens`, `orcamentos`, `ordens_servico`).
   * Remove em seguida cadastros base (`clientes`, `fornecedores`, `produtos`).
   * Reinicia os contadores `AUTO_INCREMENT` para `1`.
3. **Integridade do Núcleo:** Mantém intactos os registros de `empresas`, `usuarios` e privilégios RBAC.

---

## 3. Fluxo 2: Ambiente de Testes e Demonstração (`db:seed-testes`)

Utilizado pelo desenvolvedor no PC (Windows/Linux) ou smartphone (Android Termux) para validar telas, relatórios e filtros com massa de dados consistente:

1. **Preservação dos JSONs de Referência:** Os arquivos saneados na pasta `data/` (`cadclientesPF.json`, `cadclientesPJ.json`, `cadFornecedores.json`, `cadProdutos.json`, `cadOrcamentos.json`) permanecem versionados no repositório como fonte oficial de carga.
2. **Execução Idempotente (Somente Tabelas Vazias):**
   * Para cada tabela mapeada, o motor verifica `SELECT COUNT(*) AS total FROM <tabela>`.
   * Se `total === 0`: lê o(s) JSON(s) correspondente(s), aplica as funções canônicas de normalização (`normalizarCliente`, etc.) e insere os registros dentro de uma transação SQL.
   * Se `total > 0`: ignora a tabela e registra no log que ela já possui dados, evitando duplicidade ou sobrescrita.
3. **Centralização no Hub (`@fulltime/core`):** O motor de validação e carga reside no `@fulltime/core`, enquanto cada satélite fornece apenas seu manifesto de mapeamento `{ tabela, arquivosJson, normalizador }`.

---

## 4. Próximos Passos de Implementação

* [ ] Listar todas as tabelas atuais no MySQL (`SHOW TABLES`) e mapear suas dependências de chave estrangeira.
* [ ] Criar o motor genérico `db-seeder.js` no `@fulltime/core`.
* [ ] Registrar os scripts `npm run db:reset-producao` e `npm run db:seed-testes` no `package.json` do `fulltime-ERP`.
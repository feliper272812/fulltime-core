# FullTime Core (`fulltime-core`)

Núcleo compartilhado Orientado a Objetos (OOP) do ecossistema **FullTime Technology**, responsável pela infraestrutura base de servidor, controle de acesso (RBAC), utilitários compartilhados e barramento central de eventos DOM.

---

## Componentes Principais

* **`src/FullTimeServer.js`:** Classe base que encapsula Express, Pino Logger, conexão/migração MySQL, sessões persistentes (`express-mysql-session`), variáveis globais (`res.locals`) e *hooks* de extensão (`onInitDatabase` e `registerRoutes`).
* **`middlewares/permissoesMiddleware.js`:** Controle híbrido de permissões por perfil (`admin`, `gerente`, `operador`, `custom`) e matriz granular por departamento (incluindo o módulo **Retaguarda**).
* **`private/js/shared.js`:** Pool MySQL, middlewares de autenticação, validadores de CPF/CNPJ, formatadores de data/moeda, busca com contadores e a lista oficial das 27 UFs brasileiras.
* **`public/js/ft-dom-events.js`:** Barramento centralizado de eventos no cliente (`FTDomBus`) com suporte a plugins (`MaskPlugin`, `ConfirmPlugin`, `CopyPlugin`).

---

## Documentação Técnica (`/Docs`)

* [01 — Arquitetura Core OOP e Modelo Cliente-Servidor Moderno](./Docs/01-ARQUITETURA-CORE-OOP.md)
* [02 — Barramento Central de Eventos DOM e Padrões de UI](./Docs/02-BARRAMENTO-DOM-FRONTEND.md)
* [03 — Segurança, Controle de Acesso (RBAC) e Menu Retaguarda](./Docs/03-SEGURANCA-E-PERMISSOES.md)
* [04 — Orquestração de Ambiente, Parametrização e Isolamento de PIDs](./Docs/04-ORQUESTRACAO-E-PARAMETRIZACAO.md)
* [05 — Stack Tecnológica e Ecossistema Multiplataforma](./Docs/05-STACK-TECNOLOGICA-E-ECOSISTEMA.md)
* [06 — Reanálise Arquitetural, Modelo OSI e Engenharia de Software](./Docs/06-REANALISE-ARQUITETURAL-E-ENGENHARIA.md)
* [07 — API GraphQL Centralizada (Node.js + MySQL)](./Docs/07-API-GRAPHQL-MYSQL.md)

---


## 🛠️ Ferramentas CLI e Comandos Rápidos (Raiz e Core)

* `.\iniciar_ambiente.bat` / `./iniciar_ambiente.sh` — Orquestrador unificado com menu interativo (`Node`, `ERP` ou `Apps`), modos `dev`/`novo` e controle de instâncias.
* `.\parar_ambiente.bat` / `./parar_ambiente.sh` — Encerrador seletivo por sistema ou porta TCP (`3001..N`).
* `.\sincronizar_pendrive.bat` — Espelha `C:\Projetos` ↔ `D:\dev` excluindo `node_modules`/`.git`/`logs` e valida bit a bit via **SHA-256** (`-Help`, `-CheckOnly`, `-Reverso`, `-Projeto <nome>`).
* `.\auditar_ambiente.bat` — Audita a integridade dos arquivos `.vscode/mcp.json`, `.github/skills` e configurações do VS Code nos 4 projetos.
* `npm --prefix fulltime-core run audit:arch` — Auditor arquitetural que verifica padrão `LF` em `.sh`, ES6+ (`const`/`let`), delegação `FTDomBus`, SQL parametrizado e UFs centralizadas.
* `npm --prefix fulltime-core run test:smoke` — Smoke test automatizado pós-start (valida rotas públicas, bloqueios RBAC, `llms.txt` e `/api/graphql`).
* `npm --prefix fulltime-core run novo:modulo <nome> [projeto]` — Gera o esqueleto inicial (`schema` MySQL + rota Express com RBAC) para novos cadastros.
---

## Licença e Autoria

* **Autor:** Felipe de Oliveira Rodrigues — FullTime Technology (2026)
* **Licença:** GNU Affero General Public License v3.0 ou posterior (`AGPL-3.0-or-later`)

## Arquitetura Modular (Hub-and-Spoke)

Este projeto segue a arquitetura modular distribuida **Hub-and-Spoke** da **FullTime Technology**, garantindo independencia entre os satelites e centralizacao no nucleo (@fulltime/core):

```text
C:\Projetos\ (ou D:\dev\ ou ~/projetos/)
 â”œâ”€â”€ fulltime-core/       <-- NUCLEO OBRIGATORIO (Hub: FullTimeServer, FTDomBus, Middlewares, Assets base)
 â”œâ”€â”€ fulltime-ERP/        <-- SATELITE INDEPENDENTE (depende APENAS de ../fulltime-core)
 â”œâ”€â”€ fulltime-apps/       <-- SATELITE INDEPENDENTE (depende APENAS de ../fulltime-core)
 â””â”€â”€ fulltime-node/       <-- SUITE COMPLETA (depende de ../fulltime-core e agrega os modulos)
```

### Regras de IndependÃªncia Modular
* **DependÃªncia Local:** Cada satÃ©lite importa o nÃºcleo via "@fulltime/core": "file:../fulltime-core" no package.json.
* **Isolamento entre SatÃ©lites:** SatÃ©lites (fulltime-ERP, fulltime-apps, fulltime-node) nunca importam arquivos diretamente uns dos outros.
* **ResoluÃ§Ã£o em Cascata:** O servidor busca views e arquivos estÃ¡ticos primeiro no satÃ©lite ativo e, como fallback, no fulltime-core.
* **DocumentaÃ§Ã£o Central:** Consulte os guias tÃ©cnicos completos em ../fulltime-core/Docs/ (ou no repositÃ³rio fulltime-core/Docs).
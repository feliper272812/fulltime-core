<!-- =========================================================
  ARQUIVO: fulltime-core/Docs/MANUAL-SKILLS-MCPS.md
  DESCRICAO: Catalogo Unificado de Agent Skills, MCPs e Governanca IA FullTime
  TECNOLOGIAS: Markdown, Agent Skills, MCP, Cline, Continue, Groq, Gemini, Copilot
  TEMAS: Light, Dark, Auto
  AUTOR: Felipe Rodrigues - FullTime Technology (2026)
========================================================= -->

# Manual Unificado: Agent Skills e Servidores MCP (Ecossistema FullTime)

> **Fonte Unica de Verdade:** Gerado automaticamente a partir de `fulltime-core/.github/skills/*/SKILL.md` e `.vscode/mcp.json`.  
> **Ultima sincronizacao:** 21/12/2026, 10:38:25 | **Skills ativas:** 14 | **MCPs ativos:** 4

---

## 1. Heuristica de Percepcao de Contexto & Economia de Tokens

| Camada | Mecanismo | Quando Acionar |
| :--- | :--- | :--- |
| **1. Chat Direto** | Resposta sem ferramentas (0 tokens extras) | Duvidas conceituais, planejamento ou edicoes em trecho ja visivel no contexto. |
| **2. Agent Skills** | `.github/skills/*/SKILL.md` | Padroes determinísticos e protocolos sequenciais (CRUD, EJS, RBAC, PDV, backup, Git/USB). |
| **3. Servidores MCP** | `.vscode/mcp.json` | Inspecao multi-projeto (`filesystem`), diffs/commits (`git`), memoria (`memory`) ou docs externos (`fetch`). |

---

## 2. Critico Arquitetural (DRY no @fulltime/core vs. Resiliencia)

- **Violacao DRY (Centralizar em `@fulltime/core`):** Middlewares, helpers, partials (`head`, `navbar-sistema`, `footer`, `scripts`) e schemas compartilhados nunca devem ser duplicados nos satelites.
- **Redundancia de Resiliencia (Preservar):** Cluster Node (`3001`-`3064`) com NGINX (`ip_hash`, `max_fails=3`), `public/503.html` e espelhamento SHA-256 (`C:\Projetos` <-> `D:\dev`).

---

## 3. Catalogo de Agent Skills (14 ativas)

| Skill | Caminho | Descricao | Como Solicitar |
| :--- | :--- | :--- | :--- |
| **auditar-permissoes-fulltime** | `.github/skills/auditar-permissoes-fulltime/SKILL.md` | Garante controle de acesso RBAC consistente em middleware, rotas Express, matriz de usuarios e views EJS. | `Leia @.github/skills/auditar-permissoes-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **backup-seguro-fulltime** | `.github/skills/backup-seguro-fulltime/SKILL.md` | Cria snapshots temporários em .tmp-backups/ antes de qualquer alteração em lote, valida sintaxe e limpa após aprovação. | `Leia @.github/skills/backup-seguro-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **criar-modulo-crud** | `.github/skills/criar-modulo-crud/SKILL.md` | Guia passo a passo para implementar um novo módulo CRUD completo na arquitetura modular da FullTime (MySQL schema, helpers, rota Express, view EJS e testes). | `Leia @.github/skills/criar-modulo-crud/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **distribuir-usb-fulltime** | `.github/skills/distribuir-usb-fulltime/SKILL.md` | Sincroniza e audita via SHA-256 os projetos entre C:\Projetos e D:\dev usando sincronizar_pendrive.bat. | `Leia @.github/skills/distribuir-usb-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **escopo-pdv** | `.github/skills/escopo-pdv/SKILL.md` | Guardrail obrigatório de isolamento do módulo PDV entre fulltime-pdv, fulltime-node e fulltime-apps antes de editar ou implementar qualquer arquivo de Frente de Caixa. | `Leia @.github/skills/escopo-pdv/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **fulltime-core-oop** | `.github/skills/fulltime-core-oop/SKILL.md` | Diretrizes da arquitetura OOP centralizada no fulltime-core (FullTimeServer, FTDomBus, API GraphQL e ferramentas CLI). | `Leia @.github/skills/fulltime-core-oop/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **gerenciar-pendencias-fulltime** | `.github/skills/gerenciar-pendencias-fulltime/SKILL.md` | Le, atualiza e mantem sincronizado o arquivo central C:/Projetos/PENDENCIAS.txt ao iniciar ou concluir tarefas nos projetos FullTime. | `Leia @.github/skills/gerenciar-pendencias-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **manter-readme-fulltime** | `.github/skills/manter-readme-fulltime/SKILL.md` | Atualiza ReadMe/README.md e README.md da raiz mantendo URLs reais, diagramas Mermaid ER e links relativos sincronizados. | `Leia @.github/skills/manter-readme-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **padrao-cabecalho-ejs** | `.github/skills/padrao-cabecalho-ejs/SKILL.md` | Aplica o padrão obrigatório de cabeçalho, estrutura EJS defensiva, Bootstrap 5.3 e suporte a temas Light/Dark/Auto da FullTime Technology. | `Leia @.github/skills/padrao-cabecalho-ejs/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **padrao-documentacao-e-comentarios** | `.github/skills/padrao-documentacao-e-comentarios/SKILL.md` | Padroniza termos tecnicos bilingues (Portugues + Ingles) com explicacao estrutural nos Markdowns e secoes comentadas nos arquivos JS do ecossistema FullTime. | `Leia @.github/skills/padrao-documentacao-e-comentarios/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **release-multi-repo-fulltime** | `.github/skills/release-multi-repo-fulltime/SKILL.md` | Executa commit, atualizacao de mensagens_commit.txt e push sincronizado nos tres repositorios FullTime. | `Leia @.github/skills/release-multi-repo-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **sincronizar-git-fulltime** | `.github/skills/sincronizar-git-fulltime/SKILL.md` | Sincroniza módulos compartilhados entre fulltime-apps, fulltime-ERP e fulltime-node, atualiza mensagens_commit.txt em UTF-8 e envia alterações ao GitHub. | `Leia @.github/skills/sincronizar-git-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **sincronizar-nucleo-fulltime** | `.github/skills/sincronizar-nucleo-fulltime/SKILL.md` | Propaga alteracoes do nucleo compartilhado entre fulltime-node, fulltime-ERP e fulltime-apps sem sobrescrever menus ou rotas especificas. | `Leia @.github/skills/sincronizar-nucleo-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |
| **smart-search-fulltime** | `.github/skills/smart-search-fulltime/SKILL.md` | Implementa e mantém a busca inteligente autoparametrizável por módulo (Front-end ES6 + Back-end Node.js/MySQL orientado por metadados declarativos) nos projetos FullTime. | `Leia @.github/skills/smart-search-fulltime/SKILL.md e aplique seguindo o .clinerules, sem truncar.` |

---

## 4. Servidores MCP Configurados (4 ativos)

| Servidor MCP | Origem | Comando Portatil | Politica de Uso |
| :--- | :--- | :--- | :--- |
| **filesystem** | `.vscode/mcp.json` | `npx -y @modelcontextprotocol/server-filesystem ${workspaceFolder} ${workspaceFolder}/fulltime-core ${workspaceFolder}/fulltime-node ${workspaceFolder}/fulltime-ERP ${workspaceFolder}/fulltime-apps ${workspaceFolder}/fulltime-pdv` | Acionar sob demanda conforme heuristica de economia de tokens. |
| **fetch** | `.vscode/mcp.json` | `npx -y mcp-fetch-server` | Acionar sob demanda conforme heuristica de economia de tokens. |
| **memory** | `.vscode/mcp.json` | `npx -y @modelcontextprotocol/server-memory` | Acionar sob demanda conforme heuristica de economia de tokens. |
| **git** | `.vscode/mcp.json` | `npx -y @modelcontextprotocol/server-git` | Acionar sob demanda conforme heuristica de economia de tokens. |

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **13. Governança IA Unificada e Economia de Tokens | 14. Crítico Arquitetural: DRY vs. Resiliência**.

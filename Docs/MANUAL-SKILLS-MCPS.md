# Manual de Agent Skills e Servidores MCP (Hub `@fulltime/core`)

**Projeto:** Ecossistema FullTime Technology (`fulltime-core`, `fulltime-node`, `fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

> **Catálogo Sincronizado:** **15 Agent Skills ativas** em `.github/skills/` e **4 Servidores MCP** em `.vscode/mcp.json`.

---

## 1. Catálogo Oficial de Agent Skills

| Skill | Caminho | Descrição / Objetivo |
| :--- | :--- | :--- |
| **auditar-permissoes-fulltime** | `.github/skills/auditar-permissoes-fulltime/SKILL.md` | Garante controle de acesso RBAC consistente em middleware, rotas Express, matriz de usuarios e views EJS. |
| **backup-seguro-fulltime** | `.github/skills/backup-seguro-fulltime/SKILL.md` | Cria snapshots temporários em .tmp-backups/ antes de qualquer alteração em lote, valida sintaxe e limpa após aprovação. |
| **criar-modulo-crud** | `.github/skills/criar-modulo-crud/SKILL.md` | Guia passo a passo para implementar um novo módulo CRUD completo na arquitetura modular da FullTime (MySQL schema, helpers, rota Express, view EJS e testes). |
| **distribuir-usb-fulltime** | `.github/skills/distribuir-usb-fulltime/SKILL.md` | Sincroniza e audita via SHA-256 os projetos entre C:\Projetos e D:\dev usando sincronizar_pendrive.bat. |
| **escopo-pdv** | `.github/skills/escopo-pdv/SKILL.md` | Guardrail obrigatório de isolamento do módulo PDV entre fulltime-pdv, fulltime-node e fulltime-apps antes de editar ou implementar qualquer arquivo de Frente de Caixa. |
| **fulltime-core-oop** | `.github/skills/fulltime-core-oop/SKILL.md` | Diretrizes da arquitetura OOP centralizada no fulltime-core (FullTimeServer, FTDomBus, API GraphQL e ferramentas CLI). |
| **gerenciar-pendencias-fulltime** | `.github/skills/gerenciar-pendencias-fulltime/SKILL.md` | Le, atualiza e mantem sincronizado o arquivo central C:/Projetos/PENDENCIAS.txt ao iniciar ou concluir tarefas nos projetos FullTime. |
| **manter-readme-fulltime** | `.github/skills/manter-readme-fulltime/SKILL.md` | Atualiza ReadMe/README.md e README.md da raiz mantendo URLs reais, diagramas Mermaid ER e links relativos sincronizados. |
| **padrao-cabecalho-ejs** | `.github/skills/padrao-cabecalho-ejs/SKILL.md` | Aplica o padrão obrigatório de cabeçalho, estrutura EJS defensiva, Bootstrap 5.3 e suporte a temas Light/Dark/Auto da FullTime Technology. |
| **padrao-documentacao-e-comentarios** | `.github/skills/padrao-documentacao-e-comentarios/SKILL.md` | Padroniza termos tecnicos bilingues (Portugues + Ingles) com explicacao estrutural nos Markdowns e secoes comentadas nos arquivos JS do ecossistema FullTime. |
| **release-multi-repo-fulltime** | `.github/skills/release-multi-repo-fulltime/SKILL.md` | Executa commit, atualizacao de mensagens_commit.txt e push sincronizado nos tres repositorios FullTime. |
| **sincronizar-docs-fulltime** | `.github/skills/sincronizar-docs-fulltime/SKILL.md` | Audita e atualiza incrementalmente os manuais de fulltime-core/Docs/*.md e os README.md com base nas novidades e alteracoes reais do codigo, respeitando a topologia de cada produto. |
| **sincronizar-git-fulltime** | `.github/skills/sincronizar-git-fulltime/SKILL.md` | Sincroniza módulos compartilhados entre fulltime-apps, fulltime-ERP e fulltime-node, atualiza mensagens_commit.txt em UTF-8 e envia alterações ao GitHub. |
| **sincronizar-nucleo-fulltime** | `.github/skills/sincronizar-nucleo-fulltime/SKILL.md` | Propaga alteracoes do nucleo compartilhado entre fulltime-node, fulltime-ERP e fulltime-apps sem sobrescrever menus ou rotas especificas. |
| **smart-search-fulltime** | `.github/skills/smart-search-fulltime/SKILL.md` | Implementa e mantém a busca inteligente autoparametrizável por módulo (Front-end ES6 + Back-end Node.js/MySQL orientado por metadados declarativos) nos projetos FullTime. |

---

## 2. Servidores MCP Configurados (`.vscode/mcp.json`)

| Servidor MCP | Comando Portável |
| :--- | :--- |
| **filesystem** | `npx -y @modelcontextprotocol/server-filesystem ${workspaceFolder} ${workspaceFolder}/fulltime-core ${workspaceFolder}/fulltime-node ${workspaceFolder}/fulltime-ERP ${workspaceFolder}/fulltime-apps ${workspaceFolder}/fulltime-pdv` |
| **fetch** | `npx -y mcp-fetch-server` |
| **memory** | `npx -y @modelcontextprotocol/server-memory` |
| **git** | `npx -y @modelcontextprotocol/server-git` |

---

## 3. Como Atualizar Este Catálogo
Execute `node fulltime-core/scripts/atualizar-manual-ia.js` sempre que adicionar ou alterar skills e MCPs.

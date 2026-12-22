# 14 — Manual de Implementação e Desenvolvimento (Implementation & Dev Guide)

**Projeto:** Ecossistema FullTime Technology (`fulltime-core`, `fulltime-node`, `fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Implementação de Novos Satélites e Módulos (Hub-and-Spoke & OOP)
- **Hub (`fulltime-core`):** Fornece `FullTimeServer`, `permissoesMiddleware.js`, `shared.js`, `ui-schema-engine.js`, `db-indices.js`, `error-handler.js`, `FTDomBus` e partials base via `"@fulltime/core": "file:../fulltime-core"`.
- **Spokes (`fulltime-node`, `fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`):** Estendem `FullTimeServer` implementando `onInitDatabase(conn)` e `registerRoutes(app)`, sem dependências cruzadas entre satélites.
  - **`fulltime-node`:** Agrega **todos os recursos de ERP + Apps** em uma única suíte integrada.
  - **`fulltime-ERP` e `fulltime-apps`:** Operam como satélites dedicados apenas aos seus respectivos domínios.
  - **`fulltime-pdv`:** Frente de caixa enxuta para baixo consumo de RAM (terminais locais e Termux), mantendo regras isoladas (`escopo-pdv`).
- **Gerador CRUD:** Executar `criar_modulo.bat` (ou `node fulltime-core/scripts/novo-modulo.js <modulo> [satelite]`) para criar schema SQL e rota Express com RBAC e cabeçalhos padrão.

## 2. Motor Data-Driven UI (`uiSchemaEngine`) e Paginação Híbrida (`dbIndices`)
- **Schemas Orientados a Metadados (`private/js/*-schema.js`):** Definem colunas de listagem (`tab`), grupos de formulário (`cad`), totalizadores de relatório (`rel`) e campos pesquisáveis (`busca`), compilados em cache pelo `compilarUiSchema(schema)` (incluindo `USUARIOS_UI_SCHEMA`, `CLIENTES_UI_SCHEMA`, `FORNECEDORES_UI_SCHEMA`, `PRODUTOS_UI_SCHEMA`, `ORCAMENTOS_UI_SCHEMA` e `ORDENS_SERVICO_UI_SCHEMA`).
- **Paginação Híbrida e Índices MySQL:** Consultas de listagem utilizam `consultarPaginado` (`LIMIT ? OFFSET ?`) apoiadas por índices compostos garantidos de forma idempotente via `garantirIndices` (`db-indices.js`).

## 3. Fluxo Diário de Desenvolvimento (Development Workflow)
- **Modo Desenvolvimento (`dev`):** Executar `.\iniciar_ambiente.bat dev` (ou `./iniciar_ambiente.sh dev`), que utiliza `npx --no-install nodemon server.js` para recarregamento automático sem consultas externas ao registro NPM.
- **Guardrails Pré-Commit:** Rodar `auditar_sistema.bat` (`npm run audit:arch`) antes do commit; o hook `.git/hooks/pre-commit` bloqueia `var`, SQL concatenado, listeners DOM soltos, acoplamento entre satélites e `CRLF` em `.sh`.
- **Sincronização Portátil e Documentação:** Rodar `sincronizar_pendrive.bat` para espelhar `C:\Projetos <-> D:\dev` via **SHA-256** e aplicar a skill `sincronizar-docs-fulltime` sempre que houver novas funcionalidades.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **02. Herança Modular | 04. Manipulação Padronizada de Erros | 08. Temas Dinâmicos | 10. Busca Inteligente**.
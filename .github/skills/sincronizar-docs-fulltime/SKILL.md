---
name: sincronizar-docs-fulltime
description: Audita e atualiza incrementalmente os manuais de fulltime-core/Docs/*.md e os README.md com base nas novidades e alteracoes reais do codigo, respeitando a topologia de cada produto.
---
# Sincronizacao Incremental da Documentacao Ecossistema FullTime

## 1. Regra de Topologia por Produto (Anti-Redundancia)
Antes de redigir ou atualizar qualquer secao, respeite estritamente o papel de cada repositorio:
- **`fulltime-core` (Hub Obrigatorio):** Documenta arquitetura OOP (`FullTimeServer`), `FTDomBus`, RBAC, `uiSchemaEngine`, schemas (`*-schema.js`), `db-indices.js`, `error-handler.js`, scripts globais e todos os manuais em `Docs/*.md`.
- **`fulltime-node` (Suite Completa):** Agrega **todos os recursos de ERP + Apps** em um unico servidor. Documente ambos os dominios e o `erDiagram` completo.
- **`fulltime-ERP` (Satelite ERP):** Contem apenas gestao empresarial (Clientes, Fornecedores, Produtos, Orcamentos, OS, Financeiro, Retaguarda). Nunca mencione Apps neste repositorio.
- **`fulltime-apps` (Satelite Apps):** Contem apenas utilitarios e midia (Apresentador, Conversor WebM/MP4, JsonReader5, Remover Fundo, Video-Chat, Editor MD, Constantino News). Nunca mencione modulos ERP neste repositorio.
- **`fulltime-pdv` (Satelite Enxuto):** Frente de caixa leve (~14 arquivos, baixo consumo de RAM para Android/Termux e terminais locais). Avalie e documente suas particularidades de operacao rapida, cache e isolamento (`escopo-pdv`) sem misturar telas pesadas do ERP.

## 2. Protocolo de Atualizacao Incremental (Adicionar e Alterar)
1. **Coletar Mudancas Reais:** Inspecione `git log -n 10 --stat` ou `git diff` nos repositorios alterados para listar novos arquivos, rotas, schemas, indices, scripts ou skills.
2. **Mapear Codigo -> Documento Alvo (`fulltime-core/Docs/`):**
   - `index.js` / `src/FullTimeServer.js` -> `01-ARQUITETURA-CORE-OOP.md` e `README.md`
   - `public/js/ft-dom-events.js` -> `02-BARRAMENTO-DOM-FRONTEND.md`
   - `middlewares/permissoesMiddleware.js` / `private/js/usuarios-schema.js` / `routes/usuarios.js` -> `03-SEGURANCA-E-PERMISSOES.md`
   - `iniciar_ambiente.*` / `parar_ambiente.*` / `sincronizar_pendrive.*` -> `04-ORQUESTRACAO-E-PARAMETRIZACAO.md`, `08-AMBIENTE-PORTAVEL-MULTIPLATAFORMA.md` e `12-CATALOGO-SCRIPTS-AUTOMATOS.md`
   - `private/js/*-schema.js` / `ui-schema-engine.js` / `db-indices.js` / `error-handler.js` -> `14-MANUAL-IMPLEMENTACAO-E-DESENVOLVIMENTO.md` e `15-DESEMPENHO-E-OTIMIZACAO.md`
   - `.clinerules` / `.github/skills/*` / `.vscode/mcp.json` -> `09-AMBIENTE-IDE-VSCODE-E-IA.md`, `11-PROMPTS-E-REGRAS-PROJETO.md` e `MANUAL-SKILLS-MCPS.md`
3. **Edicao Cirurgica:**
   - **Adicione** recursos que nao constam nos documentos.
   - **Altere** trechos, contagens, assinaturas ou diagramas Mermaid que ficaram desatualizados.
   - **Preserve** o cabecalho padrao (`Felipe Rodrigues - FullTime Technology (2026)`), links relativos e secoes validas existentes.
4. **Atualizacao de Catalogo IA & READMEs:**
   - Execute `node scripts/atualizar-manual-ia.js` no Hub sempre que criar/alterar skills ou MCPs.
   - Para `README.md` dos satelites, siga tambem `@.github/skills/manter-readme-fulltime/SKILL.md`.
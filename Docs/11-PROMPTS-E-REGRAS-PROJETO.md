<!-- ARQUIVO: fulltime-core/Docs/11-PROMPTS-E-REGRAS-PROJETO.md | Autor: Felipe Rodrigues - FullTime Technology (2026) -->
# 11 - Prompts, .clinerules e Guardrails do Projeto

## 1. Regras Obrigatórias para Assistentes de IA (`.clinerules`)
- **Arquitetura Hub-and-Spoke:** Importar o núcleo via `fulltime-core` (`file:../fulltime-core`). Nunca criar dependências cruzadas entre `fulltime-ERP`, `fulltime-apps` e `fulltime-node`.
- **Frontend & Eventos:** Utilizar HTML5, CSS3, Bootstrap 5.3 (preservando links existentes e suporte Light/Dark/Auto) e delegar eventos via `FTDomBus` (`ft-dom-events.js`), evitando `onclick` inline e `document.addEventListener` soltos.
- **Backend & SQL:** Usar ES6+ (`const`/`let`), CommonJS e queries parametrizadas (`?`) no `mysql2/promise`.
- **Cabeçalho Padrão:** Todo arquivo criado deve conter o comentário de identificação, tecnologias, tema e autoria (`Felipe Rodrigues - FullTime Technology`).

## 2. Fluxo de Validação Antes do Commit
1. Rodar `auditar_sistema.bat` (ou `node fulltime-core/scripts/audit-arch.js --estrito`) -> exige **0 apontamentos**.
2. O hook portátil `.git/hooks/pre-commit` executa a auditoria automaticamente a cada `git commit`.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **13. Governança IA Unificada | 14. Crítico Arquitetural: DRY vs. Resiliência**.

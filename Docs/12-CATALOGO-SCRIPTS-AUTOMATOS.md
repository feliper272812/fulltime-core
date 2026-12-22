# 12 - Catálogo de Scripts Autômatos e Orquestração (Automation Scripts)
**Autor:** Felipe Rodrigues - FullTime Technology (2026)

## 1. Orquestração de Ambiente (Environment Orchestration)
- **O que é e o que significa:** Conjunto de automações que detectam o sistema operacional, isolam binários portáteis e controlam o ciclo de vida dos processos sem privilégios administrativos.
- **Como implementamos no FullTime:** Scripts na raiz (C:\Projetos, D:\dev ou ~/projetos) coordenam o **Hub** (fulltime-core) e os **Spokes** (fulltime-ERP, fulltime-apps, fulltime-pdv, fulltime-node).

| Script | Plataforma | Função e Parâmetros Principais |
| :--- | :--- | :--- |
| detectar_ambiente.bat/.ps1/.sh | Win / Linux / Termux | Detecta unidade/montagem dinâmica e injeta PATH na sessão. |
| validar_ambiente.ps1/.sh | Win / Linux / Termux | Valida Node.js, MySQL/MariaDB, Nginx e gera versoes-ambiente.json. |
| iniciar_ambiente.bat/.sh | Win / Linux / Termux | Menu interativo (erp, apps, 
ode, pdv), modo dev ( npx --no-install nodemon) e instâncias (1..N). |
| parar_ambiente.bat/.sh | Win / Linux / Termux | Encerra processos Node.js,  nodemon, Nginx e janelas auxiliares. |
| sincronizar_pendrive.bat/.ps1 | Windows | Espelhamento seletivo via **SHA-256** (C:\Projetos <-> D:\dev) ignorando 
ode_modules/.git (-CheckOnly, -Reverso, -SemEnv, -Projeto). |
| auditar_sistema.bat (audit-arch.js) | Multiplataforma | Auditoria estática (--estrito, --docs, --detalhes) exigindo 0 apontamentos. |
| criar_modulo.bat (novo-modulo.js) | Multiplataforma | Gera schema MySQL e rota Express com RBAC e seções comentadas. |
| testar_smoke.bat (test-smoke.js) | Multiplataforma | Teste de fumaça pós-start (/, /llms.txt, /503.html, /usuarios, /api/graphql). |

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **03. Guardrails Automatizados | 19. Sincronização Íntegra SHA-256**.

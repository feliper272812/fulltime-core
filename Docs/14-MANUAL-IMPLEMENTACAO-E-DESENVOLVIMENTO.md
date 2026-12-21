# 14 - Manual de Implementação e Desenvolvimento (Implementation & Dev Guide)
**Autor:** Felipe Rodrigues - FullTime Technology (2026)

## 1. Implementação de Novos Satélites e Módulos (Hub-and-Spoke & OOP)
- **Hub (ulltime-core):** Fornece FullTimeServer, permissoesMiddleware.js, shared.js, FTDomBus e partials base via ile:../fulltime-core.
- **Spokes (ulltime-ERP, ulltime-apps, ulltime-pdv, ulltime-node):** Estendem FullTimeServer implementando onInitDatabase(conn) e egisterRoutes(app), sem dependências cruzadas.
- **Gerador CRUD:** Executar criar_modulo.bat (ou 
ode fulltime-core/scripts/novo-modulo.js <modulo> [satelite]) para criar schema SQL e rota Express com RBAC e seções comentadas.

## 2. Fluxo Diário de Desenvolvimento (Development Workflow)
- **Modo Desenvolvimento (dev):** Executar .\iniciar_ambiente.bat dev (ou ./iniciar_ambiente.sh dev), que utiliza 
px --no-install nodemon server.js para recarregamento automático.
- **Guardrails Pré-Commit:** Rodar uditar_sistema.bat (udit-arch.js --estrito) antes do commit; o hook .git/hooks/pre-commit bloqueia ar, SQL concatenado, acoplamento entre satélites e CRLF em .sh.
- **Sincronização Portátil:** Rodar sincronizar_pendrive.bat para espelhar C:\Projetos <-> D:\dev via SHA-256.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **02. Herança Modular | 04. Manipulação Padronizada de Erros | 08. Temas Dinâmicos | 10. Busca Inteligente**.

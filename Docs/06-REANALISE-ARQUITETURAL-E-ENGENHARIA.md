# 06 - Reanálise Arquitetural, Modelo OSI (OSI Model) e Engenharia de Software
**Autor:** Felipe Rodrigues - FullTime Technology (2026)

## 1. Arquitetura Núcleo e Satélites (Hub-and-Spoke)
- **O que é e o que significa:** Topologia modular onde um núcleo central (Hub) concentra infraestrutura e segurança, enquanto módulos periféricos (Spokes) operam isolados.
- **Como implementamos no FullTime:** O diretório fulltime-core é o **Hub** (file:../fulltime-core) e fulltime-ERP, fulltime-apps, fulltime-pdv e fulltime-node são os **Spokes**.

## 2. Arquitetura em Três Camadas (3-Tier Architecture) e Modelo OSI (OSI Model)
- **Camada de Apresentação (Camada 7 OSI / HTTP):** HTML5, EJS em cascata, Bootstrap 5.3 (Light/Dark/Auto) e Barramento de Eventos no DOM (FTDomBus).
- **Camada de Aplicação (OOP & Middleware):** FullTimeServer (Orientação a Objetos), RBAC granular (permissoesMiddleware.js) e APIs REST + GraphQL.
- **Camada de Dados (Persistência):** MySQL 8 / MariaDB (mysql2/promise parametrizado) e sessões persistentes (express-mysql-session).

## 3. Guardrails Automatizados (Static Code Guardrails)
- Auditoria estática via scripts/audit-arch.js e hook portátil .git/hooks/pre-commit exigindo 0 apontamentos.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **01. Arquitetura Hub-and-Spoke | 03. Guardrails Automatizados | 05. Matriz 3x3 | 14. Crítico DRY vs. Resiliência**.

<!-- =========================================================
  ARQUIVO: fulltime-core/Docs/06-REANALISE-ARQUITETURAL-E-ENGENHARIA.md
  DESCRICAO: Reanalise Arquitetural, Modelo OSI e Engenharia de Software
  TECNOLOGIAS: Markdown, Mermaid, Node.js, Express 5, EJS, MySQL, Bootstrap 5.3
  TEMAS: Light, Dark, Auto
  AUTOR: Felipe Rodrigues - FullTime Technology (2026)
========================================================= -->

# 06 - Reanalise Arquitetural, Modelo OSI (OSI Model) e Engenharia de Software

**Projeto:** Ecossistema FullTime Technology (`fulltime-core`, `fulltime-node`, `fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`)  
**Autor:** Felipe Rodrigues - FullTime Technology (2026)

---

## 1. Arquitetura Nucleo e Satelites (Hub-and-Spoke)

```mermaid
flowchart LR
    Hub["fulltime-core (@fulltime/core)<br/>Hub: FullTimeServer, FTDomBus, RBAC, Schemas"]
    Node["fulltime-node<br/>Suite Completa (ERP + Apps)"]
    ERP["fulltime-ERP<br/>Satelite Gestao Comercial"]
    Apps["fulltime-apps<br/>Satelite Utilitarios & Midia"]
    PDV["fulltime-pdv<br/>Satelite Enxuto (Frente de Caixa)"]

    Hub -->|file:../fulltime-core| Node
    Hub -->|file:../fulltime-core| ERP
    Hub -->|file:../fulltime-core| Apps
    Hub -->|file:../fulltime-core| PDV

    style Hub fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Node fill:#339933,stroke:#1b5e20,color:#fff
    style ERP fill:#0d6efd,stroke:#0a58ca,color:#fff
    style Apps fill:#00758F,stroke:#003b49,color:#fff
    style PDV fill:#b45309,stroke:#78350f,color:#fff
```

- **Visao Geral do Fluxo:** O nucleo central concentra toda a infraestrutura, seguranca, partials e motor de schemas, distribuindo essas capacidades via dependencia local para cada satelite especializado sem permitir acoplamento lateral entre eles.
- **O que e e o que significa:** Topologia modular onde um nucleo central (Hub) concentra infraestrutura e seguranca, enquanto modulos perifericos (Spokes) operam isolados.
- **Como implementamos no FullTime:** O diretorio `fulltime-core` e o **Hub** (`file:../fulltime-core`), enquanto `fulltime-node` (suite completa ERP + Apps), `fulltime-ERP` (gestao empresarial), `fulltime-apps` (utilitarios e midia) e `fulltime-pdv` (frente de caixa enxuta) operam como **Spokes** independentes.

---

## 2. Arquitetura em Tres Camadas (3-Tier Architecture) e Modelo OSI (OSI Model)

```mermaid
flowchart LR
    subgraph OSI7["Camada 7 OSI (Aplicacao / HTTP)"]
        direction LR
        C1["Camada 1: Apresentacao<br/>HTML5 + EJS Cascata + Bootstrap 5.3 + FTDomBus"]
        C2["Camada 2: Aplicacao (Backend)<br/>FullTimeServer OOP + RBAC + REST / GraphQL / AX"]
    end

    subgraph OSI4["Camadas 4 a 1 OSI (Transporte / Rede / Persistencia)"]
        C3["Camada 3: Dados<br/>MySQL 8 / MariaDB + mysql2/promise + Sessoes TCP:3306"]
    end

    C1 <-->|HTTP / JSON / SSE| C2
    C2 <-->|Pool SQL Parametrizado| C3

    style OSI7 fill:transparent,stroke:#4b5563,stroke-dasharray:4 4
    style OSI4 fill:transparent,stroke:#4b5563,stroke-dasharray:4 4
    style C1 fill:#0d6efd,stroke:#0a58ca,color:#fff
    style C2 fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style C3 fill:#00758F,stroke:#003b49,color:#fff
```

- **Visao Geral do Fluxo:** Separa claramente a **Camada 7 OSI (HTTP)** - onde convivem a Apresentacao (navegador/EJS/FTDomBus) e a Aplicacao (Node.js/FullTimeServer/RBAC) - das **Camadas 4 a 1 OSI (TCP/IP)**, onde o pool `mysql2/promise` conversa via socket TCP (`3306`) com a Camada de Dados (`MySQL`/`MariaDB`).
- **Camada de Apresentacao (Camada 7 OSI / HTTP):** HTML5, EJS em cascata, Bootstrap 5.3 (Light/Dark/Auto) e Barramento de Eventos no DOM (`FTDomBus`).
- **Camada de Aplicacao (OOP & Middleware):** `FullTimeServer` (Orientacao a Objetos), RBAC granular (`permissoesMiddleware.js`) e APIs REST + GraphQL + AX.
- **Camada de Dados (Persistencia):** MySQL 8 / MariaDB (`mysql2/promise` parametrizado) e sessoes persistentes (`express-mysql-session`).
---

## 3. Guardrails Automatizados (Static Code Guardrails)

```mermaid
flowchart LR
    Dev["Codigo Alterado<br/>(git commit)"] --> Hook[".githooks/pre-commit<br/>(Portatil Win / Linux / Termux)"]
    Hook --> Audit["scripts/audit-arch.js<br/>(LF, ES6+, FTDomBus, SQL ?, DRY)"]
    Audit -->|0 Apontamentos| Ok["Commit Autorizado<br/>+ Sync SHA-256 (D:\\dev)"]
    Audit -->|Falha / Desvio| Block["Commit Bloqueado<br/>(Exibe Relatorio de Correcao)"]

    style Dev fill:#1f2937,stroke:#4b5563,color:#fff
    style Hook fill:#6f42c1,stroke:#3d1f7a,color:#fff
    style Audit fill:#0d6efd,stroke:#0a58ca,color:#fff
    style Ok fill:#339933,stroke:#1b5e20,color:#fff,stroke-width:2px
    style Block fill:#991b1b,stroke:#7f1d1d,color:#fff
```

- **Visao Geral do Fluxo:** A cada `git commit`, o hook portatil `.githooks/pre-commit` aciona automaticamente o auditor `scripts/audit-arch.js`. Se houver **0 apontamentos**, o commit e liberado e fica pronto para o espelhamento SHA-256 com `D:\dev`; se houver qualquer desvio (`CRLF` em `.sh`, `var`, listener solto, SQL sem placeholder `?` ou acoplamento entre satelites), o commit e bloqueado imediatamente com o relatorio de correcao.
- **Como implementamos no FullTime:** Auditoria estatica via `scripts/audit-arch.js` (`npm run audit:arch`) e hook portatil `.githooks/pre-commit` exigindo **0 apontamentos**.

---

## Conceitos Relacionados no Glossario
- Consulte as definicoes conceituais (**O que e e o que significa**) em [16 - Glossario de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **01. Arquitetura Hub-and-Spoke | 03. Guardrails Automatizados | 05. Matriz 3x3 | 14. Critico DRY vs. Resiliencia**.
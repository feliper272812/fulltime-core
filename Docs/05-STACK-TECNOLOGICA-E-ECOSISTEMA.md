# 05 — Stack Tecnológica e Ecossistema Multiplataforma

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Mapa Completo das Tecnologias (Mindmap)

```mermaid
mindmap
  root((FullTime Technology))
    Frontend
      HTML5 & CSS3
      Bootstrap 5.3 (30+ Temas)
      JavaScript ES6
      FTDomBus (Eventos DOM)
      WebRTC & Markdown-it
    Borda e Proxy
      NGINX Reverse Proxy
      Load Balancer (ip_hash)
      Contingência (503.html)
    Backend OOP
      Node.js (Event Loop)
      Express 5 & EJS
      FullTimeServer (Base)
      Pino Logger (pino-roll)
    Dados e Sessão
      MySQL 8.0+ / MariaDB
      mysql2/promise (Pool)
      express-mysql-session
    Automação e IA
      PowerShell & Batch (.bat)
      Bash (.sh Linux/Termux)
      Git & GitHub
      Agent Experience (AX)
```

---

## 2. Fluxo de Requisição, Sessão e RBAC Granular

```mermaid
sequenceDiagram
    autonumber
    actor User as Navegador
    participant Nginx as NGINX (:8080)
    participant Node as Node OOP (:3001..N)
    participant DB as MySQL (fulltime_db)

    User->>Nginx: HTTP Request (Cookie sid)
    Nginx->>Node: proxy_pass (ip_hash)
    Node->>DB: Valida sessão (express_sessions)
    DB-->>Node: Dados do usuário + perfil
    Node->>DB: Carrega empresa, temas e usuario_permissoes
    DB-->>Node: Contexto (res.locals + temPermissao)
    Node-->>Nginx: HTML renderizado (EJS) ou JSON
    Nginx-->>User: Resposta final
```

---

## 3. Execução Multiplataforma Portável (Sem Admin)

```mermaid
flowchart LR
    Core["fulltime-core<br/>(Núcleo OOP & Docs)"]
    Win["Windows Portável<br/>(C:\Projetos ou D:\dev)"]
    Lin["Linux Debian / MATE<br/>(Desktop & XDG)"]
    And["Android Termux<br/>(Moto g06 + Widget)"]

    Core --> Win
    Core --> Lin
    Core --> And

    style Core fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Win fill:#00758F,stroke:#003b49,color:#fff
    style Lin fill:#339933,stroke:#1b5e20,color:#fff
    style And fill:#339933,stroke:#1b5e20,color:#fff
```
## 4. Matriz Arquitetural do Ecossistema (Grid 3x3 Horizontal)

```mermaid
flowchart LR
    subgraph R1["1. Apresentação e Borda"]
        direction TB
        C1["1. Interface & UI<br/>HTML5 + Bootstrap 5.3"] --> C2["2. Barramento DOM<br/>FTDomBus"] --> C3["3. Borda & Proxy<br/>NGINX (:8080)"]
    end
    subgraph R2["2. Núcleo e Aplicação"]
        direction TB
        C4["4. Núcleo OOP<br/>FullTimeServer"] --> C5["5. Cluster Node.js<br/>Express 5 + EJS"] --> C6["6. Segurança & RBAC<br/>scrypt + Perfis"]
    end
    subgraph R3["3. Dados, IA e Multiplataforma"]
        direction TB
        C7["7. Banco & Sessões<br/>MySQL 8 / MariaDB"] --> C8["8. Agent Experience<br/>llms.txt + Skills"] --> C9["9. Multiplataforma<br/>Win / Linux / Termux"]
    end
    R1 --> R2 --> R3
    linkStyle default stroke:#8b949e,stroke-width:2px
    style R1 fill:transparent,stroke:#4b5563,stroke-dasharray:4 4
    style R2 fill:transparent,stroke:#4b5563,stroke-dasharray:4 4
    style R3 fill:transparent,stroke:#4b5563,stroke-dasharray:4 4
    style C1 fill:#0d6efd,stroke:#0a58ca,color:#fff
    style C2 fill:#6f42c1,stroke:#3d1f7a,color:#fff
    style C3 fill:#147a4d,stroke:#0f5c3a,color:#fff
    style C4 fill:#6f42c1,stroke:#3d1f7a,color:#fff
    style C5 fill:#339933,stroke:#1b5e20,color:#fff
    style C6 fill:#991b1b,stroke:#7f1d1d,color:#fff
    style C7 fill:#00758F,stroke:#003b49,color:#fff
    style C8 fill:#b45309,stroke:#78350f,color:#fff
    style C9 fill:#1f2937,stroke:#4b5563,color:#fff
```

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **08. Temas Dinâmicos via Variáveis CSS | 12. Experiência para Agentes IA (AX)**.

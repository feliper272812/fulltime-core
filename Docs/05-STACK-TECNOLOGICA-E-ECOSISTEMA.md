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

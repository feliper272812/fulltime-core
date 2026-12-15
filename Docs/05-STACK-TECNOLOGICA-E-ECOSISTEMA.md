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

---

## 4. Matriz Arquitetural do Ecossistema (Grid 3x3)

```mermaid
%%{init: {'themeVariables': {'fontSize': '11px'}, 'flowchart': {'nodeSpacing': 10, 'rankSpacing': 14, 'padding': 8}}}%%
flowchart TB
    subgraph R1[" "]
        direction LR
        C1["<b>1. Interface & UI</b><br/>HTML5 + Bootstrap 5.3<br/>30 Temas Dinâmicos"]
        C2["<b>2. Barramento DOM</b><br/>FTDomBus (window.FTDom)<br/>Mask / Confirm / Copy"]
        C3["<b>3. Borda & Proxy</b><br/>NGINX (:8080)<br/>ip_hash + 503.html"]
    end

    subgraph R2[" "]
        direction LR
        C4["<b>4. Núcleo OOP</b><br/>FullTimeServer (Base)<br/>Hooks + createRequire"]
        C5["<b>5. Cluster Node.js</b><br/>Express 5 + EJS<br/>Instâncias 3001..N"]
        C6["<b>6. Segurança & RBAC</b><br/>scrypt + HttpOnly<br/>Perfis + Retaguarda"]
    end

    subgraph R3[" "]
        direction LR
        C7["<b>7. Banco & Sessões</b><br/>MySQL 8 / MariaDB<br/>Pool + express_sessions"]
        C8["<b>8. Agent Experience</b><br/>public/llms.txt<br/>API /api/ax + Skills"]
        C9["<b>9. Multiplataforma</b><br/>Windows Portável<br/>Linux MATE + Termux"]
    end

    R1 ~~~ R2 ~~~ R3

    linkStyle default stroke:transparent,stroke-width:0px
    style R1 fill:transparent,stroke:transparent
    style R2 fill:transparent,stroke:transparent
    style R3 fill:transparent,stroke:transparent

    style C1 fill:#0d6efd,stroke:#0a58ca,color:#fff,stroke-width:2px
    style C2 fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style C3 fill:#147a4d,stroke:#0f5c3a,color:#fff,stroke-width:2px

    style C4 fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style C5 fill:#339933,stroke:#1b5e20,color:#fff,stroke-width:2px
    style C6 fill:#991b1b,stroke:#7f1d1d,color:#fff,stroke-width:2px

    style C7 fill:#00758F,stroke:#003b49,color:#fff,stroke-width:2px
    style C8 fill:#b45309,stroke:#78350f,color:#fff,stroke-width:2px
    style C9 fill:#1f2937,stroke:#4b5563,color:#fff,stroke-width:2px
```
# 06 — Reanálise Arquitetural, Modelo OSI e Engenharia de Software

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Arquitetura em Três Camadas (3-Tier Architecture)

O ecossistema **FullTime Technology** separa responsabilidades de forma estrita entre três camadas desacopladas:

| Camada | Tecnologias e Diretórios | Responsabilidade Principal |
| :--- | :--- | :--- |
| **1. Apresentação (Presentation)** | `views/` (EJS), `public/css/`, `public/js/ft-dom-events.js`, Bootstrap 5.3 (30 temas) | Renderização híbrida SSR + interatividade no cliente via delegação global (`FTDomBus`) e tokens visuais semânticos. |
| **2. Negócio (Application / Domain)** | `fulltime-core/src/FullTimeServer.js`, `middlewares/`, `routes/` | Regras de negócio, validação de documentos, controle de acesso RBAC (`permissoesMiddleware`), orquestração de ciclo de vida e endpoints REST/AX. |
| **3. Dados (Persistence / Storage)** | `private/js/*-schema.js`, `mysql2/promise`, `express-mysql-session` | Pool assíncrono de conexões, migração automática de tabelas (`utf8mb4_unicode_ci`), persistência de sessões distribuídas e auditoria. |

---

## 2. Mapeamento no Modelo OSI (7 Camadas)

```mermaid
flowchart TB
    L7["<b>Camada 7 — Aplicação:</b> HTTP/1.1, WebSockets, WebRTC, REST/JSON, AX (llms.txt)"]
    L6["<b>Camada 6 — Apresentação:</b> UTF-8, JSON, EJS SSR, scrypt (Hash), Sanitização Pino"]
    L5["<b>Camada 5 — Sessão:</b> express-session + MySQLStore (express_sessions) + Sticky IP (ip_hash)"]
    L4["<b>Camada 4 — Transporte:</b> TCP Portas 8080 (NGINX), 3001..3064 (Node), 3306 (MySQL)"]
    L3["<b>Camada 3 — Rede:</b> Loopback (127.0.0.1) + LAN IPv4 (Termux / Hosts Remotos)"]
    L2["<b>Camada 2 — Enlace:</b> Ethernet / Wi-Fi Local (Frames IEEE 802.3 / 802.11)"]
    L1["<b>Camada 1 — Física:</b> Storage Portável (USB/SSD), Host Windows, Linux MATE, Android"]

    L7 --> L6 --> L5 --> L4 --> L3 --> L2 --> L1

    style L7 fill:#0d6efd,stroke:#0a58ca,color:#fff
    style L6 fill:#6f42c1,stroke:#3d1f7a,color:#fff
    style L5 fill:#147a4d,stroke:#0f5c3a,color:#fff
    style L4 fill:#339933,stroke:#1b5e20,color:#fff
    style L3 fill:#00758F,stroke:#003b49,color:#fff
    style L2 fill:#b45309,stroke:#78350f,color:#fff
    style L1 fill:#1f2937,stroke:#4b5563,color:#fff
```

---

## 3. Padrões de Engenharia de Software Aplicados

1. **Template Method (`FullTimeServer`):** A classe base define o esqueleto invariante do servidor (`start()`), delegando pontos de extensão controlados às subclasses via `onInitDatabase(conn)` e `registerRoutes(app)`.
2. **Facade & Reverse Proxy (`NGINX` + Orquestradores):** O NGINX unifica múltiplas instâncias Node (`3001..N`) sob uma única porta (`8080`), ocultando falhas individuais com failover automático e fallback `503.html`.
3. **Observer / Event Bus (`FTDomBus`):** Centraliza a captura de eventos DOM no navegador em um único listener global por tipo de evento, permitindo acoplar plugins (`MaskPlugin`, `ConfirmPlugin`, `CopyPlugin`) sem duplicação de código.
4. **Object Pool (`mysql2/promise`):** Reutiliza conexões TCP persistentes com o MySQL/MariaDB, evitando sobrecarga de handshake a cada requisição HTTP.
5. **Role-Based & Attribute-Based Access Control (RBAC Granular):** Combina perfis hierárquicos (`admin`, `gerente`, `operador`, `custom`) com permissões granulares por departamento e ação (`visualizar`, `criar`, `editar`, `excluir`, `exportar`).

---

## 4. Diretrizes de Código ES6+ e Estrutura de Pastas

* **Imutabilidade por Padrão:** Uso estrito de `const` (e `let` apenas quando houver reatribuição explícita), eliminando `var`.
* **Programação Assíncrona Não Bloqueante:** Uso uniforme de `async/await` com tratamento estruturado de erros e logging Pino sem vazamento de credenciais.
* **Isolamento de Domínio:** Cada módulo mantém seus próprios arquivos de rota (`routes/`), schema (`private/js/*-schema.js`) e templates (`views/`), compartilhando infraestrutura comum exclusivamente via `fulltime-core`.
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
%%{init: {'flowchart': {'wrappingWidth': 1200, 'rankSpacing': 16}}}%%
flowchart TD
    L7["7. APPLICATION — HTTP/1.1, WebSockets, WebRTC, GraphQL, REST/JSON & AX (llms.txt)"]
    L6["6. PRESENTATION — UTF-8, JSON, EJS Templates, Hash scrypt & Sanitização Pino"]
    L5["5. SESSION — express-session, MySQLStore (express_sessions) & Sticky IP"]
    L4["4. TRANSPORT — TCP (Nginx :8080, Node :3001-3004, MySQL :3306) & UDP (WebRTC)"]
    L3["3. NETWORK — IPv4/IPv6, Loopback 127.0.0.1 & Roteamento LAN/WAN"]
    L2["2. DATA LINK — Ethernet (IEEE 802.3), Wi-Fi (IEEE 802.11) & Frames MAC"]
    L1["1. PHYSICAL — Servidor PC (Windows/Debian), Moto g06 (Termux) & Mídia Física"]

    L7 <--> L6 <--> L5 <--> L4 <--> L3 <--> L2 <--> L1

    style L7 fill:#121212,color:#ffffff,stroke:#666666,stroke-width:2px
    style L6 fill:#333333,color:#ffffff,stroke:#888888,stroke-width:2px
    style L5 fill:#004d40,color:#ffffff,stroke:#00bfa5,stroke-width:2px
    style L4 fill:#663c00,color:#ffffff,stroke:#ff9800,stroke-width:2px
    style L3 fill:#013a63,color:#ffffff,stroke:#2196f3,stroke-width:2px
    style L2 fill:#5c0029,color:#ffffff,stroke:#e91e63,stroke-width:2px
    style L1 fill:#1b4332,color:#ffffff,stroke:#4caf50,stroke-width:2px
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
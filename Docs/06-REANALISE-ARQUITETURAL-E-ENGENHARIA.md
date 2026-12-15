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
flowchart TD
    L7["<b>7. Application (Aplicação)</b><br/>HTTP/1.1, WebSockets, WebRTC, REST/JSON, GraphQL (/api/graphql) e AX (/llms.txt)"]
    L6["<b>6. Presentation (Apresentação)</b><br/>UTF-8, JSON, EJS SSR, Hash scrypt, Sanitização de Logs (Pino) e Compressão"]
    L5["<b>5. Session (Sessão)</b><br/>express-session + MySQLStore (express_sessions) + Sticky IP (ip_hash)"]
    L4["<b>4. Transport (Transporte)</b><br/>TCP (Portas 80/443 Nginx e 3001–3004 Node.js) + UDP (WebRTC Media/Data)"]
    L3["<b>3. Network (Rede)</b><br/>IPv4 / IPv6, Loopback (127.0.0.1), Roteamento LAN/WAN e Proxy Reverso"]
    L2["<b>2. Data Link (Enlace)</b><br/>Ethernet (IEEE 802.3), Wi-Fi (IEEE 802.11) e Frames MAC Locais"]
    L1["<b>1. Physical (Física)</b><br/>Servidor Windows/Linux (Debian), Smartphone Moto g06 (Termux), Cabos e Rádio Wi-Fi"]

    L7 --- L6 --- L5 --- L4 --- L3 --- L2 --- L1

    style L7 fill:#000000,color:#ffffff,stroke:#333333,stroke-width:2px
    style L6 fill:#cccccc,color:#111111,stroke:#999999,stroke-width:2px
    style L5 fill:#55efc4,color:#111111,stroke:#00b894,stroke-width:2px
    style L4 fill:#f39c12,color:#111111,stroke:#d68910,stroke-width:2px
    style L3 fill:#0984e3,color:#ffffff,stroke:#0769b5,stroke-width:2px
    style L2 fill:#fd79a8,color:#ffffff,stroke:#e84393,stroke-width:2px
    style L1 fill:#55e635,color:#111111,stroke:#44bd32,stroke-width:2px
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
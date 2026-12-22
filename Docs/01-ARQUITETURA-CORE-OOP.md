# 01 — Arquitetura Core OOP e Modelo Cliente-Servidor Moderno

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Visão Geral da Topologia Cliente-Servidor Moderna

Diferente do modelo cliente-servidor monolítico tradicional (onde cada conexão ficava presa a uma única instância com estado em memória local), o ecossistema **FullTime Technology** adota uma arquitetura **Cliente-Servidor Híbrida Stateless com Balanceamento de Carga**:

```mermaid
flowchart LR
    Cliente[Navegador / Cliente<br/>HTML5 + Bootstrap 5.3 + FTDomBus] -->|HTTP / SSE / WebRTC| Nginx[Nginx Reverse Proxy<br/>Porta 8080 / Load Balancer]
    Nginx --> N1[Instância Node 3001<br/>FullTimeServer]
    Nginx --> N2[Instância Node 3002<br/>FullTimeServer]
    Nginx --> N3[Instância Node 3003<br/>FullTimeServer]
    Nginx --> N4[Instância Node 3004<br/>FullTimeServer]
    N1 & N2 & N3 & N4 -->|Pool & Sessões| MySQL[(MySQL 8<br/>fulltime_db + express_sessions)]

    style Nginx fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style N1 fill:#339933,stroke:#1b5e20,color:#fff
    style N2 fill:#339933,stroke:#1b5e20,color:#fff
    style N3 fill:#339933,stroke:#1b5e20,color:#fff
    style N4 fill:#339933,stroke:#1b5e20,color:#fff
    style MySQL fill:#00758F,stroke:#003b49,color:#fff,stroke-width:2px
```

### Pilares da Arquitetura
1. **Camada de Borda (Nginx):** Atua como *Reverse Proxy* e balanceador *round-robin* na porta `8080`, servindo ativos estáticos com baixa latência e redirecionando falhas (`502/503/504`) para a página de contingência `503.html`.
2. **Camada de Aplicação Stateless (Cluster Node.js):** Múltiplas instâncias (`3001` a `3004+`) executam o mesmo código-fonte sem depender da memória RAM local para manter login, permitindo escalabilidade horizontal imediata.
3. **Camada de Persistência e Estado Centralizado (MySQL):** Todas as sessões (`express-mysql-session`), permissões, configurações da empresa e temas ativos residem no banco `fulltime_db`, garantindo que qualquer instância atenda qualquer requisição de forma transparente.

---

## 2. Herança Orientada a Objetos (`FullTimeServer`)

A classe base `FullTimeServer` (`fulltime-core/src/FullTimeServer.js`) encapsula todo o ciclo de inicialização do Express, Pino Logger, MySQL, Sessões e Middlewares de Permissão.

```mermaid
classDiagram
    class FullTimeServer {
        +String appName
        +String logPrefix
        +Number port
        +start()
        +onInitDatabase(conn)*
        +registerRoutes(app)*
    }
    class FullTimeERPServer {
        +registerRoutes(app)
    }
    class FullTimeAppsServer {
        +onInitDatabase(conn)
        +registerRoutes(app)
    }
    class FullTimeNodeServer {
        +onInitDatabase(conn)
        +registerRoutes(app)
    }

    FullTimeServer <|-- FullTimeERPServer
    FullTimeServer <|-- FullTimeAppsServer
    FullTimeServer <|-- FullTimeNodeServer
```

### Ciclo de Vida (`server.start()`)
1. **`_configurarExpressBase()`:** Configura `pino-http` (ignorando logs de estáticos), EJS, limites de payload (`25mb`) e diretórios públicos (`/`, `/imagens` e `/core`).
2. **`_inicializarBancoBase()`:** Garante a existência do banco `fulltime_db`, cria tabelas fundamentais (`usuarios`, `usuario_permissoes`, `clientes_pf`, `clientes`, `fornecedores`, `produtos`, `orcamentos`, `ordens_servico`), executa migração segura de senhas e invoca o *hook* **`await this.onInitDatabase(conn)`**.
3. **`_configurarSessaoELocals()`:** Conecta o `MySQLStore`, injeta `usuarioLogado`, `empresa` e `temasSistema` em `res.locals` e ativa o middleware `carregarPermissoes`.
4. **`_registrarRotasComuns()`:** Monta automaticamente `/`, `/creditos`, `/usuarios`, `/empresa`, `/retaguarda`, `/api/ax` e `/api/search`.
5. **`this.registerRoutes(this.app)`:** *Hook* sobrescrito por cada aplicação filha para montar exclusivamente suas rotas de domínio.

---

### Topologia dos Satélites (Spokes) e Contrato @fulltime/core
* **fulltime-core (Hub):** Exporta FullTimeServer, permissoesMiddleware, shared, passwordUtils, AppError, asyncHandler, uiSchemaEngine, dbIndices e usuariosSchema.
* **fulltime-node (Suíte Completa):** Agrega **todos os recursos de ERP + Apps** em um único servidor integrado.
* **fulltime-ERP (Satélite ERP):** Contém exclusivamente os módulos de gestão empresarial (Clientes, Fornecedores, Produtos, Orçamentos, OS, Financeiro, Retaguarda).
* **fulltime-apps (Satélite Apps):** Contém exclusivamente os utilitários e ferramentas de mídia (Apresentador, Conversor WebM/MP4, JsonReader5, Remover Fundo, Video-Chat, Editor MD, Constantino News).
* **fulltime-pdv (Satélite Enxuto):** Frente de caixa otimizada para baixo consumo de RAM (terminais locais e Android/Termux).

---

## 3. Resolução Dinâmica de Dependências (`createRequire`)

Para evitar duplicação de `node_modules` entre `fulltime-core` e os projetos filhos (mantendo o ambiente portátil leve para pendrive e Termux), `FullTimeServer` e `criarShared` utilizam `Module.createRequire(path.join(rootDir, 'package.json'))`. Assim, o núcleo resolve `express`, `mysql2`, `pino` e `express-session` diretamente a partir do projeto que o instanciou.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **01. Arquitetura Hub-and-Spoke | 02. Herança Modular e Cascata | 04. Manipulação Padronizada de Erros**.

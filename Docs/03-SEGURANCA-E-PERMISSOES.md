# 03 — Segurança, Controle de Acesso (RBAC) e Menu Retaguarda

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Modelo Híbrido de Permissões (Perfis + Matriz Granular)

O middleware central `criarPermissoesMiddleware(pool)` (`fulltime-core/middlewares/permissoesMiddleware.js`) combina **4 perfis base** com **sobrescritas granulares por departamento e ação** armazenadas na tabela `usuario_permissoes`:

| Perfil | Operacionais (`clientes`, `produtos`, `orcamentos`, `os`, `financeiro`) | Administrativos (`retaguarda`, `usuarios`, `empresa`, `creditos`) |
| :--- | :--- | :--- |
| **`admin`** | Acesso irrestrito (`true` em todas as ações) | Acesso irrestrito (`true` em todas as ações) |
| **`gerente`** | `visualizar`, `criar`, `editar`, `excluir`, `exportar` | Bloqueado por padrão (liberável via `usuario_permissoes`) |
| **`operador`** | Apenas `visualizar` e `exportar` | Bloqueado por padrão (liberável via `usuario_permissoes`) |
| **`custom`** | Tudo bloqueado por padrão; 100% definido na matriz | Tudo bloqueado por padrão; 100% definido na matriz |

### Fluxo Visual de Decisão RBAC e Isolamento Retaguarda

```mermaid
flowchart LR
    Req["Requisição Autenticada<br/>(req.session.usuario)"] --> Mid["permissoesMiddleware.js<br/>(carregarPermissoes)"]
    Mid --> Perf{"Perfil Base"}
    Perf -->|admin| Admin["Acesso Total<br/>(Operacional + Retaguarda)"]
    Perf -->|gerente / operador / custom| Matriz["Consulta Tabela<br/>usuario_permissoes"]
    Matriz --> Op["Módulos Operacionais<br/>(Clientes, Produtos, OS, PDV, News)"]
    Matriz --> Ret{"Permissão<br/>retaguarda?"}
    Ret -->|Sim| RetOk["Menu Retaguarda Liberado<br/>(Usuários, Empresa, Créditos)"]
    Ret -->|Não| RetNo["Menu Oculto + HTTP 403<br/>em /retaguarda"]

    style Req fill:#00758F,stroke:#003b49,color:#fff
    style Mid fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Admin fill:#147a4d,stroke:#0f5c3a,color:#fff
    style Op fill:#0d6efd,stroke:#0a58ca,color:#fff
    style RetOk fill:#339933,stroke:#1b5e20,color:#fff
    style RetNo fill:#991b1b,stroke:#7f1d1d,color:#fff
```

### Ações Granulares Avaliadas
Cada departamento controla 5 ações independentes:
* `visualizar` (`pode_visualizar`)
* `criar` (`pode_criar`)
* `editar` (`pode_editar`)
* `excluir` (`pode_excluir`)
* `exportar` (`pode_exportar`)

---

## 2. Isolamento do Módulo Retaguarda

```mermaid
flowchart LR
    subgraph Front["Camada de Navegação (EJS)"]
        Apps["fulltime-apps (nav-sistema.ejs)<br/>Link Retaguarda condicional"]
        Erp["fulltime-ERP / node (navbar.ejs)<br/>Dropdown Retaguarda"]
    end

    subgraph Guard["Guarda Central (FullTimeServer)"]
        Rota["GET /retaguarda<br/>exigirPermissao('retaguarda')"]
    end

    subgraph Modulos["Módulos Administrativos"]
        U["Usuários & Permissões"]
        E["Empresa"]
        C["Créditos"]
        Neg["HTTP 403 / Menu Oculto"]
    end

    Apps -->|temPermissao| Rota
    Erp -->|temPermissao| Rota
    Rota -->|Autorizado| U & E & C
    Rota -->|Negado| Neg

    style Apps fill:#0d6efd,stroke:#0a58ca,color:#fff
    style Erp fill:#00758F,stroke:#003b49,color:#fff
    style Rota fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style U fill:#339933,stroke:#1b5e20,color:#fff
    style E fill:#339933,stroke:#1b5e20,color:#fff
    style C fill:#339933,stroke:#1b5e20,color:#fff
    style Neg fill:#991b1b,stroke:#7f1d1d,color:#fff
```

O departamento **`retaguarda`** atua como barreira unificada entre a operação (PDV, Apps, consultas rápidas) e a gestão administrativa:

* **No `fulltime-apps` (`nav-sistema.ejs`):** O link **Retaguarda** só é renderizado na barra superior quando `temPermissao('retaguarda', 'visualizar')` retorna verdadeiro.
* **No `fulltime-ERP` e `fulltime-node` (`navbar.ejs`):** O menu dropdown **Retaguarda** agrupa os sub-módulos administrativos (`Usuários & Permissões`, `Empresa` e `Créditos`), exibindo cada item somente se o usuário possuir permissão individual para aquele departamento.
* **Proteção no Backend (`/retaguarda`):** A rota `/retaguarda` registrada em `FullTimeServer` exige `exigirPermissao('retaguarda', 'visualizar')`, impedindo o acesso direto via URL por usuários não autorizados e redirecionando para o primeiro submódulo autorizado.

---

## 3. Segurança de Sessão e Credenciais

```mermaid
flowchart LR
    Login["POST /login<br/>(Usuário + Senha)"] --> Hash["password-utils.js<br/>(scrypt -> senha_hash)"]
    Hash --> Sess["express-session<br/>(HttpOnly + SameSite=lax)"]
    Sess --> Store[("MySQL Store<br/>(express_sessions)")]
    Login -.->|Redact| Pino["Pino Logger<br/>(senha / cookie = [OCULTO])"]

    style Login fill:#0d6efd,stroke:#0a58ca,color:#fff
    style Hash fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Sess fill:#339933,stroke:#1b5e20,color:#fff
    style Store fill:#00758F,stroke:#003b49,color:#fff
    style Pino fill:#b45309,stroke:#78350f,color:#fff
```

* **Senhas:** Armazenadas exclusivamente como *hash* criptográfico (`senha_hash` via `scrypt` em `password-utils.js`), com migração automática e remoção da coluna legada `senha` na inicialização do banco.
* **Sessão Persistente:** Gerenciada pelo `express-mysql-session` (`tabela express_sessions`) com cookies `HttpOnly`, `SameSite=lax` e segredo gerado automaticamente em `data/session-secret`.
* **Schema Centralizado (usuarios-schema.js):** Os metadados do cadastro de usuários (USUARIOS_UI_SCHEMA), os perfis oficiais (PERFIS_USUARIO), os rótulos de departamentos (LABELS_DEPARTAMENTOS) e o DDL idempotente de usuarios e usuario_permissoes são centralizados no Hub (@fulltime/core), alimentando as rotas CRUD, exportação CSV, Relatórios (REL) e Agent Experience (/api/ax/schema).
* **Proteção contra Auto-Bloqueio:** O backend impede que o administrador logado remova seu próprio perfil admin ou exclua a si mesmo da sessão ativa.
* **Sanitização de Logs:** Cabeçalhos `authorization`, `cookie` e o campo `req.body.senha` são automaticamente mascarados como `[OCULTO]` pelo Pino Logger.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **05. Matriz Arquitetural 3x3 | 07. Navegação Dirigida por Dados | 11. Controle de Acesso Híbrido e Granular (RBAC)**.

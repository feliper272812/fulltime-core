# 04 — Orquestração de Ambiente, Parametrização e Isolamento de PIDs

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Orquestradores Unificados na Raiz (`C:\Projetos`)

```mermaid
flowchart LR
    Cli["iniciar_ambiente.bat<br/>[sistema] [modo] [instancias]"] --> Arg{"Parâmetros?"}
    Arg -->|/? ou --help| Help["Exibe Guia Rápido<br/>(Encerra sem subir)"]
    Arg -->|Informados| Dir["Repassa Args Diretos<br/>(node | erp | apps + dev/N)"]
    Arg -->|Omitidos| Menu["Menu Interativo<br/>(Escolha Sistema + Modo)"]
    Dir & Menu --> Sub["Delega ao Script Interno<br/>(C:\Projetos\fulltime-*\iniciar_ambiente.bat)"]

    style Cli fill:#0d6efd,stroke:#0a58ca,color:#fff
    style Arg fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Help fill:#b45309,stroke:#78350f,color:#fff
    style Dir fill:#00758F,stroke:#003b49,color:#fff
    style Menu fill:#00758F,stroke:#003b49,color:#fff
    style Sub fill:#339933,stroke:#1b5e20,color:#fff
```

Os scripts `iniciar_ambiente.bat` e `parar_ambiente.bat` na raiz de `C:\Projetos` atuam como fachada única para todo o ecossistema, funcionando tanto em **modo interativo (menu)** quanto por **linha de comando parametrizada**.

### Parâmetros Suportados (`iniciar_ambiente.bat`)
```bat
iniciar_ambiente.bat [sistema] [modo] [instancias]
```
* **`[sistema]`**: `node` (`fulltime-node`), `erp` (`fulltime-ERP`) ou `apps` (`fulltime-apps`). Omitir abre o menu de seleção.
* **`[modo]`**:
  * `dev`: Sobe 1 instância com `nodemon` observando alterações em tempo real.
  * `novo`: Regenera o arquivo `.env` e o segredo de sessão antes de iniciar.
* **`[instancias]`**: Número inteiro de instâncias Node.js paralelas (padrão: `4`, limitado automaticamente pela capacidade calculada de RAM/CPU/MySQL).
* **`/?` | `-h` | `--help`**: Exibe o guia rápido de sintaxe sem iniciar serviços.

---

## 2. Sincronização Multi-Empresa (MySQL <-> `.env`)

```mermaid
flowchart LR
    Boot["Boot do Ambiente"] --> DB[("MySQL (fulltime_db)<br/>Tabela empresa")]
    DB --> Sel["Prompt Interativo (6s)<br/>Mantém Ativa ou Troca"]
    Sel --> Env["Atualiza .env Local<br/>(EMPRESA_ATIVA_ID)"]
    Env --> Cluster["Sobe Instâncias Node<br/>(3001..N) + NGINX (:8080)"]

    style Boot fill:#0d6efd,stroke:#0a58ca,color:#fff
    style DB fill:#00758F,stroke:#003b49,color:#fff
    style Sel fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Env fill:#b45309,stroke:#78350f,color:#fff
    style Cluster fill:#339933,stroke:#1b5e20,color:#fff
```

Durante a inicialização, o script consulta as empresas cadastradas na tabela `empresa` do MySQL, permite selecionar a empresa ativa para aquela sessão (com *timeout* automático de 6 segundos mantendo a atual) e sincroniza o `EMPRESA_ATIVA_ID` diretamente no arquivo `.env` local.

---

## 3. Blindagem e Isolamento de Processos (PIDs)

```mermaid
flowchart LR
    Stop["parar_ambiente.bat"] --> WMI["Inspeção Win32_Process<br/>(Caminho & CommandLine)"]
    WMI --> Check{"Pertence a<br/>C:\Projetos?"}
    Check -->|Sim: Node / NGINX / MySQL| Kill["Encerra Apenas PIDs<br/>do Ecossistema FullTime"]
    Check -->|Não: Processo Externo| Safe["Ignora e Deixa Ativo<br/>(Zero Interferência)"]

    style Stop fill:#0d6efd,stroke:#0a58ca,color:#fff
    style WMI fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style Kill fill:#991b1b,stroke:#7f1d1d,color:#fff
    style Safe fill:#339933,stroke:#1b5e20,color:#fff
```

Para garantir convivência segura com outros servidores Node.js, Nginx ou MySQL instalados no host, o encerramento (`parar_ambiente.bat`) aplica três camadas de verificação antes de enviar qualquer sinal de término:

1. **Node.js:** Verifica via WMI (`Win32_Process`) se a `CommandLine` contém o caminho exato da pasta do projeto alvo (`fulltime-node`, `fulltime-ERP` ou `fulltime-apps`). Processos externos são ignorados.
2. **Nginx:** Valida se o `ExecutablePath` pertence estritamente a `C:\Projetos\nginx\nginx.exe` utilizando `conf/nginx.conf` ou `conf/nginx-runtime.conf`.
3. **MySQL Portátil:** Valida se o `ExecutablePath` corresponde exatamente a `C:\Projetos\mysql\bin\mysqld.exe` antes de solicitar desligamento gracioso via `mysqladmin shutdown`.


---

## 🛠️ Ferramentas CLI e Comandos Rápidos (Raiz e Core)

* `.\iniciar_ambiente.bat` / `./iniciar_ambiente.sh` — Orquestrador unificado com menu interativo (`Node`, `ERP` ou `Apps`), modos `dev`/`novo` e controle de instâncias.
* `.\parar_ambiente.bat` / `./parar_ambiente.sh` — Encerrador seletivo por sistema ou porta TCP (`3001..N`).
* `.\sincronizar_pendrive.bat` — Espelha `C:\Projetos` ↔ `D:\dev` excluindo `node_modules`/`.git`/`logs` e valida bit a bit via **SHA-256** (`-Help`, `-CheckOnly`, `-Reverso`, `-Projeto <nome>`).
* `.\auditar_ambiente.bat` — Audita a integridade dos arquivos `.vscode/mcp.json`, `.github/skills` e configurações do VS Code nos 4 projetos.
* `npm --prefix fulltime-core run audit:arch` — Auditor arquitetural que verifica padrão `LF` em `.sh`, ES6+ (`const`/`let`), delegação `FTDomBus`, SQL parametrizado e UFs centralizadas.
* `npm --prefix fulltime-core run test:smoke` — Smoke test automatizado pós-start (valida rotas públicas, bloqueios RBAC, `llms.txt` e `/api/graphql`).
* `npm --prefix fulltime-core run novo:modulo <nome> [projeto]` — Gera o esqueleto inicial (`schema` MySQL + rota Express com RBAC) para novos cadastros.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **09. Multi-Empresa e Marca Branca | 16. Proxy Reverso e Contingência 503 | 17. Autodeteção Dinâmica de Ambiente**.

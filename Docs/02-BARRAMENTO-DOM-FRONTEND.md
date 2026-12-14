# 02 — Barramento Central de Eventos DOM e Padrões de UI

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Arquitetura Orientada a Eventos no Cliente (`FTDomBus`)

```mermaid
flowchart LR
    DOM["Elementos HTML5 / EJS<br/>(data-mask, data-confirm, data-copy)"] -->|Delegação Global<br/>click / input / change / submit| Bus["FTDomBus (window.FTDom)<br/>Ouvinte Único no document"]
    Bus --> P1["MaskPlugin<br/>(CPF, CNPJ, Tel, CEP)"]
    Bus --> P2["ConfirmPlugin<br/>(Diálogos Seguros)"]
    Bus --> P3["CopyPlugin<br/>(Área de Transferência)"]
    Bus --> P4["Hooks Customizados<br/>(FTDom.on)"]

    style Bus fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style P1 fill:#339933,stroke:#1b5e20,color:#fff
    style P2 fill:#339933,stroke:#1b5e20,color:#fff
    style P3 fill:#339933,stroke:#1b5e20,color:#fff
    style P4 fill:#00758F,stroke:#003b49,color:#fff
```

Em vez de espalhar dezenas de chamadas `document.querySelector(...).addEventListener(...)` pelos scripts de cada tela, o frontend utiliza o barramento centralizado **`FTDomBus`** (`public/js/ft-dom-events.js`), exposto globalmente como `window.FTDom`.

### Funcionamento por Delegação Global
* **Listeners Únicos no `document`:** O `FTDomBus` registra apenas um ouvinte global por tipo de evento (`click`, `input`, `change`, `submit`, `keydown`) na fase de captura/bolha.
* **Compatibilidade com Conteúdo Dinâmico:** Elementos inseridos posteriormente via `fetch` ou manipulação de DOM respondem imediatamente às ações sem precisar reatrelar eventos.
* **Arquitetura Extensível por Plugins:** Comportamentos recorrentes são encapsulados em classes modulares registradas via `FTDom.use(plugin)`:
  * `MaskPlugin`: Formatação automática de CPF, CNPJ, telefone e CEP via atributos `data-mask`.
  * `ConfirmPlugin`: Diálogos de confirmação declarativos via `data-confirm`.
  * `CopyPlugin`: Cópia rápida para a área de transferência via `data-copy`.

---

## 2. Compatibilidade Dinâmica com Temas Bootstrap 5.3

```mermaid
flowchart TB
    subgraph Fila1[" "]
        direction LR
        subgraph T1["1. Esmeralda Dark (Atual)"]
            direction TB
            N1["Navbar & Header: #147a4d"]
            C1["Form + Card Foto (#121417)"]
        end
        subgraph T2["2. FullTime Light"]
            direction TB
            N2["Navbar & Header: #0d6efd"]
            C2["Form + Card Foto (#f8f9fa)"]
        end
        subgraph T3["3. FullTime Dark"]
            direction TB
            N3["Navbar & Header: #212529"]
            C3["Form + Card Foto (#16191d)"]
        end
        subgraph T4["4. Bootswatch Indigo"]
            direction TB
            N4["Navbar & Header: #6f42c1"]
            C4["Form + Card Foto (#eef2f7)"]
        end
    end

    subgraph Fila2[" "]
        direction LR
        subgraph T5["5. Ocean Cyan Dark"]
            direction TB
            N5["Navbar & Header: #00758F"]
            C5["Form + Card Foto (#101820)"]
        end
        subgraph T6["6. Amber Solar"]
            direction TB
            N6["Navbar & Header: #b45309"]
            C6["Form + Card Foto (#fffbeb)"]
        end
        subgraph T7["7. Crimson Dark"]
            direction TB
            N7["Navbar & Header: #991b1b"]
            C7["Form + Card Foto (#18181b)"]
        end
        subgraph T8["8. Constantino News"]
            direction TB
            N8["Cabeçalho Editorial: #212529"]
            C8["Papel Creme (#F7F3EC)"]
        end
    end

    Fila1 ~~~ Fila2

    style Fila1 fill:transparent,stroke:transparent
    style Fila2 fill:transparent,stroke:transparent

    style T1 fill:#121417,stroke:#147a4d,color:#fff,stroke-width:2px
    style N1 fill:#147a4d,stroke:#0f5c3a,color:#fff
    style C1 fill:#1c1f24,stroke:#2d333b,color:#adb5bd

    style T2 fill:#f8f9fa,stroke:#0d6efd,color:#212529,stroke-width:2px
    style N2 fill:#0d6efd,stroke:#0a58ca,color:#fff
    style C2 fill:#ffffff,stroke:#dee2e6,color:#212529

    style T3 fill:#16191d,stroke:#495057,color:#f8f9fa,stroke-width:2px
    style N3 fill:#212529,stroke:#495057,color:#f8f9fa
    style C3 fill:#2b3035,stroke:#495057,color:#dee2e6

    style T4 fill:#eef2f7,stroke:#6f42c1,color:#1e293b,stroke-width:2px
    style N4 fill:#6f42c1,stroke:#3d1f7a,color:#fff
    style C4 fill:#ffffff,stroke:#cbd5e1,color:#1e293b

    style T5 fill:#101820,stroke:#00758F,color:#fff,stroke-width:2px
    style N5 fill:#00758F,stroke:#004c5c,color:#fff
    style C5 fill:#1a2634,stroke:#2c3e50,color:#cbd5e1

    style T6 fill:#fffbeb,stroke:#b45309,color:#451a03,stroke-width:2px
    style N6 fill:#b45309,stroke:#78350f,color:#fff
    style C6 fill:#fef3c7,stroke:#f59e0b,color:#451a03

    style T7 fill:#18181b,stroke:#991b1b,color:#fff,stroke-width:2px
    style N7 fill:#991b1b,stroke:#7f1d1d,color:#fff
    style C7 fill:#27272a,stroke:#3f3f46,color:#e4e4e7

    style T8 fill:#F7F3EC,stroke:#8b7355,color:#1C1917,stroke-width:2px
    style N8 fill:#212529,stroke:#1C1917,color:#fff
    style C8 fill:#EFE9DE,stroke:#D6CFC2,color:#1C1917
```

### Regras de Ouro para Componentes Visuais
1. **Sem Cores Hexadecimais Chumbadas (Hardcoded):** Componentes de interface devem utilizar sempre tokens semânticos (`var(--bs-primary)`, `var(--bs-warning)`, `var(--bs-body-bg)`) para respeitar o tema ativo.
2. **Preservação de Contraste em Badges de Status:** Em telas de cadastro (como Produtos), badges de estado utilizam classes reforçadas pelas variáveis raízes do tema (`var(--bs-primary)` para **Ativo** e `var(--bs-warning)` para **Inativo**), evitando que fundos translúcidos (`bg-opacity-25`) ou temas escuros ofusquem a leitura.
3. **Isolamento de Layouts Editoriais (Constantino News):** Módulos com identidade visual própria (como o tema de papel creme impresso do jornal) isolam suas variáveis CSS em escopo próprio e protegem a barra de navegação (`nav.navbar`) e regras `@media print` sem interferir nos demais módulos.






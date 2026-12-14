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

![Pré-visualização de Temas do Ecossistema FullTime](https://raw.githubusercontent.com/feliper272812/fulltime-core/main/Docs/assets/temas-preview.svg)

O sistema suporta alternância dinâmica entre temas claros, escuros e variações Bootswatch mantendo os arquivos locais de Bootstrap 5.3 intactos.

### Regras de Ouro para Componentes Visuais
1. **Sem Cores Hexadecimais Chumbadas (Hardcoded):** Componentes de interface devem utilizar sempre tokens semânticos (`var(--bs-primary)`, `var(--bs-warning)`, `var(--bs-body-bg)`) para respeitar o tema ativo.
2. **Preservação de Contraste em Badges de Status:** Em telas de cadastro (como Produtos), badges de estado utilizam classes reforçadas pelas variáveis raízes do tema (`var(--bs-primary)` para **Ativo** e `var(--bs-warning)` para **Inativo**), evitando que fundos translúcidos (`bg-opacity-25`) ou temas escuros ofusquem a leitura.
3. **Isolamento de Layouts Editoriais (Constantino News):** Módulos com identidade visual própria (como o tema de papel creme impresso do jornal) isolam suas variáveis CSS em escopo próprio e protegem a barra de navegação (`nav.navbar`) e regras `@media print` sem interferir nos demais módulos.




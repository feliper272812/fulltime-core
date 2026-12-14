# 02 — Barramento Central de Eventos DOM e Padrões de UI

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Arquitetura Orientada a Eventos no Cliente (`FTDomBus`)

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

O sistema suporta alternância dinâmica entre temas claros, escuros e variações Bootswatch mantendo os arquivos locais de Bootstrap 5.3 intactos.

### Regras de Ouro para Componentes Visuais
1. **Sem Cores Hexadecimais Chumbadas (Hardcoded):** Componentes de interface devem utilizar sempre tokens semânticos (`var(--bs-primary)`, `var(--bs-warning)`, `var(--bs-body-bg)`) para respeitar o tema ativo.
2. **Preservação de Contraste em Badges de Status:** Em telas de cadastro (como Produtos), badges de estado utilizam classes reforçadas pelas variáveis raízes do tema (`var(--bs-primary)` para **Ativo** e `var(--bs-warning)` para **Inativo**), evitando que fundos translúcidos (`bg-opacity-25`) ou temas escuros ofusquem a leitura.
3. **Isolamento de Layouts Editoriais (Constantino News):** Módulos com identidade visual própria (como o tema de papel creme impresso do jornal) isolam suas variáveis CSS em escopo próprio e protegem a barra de navegação (`nav.navbar`) e regras `@media print` sem interferir nos demais módulos.

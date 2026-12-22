<!-- =========================================================
  ARQUIVO: fulltime-core/Docs/16-GLOSSARIO-CONCEITOS-E-RECURSOS.md
  DESCRICAO: Glossario Unificado de Conceitos, Arquitetura e Recursos FullTime
  TECNOLOGIAS: Markdown, Node.js, Express 5, EJS, MySQL, Bootstrap 5.3, MCP, Skills
  TEMAS: Light, Dark, Auto
  AUTOR: Felipe Rodrigues - FullTime Technology (2026)
========================================================= -->

# 16 — Glossario de Conceitos e Recursos do Ecossistema FullTime

Este documento consolida todos os conceitos arquiteturais, padroes de engenharia e recursos operacionais do ecossistema **FullTime Technology**, conectando cada definicao aos manuais tecnicos detalhados.

---

## Eixo 1 — Arquitetura, Nucleo e Qualidade de Codigo

### 01. Arquitetura Hub-and-Spoke (*Hub-and-Spoke Topology*)
- **O que e e o que significa:** Topologia modular em que um nucleo central (*Hub*) concentra bibliotecas, seguranca e layout, enquanto modulos perifericos (*Spokes* / satelites) funcionam de forma independente e isolada entre si.
- **Como implementamos no FullTime:** O pacote `@fulltime/core` (`fulltime-core`) atua como *Hub* obrigatorio via dependencia local, enquanto `fulltime-ERP`, `fulltime-apps`, `fulltime-node` e `fulltime-pdv` operam como satelites isolados.
- **Documentacao relacionada:** [01 — Arquitetura Core OOP](./01-ARQUITETURA-CORE-OOP.md) | [06 — Reanalise Arquitetural](./06-REANALISE-ARQUITETURAL-E-ENGENHARIA.md)

### 02. Heranca Modular e Resolucao em Cascata (*Modular Inheritance & Cascading Resolution*)
- **O que e e o que significa:** Mecanismo orientado a objetos que permite aos projetos filhos estenderem a infraestrutura do servidor base e resolverem templates e arquivos estaticos em ordem de prioridade (local primeiro, nucleo depois).
- **Como implementamos no FullTime:** Os satélites estendem `FullTimeServer` (`src/FullTimeServer.js`) e o motor EJS busca views e estaticos (`/core`, `/images`) primeiro no satelite ativo e, como fallback, em `fulltime-core`.
- **Documentacao relacionada:** [01 — Arquitetura Core OOP](./01-ARQUITETURA-CORE-OOP.md) | [14 — Manual de Implementacao](./14-MANUAL-IMPLEMENTACAO-E-DESENVOLVIMENTO.md)

### 03. Guardrails Arquiteturais Automatizados (*Automated Architectural Guardrails*)
- **O que e e o que significa:** Barreiras estaticas e ganchos de versionamento que bloqueiam desvios de padrao, acoplamento indevido ou falhas de formatacao antes do codigo entrar no historico Git.
- **Como implementamos no FullTime:** O auditor `scripts/audit-arch.js` verifica quebra de linha LF em `.sh`, uso de ES6+, delegacao `FTDomBus`, queries parametrizadas e isolamento entre satelites, acionado automaticamente pelo hook portatil `.githooks/pre-commit`.
- **Documentacao relacionada:** [06 — Reanalise Arquitetural](./06-REANALISE-ARQUITETURAL-E-ENGENHARIA.md) | [12 — Catalogo de Scripts Automatos](./12-CATALOGO-SCRIPTS-AUTOMATOS.md)

### 04. Manipulacao Padronizada de Erros (*Standardized Error Handling & Graceful Degradation*)
- **O que e e o que significa:** Pipeline unico para capturar falhas sincronas e assincronas, classificar erros operacionais e responder de forma adequada ao cliente (API JSON ou pagina visual) sem derrubar o servidor.
- **Como implementamos no FullTime:** Centralizado em `private/js/error-handler.js` com `AppError`, `asyncHandler`, mapeamento de erros MySQL (`ER_DUP_ENTRY`, `ECONNREFUSED`), resposta JSON para `/api/*` e renderizacao de `views/erro.ejs` com fallback HTML offline.
- **Documentacao relacionada:** [01 — Arquitetura Core OOP](./01-ARQUITETURA-CORE-OOP.md) | [14 — Manual de Implementacao](./14-MANUAL-IMPLEMENTACAO-E-DESENVOLVIMENTO.md)

### 05. Matriz Arquitetural e Status 3x3 (*3x3 Architectural & Operational Status Matrix*)
- **O que e e o que significa:** Painel sintetico na area administrativa que exibe a saude operacional e as nove camadas tecnologicas da aplicacao junto ao contexto de acesso do usuario autenticado.
- **Como implementamos no FullTime:** Implementado no partial `views/partials/grid-arquitetura-3x3.ejs` e exibido na tela centralizada `views/retaguarda/retaguarda.ejs` com badge dinamico de perfil e departamento.
- **Documentacao relacionada:** [03 — Seguranca e Permissoes](./03-SEGURANCA-E-PERMISSOES.md) | [06 — Reanalise Arquitetural](./06-REANALISE-ARQUITETURAL-E-ENGENHARIA.md)

---

## Eixo 2 — Interface (UI), Experiencia do Usuario e White-Label

### 06. Barramento Central de Eventos DOM (*Centralized DOM Event Bus — FTDomBus*)
- **O que e e o que significa:** Padrao de delegacao centralizada de eventos no navegador que substitui *listeners* espalhados e atributos `onclick` inline por acoes declarativas e plugins reutilizaveis.
- **Como implementamos no FullTime:** Gerenciado por `public/js/ft-dom-events.js` usando atributos `data-ft-*` e plugins modulares registrados via `FTDom.registrarPlugin`.
- **Documentacao relacionada:** [02 — Barramento DOM Frontend](./02-BARRAMENTO-DOM-FRONTEND.md)

### 07. Navegacao Dirigida por Dados e Pre-visualizacao ao Vivo (*Data-Driven Navigation & Live Preview*)
- **O que e e o que significa:** Estrutura de menus e *dropdowns* armazenada em banco de dados e filtrada por contexto de aplicacao, permitindo edicao visual direta sobre uma previa interativa da barra real.
- **Como implementamos no FullTime:** Tabela `menu_sistema` no MySQL, renderizada por `navbar-sistema.ejs` e gerenciada visualmente em `views/empresa/partials/aba-menus.ejs` + `public/js/aba-menus-preview.js` por contexto (`Node`, `ERP`, `Apps`, `PDV`).
- **Documentacao relacionada:** [03 — Seguranca e Permissoes](./03-SEGURANCA-E-PERMISSOES.md) | [02 — Barramento DOM Frontend](./02-BARRAMENTO-DOM-FRONTEND.md)

### 08. Temas Dinamicos via Variaveis CSS Nativas (*Dynamic CSS Variables Theming*)
- **O que e e o que significa:** Sistema de estilizacao desacoplado de cores fixas no codigo, aplicando paletas dinamicas em tempo de execucao por meio de variaveis CSS nativas.
- **Como implementamos no FullTime:** Paletas persistidas na tabela `temas_sistema` e aplicadas sobre variaveis nativas do Bootstrap 5.3 (`--bs-body-bg`, `--bs-primary`, etc.) com suporte aos modos *Light*, *Dark* e *Auto*.
- **Documentacao relacionada:** [05 — Stack Tecnologica](./05-STACK-TECNOLOGICA-E-ECOSISTEMA.md) | [14 — Manual de Implementacao](./14-MANUAL-IMPLEMENTACAO-E-DESENVOLVIMENTO.md)

### 09. Multi-Empresa e Marca Branca (*Multi-Tenancy & White-Label*)
- **O que e e o que significa:** Capacidade de adaptar identidade visual, dados fiscais, logotipos e conteudo institucional para diferentes empresas clientes na mesma base de codigo.
- **Como implementamos no FullTime:** Gerenciado pela rota `/empresa` e `private/js/empresa-config.js`, sincronizando a empresa ativa entre o MySQL (`empresas`) e o arquivo `.env`.
- **Documentacao relacionada:** [04 — Orquestracao e Parametrizacao](./04-ORQUESTRACAO-E-PARAMETRIZACAO.md) | [13 — Manual de Instalacao](./13-MANUAL-INSTALACAO.md)

### 10. Busca Inteligente Autoparametrizavel (*Self-Parameterized Smart Search*)
- **O que e e o que significa:** Mecanismo de pesquisa que identifica automaticamente o padrao digitado (documento, e-mail, endereco ou texto) e filtra multiplos campos com contadores em tempo real.
- **Como implementamos no FullTime:** Integrado na barra `views/partials/erp-toolbar.ejs` e na API `routes/smartSearchRoutes.js` orientada por metadados declarativos de cada modulo.
- **Documentacao relacionada:** [02 — Barramento DOM Frontend](./02-BARRAMENTO-DOM-FRONTEND.md) | [14 — Manual de Implementacao](./14-MANUAL-IMPLEMENTACAO-E-DESENVOLVIMENTO.md)
---

## Eixo 3 — Dados, Seguranca e Integracao (APIs & IA)

### 11. Controle de Acesso Hibrido e Granular (*Hybrid & Granular RBAC*)
- **O que e e o que significa:** Modelo de autorizacao que combina perfis amplos com matrizes detalhadas de permissoes por modulo e operacao (`visualizar`, `criar`, `editar`, `excluir`, `exportar`).
- **Como implementamos no FullTime:** Implementado em `middlewares/permissoesMiddleware.js` sobre as tabelas `usuarios` (perfis `admin`, `gerente`, `operador`, `custom`) e `usuario_permissoes`, com senhas protegidas por hash `PBKDF2`/`scrypt`.
- **Documentacao relacionada:** [03 — Seguranca e Permissoes](./03-SEGURANCA-E-PERMISSOES.md)

### 12. Experiencia para Agentes IA (*Agent Experience — AX & `llms.txt`*)
- **O que e e o que significa:** Conjunto de convencoes e endpoints estruturados projetados para que assistentes de codigo e agentes autonomos compreendam a arquitetura e consultem dados de forma segura.
- **Como implementamos no FullTime:** Manifesto estatico `public/llms.txt` e endpoints de leitura autenticados via cabecalho `X-Agent-Token` em `routes/axRoutes.js`.
- **Documentacao relacionada:** [05 — Stack Tecnologica](./05-STACK-TECNOLOGICA-E-ECOSISTEMA.md) | [09 — Ambiente IDE e Ferramentas de IA](./09-AMBIENTE-IDE-VSCODE-E-IA.md)

### 13. Governanca IA Unificada e Economia de Tokens (*Unified AI Governance & Context-Aware Routing*)
- **O que e e o que significa:** Estrategia de roteamento em camadas que decide quando responder diretamente no chat, aplicar fluxos codificados (*Skills*) ou acionar servidores externos (*MCP*) para minimizar o consumo de tokens.
- **Como implementamos no FullTime:** Consolidado no `.clinerules` unico, nas 15 skills em `.github/skills/`, nos 4 servidores de `.vscode/mcp.json` e no catalogo `Docs/20-MANUAL-SKILLS-MCPS.md` (espelhado em `fulltime-ai-governance`).
- **Documentacao relacionada:** [09 — Ambiente IDE e Ferramentas de IA](./09-AMBIENTE-IDE-VSCODE-E-IA.md) | [11 — Prompts e Regras do Projeto](./11-PROMPTS-E-REGRAS-PROJETO.md) | [Manual de Skills e MCPs](./MANUAL-SKILLS-MCPS.md)

### 14. Critico Arquitetural: DRY vs. Resiliencia (*DRY vs. Resilience Architectural Critic*)
- **O que e e o que significa:** Regra de revisao que elimina duplicacao desnecessaria de codigo (*Don't Repeat Yourself*), mas preserva redundancias intencionais voltadas a tolerancia a falhas e alta disponibilidade.
- **Como implementamos no FullTime:** Definido no `.clinerules`: centraliza codigo compartilhado em `@fulltime/core`, mas mantem instancias paralelas do cluster Node, pagina `503.html` e espelhamento SHA-256 (`C:\Projetos` <-> `D:\dev`).
- **Documentacao relacionada:** [06 — Reanalise Arquitetural](./06-REANALISE-ARQUITETURAL-E-ENGENHARIA.md) | [11 — Prompts e Regras do Projeto](./11-PROMPTS-E-REGRAS-PROJETO.md)

### 15. API GraphQL Centralizada (*Centralized GraphQL Endpoint*)
- **O que e e o que significa:** Interface de consulta tipada em endpoint unico onde o cliente especifica exatamente os campos que deseja receber, reduzindo trafego e rotas redundantes.
- **Como implementamos no FullTime:** Exposta em `/api/graphql` via `routes/graphqlRoutes.js` integrada diretamente ao pool MySQL do `FullTimeServer`.
- **Documentacao relacionada:** [07 — API GraphQL e MySQL](./07-API-GRAPHQL-MYSQL.md)

---

## Eixo 4 — Infraestrutura Portatil, Resiliencia e Operacoes

### 16. Proxy Reverso, Balanceamento e Contingencia (*Reverse Proxy, Load Balancing & 503 Fallback*)
- **O que e e o que significa:** Camada de borda que distribui requisicoes entre multiplas instancias de aplicacao com afinidade de sessao e exibe uma pagina amigavel caso o backend esteja reiniciando.
- **Como implementamos no FullTime:** NGINX configurado com `ip_hash`, `max_fails=3` distribuindo entre as portas `3001`–`3064` e fallback estatico `public/503.html`.
- **Documentacao relacionada:** [04 — Orquestracao e Parametrizacao](./04-ORQUESTRACAO-E-PARAMETRIZACAO.md) | [15 — Desempenho e Otimizacao](./15-DESEMPENHO-E-OTIMIZACAO.md)

### 17. Autodeteccao Dinamica de Ambiente (*Dynamic Environment Discovery*)
- **O que e e o que significa:** Capacidade dos scripts de inicializacao detectarem automaticamente a unidade de disco, caminho raiz e sistema operacional, injetando binarios no `PATH` da sessao sem privilegios de administrador.
- **Como implementamos no FullTime:** Implementado em `detectar_ambiente.bat` (`%~dp0`), `detectar_ambiente.ps1` (`$PSScriptRoot`) e `detectar_ambiente.sh` (`BASH_SOURCE`).
- **Documentacao relacionada:** [04 — Orquestracao e Parametrizacao](./04-ORQUESTRACAO-E-PARAMETRIZACAO.md) | [08 — Ambiente Portatil Multiplataforma](./08-AMBIENTE-PORTAVEL-MULTIPLATAFORMA.md)

### 18. Empacotamento Portatil e GitHub Releases (*Portable Runtime Packaging & Releases*)
- **O que e e o que significa:** Separacao entre codigo-fonte versionado no Git e binarios pesados compactados em *Releases* para provisionamento automatizado em qualquer maquina.
- **Como implementamos no FullTime:** Gerenciado no repositorio `fulltime-dev-env` por meio de `empacotar_releases.ps1`, `baixar_binarios.ps1`, `config.example.json` e dos manuais em `docs/`.
- **Documentacao relacionada:** [08 — Ambiente Portatil Multiplataforma](./08-AMBIENTE-PORTAVEL-MULTIPLATAFORMA.md) | [13 — Manual de Instalacao](./13-MANUAL-INSTALACAO.md)

### 19. Sincronizacao Integra com Verificacao SHA-256 (*SHA-256 Checksum Mirroring*)
- **O que e e o que significa:** Espelhamento incremental entre armazenamento local e midia removivel que compara hashes criptograficos bit a bit para copiar apenas alteracoes reais e remover arquivos obsoletos.
- **Como implementamos no FullTime:** Executado via `sincronizar_pendrive.bat` / `sincronizar_pendrive.ps1` entre `C:\Projetos` e `D:\dev`.
- **Documentacao relacionada:** [12 — Catalogo de Scripts Automatos](./12-CATALOGO-SCRIPTS-AUTOMATOS.md) | [08 — Ambiente Portatil Multiplataforma](./08-AMBIENTE-PORTAVEL-MULTIPLATAFORMA.md)

### 20. Provisao Multiplataforma Sem Privilegios (*Rootless Cross-Platform Provisioning*)
- **O que e e o que significa:** Padronizacao de scripts, codificacao e caminhos para execucao identica em ambientes desktop e moveis sem exigir conta `root` ou Administrador.
- **Como implementamos no FullTime:** Compatibilidade nativa entre **Windows**, **Linux (Debian/MATE)** e **Android (Termux)** respeitando `$PREFIX`, terminacao de linha LF (`\n`) e UTF-8 sem BOM.
- **Documentacao relacionada:** [08 — Ambiente Portatil Multiplataforma](./08-AMBIENTE-PORTAVEL-MULTIPLATAFORMA.md) | [Guia Node.js no Android (Termux)](./guia-nodejs-android-termux.md)

### 21. Motor Data-Driven UI e Paginação Híbrida (uiSchemaEngine & dbIndices)
- **Como implementamos:** Metadados centralizados em private/js/*-schema.js (incluindo USUARIOS_UI_SCHEMA), compilados em cache via compilarUiSchema, aliados a consultarPaginado (LIMIT ? OFFSET ?) e índices idempotentes via garantirIndices.
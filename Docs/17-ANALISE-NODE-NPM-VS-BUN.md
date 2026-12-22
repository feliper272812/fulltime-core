<!-- =========================================================
  ARQUIVO: fulltime-core/Docs/17-ANALISE-NODE-NPM-VS-BUN.md
  DESCRICAO: Analise Comparativa de Runtime (Node.js + NPM vs. Bun) no Ecossistema FullTime
  TECNOLOGIAS: Node.js, NPM, Bun, Express 5, MySQL2, Windows, Linux, Android (Termux)
  TEMAS: Light, Dark, Auto
  AUTOR: Felipe Rodrigues - FullTime Technology (2026)
========================================================= -->

# 17 - Analise Tecnica de Runtime: Node.js + NPM vs. Bun

**Projeto:** Ecossistema FullTime Technology (`fulltime-core`, `fulltime-node`, `fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`)  
**Autor:** Felipe Rodrigues - FullTime Technology (2026)  
**Decisao Arquitetural:** **Node.js LTS + NPM** mantido como runtime oficial de producao e desenvolvimento multiplataforma.

---

## 1. Fluxo de Avaliacao Multiplataforma

```mermaid
flowchart LR
    Code["Codigo Ecossistema FullTime<br/>CommonJS + Express 5 + mysql2"]
    Node["Node.js LTS + NPM<br/>(Runtime Oficial)"]
    Bun["Bun<br/>(Testes Isolados Desktop)"]

    Node --> Win["Windows Portatil<br/>(C:\\Projetos / D:\\dev)"]
    Node --> Lin["Linux Debian / MATE<br/>(Desktop & Servidor)"]
    Node --> And["Android Termux<br/>(Moto g06 / ARM64)"]
    Bun -.->|Uso Experimental| Desk["Desktop x64<br/>(Benchmarks Pontuais)"]

    style Code fill:#6f42c1,stroke:#3d1f7a,color:#fff
    style Node fill:#339933,stroke:#1b5e20,color:#fff,stroke-width:2px
    style Bun fill:#b45309,stroke:#78350f,color:#fff
    style Win fill:#0d6efd,stroke:#0a58ca,color:#fff
    style Lin fill:#00758F,stroke:#003b49,color:#fff
    style And fill:#147a4d,stroke:#0f5c3a,color:#fff
    style Desk fill:#374151,stroke:#4b5563,color:#fff
```

---

## 2. Matriz Comparativa por Criterio de Engenharia

| Criterio | Node.js LTS + NPM (Oficial) | Bun (Alternativo) | Impacto no Ecossistema FullTime |
| :--- | :--- | :--- | :--- |
| **Windows Portatil (Sem Admin)** | Binario `node.exe` + `npm.cmd` nativo em `nodejs/`, 100% estavel. | Suporte Windows mais recente, com eventuais falhas em symlinks/child_process. | Node garante execucao imediata em pendrive (`D:\dev`). |
| **Android / Termux (ARM64)** | Pacote oficial `nodejs-lts` no repositorio padrao do Termux (`pkg install`). | Exige workarounds (glibc/proot) e apresenta falhas de segfault em ARM64/Android. | Termux no Moto g06 depende de estabilidade nativa sem proot. |
| **Linux (Debian / MATE)** | Estavel via repositorio oficial ou NodeSource LTS. | Funciona bem em x86_64, mas exige instalacao separada. | Node ja atende 100% dos scripts `.sh` sem camada extra. |
| **Compatibilidade Express 5 & MySQL** | Suporte nativo a `Module.createRequire`, `express-mysql-session`, `mysql2` e `node:test`. | Emulacao de APIs Node pode gerar diferencas sutis em streams/sessoes. | Zero risco de regressao nos 126+ testes automatizados. |
| **Velocidade de Startup / I/O** | Excelente com cluster NGINX (`3001..N`) e pool `mysql2/promise`. | Startup e instalacao de pacotes mais rapidos em disco local. | O gargalo real de ERP/PDV esta no I/O do banco e rede, nao no V8. |
---

## 3. Diretriz Pratica para o Dia a Dia

1. **Producao e Desenvolvimento Oficial:** Utilize sempre `node` e `npm` nos scripts `iniciar_ambiente.bat`, `iniciar_ambiente.sh`, `npm test` e `npm run audit:arch`.
2. **Testes Isolados com Bun (Opcional no Desktop):** Caso queira medir desempenho pontual de scripts utilitarios em maquina Windows/Linux x64, execute o Bun apenas em sessao isolada sem alterar `package.json`, `package-lock.json` ou os scripts orquestradores do ecossistema.
3. **Economia de Dependencias (`createRequire`):** A resolucao dinamica de pacotes compartilhados entre `fulltime-core` e os satelites depende do comportamento padrao do Node.js/NPM (`file:../fulltime-core`).

---

## Conceitos Relacionados no Glossario
- Consulte as definicoes conceituais (**O que e e o que significa**) em [16 - Glossario de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **02. Heranca Modular | 03. Guardrails Automatizados | 20. Provisao Multiplataforma Sem Privilegios**.
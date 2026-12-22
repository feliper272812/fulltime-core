# 15 — Desempenho, Eficiência e Otimização (Performance & Optimization)

**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## Diagrama de Fluxo de Desempenho em Camadas

```mermaid
flowchart LR
    Cliente["Navegador / Dispositivo Móvel<br/>Cache HTTP + FTDomBus (Ouvinte Único)"] -->|HTTP / Keep-Alive| Nginx["Nginx Reverse Proxy (8080)<br/>Entrega Estática em C + Failover"]
    Nginx -->|Porta 3001| N1["Node.js Instância 1 (3001)<br/>FullTimeServer + Partials"]
    Nginx -->|Porta 3002| N2["Node.js Instância 2 (3002)<br/>FullTimeServer + Partials"]
    Nginx -->|Porta 3003| N3["Node.js Instância 3 (3003)<br/>FullTimeServer + Partials"]
    Nginx -->|Porta 3004| N4["Node.js Instância 4 (3004)<br/>FullTimeServer + Partials"]
    N1 -->|Pool Persistente 1| MySQL[("MySQL / MariaDB<br/>fulltime_db")]
    N2 -->|Pool Persistente 2| MySQL
    N3 -->|Pool Persistente 3| MySQL
    N4 -->|Pool Persistente 4| MySQL

    style Nginx fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style N1 fill:#339933,stroke:#1b5e20,color:#fff
    style N2 fill:#339933,stroke:#1b5e20,color:#fff
    style N3 fill:#339933,stroke:#1b5e20,color:#fff
    style N4 fill:#339933,stroke:#1b5e20,color:#fff
    style MySQL fill:#00758F,stroke:#003b49,color:#fff,stroke-width:2px
```

---

## 1. Ganho na Camada de Servidor e Rede (Reverse Proxy, Connection Pool & Cache)

* **O que é e o que significa:** Conjunto de técnicas de infraestrutura que evitam sobrecarga do servidor de aplicação, reutilizam conexões de banco de dados e maximizam o reaproveitamento de arquivos estáticos em cache.
* **Como implementamos no FullTime:**
  * **Balanceamento e Contingência via Nginx (Load Balancing & Failover):** Ao posicionar o **Nginx** na frente do Node.js (`upstream` nas portas `3001`–`3004` com `max_fails=3` e `fail_timeout=10s`), arquivos estáticos (`/images`, `/js`, `/css`) são entregues diretamente pelo Nginx em C, aliviando o *event loop* do Node.js para focar apenas nas APIs REST/GraphQL e renderização EJS.
  * **Pool de Conexões MySQL (`mysql2/promise` Connection Pool):** Reutiliza conexões ativas no banco `fulltime_db` em vez de abrir e fechar sockets TCP a cada requisição, reduzindo a latência das consultas CRUD e do PDV para poucos milissegundos.
  * **Resolução Estática em Cascata (`FullTimeServer`):** Centralizar os ativos pesados (logotipos, bibliotecas CSS/JS e partials) no **Hub** (`fulltime-core`) melhora o aproveitamento do cache HTTP do navegador, pois o cliente baixa o mesmo asset uma única vez independentemente do satélite que estiver usando.

---

## 2. Ganho no Frontend e Consumo de Memória (DOM Event Delegation)

* **O que é e o que significa:** Padrão de engenharia de interface que substitui dezenas de ouvintes individuais no DOM por um único observador centralizado na raiz do documento.
* **Como implementamos no FullTime:**
  * **Delegação Única de Eventos (`FTDomBus`):** Substituir dezenas de `addEventListener` individuais e `onclick` inline por um único observador central no `document` (`public/js/ft-dom-events.js`) reduz drasticamente a alocação de memória no navegador — especialmente perceptível em dispositivos móveis como o **Moto g06** ou telas densas como o **PDV** e listas de **Clientes/Produtos** —, além de eliminar vazamentos de memória (*memory leaks*) quando tabelas ou modais são atualizados dinamicamente.

---

## 3. Ganho Operacional e de Engenharia (I/O, Disco e Orquestração)

```mermaid
flowchart LR
    Hub["fulltime-core (Hub)<br/>Partials + Assets Centralizados"] -->|file:../fulltime-core| PDV["fulltime-pdv (Spoke Enxuto)<br/>Baixo Consumo de RAM"]
    Sync["sincronizar_pendrive.ps1<br/>Filtro Seletivo SHA-256"] -->|Pula 1.160+ Idênticos| USB["Pendrive D:\dev<br/>Backup em ~4s"]
    Dev["iniciar_ambiente dev<br/>npx --no-install nodemon"] -->|Reload Cirúrgico| PDV

    style Hub fill:#6f42c1,stroke:#3d1f7a,color:#fff,stroke-width:2px
    style PDV fill:#339933,stroke:#1b5e20,color:#fff
    style Sync fill:#00758F,stroke:#003b49,color:#fff,stroke-width:2px
    style USB fill:#00758F,stroke:#003b49,color:#fff
    style Dev fill:#339933,stroke:#1b5e20,color:#fff
```

* **O que é e o que significa:** Otimizações estruturais que reduzem o tamanho dos processos em execução, poupam ciclos de gravação em disco/flash e aceleram o ciclo de desenvolvimento e backup.
* **Como implementamos no FullTime:**
  * **Redução de Redundância e Peso (`fulltime-pdv` e Partials Centralizados):** Extrair o `fulltime-pdv` como satélite enxuto (apenas 14 arquivos próprios) e eliminar ~900 linhas de partials duplicados reduziu o consumo de RAM por instância Node.js — permitindo rodar o PDV em celulares Android (Termux) sem carregar o peso do ERP inteiro.
  * **Sincronização Seletiva SHA-256 (`sincronizar_pendrive.ps1`):** Em vez de copiar milhares de arquivos cegamente a cada backup no pendrive `D:\dev`, a comparação por tamanho/hash pula mais de **1.150 arquivos idênticos** em ~4 segundos, poupando escrita em memória flash e tempo de espera.
  * **Modo Desenvolvimento Cirúrgico (`npx --no-install nodemon`):** Evita consultas externas ao registro NPM e reinicia apenas a instância ativa ao salvar alterações.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **16. Proxy Reverso, Balanceamento e Contingência 503**.

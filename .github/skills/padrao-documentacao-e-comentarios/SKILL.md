---
name: padrao-documentacao-e-comentarios
description: Padroniza termos tecnicos bilingues (Portugues + Ingles) com explicacao estrutural nos Markdowns e secoes comentadas nos arquivos JS do ecossistema FullTime.
---

# Skill: Padrão de Documentação Bilíngue e Comentários Estruturais

## 1. Regra para Documentação Markdown (`.md`)
Sempre que redigir ou revisar documentação técnica em `Docs/` ou `README.md`:
1. **Formato Bilíngue Obrigatório:** Apresentar o termo em **Português seguido do termo técnico em Inglês entre parênteses** na primeira ocorrência e nos títulos:
   - *Arquitetura Núcleo e Satélites (Hub-and-Spoke)*
   - *Orientação a Objetos (OOP)*
   - *Barramento Central de Eventos no DOM (DOM Event Bus)*
   - *Componentização e Herança de Interface em Cascata (Cascading View Partials)*
   - *Camada Intermediária de Controle (Middleware)*
   - *Controle de Acesso Baseado em Perfis e Permissões (RBAC)*
   - *Contingência de Servidor (Fallback)* e *Teste de Fumaça (Smoke Test)*
2. **Bloco Didático Estrutural:** Para cada pilar arquitetural documentado, incluir obrigatoriamente:
   - **O que é e o que significa:** Definição conceitual clara.
   - **Como implementamos no FullTime:** Mapeamento concreto indicando explicitamente o papel de **Hub** (`fulltime-core`) e **Spokes** (`fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`, `fulltime-node`), arquivos, rotas e guardrails.

## 2. Regra para Comentários Estruturais no Código-Fonte (`.js`)
Todo arquivo JavaScript novo ou refatorado deve organizar seu fluxo em blocos comentados padronizados:
- `// === BIBLIOTECAS E DEPENDÊNCIAS (NODE.JS / CORE) ===`
- `// === CONFIGURAÇÕES E CONSTANTES ===`
- `// === FUNÇÕES AUXILIARES E REGRAS DE NEGÓCIO ===`
- `// === ROTAS E ENDPOINTS (HTTP / API) ===`
- `// === EXPORTAÇÃO DO MÓDULO ===`
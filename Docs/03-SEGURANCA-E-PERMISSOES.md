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

### Ações Granulares Avaliadas
Cada departamento controla 5 ações independentes:
* `visualizar` (`pode_visualizar`)
* `criar` (`pode_criar`)
* `editar` (`pode_editar`)
* `excluir` (`pode_excluir`)
* `exportar` (`pode_exportar`)

---

## 2. Isolamento do Módulo Retaguarda

O departamento **`retaguarda`** atua como barreira unificada entre a operação (PDV, Apps, consultas rápidas) e a gestão administrativa:

* **No `fulltime-apps` (`nav-sistema.ejs`):** O link **Retaguarda** só é renderizado na barra superior quando `temPermissao('retaguarda', 'visualizar')` retorna verdadeiro.
* **No `fulltime-ERP` e `fulltime-node` (`navbar.ejs`):** O menu dropdown **Retaguarda** agrupa os sub-módulos administrativos (`Usuários & Permissões`, `Empresa` e `Créditos`), exibindo cada item somente se o usuário possuir permissão individual para aquele departamento.
* **Proteção no Backend (`/retaguarda`):** A rota `/retaguarda` registrada em `FullTimeServer` exige `exigirPermissao('retaguarda', 'visualizar')`, impedindo o acesso direto via URL por usuários não autorizados e redirecionando para o primeiro submódulo autorizado.

---

## 3. Segurança de Sessão e Credenciais

* **Senhas:** Armazenadas exclusivamente como *hash* criptográfico (`senha_hash` via `scrypt` em `password-utils.js`), com migração automática e remoção da coluna legada `senha` na inicialização do banco.
* **Sessão Persistente:** Gerenciada pelo `express-mysql-session` (`tabela express_sessions`) com cookies `HttpOnly`, `SameSite=lax` e segredo gerado automaticamente em `data/session-secret`.
* **Sanitização de Logs:** Cabeçalhos `authorization`, `cookie` e o campo `req.body.senha` são automaticamente mascarados como `[OCULTO]` pelo Pino Logger.

# 04 — Orquestração de Ambiente, Parametrização e Isolamento de PIDs

**Projeto:** FullTime Core (`fulltime-core`)  
**Autor:** Felipe Rodrigues — FullTime Technology (2026)

---

## 1. Orquestradores Unificados na Raiz (`C:\Projetos`)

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

Durante a inicialização, o script consulta as empresas cadastradas na tabela `empresa` do MySQL, permite selecionar a empresa ativa para aquela sessão (com *timeout* automático de 6 segundos mantendo a atual) e sincroniza o `EMPRESA_ATIVA_ID` diretamente no arquivo `.env` local.

---

## 3. Blindagem e Isolamento de Processos (PIDs)

Para garantir convivência segura com outros servidores Node.js, Nginx ou MySQL instalados no host, o encerramento (`parar_ambiente.bat`) aplica três camadas de verificação antes de enviar qualquer sinal de término:

1. **Node.js:** Verifica via WMI (`Win32_Process`) se a `CommandLine` contém o caminho exato da pasta do projeto alvo (`fulltime-node`, `fulltime-ERP` ou `fulltime-apps`). Processos externos são ignorados.
2. **Nginx:** Valida se o `ExecutablePath` pertence estritamente a `C:\Projetos\nginx\nginx.exe` utilizando `conf/nginx.conf` ou `conf/nginx-runtime.conf`.
3. **MySQL Portátil:** Valida se o `ExecutablePath` corresponde exatamente a `C:\Projetos\mysql\bin\mysqld.exe` antes de solicitar desligamento gracioso via `mysqladmin shutdown`.

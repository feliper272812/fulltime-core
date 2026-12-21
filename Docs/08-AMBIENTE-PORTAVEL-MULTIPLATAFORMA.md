<!-- ARQUIVO: fulltime-core/Docs/08-AMBIENTE-PORTAVEL-MULTIPLATAFORMA.md | Autor: Felipe Rodrigues - FullTime Technology (2026) -->
# 08 - Ambiente Portátil Multiplataforma (Windows, Linux e Android Termux)

## 1. Estrutura de Diretórios Portátil (Zero Permissão Admin)
Todo o ecossistema opera a partir de uma raiz relativa (`C:\Projetos`, `D:\dev` no pendrive ou `~/projetos` no Linux/Termux), detectada dinamicamente pelos orquestradores:
- **Windows:** `%~dp0` (`detectar_ambiente.bat`) e `$PSScriptRoot` (`detectar_ambiente.ps1`) injetam `nodejs`, `mysql\bin`, `nginx` e `PortableGit\cmd` apenas na sessão atual.
- **Linux (Debian/MATE) & Android (Termux):** `BASH_SOURCE` (`detectar_ambiente.sh`) resolve o ponto de montagem real e localiza os binários portáteis ou nativos (`$PREFIX/bin`).

## 2. Comandos dos Orquestradores Unificados
Os scripts da raiz aceitam modo (`prod` ou `dev`), produto (`erp`, `apps`, `node`) e número de instâncias (`1`, `2`, `4`):
- **Windows:** `iniciar_ambiente.bat dev erp 2` | `parar_ambiente.bat`
- **Linux / Termux:** `./iniciar_ambiente.sh dev node 2` | `./parar_ambiente.sh`

## 3. Roteiro de Testes nas 3 Plataformas

### 3.1. Windows (PC / Pendrive `D:\dev`)
1. Validar binários e versões: `powershell -File validar_ambiente.ps1`
2. Auditar regras arquiteturais: `auditar_sistema.bat` (deve retornar **0 apontamentos**)
3. Iniciar ambiente e rodar teste de fumaça: `iniciar_ambiente.bat` -> `testar_smoke.bat` (valida `/`, `/llms.txt`, `/503.html`, `/usuarios` e `/api/graphql`)
4. Sincronizar alterações com pendrive (excluindo `node_modules`): `sincronizar_pendrive.bat`

### 3.2. Linux (Debian / MATE)
1. Acessar montagem do pendrive ou pasta local e validar ambiente: `bash validar_ambiente.sh`
2. Iniciar ambiente: `./iniciar_ambiente.sh`
3. Testar contingência Nginx (`503.html`): parar o Node (`pkill -f "node.*server.js"`) mantendo o Nginx ativo e acessar `http://127.0.0.1:8080` para confirmar a exibição de `503.html`.
4. Encerrar tudo: `./parar_ambiente.sh`

### 3.3. Android (Termux no Moto g06)
1. Executar sempre com prefixo `./` na pasta do projeto (`./iniciar_ambiente.sh` e `./parar_ambiente.sh`).
2. Criar symlinks globais em `$PREFIX/bin` para acesso de qualquer diretório e via **Termux:Widget**:
   - `ln -sf ~/projetos/iniciar_ambiente.sh $PREFIX/bin/iniciar_ambiente`
   - `ln -sf ~/projetos/parar_ambiente.sh $PREFIX/bin/parar_ambiente`
3. Limpar arquivos temporários (`rm -f ~/storage/downloads/usuarios_backup.sql`).

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **17. Autodeteção Dinâmica | 18. Empacotamento Portátil e Releases | 19. Sincronização SHA-256 | 20. Provisão Multiplataforma**.

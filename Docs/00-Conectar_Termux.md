<!-- =========================================================
  ARQUIVO: Docs/00-Conectar_Termux.md
  DESCRIÇÃO: Manual Multiplataforma (Windows e Linux) de Conexão Remota -> Smartphone (Termux via Hotspot, SSH e VS Code)
  TECNOLOGIAS: Android (Termux), Linux (Debian/MATE), Windows PowerShell, OpenSSH, VS Code Remote-SSH
  AUTOR: Felipe Rodrigues - FullTime Technology (2026)
========================================================= -->

# Manual de Conexão Remota: PC (Windows & Linux) → Smartphone (Termux via SSH & VS Code)

Este guia documenta o fluxo completo para acessar, transferir código e editar projetos no **Termux (Android)** diretamente pelo **Terminal** ou **Visual Studio Code** em computadores **Windows** ou **Linux (Debian/MATE)**, utilizando o **Ponto de Acesso Wi-Fi (Hotspot)** do próprio smartphone para evitar bloqueios de rede (*Client Isolation*).

---

## 1. Preparação no Smartphone (Android / Termux)

### 1.1. Evitar suspensão do Termux pelo Android
1. Nas configurações do Android, acesse **Configurações > Apps > Termux > Uso de bateria do app** e selecione **Sem restrições** (*Não otimizar*).
2. Ative o **Ponto de acesso Wi-Fi (Hotspot)** no smartphone.

### 1.2. Instalar, atualizar e iniciar o servidor SSH
Abra o Termux e execute:

```bash
pkg update && pkg upgrade -y
pkg install openssh -y
passwd
termux-wake-lock
sshd
```

* **`pkg upgrade -y`:** Sincroniza as bibliotecas base (evita o erro `CANNOT LINK EXECUTABLE: library "libcrypto.so.4" not found` causado por divergência entre OpenSSL e OpenSSH).
* **`passwd`:** Define a senha de acesso remoto (os caracteres não aparecem durante a digitação).
* **`termux-wake-lock`:** Mantém a CPU e o Wi-Fi ativos mesmo com a tela apagada.
* **`sshd`:** Inicia o servidor SSH em segundo plano na porta padrão **`8022`**.

### 1.3. Validar usuário e status do serviço
No Termux, execute:

```bash
whoami
pgrep -a sshd
```

* **`whoami`:** Retorna o usuário do Termux (ex.: `u0_a273`).
* **`pgrep -a sshd`:** Se retornar o número do PID (ex.: `30522 sshd`), o servidor está ativo.

> **Nota sobre descoberta de IP no Android recente:** Comandos como `ifconfig` e `ip -4 addr` podem retornar `Permission denied` por bloqueio do kernel Android sem root. Para descobrir o IP diretamente pelo Termux via Python, use:
> ```bash
> python -c "import socket; s=socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(('8.8.8.8', 80)); print(s.getsockname()[0]); s.close()"
> ```

---

## 2. Conexão via Terminal no PC (Windows ou Linux)

Conecte o computador na **rede Wi-Fi criada pelo Hotspot** do smartphone e siga o passo correspondente ao seu sistema operacional:

### 2.1. No Linux (Debian / MATE)
1. Abra o terminal e descubra o IP do **Gateway Padrão** (que é o IP do smartphone no Hotspot):
   ```bash
   ip route | grep default
   ```
   *(Exemplo de saída: `default via 10.33.178.70 dev wlp2s0 ...` → o IP do celular é `10.33.178.70`).*
2. Conecte via SSH na porta **`8022`**:
   ```bash
   ssh -p 8022 u0_a273@10.33.178.70
   ```

### 2.2. No Windows (PowerShell ou CMD)
1. Abra o PowerShell e descubra o **Gateway Padrão**:
   ```powershell
   ipconfig | findstr /i "Gateway"
   ```
2. Conecte via SSH na porta **`8022`**:
   ```powershell
   ssh -p 8022 u0_a273@10.33.178.70
   ```

> **Primeira conexão (ambos os sistemas):** Digite **`yes`** quando questionado sobre a chave `ED25519` e informe a senha definida no `passwd`.

---

## 3. Conexão pelo VS Code (Remote - SSH — Windows & Linux)

1. No VS Code do PC, instale a extensão oficial **Remote - SSH** (`ms-vscode-remote.remote-ssh`).
2. Pressione **`F1`** (ou `Ctrl + Shift + P`) e selecione **`Remote-SSH: Connect to Host...`**.
3. Clique em **`+ Add New SSH Host...`** e informe:
   ```text
   ssh -p 8022 u0_a273@10.33.178.70
   ```
4. Salve no arquivo padrão sugerido:
   * **Linux:** `~/.ssh/config`
   * **Windows:** `C:\Users\<SeuUsuario>\.ssh\config`
5. Clique em **Connect**, selecione a plataforma **Linux** e digite sua senha do Termux.
6. Após conectar, clique em **Open Folder** para abrir a pasta `~` do smartphone.

---

## 4. Transferência Rápida de Projetos (Sem `node_modules` e `.git`)

Para enviar os projetos leves do PC para o Termux sem baixar histórico pesado do GitHub:

* **A partir do Linux:**
  ```bash
  cd ~/Projetos
  tar --exclude="node_modules" --exclude=".git" --exclude="Docs" -czf - fulltime-core fulltime-apps | ssh -p 8022 u0_a273@10.33.178.70 "tar -xzf - -C ~"
  ```
* **A partir do Windows (PowerShell):**
  ```powershell
  cd C:\Projetos
  tar --exclude="node_modules" --exclude=".git" --exclude="Docs" -czf - fulltime-core fulltime-apps | ssh -p 8022 u0_a273@10.33.178.70 "tar -xzf - -C ~"
  ```

---

## 5. Solução de Problemas Comuns (Troubleshooting)

| Sintoma / Erro | Causa Provável | Solução |
| :--- | :--- | :--- |
| **`Connection timed out`** | Sub-redes isoladas ou Android hibernou o Termux. | Usar o **Hotspot do celular**, rodar `termux-wake-lock` + `sshd` no Termux e conferir se o IP do Gateway mudou. |
| **`libcrypto.so.4 not found`** | Pacotes `openssl` e `openssh` desatualizados entre si. | Executar `pkg upgrade -y` e `pkg reinstall openssl openssh -y` no Termux. |
| **`Permission denied` no `ifconfig` / `ip` (Android)** | Restrição de socket netlink nas versões recentes do Android. | Obter o IP via `ip route | grep default` (Linux), `ipconfig | findstr /i "Gateway"` (Windows) ou socket UDP Python no Termux. |
| **`REMOTE HOST IDENTIFICATION HAS CHANGED`** | O Hotspot gerou um IP já registrado anteriormente no `known_hosts`. | Remover a chave antiga no PC com `ssh-keygen -R [IP_ANTIGO]:8022`. |

---

## 6. Encerramento Seguro (Economia de Bateria)

Ao finalizar o trabalho remoto no Termux, encerre o servidor SSH e libere o bloqueio de suspensão:

```bash
pkill -f sshd
termux-wake-unlock
```

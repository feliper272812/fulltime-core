<!-- ARQUIVO: fulltime-core/Docs/09-AMBIENTE-IDE-VSCODE-E-IA.md | Autor: Felipe Rodrigues - FullTime Technology (2026) -->
# 09 - IDE Portátil (VS Code) e Ferramentas de IA Gratuitas

## 1. Modo Portátil do VS Code (Sem Administrador)
1. Criar a pasta `data/` dentro do diretório do VS Code extraído (ou usar `--user-data-dir` e `--extensions-dir` apontando para o pendrive, ex.: `D:\dev\aa-Felipe\.vscode`).
2. Configurar `git.path` relativo em `.vscode/settings.json` apontando para o `PortableGit\cmd\git.exe` e injetar o `PATH` via `terminal.integrated.env.windows`.

## 2. Extensões Base e Assistentes de IA Gratuitos
- **Autocompletar / Chat na IDE:** **Continue** (conectado à API gratuita do Google AI Studio / Gemini) e **GitHub Copilot Free**.
- **Agentes Multi-arquivo / MCP:** **Cline** (configurado com `.clinerules` e `.vscode/mcp.json` usando provedores gratuitos como Google Gemini ou Groq).
- **Terminal Multiplataforma (Windows / Linux / Android Termux):** **Aider** (`aider --model gemini/gemini-2.5-flash`) para refatoração e commits assistidos direto no terminal.
- **Backup de Extensões:** Exportar lista com `code --list-extensions > extensoes.txt` e restaurar via script portátil.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **12. Experiência para Agentes IA (AX) | 13. Governança IA Unificada e Economia de Tokens**.

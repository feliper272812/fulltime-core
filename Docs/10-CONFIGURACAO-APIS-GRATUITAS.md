<!-- ARQUIVO: fulltime-core/Docs/10-CONFIGURACAO-APIS-GRATUITAS.md | Autor: Felipe Rodrigues - FullTime Technology (2026) -->
# 10 - Configuração de APIs Gratuitas e Segurança de Chaves

## 1. Provedores de IA com Plano Gratuito Recomendados
- **Google AI Studio (Gemini API):** Chave gratuita via `https://google.com` (`GEMINI_API_KEY`) para uso no Continue, Cline e Aider.
- **Groq Cloud:** Inferência ultrarrápida gratuita (`GROQ_API_KEY`) ideal para autocompletar e revisão rápida.
- **GitHub Models / Copilot Free:** Integração nativa no VS Code usando sua conta GitHub sem custo.

## 2. Segurança de Credenciais no Repositório e Pendrive
1. **Nunca versionar chaves reais:** Os arquivos `.env` e `config.json` estão bloqueados no `.gitignore`.
2. **Modelo Padrão (`config.example.json`):** Manter apenas placeholders (`"geminiApiKey": "COLE_SUA_CHAVE_AQUI"`) nos repositórios e copiar localmente para `config.json` ou `.env`.
3. **Sincronização Segura:** Ao espelhar para o pendrive, utilizar `sincronizar_pendrive.bat -SemEnv` sempre que compartilhar o diretório.
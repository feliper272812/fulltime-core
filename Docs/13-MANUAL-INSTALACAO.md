# 13 - Manual Completo de Instalação (Installation Guide)
**Autor:** Felipe Rodrigues - FullTime Technology (2026)

## 1. Windows (Portátil sem Privilégios de Administrador)
1. Extrair binários portáteis em  nodejs/, mysql/ e  nginx/ na mesma raiz dos repositórios (C:\Projetos ou D:\dev).
2. Executar powershell -File validar_ambiente.ps1 para validar executáveis e configurar .vscode/settings.json.
3. Iniciar o ecossistema com .\iniciar_ambiente.bat novo e acessar http://localhost:8080.

## 2. Linux (Debian / Ubuntu / MATE)
1. Validar ambiente: bash validar_ambiente.sh.
2. Iniciar servidor e proxy reverso Nginx: ./iniciar_ambiente.sh novo (ou ./iniciar_ambiente.sh pdv).

## 3. Android (Termux)
1. Executar sempre com prefixo ./ na raiz do projeto: ./iniciar_ambiente.sh e ./parar_ambiente.sh.
2. Criar atalhos globais: ln -sf ~/projetos/iniciar_ambiente.sh $PREFIX/bin/iniciar_ambiente.

---

## 🔗 Conceitos Relacionados no Glossário
- Consulte as definições conceituais (**O que é e o que significa**) em [16 — Glossário de Conceitos e Recursos](./16-GLOSSARIO-CONCEITOS-E-RECURSOS.md): **09. Multi-Empresa e Marca Branca | 18. Empacotamento Portátil e GitHub Releases**.

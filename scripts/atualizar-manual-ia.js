/* =========================================================
   ARQUIVO: fulltime-core/scripts/atualizar-manual-ia.js
   DESCRIÇÃO: Gerador incremental do catálogo oficial Docs/20-MANUAL-SKILLS-MCPS.md
   TECNOLOGIAS: Node.js (CommonJS), FileSystem (fs/path), Markdown
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const skillsDir = path.join(rootDir, '.github', 'skills');
const mcpPath = path.join(rootDir, '.vscode', 'mcp.json');
const outFile = path.join(rootDir, 'Docs', 'MANUAL-SKILLS-MCPS.md');

function extrairMetadadosSkill(skillMdPath, folderName) {
  const raw = fs.readFileSync(skillMdPath, 'utf8').replace(/^\uFEFF/, '');
  let nome = folderName;
  let descricao = 'Skill personalizada do ecossistema FullTime.';
  const fmMatch = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (fmMatch) {
    const fm = fmMatch[1];
    const nameMatch = fm.match(/^name:\s*(.+)$/m);
    const descMatch = fm.match(/^description:\s*["']?(.+?)["']?$/m);
    if (nameMatch) nome = nameMatch[1].trim();
    if (descMatch) descricao = descMatch[1].trim();
  }
  return { pasta: folderName, nome, descricao, caminho: `.github/skills/${folderName}/SKILL.md` };
}

function listarSkills() {
  if (!fs.existsSync(skillsDir)) return [];
  return fs.readdirSync(skillsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(skillsDir, e.name, 'SKILL.md')))
    .map((e) => extrairMetadadosSkill(path.join(skillsDir, e.name, 'SKILL.md'), e.name))
    .sort((a, b) => a.pasta.localeCompare(b.pasta));
}

function listarMcps() {
  if (!fs.existsSync(mcpPath)) return [];
  const json = JSON.parse(fs.readFileSync(mcpPath, 'utf8').replace(/^\uFEFF/, ''));
  const servers = json.servers || json.mcpServers || {};
  return Object.entries(servers).map(([nome, cfg]) => ({
    nome,
    comando: `${cfg.command || ''} ${(cfg.args || []).join(' ')}`.trim()
  }));
}

function gerarManual() {
  const skills = listarSkills();
  const mcps = listarMcps();
  const bt = String.fromCharCode(96);
  const linhas = [
    '# Manual de Agent Skills e Servidores MCP (Hub `@fulltime/core`)',
    '',
    '**Projeto:** Ecossistema FullTime Technology (`fulltime-core`, `fulltime-node`, `fulltime-ERP`, `fulltime-apps`, `fulltime-pdv`)  ',
    '**Autor:** Felipe Rodrigues — FullTime Technology (2026)',
    '',
    `> **Catálogo Sincronizado:** **${skills.length} Agent Skills ativas** em ${bt}.github/skills/${bt} e **${mcps.length} Servidores MCP** em ${bt}.vscode/mcp.json${bt}.`,
    '',
    '---',
    '',
    '## 1. Catálogo Oficial de Agent Skills',
    '',
    '| Skill | Caminho | Descrição / Objetivo |',
    '| :--- | :--- | :--- |',
    ...skills.map((s) => `| **${s.pasta}** | ${bt}${s.caminho}${bt} | ${s.descricao.replace(/\|/g, '\\|')} |`),
    '',
    '---',
    '',
    '## 2. Servidores MCP Configurados (`.vscode/mcp.json`)',
    '',
    '| Servidor MCP | Comando Portável |',
    '| :--- | :--- |',
    ...mcps.map((m) => `| **${m.nome}** | ${bt}${m.comando}${bt} |`),
    '',
    '---',
    '',
    '## 3. Como Atualizar Este Catálogo',
    `Execute ${bt}node fulltime-core/scripts/atualizar-manual-ia.js${bt} sempre que adicionar ou alterar skills e MCPs.`
  ];
  fs.writeFileSync(outFile, linhas.join('\n') + '\n', 'utf8');
  console.log(`[OK] Docs/20-MANUAL-SKILLS-MCPS.md atualizado (${skills.length} skills, ${mcps.length} MCPs).`);
}

gerarManual();
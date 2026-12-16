// =========================================================
// ARQUIVO: fulltime-core/scripts/novo-modulo.js
// GERADOR CLI DE MODULO CRUD PADRAO FULLTIME (OOP + RBAC)
// Tecnologias: Node.js (FS, Path) - Zero Dependencias
// Autor: Felipe Rodrigues - FullTime Technology (2026)
// =========================================================
const fs = require('fs');
const path = require('path');

const modulo = (process.argv[2] || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
const projeto = process.argv[3] || 'fulltime-ERP';

if (!modulo) {
  console.log('Uso: node scripts/novo-modulo.js <nome_modulo> [projeto]');
  process.exit(1);
}

const baseDir = path.resolve(__dirname, '..', '..', projeto);
if (!fs.existsSync(baseDir)) {
  console.error(`Projeto nao encontrado: ${baseDir}`);
  process.exit(1);
}

const schemaFile = path.join(baseDir, 'private', 'js', `${modulo}-schema.js`);
const routeFile = path.join(baseDir, 'routes', `${modulo}.js`);

if (!fs.existsSync(schemaFile)) {
  fs.writeFileSync(schemaFile, `// ARQUIVO: ${projeto}/private/js/${modulo}-schema.js\n// Autor: Felipe Rodrigues - FullTime Technology (2026)\nconst CREATE_TABLE_${modulo.toUpperCase()}_SQL = \`\nCREATE TABLE IF NOT EXISTS ${modulo} (\n  id INT AUTO_INCREMENT PRIMARY KEY,\n  nome VARCHAR(150) NOT NULL,\n  ativo TINYINT(1) NOT NULL DEFAULT 1,\n  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\`;\nmodule.exports = { CREATE_TABLE_${modulo.toUpperCase()}_SQL };\n`, 'utf8');
}

if (!fs.existsSync(routeFile)) {
  fs.writeFileSync(routeFile, `// ARQUIVO: ${projeto}/routes/${modulo}.js\n// Autor: Felipe Rodrigues - FullTime Technology (2026)\n// === BIBLIOTECAS E DEPENDENCIAS (NODE.JS / CORE) ===\nconst express = require('express');\n// === CONFIGURACOES E CONSTANTES ===\nconst router = express.Router();\n\n// === ROTAS E ENDPOINTS (HTTP / API) ===\nconst { pool } = require('fulltime-core/utils/shared');\nconst { exigirPermissao } = require('fulltime-core/middlewares');\n\nrouter.get('/api/${modulo}', exigirPermissao('${modulo}', 'visualizar'), async (req, res) => {\n  const [rows] = await pool.query('SELECT id, nome, ativo FROM ${modulo} ORDER BY id DESC');\n  res.json(rows);\n});\n\n// === EXPORTACAO DO MODULO ===\nmodule.exports = router;\n`, 'utf8');
}

console.log(`Modulo "${modulo}" gerado em ${projeto}:\n - ${schemaFile}\n - ${routeFile}`);
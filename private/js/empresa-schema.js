const EMPRESA_FULLTIME_PADRAO = Object.freeze({
  id: 1,
  razaoSocial: 'FullTime Technology Ltda',
  nomeFantasia: 'FullTime Technology',
  cnpj: '45.723.174/0001-10',
  telefone: '(51) 3333-3333',
  email: 'contato@fulltime.com.br',
  cidade: 'Canoas',
  uf: 'RS',
  logotipoSistema: '/images/Logotipos/logob-1-transparente.png',
  logotipoTerra: '/images/Logotipos/Terra-Girando2-sem-fundo.gif',
  aboutTitulo: 'Sobre a FullTime Technology',
  aboutSubtitulo: 'Institucional',
  aboutTexto: 'A FullTime Technology desenvolve soluções completas de gestão empresarial, frente de caixa (PDV) e aplicativos corporativos multiplataforma com foco em desempenho, portabilidade e experiência do usuário.',
  aboutLogotipo: '/images/Logotipos/logob-2-fundo-preto.png'
});

const CREATE_EMPRESAS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    razao_social VARCHAR(180) NOT NULL,
    nome_fantasia VARCHAR(140) NOT NULL,
    cnpj VARCHAR(20) NOT NULL,
    telefone VARCHAR(30) DEFAULT '',
    email VARCHAR(140) DEFAULT '',
    cidade VARCHAR(100) DEFAULT '',
    uf VARCHAR(2) DEFAULT '',
    logotipo_sistema VARCHAR(255) DEFAULT '/images/Logotipos/logob-1-transparente.png',
    logotipo_terra VARCHAR(255) DEFAULT '/images/Logotipos/Terra-Girando2-sem-fundo.gif',
    about_titulo VARCHAR(180) DEFAULT 'Sobre a FullTime Technology',
    about_subtitulo VARCHAR(120) DEFAULT 'Institucional',
    about_texto TEXT,
    about_logotipo VARCHAR(255) DEFAULT '/images/Logotipos/logob-2-fundo-preto.png',
    ativa TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_empresas_ativa (ativa)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

async function garantirColunasAdicionais(conexao) {
  const [cols] = await conexao.query('SHOW COLUMNS FROM empresas');
  const existentes = new Set(cols.map((c) => c.Field));
  if (!existentes.has('logotipo_sistema')) await conexao.query("ALTER TABLE empresas ADD COLUMN logotipo_sistema VARCHAR(255) DEFAULT '/images/Logotipos/logob-1-transparente.png' AFTER uf");
  if (!existentes.has('logotipo_terra')) await conexao.query("ALTER TABLE empresas ADD COLUMN logotipo_terra VARCHAR(255) DEFAULT '/images/Logotipos/Terra-Girando2-sem-fundo.gif' AFTER logotipo_sistema");
  if (!existentes.has('about_titulo')) await conexao.query("ALTER TABLE empresas ADD COLUMN about_titulo VARCHAR(180) DEFAULT 'Sobre a FullTime Technology' AFTER logotipo_terra");
  if (!existentes.has('about_subtitulo')) await conexao.query("ALTER TABLE empresas ADD COLUMN about_subtitulo VARCHAR(120) DEFAULT 'Institucional' AFTER about_titulo");
  if (!existentes.has('about_texto')) await conexao.query('ALTER TABLE empresas ADD COLUMN about_texto TEXT AFTER about_subtitulo');
  if (!existentes.has('about_logotipo')) await conexao.query("ALTER TABLE empresas ADD COLUMN about_logotipo VARCHAR(255) DEFAULT '/images/Logotipos/logob-2-fundo-preto.png' AFTER about_texto");
}

async function garantirTabelaEmpresas(conexao) {
  await conexao.query(CREATE_EMPRESAS_TABLE_SQL);
  await garantirColunasAdicionais(conexao);
  const [rowsId1] = await conexao.query('SELECT id, about_texto FROM empresas WHERE id = 1 LIMIT 1');
  if (!rowsId1.length) {
    await conexao.query(
      `INSERT INTO empresas (id, razao_social, nome_fantasia, cnpj, telefone, email, cidade, uf, logotipo_sistema, logotipo_terra, about_titulo, about_subtitulo, about_texto, about_logotipo, ativa) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [EMPRESA_FULLTIME_PADRAO.razaoSocial, EMPRESA_FULLTIME_PADRAO.nomeFantasia, EMPRESA_FULLTIME_PADRAO.cnpj, EMPRESA_FULLTIME_PADRAO.telefone, EMPRESA_FULLTIME_PADRAO.email, EMPRESA_FULLTIME_PADRAO.cidade, EMPRESA_FULLTIME_PADRAO.uf, EMPRESA_FULLTIME_PADRAO.logotipoSistema, EMPRESA_FULLTIME_PADRAO.logotipoTerra, EMPRESA_FULLTIME_PADRAO.aboutTitulo, EMPRESA_FULLTIME_PADRAO.aboutSubtitulo, EMPRESA_FULLTIME_PADRAO.aboutTexto, EMPRESA_FULLTIME_PADRAO.aboutLogotipo]
    );
  } else if (!rowsId1[0].about_texto) {
    await conexao.query('UPDATE empresas SET about_texto = ? WHERE id = 1', [EMPRESA_FULLTIME_PADRAO.aboutTexto]);
  }
  const [ativas] = await conexao.query('SELECT id FROM empresas WHERE ativa = 1 LIMIT 1');
  if (!ativas.length) await conexao.query('UPDATE empresas SET ativa = CASE WHEN id = 1 THEN 1 ELSE 0 END');
}

module.exports = { EMPRESA_FULLTIME_PADRAO, CREATE_EMPRESAS_TABLE_SQL, garantirTabelaEmpresas };
/* =========================================================
  ARQUIVO: fulltime-core/src/FullTimeServer.js
  CLASSE BASE OOP PARA SERVIDORES DO ECOSSISTEMA FULLTIME
  Autor: Felipe Rodrigues - FullTime Technology (2026)
========================================================= */

const path = require('path');
const fs = require('fs');
const { createRequire } = require('module');

class FullTimeServer {
  constructor(options = {}) {
    this.appName = options.appName || 'FullTime Technology';
    this.logPrefix = options.logPrefix || 'fulltime';
    this.rootDir = options.rootDir || process.cwd();
    this.coreDir = path.resolve(__dirname, '..');

    const satNodeModules = path.join(this.rootDir, 'node_modules');
    if (fs.existsSync(satNodeModules)) {
      process.env.NODE_PATH = process.env.NODE_PATH
        ? (satNodeModules + path.delimiter + process.env.NODE_PATH)
        : satNodeModules;
      require('module').Module._initPaths();
    }

    const portExterno = (process.env.PORT || '').trim();
    const envPath = path.join(this.rootDir, '.env');
    if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
      process.loadEnvFile(envPath);
    }

    this.projectRequire = createRequire(path.join(this.rootDir, 'package.json'));
    this.express = this.projectRequire('express');
    this.session = this.projectRequire('express-session');
    this.mysql = this.projectRequire('mysql2/promise');
    this.pino = this.projectRequire('pino');
    this.pinoHttp = this.projectRequire('pino-http');
    this.MySQLStore = this.projectRequire('express-mysql-session')(this.session);

    this.port = Number(options.port || portExterno || process.env.PORT || 3001);
    this.host = options.host || process.env.HOST || '127.0.0.1';
    if (!Number.isInteger(this.port) || this.port < 1 || this.port > 65535) {
      throw new Error(`PORT invÃ¡lida: ${this.port}`);
    }

    const sharedMod = this._requireModulo("private/js/shared");
    this.shared = typeof sharedMod.criarShared === 'function' ? sharedMod.criarShared(this.rootDir) : sharedMod;
    this.passwordUtils = this._requireModulo("private/js/password-utils");
    this.sessionSecretLoader = this._requireModulo("private/js/session-secret");
    this.empresaConfig = this._requireModulo("private/js/empresa-config");
    this.temasConfig = this._requireModulo("private/js/temas-config");
    const permMod = this._requireModulo("middlewares/permissoesMiddleware");
    this.permissoesMiddleware = typeof permMod.criarPermissoesMiddleware === 'function'
      ? permMod.criarPermissoesMiddleware(this.shared.pool)
      : permMod;

    this.app = this.express();
    this.logger = this._criarLogger();
    this._registrarTratadoresGlobais();
  }
  _requireModulo(relPath, opcional = false) {
    const testar = [
      path.join(this.rootDir, relPath),
      path.join(this.rootDir, relPath + '.js'),
      path.join(this.coreDir, relPath),
      path.join(this.coreDir, relPath + '.js')
    ];
    for (const alvo of testar) {
      if (fs.existsSync(alvo) && fs.statSync(alvo).isFile()) return require(alvo);
    }
    if (opcional) return null;
    throw new Error('[FullTimeServer] Modulo obrigatorio nao encontrado: ' + relPath);
  }

  _criarLogger() {
    const logsDir = path.join(this.rootDir, 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    let pinoPrettyDisponivel = false;
    try {
      this.projectRequire.resolve('pino-pretty');
      pinoPrettyDisponivel = true;
    } catch (_) {
      pinoPrettyDisponivel = false;
    }

    const logFileBase = path.join(logsDir, `${this.logPrefix}-${this.port}`);
    const loggerTargets = [
      {
        target: this.projectRequire.resolve('pino-roll'),
        level: process.env.LOG_LEVEL || 'info',
        options: {
          file: logFileBase,
          frequency: 'daily',
          extension: '.log',
          dateFormat: 'yyyy-MM-dd',
          mkdir: true,
          limit: { count: 7 }
        }
      }
    ];

    if (process.env.NODE_ENV !== 'production' && pinoPrettyDisponivel) {
      loggerTargets.push({
        target: this.projectRequire.resolve('pino-pretty'),
        level: process.env.LOG_LEVEL || 'info',
        options: {
          colorize: true,
          singleLine: true,
          translateTime: 'SYS:dd/mm/yyyy HH:MM:ss',
          ignore: 'pid,hostname,port,req,res,responseTime',
          messageFormat: '[{port}] {msg}'
        }
      });
    } else {
      loggerTargets.push({
        target: 'pino/file',
        level: process.env.LOG_LEVEL || 'info',
        options: { destination: 1 }
      });
    }

    return this.pino({
      level: process.env.LOG_LEVEL || 'info',
      base: { port: this.port },
      redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie', 'req.body.senha'],
        censor: '[OCULTO]'
      },
      serializers: {
        req: (req) => ({ method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode })
      },
      transport: { targets: loggerTargets }
    });
  }

  _configurarExpressBase() {
    this.app.use(this.pinoHttp({
      logger: this.logger,
      autoLogging: {
        ignore: (req) => /\.(css|js|png|jpe?g|gif|webp|svg|ico|woff2?|ttf|map)$/i.test(req.url.split('?')[0])
      },
      customSuccessMessage: (req, res, responseTime) =>
        `${req.method} ${req.url} -> ${res.statusCode} (${Math.round(responseTime)}ms)`,
      customErrorMessage: (req, res, err) =>
        `${req.method} ${req.url} -> ${res.statusCode} [ERRO: ${err.message}]`,
      customProps: () => ({ port: this.port })
    }));

    this.app.set('view engine', 'ejs');
    const isProdView = ['prod', 'production'].includes(String(process.env.NODE_ENV || '').toLowerCase());
    this.app.set('view cache', isProdView);
    const vDirs = [path.join(this.rootDir, 'views')];
    if (this.rootDir !== this.coreDir) {
      vDirs.push(path.join(this.coreDir, 'views'));
      const ejs = this.projectRequire('ejs');
      const rootViews = path.join(this.rootDir, 'views');
      const coreViews = path.join(this.coreDir, 'views');
      const acharView = (p) => (p && fs.existsSync(p)) ? p : ((p && fs.existsSync(p + '.ejs')) ? p + '.ejs' : null);
      const ftIncluder = (originalPath, parsedPath) => {
        const direto = acharView(parsedPath);
        if (direto) return { filename: direto };
        const orig = String(originalPath || '');
        const limpo = orig.replace(/^(\.\.?\/)+/, '');
        const candidatos = [path.join(rootViews, limpo), path.join(coreViews, limpo)];
        if (limpo === 'partials/navbar' || limpo === 'partials/nav-sistema') {
          candidatos.push(path.join(rootViews, 'partials', 'navbar-sistema'), path.join(coreViews, 'partials', 'navbar-sistema'));
        }
        if (orig.startsWith('./')) {
          candidatos.push(path.join(rootViews, 'partials', limpo), path.join(coreViews, 'partials', limpo));
        }
        for (const c of candidatos) {
          const achado = acharView(c);
          if (achado) return { filename: achado };
        }
        return parsedPath ? { filename: parsedPath } : undefined;
      };
      this.app.engine('ejs', (filePath, options, callback) => {
        return ejs.renderFile(filePath, options, { includer: ftIncluder, views: vDirs, cache: Boolean(options.cache) }, callback);
      });
    }
    this.app.set('views', vDirs);
    this.app.set('trust proxy', 'loopback');

    this.app.use(this.express.urlencoded({ extended: true, limit: '25mb' }));
    this.app.use(this.express.json({ limit: '25mb' }));
    this.app.use(this.express.static(path.join(this.rootDir, 'public')));
    this.app.use('/imagens', this.express.static(path.join(this.rootDir, 'public', 'images')));
    if (this.rootDir !== this.coreDir) { this.app.use(this.express.static(path.join(this.coreDir, 'public'))); this.app.use('/imagens', this.express.static(path.join(this.coreDir, 'public', 'images'))); this.app.use('/images', this.express.static(path.join(this.rootDir, 'public', 'images'))); this.app.use('/images', this.express.static(path.join(this.coreDir, 'public', 'images'))); }
    this.app.use('/core', this.express.static(path.join(this.coreDir, 'public')));
    this.app.get('/favicon.ico', (_req, res) => {
      const candidatos = [
        path.join(this.rootDir, 'public', 'favicon.ico'),
        path.join(this.rootDir, 'public', 'images', 'icons', 'fulltime_icon.ico'),
        path.join(this.coreDir, 'public', 'images', 'icons', 'fulltime_icon.ico')
      ];
      const encontrado = candidatos.find(arq => fs.existsSync(arq));
      if (encontrado) return res.sendFile(encontrado);
      return res.status(204).end();
    });
  }
  async _migrarSenhasUsuarios(conn) {
    const { hashPassword, isPasswordHash } = this.passwordUtils;
    const [colunas] = await conn.query('SHOW COLUMNS FROM usuarios');
    const nomesColunas = colunas.map(c => c.Field);
    const possuiSenhaLegada = nomesColunas.includes('senha');

    if (!nomesColunas.includes('senha_hash')) {
      await conn.query('ALTER TABLE usuarios ADD COLUMN senha_hash VARCHAR(255) NULL');
    }

    if (possuiSenhaLegada) {
      const [usuarios] = await conn.query('SELECT id, senha, senha_hash FROM usuarios');
      for (const usuario of usuarios) {
        if (isPasswordHash(usuario.senha_hash)) continue;
        if (usuario.senha === null || usuario.senha === undefined) {
          throw new Error(`NÃ£o foi possÃ­vel migrar a senha do usuÃ¡rio ${usuario.id}.`);
        }
        const senhaHash = await hashPassword(String(usuario.senha));
        await conn.execute('UPDATE usuarios SET senha_hash = ? WHERE id = ?', [senhaHash, usuario.id]);
      }
    }

    const [usuariosMigrados] = await conn.query('SELECT id, senha_hash FROM usuarios');
    const senhaInvalida = usuariosMigrados.find(u => !isPasswordHash(u.senha_hash));
    if (senhaInvalida) {
      throw new Error(`A senha do usuÃ¡rio ${senhaInvalida.id} nÃ£o foi migrada corretamente.`);
    }

    if (possuiSenhaLegada) {
      await conn.query('ALTER TABLE usuarios DROP COLUMN senha');
    }
    await conn.query('ALTER TABLE usuarios MODIFY COLUMN senha_hash VARCHAR(255) NOT NULL');
  }

  async _inicializarBancoBase() {
    const { dbConfig, DB_NAME } = this.shared;
    const { CREATE_TABLE_CLIENTES_SQL } = this._requireModulo("private/js/clientes-schema");
    const { CREATE_TABLE_FORNECEDORES_SQL } = this._requireModulo("private/js/fornecedores-schema");
    const { CREATE_TABLE_PRODUTOS_SQL } = this._requireModulo("private/js/produtos-schema");
    const { CREATE_TABLE_ORCAMENTOS_SQL, CREATE_TABLE_ORCAMENTO_ITENS_SQL } = this._requireModulo("private/js/orcamentos-schema");
    const { CREATE_TABLE_ORDENS_SERVICO_SQL } = this._requireModulo("private/js/ordens-servico-schema");

    const conn = await this.mysql.createConnection(dbConfig);
    try {
      await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
      await conn.query(`USE \`${DB_NAME}\`;`);

      await conn.query(`
        CREATE TABLE IF NOT EXISTS usuarios (
          id INT AUTO_INCREMENT PRIMARY KEY,
          usuario VARCHAR(100) NOT NULL UNIQUE,
          senha_hash VARCHAR(255) NOT NULL,
          departamento VARCHAR(100) DEFAULT 'Geral',
          imagem LONGTEXT NULL,
          criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      await this._migrarSenhasUsuarios(conn);

      const [colunasPerfil] = await conn.query("SHOW COLUMNS FROM usuarios LIKE 'perfil'");
      if (colunasPerfil.length === 0) {
        await conn.query("ALTER TABLE usuarios ADD COLUMN perfil ENUM('admin', 'gerente', 'operador', 'custom') NOT NULL DEFAULT 'operador' AFTER departamento");
      }

      await conn.query(`
        CREATE TABLE IF NOT EXISTS usuario_permissoes (
          id INT AUTO_INCREMENT PRIMARY KEY,
          usuario_id INT NOT NULL,
          departamento VARCHAR(50) NOT NULL,
          pode_visualizar TINYINT(1) NOT NULL DEFAULT 1,
          pode_criar TINYINT(1) NOT NULL DEFAULT 0,
          pode_editar TINYINT(1) NOT NULL DEFAULT 0,
          pode_excluir TINYINT(1) NOT NULL DEFAULT 0,
          pode_exportar TINYINT(1) NOT NULL DEFAULT 0,
          criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          CONSTRAINT fk_usuario_permissoes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
          CONSTRAINT uq_usuario_departamento UNIQUE (usuario_id, departamento)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      const [admins] = await conn.query("SELECT COUNT(*) AS total FROM usuarios WHERE perfil = 'admin'");
      if (admins.at(0) && Number(admins.at(0).total) === 0) {
        await conn.query("UPDATE usuarios SET perfil = 'admin' ORDER BY id ASC LIMIT 1");
      }

      await conn.query(`
        CREATE TABLE IF NOT EXISTS clientes_pf (
          id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
          nome_completo VARCHAR(200) NOT NULL,
          cpf CHAR(11) NOT NULL UNIQUE,
          data_nascimento DATE NULL,
          rg VARCHAR(30) NULL,
          sexo VARCHAR(20) NULL,
          telefone VARCHAR(30) NULL,
          celular VARCHAR(30) NULL,
          email VARCHAR(254) NULL,
          cep VARCHAR(9) NULL,
          rua VARCHAR(255) NULL,
          numero VARCHAR(40) NULL,
          bairro VARCHAR(150) NULL,
          cidade VARCHAR(150) NULL,
          estado CHAR(2) NULL,
          observacoes TEXT NULL,
          data_cadastro DATETIME(3) NOT NULL,
          data_alteracao DATETIME(3) NOT NULL,
          INDEX idx_clientes_pf_nome (nome_completo)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
      `);

      await conn.query(CREATE_TABLE_CLIENTES_SQL);
      await conn.query(CREATE_TABLE_FORNECEDORES_SQL);
      await conn.query(CREATE_TABLE_PRODUTOS_SQL);
      await conn.query(CREATE_TABLE_ORCAMENTOS_SQL);
      await conn.query(CREATE_TABLE_ORCAMENTO_ITENS_SQL);
      await conn.query(CREATE_TABLE_ORDENS_SERVICO_SQL);

      const { garantirTabelaMenus } = this._requireModulo('private/js/menu-schema');
      await garantirTabelaMenus(conn);
      const { garantirIndices } = this._requireModulo('private/js/db-indices');
      await garantirIndices(conn);
      await this.onInitDatabase(conn);
    } finally {
      await conn.end();
    }
  }
  async _configurarSessaoELocals() {
    const { dbConfig, DB_NAME, pool } = this.shared;
    const { obterEmpresaAtiva } = this.empresaConfig;
    const { obterTemasAtivos } = this.temasConfig;
    const { carregarPermissoes } = this.permissoesMiddleware;

    const sessionSecret = this.sessionSecretLoader.carregarSessionSecret(
      path.join(this.rootDir, 'data', 'session-secret')
    );
    const sessionMaxAge = Number(process.env.SESSION_MAX_AGE_MS) || (1000 * 60 * 60 * 8);

    const sessionStore = new this.MySQLStore({
      ...dbConfig,
      database: DB_NAME,
      expiration: sessionMaxAge,
      connectionLimit: 5,
      schema: { tableName: 'express_sessions' }
    });
    await sessionStore.onReady();

    this.app.use(this.session({
      name: process.env.SESSION_NAME || 'fulltime.sid',
      secret: process.env.SESSION_SECRET || sessionSecret,
      store: sessionStore,
      resave: process.env.SESSION_RESAVE === 'true',
      saveUninitialized: process.env.SESSION_SAVE_UNINITIALIZED === 'true',
      cookie: {
        maxAge: sessionMaxAge,
        httpOnly: process.env.COOKIE_HTTP_ONLY !== 'false',
        sameSite: process.env.COOKIE_SAME_SITE || 'lax',
        secure: (process.env.COOKIE_SECURE || process.env.SESSION_COOKIE_SECURE) === 'true'
      }
    }));

    this.app.use(async (req, res, next) => {
      try {
        const { obterMenusPorContexto } = this._requireModulo('private/js/menu-config');
        const pastaSat = path.basename(this.rootDir).toLowerCase();
        const modoProjeto = (this.app.locals.navConfig && this.app.locals.navConfig.modo)
          || (pastaSat === 'fulltime-apps' ? 'apps' : (pastaSat === 'fulltime-node' ? 'suite' : (pastaSat === 'fulltime-pdv' ? 'pdv' : 'erp')));

        if (req.query && (req.query.contexto === 'erp' || req.query.contexto === 'apps')) {
          req.session.navContexto = req.query.contexto;
        } else if (/^\/(clientes|fornecedores|produtos|orcamentos|os)(\/|$)/.test(req.path)) {
          req.session.navContexto = 'erp';
        } else if (/^\/(edicoes|markdown-editor|jsonreader5|remover-fundo|video-chat|apresentador|conversor-webm-mp4|pdv)(\/|$)/.test(req.path)) {
          req.session.navContexto = 'apps';
        }

        const contextoAtivo = modoProjeto === 'apps'
          ? 'apps'
          : (modoProjeto === 'erp' ? 'erp' : (modoProjeto === 'pdv' ? 'pdv' : (req.session.navContexto || 'erp')));

        res.locals.usuarioLogado = req.session.usuario || null;
        res.locals.empresa = await obterEmpresaAtiva(pool);
        res.locals.temasSistema = await obterTemasAtivos(pool);
        res.locals.navContextoAtual = contextoAtivo;
        res.locals.menusSistema = await obterMenusPorContexto(pool, { modoProjeto, contextoAtivo });
        next();
      } catch (err) {
        next(err);
      }
    });

    this.app.use(carregarPermissoes);
  }

  _registrarRotasComuns() {
    this.app.use('/', this._requireModulo("routes/index"));
    this.app.use('/creditos', this._requireModulo("routes/creditos"));
    this.app.use('/usuarios', this._requireModulo("routes/usuarios"));
    this.app.use('/empresa', this._requireModulo("routes/empresa"));
    this.app.use('/api/ax', this._requireModulo("routes/axRoutes"));
    this.app.use('/api/search', this._requireModulo("routes/smartSearchRoutes"));
    const { criarGraphqlRouter } = require('../routes/graphqlRoutes');
    this.app.use('/api/graphql', criarGraphqlRouter(this.express, this.shared.pool));
    const { exigirPermissao } = this.permissoesMiddleware;
    this.app.get('/retaguarda', exigirPermissao('retaguarda', 'visualizar'), (req, res) => {
      return res.render('retaguarda/retaguarda', { rotaAtual: '/retaguarda' });
    });
  }

  async onInitDatabase(_conn) {}
  registerRoutes(_app) {}

  async start() {
    this._configurarExpressBase();
    await this._inicializarBancoBase();
    await this._configurarSessaoELocals();
    this._registrarRotasComuns();
    this.registerRoutes(this.app);
    const { notFoundHandler, createGlobalErrorHandler } = this._requireModulo('private/js/error-handler');
    this.app.use(notFoundHandler);
    this.app.use(createGlobalErrorHandler(this.logger));

    return new Promise((resolve) => {
      this.server = this.app.listen(this.port, this.host, () => {
        this.logger.info(`${this.appName} rodando em: http://${this.host}:${this.port}`);
        this.logger.info(`Banco MySQL "${this.shared.DB_NAME}" conectado e pronto!`);
        resolve(this.server);
      });
    });
  }

  _registrarTratadoresGlobais() {
    process.on('uncaughtException', (err) => {
      console.error('[FATAL] ExceÃ§Ã£o nÃ£o tratada na instÃ¢ncia:', err);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason) => {
      console.error('[FATAL] Promise rejeitada sem tratamento:', reason);
      process.exit(1);
    });
  }
}

module.exports = FullTimeServer;


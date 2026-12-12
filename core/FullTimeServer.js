/* =========================================================
   ARQUIVO: core/FullTimeServer.js
   CLASSE BASE OOP PARA SERVIDORES FULLTIME (ERP, APPS E NODE)
   Tecnologias: Node.js, Express 5, MySQL2, EJS, ES6 OOP
   Autor: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const path = require('path');
const { createRequire } = require('module');

class FullTimeServer {
  #raizProjeto;
  #raizCore;
  #modo;
  #porta;
  #app;
  #httpServer;
  #reqProjeto;

  constructor(opcoes = {}) {
    if (!opcoes.raizProjeto) {
      throw new Error('FullTimeServer: "raizProjeto" é obrigatório.');
    }
    this.#raizProjeto = path.resolve(opcoes.raizProjeto);
    this.#raizCore = path.resolve(__dirname, '..');
    this.#modo = String(opcoes.modo || process.env.MODO_SISTEMA || 'node').toLowerCase();
    this.#porta = Number(opcoes.porta || process.env.PORT || 3001);
    this.#reqProjeto = createRequire(path.join(this.#raizProjeto, 'package.json'));

    const express = this.#reqProjeto('express');
    this.#app = express();
    this.#httpServer = null;
  }

  get app() { return this.#app; }
  get modo() { return this.#modo; }
  get porta() { return this.#porta; }
  get raizProjeto() { return this.#raizProjeto; }
  get raizCore() { return this.#raizCore; }

  configurarBase() {
    const express = this.#reqProjeto('express');
    const session = this.#reqProjeto('express-session');
    const MySQLStore = this.#reqProjeto('express-mysql-session')(session);
    const helmet = this.#reqProjeto('helmet');
    const compression = this.#reqProjeto('compression');

    const { dbConfig, pool } = require('../private/js/shared');
    const { obterEmpresaAtiva } = require('../private/js/empresa-config');
    const { obterTemasAtivos } = require('../private/js/temas-config');
    const { carregarPermissoes } = require('../middlewares/permissoesMiddleware');

    this.#app.set('trust proxy', 1);
    this.#app.set('view engine', 'ejs');
    this.#app.set('views', [
      path.join(this.#raizProjeto, 'views'),
      path.join(this.#raizCore, 'views')
    ]);

    this.#app.use(helmet({ contentSecurityPolicy: false }));
    this.#app.use(compression());
    this.#app.use(express.json({ limit: '10mb' }));
    this.#app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    this.#app.use(express.static(path.join(this.#raizProjeto, 'public')));
    this.#app.use(express.static(path.join(this.#raizCore, 'public')));

    const sessionStore = new MySQLStore({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
      database: dbConfig.database,
      createDatabaseTable: true,
      schema: { tableName: 'express_sessions' }
    });

    this.#app.use(session({
      key: process.env.SESSION_NAME || 'fulltime.sid',
      secret: process.env.SESSION_SECRET || 'fulltime-secret-dev',
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: process.env.COOKIE_HTTP_ONLY !== 'false',
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: process.env.COOKIE_SAME_SITE || 'lax',
        maxAge: Number(process.env.SESSION_MAX_AGE_MS || 28800000)
      }
    }));

    this.#app.use(async (req, res, next) => {
      try {
        res.locals.modoSistema = this.#modo;
        res.locals.usuarioLogado = req.session?.usuario || null;
        res.locals.empresa = await obterEmpresaAtiva(pool);
        res.locals.temasSistema = await obterTemasAtivos(pool);
        next();
      } catch (err) {
        next(err);
      }
    });

    this.#app.use(carregarPermissoes);
    return this;
  }

  registrarRota(caminho, router) {
    this.#app.use(caminho, router);
    return this;
  }

  // Método polimórfico para ser sobrescrito pelas subclasses (ERP, Apps, Node)
  registrarRotasEspecificas() {
    // Subclasses implementam suas rotas específicas aqui
  }

  registrarTratamentoErros() {
    this.#app.use((req, res) => {
      res.status(404).send(`Rota não encontrada (${this.#modo.toUpperCase()}): ${req.originalUrl}`);
    });
    this.#app.use((err, req, res, _next) => {
      console.error(`[${this.#modo.toUpperCase()}] Erro:`, err.message);
      res.status(500).send(`Erro interno no servidor (${this.#modo.toUpperCase()}): ${err.message}`);
    });
    return this;
  }

  async iniciar() {
    this.configurarBase();
    this.registrarRotasEspecificas();
    this.registrarTratamentoErros();

    return new Promise((resolve) => {
      this.#httpServer = this.#app.listen(this.#porta, '0.0.0.0', () => {
        console.log(`[FullTime:${this.#modo.toUpperCase()}] Instância OOP ativa na porta ${this.#porta}`);
        resolve(this.#httpServer);
      });

      const encerrar = () => {
        if (this.#httpServer) {
          this.#httpServer.close(() => process.exit(0));
        } else {
          process.exit(0);
        }
      };
      process.once('SIGINT', encerrar);
      process.once('SIGTERM', encerrar);
    });
  }
}

module.exports = { FullTimeServer };
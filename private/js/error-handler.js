/* =========================================================
   ARQUIVO: fulltime-core/private/js/error-handler.js
   DESCRIÇÃO: Padronização de Manipulação de Erros (AppError, asyncHandler e Middlewares Globais)
   TECNOLOGIAS: Node.js (CommonJS), Express 5, MySQL2, Pino, HTML5, Bootstrap 5.3
   TEMAS: Light, Dark, Auto
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const CODIGOS_MYSQL_MAP = {
  ER_DUP_ENTRY: { statusCode: 409, code: 'DB_DUPLICATE', message: 'Registro duplicado já cadastrado no sistema.' },
  ER_NO_REFERENCED_ROW_2: { statusCode: 400, code: 'DB_FOREIGN_KEY', message: 'Referência inválida a registro relacionado.' },
  ER_ROW_IS_REFERENCED_2: { statusCode: 409, code: 'DB_IN_USE', message: 'Este registro está em uso e não pode ser removido.' },
  ECONNREFUSED: { statusCode: 503, code: 'DB_UNAVAILABLE', message: 'Banco de dados temporariamente indisponível.' },
  PROTOCOL_CONNECTION_LOST: { statusCode: 503, code: 'DB_CONNECTION_LOST', message: 'Conexão com o banco de dados perdida.' }
};

class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = Number(statusCode) || 500;
    this.code = String(code || 'INTERNAL_ERROR');
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

function normalizarErro(err) {
  if (err instanceof AppError) return err;
  if (err && err.type === 'entity.parse.failed') {
    return new AppError('Corpo da requisição JSON malformado.', 400, 'INVALID_JSON');
  }
  if (err && err.code && CODIGOS_MYSQL_MAP[err.code]) {
    const mapeado = CODIGOS_MYSQL_MAP[err.code];
    return new AppError(mapeado.message, mapeado.statusCode, mapeado.code);
  }
  const status = Number(err && (err.statusCode || err.status)) || 500;
  const isProd = process.env.NODE_ENV === 'production';
  const msg = (isProd && status >= 500)
    ? 'Erro interno inesperado no servidor.'
    : ((err && err.message) || 'Erro interno inesperado no servidor.');
  return new AppError(msg, status, (err && err.code) || 'INTERNAL_ERROR');
}

function escaparHtml(texto) {
  return String(texto || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderizarHtmlErroFallback(erroNormalizado, rota) {
  const titulo = escaparHtml(`Erro ${erroNormalizado.statusCode}`);
  const codigo = escaparHtml(erroNormalizado.code);
  const mensagem = escaparHtml(erroNormalizado.message);
  const caminho = escaparHtml(rota);

  return `<!DOCTYPE html>
<html lang="pt-BR" data-bs-theme="auto">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${titulo} | FullTime Technology</title>
  <link href="/core/css/bootstrap.min.css" rel="stylesheet">
</head>
<body class="bg-body-tertiary d-flex align-items-center min-vh-100">
  <main class="container">
    <div class="row justify-content-center">
      <div class="col-md-7 col-lg-5">
        <div class="card shadow-sm border-0">
          <div class="card-body p-4 text-center">
            <span class="badge text-bg-danger mb-2">${codigo}</span>
            <h1 class="display-5 fw-bold text-body-emphasis">${erroNormalizado.statusCode}</h1>
            <p class="lead text-body-secondary mb-3">${mensagem}</p>
            <p class="small text-body-secondary mb-4">Rota: <code>${caminho}</code></p>
            <a href="/" class="btn btn-primary">Voltar ao Início</a>
          </div>
        </div>
      </div>
    </div>
  </main>
</body>
</html>`;
}

function notFoundHandler(req, _res, next) {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

function createGlobalErrorHandler(logger) {
  return (err, req, res, next) => {
    if (res.headersSent) return next(err);

    const erro = normalizarErro(err);
    const logPayload = {
      statusCode: erro.statusCode,
      code: erro.code,
      method: req.method,
      url: req.originalUrl,
      stack: err && err.stack
    };

    if (logger && typeof logger.error === 'function') {
      if (erro.statusCode >= 500) logger.error(logPayload, erro.message);
      else if (typeof logger.warn === 'function') logger.warn(logPayload, erro.message);
    }

    const prefereJson = req.originalUrl.startsWith('/api/')
      || req.xhr
      || (req.headers.accept && req.headers.accept.includes('application/json'));

    if (prefereJson) {
      const resposta = { sucesso: false, erro: { codigo: erro.code, mensagem: erro.message } };
      if (erro.details) resposta.erro.detalhes = erro.details;
      return res.status(erro.statusCode).json(resposta);
    }

    res.status(erro.statusCode);
    if (typeof res.render === 'function') {
      return res.render('erro', {
        erro: { statusCode: erro.statusCode, codigo: erro.code, mensagem: erro.message },
        rota: req.originalUrl
      }, (renderErr, html) => {
        if (renderErr) return res.send(renderizarHtmlErroFallback(erro, req.originalUrl));
        return res.send(html);
      });
    }
    return res.send(renderizarHtmlErroFallback(erro, req.originalUrl));
  };
}

module.exports = {
  AppError,
  asyncHandler,
  normalizarErro,
  notFoundHandler,
  createGlobalErrorHandler
};
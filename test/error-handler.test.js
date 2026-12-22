/* =========================================================
   ARQUIVO: fulltime-core/test/error-handler.test.js
   DESCRIÇÃO: Testes unitários e de integração para AppError, asyncHandler e Middlewares Globais
   TECNOLOGIAS: Node.js (node:test), Express 5
   TEMAS: Não aplicável
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const express = require('express');
const {
  AppError,
  asyncHandler,
  notFoundHandler,
  createGlobalErrorHandler
} = require('../private/js/error-handler');

function criarServidorTeste() {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, '../views'));
  const loggerSilencioso = { error: () => {}, warn: () => {} };

  app.get('/api/erro-operacional', (_req, _res, next) => {
    next(new AppError('CNPJ inválido informado.', 422, 'INVALID_CNPJ', { campo: 'cnpj' }));
  });

  app.get('/api/erro-async', asyncHandler(async () => {
    const err = new Error('Duplicate entry');
    err.code = 'ER_DUP_ENTRY';
    throw err;
  }));

  app.get('/pagina-quebrada', asyncHandler(async () => {
    throw new Error('Falha interna sensível');
  }));

  app.use(notFoundHandler);
  app.use(createGlobalErrorHandler(loggerSilencioso));
  return app;
}

test('AppError e GlobalErrorHandler retornam JSON estruturado em rotas /api', async (t) => {
  const app = criarServidorTeste();
  const server = app.listen(0);
  t.after(() => server.close());
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const resOp = await fetch(`${baseUrl}/api/erro-operacional`);
  assert.equal(resOp.status, 422);
  const bodyOp = await resOp.json();
  assert.equal(bodyOp.sucesso, false);
  assert.equal(bodyOp.erro.codigo, 'INVALID_CNPJ');
  assert.deepEqual(bodyOp.erro.detalhes, { campo: 'cnpj' });

  const resDup = await fetch(`${baseUrl}/api/erro-async`);
  assert.equal(resDup.status, 409);
  const bodyDup = await resDup.json();
  assert.equal(bodyDup.erro.codigo, 'DB_DUPLICATE');

  const res404 = await fetch(`${baseUrl}/api/rota-inexistente`);
  assert.equal(res404.status, 404);
  const body404 = await res404.json();
  assert.equal(body404.erro.codigo, 'NOT_FOUND');
});

test('GlobalErrorHandler renderiza HTML Bootstrap 5.3 e oculta stack em produção', async (t) => {
  const envAnterior = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  t.after(() => { process.env.NODE_ENV = envAnterior; });

  const app = criarServidorTeste();
  const server = app.listen(0);
  t.after(() => server.close());
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const resHtml = await fetch(`${baseUrl}/pagina-quebrada`, {
    headers: { Accept: 'text/html' }
  });
  assert.equal(resHtml.status, 500);
  const html = await resHtml.text();
  assert.match(html, /data-bs-theme="auto"/);
  assert.doesNotMatch(html, /Falha interna sensível/);
});
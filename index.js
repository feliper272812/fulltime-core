/* =========================================================
   ARQUIVO: fulltime-core/index.js
   DESCRIÇÃO: Ponto de entrada e exportação pública do núcleo @fulltime/core
   TECNOLOGIAS: Node.js (ES6+), Express.js, MySQL 8.0+
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const FullTimeServer = require("./src/FullTimeServer");
const permissoesMiddleware = require("./middlewares/permissoesMiddleware");
const shared = require("./private/js/shared");
const passwordUtils = require("./private/js/password-utils");
const { AppError, asyncHandler } = require("./private/js/error-handler");
const uiSchemaEngine = require("./private/js/ui-schema-engine");
const dbIndices = require("./private/js/db-indices");
const usuariosSchema = require("./private/js/usuarios-schema");

module.exports = {
  FullTimeServer,
  permissoesMiddleware,
  shared,
  passwordUtils,
  AppError,
  asyncHandler,
  uiSchemaEngine,
  dbIndices,
  usuariosSchema
};
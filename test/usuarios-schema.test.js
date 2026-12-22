/* =========================================================
   ARQUIVO: fulltime-core/test/usuarios-schema.test.js
   DESCRIÇÃO: Testes unitários do USUARIOS_UI_SCHEMA, DDL e exportação em @fulltime/core
   TECNOLOGIAS: Node.js (node:test), CommonJS
   AUTOR: Felipe Rodrigues - FullTime Technology (2026)
   ========================================================= */

const test = require('node:test');
const assert = require('node:assert/strict');
const core = require('../index');

test('usuariosSchema está exportado no contrato @fulltime/core e compila via uiSchemaEngine', () => {
  assert.equal(typeof core.usuariosSchema, 'object');
  const { USUARIOS_UI_SCHEMA, PERFIS_USUARIO, LABELS_DEPARTAMENTOS } = core.usuariosSchema;
  const compilado = core.uiSchemaEngine.compilarUiSchema(USUARIOS_UI_SCHEMA);

  assert.equal(compilado.entidade, 'usuarios');
  assert.equal(compilado.rotaBase, '/usuarios');
  assert.equal(compilado.colunasTab.length, 4);
  assert.equal(compilado.colunasRel.length, 4);
  assert.equal(compilado.camposBusca.length, 3);
  assert.ok(PERFIS_USUARIO.admin && PERFIS_USUARIO.operador);
  assert.equal(LABELS_DEPARTAMENTOS.usuarios, 'Usuários');
});

test('DDL de usuarios e usuario_permissoes possui chaves, índices e idempotência', () => {
  const { CREATE_TABLE_USUARIOS_SQL, CREATE_TABLE_USUARIO_PERMISSOES_SQL } = core.usuariosSchema;
  assert.match(CREATE_TABLE_USUARIOS_SQL, /CREATE TABLE IF NOT EXISTS usuarios/i);
  assert.match(CREATE_TABLE_USUARIOS_SQL, /idx_usuarios_departamento/i);
  assert.match(CREATE_TABLE_USUARIOS_SQL, /idx_usuarios_perfil/i);
  assert.match(CREATE_TABLE_USUARIO_PERMISSOES_SQL, /CREATE TABLE IF NOT EXISTS usuario_permissoes/i);
  assert.match(CREATE_TABLE_USUARIO_PERMISSOES_SQL, /REFERENCES usuarios\(id\) ON DELETE CASCADE/i);
});
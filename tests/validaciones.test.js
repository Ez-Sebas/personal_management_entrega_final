const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validarCorreo,
  validarPassword,
  validarNombre,
  validarCodigo
} = require('../src/utils/validaciones');

test('normaliza el correo antes de persistirlo', () => {
  assert.equal(validarCorreo('  Persona@Ejemplo.com  '), 'persona@ejemplo.com');
});

test('rechaza correo, contraseña, nombre y código inválidos', () => {
  assert.throws(() => validarCorreo('correo-inválido'), { estado: 400 });
  assert.throws(() => validarPassword('sin-numero-A'), { estado: 400 });
  assert.throws(() => validarNombre('  '), { estado: 400 });
  assert.throws(() => validarCodigo('12345'), { estado: 400 });
});

test('acepta los datos mínimos válidos', () => {
  assert.equal(validarPassword('ClaveSegura1'), 'ClaveSegura1');
  assert.equal(validarNombre('Ana María'), 'Ana María');
  assert.equal(validarCodigo('004271'), '004271');
});

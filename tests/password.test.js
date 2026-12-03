const test = require('node:test');
const assert = require('node:assert/strict');
const {
  generarHashPassword,
  verificarPassword,
  generarCodigoVerificacion,
  generarHashToken
} = require('../src/utils/password');

test('guarda un hash scrypt con sal y verifica la contraseña', async () => {
  const password = 'ClaveSegura1';
  const hash = await generarHashPassword(password);

  assert.match(hash, /^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
  assert.notEqual(hash, password);
  assert.equal(await verificarPassword(password, hash), true);
  assert.equal(await verificarPassword('OtraClave2', hash), false);
});

test('genera códigos de seis dígitos y almacena el hash del código', () => {
  const codigo = generarCodigoVerificacion();
  const hash = generarHashToken(codigo);

  assert.match(codigo, /^\d{6}$/);
  assert.match(hash, /^[0-9a-f]{64}$/);
  assert.notEqual(hash, codigo);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  fechaNacimiento,
  numeroTelefono,
  tipoTelefono,
  direccionWeb,
  calcularEdad
} = require('../src/utils/validaciones');

test('rechaza fechas imposibles y futuras', () => {
  assert.throws(() => fechaNacimiento('2024-02-30'), { estado: 400 });
  assert.throws(() => fechaNacimiento('9999-12-31'), { estado: 400 });
});

test('calcula la edad con la fecha local de Colombia', () => {
  const hoy = new Date('2024-03-10T18:00:00.000Z');
  assert.equal(calcularEdad('2000-03-10', hoy), 24);
  assert.equal(calcularEdad('2000-03-11', hoy), 23);
});

test('valida teléfono, tipo y direcciones web', () => {
  assert.equal(numeroTelefono('+573001112233'), '+573001112233');
  assert.throws(() => numeroTelefono('123-456'), { estado: 400 });
  assert.equal(tipoTelefono('Celular'), 'Celular');
  assert.throws(() => tipoTelefono('Fax'), { estado: 400 });
  assert.equal(direccionWeb('https://ejemplo.com/perfil', 'urlPerfil'), 'https://ejemplo.com/perfil');
  assert.throws(() => direccionWeb('javascript:alert(1)', 'urlPerfil'), { estado: 400 });
});

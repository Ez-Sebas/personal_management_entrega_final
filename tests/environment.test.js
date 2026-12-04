const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarConfiguracion } = require('../src/config/environment');

const jwtSecret = 'secreto-de-prueba-con-mas-de-32-caracteres';

test('exige HTTPS para el servicio de gestión fuera del entorno local', () => {
  assert.throws(() => cargarConfiguracion({
    NODE_ENV: 'production',
    JWT_SECRET: jwtSecret,
    PERSONAL_MANAGEMENT_URL: 'http://gestion.example.com'
  }), /debe usar HTTPS/);

  const configuracion = cargarConfiguracion({
    NODE_ENV: 'production',
    JWT_SECRET: jwtSecret,
    PERSONAL_MANAGEMENT_URL: 'https://gestion.example.com'
  });
  assert.equal(configuracion.personalManagement.url, 'https://gestion.example.com');
});

test('permite HTTP únicamente para la dirección local de desarrollo', () => {
  const configuracion = cargarConfiguracion({
    NODE_ENV: 'development',
    JWT_SECRET: jwtSecret,
    PERSONAL_MANAGEMENT_URL: 'http://localhost:3000'
  });
  assert.equal(configuracion.personalManagement.url, 'http://localhost:3000');
});

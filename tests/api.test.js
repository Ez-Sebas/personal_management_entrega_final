const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const crearApp = require('../src/config/app');
const crearAuthMiddleware = require('../src/middleware/authMiddleware');

const secreto = 'secreto-de-prueba-con-mas-de-32-caracteres';

test('protege las rutas API con el JWT de autenticación y deja disponible salud', async t => {
  const configuracion = {
    jwtSecret: secreto,
    corsOrigins: ['http://localhost:8081']
  };
  const app = crearApp({
    configuracion,
    autenticar: crearAuthMiddleware(configuracion),
    controladores: {
      usuario: { async listar(req, res) { return res.status(200).json([]); } },
      telefono: {},
      redSocial: {},
      perfilSocial: {}
    }
  });
  const servidor = http.createServer(app);
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    servidor.close(error => error ? reject(error) : resolve());
  }));
  const base = `http://127.0.0.1:${servidor.address().port}`;

  const salud = await fetch(`${base}/`);
  assert.equal(salud.status, 200);

  const sinToken = await fetch(`${base}/api/usuarios`);
  assert.equal(sinToken.status, 401);

  const token = jwt.sign(
    { email: 'ana@example.com' },
    secreto,
    { algorithm: 'HS256', subject: '8', expiresIn: '1h' }
  );
  const conToken = await fetch(`${base}/api/usuarios`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(conToken.status, 200);
  assert.deepEqual(await conToken.json(), []);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const crearApp = require('../src/config/app');
const crearAuthMiddleware = require('../src/middleware/authMiddleware');

const configuracion = {
  port: 3001,
  jwtSecret: 'secreto-de-prueba-con-mas-de-32-caracteres',
  corsOrigins: ['http://localhost:8081']
};

test('la API responde con JSON uniforme y protege el perfil con Bearer JWT', async t => {
  const controlador = {
    async registro(req, res) {
      return res.status(201).json({ mensaje: 'creada', cuenta: { correo: req.body.correo } });
    },
    async verificar(req, res) {
      return res.status(200).json({ mensaje: 'verificada' });
    },
    async reenviarVerificacion(req, res) {
      return res.status(200).json({ mensaje: 'reenviada' });
    },
    async login(req, res) {
      return res.status(200).json({ token: 'token-de-prueba' });
    },
    async iniciarOAuth(req, res, proveedor) {
      return res.redirect(`https://proveedor.example/${proveedor}`);
    },
    async callbackOAuth(req, res, proveedor) {
      return res.redirect(`https://app.example/${proveedor}`);
    },
    async intercambiarCodigo(req, res) {
      return res.status(200).json({ token: 'token-de-prueba' });
    },
    resultadoOAuth(req, res) {
      return res.status(200).send('resultado');
    },
    async perfil(req, res) {
      return res.status(200).json({ id: req.sesion.id, correo: req.sesion.correo });
    }
  };
  const app = crearApp({
    configuracion,
    controlador,
    autenticar: crearAuthMiddleware(configuracion)
  });
  const servidor = app.listen(0, '127.0.0.1');
  await new Promise(resolve => servidor.once('listening', resolve));
  t.after(() => new Promise((resolve, reject) => {
    servidor.close(error => error ? reject(error) : resolve());
  }));
  const baseUrl = `http://127.0.0.1:${servidor.address().port}`;

  const salud = await fetch(`${baseUrl}/`);
  assert.equal(salud.status, 200);
  assert.equal((await salud.json()).mensaje, 'Microservicio de autenticación activo');

  const registro = await fetch(`${baseUrl}/api/auth/registro`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ correo: 'persona@ejemplo.com' })
  });
  assert.equal(registro.status, 201);

  const sinToken = await fetch(`${baseUrl}/api/auth/perfil`);
  assert.equal(sinToken.status, 401);
  assert.deepEqual(await sinToken.json(), {
    error: 'Se requiere un token Bearer válido',
    detalles: []
  });

  const token = jwt.sign(
    { email: 'persona@ejemplo.com' },
    configuracion.jwtSecret,
    { algorithm: 'HS256', subject: '7', expiresIn: '1h' }
  );
  const perfil = await fetch(`${baseUrl}/api/auth/perfil`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(perfil.status, 200);
  assert.deepEqual(await perfil.json(), { id: '7', correo: 'persona@ejemplo.com' });

  const rutaInexistente = await fetch(`${baseUrl}/no-existe`);
  assert.equal(rutaInexistente.status, 404);
  assert.deepEqual(await rutaInexistente.json(), {
    error: 'Ruta no encontrada',
    detalles: []
  });

  const jsonInvalido = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{'
  });
  assert.equal(jsonInvalido.status, 400);
  assert.deepEqual(await jsonInvalido.json(), {
    error: 'El cuerpo de la solicitud no contiene JSON válido',
    detalles: []
  });
});

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');
const crearApp = require('../src/config/app');
const ReporteController = require('../src/controllers/ReporteController');
const crearAuthMiddleware = require('../src/middleware/authMiddleware');
const crearReporteApp = require('../src/index').crearServidor;

const secreto = 'secreto-de-prueba-con-mas-de-32-caracteres';

test('protege el reporte y responde con el PDF adjunto', async t => {
  const configuracion = {
    jwtSecret: secreto,
    corsOrigins: []
  };
  const controlador = new ReporteController({
    async generar(correo, authorization) {
      assert.equal(correo, 'ana@example.com');
      assert.match(authorization, /^Bearer /);
      return {
        pdf: Buffer.from('%PDF-prueba'),
        nombreArchivo: 'reporte_personas_2026-12-03.pdf'
      };
    }
  });
  const app = crearApp({
    configuracion,
    controlador,
    autenticar: crearAuthMiddleware(configuracion)
  });
  const servidor = http.createServer(app);
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    servidor.close(error => error ? reject(error) : resolve());
  }));
  const url = `http://127.0.0.1:${servidor.address().port}/api/reportes/personas`;

  const sinToken = await fetch(url);
  assert.equal(sinToken.status, 401);

  const token = jwt.sign(
    { email: 'ana@example.com' },
    secreto,
    { algorithm: 'HS256', subject: '7', expiresIn: '1h' }
  );
  const respuesta = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(respuesta.status, 200);
  assert.equal(respuesta.headers.get('content-type'), 'application/pdf');
  assert.equal(
    respuesta.headers.get('content-disposition'),
    'attachment; filename="reporte_personas_2026-12-03.pdf"'
  );
  assert.equal((await respuesta.arrayBuffer()).byteLength, Buffer.byteLength('%PDF-prueba'));
});

test('genera el PDF con los detalles obtenidos de gestión y reenvía el token', async t => {
  const solicitudesGestion = [];
  const gestion = http.createServer((req, res) => {
    solicitudesGestion.push({
      ruta: req.url,
      authorization: req.headers.authorization
    });
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/api/usuarios') {
      return res.end(JSON.stringify([{ id: 12, estado: 1 }]));
    }
    if (req.url === '/api/usuarios/12') {
      return res.end(JSON.stringify({
        id: 12,
        estado: 1,
        nombreCompleto: 'Ana María Rojas',
        fechaNacimiento: '1998-04-15',
        edad: 28,
        ciudadDomicilio: 'Bogotá',
        telefonos: [{
          numeroTelefono: '+573001112233',
          tipoTelefono: 'Celular',
          activo: 0
        }],
        perfilesSociales: [{
          urlPerfil: 'https://red.example/ana',
          redSocial: { nombre: 'Red social' }
        }]
      }));
    }
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
  });
  await new Promise(resolve => gestion.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    gestion.close(error => error ? reject(error) : resolve());
  }));

  const app = crearReporteApp({
    jwtSecret: secreto,
    corsOrigins: [],
    personalManagement: {
      url: `http://127.0.0.1:${gestion.address().port}`,
      timeoutMs: 5000
    }
  });
  const servidor = http.createServer(app);
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    servidor.close(error => error ? reject(error) : resolve());
  }));

  const token = jwt.sign(
    { email: 'ana@example.com' },
    secreto,
    { algorithm: 'HS256', subject: '12', expiresIn: '1h' }
  );
  const respuesta = await fetch(
    `http://127.0.0.1:${servidor.address().port}/api/reportes/personas`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  assert.equal(respuesta.status, 200);
  assert.equal(respuesta.headers.get('content-type'), 'application/pdf');
  const pdf = Buffer.from(await respuesta.arrayBuffer());
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.deepEqual(solicitudesGestion.map(solicitud => solicitud.ruta), [
    '/api/usuarios',
    '/api/usuarios/12'
  ]);
  assert.ok(solicitudesGestion.every(solicitud =>
    solicitud.authorization === `Bearer ${token}`
  ));
});

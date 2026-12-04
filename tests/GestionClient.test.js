const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const GestionClient = require('../src/services/GestionClient');

test('obtiene detalles completos y reenvía el token al servicio de gestión', async t => {
  const autorizaciones = [];
  const servidor = http.createServer((req, res) => {
    autorizaciones.push(req.headers.authorization);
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
        telefonos: [],
        perfilesSociales: []
      }));
    }
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
  });
  await new Promise(resolve => servidor.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve, reject) => {
    servidor.close(error => error ? reject(error) : resolve());
  }));
  const client = new GestionClient({
    personalManagement: {
      url: `http://127.0.0.1:${servidor.address().port}`,
      timeoutMs: 5000
    }
  });

  const personas = await client.obtenerPersonas('Bearer token-de-prueba');

  assert.equal(personas.length, 1);
  assert.equal(personas[0].nombreCompleto, 'Ana María Rojas');
  assert.deepEqual(autorizaciones, ['Bearer token-de-prueba', 'Bearer token-de-prueba']);
});

test('convierte una caída de gestión en un error de dependencia explícito', async () => {
  const client = new GestionClient({
    personalManagement: { url: 'http://localhost:3000', timeoutMs: 1000 }
  }, async () => {
    throw new TypeError('fallo de conexión');
  });

  await assert.rejects(client.obtenerPersonas('Bearer token'), {
    estado: 503,
    message: 'El microservicio de gestión no está disponible'
  });
});

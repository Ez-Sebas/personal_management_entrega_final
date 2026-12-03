const test = require('node:test');
const assert = require('node:assert/strict');
const EventBus = require('../src/utils/EventBus');

test('publica eventos a sus observadores y permite cancelar una suscripción', async () => {
  const eventos = new EventBus();
  const recibidos = [];
  const cancelar = eventos.suscribir('cuenta:registrada', datos => recibidos.push(datos.correo));

  await eventos.publicar('cuenta:registrada', { correo: 'persona@ejemplo.com' });
  cancelar();
  await eventos.publicar('cuenta:registrada', { correo: 'otra@ejemplo.com' });

  assert.deepEqual(recibidos, ['persona@ejemplo.com']);
});

test('propaga errores de los observadores para informar fallas de EmailJS', async () => {
  const eventos = new EventBus();
  eventos.suscribir('cuenta:registrada', async () => {
    throw new Error('falló el envío');
  });

  await assert.rejects(eventos.publicar('cuenta:registrada', {}), /falló el envío/);
});

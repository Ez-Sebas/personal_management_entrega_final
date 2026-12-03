const test = require('node:test');
const assert = require('node:assert/strict');
const RedSocialService = require('../src/services/RedSocialService');

test('responde con conflicto al eliminar una red social relacionada', async () => {
  const servicio = new RedSocialService({
    async eliminar() {
      const error = new Error('foreign key');
      error.code = '23503';
      throw error;
    }
  });

  await assert.rejects(servicio.eliminar(2), {
    estado: 409,
    message: 'No se puede eliminar una red social que tiene perfiles asociados'
  });
});

const test = require('node:test');
const assert = require('node:assert/strict');
const emailjs = require('@emailjs/nodejs');
const EmailService = require('../src/services/EmailService');

test('envía a la plantilla passcode y time con los nombres esperados', async () => {
  const descriptorOriginal = Object.getOwnPropertyDescriptor(emailjs, 'send');
  let llamada;
  Object.defineProperty(emailjs, 'send', {
    configurable: true,
    enumerable: true,
    value: async (...argumentos) => {
      llamada = argumentos;
    }
  });

  try {
    const servicio = new EmailService({
      emailjs: {
        serviceId: 'servicio-prueba',
        templateId: 'plantilla-prueba',
        publicKey: 'clave-publica-prueba',
        privateKey: 'clave-privada-prueba'
      }
    });

    await servicio.enviarCodigoVerificacion({
      correo: 'persona@ejemplo.com',
      nombre: 'Persona',
      codigo: '042781'
    });

    assert.equal(llamada[0], 'servicio-prueba');
    assert.equal(llamada[1], 'plantilla-prueba');
    assert.deepEqual(llamada[2], {
      to_email: 'persona@ejemplo.com',
      nombre: 'Persona',
      passcode: '042781',
      time: 15
    });
  } finally {
    Object.defineProperty(emailjs, 'send', descriptorOriginal);
  }
});

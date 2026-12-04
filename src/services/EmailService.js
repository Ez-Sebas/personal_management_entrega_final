const emailjs = require('@emailjs/nodejs');
const { crearError } = require('../utils/errors');

class EmailService {
  #configuracion;

  constructor(configuracion) {
    this.#configuracion = configuracion;
  }

  async enviarCodigoVerificacion({ correo, nombre, codigo }) {
    const { serviceId, templateId, publicKey, privateKey } = this.#configuracion.emailjs;
    if (!serviceId || !templateId || !publicKey || !privateKey) {
      throw crearError('El envío de correo no está configurado en el servidor', 503);
    }

    try {
      await emailjs.send(
        serviceId,
        templateId,
        { to_email: correo, nombre, passcode: codigo, time: 15 },
        { publicKey, privateKey }
      );
    } catch (error) {
      console.error('EmailJS no pudo enviar el código de verificación:', error.message);
      throw crearError('No se pudo enviar el correo de verificación. Puede solicitar el reenvío.', 502);
    }
  }
}

module.exports = EmailService;

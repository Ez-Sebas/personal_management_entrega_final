const jwt = require('jsonwebtoken');

function emitirJWT(cuenta, configuracion) {
  return jwt.sign(
    { email: cuenta.correo },
    configuracion.jwtSecret,
    {
      algorithm: 'HS256',
      subject: String(cuenta.id),
      expiresIn: configuracion.jwtExpiresIn
    }
  );
}

function verificarJWT(token, secreto) {
  return jwt.verify(token, secreto, { algorithms: ['HS256'] });
}

module.exports = { emitirJWT, verificarJWT };

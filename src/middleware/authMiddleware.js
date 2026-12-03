const jwt = require('jsonwebtoken');
const { crearError } = require('../utils/errors');

function crearAuthMiddleware(configuracion) {
  return function autenticar(req, res, next) {
    const authorization = req.get('authorization') || '';
    const coincidencia = /^Bearer\s+([^\s]+)$/i.exec(authorization);
    if (!coincidencia) {
      return next(crearError('Se requiere un token Bearer válido', 401));
    }

    try {
      const payload = jwt.verify(coincidencia[1], configuracion.jwtSecret, {
        algorithms: ['HS256']
      });
      if (!payload.sub || typeof payload.email !== 'string') {
        throw crearError('El token no contiene los datos de sesión requeridos', 401);
      }
      req.sesion = { id: payload.sub, correo: payload.email };
      return next();
    } catch (error) {
      if (error.estado) {
        return next(error);
      }
      return next(crearError('El token es inválido o expiró', 401));
    }
  };
}

module.exports = crearAuthMiddleware;

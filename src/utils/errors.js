class ErrorAplicacion extends Error {
  constructor(mensaje, estado = 500) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.estado = estado;
  }
}

function crearError(mensaje, estado = 500) {
  return new ErrorAplicacion(mensaje, estado);
}

function envolverAsync(controlador) {
  return (req, res, next) => {
    Promise.resolve(controlador(req, res, next)).catch(next);
  };
}

function manejadorErrores(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const estado = error.type === 'entity.parse.failed'
    ? 400
    : error.type === 'entity.too.large'
      ? 413
      : Number.isInteger(error.estado)
        ? error.estado
        : 500;
  if (estado >= 500) {
    console.error('Error en el microservicio de reportes:', error);
  }

  return res.status(estado).json({
    error: estado >= 500
      ? 'Error interno del servicio'
      : error.type === 'entity.parse.failed'
        ? 'El cuerpo de la solicitud no contiene JSON válido'
        : estado === 413
          ? 'El cuerpo de la solicitud supera el tamaño permitido'
          : error.message
  });
}

module.exports = { crearError, envolverAsync, manejadorErrores };

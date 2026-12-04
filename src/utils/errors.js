class ErrorAplicacion extends Error {
  constructor(mensaje, estado = 500, detalles = []) {
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.estado = estado;
    this.detalles = detalles;
  }
}

function crearError(mensaje, estado = 500, detalles = []) {
  return new ErrorAplicacion(mensaje, estado, detalles);
}

function registrarError(origen, error) {
  console.error(`[${origen}] ${error.message}`);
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

  if (error.code === '23505') {
    return res.status(409).json({
      error: 'El registro ya existe o está duplicado',
      detalles: []
    });
  }

  if (error.code === '23503' || error.code === '23514') {
    return res.status(400).json({
      error: 'Los datos no cumplen las reglas del servicio',
      detalles: []
    });
  }

  const estado = error.type === 'entity.parse.failed'
    ? 400
    : error.type === 'entity.too.large'
      ? 413
      : Number.isInteger(error.estado)
        ? error.estado
        : 500;
  if (estado >= 500) {
    console.error('Error en el microservicio de autenticación:', error);
  }

  return res.status(estado).json({
    error: estado >= 500
      ? 'Error interno del servicio'
      : estado === 400 && error.type === 'entity.parse.failed'
        ? 'El cuerpo de la solicitud no contiene JSON válido'
        : estado === 413
          ? 'El cuerpo de la solicitud supera el tamaño permitido'
          : error.message,
    detalles: error.detalles || []
  });
}

module.exports = {
  ErrorAplicacion,
  crearError,
  registrarError,
  envolverAsync,
  manejadorErrores
};

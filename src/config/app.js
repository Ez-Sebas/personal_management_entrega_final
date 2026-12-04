const express = require('express');
const cors = require('cors');
const reportesRoutes = require('../routes/reportesRoutes');
const { crearError, manejadorErrores } = require('../utils/errors');

function crearApp({ configuracion, controlador, autenticar }) {
  const app = express();
  const origenesPermitidos = new Set(configuracion.corsOrigins);

  app.use(cors({
    origin(origen, callback) {
      if (!origen || origenesPermitidos.has(origen)) {
        return callback(null, true);
      }
      return callback(crearError('El origen no está permitido por CORS', 403));
    },
    methods: ['GET', 'OPTIONS'],
    allowedHeaders: ['Authorization']
  }));
  app.get('/', (req, res) => res.status(200).json({
    mensaje: 'Microservicio de reportes activo'
  }));
  app.use('/api', reportesRoutes(controlador, autenticar));
  app.use((req, res, next) => next(crearError('Ruta no encontrada', 404)));
  app.use(manejadorErrores);
  return app;
}

module.exports = crearApp;

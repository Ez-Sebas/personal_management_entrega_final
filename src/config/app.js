const express = require('express');
const cors = require('cors');
const crearAuthRoutes = require('../routes/authRoutes');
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
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  app.use(express.json({ limit: '16kb' }));

  app.get('/', (req, res) => res.status(200).json({
    mensaje: 'Microservicio de autenticación activo'
  }));
  app.use('/api/auth', crearAuthRoutes(controlador, autenticar));
  app.use((req, res, next) => next(crearError('Ruta no encontrada', 404)));
  app.use(manejadorErrores);

  return app;
}

module.exports = crearApp;

const express = require('express');
const { envolverAsync } = require('../utils/errors');

function reportesRoutes(controlador, autenticar) {
  const router = express.Router();
  router.use(autenticar);
  router.get('/reportes/personas', envolverAsync((req, res) => controlador.personas(req, res)));
  return router;
}

module.exports = reportesRoutes;

const express = require('express');
const { envolverAsync } = require('../utils/errors');

function crearTelefonoRoutes(controlador) {
  const router = express.Router();
  router.get('/usuario/:usuarioId', envolverAsync((req, res) => controlador.listarPorUsuario(req, res)));
  router.get('/', envolverAsync((req, res) => controlador.listar(req, res)));
  router.post('/', envolverAsync((req, res) => controlador.crear(req, res)));
  router.put('/:id', envolverAsync((req, res) => controlador.actualizar(req, res)));
  router.delete('/:id', envolverAsync((req, res) => controlador.eliminar(req, res)));
  return router;
}

module.exports = crearTelefonoRoutes;

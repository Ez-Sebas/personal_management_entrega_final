const express = require('express');
const { envolverAsync } = require('../utils/errors');

function crearUsuarioRoutes(controlador) {
  const router = express.Router();
  router.get('/', envolverAsync((req, res) => controlador.listar(req, res)));
  router.get('/:id', envolverAsync((req, res) => controlador.obtener(req, res)));
  router.post('/', envolverAsync((req, res) => controlador.crear(req, res)));
  router.put('/:id', envolverAsync((req, res) => controlador.actualizar(req, res)));
  router.delete('/:id', envolverAsync((req, res) => controlador.eliminar(req, res)));
  return router;
}

module.exports = crearUsuarioRoutes;

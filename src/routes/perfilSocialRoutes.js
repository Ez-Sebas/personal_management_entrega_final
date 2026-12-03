const express = require('express');
const { envolverAsync } = require('../utils/errors');

function crearPerfilSocialRoutes(controlador) {
  const router = express.Router();
  router.get('/usuario/:usuarioId', envolverAsync((req, res) => controlador.listarPorUsuario(req, res)));
  router.get('/', envolverAsync((req, res) => controlador.listar(req, res)));
  router.post('/', envolverAsync((req, res) => controlador.crear(req, res)));
  router.put('/:redSocialId/:usuarioId', envolverAsync((req, res) => controlador.actualizar(req, res)));
  router.delete('/:redSocialId/:usuarioId', envolverAsync((req, res) => controlador.eliminar(req, res)));
  return router;
}

module.exports = crearPerfilSocialRoutes;

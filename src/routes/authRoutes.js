const express = require('express');
const { envolverAsync } = require('../utils/errors');

function crearAuthRoutes(controlador, autenticar) {
  const router = express.Router();

  router.post('/registro', envolverAsync((req, res) => controlador.registro(req, res)));
  router.post('/verificar', envolverAsync((req, res) => controlador.verificar(req, res)));
  router.post('/reenviar-verificacion', envolverAsync((req, res) => controlador.reenviarVerificacion(req, res)));
  router.post('/login', envolverAsync((req, res) => controlador.login(req, res)));

  router.get('/google', envolverAsync((req, res) => controlador.iniciarOAuth(req, res, 'google')));
  router.get('/google/callback', envolverAsync((req, res) => controlador.callbackOAuth(req, res, 'google')));
  router.get('/facebook', envolverAsync((req, res) => controlador.iniciarOAuth(req, res, 'facebook')));
  router.get('/facebook/callback', envolverAsync((req, res) => controlador.callbackOAuth(req, res, 'facebook')));

  router.post('/oauth/token', envolverAsync((req, res) => controlador.intercambiarCodigo(req, res)));
  router.get('/oauth/resultado', envolverAsync((req, res) => controlador.resultadoOAuth(req, res)));
  router.get('/perfil', autenticar, envolverAsync((req, res) => controlador.perfil(req, res)));

  return router;
}

module.exports = crearAuthRoutes;

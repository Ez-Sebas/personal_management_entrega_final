const express = require('express');
const crearUsuarioRoutes = require('./usuarioRoutes');
const crearTelefonoRoutes = require('./telefonoRoutes');
const crearRedSocialRoutes = require('./redSocialRoutes');
const crearPerfilSocialRoutes = require('./perfilSocialRoutes');

function crearRutas(controladores, autenticar) {
  const router = express.Router();
  router.use(autenticar);
  router.use('/usuarios', crearUsuarioRoutes(controladores.usuario));
  router.use('/telefonos', crearTelefonoRoutes(controladores.telefono));
  router.use('/redes-sociales', crearRedSocialRoutes(controladores.redSocial));
  router.use('/perfiles-sociales', crearPerfilSocialRoutes(controladores.perfilSocial));
  return router;
}

module.exports = crearRutas;

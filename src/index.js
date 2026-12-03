require('dotenv').config();

const { cargarConfiguracion } = require('./config/environment');
const { crearPool, verificarConexion } = require('./config/database');
const crearApp = require('./config/app');
const UsuarioRepository = require('./repositories/UsuarioRepository');
const TelefonoRepository = require('./repositories/TelefonoRepository');
const RedSocialRepository = require('./repositories/RedSocialRepository');
const PerfilSocialRepository = require('./repositories/PerfilSocialRepository');
const UsuarioService = require('./services/UsuarioService');
const TelefonoService = require('./services/TelefonoService');
const RedSocialService = require('./services/RedSocialService');
const PerfilSocialService = require('./services/PerfilSocialService');
const UsuarioController = require('./controllers/UsuarioController');
const TelefonoController = require('./controllers/TelefonoController');
const RedSocialController = require('./controllers/RedSocialController');
const PerfilSocialController = require('./controllers/PerfilSocialController');
const crearAuthMiddleware = require('./middleware/authMiddleware');

async function iniciar() {
  const configuracion = cargarConfiguracion();
  const pool = crearPool(configuracion.databaseUrl);
  const usuarioRepositorio = new UsuarioRepository(pool);
  const telefonoService = new TelefonoService(
    new TelefonoRepository(pool),
    usuarioRepositorio
  );
  const perfilSocialService = new PerfilSocialService(
    new PerfilSocialRepository(pool),
    usuarioRepositorio
  );
  const servicios = {
    usuario: new UsuarioService(usuarioRepositorio, telefonoService, perfilSocialService),
    telefono: telefonoService,
    redSocial: new RedSocialService(new RedSocialRepository(pool)),
    perfilSocial: perfilSocialService
  };
  const controladores = {
    usuario: new UsuarioController(servicios.usuario),
    telefono: new TelefonoController(servicios.telefono),
    redSocial: new RedSocialController(servicios.redSocial),
    perfilSocial: new PerfilSocialController(servicios.perfilSocial)
  };
  const autenticar = crearAuthMiddleware(configuracion);
  const app = crearApp({ configuracion, controladores, autenticar });

  await verificarConexion(pool);
  const servidor = app.listen(configuracion.port, () => {
    console.log(`Microservicio de gestión activo en el puerto ${configuracion.port}`);
  });

  const cerrar = () => {
    servidor.close(error => {
      if (error) {
        console.error('No se pudo cerrar el servidor HTTP correctamente:', error);
        process.exitCode = 1;
      }
      pool.end().catch(errorPool => {
        console.error('No se pudo cerrar el pool de PostgreSQL:', errorPool);
        process.exitCode = 1;
      });
    });
  };

  process.once('SIGINT', cerrar);
  process.once('SIGTERM', cerrar);
}

if (require.main === module) {
  iniciar().catch(error => {
    console.error('No se pudo iniciar el microservicio de gestión:', error);
    process.exitCode = 1;
  });
}

module.exports = { iniciar };

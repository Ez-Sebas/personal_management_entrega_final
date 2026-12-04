require('dotenv').config();

const { cargarConfiguracion } = require('./config/environment');
const { crearPool, verificarConexion } = require('./config/database');
const crearApp = require('./config/app');
const AuthRepository = require('./repositories/AuthRepository');
const AuthService = require('./services/AuthService');
const EmailService = require('./services/EmailService');
const OAuthService = require('./services/OAuthService');
const { GoogleOAuthStrategy, FacebookOAuthStrategy } = require('./services/OAuthStrategies');
const AuthController = require('./controllers/AuthController');
const crearAuthMiddleware = require('./middleware/authMiddleware');
const EventBus = require('./utils/EventBus');

async function iniciar() {
  const configuracion = cargarConfiguracion();
  const pool = crearPool(configuracion.databaseUrl);
  const eventBus = new EventBus();
  const emailService = new EmailService(configuracion);
  const repositorio = new AuthRepository(pool);
  const authService = new AuthService(repositorio, eventBus, configuracion);
  const oauthService = new OAuthService(
    repositorio,
    {
      google: new GoogleOAuthStrategy(configuracion),
      facebook: new FacebookOAuthStrategy(configuracion)
    },
    configuracion
  );
  const controlador = new AuthController(authService, oauthService);
  const autenticar = crearAuthMiddleware(configuracion);
  const app = crearApp({ configuracion, controlador, autenticar });

  eventBus.suscribir(AuthService.EVENTO_CODIGO_VERIFICACION, datos =>
    emailService.enviarCodigoVerificacion(datos)
  );

  await verificarConexion(pool);
  const servidor = app.listen(configuracion.port, () => {
    console.log(`Microservicio de autenticación activo en el puerto ${configuracion.port}`);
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
    console.error('No se pudo iniciar el microservicio de autenticación:', error);
    process.exitCode = 1;
  });
}

module.exports = { iniciar };

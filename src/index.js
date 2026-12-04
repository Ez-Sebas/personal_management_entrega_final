require('dotenv').config();

const { cargarConfiguracion } = require('./config/environment');
const crearApp = require('./config/app');
const crearAuthMiddleware = require('./middleware/authMiddleware');
const GestionClient = require('./services/GestionClient');
const ReporteService = require('./services/ReporteService');
const ReporteController = require('./controllers/ReporteController');

function crearServidor(configuracion) {
  const gestionClient = new GestionClient(configuracion);
  const servicio = new ReporteService(gestionClient);
  const controlador = new ReporteController(servicio);
  const autenticar = crearAuthMiddleware(configuracion);
  return crearApp({ configuracion, controlador, autenticar });
}

function iniciar() {
  const configuracion = cargarConfiguracion();
  const app = crearServidor(configuracion);
  const servidor = app.listen(configuracion.port, () => {
    console.log(`Microservicio de reportes activo en el puerto ${configuracion.port}`);
  });

  const cerrar = () => {
    servidor.close(error => {
      if (error) {
        console.error('No se pudo cerrar el servidor HTTP correctamente:', error);
        process.exitCode = 1;
      }
    });
  };
  process.once('SIGINT', cerrar);
  process.once('SIGTERM', cerrar);
}

if (require.main === module) {
  try {
    iniciar();
  } catch (error) {
    console.error('No se pudo iniciar el microservicio de reportes:', error);
    process.exitCode = 1;
  }
}

module.exports = { crearServidor, iniciar };

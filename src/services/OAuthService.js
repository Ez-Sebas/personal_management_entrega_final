const { crearError, registrarError } = require('../utils/errors');
const {
  generarTokenAleatorio,
  generarHashToken
} = require('../utils/password');
const { emitirJWT } = require('../utils/jwt');
const { validarCorreo, validarNombre } = require('../utils/validaciones');

class OAuthService {
  #repositorio;
  #estrategias;
  #configuracion;

  constructor(repositorio, estrategias, configuracion) {
    this.#repositorio = repositorio;
    this.#estrategias = estrategias;
    this.#configuracion = configuracion;
  }

  async iniciar(proveedor) {
    try {
      const estrategia = this.#obtenerEstrategia(proveedor);
      const state = generarTokenAleatorio();
      const venceEn = new Date(Date.now() + 10 * 60 * 1000);
      await this.#repositorio.crearEstadoOAuth(proveedor, generarHashToken(state), venceEn);
      return estrategia.crearURLAutorizacion(state);
    } catch (error) {
      registrarError('OAuthService.iniciar', error);
      throw error;
    }
  }

  async procesarCallback(proveedor, { code, state, error }) {
    try {
      const estrategia = this.#obtenerEstrategia(proveedor);

      if (error) {
        if (typeof state === 'string') {
          await this.#repositorio.consumirEstadoOAuth(proveedor, generarHashToken(state));
        }
        throw crearError('El ingreso con el proveedor fue cancelado o rechazado', 400);
      }

      if (
        typeof code !== 'string' ||
        code.length > 4096 ||
        typeof state !== 'string' ||
        !/^[0-9a-f]{64}$/.test(state)
      ) {
        throw crearError('La respuesta OAuth está incompleta o es inválida', 400);
      }

      const stateValido = await this.#repositorio.consumirEstadoOAuth(
        proveedor,
        generarHashToken(state)
      );
      if (!stateValido) {
        throw crearError('El parámetro state OAuth es inválido, venció o ya fue utilizado', 401);
      }

      const perfil = await estrategia.obtenerPerfil(code);
      const idProveedor = typeof perfil.idProveedor === 'string'
        ? perfil.idProveedor.trim()
        : '';
      if (!idProveedor || idProveedor.length > 255) {
        throw crearError(`El proveedor ${proveedor} no entregó un identificador válido`, 400);
      }
      perfil.idProveedor = idProveedor;
      perfil.correo = validarCorreo(perfil.correo);
      perfil.nombre = validarNombre(perfil.nombre || perfil.correo);

      const cuenta = await this.#repositorio.crearOVincularCuentaOAuth(perfil);
      const codigo = generarTokenAleatorio();
      const venceEn = new Date(Date.now() + 5 * 60 * 1000);
      await this.#repositorio.crearCodigoOAuth(cuenta.id, generarHashToken(codigo), venceEn);

      const destino = new URL(this.#configuracion.oauth.appRedirectUrl);
      destino.searchParams.set('codigo', codigo);
      return destino.toString();
    } catch (error) {
      registrarError('OAuthService.procesarCallback', error);
      throw error;
    }
  }

  async intercambiarCodigo(codigo) {
    try {
      if (typeof codigo !== 'string' || !/^[0-9a-f]{64}$/.test(codigo)) {
        throw crearError('El código OAuth es inválido o venció', 401);
      }
      const cuenta = await this.#repositorio.consumirCodigoOAuth(generarHashToken(codigo));
      if (!cuenta) {
        throw crearError('El código OAuth es inválido, venció o ya fue utilizado', 401);
      }
      return {
        token: emitirJWT(cuenta, this.#configuracion),
        cuenta: cuenta.toJSON()
      };
    } catch (error) {
      registrarError('OAuthService.intercambiarCodigo', error);
      throw error;
    }
  }

  #obtenerEstrategia(proveedor) {
    const estrategia = this.#estrategias[proveedor];
    if (!estrategia) {
      throw crearError('Proveedor OAuth no soportado', 404);
    }
    return estrategia;
  }
}

module.exports = OAuthService;

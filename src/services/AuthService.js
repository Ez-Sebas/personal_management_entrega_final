const { randomBytes } = require('node:crypto');
const Cuenta = require('../models/Cuenta');
const { crearError, registrarError } = require('../utils/errors');
const {
  validarCorreo,
  validarPassword,
  validarNombre,
  validarCodigo
} = require('../utils/validaciones');
const {
  generarHashPassword,
  verificarPassword,
  generarCodigoVerificacion,
  generarHashToken
} = require('../utils/password');
const { emitirJWT } = require('../utils/jwt');

const EVENTO_CODIGO_VERIFICACION = 'codigo-verificacion-solicitado';
const TIEMPO_CODIGO_MS = 15 * 60 * 1000;

class AuthService {
  #repositorio;
  #eventBus;
  #configuracion;
  #hashSenal;

  constructor(repositorio, eventBus, configuracion) {
    this.#repositorio = repositorio;
    this.#eventBus = eventBus;
    this.#configuracion = configuracion;
  }

  async registrar(datos = {}) {
    try {
      const correo = validarCorreo(datos.correo);
      const nombre = validarNombre(datos.nombre);
      const password = validarPassword(datos.password);
      const passwordHash = await generarHashPassword(password);
      const codigo = generarCodigoVerificacion();
      const venceEn = new Date(Date.now() + TIEMPO_CODIGO_MS);

      const cuenta = await this.#repositorio.crearCuentaPendiente({
        correo,
        nombre,
        passwordHash,
        codigoHash: generarHashToken(codigo, this.#configuracion.jwtSecret),
        venceEn
      });

      await this.#eventBus.publicar(EVENTO_CODIGO_VERIFICACION, {
        correo: cuenta.correo,
        nombre: cuenta.nombre,
        codigo
      });

      return cuenta.toJSON();
    } catch (error) {
      registrarError('AuthService.registrar', error);
      throw error;
    }
  }

  async verificarCorreo(datos = {}) {
    try {
      const correo = validarCorreo(datos.correo);
      const codigo = validarCodigo(datos.codigo);
      const valido = await this.#repositorio.verificarCodigo(
        correo,
        generarHashToken(codigo, this.#configuracion.jwtSecret)
      );
      if (!valido) {
        throw crearError('El código es inválido, venció, ya fue usado o superó los intentos permitidos', 400);
      }
      return { mensaje: 'Correo verificado correctamente' };
    } catch (error) {
      registrarError('AuthService.verificarCorreo', error);
      throw error;
    }
  }

  async reenviarVerificacion(datos = {}) {
    try {
      const correo = validarCorreo(datos.correo);
      const codigo = generarCodigoVerificacion();
      const venceEn = new Date(Date.now() + TIEMPO_CODIGO_MS);
      const cuenta = await this.#repositorio.reenviarCodigo(
        correo,
        generarHashToken(codigo, this.#configuracion.jwtSecret),
        venceEn
      );

      if (cuenta) {
        await this.#eventBus.publicar(EVENTO_CODIGO_VERIFICACION, {
          correo: cuenta.correo,
          nombre: cuenta.nombre,
          codigo
        });
      }

      return { mensaje: 'Si la cuenta está pendiente de verificación, se envió un nuevo código' };
    } catch (error) {
      registrarError('AuthService.reenviarVerificacion', error);
      throw error;
    }
  }

  async iniciarSesion(datos = {}) {
    try {
      const correo = validarCorreo(datos.correo);
      if (typeof datos.password !== 'string' || datos.password.length === 0 || datos.password.length > 1024) {
        throw crearError('El campo password es obligatorio', 400, [
          { campo: 'password', mensaje: 'Contraseña inválida' }
        ]);
      }

      const fila = await this.#repositorio.buscarCredenciales(correo);
      const hash = fila?.password_hash || await this.#obtenerHashSenal();
      const passwordCoincide = await verificarPassword(datos.password, hash);
      if (!fila || !fila.password_hash || !passwordCoincide) {
        throw crearError('Correo o contraseña incorrectos', 401);
      }
      if (!fila.correo_verificado) {
        throw crearError('La cuenta todavía no está verificada', 403);
      }

      const cuenta = new Cuenta({
        id: fila.id,
        correo: fila.correo,
        nombre: fila.nombre,
        passwordHash: fila.password_hash,
        correoVerificado: fila.correo_verificado
      });

      return {
        token: emitirJWT(cuenta, this.#configuracion),
        cuenta: cuenta.toJSON()
      };
    } catch (error) {
      registrarError('AuthService.iniciarSesion', error);
      throw error;
    }
  }

  async obtenerPerfil(id) {
    try {
      const cuentaId = Number(id);
      if (!Number.isSafeInteger(cuentaId) || cuentaId <= 0) {
        throw crearError('La sesión no contiene un identificador válido', 401);
      }
      const cuenta = await this.#repositorio.buscarCuentaPublica(cuentaId);
      if (!cuenta) {
        throw crearError('La cuenta de la sesión ya no existe', 401);
      }
      return cuenta.toJSON();
    } catch (error) {
      registrarError('AuthService.obtenerPerfil', error);
      throw error;
    }
  }

  async #obtenerHashSenal() {
    if (!this.#hashSenal) {
      const passwordSenal = randomBytes(32).toString('hex');
      this.#hashSenal = generarHashPassword(passwordSenal);
    }
    return this.#hashSenal;
  }
}

AuthService.EVENTO_CODIGO_VERIFICACION = EVENTO_CODIGO_VERIFICACION;

module.exports = AuthService;

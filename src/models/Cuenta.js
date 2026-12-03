const { crearError } = require('../utils/errors');
const { validarCorreo, validarNombre } = require('../utils/validaciones');

class Cuenta {
  #id;
  #correo;
  #nombre;
  #passwordHash;
  #correoVerificado;

  constructor({ id = null, correo, nombre, passwordHash = null, correoVerificado = false }) {
    if (id !== null) this.id = id;
    this.correo = correo;
    this.nombre = nombre;
    this.#passwordHash = passwordHash;
    this.#correoVerificado = Boolean(correoVerificado);
  }

  get id() {
    return this.#id;
  }

  set id(valor) {
    const id = Number(valor);
    if (!Number.isSafeInteger(id) || id <= 0) {
      throw crearError('El campo id debe ser un entero positivo', 400, [
        { campo: 'id', mensaje: 'Identificador inválido' }
      ]);
    }
    this.#id = id;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    this.#correo = validarCorreo(valor);
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    this.#nombre = validarNombre(valor);
  }

  get passwordHash() {
    return this.#passwordHash;
  }

  get correoVerificado() {
    return this.#correoVerificado;
  }

  toJSON() {
    return {
      id: this.#id,
      correo: this.#correo,
      nombre: this.#nombre,
      correoVerificado: this.#correoVerificado
    };
  }
}

module.exports = Cuenta;

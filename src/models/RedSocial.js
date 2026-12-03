const {
  enteroPositivo,
  textoRequerido,
  direccionWeb
} = require('../utils/validaciones');
const { crearError } = require('../utils/errors');

class RedSocial {
  #id = null;
  #nombre = null;
  #url = null;

  constructor(datos = {}) {
    if (datos.id !== undefined && datos.id !== null) this.id = datos.id;
    if (datos.nombre !== undefined) this.nombre = datos.nombre;
    if (datos.url !== undefined) this.url = datos.url;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = enteroPositivo(valor, 'id'); }

  get nombre() { return this.#nombre; }
  set nombre(valor) { this.#nombre = textoRequerido(valor, 'nombre', 45); }

  get url() { return this.#url; }
  set url(valor) { this.#url = direccionWeb(valor, 'url'); }

  validarIdentificador() {
    if (this.#id === null) {
      throw crearError('El campo id debe ser un entero positivo', 400, [
        { campo: 'id', mensaje: 'Identificador inválido' }
      ]);
    }
  }

  validarDatos() {
    if (this.#nombre === null || this.#url === null) {
      throw crearError('Faltan datos obligatorios de la red social', 400);
    }
  }

  toJSON() {
    return { id: this.#id, nombre: this.#nombre, url: this.#url };
  }
}

module.exports = RedSocial;

const {
  enteroPositivo,
  indicador,
  numeroTelefono,
  tipoTelefono
} = require('../utils/validaciones');
const { crearError } = require('../utils/errors');

class Telefono {
  #id = null;
  #numeroTelefono = null;
  #tipoTelefono = null;
  #usuarioId = null;
  #activo = 1;

  constructor(datos = {}) {
    if (datos.id !== undefined && datos.id !== null) this.id = datos.id;
    if (datos.numeroTelefono !== undefined) this.numeroTelefono = datos.numeroTelefono;
    if (datos.tipoTelefono !== undefined) this.tipoTelefono = datos.tipoTelefono;
    if (datos.usuarioId !== undefined && datos.usuarioId !== null) this.usuarioId = datos.usuarioId;
    if (datos.activo !== undefined && datos.activo !== null) this.activo = datos.activo;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = enteroPositivo(valor, 'id'); }

  get numeroTelefono() { return this.#numeroTelefono; }
  set numeroTelefono(valor) { this.#numeroTelefono = numeroTelefono(valor); }

  get tipoTelefono() { return this.#tipoTelefono; }
  set tipoTelefono(valor) { this.#tipoTelefono = tipoTelefono(valor); }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = enteroPositivo(valor, 'usuarioId'); }

  get activo() { return this.#activo; }
  set activo(valor) { this.#activo = indicador(valor, 'activo'); }

  validarIdentificador() {
    if (this.#id === null) {
      throw crearError('El campo id debe ser un entero positivo', 400, [
        { campo: 'id', mensaje: 'Identificador inválido' }
      ]);
    }
  }

  validarDatos() {
    if (this.#numeroTelefono === null || this.#tipoTelefono === null || this.#usuarioId === null) {
      throw crearError('Faltan datos obligatorios del teléfono', 400);
    }
  }

  toJSON() {
    return {
      id: this.#id,
      numeroTelefono: this.#numeroTelefono,
      tipoTelefono: this.#tipoTelefono,
      usuarioId: this.#usuarioId,
      activo: this.#activo
    };
  }
}

module.exports = Telefono;

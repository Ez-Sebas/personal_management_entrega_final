const {
  textoRequerido,
  textoOpcional,
  enteroPositivo,
  indicador,
  fechaNacimiento,
  calcularEdad
} = require('../utils/validaciones');
const { crearError } = require('../utils/errors');

class Usuario {
  #id = null;
  #primerNombre = null;
  #segundoNombre = null;
  #primerApellido = null;
  #segundoApellido = null;
  #fechaNacimiento = null;
  #ciudadDomicilio = null;
  #estado = 1;
  #telefonos = [];
  #perfilesSociales = [];

  constructor(datos = {}) {
    if (datos.id !== undefined && datos.id !== null) this.id = datos.id;
    if (datos.primerNombre !== undefined) this.primerNombre = datos.primerNombre;
    this.segundoNombre = datos.segundoNombre;
    if (datos.primerApellido !== undefined) this.primerApellido = datos.primerApellido;
    this.segundoApellido = datos.segundoApellido;
    if (datos.fechaNacimiento !== undefined) this.fechaNacimiento = datos.fechaNacimiento;
    if (datos.ciudadDomicilio !== undefined) this.ciudadDomicilio = datos.ciudadDomicilio;
    if (datos.estado !== undefined) this.estado = datos.estado;
  }

  get id() { return this.#id; }
  set id(valor) { this.#id = enteroPositivo(valor, 'id'); }

  get primerNombre() { return this.#primerNombre; }
  set primerNombre(valor) { this.#primerNombre = textoRequerido(valor, 'primerNombre', 45); }

  get segundoNombre() { return this.#segundoNombre; }
  set segundoNombre(valor) { this.#segundoNombre = textoOpcional(valor, 'segundoNombre', 45); }

  get primerApellido() { return this.#primerApellido; }
  set primerApellido(valor) { this.#primerApellido = textoRequerido(valor, 'primerApellido', 45); }

  get segundoApellido() { return this.#segundoApellido; }
  set segundoApellido(valor) { this.#segundoApellido = textoOpcional(valor, 'segundoApellido', 45); }

  get fechaNacimiento() { return this.#fechaNacimiento; }
  set fechaNacimiento(valor) { this.#fechaNacimiento = fechaNacimiento(valor); }

  get edad() { return calcularEdad(this.#fechaNacimiento); }

  get ciudadDomicilio() { return this.#ciudadDomicilio; }
  set ciudadDomicilio(valor) { this.#ciudadDomicilio = textoRequerido(valor, 'ciudadDomicilio', 45); }

  get estado() { return this.#estado; }
  set estado(valor) { this.#estado = indicador(valor, 'estado'); }

  get telefonos() { return [...this.#telefonos]; }
  get perfilesSociales() { return [...this.#perfilesSociales]; }

  validarIdentificador() {
    if (this.#id === null) {
      throw crearError('El campo id debe ser un entero positivo', 400, [
        { campo: 'id', mensaje: 'Identificador inválido' }
      ]);
    }
  }

  validarDatos() {
    if (
      this.#primerNombre === null ||
      this.#primerApellido === null ||
      this.#fechaNacimiento === null ||
      this.#ciudadDomicilio === null
    ) {
      throw crearError('Faltan datos obligatorios del usuario', 400);
    }
  }

  agregarTelefono(telefono) {
    this.#telefonos.push(telefono);
  }

  agregarPerfilSocial(perfil) {
    this.#perfilesSociales.push(perfil);
  }

  getNombreCompleto() {
    return [
      this.#primerNombre,
      this.#segundoNombre,
      this.#primerApellido,
      this.#segundoApellido
    ].filter(Boolean).join(' ');
  }

  toJSON() {
    return {
      id: this.#id,
      primerNombre: this.#primerNombre,
      segundoNombre: this.#segundoNombre,
      primerApellido: this.#primerApellido,
      segundoApellido: this.#segundoApellido,
      nombreCompleto: this.getNombreCompleto(),
      fechaNacimiento: this.#fechaNacimiento,
      edad: this.edad,
      ciudadDomicilio: this.#ciudadDomicilio,
      estado: this.#estado,
      telefonos: this.#telefonos.map(telefono => telefono.toJSON()),
      perfilesSociales: this.#perfilesSociales.map(perfil => perfil.toJSON())
    };
  }
}

module.exports = Usuario;

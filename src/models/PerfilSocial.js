const { enteroPositivo, direccionWeb } = require('../utils/validaciones');
const { crearError } = require('../utils/errors');

class PerfilSocial {
  #redSocialId = null;
  #usuarioId = null;
  #urlPerfil = null;
  #redSocial = null;

  constructor(datos = {}) {
    if (datos.redSocialId !== undefined && datos.redSocialId !== null) {
      this.redSocialId = datos.redSocialId;
    }
    if (datos.usuarioId !== undefined && datos.usuarioId !== null) {
      this.usuarioId = datos.usuarioId;
    }
    if (datos.urlPerfil !== undefined) this.urlPerfil = datos.urlPerfil;
    if (datos.redSocial) this.redSocial = datos.redSocial;
  }

  get redSocialId() { return this.#redSocialId; }
  set redSocialId(valor) { this.#redSocialId = enteroPositivo(valor, 'redSocialId'); }

  get usuarioId() { return this.#usuarioId; }
  set usuarioId(valor) { this.#usuarioId = enteroPositivo(valor, 'usuarioId'); }

  get urlPerfil() { return this.#urlPerfil; }
  set urlPerfil(valor) { this.#urlPerfil = direccionWeb(valor, 'urlPerfil'); }

  get redSocial() { return this.#redSocial; }
  set redSocial(valor) { this.#redSocial = valor; }

  validarIdentificadores() {
    if (this.#redSocialId === null || this.#usuarioId === null) {
      throw crearError('Los identificadores deben ser enteros positivos', 400);
    }
  }

  validarDatos() {
    this.validarIdentificadores();
    if (this.#urlPerfil === null) {
      throw crearError('Falta la URL del perfil social', 400);
    }
  }

  toJSON() {
    return {
      redSocialId: this.#redSocialId,
      usuarioId: this.#usuarioId,
      urlPerfil: this.#urlPerfil,
      redSocial: this.#redSocial ? this.#redSocial.toJSON() : null
    };
  }
}

module.exports = PerfilSocial;

const RedSocial = require('../models/RedSocial');
const { crearError } = require('../utils/errors');

class RedSocialService {
  #repositorio;

  constructor(repositorio) {
    this.#repositorio = repositorio;
  }

  async listar() {
    const filas = await this.#repositorio.listar();
    return filas.map(fila => this.#mapearFila(fila).toJSON());
  }

  async crear(datos = {}) {
    const redSocial = new RedSocial({
      nombre: datos.nombre,
      url: datos.url
    });
    redSocial.validarDatos();
    const guardada = await this.#repositorio.crear(redSocial);
    return this.#mapearFila(guardada).toJSON();
  }

  async actualizar(id, datos = {}) {
    const redSocial = new RedSocial({
      id,
      nombre: datos.nombre,
      url: datos.url
    });
    redSocial.validarDatos();
    const actualizada = await this.#repositorio.actualizar(redSocial);
    if (!actualizada) {
      throw crearError('Red social no encontrada', 404);
    }
    return this.#mapearFila(actualizada).toJSON();
  }

  async eliminar(id) {
    const consulta = new RedSocial({ id });
    try {
      if (!await this.#repositorio.eliminar(consulta.id)) {
        throw crearError('Red social no encontrada', 404);
      }
    } catch (error) {
      if (error.code === '23503') {
        throw crearError('No se puede eliminar una red social que tiene perfiles asociados', 409);
      }
      throw error;
    }
    return { mensaje: 'Red social eliminada correctamente' };
  }

  #mapearFila(fila) {
    return new RedSocial({
      id: fila.id,
      nombre: fila.nombre,
      url: fila.url
    });
  }
}

module.exports = RedSocialService;

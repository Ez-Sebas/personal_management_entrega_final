const RedSocial = require('../models/RedSocial');
const { crearError, registrarError } = require('../utils/errors');

class RedSocialService {
  #repositorio;

  constructor(repositorio) {
    this.#repositorio = repositorio;
  }

  async listar() {
    try {
      const filas = await this.#repositorio.listar();
      return filas.map(fila => this.#mapearFila(fila).toJSON());
    } catch (error) {
      registrarError('RedSocialService.listar', error);
      throw error;
    }
  }

  async crear(datos = {}) {
    try {
      const redSocial = new RedSocial({
        nombre: datos.nombre,
        url: datos.url
      });
      redSocial.validarDatos();
      const guardada = await this.#repositorio.crear(redSocial);
      return this.#mapearFila(guardada).toJSON();
    } catch (error) {
      registrarError('RedSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos = {}) {
    try {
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
    } catch (error) {
      registrarError('RedSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const consulta = new RedSocial({ id });
      if (!await this.#repositorio.eliminar(consulta.id)) {
        throw crearError('Red social no encontrada', 404);
      }
      return { mensaje: 'Red social eliminada correctamente' };
    } catch (error) {
      if (error.code === '23503') {
        error = crearError('No se puede eliminar una red social que tiene perfiles asociados', 409);
      }
      registrarError('RedSocialService.eliminar', error);
      throw error;
    }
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

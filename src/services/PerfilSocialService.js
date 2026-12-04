const PerfilSocial = require('../models/PerfilSocial');
const RedSocial = require('../models/RedSocial');
const { enteroPositivo } = require('../utils/validaciones');
const { crearError, registrarError } = require('../utils/errors');

class PerfilSocialService {
  #repositorio;
  #usuarioRepositorio;

  constructor(repositorio, usuarioRepositorio) {
    this.#repositorio = repositorio;
    this.#usuarioRepositorio = usuarioRepositorio;
  }

  async listar() {
    try {
      const filas = await this.#repositorio.listar();
      return filas.map(fila => this.#mapearFila(fila).toJSON());
    } catch (error) {
      registrarError('PerfilSocialService.listar', error);
      throw error;
    }
  }

  async listarPorUsuario(usuarioId) {
    try {
      const id = enteroPositivo(usuarioId, 'usuarioId');
      if (!await this.#usuarioRepositorio.existePorId(id)) {
        throw crearError('El usuario indicado no existe', 400, [
          { campo: 'usuarioId', mensaje: 'Referencia inexistente' }
        ]);
      }
      const filas = await this.#repositorio.listarPorUsuario(id);
      return filas.map(fila => this.#mapearFila(fila));
    } catch (error) {
      registrarError('PerfilSocialService.listarPorUsuario', error);
      throw error;
    }
  }

  async crear(datos = {}) {
    try {
      const perfil = new PerfilSocial({
        redSocialId: datos.redSocialId,
        usuarioId: datos.usuarioId,
        urlPerfil: datos.urlPerfil
      });
      perfil.validarDatos();
      const guardado = await this.#repositorio.crear(perfil);
      return this.#mapearFila(guardado).toJSON();
    } catch (error) {
      registrarError('PerfilSocialService.crear', error);
      throw error;
    }
  }

  async actualizar(redSocialId, usuarioId, datos = {}) {
    try {
      const perfil = new PerfilSocial({
        redSocialId,
        usuarioId,
        urlPerfil: datos.urlPerfil
      });
      perfil.validarDatos();
      const actualizado = await this.#repositorio.actualizar(perfil);
      if (!actualizado) {
        throw crearError('Perfil social no encontrado', 404);
      }
      return this.#mapearFila(actualizado).toJSON();
    } catch (error) {
      registrarError('PerfilSocialService.actualizar', error);
      throw error;
    }
  }

  async eliminar(redSocialId, usuarioId) {
    try {
      const perfil = new PerfilSocial({ redSocialId, usuarioId });
      perfil.validarIdentificadores();
      if (!await this.#repositorio.eliminar(perfil.redSocialId, perfil.usuarioId)) {
        throw crearError('Perfil social no encontrado', 404);
      }
      return { mensaje: 'Perfil social eliminado correctamente' };
    } catch (error) {
      registrarError('PerfilSocialService.eliminar', error);
      throw error;
    }
  }

  #mapearFila(fila) {
    return new PerfilSocial({
      redSocialId: fila.red_social_id,
      usuarioId: fila.usuario_id,
      urlPerfil: fila.url_perfil,
      redSocial: new RedSocial({
        id: fila.red_social_id,
        nombre: fila.red_social_nombre,
        url: fila.red_social_url
      })
    });
  }
}

module.exports = PerfilSocialService;

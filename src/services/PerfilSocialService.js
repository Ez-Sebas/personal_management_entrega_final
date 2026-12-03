const PerfilSocial = require('../models/PerfilSocial');
const RedSocial = require('../models/RedSocial');
const { enteroPositivo } = require('../utils/validaciones');
const { crearError } = require('../utils/errors');

class PerfilSocialService {
  #repositorio;
  #usuarioRepositorio;

  constructor(repositorio, usuarioRepositorio) {
    this.#repositorio = repositorio;
    this.#usuarioRepositorio = usuarioRepositorio;
  }

  async listar() {
    const filas = await this.#repositorio.listar();
    return filas.map(fila => this.#mapearFila(fila).toJSON());
  }

  async listarPorUsuario(usuarioId) {
    const id = enteroPositivo(usuarioId, 'usuarioId');
    if (!await this.#usuarioRepositorio.existePorId(id)) {
      throw crearError('El usuario indicado no existe', 400, [
        { campo: 'usuarioId', mensaje: 'Referencia inexistente' }
      ]);
    }
    const filas = await this.#repositorio.listarPorUsuario(id);
    return filas.map(fila => this.#mapearFila(fila));
  }

  async crear(datos = {}) {
    const perfil = new PerfilSocial({
      redSocialId: datos.redSocialId,
      usuarioId: datos.usuarioId,
      urlPerfil: datos.urlPerfil
    });
    perfil.validarDatos();
    const guardado = await this.#repositorio.crear(perfil);
    return this.#mapearFila(guardado).toJSON();
  }

  async actualizar(redSocialId, usuarioId, datos = {}) {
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
  }

  async eliminar(redSocialId, usuarioId) {
    const perfil = new PerfilSocial({ redSocialId, usuarioId });
    perfil.validarIdentificadores();
    if (!await this.#repositorio.eliminar(perfil.redSocialId, perfil.usuarioId)) {
      throw crearError('Perfil social no encontrado', 404);
    }
    return { mensaje: 'Perfil social eliminado correctamente' };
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

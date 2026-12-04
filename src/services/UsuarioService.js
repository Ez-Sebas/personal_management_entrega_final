const Usuario = require('../models/Usuario');
const { crearError, registrarError } = require('../utils/errors');

class UsuarioService {
  #repositorio;
  #telefonoService;
  #perfilSocialService;

  constructor(repositorio, telefonoService, perfilSocialService) {
    this.#repositorio = repositorio;
    this.#telefonoService = telefonoService;
    this.#perfilSocialService = perfilSocialService;
  }

  async listar() {
    try {
      const filas = await this.#repositorio.listarActivos();
      return filas.map(fila => this.#mapearFila(fila).toJSON());
    } catch (error) {
      registrarError('UsuarioService.listar', error);
      throw error;
    }
  }

  async obtenerDetalle(id) {
    try {
      const consulta = new Usuario({ id });
      const fila = await this.#repositorio.buscarPorId(consulta.id);
      if (!fila) {
        throw crearError('Usuario no encontrado', 404);
      }

      const usuario = this.#mapearFila(fila);
      const [telefonos, perfiles] = await Promise.all([
        this.#telefonoService.listarPorUsuario(usuario.id),
        this.#perfilSocialService.listarPorUsuario(usuario.id)
      ]);
      telefonos.forEach(telefono => usuario.agregarTelefono(telefono));
      perfiles.forEach(perfil => usuario.agregarPerfilSocial(perfil));
      return usuario.toJSON();
    } catch (error) {
      registrarError('UsuarioService.obtenerDetalle', error);
      throw error;
    }
  }

  async crear(datos = {}) {
    try {
      const usuario = new Usuario({
        primerNombre: datos.primerNombre,
        segundoNombre: datos.segundoNombre,
        primerApellido: datos.primerApellido,
        segundoApellido: datos.segundoApellido,
        fechaNacimiento: datos.fechaNacimiento,
        ciudadDomicilio: datos.ciudadDomicilio,
        estado: 1
      });
      usuario.validarDatos();

      const guardado = await this.#repositorio.crear(usuario);
      return await this.obtenerDetalle(guardado.id);
    } catch (error) {
      registrarError('UsuarioService.crear', error);
      throw error;
    }
  }

  async actualizar(id, datos = {}) {
    try {
      const usuario = new Usuario({
        id,
        primerNombre: datos.primerNombre,
        segundoNombre: datos.segundoNombre,
        primerApellido: datos.primerApellido,
        segundoApellido: datos.segundoApellido,
        fechaNacimiento: datos.fechaNacimiento,
        ciudadDomicilio: datos.ciudadDomicilio
      });
      usuario.validarDatos();

      const actualizado = await this.#repositorio.actualizar(usuario);
      if (!actualizado) {
        throw crearError('Usuario no encontrado', 404);
      }
      return await this.obtenerDetalle(actualizado.id);
    } catch (error) {
      registrarError('UsuarioService.actualizar', error);
      throw error;
    }
  }

  async eliminar(id) {
    try {
      const consulta = new Usuario({ id });
      const existe = await this.#repositorio.buscarPorId(consulta.id);
      if (!existe) {
        throw crearError('Usuario no encontrado', 404);
      }

      const desactivado = await this.#repositorio.desactivar(consulta.id);
      if (!desactivado) {
        throw crearError('Usuario no encontrado', 404);
      }
      return { mensaje: 'Usuario eliminado correctamente' };
    } catch (error) {
      registrarError('UsuarioService.eliminar', error);
      throw error;
    }
  }

  #mapearFila(fila) {
    return new Usuario({
      id: fila.id,
      primerNombre: fila.primer_nombre,
      segundoNombre: fila.segundo_nombre,
      primerApellido: fila.primer_apellido,
      segundoApellido: fila.segundo_apellido,
      fechaNacimiento: fila.fecha_nacimiento,
      ciudadDomicilio: fila.ciudad_domicilio,
      estado: fila.estado
    });
  }
}

module.exports = UsuarioService;

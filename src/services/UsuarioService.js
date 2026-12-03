const Usuario = require('../models/Usuario');
const { crearError } = require('../utils/errors');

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
    const filas = await this.#repositorio.listarActivos();
    return filas.map(fila => this.#mapearFila(fila).toJSON());
  }

  async obtenerDetalle(id) {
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
  }

  async crear(datos = {}) {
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
    return this.obtenerDetalle(guardado.id);
  }

  async actualizar(id, datos = {}) {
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
    return this.obtenerDetalle(actualizado.id);
  }

  async eliminar(id) {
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

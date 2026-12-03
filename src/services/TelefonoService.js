const Telefono = require('../models/Telefono');
const { crearError } = require('../utils/errors');

class TelefonoService {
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
    const telefono = new Telefono({ usuarioId });
    if (!await this.#usuarioRepositorio.existePorId(telefono.usuarioId)) {
      throw crearError('El usuario indicado no existe', 400, [
        { campo: 'usuarioId', mensaje: 'Referencia inexistente' }
      ]);
    }
    const filas = await this.#repositorio.listarPorUsuario(telefono.usuarioId);
    return filas.map(fila => this.#mapearFila(fila));
  }

  async crear(datos = {}) {
    const telefono = new Telefono({
      numeroTelefono: datos.numeroTelefono,
      tipoTelefono: datos.tipoTelefono,
      usuarioId: datos.usuarioId,
      activo: datos.activo ?? 1
    });
    telefono.validarDatos();
    const guardado = await this.#repositorio.crear(telefono);
    return this.#mapearFila(guardado).toJSON();
  }

  async actualizar(id, datos = {}) {
    const consulta = new Telefono({ id });
    const existente = await this.#repositorio.buscarPorId(consulta.id);
    if (!existente) {
      throw crearError('Teléfono no encontrado', 404);
    }

    const telefono = new Telefono({
      id: consulta.id,
      numeroTelefono: datos.numeroTelefono,
      tipoTelefono: datos.tipoTelefono,
      usuarioId: existente.usuario_id,
      activo: datos.activo ?? 1
    });
    telefono.validarDatos();
    const actualizado = await this.#repositorio.actualizar(telefono);
    if (!actualizado) {
      throw crearError('Teléfono no encontrado', 404);
    }
    return this.#mapearFila(actualizado).toJSON();
  }

  async eliminar(id) {
    const consulta = new Telefono({ id });
    if (!await this.#repositorio.buscarPorId(consulta.id)) {
      throw crearError('Teléfono no encontrado', 404);
    }
    if (!await this.#repositorio.eliminar(consulta.id)) {
      throw crearError('Teléfono no encontrado', 404);
    }
    return { mensaje: 'Teléfono eliminado correctamente' };
  }

  #mapearFila(fila) {
    return new Telefono({
      id: fila.id,
      numeroTelefono: fila.numero_telefono,
      tipoTelefono: fila.tipo_telefono,
      usuarioId: fila.usuario_id,
      activo: fila.activo
    });
  }
}

module.exports = TelefonoService;

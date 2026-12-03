class UsuarioController {
  #servicio;

  constructor(servicio) {
    this.#servicio = servicio;
  }

  async listar(req, res) {
    return res.status(200).json(await this.#servicio.listar());
  }

  async obtener(req, res) {
    return res.status(200).json(await this.#servicio.obtenerDetalle(req.params.id));
  }

  async crear(req, res) {
    const usuario = await this.#servicio.crear(req.body);
    return res.status(201).json({ mensaje: 'Usuario creado correctamente', usuario });
  }

  async actualizar(req, res) {
    const usuario = await this.#servicio.actualizar(req.params.id, req.body);
    return res.status(200).json({ mensaje: 'Usuario actualizado correctamente', usuario });
  }

  async eliminar(req, res) {
    return res.status(200).json(await this.#servicio.eliminar(req.params.id));
  }
}

module.exports = UsuarioController;

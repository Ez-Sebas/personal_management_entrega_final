class TelefonoController {
  #servicio;

  constructor(servicio) {
    this.#servicio = servicio;
  }

  async listar(req, res) {
    return res.status(200).json(await this.#servicio.listar());
  }

  async listarPorUsuario(req, res) {
    return res.status(200).json(
      await this.#servicio.listarPorUsuario(req.params.usuarioId)
    );
  }

  async crear(req, res) {
    const telefono = await this.#servicio.crear(req.body);
    return res.status(201).json({ mensaje: 'Teléfono creado correctamente', telefono });
  }

  async actualizar(req, res) {
    const telefono = await this.#servicio.actualizar(req.params.id, req.body);
    return res.status(200).json({ mensaje: 'Teléfono actualizado correctamente', telefono });
  }

  async eliminar(req, res) {
    return res.status(200).json(await this.#servicio.eliminar(req.params.id));
  }
}

module.exports = TelefonoController;

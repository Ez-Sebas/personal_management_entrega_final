class RedSocialController {
  #servicio;

  constructor(servicio) {
    this.#servicio = servicio;
  }

  async listar(req, res) {
    return res.status(200).json(await this.#servicio.listar());
  }

  async crear(req, res) {
    const redSocial = await this.#servicio.crear(req.body);
    return res.status(201).json({
      mensaje: 'Red social creada correctamente',
      redSocial
    });
  }

  async actualizar(req, res) {
    const redSocial = await this.#servicio.actualizar(req.params.id, req.body);
    return res.status(200).json({
      mensaje: 'Red social actualizada correctamente',
      redSocial
    });
  }

  async eliminar(req, res) {
    return res.status(200).json(await this.#servicio.eliminar(req.params.id));
  }
}

module.exports = RedSocialController;

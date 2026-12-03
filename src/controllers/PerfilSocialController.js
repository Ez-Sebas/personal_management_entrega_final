class PerfilSocialController {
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
    const perfilSocial = await this.#servicio.crear(req.body);
    return res.status(201).json({
      mensaje: 'Perfil social creado correctamente',
      perfilSocial
    });
  }

  async actualizar(req, res) {
    const perfilSocial = await this.#servicio.actualizar(
      req.params.redSocialId,
      req.params.usuarioId,
      req.body
    );
    return res.status(200).json({
      mensaje: 'Perfil social actualizado correctamente',
      perfilSocial
    });
  }

  async eliminar(req, res) {
    return res.status(200).json(
      await this.#servicio.eliminar(
        req.params.redSocialId,
        req.params.usuarioId
      )
    );
  }
}

module.exports = PerfilSocialController;

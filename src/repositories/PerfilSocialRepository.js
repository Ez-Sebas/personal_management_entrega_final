class PerfilSocialRepository {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async listar() {
    const resultado = await this.#pool.query(
      `SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil,
              rs.nombre AS red_social_nombre, rs.url AS red_social_url
       FROM personal_management.perfil_social AS ps
       JOIN personal_management.red_social AS rs ON rs.id = ps.red_social_id
       ORDER BY ps.usuario_id DESC, ps.red_social_id DESC`
    );
    return resultado.rows;
  }

  async listarPorUsuario(usuarioId) {
    const resultado = await this.#pool.query(
      `SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil,
              rs.nombre AS red_social_nombre, rs.url AS red_social_url
       FROM personal_management.perfil_social AS ps
       JOIN personal_management.red_social AS rs ON rs.id = ps.red_social_id
       WHERE ps.usuario_id = $1
       ORDER BY ps.red_social_id`,
      [usuarioId]
    );
    return resultado.rows;
  }

  async buscarPorIds(redSocialId, usuarioId) {
    const resultado = await this.#pool.query(
      `SELECT ps.red_social_id, ps.usuario_id, ps.url_perfil,
              rs.nombre AS red_social_nombre, rs.url AS red_social_url
       FROM personal_management.perfil_social AS ps
       JOIN personal_management.red_social AS rs ON rs.id = ps.red_social_id
       WHERE ps.red_social_id = $1 AND ps.usuario_id = $2`,
      [redSocialId, usuarioId]
    );
    return resultado.rows[0] || null;
  }

  async crear(perfil) {
    await this.#pool.query(
      `INSERT INTO personal_management.perfil_social
         (red_social_id, usuario_id, url_perfil)
       VALUES ($1, $2, $3)`,
      [perfil.redSocialId, perfil.usuarioId, perfil.urlPerfil]
    );
    return this.buscarPorIds(perfil.redSocialId, perfil.usuarioId);
  }

  async actualizar(perfil) {
    const resultado = await this.#pool.query(
      `UPDATE personal_management.perfil_social
       SET url_perfil = $1
       WHERE red_social_id = $2 AND usuario_id = $3
       RETURNING red_social_id`,
      [perfil.urlPerfil, perfil.redSocialId, perfil.usuarioId]
    );
    return resultado.rowCount === 1
      ? this.buscarPorIds(perfil.redSocialId, perfil.usuarioId)
      : null;
  }

  async eliminar(redSocialId, usuarioId) {
    const resultado = await this.#pool.query(
      `DELETE FROM personal_management.perfil_social
       WHERE red_social_id = $1 AND usuario_id = $2
       RETURNING red_social_id`,
      [redSocialId, usuarioId]
    );
    return resultado.rowCount === 1;
  }
}

module.exports = PerfilSocialRepository;

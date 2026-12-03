class RedSocialRepository {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async listar() {
    const resultado = await this.#pool.query(
      `SELECT id, nombre, url
       FROM personal_management.red_social
       ORDER BY id DESC`
    );
    return resultado.rows;
  }

  async buscarPorId(id) {
    const resultado = await this.#pool.query(
      `SELECT id, nombre, url
       FROM personal_management.red_social
       WHERE id = $1`,
      [id]
    );
    return resultado.rows[0] || null;
  }

  async crear(redSocial) {
    const resultado = await this.#pool.query(
      `INSERT INTO personal_management.red_social (nombre, url)
       VALUES ($1, $2)
       RETURNING id, nombre, url`,
      [redSocial.nombre, redSocial.url]
    );
    return resultado.rows[0];
  }

  async actualizar(redSocial) {
    const resultado = await this.#pool.query(
      `UPDATE personal_management.red_social
       SET nombre = $1, url = $2
       WHERE id = $3
       RETURNING id, nombre, url`,
      [redSocial.nombre, redSocial.url, redSocial.id]
    );
    return resultado.rows[0] || null;
  }

  async eliminar(id) {
    const resultado = await this.#pool.query(
      `DELETE FROM personal_management.red_social
       WHERE id = $1
       RETURNING id`,
      [id]
    );
    return resultado.rowCount === 1;
  }
}

module.exports = RedSocialRepository;

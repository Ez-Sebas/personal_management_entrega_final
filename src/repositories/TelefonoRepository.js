class TelefonoRepository {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async listar() {
    const resultado = await this.#pool.query(
      `SELECT id, numero_telefono, tipo_telefono, usuario_id, activo
       FROM personal_management.telefono
       ORDER BY id DESC`
    );
    return resultado.rows;
  }

  async listarPorUsuario(usuarioId) {
    const resultado = await this.#pool.query(
      `SELECT id, numero_telefono, tipo_telefono, usuario_id, activo
       FROM personal_management.telefono
       WHERE usuario_id = $1
       ORDER BY id DESC`,
      [usuarioId]
    );
    return resultado.rows;
  }

  async buscarPorId(id) {
    const resultado = await this.#pool.query(
      `SELECT id, numero_telefono, tipo_telefono, usuario_id, activo
       FROM personal_management.telefono
       WHERE id = $1`,
      [id]
    );
    return resultado.rows[0] || null;
  }

  async crear(telefono) {
    const resultado = await this.#pool.query(
      `INSERT INTO personal_management.telefono
         (numero_telefono, tipo_telefono, usuario_id, activo)
       VALUES ($1, $2, $3, $4)
       RETURNING id, numero_telefono, tipo_telefono, usuario_id, activo`,
      [
        telefono.numeroTelefono,
        telefono.tipoTelefono,
        telefono.usuarioId,
        telefono.activo
      ]
    );
    return resultado.rows[0];
  }

  async actualizar(telefono) {
    const resultado = await this.#pool.query(
      `UPDATE personal_management.telefono
       SET numero_telefono = $1, tipo_telefono = $2, activo = $3
       WHERE id = $4
       RETURNING id, numero_telefono, tipo_telefono, usuario_id, activo`,
      [
        telefono.numeroTelefono,
        telefono.tipoTelefono,
        telefono.activo,
        telefono.id
      ]
    );
    return resultado.rows[0] || null;
  }

  async eliminar(id) {
    const resultado = await this.#pool.query(
      `DELETE FROM personal_management.telefono
       WHERE id = $1
       RETURNING id`,
      [id]
    );
    return resultado.rowCount === 1;
  }
}

module.exports = TelefonoRepository;

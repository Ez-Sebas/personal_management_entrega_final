class UsuarioRepository {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async listarActivos() {
    const resultado = await this.#pool.query(
      `SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
              fecha_nacimiento, ciudad_domicilio, estado
       FROM personal_management.usuario
       WHERE estado = 1
       ORDER BY id DESC`
    );
    return resultado.rows;
  }

  async buscarPorId(id) {
    const resultado = await this.#pool.query(
      `SELECT id, primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
              fecha_nacimiento, ciudad_domicilio, estado
       FROM personal_management.usuario
       WHERE id = $1`,
      [id]
    );
    return resultado.rows[0] || null;
  }

  async existePorId(id) {
    const resultado = await this.#pool.query(
      'SELECT 1 FROM personal_management.usuario WHERE id = $1',
      [id]
    );
    return resultado.rowCount === 1;
  }

  async crear(usuario) {
    const resultado = await this.#pool.query(
      `INSERT INTO personal_management.usuario
         (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
          fecha_nacimiento, ciudad_domicilio, estado)
       VALUES ($1, $2, $3, $4, $5, $6, 1)
       RETURNING id, primer_nombre, segundo_nombre, primer_apellido,
                 segundo_apellido, fecha_nacimiento, ciudad_domicilio, estado`,
      [
        usuario.primerNombre,
        usuario.segundoNombre,
        usuario.primerApellido,
        usuario.segundoApellido,
        usuario.fechaNacimiento,
        usuario.ciudadDomicilio
      ]
    );
    return resultado.rows[0];
  }

  async actualizar(usuario) {
    const resultado = await this.#pool.query(
      `UPDATE personal_management.usuario
       SET primer_nombre = $1,
           segundo_nombre = $2,
           primer_apellido = $3,
           segundo_apellido = $4,
           fecha_nacimiento = $5,
           ciudad_domicilio = $6
       WHERE id = $7
       RETURNING id, primer_nombre, segundo_nombre, primer_apellido,
                 segundo_apellido, fecha_nacimiento, ciudad_domicilio, estado`,
      [
        usuario.primerNombre,
        usuario.segundoNombre,
        usuario.primerApellido,
        usuario.segundoApellido,
        usuario.fechaNacimiento,
        usuario.ciudadDomicilio,
        usuario.id
      ]
    );
    return resultado.rows[0] || null;
  }

  async desactivar(id) {
    const resultado = await this.#pool.query(
      `UPDATE personal_management.usuario
       SET estado = 0
       WHERE id = $1
       RETURNING id`,
      [id]
    );
    return resultado.rowCount === 1;
  }
}

module.exports = UsuarioRepository;

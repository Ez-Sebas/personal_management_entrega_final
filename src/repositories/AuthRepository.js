const { timingSafeEqual } = require('node:crypto');
const { crearError } = require('../utils/errors');
const Cuenta = require('../models/Cuenta');

class AuthRepository {
  #pool;

  constructor(pool) {
    this.#pool = pool;
  }

  async buscarCredenciales(correo) {
    const resultado = await this.#pool.query(
      `SELECT id, correo, nombre, password_hash, correo_verificado
       FROM authentication.cuentas
       WHERE correo = $1`,
      [correo]
    );
    return resultado.rows[0] || null;
  }

  async crearCuentaPendiente({ correo, nombre, passwordHash, codigoHash }) {
    return this.#enTransaccion(async client => {
      const resultado = await client.query(
        `INSERT INTO authentication.cuentas (correo, nombre, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, correo, nombre, password_hash, correo_verificado`,
        [correo, nombre, passwordHash]
      );
      const cuenta = resultado.rows[0];

      await this.#guardarCodigoVerificacion(client, cuenta.id, codigoHash);
      return this.#mapearCuenta(cuenta);
    });
  }

  async verificarCodigo(correo, codigoHash) {
    return this.#enTransaccion(async client => {
      const resultado = await client.query(
        `SELECT c.id, c.correo_verificado, v.codigo_hash, v.vence_en,
                v.intentos, v.usado_en
         FROM authentication.cuentas AS c
         JOIN authentication.codigos_verificacion AS v ON v.cuenta_id = c.id
         WHERE c.correo = $1
         FOR UPDATE OF c, v`,
        [correo]
      );
      const verificacion = resultado.rows[0];
      if (
        !verificacion ||
        verificacion.correo_verificado ||
        verificacion.usado_en ||
        new Date(verificacion.vence_en) <= new Date() ||
        verificacion.intentos >= 5
      ) {
        return false;
      }

      const coincide = timingSafeEqual(
        Buffer.from(verificacion.codigo_hash, 'hex'),
        Buffer.from(codigoHash, 'hex')
      );
      if (!coincide) {
        await client.query(
          `UPDATE authentication.codigos_verificacion
           SET intentos = intentos + 1
           WHERE cuenta_id = $1`,
          [verificacion.id]
        );
        return false;
      }

      await client.query(
        `UPDATE authentication.codigos_verificacion
         SET usado_en = CURRENT_TIMESTAMP
         WHERE cuenta_id = $1`,
        [verificacion.id]
      );
      await client.query(
        `UPDATE authentication.cuentas
         SET correo_verificado = TRUE, actualizado_en = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [verificacion.id]
      );
      return true;
    });
  }

  async reenviarCodigo(correo, codigoHash) {
    return this.#enTransaccion(async client => {
      const resultado = await client.query(
        `SELECT id, correo, nombre, correo_verificado
         FROM authentication.cuentas
         WHERE correo = $1
         FOR UPDATE`,
        [correo]
      );
      const cuenta = resultado.rows[0];
      if (!cuenta || cuenta.correo_verificado) {
        return null;
      }

      await this.#guardarCodigoVerificacion(client, cuenta.id, codigoHash);
      return cuenta;
    });
  }

  async crearEstadoOAuth(proveedor, stateHash) {
    await this.#pool.query(
      `INSERT INTO authentication.oauth_states
         (state_hash, proveedor, creado_en, vence_en)
       VALUES ($1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '10 minutes')`,
      [stateHash, proveedor]
    );
  }

  async consumirEstadoOAuth(proveedor, stateHash) {
    const resultado = await this.#pool.query(
      `UPDATE authentication.oauth_states
       SET consumido_en = CURRENT_TIMESTAMP
       WHERE proveedor = $1
         AND state_hash = $2
         AND consumido_en IS NULL
         AND vence_en > CURRENT_TIMESTAMP
       RETURNING state_hash`,
      [proveedor, stateHash]
    );
    return resultado.rowCount === 1;
  }

  async crearOVincularCuentaOAuth(perfil) {
    return this.#enTransaccion(async client => {
      const identidad = await client.query(
        `SELECT cuenta_id
         FROM authentication.identidades_oauth
         WHERE proveedor = $1 AND id_proveedor = $2
         FOR UPDATE`,
        [perfil.proveedor, perfil.idProveedor]
      );

      if (identidad.rows[0]) {
        const cuenta = await client.query(
          `SELECT id, correo, nombre, password_hash, correo_verificado
           FROM authentication.cuentas
           WHERE id = $1`,
          [identidad.rows[0].cuenta_id]
        );
        if (!cuenta.rows[0]) {
          throw crearError('La identidad social no tiene una cuenta asociada', 500);
        }
        return this.#mapearCuenta(cuenta.rows[0]);
      }

      const resultadoCuenta = await client.query(
        `INSERT INTO authentication.cuentas
           (correo, nombre, password_hash, correo_verificado)
         VALUES ($1, $2, NULL, TRUE)
         ON CONFLICT (correo) DO UPDATE
         SET password_hash = CASE
               WHEN authentication.cuentas.correo_verificado THEN authentication.cuentas.password_hash
               ELSE NULL
             END,
             correo_verificado = TRUE,
             actualizado_en = CURRENT_TIMESTAMP
         RETURNING id, correo, nombre, password_hash, correo_verificado`,
        [perfil.correo, perfil.nombre]
      );
      const cuenta = resultadoCuenta.rows[0];

      const resultadoIdentidad = await client.query(
        `INSERT INTO authentication.identidades_oauth
           (cuenta_id, proveedor, id_proveedor)
         VALUES ($1, $2, $3)
         ON CONFLICT (proveedor, id_proveedor) DO NOTHING
         RETURNING cuenta_id`,
        [cuenta.id, perfil.proveedor, perfil.idProveedor]
      );

      if (resultadoIdentidad.rowCount === 0) {
        const identidadExistente = await client.query(
          `SELECT cuenta_id
           FROM authentication.identidades_oauth
           WHERE proveedor = $1 AND id_proveedor = $2`,
          [perfil.proveedor, perfil.idProveedor]
        );
        if (Number(identidadExistente.rows[0]?.cuenta_id) !== Number(cuenta.id)) {
          throw crearError('La identidad social ya está vinculada a otra cuenta', 409);
        }
      }

      return this.#mapearCuenta(cuenta);
    });
  }

  async crearCodigoOAuth(cuentaId, codigoHash) {
    await this.#pool.query(
      `INSERT INTO authentication.oauth_codigos
         (codigo_hash, cuenta_id, creado_en, vence_en)
       VALUES ($1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP + INTERVAL '5 minutes')`,
      [codigoHash, cuentaId]
    );
  }

  async consumirCodigoOAuth(codigoHash) {
    const resultado = await this.#pool.query(
      `UPDATE authentication.oauth_codigos AS oc
       SET usado_en = CURRENT_TIMESTAMP
       FROM authentication.cuentas AS c
       WHERE oc.codigo_hash = $1
         AND oc.cuenta_id = c.id
         AND oc.usado_en IS NULL
         AND oc.vence_en > CURRENT_TIMESTAMP
       RETURNING c.id, c.correo, c.nombre, c.password_hash, c.correo_verificado`,
      [codigoHash]
    );
    return resultado.rows[0] ? this.#mapearCuenta(resultado.rows[0]) : null;
  }

  async buscarCuentaPublica(id) {
    const resultado = await this.#pool.query(
      `SELECT id, correo, nombre, password_hash, correo_verificado
       FROM authentication.cuentas
       WHERE id = $1`,
      [id]
    );
    return resultado.rows[0] ? this.#mapearCuenta(resultado.rows[0]) : null;
  }

  async #guardarCodigoVerificacion(client, cuentaId, codigoHash) {
    await client.query(
      `INSERT INTO authentication.codigos_verificacion
         (cuenta_id, codigo_hash, creado_en, vence_en, intentos, usado_en)
       VALUES (
         $1,
         $2,
         CURRENT_TIMESTAMP,
         CURRENT_TIMESTAMP + INTERVAL '15 minutes',
         0,
         NULL
       )
       ON CONFLICT (cuenta_id) DO UPDATE
       SET codigo_hash = EXCLUDED.codigo_hash,
           creado_en = CURRENT_TIMESTAMP,
           vence_en = CURRENT_TIMESTAMP + INTERVAL '15 minutes',
           intentos = 0,
           usado_en = NULL`,
      [cuentaId, codigoHash]
    );
  }

  async #enTransaccion(operacion) {
    const client = await this.#pool.connect();
    try {
      await client.query('BEGIN');
      const resultado = await operacion(client);
      await client.query('COMMIT');
      return resultado;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (errorRollback) {
        console.error('No se pudo revertir la transacción de autenticación:', errorRollback);
      }
      throw error;
    } finally {
      client.release();
    }
  }

  #mapearCuenta(fila) {
    return new Cuenta({
      id: fila.id,
      correo: fila.correo,
      nombre: fila.nombre,
      passwordHash: fila.password_hash,
      correoVerificado: fila.correo_verificado
    });
  }
}

module.exports = AuthRepository;

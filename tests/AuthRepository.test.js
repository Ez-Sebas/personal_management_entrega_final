const test = require('node:test');
const assert = require('node:assert/strict');
const AuthRepository = require('../src/repositories/AuthRepository');

function crearPool(resolverConsulta) {
  const consultas = [];
  const client = {
    async query(sql, parametros = []) {
      consultas.push({ sql: sql.replace(/\s+/g, ' ').trim(), parametros });
      return resolverConsulta(sql, parametros);
    },
    release() {}
  };
  return {
    consultas,
    pool: {
      async connect() {
        return client;
      },
      async query(sql, parametros = []) {
        consultas.push({ sql: sql.replace(/\s+/g, ' ').trim(), parametros });
        return resolverConsulta(sql, parametros);
      }
    }
  };
}

test('el registro calcula vencimiento del código con el reloj de PostgreSQL', async () => {
  const { pool, consultas } = crearPool(sql => {
    if (sql.includes('INSERT INTO authentication.cuentas')) {
      return {
        rows: [{
          id: 12,
          correo: 'persona@ejemplo.com',
          nombre: 'Persona',
          password_hash: 'hash',
          correo_verificado: false
        }],
        rowCount: 1
      };
    }
    return { rows: [], rowCount: 1 };
  });
  const repositorio = new AuthRepository(pool);

  await repositorio.crearCuentaPendiente({
    correo: 'persona@ejemplo.com',
    nombre: 'Persona',
    passwordHash: 'hash',
    codigoHash: 'a'.repeat(64)
  });

  const consultaCodigo = consultas.find(({ sql }) =>
    sql.includes('INSERT INTO authentication.codigos_verificacion')
  );
  assert.match(consultaCodigo.sql, /CURRENT_TIMESTAMP \+ INTERVAL '15 minutes'/);
  assert.match(consultaCodigo.sql, /vence_en = CURRENT_TIMESTAMP \+ INTERVAL '15 minutes'/);
  assert.deepEqual(consultaCodigo.parametros, [12, 'a'.repeat(64)]);
});

test('el reenvío también calcula el nuevo vencimiento con el reloj de PostgreSQL', async () => {
  const { pool, consultas } = crearPool(sql => {
    if (sql.includes('SELECT id, correo, nombre, correo_verificado')) {
      return {
        rows: [{
          id: 12,
          correo: 'persona@ejemplo.com',
          nombre: 'Persona',
          correo_verificado: false
        }],
        rowCount: 1
      };
    }
    return { rows: [], rowCount: 1 };
  });
  const repositorio = new AuthRepository(pool);

  await repositorio.reenviarCodigo('persona@ejemplo.com', 'b'.repeat(64));

  const consultaCodigo = consultas.find(({ sql }) =>
    sql.includes('INSERT INTO authentication.codigos_verificacion')
  );
  assert.match(consultaCodigo.sql, /CURRENT_TIMESTAMP \+ INTERVAL '15 minutes'/);
  assert.deepEqual(consultaCodigo.parametros, [12, 'b'.repeat(64)]);
});

test('los vencimientos de state y código OAuth usan la hora de PostgreSQL', async () => {
  const { pool, consultas } = crearPool(() => ({ rows: [], rowCount: 1 }));
  const repositorio = new AuthRepository(pool);

  await repositorio.crearEstadoOAuth('google', 'c'.repeat(64));
  await repositorio.crearCodigoOAuth(12, 'd'.repeat(64));

  const consultaState = consultas.find(({ sql }) =>
    sql.includes('INSERT INTO authentication.oauth_states')
  );
  const consultaCodigo = consultas.find(({ sql }) =>
    sql.includes('INSERT INTO authentication.oauth_codigos')
  );
  assert.match(consultaState.sql, /CURRENT_TIMESTAMP \+ INTERVAL '10 minutes'/);
  assert.deepEqual(consultaState.parametros, ['c'.repeat(64), 'google']);
  assert.match(consultaCodigo.sql, /CURRENT_TIMESTAMP \+ INTERVAL '5 minutes'/);
  assert.deepEqual(consultaCodigo.parametros, ['d'.repeat(64), 12]);
});

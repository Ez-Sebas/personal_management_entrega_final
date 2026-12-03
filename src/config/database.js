const { Pool } = require('pg');

function crearPool(databaseUrl) {
  const pool = new Pool({
    connectionString: databaseUrl,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });
  pool.on('error', error => {
    console.error('Error inesperado en una conexión inactiva de PostgreSQL:', error.message);
  });
  return pool;
}

async function verificarConexion(pool) {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
}

module.exports = { crearPool, verificarConexion };

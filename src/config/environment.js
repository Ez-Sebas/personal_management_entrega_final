function required(env, nombre) {
  const valor = env[nombre]?.trim();
  if (!valor) {
    throw new Error(`Falta configurar la variable ${nombre}`);
  }
  return valor;
}

function cargarConfiguracion(env = process.env) {
  const databaseUrl = required(env, 'DATABASE_URL');
  if (!/^postgres(ql)?:\/\//i.test(databaseUrl)) {
    throw new Error('DATABASE_URL debe ser una URL de PostgreSQL');
  }

  const jwtSecret = required(env, 'JWT_SECRET');
  if (Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 bytes');
  }

  const port = Number(env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un puerto válido');
  }

  const corsOrigins = (env.CORS_ORIGIN || 'http://localhost:8081')
    .split(',')
    .map(origen => origen.trim())
    .filter(Boolean);

  return Object.freeze({
    nodeEnv: env.NODE_ENV || 'development',
    port,
    databaseUrl,
    jwtSecret,
    corsOrigins
  });
}

module.exports = { cargarConfiguracion };

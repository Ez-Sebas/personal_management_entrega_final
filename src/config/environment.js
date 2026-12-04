function required(env, nombre) {
  const valor = env[nombre]?.trim();
  if (!valor) {
    throw new Error(`Falta configurar la variable ${nombre}`);
  }
  return valor;
}

function cargarConfiguracion(env = process.env) {
  const jwtSecret = required(env, 'JWT_SECRET');
  if (Buffer.byteLength(jwtSecret, 'utf8') < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 bytes');
  }

  const nodeEnv = env.NODE_ENV || 'development';
  const urlConfigurada = required(env, 'PERSONAL_MANAGEMENT_URL');
  let personalManagementUrl;
  try {
    personalManagementUrl = new URL(urlConfigurada);
  } catch {
    throw new Error('PERSONAL_MANAGEMENT_URL debe ser una URL válida');
  }

  const hostLocal = ['localhost', '127.0.0.1', '[::1]'].includes(personalManagementUrl.hostname);
  if (
    personalManagementUrl.protocol !== 'https:' &&
    !(nodeEnv !== 'production' && hostLocal && personalManagementUrl.protocol === 'http:')
  ) {
    throw new Error('PERSONAL_MANAGEMENT_URL debe usar HTTPS fuera del entorno local');
  }
  if (personalManagementUrl.pathname !== '/' || personalManagementUrl.search || personalManagementUrl.hash) {
    throw new Error('PERSONAL_MANAGEMENT_URL debe apuntar a la raíz del microservicio');
  }

  const port = Number(env.PORT || 3002);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un puerto válido');
  }
  const timeoutMs = Number(env.PERSONAL_MANAGEMENT_TIMEOUT_MS || 90000);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 120000) {
    throw new Error('PERSONAL_MANAGEMENT_TIMEOUT_MS debe estar entre 1000 y 120000');
  }
  const corsOrigins = (env.CORS_ORIGIN || 'http://localhost:8081')
    .split(',')
    .map(origen => origen.trim())
    .filter(Boolean);

  return Object.freeze({
    nodeEnv,
    port,
    jwtSecret,
    corsOrigins,
    personalManagement: Object.freeze({
      url: personalManagementUrl.toString().replace(/\/$/, ''),
      timeoutMs
    })
  });
}

module.exports = { cargarConfiguracion };

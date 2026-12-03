function required(env, name) {
  const value = env[name]?.trim();
  if (!value) {
    throw new Error(`Falta configurar la variable ${name}`);
  }
  return value;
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

  const port = Number(env.PORT || env.SERVER_PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT debe ser un puerto válido');
  }

  const corsOrigins = (env.CORS_ORIGIN || 'http://localhost:8081')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  const facebookGraphVersion = env.FACEBOOK_GRAPH_VERSION || 'v27.0';
  if (!/^v\d+\.\d+$/.test(facebookGraphVersion)) {
    throw new Error('FACEBOOK_GRAPH_VERSION debe tener el formato vN.N');
  }

  return Object.freeze({
    nodeEnv: env.NODE_ENV || 'development',
    port,
    databaseUrl,
    jwtSecret,
    jwtExpiresIn: env.JWT_EXPIRES_IN || '1h',
    corsOrigins,
    oauth: {
      appRedirectUrl: env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',
      google: {
        clientId: env.GOOGLE_CLIENT_ID || '',
        clientSecret: env.GOOGLE_CLIENT_SECRET || '',
        callbackUrl: env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback'
      },
      facebook: {
        appId: env.FACEBOOK_APP_ID || '',
        appSecret: env.FACEBOOK_APP_SECRET || '',
        graphVersion: facebookGraphVersion,
        callbackUrl: env.FACEBOOK_CALLBACK_URL || 'http://localhost:3001/api/auth/facebook/callback'
      }
    },
    emailjs: {
      serviceId: env.EMAILJS_SERVICE_ID || '',
      templateId: env.EMAILJS_TEMPLATE_ID || '',
      publicKey: env.EMAILJS_PUBLIC_KEY || '',
      privateKey: env.EMAILJS_PRIVATE_KEY || ''
    }
  });
}

module.exports = { cargarConfiguracion };

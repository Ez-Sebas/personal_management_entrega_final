const test = require('node:test');
const assert = require('node:assert/strict');
const { GoogleOAuthStrategy, FacebookOAuthStrategy } = require('../src/services/OAuthStrategies');

const configuracion = {
  oauth: {
    google: {
      clientId: 'google-client',
      clientSecret: 'google-secret',
      callbackUrl: 'https://auth.example.com/api/auth/google/callback'
    },
    facebook: {
      appId: 'facebook-app',
      appSecret: 'facebook-secret',
      graphVersion: 'v27.0',
      callbackUrl: 'https://auth.example.com/api/auth/facebook/callback'
    }
  }
};

test('Google solicita únicamente openid, email y profile', () => {
  const estrategia = new GoogleOAuthStrategy(configuracion);
  const url = new URL(estrategia.crearURLAutorizacion('state-seguro'));

  assert.equal(url.origin, 'https://accounts.google.com');
  assert.equal(url.searchParams.get('state'), 'state-seguro');
  assert.equal(url.searchParams.get('scope'), 'openid email profile');
});

test('Facebook solicita únicamente email y public_profile', () => {
  const estrategia = new FacebookOAuthStrategy(configuracion);
  const url = new URL(estrategia.crearURLAutorizacion('state-seguro'));

  assert.equal(url.origin, 'https://www.facebook.com');
  assert.equal(url.pathname, '/v27.0/dialog/oauth');
  assert.equal(url.searchParams.get('scope'), 'email public_profile');
});

test('no construye la URL si faltan credenciales del proveedor', () => {
  const estrategia = new GoogleOAuthStrategy({
    oauth: { google: { clientId: '', clientSecret: '', callbackUrl: '' } }
  });

  assert.throws(() => estrategia.crearURLAutorizacion('state'), { estado: 503 });
});

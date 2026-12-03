const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const OAuthService = require('../src/services/OAuthService');
const Cuenta = require('../src/models/Cuenta');
const { generarHashToken } = require('../src/utils/password');

const configuracion = {
  jwtSecret: 'secreto-de-prueba-con-mas-de-32-caracteres',
  jwtExpiresIn: '1h',
  oauth: { appRedirectUrl: 'https://auth.example.com/api/auth/oauth/resultado' }
};

function crearRepositorioFalso() {
  const estados = new Map();
  const codigos = new Map();
  const cuenta = new Cuenta({
    id: 9,
    correo: 'persona@ejemplo.com',
    nombre: 'Ana',
    correoVerificado: true
  });

  return {
    estados,
    codigos,
    async crearEstadoOAuth(proveedor, hash, venceEn) {
      estados.set(hash, { proveedor, venceEn, consumido: false });
    },
    async consumirEstadoOAuth(proveedor, hash) {
      const estado = estados.get(hash);
      if (!estado || estado.proveedor !== proveedor || estado.consumido) return false;
      estado.consumido = true;
      return true;
    },
    async crearOVincularCuentaOAuth() {
      return cuenta;
    },
    async crearCodigoOAuth(cuentaId, hash, venceEn) {
      codigos.set(hash, { cuentaId, venceEn, usado: false });
    },
    async consumirCodigoOAuth(hash) {
      const codigo = codigos.get(hash);
      if (!codigo || codigo.usado) return null;
      codigo.usado = true;
      return cuenta;
    }
  };
}

test('OAuth guarda state como hash y el código de intercambio se usa una sola vez', async () => {
  const repositorio = crearRepositorioFalso();
  const estrategias = {
    google: {
      crearURLAutorizacion(state) {
        return `https://accounts.google.com/?state=${state}`;
      },
      async obtenerPerfil() {
        return {
          proveedor: 'google',
          idProveedor: 'google-id-ficticio',
          correo: 'persona@ejemplo.com',
          nombre: 'Ana'
        };
      }
    }
  };
  const servicio = new OAuthService(repositorio, estrategias, configuracion);

  const urlInicio = new URL(await servicio.iniciar('google'));
  const state = urlInicio.searchParams.get('state');
  assert.equal(repositorio.estados.has(generarHashToken(state)), true);
  assert.equal(repositorio.estados.has(state), false);

  const destino = new URL(await servicio.procesarCallback('google', {
    code: 'codigo-proveedor',
    state
  }));
  const codigo = destino.searchParams.get('codigo');
  assert.match(codigo, /^[0-9a-f]{64}$/);
  assert.equal(repositorio.codigos.has(generarHashToken(codigo)), true);
  assert.equal(repositorio.codigos.has(codigo), false);

  const resultado = await servicio.intercambiarCodigo(codigo);
  const payload = jwt.verify(resultado.token, configuracion.jwtSecret, {
    algorithms: ['HS256']
  });
  assert.equal(payload.sub, '9');
  await assert.rejects(servicio.intercambiarCodigo(codigo), { estado: 401 });
});

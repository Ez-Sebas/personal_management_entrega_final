const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const AuthService = require('../src/services/AuthService');
const Cuenta = require('../src/models/Cuenta');
const EventBus = require('../src/utils/EventBus');
const {
  generarHashPassword,
  verificarPassword,
  generarHashToken
} = require('../src/utils/password');

const configuracion = {
  jwtSecret: 'secreto-de-prueba-con-mas-de-32-caracteres',
  jwtExpiresIn: '1h'
};

test('registra una cuenta pendiente sin devolver contraseña ni código', async () => {
  let guardado;
  let correoEnviado;
  const repositorio = {
    async crearCuentaPendiente(datos) {
      guardado = datos;
      return new Cuenta({
        id: 1,
        correo: datos.correo,
        nombre: datos.nombre,
        passwordHash: datos.passwordHash
      });
    }
  };
  const eventos = new EventBus();
  eventos.suscribir(AuthService.EVENTO_CODIGO_VERIFICACION, datos => {
    correoEnviado = datos;
  });
  const servicio = new AuthService(repositorio, eventos, configuracion);

  const resultado = await servicio.registrar({
    correo: ' Persona@Ejemplo.com ',
    nombre: 'Ana María',
    password: 'ClaveSegura1'
  });

  assert.equal(guardado.correo, 'persona@ejemplo.com');
  assert.equal(await verificarPassword('ClaveSegura1', guardado.passwordHash), true);
  assert.equal(
    generarHashToken(correoEnviado.codigo, configuracion.jwtSecret),
    guardado.codigoHash
  );
  assert.equal(resultado.correoVerificado, false);
  assert.equal('passwordHash' in resultado, false);
  assert.equal('codigo' in resultado, false);
});

test('verifica el código con correo normalizado y rechaza códigos inválidos', async () => {
  let correoConsultado;
  let hashConsultado;
  const repositorio = {
    async verificarCodigo(correo, hash) {
      correoConsultado = correo;
      hashConsultado = hash;
      return hash === generarHashToken('123456', configuracion.jwtSecret);
    }
  };
  const servicio = new AuthService(repositorio, new EventBus(), configuracion);

  await servicio.verificarCorreo({ correo: ' PERSONA@EJEMPLO.COM ', codigo: '123456' });

  assert.equal(correoConsultado, 'persona@ejemplo.com');
  assert.equal(hashConsultado, generarHashToken('123456', configuracion.jwtSecret));
  await assert.rejects(
    servicio.verificarCorreo({ correo: 'persona@ejemplo.com', codigo: '000000' }),
    { estado: 400 }
  );
});

test('el login emite JWT HS256 y bloquea una contraseña correcta sin verificar', async () => {
  const passwordHash = await generarHashPassword('ClaveSegura1');
  const fila = {
    id: '7',
    correo: 'persona@ejemplo.com',
    nombre: 'Ana',
    password_hash: passwordHash,
    correo_verificado: true
  };
  const servicio = new AuthService({
    async buscarCredenciales() {
      return fila;
    }
  }, new EventBus(), configuracion);

  const resultado = await servicio.iniciarSesion({
    correo: 'PERSONA@EJEMPLO.COM',
    password: 'ClaveSegura1'
  });
  const payload = jwt.verify(resultado.token, configuracion.jwtSecret, {
    algorithms: ['HS256']
  });

  assert.equal(payload.sub, '7');
  assert.equal(payload.email, 'persona@ejemplo.com');
  assert.equal(resultado.cuenta.passwordHash, undefined);

  fila.correo_verificado = false;
  await assert.rejects(
    servicio.iniciarSesion({ correo: fila.correo, password: 'ClaveSegura1' }),
    { estado: 403 }
  );
});

test('el correo inexistente y la contraseña errada comparten el mismo 401', async () => {
  const hash = await generarHashPassword('ClaveSegura1');
  const servicio = new AuthService({
    async buscarCredenciales(correo) {
      return correo === 'persona@ejemplo.com'
        ? {
            id: '1',
            correo,
            nombre: 'Ana',
            password_hash: hash,
            correo_verificado: true
          }
        : null;
    }
  }, new EventBus(), configuracion);

  await assert.rejects(
    servicio.iniciarSesion({ correo: 'persona@ejemplo.com', password: 'OtraClave2' }),
    { estado: 401, message: 'Correo o contraseña incorrectos' }
  );
  await assert.rejects(
    servicio.iniciarSesion({ correo: 'inexistente@ejemplo.com', password: 'OtraClave2' }),
    { estado: 401, message: 'Correo o contraseña incorrectos' }
  );
});

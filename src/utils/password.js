const {
  randomBytes,
  scrypt: scryptCallback,
  timingSafeEqual,
  createHash,
  createHmac,
  randomInt
} = require('node:crypto');
const { promisify } = require('node:util');

const scrypt = promisify(scryptCallback);
const LARGO_HASH = 64;

async function derivarHash(password, salt) {
  return scrypt(password, salt, LARGO_HASH, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024
  });
}

async function generarHashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await derivarHash(password, salt);
  return `scrypt$${salt}$${Buffer.from(hash).toString('hex')}`;
}

async function verificarPassword(password, valorGuardado) {
  const partes = typeof valorGuardado === 'string' ? valorGuardado.split('$') : [];
  if (
    partes.length !== 3 ||
    partes[0] !== 'scrypt' ||
    !/^[0-9a-f]{32}$/.test(partes[1]) ||
    !/^[0-9a-f]{128}$/.test(partes[2])
  ) {
    return false;
  }

  const esperado = Buffer.from(partes[2], 'hex');
  const calculado = Buffer.from(await derivarHash(password, partes[1]));
  return timingSafeEqual(esperado, calculado);
}

function generarCodigoVerificacion() {
  return randomInt(0, 1000000).toString().padStart(6, '0');
}

function generarTokenAleatorio() {
  return randomBytes(32).toString('hex');
}

function generarHashToken(valor, secreto) {
  const hash = secreto ? createHmac('sha256', secreto) : createHash('sha256');
  return hash.update(valor, 'utf8').digest('hex');
}

module.exports = {
  generarHashPassword,
  verificarPassword,
  generarCodigoVerificacion,
  generarTokenAleatorio,
  generarHashToken
};

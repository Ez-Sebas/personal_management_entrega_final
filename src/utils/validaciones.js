const { crearError } = require('./errors');

const TIPOS_TELEFONO = Object.freeze(['Celular', 'Fijo', 'Trabajo', 'Otro']);

function errorCampo(campo, mensaje) {
  throw crearError(`El campo ${campo} ${mensaje}`, 400, [
    { campo, mensaje }
  ]);
}

function textoRequerido(valor, campo, maximo) {
  if (typeof valor !== 'string') {
    errorCampo(campo, 'es obligatorio y debe ser texto');
  }

  const texto = valor.trim();
  if (!texto) {
    errorCampo(campo, 'es obligatorio');
  }
  if ([...texto].length > maximo) {
    errorCampo(campo, `no puede superar ${maximo} caracteres`);
  }
  return texto;
}

function textoOpcional(valor, campo, maximo) {
  if (valor === undefined || valor === null) {
    return null;
  }
  if (typeof valor !== 'string') {
    errorCampo(campo, 'debe ser texto');
  }

  const texto = valor.trim();
  if (!texto) {
    return null;
  }
  if ([...texto].length > maximo) {
    errorCampo(campo, `no puede superar ${maximo} caracteres`);
  }
  return texto;
}

function enteroPositivo(valor, campo) {
  const numero = typeof valor === 'string' && valor.trim() ? Number(valor) : valor;
  if (!Number.isSafeInteger(numero) || numero <= 0) {
    errorCampo(campo, 'debe ser un entero positivo');
  }
  return numero;
}

function indicador(valor, campo) {
  if (valor === 0 || valor === 1 || valor === '0' || valor === '1') {
    return Number(valor);
  }
  errorCampo(campo, 'debe ser 0 o 1');
}

function fechaNacimiento(valor, campo = 'fechaNacimiento') {
  let fecha;
  if (valor instanceof Date && !Number.isNaN(valor.getTime())) {
    fecha = valor.toISOString().slice(0, 10);
  } else if (typeof valor === 'string') {
    fecha = valor.trim();
  }

  const coincidencia = typeof fecha === 'string'
    ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha)
    : null;
  if (!coincidencia) {
    errorCampo(campo, 'debe tener una fecha válida con formato AAAA-MM-DD');
  }

  const fechaUTC = new Date(`${fecha}T00:00:00.000Z`);
  if (
    Number.isNaN(fechaUTC.getTime()) ||
    fechaUTC.toISOString().slice(0, 10) !== fecha
  ) {
    errorCampo(campo, 'debe ser una fecha real');
  }

  const hoy = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const partesHoy = Object.fromEntries(hoy.map(parte => [parte.type, parte.value]));
  const fechaHoy = `${partesHoy.year}-${partesHoy.month}-${partesHoy.day}`;
  if (fecha > fechaHoy) {
    errorCampo(campo, 'no puede ser una fecha futura');
  }
  return fecha;
}

function calcularEdad(fecha, hoy = new Date()) {
  const [anioNacimiento, mesNacimiento, diaNacimiento] = fecha.split('-').map(Number);
  const partesHoy = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(hoy);
  const valoresHoy = Object.fromEntries(partesHoy.map(parte => [parte.type, Number(parte.value)]));

  let edad = valoresHoy.year - anioNacimiento;
  if (
    valoresHoy.month < mesNacimiento ||
    (valoresHoy.month === mesNacimiento && valoresHoy.day < diaNacimiento)
  ) {
    edad -= 1;
  }
  return edad;
}

function numeroTelefono(valor) {
  const numero = textoRequerido(valor, 'numeroTelefono', 16);
  if (!/^\+?[0-9]{7,15}$/.test(numero)) {
    errorCampo('numeroTelefono', 'debe contener entre 7 y 15 dígitos y puede iniciar con +');
  }
  return numero;
}

function tipoTelefono(valor) {
  const tipo = textoRequerido(valor, 'tipoTelefono', 10);
  if (!TIPOS_TELEFONO.includes(tipo)) {
    errorCampo('tipoTelefono', 'debe ser Celular, Fijo, Trabajo u Otro');
  }
  return tipo;
}

function direccionWeb(valor, campo, maximo = 2048) {
  const direccion = textoRequerido(valor, campo, maximo);
  let url;
  try {
    url = new URL(direccion);
  } catch {
    errorCampo(campo, 'debe ser una dirección web válida que inicie con http:// o https://');
  }
  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    errorCampo(campo, 'debe ser una dirección web válida que inicie con http:// o https://');
  }
  return direccion;
}

module.exports = {
  TIPOS_TELEFONO,
  textoRequerido,
  textoOpcional,
  enteroPositivo,
  indicador,
  fechaNacimiento,
  calcularEdad,
  numeroTelefono,
  tipoTelefono,
  direccionWeb
};

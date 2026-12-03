const { crearError } = require('./errors');

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validarCorreo(valor) {
  const correo = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
  if (correo.length > 254 || !CORREO_VALIDO.test(correo)) {
    throw crearError('El campo correo debe tener un formato válido', 400, [
      { campo: 'correo', mensaje: 'Formato de correo inválido' }
    ]);
  }
  return correo;
}

function validarPassword(valor) {
  if (
    typeof valor !== 'string' ||
    valor.length < 8 ||
    !/[A-Z]/.test(valor) ||
    !/[a-z]/.test(valor) ||
    !/[0-9]/.test(valor)
  ) {
    throw crearError(
      'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número',
      400,
      [{ campo: 'password', mensaje: 'La contraseña no cumple los requisitos' }]
    );
  }
  return valor;
}

function validarNombre(valor) {
  const nombre = typeof valor === 'string' ? valor.trim() : '';
  if (!nombre || nombre.length > 100) {
    throw crearError('El campo nombre es obligatorio y admite hasta 100 caracteres', 400, [
      { campo: 'nombre', mensaje: 'Nombre inválido' }
    ]);
  }
  return nombre;
}

function validarCodigo(valor) {
  if (typeof valor !== 'string' || !/^\d{6}$/.test(valor)) {
    throw crearError('El código debe contener seis dígitos', 400, [
      { campo: 'codigo', mensaje: 'Formato de código inválido' }
    ]);
  }
  return valor;
}

module.exports = { validarCorreo, validarPassword, validarNombre, validarCodigo };

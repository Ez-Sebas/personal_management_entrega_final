const test = require('node:test');
const assert = require('node:assert/strict');
const UsuarioService = require('../src/services/UsuarioService');

const filaUsuario = {
  id: 8,
  primer_nombre: 'Ana',
  segundo_nombre: null,
  primer_apellido: 'Rojas',
  segundo_apellido: null,
  fecha_nacimiento: '1998-04-15',
  ciudad_domicilio: 'Bogotá',
  estado: 1
};

test('calcula edad en servidor e ignora edad y estado enviados por cliente', async () => {
  let guardado;
  const repositorio = {
    async crear(usuario) {
      guardado = usuario;
      return { id: 8 };
    },
    async buscarPorId() {
      return filaUsuario;
    }
  };
  const servicio = new UsuarioService(
    repositorio,
    { async listarPorUsuario() { return []; } },
    { async listarPorUsuario() { return []; } }
  );

  const resultado = await servicio.crear({
    primerNombre: ' Ana ',
    primerApellido: 'Rojas',
    fechaNacimiento: '1998-04-15',
    ciudadDomicilio: 'Bogotá',
    edad: 999,
    estado: 0
  });

  assert.equal(guardado.estado, 1);
  assert.equal(resultado.estado, 1);
  assert.equal(resultado.edad, new Date().getFullYear() - 1998 - (
    new Date().getMonth() < 3 ||
    (new Date().getMonth() === 3 && new Date().getDate() < 15) ? 1 : 0
  ));
});

test('el borrado de una persona cambia su estado y no elimina la fila', async () => {
  let idDesactivado;
  const repositorio = {
    async buscarPorId() { return filaUsuario; },
    async desactivar(id) {
      idDesactivado = id;
      return true;
    }
  };
  const servicio = new UsuarioService(repositorio, {}, {});

  const resultado = await servicio.eliminar('8');

  assert.equal(idDesactivado, 8);
  assert.equal(resultado.mensaje, 'Usuario eliminado correctamente');
});

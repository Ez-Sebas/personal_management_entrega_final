const { crearError } = require('../utils/errors');

async function mapearConcurrente(elementos, limite, operacion) {
  const resultados = new Array(elementos.length);
  let siguiente = 0;
  let errorOperacion;
  const trabajadores = Array.from(
    { length: Math.min(limite, elementos.length) },
    async () => {
      while (siguiente < elementos.length && !errorOperacion) {
        const indice = siguiente;
        siguiente += 1;
        try {
          resultados[indice] = await operacion(elementos[indice]);
        } catch (error) {
          errorOperacion = error;
        }
      }
    }
  );
  await Promise.all(trabajadores);
  if (errorOperacion) {
    throw errorOperacion;
  }
  return resultados;
}

class GestionClient {
  #configuracion;
  #fetch;

  constructor(configuracion, fetchImpl = globalThis.fetch) {
    this.#configuracion = configuracion.personalManagement;
    this.#fetch = fetchImpl;
  }

  async obtenerPersonas(authorization) {
    const resumenes = await this.#solicitar('/api/usuarios', authorization);
    if (!Array.isArray(resumenes)) {
      throw crearError('El servicio de gestión devolvió una lista inválida de personas', 502);
    }

    const personas = await mapearConcurrente(resumenes, 5, resumen => {
      const id = Number(resumen?.id);
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw crearError('El servicio de gestión devolvió una persona sin identificador válido', 502);
      }
      return this.#solicitar(`/api/usuarios/${id}`, authorization);
    });

    for (const persona of personas) {
      if (
        !persona ||
        typeof persona.nombreCompleto !== 'string' ||
        typeof persona.fechaNacimiento !== 'string' ||
        !Number.isInteger(persona.edad) ||
        typeof persona.ciudadDomicilio !== 'string' ||
        ![0, 1].includes(persona.estado) ||
        !Array.isArray(persona.telefonos) ||
        !Array.isArray(persona.perfilesSociales)
      ) {
        throw crearError('El servicio de gestión devolvió un detalle incompleto de persona', 502);
      }
      if (
        persona.telefonos.some(telefono =>
          typeof telefono.numeroTelefono !== 'string' ||
          typeof telefono.tipoTelefono !== 'string' ||
          ![0, 1].includes(telefono.activo)
        ) ||
        persona.perfilesSociales.some(perfil =>
          typeof perfil.urlPerfil !== 'string' ||
          typeof perfil.redSocial?.nombre !== 'string'
        )
      ) {
        throw crearError('El servicio de gestión devolvió relaciones incompletas', 502);
      }
    }

    return personas.filter(persona => persona.estado === 1);
  }

  async #solicitar(ruta, authorization) {
    let respuesta;
    try {
      respuesta = await this.#fetch(
        new URL(ruta, `${this.#configuracion.url}/`),
        {
          headers: {
            Authorization: authorization,
            Accept: 'application/json'
          },
          signal: AbortSignal.timeout(this.#configuracion.timeoutMs)
        }
      );
    } catch (error) {
      console.error('No se pudo contactar al microservicio de gestión:', error.name);
      throw crearError('El microservicio de gestión no está disponible', 503);
    }

    let datos;
    try {
      datos = await respuesta.json();
    } catch (error) {
      console.error('El microservicio de gestión respondió con JSON inválido:', error.name);
      throw crearError('El microservicio de gestión devolvió una respuesta inválida', 502);
    }

    if (!respuesta.ok) {
      console.error('El microservicio de gestión respondió con error:', respuesta.status);
      throw crearError('No se pudieron obtener los datos del microservicio de gestión', 502);
    }
    return datos;
  }
}

module.exports = GestionClient;

const { crearError } = require('../utils/errors');

async function solicitarJSON(url, opciones, proveedor) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      ...opciones,
      signal: AbortSignal.timeout(15000)
    });
  } catch (error) {
    console.error(`Falló la comunicación OAuth con ${proveedor}:`, error.name);
    throw crearError(`No fue posible comunicarse con ${proveedor}. Inténtelo de nuevo.`, 502);
  }

  let datos;
  try {
    datos = await respuesta.json();
  } catch (error) {
    console.error(`Respuesta JSON inválida de ${proveedor}:`, error.name);
    throw crearError(`El proveedor ${proveedor} devolvió una respuesta inválida`, 502);
  }

  if (!respuesta.ok || datos.error) {
    console.error(`El proveedor ${proveedor} rechazó la solicitud OAuth:`, respuesta.status);
    throw crearError(`No se pudo completar el ingreso con ${proveedor}`, 502);
  }

  return datos;
}

class GoogleOAuthStrategy {
  #configuracion;

  constructor(configuracion) {
    this.#configuracion = configuracion.oauth.google;
  }

  crearURLAutorizacion(state) {
    this.#validarConfiguracion();
    const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search = new URLSearchParams({
      client_id: this.#configuracion.clientId,
      redirect_uri: this.#configuracion.callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      state
    }).toString();
    return url.toString();
  }

  async obtenerPerfil(code) {
    this.#validarConfiguracion();
    const datosToken = await solicitarJSON(
      'https://oauth2.googleapis.com/token',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: this.#configuracion.clientId,
          client_secret: this.#configuracion.clientSecret,
          redirect_uri: this.#configuracion.callbackUrl,
          grant_type: 'authorization_code'
        })
      },
      'Google'
    );

    if (!datosToken.access_token) {
      throw crearError('Google no entregó un token de acceso', 502);
    }

    const perfil = await solicitarJSON(
      'https://openidconnect.googleapis.com/v1/userinfo',
      { headers: { Authorization: `Bearer ${datosToken.access_token}` } },
      'Google'
    );
    if (!perfil.sub || !perfil.email) {
      throw crearError('Google no entregó el identificador y correo requeridos', 400);
    }
    if (perfil.email_verified !== true) {
      throw crearError('La cuenta de Google debe tener el correo verificado', 403);
    }

    return {
      proveedor: 'google',
      idProveedor: perfil.sub,
      correo: perfil.email,
      nombre: perfil.name || perfil.email
    };
  }

  #validarConfiguracion() {
    if (!this.#configuracion.clientId || !this.#configuracion.clientSecret) {
      throw crearError('El ingreso con Google no está configurado en el servidor', 503);
    }
  }
}

class FacebookOAuthStrategy {
  #configuracion;

  constructor(configuracion) {
    this.#configuracion = configuracion.oauth.facebook;
  }

  crearURLAutorizacion(state) {
    this.#validarConfiguracion();
    const version = this.#configuracion.graphVersion;
    const url = new URL(`https://www.facebook.com/${version}/dialog/oauth`);
    url.search = new URLSearchParams({
      client_id: this.#configuracion.appId,
      redirect_uri: this.#configuracion.callbackUrl,
      response_type: 'code',
      scope: 'email public_profile',
      state
    }).toString();
    return url.toString();
  }

  async obtenerPerfil(code) {
    this.#validarConfiguracion();
    const version = this.#configuracion.graphVersion;
    const urlToken = new URL(`https://graph.facebook.com/${version}/oauth/access_token`);
    urlToken.search = new URLSearchParams({
      client_id: this.#configuracion.appId,
      client_secret: this.#configuracion.appSecret,
      redirect_uri: this.#configuracion.callbackUrl,
      code
    }).toString();
    const datosToken = await solicitarJSON(urlToken, {}, 'Facebook');

    if (!datosToken.access_token) {
      throw crearError('Facebook no entregó un token de acceso', 502);
    }

    const urlPerfil = new URL(`https://graph.facebook.com/${version}/me`);
    urlPerfil.searchParams.set('fields', 'id,name,email');
    const perfil = await solicitarJSON(
      urlPerfil,
      { headers: { Authorization: `Bearer ${datosToken.access_token}` } },
      'Facebook'
    );
    if (!perfil.id || !perfil.email) {
      throw crearError('Facebook no entregó un correo. Revise los permisos de la aplicación.', 400);
    }

    return {
      proveedor: 'facebook',
      idProveedor: perfil.id,
      correo: perfil.email,
      nombre: perfil.name || perfil.email
    };
  }

  #validarConfiguracion() {
    if (!this.#configuracion.appId || !this.#configuracion.appSecret) {
      throw crearError('El ingreso con Facebook no está configurado en el servidor', 503);
    }
  }
}

module.exports = { GoogleOAuthStrategy, FacebookOAuthStrategy };

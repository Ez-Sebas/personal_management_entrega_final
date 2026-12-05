const { crearError } = require('../utils/errors');

class AuthController {
  #authService;
  #oauthService;

  constructor(authService, oauthService) {
    this.#authService = authService;
    this.#oauthService = oauthService;
  }

  async registro(req, res) {
    const cuenta = await this.#authService.registrar(req.body);
    return res.status(201).json({
      mensaje: 'Cuenta creada. Revise su correo para ingresar el código de verificación.',
      cuenta
    });
  }

  async verificar(req, res) {
    const resultado = await this.#authService.verificarCorreo(req.body);
    return res.status(200).json(resultado);
  }

  async reenviarVerificacion(req, res) {
    const resultado = await this.#authService.reenviarVerificacion(req.body);
    return res.status(200).json(resultado);
  }

  async login(req, res) {
    const resultado = await this.#authService.iniciarSesion(req.body);
    return res.status(200).json(resultado);
  }

  async iniciarOAuth(req, res, proveedor) {
    res.set('Cache-Control', 'no-store');
    const url = await this.#oauthService.iniciar(proveedor);
    return res.redirect(302, url);
  }

  async callbackOAuth(req, res, proveedor) {
    res.set('Cache-Control', 'no-store');
    const destino = await this.#oauthService.procesarCallback(proveedor, {
      code: req.query.code,
      state: req.query.state,
      error: req.query.error
    });
    return res.redirect(302, destino);
  }

  async intercambiarCodigo(req, res) {
    const resultado = await this.#oauthService.intercambiarCodigo(req.body?.codigo);
    return res.status(200).json(resultado);
  }

  resultadoOAuth(req, res) {
    const codigo = req.query.codigo;
    if (typeof codigo !== 'string' || !/^[0-9a-f]{64}$/.test(codigo)) {
      throw crearError('No se recibió un código OAuth válido', 400);
    }

    const codigoSeguro = codigo.replace(/[&<>"']/g, caracter => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[caracter]);

    res.set({
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'Content-Type': 'text/html; charset=utf-8'
    });
    return res.status(200).send(
      `<!doctype html><html lang="es"><meta charset="utf-8"><title>Ingreso completado</title>` +
      `<body><h1>Ingreso completado</h1><p>Código de un solo uso:</p>` +
      `<code>${codigoSeguro}</code><p>Envíelo a POST /api/auth/oauth/token para obtener la sesión.</p></body></html>`
    );
  }

  async perfil(req, res) {
    const cuenta = await this.#authService.obtenerPerfil(req.sesion.id);
    return res.status(200).json(cuenta);
  }
}

module.exports = AuthController;

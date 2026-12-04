const PdfService = require('./PdfService');
const { registrarError } = require('../utils/errors');

class ReporteService {
  #gestionClient;
  #pdfService;

  constructor(gestionClient, pdfService = new PdfService()) {
    this.#gestionClient = gestionClient;
    this.#pdfService = pdfService;
  }

  async generar(correo, authorization) {
    try {
      const personas = await this.#gestionClient.obtenerPersonas(authorization);
      const fechaGeneracion = new Date();
      const pdf = await this.#pdfService.generar(personas, correo, fechaGeneracion);
      return {
        pdf,
        nombreArchivo: `reporte_personas_${PdfService.fechaBogota(fechaGeneracion)}.pdf`
      };
    } catch (error) {
      registrarError('ReporteService.generar', error);
      throw error;
    }
  }
}

module.exports = ReporteService;

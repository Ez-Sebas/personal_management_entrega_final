const PdfService = require('./PdfService');

class ReporteService {
  #gestionClient;
  #pdfService;

  constructor(gestionClient, pdfService = new PdfService()) {
    this.#gestionClient = gestionClient;
    this.#pdfService = pdfService;
  }

  async generar(correo, authorization) {
    const personas = await this.#gestionClient.obtenerPersonas(authorization);
    const fechaGeneracion = new Date();
    const pdf = await this.#pdfService.generar(personas, correo, fechaGeneracion);
    return {
      pdf,
      nombreArchivo: `reporte_personas_${PdfService.fechaBogota(fechaGeneracion)}.pdf`
    };
  }
}

module.exports = ReporteService;

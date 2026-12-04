class ReporteController {
  #servicio;

  constructor(servicio) {
    this.#servicio = servicio;
  }

  async personas(req, res) {
    const reporte = await this.#servicio.generar(
      req.sesion.correo,
      req.get('authorization')
    );
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${reporte.nombreArchivo}"`,
      'Content-Length': reporte.pdf.length,
      'Cache-Control': 'no-store'
    });
    return res.status(200).send(reporte.pdf);
  }
}

module.exports = ReporteController;

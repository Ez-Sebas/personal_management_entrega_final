const PDFDocument = require('pdfkit');

const MARGENES = Object.freeze({ top: 48, right: 48, bottom: 72, left: 48 });
const ESPACIO_PIE = 30;

function altoDisponible(doc) {
  return doc.page.height - doc.page.margins.bottom - ESPACIO_PIE;
}

function asegurarEspacio(doc, altura) {
  if (doc.y + altura > altoDisponible(doc)) {
    doc.addPage();
  }
}

function escribir(doc, texto, opciones = {}) {
  const font = opciones.negrita ? 'Helvetica-Bold' : 'Helvetica';
  const fontSize = opciones.fontSize || 10;
  const espacioPosterior = opciones.espacioPosterior ?? 4;
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  doc.font(font).fontSize(fontSize);
  const altura = doc.heightOfString(texto, { width, lineGap: 1 });
  asegurarEspacio(doc, altura + espacioPosterior);
  doc.text(texto, { width, lineGap: 1 });
  doc.y += espacioPosterior;
}

function dibujarSeparador(doc) {
  asegurarEspacio(doc, 14);
  const xInicial = doc.page.margins.left;
  const xFinal = doc.page.width - doc.page.margins.right;
  doc.moveTo(xInicial, doc.y)
    .lineTo(xFinal, doc.y)
    .strokeColor('#A0A0A0')
    .lineWidth(0.5)
    .stroke();
  doc.y += 12;
}

function fechaBogota(fecha) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(fecha);
  const valores = Object.fromEntries(partes.map(parte => [parte.type, parte.value]));
  return `${valores.year}-${valores.month}-${valores.day}`;
}

function fechaHoraBogota(fecha) {
  return fecha.toLocaleString('es-CO', {
    timeZone: 'America/Bogota',
    dateStyle: 'long',
    timeStyle: 'short'
  });
}

class PdfService {
  async generar(personas, correo, fecha = new Date()) {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: MARGENES,
        bufferPages: true
      });
      const fragmentos = [];
      doc.on('data', fragmento => fragmentos.push(fragmento));
      doc.on('error', reject);
      doc.on('end', () => resolve(Buffer.concat(fragmentos)));

      try {
        escribir(doc, 'Reporte de personas', {
          negrita: true,
          fontSize: 20,
          espacioPosterior: 12
        });
        escribir(doc, `Fecha y hora de generación: ${fechaHoraBogota(fecha)}`);
        escribir(doc, `Solicitado por: ${correo}`);
        escribir(doc, `Total de personas activas: ${personas.length}`, {
          espacioPosterior: 10
        });

        if (personas.length === 0) {
          escribir(doc, 'No hay personas activas registradas.', { fontSize: 12 });
        }

        personas.forEach((persona, indice) => {
          escribir(doc, `Persona ${indice + 1}`, {
            negrita: true,
            fontSize: 13,
            espacioPosterior: 7
          });
          escribir(doc, `Nombre completo: ${persona.nombreCompleto}`);
          escribir(doc, `Fecha de nacimiento: ${persona.fechaNacimiento}`);
          escribir(doc, `Edad: ${persona.edad}`);
          escribir(doc, `Ciudad: ${persona.ciudadDomicilio}`, { espacioPosterior: 7 });

          escribir(doc, 'Teléfonos', { negrita: true });
          if (persona.telefonos.length === 0) {
            escribir(doc, 'Sin registros');
          } else {
            persona.telefonos.forEach(telefono => {
              const estado = telefono.activo === 1 ? 'Activo' : 'Inactivo';
              escribir(
                doc,
                `- ${telefono.numeroTelefono} | Tipo: ${telefono.tipoTelefono} | Estado: ${estado}`
              );
            });
          }

          escribir(doc, 'Perfiles sociales', { negrita: true });
          if (persona.perfilesSociales.length === 0) {
            escribir(doc, 'Sin registros');
          } else {
            persona.perfilesSociales.forEach(perfil => {
              escribir(doc, `- ${perfil.redSocial.nombre}: ${perfil.urlPerfil}`);
            });
          }
          dibujarSeparador(doc);
        });

        const paginas = doc.bufferedPageRange();
        for (let indice = 0; indice < paginas.count; indice += 1) {
          doc.switchToPage(paginas.start + indice);
          doc.font('Helvetica')
            .fontSize(9)
            .fillColor('#555555')
            .text(
              `Página ${indice + 1} de ${paginas.count}`,
              doc.page.margins.left,
              doc.page.height - doc.page.margins.bottom - 16,
              {
                width: doc.page.width - doc.page.margins.left - doc.page.margins.right,
                align: 'center',
                lineBreak: false
              }
            );
        }
        doc.end();
      } catch (error) {
        doc.destroy(error);
        reject(error);
      }
    });
  }
}

PdfService.fechaBogota = fechaBogota;

module.exports = PdfService;

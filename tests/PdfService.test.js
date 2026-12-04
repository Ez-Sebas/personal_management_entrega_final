const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const PdfService = require('../src/services/PdfService');

function contarPaginas(pdf) {
  return (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
}

function extraerTexto(pdf) {
  const contenido = pdf.toString('latin1');
  const flujos = [];
  let cursor = 0;
  while (true) {
    const marca = contenido.indexOf('stream', cursor);
    if (marca < 0) break;
    let inicio = marca + 6;
    if (contenido[inicio] === '\r') inicio += 1;
    if (contenido[inicio] === '\n') inicio += 1;
    let fin = contenido.indexOf('endstream', inicio);
    if (fin < 0) break;
    while (fin > inicio && ['\r', '\n'].includes(contenido[fin - 1])) fin -= 1;
    try {
      flujos.push(zlib.inflateSync(pdf.subarray(inicio, fin)).toString('latin1'));
    } catch {
      cursor = fin + 9;
      continue;
    }
    cursor = fin + 9;
  }
  return flujos.flatMap(flujo =>
    [...flujo.matchAll(/\[([^\]]*)\]\s*TJ/g)].map(([, grupo]) =>
      [...grupo.matchAll(/<([0-9a-fA-F]+)>/g)]
        .map(([, hexadecimal]) => Buffer.from(hexadecimal, 'hex').toString('latin1'))
        .join('')
    )
  ).join('\n');
}

test('genera un PDF paginado con contenido vacío y personas sin relaciones', async () => {
  const servicio = new PdfService();
  const sinPersonas = await servicio.generar([], 'ana@example.com', new Date('2026-12-03T18:00:00Z'));
  assert.equal(sinPersonas.subarray(0, 5).toString(), '%PDF-');
  assert.equal(contarPaginas(sinPersonas), 1);
  assert.match(extraerTexto(sinPersonas), /No hay personas activas registradas/);
  assert.match(extraerTexto(sinPersonas), /Página 1 de 1/);

  const personas = Array.from({ length: 35 }, (_, indice) => ({
    nombreCompleto: `José García ${indice + 1}`,
    fechaNacimiento: '1990-01-15',
    edad: 36,
    ciudadDomicilio: 'Bogotá',
    telefonos: indice === 0
      ? [{ numeroTelefono: '+573001112233', tipoTelefono: 'Celular', activo: 1 }]
      : [],
    perfilesSociales: indice === 0
      ? [{
          redSocial: { nombre: 'Red social' },
          urlPerfil: 'https://ejemplo.com/perfil/ana'
        }]
      : []
  }));
  const variasPaginas = await servicio.generar(
    personas,
    'ana@example.com',
    new Date('2026-12-03T18:00:00Z')
  );
  assert.equal(variasPaginas.subarray(0, 5).toString(), '%PDF-');
  assert.ok(contarPaginas(variasPaginas) > 1);
  const texto = extraerTexto(variasPaginas);
  assert.match(texto, /José García/);
  assert.match(texto, /Bogotá/);
  assert.match(texto, /Sin registros/);
  assert.match(texto, /Página 2 de/);
  assert.match(texto, /Red social/);
  assert.match(texto, /Celular/);
});

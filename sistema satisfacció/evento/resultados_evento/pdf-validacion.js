// pdf-validacion.js
// Genera el PDF de validacion a partir de la plantilla "evento.pdf":
//   - debajo de la etiqueta "evento" escribe el nombre del evento
//   - debajo de la etiqueta "firma"  escribe el nombre del participante
//
// Requiere la libreria pdf-lib, se carga en resultados.html como PDFLib.

// Medidas para colocar el texto sobre la plantilla, en puntos del PDF
const PDF_VALIDACION = {
    centroX: 720,                   // posicion horizontal donde se centra el texto
    bordeInferiorEtiquetaEvento: 147.5, // distancia desde arriba de la pagina hasta el borde inferior de la etiqueta evento
    bordeInferiorEtiquetaFirma: 642.9, // distancia desde arriba de la pagina hasta el borde inferior de la etiqueta firma
    separacion: 52,                 // espacio entre la etiqueta y el texto que se escribe debajo
    tamanoMaximo: 34,               // tamaño de letra con el que se intenta primero
    tamanoMinimo: 16,                // tamaño de letra mas pequeño permitido
    anchoMaximo: 1100                // ancho maximo que puede ocupar el texto
};

// Quita espacios sobrantes
// y cambia por "?" los caracteres que la fuente no puede dibujar, para que el PDF no falle
function limpiarTextoPdf(texto, fuente) {
    // Lista de caracteres que la fuente si soporta
    const permitidos = new Set(fuente.getCharacterSet());
    // Si el texto es undefined o null se usa texto vacio
    return Array.from(String(texto === undefined || texto === null ? '' : texto)
        .normalize('NFC') // junta cada letra con su acento en un solo caracter
        .replace(/\s+/g, ' ') // varios espacios o saltos de linea pasan a un solo espacio
        .trim()) // quita espacios al inicio y al final
        // Revisa caracter por caracter y cambia los no soportados por "?"
        .map(function (c) { return permitidos.has(c.codePointAt(0)) ? c : '?'; })
        .join('');
}

// Escribe un texto centrado horizontalmente en la altura y indicada
// Si el texto es muy largo primero baja el tamaño de letra y luego lo recorta
function escribirCentrado(pagina, fuente, texto, y, color) {
    let limpio = limpiarTextoPdf(texto, fuente);
    // Si no queda nada que escribir, termina
    if (!limpio) return;

    // Empieza con el tamaño maximo y lo baja de uno en uno hasta que quepa o llegue al minimo
    let tamano = PDF_VALIDACION.tamanoMaximo;
    while (tamano > PDF_VALIDACION.tamanoMinimo &&
           fuente.widthOfTextAtSize(limpio, tamano) > PDF_VALIDACION.anchoMaximo) {
        tamano -= 1;
    }

    // Si aun asi no cabe, se recorta con "..."
    while (limpio.length > 1 &&
           fuente.widthOfTextAtSize(limpio, tamano) > PDF_VALIDACION.anchoMaximo) {
        limpio = limpio.slice(0, -2).trimEnd() + '...';
        // Evita un ciclo infinito cuando ya solo quedan los puntos suspensivos
        if (limpio.length <= 4) break;
    }

    // Para centrar, la x inicial es el centro menos la mitad del ancho del texto
    const ancho = fuente.widthOfTextAtSize(limpio, tamano);
    pagina.drawText(limpio, {
        x: PDF_VALIDACION.centroX - ancho / 2,
        y: y,
        size: tamano,
        font: fuente,
        color: color
    });
}

// Devuelve el PDF ya modificado.
// Recibe la plantilla en bytes, el nombre del evento y el nombre del participante
// Devuelve el PDF como texto base64, listo para enviarlo por correo
async function generarPdfValidacion(plantillaBytes, nombreEvento, nombreParticipante) {
    // Toma las piezas que se necesitan de pdf-lib
    const { PDFDocument, StandardFonts, rgb } = PDFLib;

    // Abre la plantilla y prepara la fuente Helvetica
    const pdf = await PDFDocument.load(plantillaBytes);
    const fuente = await pdf.embedFont(StandardFonts.Helvetica);
    // La plantilla solo tiene una pagina, se usa la primera
    const pagina = pdf.getPages()[0];
    const alto = pagina.getHeight();
    const negro = rgb(0.05, 0.05, 0.05);

    // En un PDF la altura se mide desde abajo, por eso se resta de la altura total
    // Escribe el nombre del evento debajo de su etiqueta
    escribirCentrado(pagina, fuente, nombreEvento,
        alto - PDF_VALIDACION.bordeInferiorEtiquetaEvento - PDF_VALIDACION.separacion, negro);
    // Escribe el nombre del participante debajo de la etiqueta de firma
    escribirCentrado(pagina, fuente, nombreParticipante,
        alto - PDF_VALIDACION.bordeInferiorEtiquetaFirma - PDF_VALIDACION.separacion, negro);

    // Guarda el PDF y lo devuelve en base64
    return await pdf.saveAsBase64();
}

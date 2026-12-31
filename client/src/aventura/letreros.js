// Rótulos de las tiendas de las calles pintadas: medio Barcelona, medio Santiago. El mismo edificio sale varias veces; aquí cambia de nombre para que no parezca la misma tienda.
// Por dibujo: tapa [x, y, ancho, alto] del rótulo viejo, cx y cy del nuevo, tamaño, ancho máximo, color, borde y los nombres por orden de aparición ('' = el pintado)
const T = (tapa, cx, cy, px, max, col, borde, van) => ({ tapa, cx, cy, px, max, col, borde, van }), TINTA = '#1c0d14';
const ESTACION = [T([1565, 250, 475, 76], 1802, 290, 62, 560, '#fff6dc', TINTA, ['', 'ESTACIÓN LA CAÑA', '', 'ESTACIÓN TERREMOTO'])];
const PUESTO = (cx, van) => ({ ...T([cx - 100, 322, 200, 50], cx, 347, 42, 196, '#8a2f1c', '', van), libre: 1 }); // tablas en blanco: no hay nada que tapar
const LETREROS = {
  'mercado-a': [PUESTO(400, ['TOMATES', 'LA HUERTA', 'PALTAS']), PUESTO(1200, ['FRUTA BUENA', 'CASERITA', 'EL LIMONERO']), PUESTO(2000, ['LA PARRA', 'AL PESO', 'TODO FRESCO'])],
  'mercado-b': [PUESTO(400, ['MARISCOS', 'PESCADO', 'CEVICHE']), PUESTO(1200, ['FLORES', 'COPIHUES', 'RAMOS']), PUESTO(2000, ['VERDURAS', 'LA CASERA', 'DOS POR UNO'])],
  'barrio-a': [T([1528, 436, 444, 73], 1771, 474, 66, 900, '#ffd27a', TINTA, ['VERMUT Y PISCOLA', '', 'COMPLETOS Y BRAVAS'])],
  'barrio-c': [T([444, 442, 372, 70], 628, 476, 62, 900, '#fff0d8', TINTA, ['BOTILLERÍA', ''])],
  'barrio-b': [T([1690, 455, 160, 58], 1770, 484, 52, 860, '#ffe0a0', TINTA, ['', 'DISCOS Y CUECAS', '', 'RUMBA Y CUMBIA']), T([272, 639, 97, 30], 320, 655, 24, 100, '#7a2418', '', ['', 'AMASANDERÍA', '', ''])],
  'poligono-a': [T([1652, 424, 306, 62], 1802, 456, 50, 800, '#fff6e0', TINTA, ['VULCANIZACIÓN', ''])],
  'paseo-a': [T([410, 246, 380, 92], 600, 292, 80, 500, '#fff0c8', TINTA, ['', 'FUENTE DE SODA', '', 'PICADA DEL PUERTO']), T([1976, 248, 330, 74], 2140, 285, 66, 340, '#c93a55', '', ['', 'MOTE CON HUESILLO', '', 'HORCHATA'])],
  'feria-b': [T([376, 700, 446, 84], 598, 742, 74, 900, '#7a3018', '', ['CON MANJAR', '', 'CON MANJAR', ''])],
  'metro-a': ESTACION, 'metro-b': ESTACION,
};
// Devuelve las imágenes que van encima de cada fachada. P: la calle pintada; pon(x, y, textura) las coloca en puntos del dibujo
export function letreros(g, P, pon) {
  const vez = {}, L = [];
  for (const [x, d, v] of P.tramos) { if (v) continue; const k = P.dibujos[d], n = vez[k] = (vez[k] ?? -1) + 1;
    (LETREROS[k] || []).forEach((q, i) => { const s = q.van[n % q.van.length]; if (!s) return; const t = `letrero|${k}|${i}|${s}`; if (!g.textures.exists(t)) pinta(g, t, g.textures.get(`av_${k}`).getSourceImage(), q, s); L.push(pon(x, q.cx - g.textures.get(t).source[0].width / 2, q.tapa[1] - 4, t)); });
  } return L;
}
// El panel se tapa alargando la columna limpia que hay a la izquierda del rótulo viejo: así conserva su sombra
function pinta(g, t, o, q, s) {
  const [x, y, w, h] = q.tapa, M = document.createElement('canvas').getContext('2d'); let px = q.px; const letra = n => `${n}px Anton, sans-serif`; M.font = letra(px); const mide = M.measureText(s).width; if (mide > q.max) px *= q.max / mide;
  M.font = letra(px); const ancho = Math.ceil(Math.max(M.measureText(s).width + px * 0.4, 2 * Math.max(q.cx - x, x + w - q.cx))), T = g.textures.createCanvas(t, ancho, h + 8), c = T.getContext(), x0 = q.cx - ancho / 2;
  if (!q.libre) c.drawImage(o, x - 3, y, 2, h, x - x0, 4, w, h);
  c.font = letra(px); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const m = c.measureText(s.replace(/[ÁÉÍÓÚÑ]/g, 'E')), by = q.cy - y + 4 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  if (q.borde) { c.lineJoin = 'round'; c.strokeStyle = q.borde; c.lineWidth = px * 0.17; c.strokeText(s, ancho / 2 + 1, by + px * 0.03); }
  c.fillStyle = q.col; c.fillText(s, ancho / 2, by); T.refresh();
}

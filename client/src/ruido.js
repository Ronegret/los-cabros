// Ruido procedural: con él se hacen el humo, la niebla, la lava y las sombras de nubes. Todo se calcula una vez, al abrir el juego, en dibujos pequeños.
export const lienzo = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const suave = t => t * t * (3 - 2 * t), lim = v => (v < 0 ? 0 : v > 1 ? 1 : v), paso = (a, b, v) => suave(lim((v - a) / (b - a)));
const azar = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
// Ruido de valores que casa por los cuatro lados cada P celdas
function valor(x, y, P, s) { const a = Math.floor(x), b = Math.floor(y), u = suave(x - a), v = suave(y - b), q = (i, j) => azar(((a + i) % P + P) % P, ((b + j) % P + P) % P, s); return (q(0, 0) * (1 - u) + q(1, 0) * u) * (1 - v) + (q(0, 1) * (1 - u) + q(1, 1) * u) * v; }
// Varias capas, cada una el doble de fina. x, y de 0 a 1
export function ruido(x, y, P = 4, s = 1, capas = 4) { let t = 0, k = 0.5, q = 0; for (let i = 0; i < capas; i++) { t += valor(x * P, y * P, P, s + i) * k; q += k; k *= 0.5; P *= 2; } return t / q; }
// Loseta que se repite sin costura: dos ruidos distintos en rojo y verde
let losa; export function loseta(n = 128) { if (losa) return losa; const [c, g] = lienzo(n), I = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; I.data[i] = 255 * paso(0.22, 0.78, ruido(x / n, y / n, 4, 11)); I.data[i + 1] = 255 * paso(0.22, 0.78, ruido(x / n, y / n, 3, 47)); I.data[i + 2] = 255 * ruido(x / n, y / n, 8, 83, 3); I.data[i + 3] = 255; } g.putImageData(I, 0, 0); return losa = c; }
// Bolas de humo: FORMAS distintas a lo ancho y, hacia abajo, cómo se deshacen. Blancas: el color lo pone quien las usa
export const FORMAS = 4, EDADES = 6;
let nube; export function humos(n = 96) {
  if (nube) return nube; const [c, g] = lienzo(n * FORMAS, n * EDADES), I = g.createImageData(c.width, c.height);
  for (let f = 0; f < FORMAS; f++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = (x + 0.5) / n * 2 - 1, v = (y + 0.5) / n * 2 - 1, r = Math.hypot(u, v), b = ruido(x / n, y / n, 3, 100 + f * 9), borde = 1 - paso(0.3, 0.97, r + (0.5 - b) * 0.55), cae = 1 - paso(0.86, 0.98, r), luz = 0.72 + 0.28 * paso(0.25, 0.75, b * 0.75 + (0.5 - v * 0.5) * 0.45);
    for (let e = 0; e < EDADES; e++) { const k = e / (EDADES - 1), a = borde * cae * paso(k * 0.72 - 0.1, k * 0.72 + 0.22, b), i = ((e * n + y) * c.width + f * n + x) * 4; I.data[i] = I.data[i + 1] = I.data[i + 2] = 255 * luz; I.data[i + 3] = 255 * a; }
  } g.putImageData(I, 0, 0); return nube = c;
}

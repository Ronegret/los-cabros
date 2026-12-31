// El agua y la lejía que caen de arriba, para la aventura y la arena. Dibujos de diseño, juntados por arte/agua.py.
// Va con su propio reloj, sin animaciones de Phaser: así no se queda clavada si otro modo las dejó paradas.
import { assets } from './assets.js';
import { AGUA } from './aventura/hoja.js';

const HOJA = 'av_agua', ESC = 0.3, FOTOS = 7, DURA = 50; // ESC: unidades de juego por píxel; DURA: ms de cada dibujo del salpicón
export const cargaAgua = g => { if (!g.textures.exists(HOJA)) g.load.image(HOJA, assets.url('aventura/agua.webp')); };
function pon(i, n) { const T = i.scene.textures.get(HOJA), h = AGUA[n]; if (!T.has(n)) T.add(n, 0, ...h.slice(0, 4)); return i.setTexture(HOJA, n).setOrigin(h[4] / h[2], h[5] / h[3]); }
// Lo que cae. t: segundos; alto y ancho en unidades de juego (sin ellos, los del dibujo). La x y la y del dibujo son la punta de abajo
export const ALTO = 95;
export function chorro(i, k, t, alto = ALTO, ancho = 43) { pon(i, `${k}_chorro_${Math.floor(t * 14) % 3}`); return i.setRotation(0).setScale(ancho / 143, alto / 315); }
// Al tocar el suelo: la corona, una sola vez, y el charco que se seca (seca = 0: sin charco)
// Un dibujo con su propio reloj: f(ms) lo cambia y devuelve true cuando se acaba
export function vive(i, f) { const g = i.scene, o = {}; let ms = 0; const quita = () => { g.events.off('update', o.f); g.events.off('shutdown', quita); i.destroy(); }; o.f = (_, dt) => { if (!i.active || f(ms += Math.min(dt, 60))) quita(); }; g.events.on('update', o.f); g.events.once('shutdown', quita); return i; }
export function rompe(g, x, y, k, depth, esc = 1, seca = 1100) {
  const i = pon(g.add.image(x, y, HOJA), `${k}_salpicon_0`).setScale(ESC * esc).setDepth(depth);
  let n = 0; vive(i, ms => { const m = Math.floor(ms / DURA); if (m >= FOTOS) return true; if (m !== n) pon(i, `${k}_salpicon_${n = m}`); });
  if (seca) { const c = pon(g.add.image(x, y, HOJA), `${k}_charco`).setDepth(16.2).setScale(0); vive(c, ms => { const a = Math.min(1, ms / 180); c.setScale(ESC * esc * a, ESC * esc * a).setAlpha(Math.min(1, (seca + 180 - ms) / 500) * 0.9); return ms > seca + 180; }); }
  return i;
}

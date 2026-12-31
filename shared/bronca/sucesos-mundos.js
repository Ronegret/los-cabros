// Lo que pasa en las arenas de mundos.js, con el mismo aviso y la misma cadencia que las demás. n: tics desde que acaba el aviso (negativo, aún avisa)
import { ESCENARIOS, bloques, seno } from './datos.js';
import { cubierto, enActo, vivo } from './motor.js';
import { AVISA, NO, tumba } from './sucesos.js';

export const TUNEL = { alto: 4500, v: 3600, dura: 130, sale: 100000 }, SIN = { g: 20, tope: 850 }, ZARPA = { cada: 85, libre: 3000 }, VIENTO = { tira: 230, dura: 200 };
const lim = (v, m) => (v < -m ? -m : v > m ? m : v), X = s => ESCENARIOS[s.esc].x * 100;
// El túnel: desde dónde hasta dónde hay techo, o null. Viene de cara (V.d: hacia dónde pasa)
export function tunel(s) { const V = s.vv, n = V.t - AVISA; if (n < 0) return null; const p = -V.d * TUNEL.sale, b = lim(p + V.d * n * TUNEL.v, TUNEL.sale), a = p + V.d * Math.max(0, n - TUNEL.dura) * TUNEL.v; return (b - a) * V.d <= 0 ? null : [Math.min(a, b), Math.max(a, b)]; }
// Con el túnel encima o a punto de llegar, quien está en el suelo no salta
export const bajoTunel = s => s.esc === 'tren' && s.vv && s.vv.t > AVISA - 25 && s.vv.t < AVISA + TUNEL.dura + 25;
export const sinPeso = s => s.esc === 'luna' && s.vv && s.vv.t >= AVISA;
// Hacia dónde se inclina la cubierta, de -10000 a 10000
export const mece = s => seno(Math.trunc(s.mt * 6400 / ESCENARIOS.galeon.mece.vuelta));
// Lo que está siempre: la cubierta que se mece y los cubos que se deshacen
export function siempre(s, ev) {
  const E = ESCENARIOS[s.esc];
  if (E.mece) { const v = Math.trunc(mece(s) * E.mece.tira / 10000); for (const f of s.a) if (f.g && vivo(f) && !['baja', 'preso', 'cubre', 'golpe'].includes(f.e) && !enActo(s, f)) { const m = f.g === 1 ? X(s) - 1500 : 1e9; if (Math.abs(f.x + v) < m || Math.abs(f.x + v) < Math.abs(f.x)) f.x += v; } }
  if (E.bloques) {
    s.tb ??= [0, 0, 0, 0, 0, 0]; s.ga = s.gn; const L = bloques(s.gn);
    for (let i = 0; i < 6; i++) {
      if (s.tb[i] < 0) { if (++s.tb[i] === 0) { s.gn &= ~(1 << i); ev.push({ t: 'cubovuelve', n: i, x: (L.sitio[i][0]) * 100, y: L.sitio[i][1] * 100 }); } continue; }
      const pisa = s.a.some(f => f.g === i + 2 && vivo(f)); if (!pisa && !s.tb[i]) continue; if (++s.tb[i] === 1) ev.push({ t: 'cruje', n: i, x: L.sitio[i][0] * 100, y: L.sitio[i][1] * 100 });
      if (s.tb[i] >= E.rompe.aguanta) { s.tb[i] = -E.rompe.vuelve; s.gn |= 1 << i; deja(s, i + 2); ev.push({ t: 'cuboroto', n: i, x: L.sitio[i][0] * 100, y: L.sitio[i][1] * 100 }); }
    }
  }
}
// Se queda sin suelo quien estuviera en esa tabla (0: en cualquiera de arriba)
function deja(s, g) { for (const f of s.a) if (f.g > 1 && (!g || f.g === g)) { f.g = 0; f.vy = 0; if (['quieto', 'anda', 'corre', 'cubre', 'rueda', 'aterriza', 'levanta', 'tirado', 'mareo'].includes(f.e)) { f.e = 'salto'; f.t = 6; f.sal = 0; f.m = null; } } for (const o of s.ob) if (o.q && o.g > 1 && (!g || o.g === g)) { o.q = 0; o.g = 0; o.vy = 0; } }
export function sucedeMundo(s, ev) {
  const V = s.vv, n = V.t - AVISA, toca = f => vivo(f) && !NO.includes(f.e) && !enActo(s, f) && f.inv <= 0, da = (f, d, vx, vy, st, t) => { const c = cubierto(f); if (c) f.gu = Math.max(1, f.gu - 35); else tumba(s, f, d, vx, vy, st); ev.push({ t, p: f.i, c: c ? 1 : 0, n: Math.sign(vx) || 1, x: f.x, y: f.y + 5000 }); };
  if (s.esc === 'tren') {
    if (n === 0) ev.push({ t: 'tunel', n: V.d, x: -V.d * X(s), y: 0 }); const R = tunel(s); if (!R) return;
    for (const f of s.a) if (toca(f) && f.y > TUNEL.alto && f.x >= R[0] && f.x <= R[1] && !(V.b >> f.i & 1)) { V.b |= 1 << f.i; da(f, 90, V.d * 620, -200, 26, 'coscorron'); }
  } else if (s.esc === 'luna') { if (n === 0) ev.push({ t: 'singrave', x: 0, y: 0 }); if (n === 0) for (const f of s.a) if (f.g && toca(f) && f.e !== 'golpe') { f.g = 0; f.vy = 420; f.e = 'salto'; f.t = 6; f.sal = 0; f.m = null; } }
  else if (s.esc === 'cubos') { if (n === 0) { deja(s, 0); s.gn = (s.gn ^ 64) & 64; s.tb = [0, 0, 0, 0, 0, 0]; ev.push({ t: 'recoloca', x: 0, y: 0 }); } }
  else if (s.esc === 'galeon') {
    if (n !== 0 && n !== ZARPA.cada) return; const l = n ? -V.d : V.d; ev.push({ t: 'zarpa', n: l, x: l * X(s) / 2, y: 0 });
    for (const f of s.a) if (toca(f) && f.x * l > ZARPA.libre && Math.abs(f.x) < X(s) + 6000 && f.y > -3000) da(f, 100, l * 260, 900, 28, 'zarpazo');
  } else if (s.esc === 'glaciar') {
    if (n === 0) ev.push({ t: 'ventisca', n: V.d, x: 0, y: 0 }); if (n < 0 || n >= VIENTO.dura) return; const k = Math.min(n, VIENTO.dura - n, 30);
    for (const f of s.a) if (vivo(f) && !['baja', 'preso', 'cuelga', 'trepa', 'tirado'].includes(f.e) && !enActo(s, f)) { const v = V.d * Math.trunc((cubierto(f) || f.e === 'cubre' ? 0 : f.g ? VIENTO.tira : VIENTO.tira * 0.6) * k / 30); f.x += v; }
  }
}
// Para la máquina: [hacia dónde, salta, baja de la tabla] o null
export function esquivaMundo(s, f) {
  const V = s.vv, n = V.t - AVISA, l = Math.sign(f.x) || 1;
  if (s.esc === 'tren') return f.g > 1 && n > -45 && n < 60 ? [0, 0, 1] : null;
  if (s.esc === 'galeon') { const q = n < 2 ? V.d : -V.d; return n < ZARPA.cada + 2 && n > -80 && f.x * q > ZARPA.libre - 3500 ? [-q, 0] : null; }
  if (s.esc === 'glaciar') return n > -20 && n < VIENTO.dura && f.x * V.d > X(s) - 22000 ? [-V.d, 0] : null;
  return null;
}

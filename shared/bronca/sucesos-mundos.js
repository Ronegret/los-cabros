// Lo que pasa en las arenas de mundos.js, con el mismo aviso y la misma cadencia que las demás. n: tics desde que acaba el aviso (negativo, aún avisa)
import { ESCENARIOS, OTRA, bloques, seno } from './datos.js';
import { azar, cubierto, enActo, pone, sortea, vivo } from './motor.js';
import { AVISA, NO, tumba } from './sucesos.js';

export const TUNEL = { alto: 4500, v: 3600, dura: 130, sale: 100000 }, SIN = { g: 20, tope: 850 }, ZARPA = { sale: 35, cada: 105, libre: 3000, alto: 11500 }, VIENTO = { tira: 230, dura: 200 };
export const BAJO = { n: 5, cada: 50, vy: 1650 }, PINATA = { y: 16500, r: 24000, vuelta: 300, aguanta: 5 }, ROCAS = { sale: 40, n: 6, cada: 42, cae: 58, w: 5400, arde: 85 }, CHISPA = { n: 3, cada: 80 }, IMAN = { x: 24000, y: 37000, dura: 180 }, ARENA = { traga: 78, dura: 240 };
export const pinata = s => { const n = Math.max(0, s.vv.t - AVISA); return [Math.trunc(seno(1600 + Math.trunc(n * 6400 / PINATA.vuelta)) * PINATA.r / 10000) * s.vv.d, PINATA.y]; };
const islas = (s, x) => { const h = X(s), f = Math.abs(x), l = Math.sign(x) || 1, t = ESCENARIOS[s.esc].tablas[1]; return f <= h - 3000 ? x : f < (h + t[0] * 100) / 2 ? l * (h - 3000) : l * Math.max(t[0] * 100 + 3000, Math.min(t[1] * 100 - 3000, f)); }; // una roca siempre cae en tierra
// Hacia el centro de su trozo de suelo: lo que pasa en el sitio no tira a nadie al vacío por sí solo
const adentro = (s, f, v) => { const E = ESCENARIOS[s.esc], h = X(s), a = Math.abs(f.x), l = Math.sign(f.x) || 1, t = E.tablas[1], c = E.foso ? l * (h + E.foso * 100) / 2 : a <= h + 3000 ? 0 : l * (t[0] + t[1]) * 50; return (Math.sign(c - f.x) || 1) * Math.min(v, 60 + Math.trunc(Math.abs(c - f.x) / 40)); };
export const tercio = (s, x) => ESCENARIOS[s.esc].foso ? (x < 0 ? 0 : 2) : (x < -X(s) / 3 ? 0 : x > X(s) / 3 ? 2 : 1);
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
    s.tb ??= Array(9).fill(0); s.ga = s.gn; const L = bloques(s.gn);
    for (let i = 0; i < L.sitio.length; i++) {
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
  else if (s.esc === 'cubos') { if (n === 0) { deja(s, 0); s.gn = (s.gn ^ OTRA) & OTRA; s.tb = Array(9).fill(0); ev.push({ t: 'recoloca', x: 0, y: 0 }); } }
  else if (s.esc === 'club') {
    if (n < 0 || n % BAJO.cada || n / BAJO.cada >= BAJO.n) return; ev.push({ t: 'bajo', n: n / BAJO.cada, x: 0, y: 0 });
    for (const f of s.a) if (vivo(f) && f.g === 1 && ['quieto', 'anda', 'corre', 'aterriza', 'rueda', 'tirado', 'levanta'].includes(f.e) && !enActo(s, f)) { Object.assign(f, { g: 0, y: f.y + 1, vy: BAJO.vy, e: 'salto', t: 6, sal: 0, m: null, sa: 0 }); ev.push({ t: 'alzado', p: f.i, x: f.x, y: f.y }); }
  } else if (s.esc === 'santiago') {
    if (n < 0 || V.x1 >= PINATA.aguanta) return; const [x, y] = pinata(s);
    for (const f of s.a) { const da = vivo(f) && f.e === 'golpe' && Math.abs(f.x + f.f * 2500 - x) < 9500 && Math.abs(f.y + 5500 - y) < 8000; if (!da) { if (f.e !== 'golpe') V.b &= ~(1 << f.i); continue; } if (V.b >> f.i & 1 || V.x1 >= PINATA.aguanta) continue; V.b |= 1 << f.i; V.x1++; ev.push({ t: 'toque', p: f.i, x, y });
      if (V.x1 === PINATA.aguanta) { f.pc = Math.max(0, f.pc - 200); for (const l of [-1, 0, 1]) Object.assign(pone(s, sortea(s, 'sorpresa'), x, y), { vx: l * 420, vy: 700 }); ev.push({ t: 'pinata', p: f.i, x, y }); } }
  } else if (s.esc === 'isla') {
    for (let i = 0; i < ROCAS.n; i++) {
      const m = V.t - ROCAS.sale - i * ROCAS.cada; if (m === 0) { const L = s.a.filter(f => vivo(f) && f.e !== 'baja' && f.vi > 0), f = L[(azar(s, 97) + i) % Math.max(1, L.length)]; V[`r${i}`] = lim((f ? f.x : 0) + (azar(s, 3) - 1) * 7000, 61000); V[`r${i}`] = islas(s, V[`r${i}`]); ev.push({ t: 'roca', n: i, x: V[`r${i}`], y: 0 }); }
      const c = m - ROCAS.cae; if (c < 0 || c > ROCAS.arde) continue; const x = V[`r${i}`]; if (c === 0) ev.push({ t: 'cae', x, y: 0 });
      for (const f of s.a) if (toca(f) && Math.abs(f.x - x) < (c < 3 ? ROCAS.w : 3600) && (c < 3 || f.y < 1200) && f.y > -2000 && !(V.b >> (i * 5 + f.i) & 1)) { V.b |= 1 << (i * 5 + f.i); da(f, c < 3 ? 110 : 60, adentro(s, f, 320), c < 3 ? 950 : 620, 24, 'quema'); }
    }
  } else if (s.esc === 'neon') {
    const i = Math.floor((V.t + CHISPA.cada - AVISA) / CHISPA.cada); if (V.t === 1 && ESCENARIOS.neon.foso) { V.x0 = azar(s, 2) * 2; V.x1 = 2 - V.x0; V.x2 = V.x0; } else if (V.t === 1) { V.x0 = azar(s, 3); V.x1 = (V.x0 + 1 + azar(s, 2)) % 3; V.x2 = (V.x1 + 1 + azar(s, 2)) % 3; }
    if (n < 0 || n % CHISPA.cada || i - 1 >= CHISPA.n) return; ev.push({ t: 'calambre', n: V[`x${i - 1}`], x: 0, y: 0 }); for (const f of s.a) if (toca(f) && f.g === 1 && tercio(s, f.x) !== V[`x${i - 1}`]) da(f, 80, adentro(s, f, 180), 980, 30, 'chispazo');
  } else if (s.esc === 'obra') {
    const x = V.d * IMAN.x; if (n === 0) ev.push({ t: 'iman', x, y: IMAN.y }); if (n < 0 || n >= IMAN.dura) return;
    for (const f of s.a) if (vivo(f) && !['baja', 'preso', 'cuelga', 'trepa', 'cubre', 'tirado'].includes(f.e) && !cubierto(f) && !enActo(s, f)) { f.x += lim(Math.trunc((x - f.x) / 45), 190); if (!f.g && f.y < IMAN.y - 7000 && Math.abs(x - f.x) < 26000) f.vy += 30; }
    for (const o of s.ob) if (o.p < 0 && !o.on) { o.q = 0; o.g = 0; o.vx = lim(Math.trunc((x - o.x) / 14), 520); o.vy = lim(Math.trunc((IMAN.y - 4000 - o.y) / 12), 700); }
  } else if (s.esc === 'templo') {
    if (n < 0 || n >= ARENA.dura) return; for (const f of s.a) { const k = `h${f.i}`; if (f.g !== 1 || !toca(f)) { V[k] = Math.max(0, (V[k] || 0) - 6); continue; } V[k] = (V[k] || 0) + 1; if (V[k] >= ARENA.traga) { V[k] = 0; da(f, 90, (Math.sign(-f.x) || 1) * 160, 1350, 34, 'tragado'); } }
  } else if (s.esc === 'galeon') {
    const z = n - ZARPA.sale; if (z !== 0 && z !== ZARPA.cada) return; const l = z ? -V.d : V.d; ev.push({ t: 'zarpa', n: l, x: l * X(s) / 2, y: 0 });
    for (const f of s.a) if (toca(f) && f.x * l > ZARPA.libre && Math.abs(f.x) < X(s) + 6000 && f.y > -3000 && f.y < ZARPA.alto) da(f, 100, l * 260, 900, 28, 'zarpazo');
  } else if (s.esc === 'glaciar') {
    if (n === 0) ev.push({ t: 'ventisca', n: V.d, x: 0, y: 0 }); if (n < 0 || n >= VIENTO.dura) return; const k = Math.min(n, VIENTO.dura - n, 30);
    for (const f of s.a) if (vivo(f) && !['baja', 'preso', 'cuelga', 'trepa', 'tirado'].includes(f.e) && !enActo(s, f)) { const v = V.d * Math.trunc((cubierto(f) || f.e === 'cubre' ? 0 : f.g ? VIENTO.tira : VIENTO.tira * 0.6) * k / 30); f.x += v; }
  }
}
// Para la máquina: [hacia dónde, salta, baja de la tabla] o null
export function esquivaMundo(s, f) {
  const V = s.vv, n = V.t - AVISA, l = Math.sign(f.x) || 1;
  if (s.esc === 'tren') return f.g > 1 && n > -45 && n < 60 ? [0, 0, 1] : null;
  if (s.esc === 'galeon') { const z = n - ZARPA.sale, q = z < 2 ? V.d : -V.d; return z < ZARPA.cada + 2 && z > -120 && f.y < ZARPA.alto && f.x * q > ZARPA.libre - 3500 ? [-q, 0] : null; }
  if (s.esc === 'glaciar') return n > -20 && n < VIENTO.dura && f.x * V.d > X(s) - 22000 ? [-V.d, 0] : null;
  if (s.esc === 'santiago') { if (n < 0 || V.x1 >= PINATA.aguanta) return null; const [x, y] = pinata(s), d = x - f.x; return Math.abs(d) > 30000 || Math.abs(d) < 3000 && f.g !== 1 ? null : Math.abs(d) < 9000 ? [Math.sign(d), 0, 0, 1] : [Math.sign(d), 0]; }
  if (s.esc === 'isla') { for (let i = 0; i < ROCAS.n; i++) { const m = V.t - ROCAS.sale - i * ROCAS.cada, x = V[`r${i}`]; if (m > 0 && m < ROCAS.cae + ROCAS.arde && f.y < 2000 && Math.abs(f.x - x) < ROCAS.w + 1800) return [Math.abs(x) > 20000 && Math.abs(x) < 24000 ? -Math.sign(x) : Math.sign(f.x - x) || 1, 0]; } return null; }
  if (s.esc === 'neon') { const i = Math.floor((V.t + CHISPA.cada - AVISA) / CHISPA.cada); if (i >= CHISPA.n || f.g !== 1) return null; const z = V[`x${Math.max(0, i)}`], t = tercio(s, f.x); if (t !== z && ESCENARIOS.neon.foso) { const [a, b] = ESCENARIOS.neon.tablas[t ? 1 : 0], d = (a + b) * 50 - f.x; return [Math.abs(d) < 8000 ? 0 : Math.sign(d), Math.abs(d) < 9500 ? 1 : 0]; } return t === z ? null : [Math.sign(z - t), 0]; }
  if (s.esc === 'templo') return n > 0 && (V[`h${f.i}`] || 0) > 34 ? [-l, 1] : null;
  return null;
}

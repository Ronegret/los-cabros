// Lo que pasa en cada escenario mientras se pelea (en la fiesta no): cada 25 s, avisado con tiempo y sin mirar a quién le toca.
// azotea: tres cubos de agua de las vecinas, uno detrás de otro, donde estaba cada uno al avisar. noria: un coche de choque sin frenos cruza el suelo; se salta, o se le cae encima y hace de trampolín.
// bodega: revienta una cuba y el vino empuja a quien esté en el suelo; en las tablas no llega.
// mirador: tiembla el cerro, tres sacudidas con su compás. Tira a quien esté pisando el suelo; en el aire o subido a algo no se nota.
// s.vv: { t: tics desde el aviso, d: hacia qué lado va, b: a quién ha dado (un bit por cubo y cabro), o: cuándo empezó, x0 x1 x2: dónde caen los cubos }
import { ESCENARIOS } from './datos.js';
import { azar, vivo, suelta, cubierto, enActo } from './motor.js';
import { MUNDOS } from './mundos.js';
import { esquivaMundo, sucedeMundo } from './sucesos-mundos.js';

export const CADA = 1500, PRIMERO = 560, AVISA = 95;
export const CUBOS = { n: 3, cada: 48, cae: 14, w: 5600 }, COCHE = { v: 640, w: 6000, h: 6000, sale: 60000 }, VINO = { v: 1300, dura: 210, tira: 190 }, TEMBLOR = { n: 3, cada: 78 };
export const FIN = { azotea: AVISA + CUBOS.cada * 2 + 30, noria: AVISA + 215, bodega: AVISA + VINO.dura + 85, mirador: AVISA + TEMBLOR.cada * 2 + 24 };
for (const id in MUNDOS) FIN[id] = AVISA + MUNDOS[id].dura;
export const NO = ['baja', 'preso', 'cuelga', 'trepa', 'tirado', 'vuela', 'fuera', 'ko', 'victoria'], lim = (v, m) => (v < -m ? -m : v > m ? m : v);
// Dónde está el coche: cae desde fuera sobre el borde, cruza y se despeña por el otro lado
export function coche(s) {
  const V = s.vv, n = V.t - AVISA, L = ESCENARIOS[s.esc].x * 100, x = -V.d * COCHE.sale + V.d * COCHE.v * n, k = (-V.d * x - L + 3000) / (COCHE.sale - L + 3000), a = V.d * x - L - 2000; // k: lo que falta para tocar suelo; a: lo que ya se ha pasado
  return [x, k > 0 ? Math.trunc(16000 * k * k) : a > 0 ? -Math.trunc(a * a / 9000) : 0];
}
// El vino: desde dónde hasta dónde moja, o null
export function riada(s) {
  const V = s.vv, n = V.t - AVISA; if (n < 0) return null; const L = ESCENARIOS[s.esc].x * 100, p = -V.d * L, a = p + V.d * Math.max(0, n - VINO.dura) * VINO.v, b = lim(p + V.d * n * VINO.v, L); return (b - a) * V.d <= 0 ? null : [Math.min(a, b), Math.max(a, b)];
}
export function tumba(s, r, d, vx, vy, st) { r.pc = Math.min(9990, r.pc + d); suelta(s, r); Object.assign(r, { e: 'vuela', t: 0, m: null, g: 0, y: r.y + 1, vx, vy, st, hs: 5, su: 0, inv: 0 }); }
export function sucede(s, ev, c) {
  if (s.fase !== 'lucha') { s.vv = null; return; } const E = s.esc, q = c % CADA;
  if (!s.vv) { if (q !== PRIMERO) return; s.vv = { t: 0, d: azar(s, 2) ? 1 : -1, b: 0, o: c, x0: 0, x1: 0, x2: 0 }; ev.push({ t: 'suceso', k: E, n: s.vv.d, x: -s.vv.d * ESCENARIOS[E].x * 100, y: 8000 }); }
  else if (++s.vv.t > FIN[E]) { s.vv = null; return; }
  const V = s.vv, t = V.t, toca = f => vivo(f) && !NO.includes(f.e) && !enActo(s, f) && f.inv <= 0;
  if (MUNDOS[E]) return sucedeMundo(s, ev);
  if (E === 'azotea') {
    for (let i = 0; i < CUBOS.n; i++) {
      const n = t - i * CUBOS.cada; if (n === 0) { const L = s.a.filter(f => vivo(f) && f.e !== 'baja' && f.vi > 0), f = L[(azar(s, 97) + i) % Math.max(1, L.length)]; let x = lim(f ? f.x : 0, 40000); for (let j = 0; j < i; j++) if (Math.abs(x - V[`x${j}`]) < 11000) x = lim(V[`x${j}`] + (V[`x${j}`] > 0 ? -12500 : 12500), 40000); V[`x${i}`] = x; ev.push({ t: 'cubo', n: i, x, y: 0 }); }
      if (n < AVISA || n >= AVISA + CUBOS.cae) continue; const x = V[`x${i}`]; if (n === AVISA) ev.push({ t: 'chorro', n: i, x, y: 0 });
      for (const f of s.a) if (toca(f) && f.y > -3000 && Math.abs(f.x - x) < CUBOS.w && !(V.b >> i * 5 + f.i & 1)) { V.b |= 1 << i * 5 + f.i; const c = cubierto(f); if (c) f.gu = Math.max(1, f.gu - 30); else tumba(s, f, 60, 380 * (f.x >= x ? 1 : -1), 720, 24); ev.push({ t: 'mojado', p: f.i, c: c ? 1 : 0, x: f.x, y: f.y + 6000 }); }
    }
  } else if (E === 'noria') {
    if (t < AVISA) return; const [x, y] = coche(s); if (t === AVISA) ev.push({ t: 'coche', n: V.d, x, y });
    for (const f of s.a) {
      if (!vivo(f) || NO.includes(f.e) && f.e !== 'vuela' || enActo(s, f) || Math.abs(f.x - x) > COCHE.w || V.b >> f.i & 1) continue; const h = f.y - y;
      if (!f.g && f.vy < 0 && f.e !== 'vuela' && h > COCHE.h - 2600 && h < COCHE.h + 1200) { V.b |= 1 << f.i; Object.assign(f, { e: 'salto', t: 0, m: null, vy: 1750, y: y + COCHE.h, sa: 0, da: 0, re: 0, hs: 0 }); ev.push({ t: 'bote', p: f.i, x: f.x, y: f.y }); continue; } // le cae encima: trampolín, y recupera los saltos
      if (!toca(f) || h > COCHE.h - 2600 || h < -9000) continue; V.b |= 1 << f.i; const c = cubierto(f); if (c) { f.gu = Math.max(1, f.gu - 45); f.vx = V.d * 700; } else tumba(s, f, 110, V.d * 760, 980, 30); ev.push({ t: 'atropello', p: f.i, c: c ? 1 : 0, n: V.d, x: f.x, y: f.y + 5000 });
    }
  } else if (E === 'mirador') {
    const n = t - AVISA, i = n / TEMBLOR.cada; if (n < 0 || n % TEMBLOR.cada || i >= TEMBLOR.n) return; ev.push({ t: 'tiembla', n: i, x: 0, y: 0 });
    for (const f of s.a) if (f.g === 1 && toca(f)) { const c = cubierto(f); if (c) f.gu = Math.max(1, f.gu - 30); else tumba(s, f, 50, 160 * (azar(s, 2) ? 1 : -1), 980, 22); ev.push({ t: 'sacudon', p: f.i, c: c ? 1 : 0, x: f.x, y: 4000 }); }
    for (const o of s.ob) if (o.q && o.g === 1 && o.p < 0 && !o.on) { o.q = 0; o.g = 0; o.vy = 620; o.y += 1; } // lo que haya por el suelo también bota
  } else {
    if (t === AVISA) ev.push({ t: 'riada', n: V.d, x: -V.d * ESCENARIOS[E].x * 100, y: 0 }); const R = riada(s); if (!R) return;
    for (const f of s.a) if (vivo(f) && f.g === 1 && !['preso', 'baja'].includes(f.e) && !enActo(s, f) && f.x >= R[0] && f.x <= R[1]) { f.x += V.d * (cubierto(f) ? 60 : VINO.tira); if (!(V.b >> f.i & 1)) { V.b |= 1 << f.i; ev.push({ t: 'empapa', p: f.i, x: f.x, y: 0 }); } }
    for (const o of s.ob) if (o.q && o.g === 1 && o.p < 0 && !o.on && o.x >= R[0] && o.x <= R[1]) o.x = lim(o.x + V.d * VINO.tira, ESCENARIOS[E].x * 100 - 1500);
  }
}
// Para la máquina: qué hacer ahora mismo. [hacia dónde (-1, 0, 1), salta] o null si no le afecta
export function esquiva(s, f) {
  const V = s.vv, E = s.esc; if (!V || !f.g) return null; const X = ESCENARIOS[E].x * 100;
  if (MUNDOS[E]) return esquivaMundo(s, f);
  if (E === 'azotea') { for (let i = 0; i < CUBOS.n; i++) { const n = V.t - i * CUBOS.cada, x = V[`x${i}`]; if (n < 25 || n > AVISA + CUBOS.cae || Math.abs(f.x - x) > CUBOS.w + 1200) continue; const l = f.x >= x ? 1 : -1; return [Math.abs(x + l * 9000) > X - 2500 ? -l : l, 0]; } return null; }
  if (f.g !== 1) return null;
  if (E === 'mirador') { const n = V.t - AVISA + 12; return n >= 0 && n % TEMBLOR.cada < 11 && n < TEMBLOR.cada * 2 + 11 ? [0, 1] : null; }
  if (E === 'noria') { if (V.t < AVISA) return null; const l = (f.x - coche(s)[0]) * V.d; return l > 0 && l < 13500 ? [0, 1] : null; }
  if (V.t < AVISA - 20 || (f.x * V.d > X - 3000 && V.t < AVISA)) return null; const R = riada(s); return V.t < AVISA || R && f.x > R[0] - 9000 && f.x < R[1] + 9000 ? [-V.d, Math.abs(Math.abs(f.x) - 32000) < 9500 || Math.abs(f.x) < 13000 ? 1 : 0] : null;
}

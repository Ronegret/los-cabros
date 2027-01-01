// Chapazo: mesa de aire con una chapa de cerveza, de 2 a 5 cabros. La mesa tiene tantos lados con portería como cabros quedan: 2 la cancha de siempre, 3 un triángulo, 4 un cuadrado, 5 un pentágono.
// Cada golpe acelera la chapa. Quien se queda sin vidas sale y la mesa pierde un lado. El servidor y el navegador dan el mismo resultado con los mismos botones.
import { BTN } from '../config.js';

export const RM = 38, RC = 23, V0 = 5, VMAX = 17, SUBE = 1.08, VIDAS = { 2: 5, 3: 4, 4: 3, 5: 3 }, OTRA = 30 * 60, EMPUJE = 9, DESCANSO = 42;
const SUELTA = BTN.ATK | BTN.PATADA | BTN.JUMP | BTN.SPEC, MEDIDA = { 2: [500, 240], 3: [235, 270], 4: [315, 230], 5: [335, 200] }, r2 = v => Math.round(v * 100) / 100, { PI } = Math;
const gira = (x, y, c, s) => [x * c - y * s, x * s + y * c];

// La mesa de n lados: lados[k] es el del jugador k (el 0, abajo). planos: lo que cierra la mesa, { x, y, d } hacia fuera; k si lleva portería
const MESAS = {};
export function mesa(n) {
  if (MESAS[n]) return MESAS[n]; const [A, G] = MEDIDA[n] || [360, 180], lados = [], planos = [], fija = v => Math.round(v * 1e6) / 1e6, pon = (ang, d, k) => planos.push({ a: ang, x: fija(-Math.sin(ang)), y: fija(Math.cos(ang)), d, k });
  for (let k = 0; k < n; k++) { const a = k * 2 * PI / n; lados.push({ c: fija(Math.cos(a)), s: fija(Math.sin(a)) }); pon(a, A, k); }
  if (n === 2) { for (const a of [PI / 2, PI * 1.5]) pon(a, 280); for (let i = 0; i < 4; i++) pon(PI / 4 + i * PI / 2, 510); } else for (let k = 0; k < n; k++) pon((k + 0.5) * 2 * PI / n, A / Math.cos(PI / n) - (n === 3 ? 50 : 46)); // esquinas cortadas: la chapa no se queda encajada
  planos.sort((p, q) => p.a - q.a); const V = planos.map((p, i) => { const q = planos[(i + 1) % planos.length], D = p.x * q.y - p.y * q.x; return [(p.d * q.y - p.y * q.d) / D, (p.x * q.d - p.d * q.x) / D]; });
  return MESAS[n] = { n, A, G: G / 2, lados, planos, V, cu: [fija(Math.cos(PI / n)), fija(Math.sin(PI / n))] };
}
export const aMesa = (M, k, x, y) => gira(x, y, M.lados[k].c, M.lados[k].s), aLado = (M, k, x, y) => gira(x, y, M.lados[k].c, -M.lados[k].s);
function azar(s, n) { let r = s.r; r ^= r << 13; r ^= r >>> 17; r ^= r << 5; s.r = r >>> 0 || 1; return s.r % n; }
export const copia = s => structuredClone(s);

export const crea = semilla => ({ n: 0, r: semilla >>> 0 || 1, fase: 'intro', ft: 0, t: 0, a: [], l: [], d: [], gan: null, sq: null, cae: null, id: 1 });
export function entra(s, pid, c) {
  const i = [0, 1, 2, 3, 4].find(k => !s.a.some(p => p.i === k)); if (i === undefined) return null;
  const f = { pid, c, i, x: 0, y: 0, vx: 0, vy: 0, vi: 0, tot: 0, e: 'fuera', em: 0, cd: 0, ex: 0, ey: 0, pb: 0, f: 1, go: 0, en: 0, gp: 0, pos: 0 }; s.a.push(f); s.a.sort((a, b) => a.i - b.i);
  if (s.fase === 'intro') { f.e = 'juega'; prepara(s); } return f;
}
const prepara = s => { s.l = s.a.filter(f => f.e === 'juega').map(f => f.pid); for (const f of s.a) f.vi = f.tot = VIDAS[s.l.length] || 5; coloca(s); };
export function quita(s, pid, ev = []) {
  const f = s.a.find(p => p.pid === pid); if (!f) return; s.a = s.a.filter(p => p !== f); if (!s.l.includes(pid)) return; if (s.fase === 'intro') { prepara(s); return; }
  s.l = s.l.filter(p => p !== pid); if (s.fase === 'gana' || s.fase === 'fin') return; s.cae = null; cambia(s, ev);
}
const de = (s, pid) => s.a.find(f => f.pid === pid);
function coloca(s) { if (s.l.length < 2) return; const M = mesa(s.l.length); s.l.forEach((pid, k) => { const f = de(s, pid), [x, y] = aMesa(M, k, 0, M.A * 0.68); Object.assign(f, { x: r2(x), y: r2(y), vx: 0, vy: 0, em: 0, cd: 0, f: x > 1 ? -1 : 1 }); }); }
function pasa(s, fase) { s.fase = fase; s.ft = 0; }
function cambia(s, ev) { s.d = []; if (s.l.length < 2) { s.gan = s.l[0] ?? null; const f = de(s, s.gan); if (f) f.pos = 1; ev.push({ t: 'gana', p: s.gan }); pasa(s, 'gana'); return; } coloca(s); ev.push({ t: 'cambia', n: s.l.length }); pasa(s, 'cambia'); }
// Una chapa sale del centro hacia pid (quien acaba de encajar) o hacia cualquiera, nunca recta a portería
function suelta(s, pid) { const M = mesa(s.l.length), k = Math.max(0, pid == null ? azar(s, s.l.length) : s.l.indexOf(pid)), u = (azar(s, 2) ? 1 : -1) * (22 + azar(s, 18)) / 100, [vx, vy] = aMesa(M, k, u, Math.sqrt(1 - u * u)); s.d.push({ id: s.id++, x: 0, y: 0, vx: vx * V0, vy: vy * V0, v: V0, u: null, w: null, c: 0, sg: 0 }); }

const limita = (f, M, k) => { // cada mazo, en su trozo de mesa
  let [x, y] = aLado(M, k, f.x, f.y); const C = M.cu, H = RM + RC + 1; // así la chapa no queda presa entre dos mazos
  for (let i = 0; i < 3; i++) { for (const g of [1, -1]) { const d = y * C[1] - x * g * C[0]; if (d < H) { x -= g * C[0] * (H - d); y += C[1] * (H - d); } } const [a, b] = aMesa(M, k, x, y); let wx = a, wy = b; for (const p of M.planos) { const d = wx * p.x + wy * p.y - (p.d - RM); if (d > 0) { wx -= p.x * d; wy -= p.y * d; } } [x, y] = aLado(M, k, wx, wy); }
  [f.x, f.y] = aMesa(M, k, x, y);
};
function mueve(s, f, k, M, b, ev) {
  let x = (b & BTN.R ? 1 : 0) - (b & BTN.L ? 1 : 0), y = (b & BTN.D ? 1 : 0) - (b & BTN.U ? 1 : 0); if (x && y) { x *= 0.7071; y *= 0.7071; } const [dx, dy] = aMesa(M, k, x, y), nuevo = b & SUELTA & ~f.pb; f.pb = b; if (f.cd) f.cd--;
  if (nuevo && !f.cd) { let m = 200, ex = dx, ey = dy; for (const d of s.d) { const a = d.x - f.x, c = d.y - f.y, h = Math.hypot(a, c); if (h < m && h > 1) { m = h; ex = a / h; ey = c / h; } } if (!ex && !ey) [ex, ey] = aMesa(M, k, 0, -1); Object.assign(f, { em: EMPUJE, cd: DESCANSO, ex, ey }); ev.push({ t: 'empuja', p: f.pid, x: f.x, y: f.y }); }
  if (f.em) { f.em--; f.vx = f.ex * 14; f.vy = f.ey * 14; } else { f.vx += (dx * 7.6 - f.vx) * 0.3; f.vy += (dy * 7.6 - f.vy) * 0.3; }
  const ax = f.x, ay = f.y; f.x += f.vx; f.y += f.vy; limita(f, M, k); f.vx = r2(f.x - ax); f.vy = r2(f.y - ay); f.x = r2(f.x); f.y = r2(f.y);
}
const rapidez = d => { const h = Math.hypot(d.vx, d.vy) || 1; d.vx = d.vx / h * d.v; d.vy = d.vy / h * d.v; };
const rebota = (d, x, y) => { const q = d.vx * x + d.vy * y; if (q > 0) { d.vx -= 2 * q * x; d.vy -= 2 * q * y; return true; } return false; }; // x, y: hacia la pared
// Devuelve el lado en el que ha entrado, o -1
function paredes(d, M) {
  let suena = false;
  for (const p of M.planos) {
    const h = d.x * p.x + d.y * p.y - p.d; if (h < -RC) continue; const u = d.y * p.x - d.x * p.y; // u: a lo largo del lado
    if (p.k !== undefined && Math.abs(u) < M.G) { if (h > 6) return [p.k, suena]; if (Math.abs(u) > M.G - RC) { const g = Math.sign(u), px = p.x * p.d - p.y * g * M.G, py = p.y * p.d + p.x * g * M.G, a = px - d.x, b = py - d.y, e = Math.hypot(a, b) || 1; if (e < RC) { suena = rebota(d, a / e, b / e) || suena; d.x -= a / e * (RC - e); d.y -= b / e * (RC - e); } } continue; }
    suena = rebota(d, p.x, p.y) || suena; d.x -= p.x * (h + RC); d.y -= p.y * (h + RC);
  } return [-1, suena];
}
function chapa(s, d, M, ev) {
  if (d.c) d.c--; d.sg++;
  for (let i = 0; i < 2; i++) {
    d.x += d.vx / 2; d.y += d.vy / 2;
    s.l.forEach((pid, k) => {
      const f = de(s, pid), a = d.x - f.x, b = d.y - f.y, h = Math.hypot(a, b) || 1; if (h >= RM + RC) return; const x = a / h, y = b / h, q = (d.vx - f.vx) * x + (d.vy - f.vy) * y; d.x = f.x + x * (RM + RC); d.y = f.y + y * (RM + RC);
      if (q < 0) { d.vx -= 2 * q * x; d.vy -= 2 * q * y; if (!d.c || d.u !== pid) { d.v = Math.min(VMAX, d.v * (f.em ? SUBE + 0.07 : SUBE)); f.gp++; ev.push({ t: 'golpe', p: pid, x: d.x, y: d.y, v: d.v, e: f.em ? 1 : 0 }); } d.c = 12; if (d.u !== pid) { d.w = d.u; d.u = pid; } d.sg = 0; rapidez(d); const s2 = d.vx * x + d.vy * y; if (s2 < d.v * 0.3) { d.vx += x * (d.v * 0.3 - s2); d.vy += y * (d.v * 0.3 - s2); rapidez(d); } }
      const [g] = paredes(d, M); if (g < 0) { const u = d.x - f.x, w = d.y - f.y, e = Math.hypot(u, w) || 1; if (e < RM + RC - 1) { f.x -= u / e * (RM + RC - e); f.y -= w / e * (RM + RC - e); limita(f, M, k); } } // entre el mazo y la pared cede el mazo
    });
    const [g, suena] = paredes(d, M); if (suena) { rapidez(d); ev.push({ t: 'pared', x: d.x, y: d.y, v: d.v }); } if (g >= 0) return g;
  }
  if (d.sg > 260) { let m = 1e9, L = null; M.lados.forEach((_, k) => { const [x, y] = aMesa(M, k, 0, M.A), h = Math.hypot(x - d.x, y - d.y); if (h < m) { m = h; L = [(x - d.x) / h, (y - d.y) / h]; } }); d.vx += L[0] * d.v * 0.02; d.vy += L[1] * d.v * 0.02; rapidez(d); } // dando vueltas sin que nadie llegue: se va torciendo hacia una portería
  for (const q of ['x', 'y', 'vx', 'vy', 'v']) d[q] = Math.round(d[q] * 1000) / 1000; return -1;
}
// Un tic. b: botones de cada cabro, en el orden de s.a y vistos desde su portería (arriba es hacia el centro)
export function paso(s, b) {
  const ev = []; s.n++; s.ft++; if (s.fase === 'fin') return ev;
  const M = s.l.length > 1 && mesa(s.l.length);
  if (M && s.fase !== 'gana') s.a.forEach((f, i) => { const k = s.l.indexOf(f.pid); if (k >= 0) mueve(s, f, k, M, s.fase === 'intro' ? 0 : b[i] || 0, ev); else f.pb = b[i] || 0; });
  if (s.fase === 'intro' && s.ft >= 130) { if (!M) cambia(s, ev); else { pasa(s, 'saca'); ev.push({ t: 'ya' }); } }
  else if (s.fase === 'saca' && s.ft >= 45) { suelta(s, s.sq); s.t = 0; pasa(s, 'juega'); ev.push({ t: 'saca' }); }
  else if (s.fase === 'juega') {
    s.t++; if (s.t === OTRA || s.t === OTRA * 2) { suelta(s, null); ev.push({ t: 'otra' }); }
    for (const d of s.d) { const g = chapa(s, d, M, ev); if (g < 0) continue; const f = de(s, s.l[g]), g2 = d.u !== f.pid ? d.u : d.w, q = g2 !== null ? de(s, g2) ?? null : null; f.vi--; f.en++; if (q) q.go++; s.sq = f.pid; if (!f.vi) s.cae = f.pid; ev.push({ t: 'gol', p: f.pid, q: q?.pid ?? null, x: d.x, y: d.y, vi: f.vi }); s.d = []; pasa(s, 'gol'); break; }
  } else if (s.fase === 'gol' && s.ft >= 75) { const f = s.cae && de(s, s.cae); s.cae = null; if (f) { f.e = 'fuera'; f.pos = s.l.length; s.l = s.l.filter(p => p !== f.pid); s.sq = null; ev.push({ t: 'fuera', p: f.pid }); cambia(s, ev); } else pasa(s, 'saca'); }
  else if (s.fase === 'cambia' && s.ft >= 110) pasa(s, 'saca'); else if (s.fase === 'gana' && s.ft >= 190) pasa(s, 'fin');
  return ev;
}

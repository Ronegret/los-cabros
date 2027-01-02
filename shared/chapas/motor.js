// Chapazo: mesa de aire con una chapa de cerveza, de 2 a 5 cabros. La mesa tiene tantos lados con portería como cabros quedan: 2 la cancha de siempre, 3 un triángulo, 4 un cuadrado, 5 un pentágono.
// Cada golpe acelera la chapa. Quien se queda sin vidas sale y la mesa pierde un lado. El servidor y el navegador dan el mismo resultado con los mismos botones.
import { BTN } from '../config.js';

export const RM = 38, RC = 23, V0 = 5, VMAX = 17, SUBE = 1.08, VIDAS = { 2: 5, 3: 4, 4: 3, 5: 3 }, OTRA = 30 * 60, EMPUJE = 9, DESCANSO = 42;
// Las canchas. Cada una tiene su truco; las reglas de la mesa son las mismas
export const CANCHAS = [{ id: 'mesa', name: 'La calle de siempre', donde: 'Mesa limpia' }, { id: 'bar', name: 'El bar de los jamones', donde: 'La chapa rebota en los barriles' }, { id: 'glaciar', name: 'El glaciar', donde: 'Los mazos patinan' }, { id: 'neones', name: 'El callejón de los neones', donde: 'Las porterías se mueven' }, { id: 'isla', name: 'La isla del volcán', donde: 'El volcán escupe la chapa' }];
export const RB = 30, CRATER = 40;
const SUELTA = BTN.ATK | BTN.PATADA | BTN.JUMP | BTN.SPEC, MEDIDA = { 2: [500, 240], 3: [235, 270], 4: [315, 230], 5: [335, 200] }, r2 = v => Math.round(v * 100) / 100, { PI } = Math;
// Con el dedo no viajan direcciones, sino el sitio al que va el mazo, visto desde su portería: el bit DEDO y diez bits para x y otros diez para y
export const DEDO = 1024, alSitio = (x, y) => { const q = v => Math.max(0, Math.min(1023, Math.round(v) + 512)); return DEDO | q(x) << 11 | q(y) << 21; }, sitio = b => [(b >> 11 & 1023) - 512, (b >> 21 & 1023) - 512];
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
// Por equipos la mesa es siempre la de dos lados, con varios mazos por lado
export const mesaDe = s => (s.eq ? mesa(2) : s.l.length > 1 ? mesa(s.l.length) : null), ladoDe = (s, pid) => (s.eq ? s.a.find(f => f.pid === pid)?.q ?? -1 : s.l.indexOf(pid));
// Barriles de la cancha del bar: uno en cada raya que separa dos lados
export function barriles(s) { if (s.e !== 'bar') return []; const M = mesaDe(s); if (!M) return []; if (M.n === 2) return [[-170, 0], [170, 0]]; return (M.b ??= M.lados.map((_, k) => aMesa(M, k, M.cu[1] * M.A * 0.66, M.cu[0] * M.A * 0.66).map(r2))); }
// Cuánto se ha corrido la portería por su lado (en los neones va y viene)
export function corre(s, M, mas = 0) { if (s.e !== 'neones') return 0; const L = M.n === 2 ? 223 : M.A * M.cu[1] / M.cu[0] - 62, T = 400, t = ((s.n + mas) % T) / T, x = Math.min(110, L - M.G - 12); return x * (t < 0.25 ? t * 4 : t < 0.75 ? 2 - t * 4 : t * 4 - 4); }
export const aMesa = (M, k, x, y) => gira(x, y, M.lados[k].c, M.lados[k].s), aLado = (M, k, x, y) => gira(x, y, M.lados[k].c, -M.lados[k].s);
function azar(s, n) { let r = s.r; r ^= r << 13; r ^= r >>> 17; r ^= r << 5; s.r = r >>> 0 || 1; return s.r % n; }
export const copia = s => structuredClone(s);

export const crea = (semilla, e = 'mesa', eq = 0) => ({ e, eq: eq ? 1 : 0, n: 0, r: semilla >>> 0 || 1, fase: 'intro', ft: 0, t: 0, a: [], l: [], d: [], gan: null, sq: null, cae: null, id: 1 });
export function entra(s, pid, c, q = 0) {
  const i = [0, 1, 2, 3, 4].find(k => !s.a.some(p => p.i === k)); if (i === undefined) return null;
  const f = { pid, c, i, q, x: 0, y: 0, vx: 0, vy: 0, vi: 0, tot: 0, e: 'fuera', em: 0, cd: 0, ex: 0, ey: 0, pb: 0, f: 1, go: 0, en: 0, gp: 0, pos: 0 }; s.a.push(f); s.a.sort((a, b) => a.i - b.i);
  if (s.fase === 'intro') { f.e = 'juega'; prepara(s); } return f;
}
const prepara = s => { s.l = s.a.filter(f => f.e === 'juega').map(f => f.pid); for (const f of s.a) f.vi = f.tot = s.eq ? 4 : VIDAS[s.l.length] || 5; coloca(s); };
export function quita(s, pid, ev = []) {
  const f = s.a.find(p => p.pid === pid); if (!f) return; s.a = s.a.filter(p => p !== f); if (!s.l.includes(pid)) return; if (s.fase === 'intro') { prepara(s); return; }
  s.l = s.l.filter(p => p !== pid); if (s.fase === 'gana' || s.fase === 'fin') return; s.cae = null; cambia(s, ev);
}
const de = (s, pid) => s.a.find(f => f.pid === pid);
export const suyos = (s, q) => s.a.filter(f => f.q === q && s.l.includes(f.pid));
const acabada = s => (s.eq ? !suyos(s, 0).length || !suyos(s, 1).length : s.l.length < 2);
function coloca(s) { const M = mesaDe(s); if (!M) return; s.l.forEach((pid, n) => { const f = de(s, pid), k = s.eq ? f.q : n, E = s.eq ? suyos(s, f.q) : [f], j = E.indexOf(f), [x, y] = aMesa(M, k, (j - (E.length - 1) / 2) * 150, M.A * 0.68); Object.assign(f, { x: r2(x), y: r2(y), vx: 0, vy: 0, em: 0, cd: 0, f: x > 1 ? -1 : 1 }); }); }
function pasa(s, fase) { s.fase = fase; s.ft = 0; }
function cambia(s, ev) { s.d = []; if (acabada(s)) { s.gan = s.l[0] ?? null; for (const p of s.l) de(s, p).pos = 1; ev.push({ t: 'gana', p: s.gan, e: s.eq ? de(s, s.gan)?.q : null }); pasa(s, 'gana'); return; } coloca(s); ev.push({ t: 'cambia', n: mesaDe(s).n }); pasa(s, 'cambia'); }
// Una chapa sale del centro hacia pid (quien acaba de encajar) o hacia cualquiera, nunca recta a portería
function suelta(s, pid) { const M = mesaDe(s), k = Math.max(0, pid == null ? azar(s, M.n) : ladoDe(s, pid)), u = (azar(s, 2) ? 1 : -1) * (22 + azar(s, 18)) / 100, [vx, vy] = aMesa(M, k, u, Math.sqrt(1 - u * u)); s.d.push({ id: s.id++, x: 0, y: 0, vx: vx * V0, vy: vy * V0, v: V0, u: null, w: null, c: 0, sg: 0, dv: 1 }); }

const aparta = (s, f) => { for (const [x, y] of barriles(s)) { const a = f.x - x, b = f.y - y, h = Math.hypot(a, b) || 1, m = RM + RB - h; if (m > 0) { f.x += a / h * m; f.y += b / h * m; } } };
const limita = (f, M, k) => { // cada mazo, en su trozo de mesa
  let [x, y] = aLado(M, k, f.x, f.y); const C = M.cu, H = RM + RC + 1; // así la chapa no queda presa entre dos mazos
  for (let i = 0; i < 3; i++) { for (const g of [1, -1]) { const d = y * C[1] - x * g * C[0]; if (d < H) { x -= g * C[0] * (H - d); y += C[1] * (H - d); } } const [a, b] = aMesa(M, k, x, y); let wx = a, wy = b; for (const p of M.planos) { const d = wx * p.x + wy * p.y - (p.d - RM); if (d > 0) { wx -= p.x * d; wy -= p.y * d; } } [x, y] = aLado(M, k, wx, wy); }
  [f.x, f.y] = aMesa(M, k, x, y);
};
// El punto de su zona más cercano a x, y (vistos desde su portería)
export const enZona = (M, k, x, y) => { const [a, b] = aMesa(M, k, x, y), f = { x: a, y: b }; for (let i = 0; i < 4; i++) limita(f, M, k); return aLado(M, k, f.x, f.y); };
function mueve(s, f, k, M, b, ev) {
  let x = (b & BTN.R ? 1 : 0) - (b & BTN.L ? 1 : 0), y = (b & BTN.D ? 1 : 0) - (b & BTN.U ? 1 : 0); if (x && y) { x *= 0.7071; y *= 0.7071; } let [dx, dy] = aMesa(M, k, x, y), lejos = 0; if (b & DEDO) { const [a, c] = aMesa(M, k, ...sitio(b)); dx = a - f.x; dy = c - f.y; lejos = Math.hypot(dx, dy); if (lejos > 6) { dx /= lejos; dy /= lejos; } else dx = dy = 0; } const nuevo = b & SUELTA & ~f.pb; f.pb = b; if (f.cd) f.cd--;
  if (nuevo && !f.cd) { let m = 200, ex = dx, ey = dy; for (const d of s.d) { const a = d.x - f.x, c = d.y - f.y, h = Math.hypot(a, c); if (h < m && h > 1) { m = h; ex = a / h; ey = c / h; } } if (!ex && !ey) [ex, ey] = aMesa(M, k, 0, -1); Object.assign(f, { em: EMPUJE, cd: DESCANSO, ex, ey }); ev.push({ t: 'empuja', p: f.pid, x: f.x, y: f.y }); }
  if (f.em) { f.em--; f.vx = f.ex * 14; f.vy = f.ey * 14; } else if (b & DEDO) { const hielo = s.e === 'glaciar', v = Math.min(12, lejos * (hielo ? 0.14 : 0.55)), g = hielo ? 0.2 : 0.7; f.vx += (dx * v - f.vx) * g; f.vy += (dy * v - f.vy) * g; } else { const g = s.e === 'glaciar' ? x || y ? 0.09 : 0.03 : 0.3, t = s.e === 'glaciar' ? 8.6 : 7.6; f.vx += (dx * t - f.vx) * g; f.vy += (dy * t - f.vy) * g; }
  const ax = f.x, ay = f.y; f.x += f.vx; f.y += f.vy; aparta(s, f); if (s.eq) for (const o of suyos(s, f.q)) { const a = f.x - o.x, b = f.y - o.y, h = Math.hypot(a, b) || 1, m = RM * 2 - h; if (o !== f && m > 0) { f.x += a / h * m; f.y += b / h * m; } } limita(f, M, k); f.vx = r2(f.x - ax); f.vy = r2(f.y - ay); f.x = r2(f.x); f.y = r2(f.y);
}
const rapidez = d => { const h = Math.hypot(d.vx, d.vy) || 1; d.vx = d.vx / h * d.v; d.vy = d.vy / h * d.v; };
const rebota = (d, x, y) => { const q = d.vx * x + d.vy * y; if (q > 0) { d.vx -= 2 * q * x; d.vy -= 2 * q * y; return true; } return false; }; // x, y: hacia la pared
// Devuelve el lado en el que ha entrado, o -1
function paredes(d, M, o) {
  let suena = false;
  for (const p of M.planos) {
    const h = d.x * p.x + d.y * p.y - p.d; if (h < -RC) continue; const u = d.y * p.x - d.x * p.y - o; // u: a lo largo del lado, desde el centro de la portería
    if (p.k !== undefined && Math.abs(u) < M.G) { if (h > 6) return [p.k, suena]; if (Math.abs(u) > M.G - RC) { const g = Math.sign(u), U = o + g * M.G, px = p.x * p.d - p.y * U, py = p.y * p.d + p.x * U, a = px - d.x, b = py - d.y, e = Math.hypot(a, b) || 1; if (e < RC) { suena = rebota(d, a / e, b / e) || suena; d.x -= a / e * (RC - e); d.y -= b / e * (RC - e); } } continue; }
    suena = rebota(d, p.x, p.y) || suena; d.x -= p.x * (h + RC); d.y -= p.y * (h + RC);
  } return [-1, suena];
}
function chapa(s, d, M, ev) {
  if (d.c) d.c--; d.sg++; const o = corre(s, M), B = barriles(s);
  if (s.e === 'isla') { const h = Math.hypot(d.x, d.y); if (d.dv) { if (h > CRATER + 30) d.dv = 0; } else if (h < CRATER) { const a = azar(s, 360) * PI / 180; d.v = Math.min(VMAX, d.v * 1.12); d.vx = Math.cos(a) * d.v; d.vy = Math.sin(a) * d.v; d.x = d.y = 0; d.dv = 1; ev.push({ t: 'volcan', x: 0, y: 0, v: d.v }); } }
  for (let i = 0; i < 2; i++) {
    d.x += d.vx / 2; d.y += d.vy / 2;
    for (const [x, y] of B) { const a = x - d.x, b = y - d.y, h = Math.hypot(a, b) || 1; if (h < RB + RC) { d.x = x - a / h * (RB + RC); d.y = y - b / h * (RB + RC); if (rebota(d, a / h, b / h)) { rapidez(d); ev.push({ t: 'barril', x, y, v: d.v }); } } }
    s.l.forEach((pid, n) => {
      const f = de(s, pid), k = s.eq ? f.q : n, a = d.x - f.x, b = d.y - f.y, h = Math.hypot(a, b) || 1; if (h >= RM + RC) return; const x = a / h, y = b / h, q = (d.vx - f.vx) * x + (d.vy - f.vy) * y; d.x = f.x + x * (RM + RC); d.y = f.y + y * (RM + RC);
      if (q < 0) { d.vx -= 2 * q * x; d.vy -= 2 * q * y; if (!d.c || d.u !== pid) { d.v = Math.min(VMAX, d.v * (f.em ? SUBE + 0.07 : SUBE)); f.gp++; ev.push({ t: 'golpe', p: pid, x: d.x, y: d.y, v: d.v, e: f.em ? 1 : 0 }); } d.c = 12; if (d.u !== pid) { d.w = d.u; d.u = pid; } d.sg = 0; rapidez(d); const s2 = d.vx * x + d.vy * y; if (s2 < d.v * 0.3) { d.vx += x * (d.v * 0.3 - s2); d.vy += y * (d.v * 0.3 - s2); rapidez(d); } }
      const [g] = paredes(d, M, o); if (g < 0) { const u = d.x - f.x, w = d.y - f.y, e = Math.hypot(u, w) || 1; if (e < RM + RC - 1) { f.x -= u / e * (RM + RC - e); f.y -= w / e * (RM + RC - e); aparta(s, f); limita(f, M, k); } } // entre el mazo y la pared cede el mazo
    });
    const [g, suena] = paredes(d, M, o); if (suena) { rapidez(d); ev.push({ t: 'pared', x: d.x, y: d.y, v: d.v }); } if (g >= 0) return g;
  }
  if (d.sg > 260) { let m = 1e9, L = null; M.lados.forEach((_, k) => { const [x, y] = aMesa(M, k, -o, M.A), h = Math.hypot(x - d.x, y - d.y); if (h < m) { m = h; L = [(x - d.x) / h, (y - d.y) / h]; } }); d.vx += L[0] * d.v * 0.02; d.vy += L[1] * d.v * 0.02; rapidez(d); } // dando vueltas sin que nadie llegue: se va torciendo hacia una portería
  for (const q of ['x', 'y', 'vx', 'vy', 'v']) d[q] = Math.round(d[q] * 1000) / 1000; return -1;
}
// Un tic. b: botones de cada cabro, en el orden de s.a y vistos desde su portería (arriba es hacia el centro)
export function paso(s, b) {
  const ev = []; s.n++; s.ft++; if (s.fase === 'fin') return ev;
  const M = mesaDe(s);
  if (M && s.fase !== 'gana') s.a.forEach((f, i) => { if (s.l.includes(f.pid)) mueve(s, f, ladoDe(s, f.pid), M, s.fase === 'intro' ? 0 : b[i] || 0, ev); else f.pb = b[i] || 0; });
  if (s.fase === 'intro' && s.ft >= 130) { if (!M) cambia(s, ev); else { pasa(s, 'saca'); ev.push({ t: 'ya' }); } }
  else if (s.fase === 'saca' && s.ft >= 45) { suelta(s, s.sq); s.t = 0; pasa(s, 'juega'); ev.push({ t: 'saca' }); }
  else if (s.fase === 'juega') {
    s.t++; if (s.t === OTRA || s.t === OTRA * 2) { suelta(s, null); ev.push({ t: 'otra' }); }
    for (const d of s.d) { const g = chapa(s, d, M, ev); if (g < 0) continue; const E = s.eq ? suyos(s, g) : [de(s, s.l[g])], f = E[0], rival = p => p !== null && !E.some(x => x.pid === p), g2 = rival(d.u) ? d.u : rival(d.w) ? d.w : null, q = g2 !== null ? de(s, g2) ?? null : null; for (const x of E) { x.vi--; x.en++; } if (q) q.go++; s.sq = f.pid; if (!f.vi) s.cae = f.pid; ev.push({ t: 'gol', p: f.pid, e: s.eq ? g : null, q: q?.pid ?? null, x: d.x, y: d.y, vi: f.vi }); s.d = []; pasa(s, 'gol'); break; }
  } else if (s.fase === 'gol' && s.ft >= 75) { const f = s.cae && de(s, s.cae); s.cae = null; if (f) { const E = s.eq ? suyos(s, f.q) : [f], pos = s.eq ? 2 : s.l.length; for (const x of E) { x.e = 'fuera'; x.pos = pos; } s.l = s.l.filter(p => !E.some(x => x.pid === p)); s.sq = null; if (!s.eq) ev.push({ t: 'fuera', p: f.pid }); cambia(s, ev); } else pasa(s, 'saca'); }
  else if (s.fase === 'cambia' && s.ft >= 110) pasa(s, 'saca'); else if (s.fase === 'gana' && s.ft >= 190) pasa(s, 'fin');
  return ev;
}

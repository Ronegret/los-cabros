// Pompazo: plataformas en una sola pantalla, de 1 a 5 cabros. Se soplan pompas de espuma, los malos quedan dentro y se revientan tocándolas.
// Motor determinista, solo con enteros: el servidor y el navegador dan el mismo resultado con los mismos botones. Un píxel mide 100. x, y: los pies.
import { BTN } from '../config.js';

export const W = 1120, H = 640, LOSA = 40, P = 100, PRESA = 600, LIMITE = 150 * 60, FURIA = 50 * 60;
export const RADIO = { n: 27, g: 46, birra: 30, rayo: 30 }, LLENA = { n: 44, g: 62 }, PISO = 600 * P;
const SOPLA = BTN.ATK | BTN.PATADA, SALTA = BTN.JUMP | BTN.U, GORDA = 40;
// Lo que cae al reventar. Las mejoras duran hasta que te tumban; lo demás son puntos
export const MEJORAS = { rapido: 3, largo: 3, triple: 1, bocata: 1 }, COMIDA = { platano: 50, chupito: 100, jamon: 200, jarra: 300 };
export const MALOS = { borracho: { v: 115 }, ladron: { v: 190 }, barra: { v: 145 } };
// hp: veces que hay que reventarle la pompa. espuma: pompas para encerrarlo (más por cada cabro de más)
export const JEFES = { promesas: { v: 105, n: 3, arco: 380 }, gordzilla: { v: 95, n: 3, arco: 460 }, dolorosa: { v: 115, n: 5, arco: 420 }, batidora: { v: 125, n: 4, arco: 340 }, frigotron: { v: 95, n: 5, arco: 300 } }, CARNE = 3, ESPUMA = 5;
// Plataformas: [fila, de, a] en losas; las de la mitad izquierda se copian en espejo. g: huecos del suelo (se cae y se vuelve por arriba)
const B = 'borracho', L = 'ladron', F = 'barra';
export const ETAPAS = {
  santiago: { name: 'La plaza de Santiago', donde: 'Sin trampas', toca: 'birra', pan: [{ p: [[12, 3, 11], [9, 8, 20], [6, 2, 9], [3, 10, 18]], m: [B, B, B] }, { p: [[12, 0, 7], [12, 11, 17], [9, 5, 11], [6, 0, 8], [6, 11, 17], [3, 5, 12]], g: [12, 16], m: [B, B, L, F] }, { p: [[12, 2, 8], [9, 9, 19], [6, 2, 8]], m: ['promesas'] }] },
  club: { name: 'La playa al atardecer', donde: 'El viento se lleva las pompas', toca: 'birra', pan: [{ p: [[12, 5, 12], [9, 0, 6], [9, 11, 17], [6, 5, 12], [3, 0, 6]], g: [2, 5], m: [B, B, F] }, { p: [[12, 0, 4], [12, 8, 20], [9, 3, 9], [6, 0, 4], [6, 8, 20], [3, 4, 10]], m: [B, F, F, L] }, { p: [[12, 1, 7], [9, 6, 12], [6, 1, 7]], m: ['gordzilla'] }] },
  isla: { name: 'La isla del volcán', donde: 'Caen piedras del volcán', toca: 'birra', pan: [{ p: [[12, 2, 7], [12, 11, 17], [9, 6, 12], [6, 1, 7], [6, 12, 16], [3, 7, 21]], g: [8, 10], m: [B, L, F] }, { p: [[12, 6, 13], [9, 1, 8], [6, 6, 13], [3, 1, 8]], g: [12, 16], m: [L, L, F, B] }, { p: [[12, 4, 10], [9, 0, 5], [9, 11, 17], [6, 5, 10]], m: ['dolorosa'] }] },
  neon: { name: 'El callejón de los neones', donde: 'Pompas de rayo', toca: 'rayo', pan: [{ p: [[12, 0, 10], [9, 9, 19], [6, 0, 10], [3, 8, 20]], m: [L, L, B] }, { p: [[12, 2, 6], [12, 9, 19], [9, 0, 3], [9, 6, 12], [6, 3, 8], [6, 11, 17], [3, 8, 12]], g: [5, 8], m: [L, L, F, F] }, { p: [[12, 1, 9], [9, 8, 20], [6, 1, 9]], m: ['batidora'] }] },
  luna: { name: 'La base de la luna', donde: 'Se salta a cámara lenta', toca: 'rayo', pan: [{ p: [[12, 4, 9], [12, 12, 16], [9, 0, 6], [9, 9, 19], [6, 5, 11], [3, 1, 7]], g: [10, 12], m: [L, F, B] }, { p: [[12, 1, 6], [12, 9, 13], [9, 5, 10], [6, 9, 19], [6, 1, 5], [3, 5, 11]], g: [1, 3], m: [F, F, L, L] }, { p: [[12, 3, 8], [9, 9, 19], [6, 3, 8]], m: ['frigotron'] }] },
};
export const ORDEN = Object.keys(ETAPAS);
// Las plataformas de una pantalla, ya en espejo: [y, x0, x1]. El suelo va en trozos entre huecos y no se puede bajar de él
const HECHAS = new Map();
export function tablas(s) {
  const k = `${s.es}${pantalla(s)}`; let T = HECHAS.get(k); if (T) return T; const E = ETAPAS[s.es].pan[pantalla(s)], M = W / LOSA, C = [], z = (y, a, b) => C.push([y * LOSA * P, a * LOSA * P, b * LOSA * P]);
  for (const [y, a, b] of E.p) { z(y, a, b); if (a + b !== M) z(y, M - b, M - a); }
  const G = E.g ? (E.g[0] + E.g[1] === M ? [E.g] : [E.g, [M - E.g[1], M - E.g[0]]]) : []; let x = 0; for (const [a, b] of G) { if (a > x) z(15, x, a); x = b; } if (x < M) z(15, x, M); HECHAS.set(k, T = C); return T;
}
export const pantalla = s => (s.vs ? [0, 1, 0][s.ro % 3] : s.ro);
export const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
function azar(s, n) { let r = s.r; r ^= r << 13; r ^= r >>> 17; r ^= r << 5; s.r = r >>> 0 || 1; return s.r % n; }
export const copia = s => structuredClone(s);
const grave = s => (s.es === 'luna' ? 23 : 42), brinco = s => (s.es === 'luna' ? 835 : 1120);
// Hacia dónde sopla el viento de la playa
export const viento = s => (s.es === 'club' ? [0, 1, 0, -1][Math.floor(s.t / 330) % 4] : 0);

// vs: 0 todos juntos, 1 individual, 2 por equipos (ge: el que gana)
export function crea(semilla, vs, es) { return { n: 0, r: semilla >>> 0 || 1, es: ETAPAS[es] ? es : 'santiago', vs: +vs || 0, ro: 0, fase: 'intro', ft: 0, t: 0, a: [], en: [], bu: [], po: [], pr: [], zo: null, id: 1, vi: 0, gan: null, ge: -1, ira: 0, mu: 0, ult: [0, 0, 0] }; }
export function entra(s, pid, c) {
  const i = [0, 1, 2, 3, 4].find(k => !s.a.some(p => p.i === k)); if (i === undefined) return null;
  const f = { pid, c, i, eq: s.vs === 2 ? [0, 0, 1, 1, 0][i] : i, x: 0, y: 0, vx: 0, vy: 0, f: 1, su: 1, co: 0, e: 'pie', t: 0, inv: 0, cd: 0, ca: 0, so: 9, vel: 0, alc: 0, tri: 0, esc: 0, pts: 0, gan: 0, ba: 0, ko: 0, sa: 0, pb: 0 };
  coloca(s, f); s.a.push(f); s.a.sort((a, b) => a.i - b.i); if (!s.vs) s.vi += s.a.length === 1 ? 5 : 1; if (s.fase !== 'intro') f.inv = 180; return f;
}
const SALE = [200, 920, 380, 740, 560], firme = (s, x) => tablas(s).some(([y, a, b]) => y === PISO && x > a + 2500 && x < b - 2500);
function coloca(s, f, lejos) { let x = SALE[s.vs === 2 ? [0, 2, 1, 3, 4][f.i] : f.i] * P; if (lejos) { const R = s.a.filter(q => q !== f && q.e === 'pie'); x = [...SALE].map(q => [Math.min(99999, ...R.map(r => Math.abs(r.x - q * P) + Math.abs(r.y - PISO))), q]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1] * P; } for (let k = 0; k < 20 && !firme(s, x); k++) x += x < W * P / 2 ? -LOSA * P : LOSA * P; x = lim(x, 3000, (W - 30) * P); Object.assign(f, { x, y: PISO, vx: 0, vy: 0, su: 1, co: 0, e: 'pie', t: 0, inv: 130, cd: 0, ca: 0, so: 9, f: x > W * P / 2 ? -1 : 1 }); }
function monta(s) {
  s.en = []; s.bu = []; s.po = []; s.pr = []; s.zo = null; s.t = 0; s.ira = 0; for (const f of s.a) coloca(s, f); if (s.vs) { for (const f of s.a) f.esc = s.vs === 2 && s.a.filter(q => q.eq === f.eq).length * 2 < s.a.length ? 1 : 0; return; } // con cinco, el equipo de dos sale con bocata
  const E = ETAPAS[s.es].pan[s.ro], N = [...E.m, ...(JEFES[E.m[0]] ? [] : Array(s.a.length - 1).fill(0).map((_, i) => E.m[(i + 1) % E.m.length]))], T = tablas(s).filter(q => q[0] < 480 * P || q[0] === 480 * P && N.length > 3);
  N.forEach((k, i) => { const [y, a, b] = T[(i * 2 + azar(s, 2)) % T.length]; malo(s, k, a + 3000 + azar(s, Math.max(1, b - a - 6000)), y); });
}
function malo(s, k, x, y, ira = 0) { const J = JEFES[k], e = { id: s.id++, k, x: J ? W * P / 2 : x, y: J ? 360 * P : y, vx: 0, vy: 0, f: x > W * P / 2 ? -1 : 1, su: 1, e: 'anda', t: azar(s, 40), cd: 90, ira }; if (J) Object.assign(e, { j: 1, hp: s.a.length > 1 ? CARNE : 2, mx: s.a.length > 1 ? CARNE : 2, es: 0, nec: ESPUMA + 3 * (s.a.length - 1), sig: 0, inv: 60 }); e.va = e.f; s.en.push(e); return e; }

// Mueve un cuerpo con gravedad sobre tablas que solo paran al caer. Devuelve true si acaba de pisar
function cuerpo(s, q, ancho) {
  q.x = lim(q.x + q.vx, ancho, W * P - ancho); const y0 = q.y, caia = q.vy; q.vy = Math.min(900, q.vy + grave(s)); q.y += q.vy; q.su = 0;
  if (q.vy >= 0) for (const [y, a, b] of tablas(s)) if (y0 <= y && q.y >= y && q.x > a - 1000 && q.x < b + 1000) { q.y = y; q.vy = 0; q.su = 1; break; }
  if (q.y > (H + 70) * P) { q.y = -30 * P; q.vy = 200; } return q.su && caia > 120;
}
export const sobre = (s, q) => tablas(s).find(([y, a, b]) => y === q.y && q.x > a - 1000 && q.x < b + 1000);
const suena = (ev, t, q, o) => ev.push({ t, x: q.x, y: q.y, ...o });
const nueva = (s, o) => { const b = { id: s.id++, p: 0, x: 0, y: 0, vx: 0, vy: 0, t: 620, s: 0, n: 0, k: 'n', q: [], m: 0, mp: 0, ...o }; s.bu.push(b); return b; };
export const radio = b => (b.q.length ? LLENA[b.k] : RADIO[b.k]);

function sopla(s, f, gorda, ev) {
  const V = gorda ? [0] : f.tri ? [0, -230, 230] : [0]; for (const vy of V) nueva(s, { p: f.pid, x: lim(f.x + f.f * 2400, 2700, W * P - 2700), y: f.y - 4300, vx: f.f * (gorda ? 620 : 900), vy, s: 15 + f.alc * 5 + (gorda ? 8 : 0), k: gorda ? 'g' : 'n', t: gorda ? 780 : 620 });
  f.cd = gorda ? 34 : Math.max(11, 17 - f.vel); ev.push({ t: 'sopla', p: f.pid, x: f.x, y: f.y, g: gorda ? 1 : 0 });
  const M = s.bu.filter(b => b.p === f.pid && !b.q.length && b.k !== 'birra' && b.k !== 'rayo'); for (let i = 0; i < M.length - (f.tri ? 10 : 7); i++) M[i].m ||= 1;
}
function cae(s, f, ev, de) {
  if (f.e !== 'pie' || f.inv > 0) return false; if (f.esc) { f.esc = 0; f.inv = 90; suena(ev, 'escudo', f, { p: f.pid }); return false; }
  f.ko++; Object.assign(f, { e: 'pompa', t: 0, vx: 0, vy: 0, su: 0, ca: 0, vel: 0, alc: 0, tri: 0 }); suena(ev, 'cae', f, { p: f.pid, de: de || 0 }); return true;
}
// La pompa b se cierra alrededor de lo que haya cogido
const mete = (b, q, t) => { b.q.push(q); b.s = 0; b.vx = Math.trunc(b.vx / 4); b.vy = 0; b.n = 0; b.t = t; };
function revienta(s, b, pid, n, ev) {
  const i = s.bu.indexOf(b); if (i < 0) return; s.bu.splice(i, 1); const f = s.a.find(q => q.pid === pid), R = radio(b); ev.push({ t: 'pop', x: b.x, y: b.y, k: b.k, n: b.q.length ? n : 0, p: pid || 0, r: R });
  for (const q of b.q) {
    if (q.pid) { const v = s.a.find(z => z.pid === q.pid); if (v) libera(s, v, b, f, ev); continue; }
    if (!f) { Object.assign(malo(s, q.k, b.x, b.y + 3000, 1), { su: 0, x: b.x, y: b.y + 3000 }); ev.push({ t: 'escapa', x: b.x, y: b.y }); continue; }
    const pts = 100 * Math.min(8, n); f.ba++; f.pts += pts; ev.push({ t: 'muere', x: b.x, y: b.y, m: q.k, n, pts }); suelta(s, b.x, b.y, n >= 3 || azar(s, 100) < 24);
  }
  if (!pid) return; if (b.k === 'birra' || b.k === 'rayo') { traca(s, b, f, ev); } const m = n + (b.q.length ? 1 : 0);
  for (const o of s.bu) if (!o.m && o.s <= 0 && Math.hypot(o.x - b.x, o.y - b.y) < (R + radio(o) + 16) * P && !o.q.some(q => q.pid)) { o.m = 5; o.mp = pid; o.mn = m; }
}
function libera(s, v, b, f, ev) {
  if (!s.vs || f && f.eq === v.eq) { Object.assign(v, { e: 'pie', t: 0, inv: 190, x: b.x, y: b.y + 3500, vy: -500 }); if (f) f.sa++; ev.push({ t: 'salva', p: v.pid, q: f?.pid || 0, x: b.x, y: b.y }); return; }
  if (!f) { Object.assign(v, { e: 'pie', t: 0, inv: 60, x: b.x, y: b.y + 3500, vy: -400 }); ev.push({ t: 'libre', p: v.pid, x: b.x, y: b.y }); return; }
  v.e = 'fuera'; v.t = 0; f.ba++; f.pts += 100; f.gan++; ev.push({ t: 'punto', p: f.pid, q: v.pid, x: b.x, y: b.y });
}
// Una pompa especial: la cerveza moja alrededor; el rayo, toda la fila
function traca(s, b, f, ev) {
  ev.push({ t: b.k, x: b.x, y: b.y }); const da = (x, y) => (b.k === 'rayo' ? Math.abs(y - b.y) < 6500 : Math.hypot(x - b.x, y - b.y) < 19000);
  for (const e of [...s.en]) if (da(e.x, e.y - 4000)) { if (e.j) { if (!e.inv && e.e !== 'preso') e.es += 6; continue; } s.en.splice(s.en.indexOf(e), 1); f.ba++; f.pts += 200; ev.push({ t: 'muere', x: e.x, y: e.y - 4000, m: e.k, n: 2, pts: 200 }); suelta(s, e.x, e.y - 4000, false); }
  if (s.vs) for (const v of s.a) if (v.eq !== f.eq && da(v.x, v.y - 4000) && cae(s, v, ev, f.pid)) mete(nueva(s, { p: f.pid, x: v.x, y: v.y - 4000 }), { pid: v.pid }, 300);
}
function suelta(s, x, y, buena) { const K = Object.keys(buena ? MEJORAS : COMIDA); s.po.push({ id: s.id++, k: K[azar(s, K.length)], x: lim(x, 3000, (W - 30) * P), y, vx: 0, vy: -500, t: 700 }); }

// b: botones de cada cabro, en el orden de s.a
export function paso(s, Bt, ev = []) {
  s.n++; s.ft++; const fija = () => s.a.forEach((f, i) => { f.pb = Bt[i] || 0; f.so = 9; f.ca = 0; });
  if (s.fase === 'intro') { if (s.ft === 1) { monta(s); ev.push({ t: 'ronda', k: s.ro }); } fija(); if (s.ft > 110) { s.fase = 'juega'; s.ft = 0; ev.push({ t: 'ya' }); } return ev; }
  if (s.fase !== 'juega') {
    fija(); for (const f of s.a) if (f.e === 'pie') { f.vx = 0; cuerpo(s, f, 2000); } premios(s, ev);
    if (s.fase === 'corte' && s.ft > 150) { s.fase = 'intro'; s.ft = 0; s.ro++; } else if ((s.fase === 'gana' || s.fase === 'pierde') && s.ft > 190) { s.fase = 'fin'; s.ft = 0; } return ev;
  }
  s.t++; s.a.forEach((f, i) => cabro(s, f, Bt[i] || 0, ev));
  for (const e of [...s.en]) (e.j ? jefe : bicho)(s, e, ev); tiros(s, ev); pompas(s, ev); premios(s, ev); trampas(s, ev);
  if (s.vs) finVs(s, ev); else coop(s, ev); return ev;
}
function cabro(s, f, b, ev) {
  const nuevo = b & ~f.pb; f.pb = b; f.t++; if (f.inv > 0) f.inv--; if (f.cd > 0) f.cd--;
  if (f.e === 'pompa') { if (s.vs && nuevo & (SOPLA | SALTA)) { const o = s.bu.find(q => q.q.some(z => z.pid === f.pid)); if (o) o.t -= 11; } return; }
  if (f.e === 'fuera') { if (s.vs && f.t > 70) { coloca(s, f, true); suena(ev, 'vuelve', f, { p: f.pid }); } return; }
  const d = b & BTN.R ? 1 : b & BTN.L ? -1 : 0, v = 300 + f.vel * 42; if (d) f.f = d; f.vx += lim(d * v - f.vx, f.su ? -70 : -38, f.su ? 70 : 38); f.co = f.su ? 7 : Math.max(0, f.co - 1);
  if (nuevo & SALTA && f.co) { const T = sobre(s, f); if (b & BTN.D && T && T[0] < PISO) { f.y += 300; f.vy = 250; f.co = 0; } else { f.vy = -brinco(s); f.co = 0; f.su = 0; ev.push({ t: 'salta', p: f.pid, x: f.x, y: f.y }); } } else if (!(b & SALTA) && f.vy < -380 && !f.reb) f.vy += 55;
  if (f.vy >= 0) f.reb = 0; if (cuerpo(s, f, 2000)) ev.push({ t: 'pisa', p: f.pid, x: f.x, y: f.y });
  if (b & SOPLA) { if (f.so > 2 && !f.cd) sopla(s, f, 0, ev); f.so = 0; f.ca = Math.min(GORDA + 1, f.ca + 1); if (f.ca === GORDA) ev.push({ t: 'llena', p: f.pid, x: f.x, y: f.y }); } else if (++f.so === 3) { if (f.ca >= GORDA) sopla(s, f, 1, ev); f.ca = 0; } else if (f.so > 9) f.so = 9;
}
const cerca = (s, e) => s.a.filter(f => f.e === 'pie').sort((a, b) => Math.abs(a.x - e.x) + Math.abs(a.y - e.y) - Math.abs(b.x - e.x) - Math.abs(b.y - e.y) || a.i - b.i)[0];
const toca = (s, e, dx, dy, ev) => { for (const f of s.a) if (f.e === 'pie' && Math.abs(f.x - e.x) < dx && f.y > e.y - dy && f.y - 7000 < e.y && cae(s, f, ev)) encierra(s, f); };
const encierra = (s, f) => mete(nueva(s, { x: f.x, y: f.y - 4000 }), { pid: f.pid }, s.vs ? 300 : PRESA);
function bicho(s, e, ev) {
  const M = MALOS[e.k], f = cerca(s, e), v = Math.floor(M.v * (e.ira || s.ira ? 1.45 : 1)); e.t++; if (e.cd > 0) e.cd--;
  if (e.e === 'avisa') { e.vx = 0; if (e.t > 32) { e.t = 0; if (e.k === 'barra') e.e = 'corre'; else { e.e = 'tira'; s.pr.push({ id: s.id++, k: 'botella', x: e.x + e.f * 2400, y: e.y - 5200, vx: e.f * 400, vy: -420, g: 1, t: 240 }); ev.push({ t: 'tira', x: e.x, y: e.y }); } } }
  else if (e.e === 'corre') { e.vx = e.f * 560; if (e.t > 46 || e.x < 3200 || e.x > (W - 32) * P) { e.e = 'anda'; e.t = 0; e.cd = 190; } }
  else if (e.e === 'tira') { e.vx = 0; if (e.t > 20) { e.e = 'anda'; e.t = 0; e.cd = 230; } }
  else if (e.su) {
    if (f && e.t % 36 === 0) { // cada poco decide: subir, bajar o seguir andando
      const dx = f.x - e.x, dy = f.y - e.y, listo = e.k === 'ladron' ? 78 : e.k === 'barra' ? 58 : 44, va = azar(s, 100) < listo; if (Math.abs(dx) > 4000 || !va) e.va = va ? Math.sign(dx) : azar(s, 2) ? 1 : -1;
      if (va && dy < -6000 && tablas(s).some(([y, a, b]) => y === e.y - 12000 && e.x > a && e.x < b)) { e.vy = -brinco(s); e.su = 0; } else if (va && dy > 6000 && e.y < PISO && azar(s, 2)) { e.y += 300; e.su = 0; }
      else if (!e.cd && Math.abs(dy) < 3000 && Math.abs(dx) < (e.k === 'barra' ? 30000 : 42000) && Math.abs(dx) > 9000 && e.k !== 'ladron') { e.e = 'avisa'; e.t = 0; e.f = Math.sign(dx); ev.push({ t: 'avisa', x: e.x, y: e.y }); }
    }
    if (e.x <= 2400) e.va = 1; else if (e.x >= (W - 24) * P) e.va = -1; if (e.e === 'anda') { e.vx = e.va * v; e.f = e.va; }
  }
  cuerpo(s, e, 2200); toca(s, e, 3400, 6000, ev);
}
function jefe(s, e, ev) {
  const J = JEFES[e.k], f = cerca(s, e); e.t++; if (e.inv > 0) e.inv--; if (e.e !== 'preso' && e.es >= e.nec) { Object.assign(e, { e: 'preso', t: 0, vx: 0, vy: 0, su: 0 }); suena(ev, 'preso', e); }
  if (e.e === 'preso') { e.y += lim(38000 - e.y, -150, 150); e.x += lim(W * P / 2 - e.x, -60, 60); if (e.t > 420) { e.e = 'anda'; e.t = 0; e.es = Math.floor(e.nec / 2); e.inv = 40; suena(ev, 'rompe', e); } return; }
  if (e.e === 'dano') { cuerpo(s, e, 5000); if (e.t > 70) { e.e = 'anda'; e.t = 60; } return; }
  if (e.e === 'avisa') { e.vx = 0; if (e.t > 46) { e.t = 0;
    if (e.sig === 0) { e.e = 'salta'; e.su = 0; e.vy = -brinco(s) - (s.es === 'luna' ? 200 : 260); e.vx = f ? lim(Math.trunc((f.x - e.x) / (s.es === 'luna' ? 85 : 62)), -650, 650) : 0; if (f && f.y > e.y + 6000 && e.y < PISO) { e.vy = -500; e.y += 300; } }
    else if (e.sig === 1) { e.e = 'tira'; for (let i = 0; i < J.n; i++) s.pr.push({ id: s.id++, k: e.k, x: e.x + e.f * 4000, y: e.y - 9000, vx: e.f * (150 + i * Math.floor(J.arco / J.n)), vy: -680 + i * 60, g: 1, t: 300 }); suena(ev, 'tira', e); }
    else { e.e = 'llama'; for (let i = s.en.length; i < 2 + Math.floor(s.a.length / 2); i++) malo(s, ['borracho', 'barra', 'ladron'][azar(s, 3)], (i % 2 ? 80 + azar(s, 200) : W - 80 - azar(s, 200)) * P, -3000).su = 0; suena(ev, 'llama', e); } } }
  else if (e.e === 'salta') { if (e.su && e.t > 4) { e.e = 'tira'; e.t = 0; e.vx = 0; suena(ev, 'golpetazo', e); for (const q of s.a) if (q.su && q.y === e.y && Math.abs(q.x - e.x) < 15500 && cae(s, q, ev)) encierra(s, q); } }
  else if (e.e === 'tira' || e.e === 'llama') { e.vx = 0; if (e.t > 34) { e.e = 'anda'; e.t = 0; e.sig = (e.sig + 1 + azar(s, 2)) % 3; } }
  else { if (f && e.t % 20 === 0 && Math.abs(f.x - e.x) > 3000) e.f = f.x > e.x ? 1 : -1; e.vx = e.f * Math.floor(J.v * (1 + (e.mx - e.hp) * 0.16)); if (e.t > 130 - (e.mx - e.hp) * 24 && e.su) { e.e = 'avisa'; e.t = 0; suena(ev, 'avisa', e, { j: 1 }); } }
  const antes = e.y, sub = e.e === 'salta' && e.vy < 0; cuerpo(s, e, 5000); if (sub && e.su) { e.su = 0; e.y = antes; } if (e.inv < 30 && (e.e === 'anda' || e.e === 'salta')) toca(s, e, 5000, 11500, ev); // mientras avisa o tira se le puede pasar por delante
}
function tiros(s, ev) {
  for (const q of s.pr) {
    q.t--; q.x += q.vx; q.y += q.vy; if (q.g) q.vy = Math.min(700, q.vy + Math.floor(grave(s) / 2)); if (q.x < 800 || q.x > (W - 8) * P || q.y > (H + 30) * P) q.t = 0; if (q.t <= 0) continue;
    for (const f of s.a) if (f.e === 'pie' && Math.abs(f.x - q.x) < 2900 && q.y > f.y - 7200 && q.y < f.y + 400) { if (cae(s, f, ev)) encierra(s, f); q.t = 0; suena(ev, 'roto', q); break; }
    if (q.t > 0 && q.k !== 'roca') { const b = s.bu.find(o => !o.q.length && o.p && Math.hypot(o.x - q.x, o.y - q.y) < (radio(o) + 12) * P); if (b) { q.t = 0; suena(ev, 'roto', q); revienta(s, b, 0, 1, ev); } } // las pompas también paran lo que tiran
    if (q.t > 0 && q.g && q.vy > 0 && tablas(s).some(([y, a, b]) => q.y >= y && q.y - q.vy < y && q.x > a && q.x < b)) { q.t = 0; suena(ev, 'roto', q); }
  }
  s.pr = s.pr.filter(q => q.t > 0);
}
function pompas(s, ev) {
  const vi = viento(s) * 190; if (s.t % (ETAPAS[s.es].toca === 'rayo' ? 420 : 540) === 240 && s.bu.filter(b => !b.p && !b.q.length).length < 2) nueva(s, { k: ETAPAS[s.es].toca, x: (120 + azar(s, W - 240)) * P, y: (H + 30) * P, t: 1500 });
  for (const b of [...s.bu]) {
    if (!s.bu.includes(b)) continue; const R = radio(b) * P; b.n++; b.t--;
    if (b.m) { if (--b.m <= 0) { revienta(s, b, b.mp, b.mn || 1, ev); } continue; }
    if (b.s > 0) { b.s--; b.x += b.vx; b.y += b.vy; if (b.x < R || b.x > W * P - R) b.s = 0; if (!b.s) b.vx = Math.trunc(b.vx / 6); }
    else { // flota: sube, el viento la lleva y arriba se juntan en el centro
      const alto = b.y < R + 4200, cx = alto && !vi ? Math.sign(W * P / 2 - b.x) * 55 : vi; b.vx += lim(cx - b.vx, -14, 14); b.vy += lim((alto ? Math.sign(R + 3000 - b.y) * 20 : b.q.length ? -85 : -125) - b.vy, -12, 12); b.x += b.vx; b.y += b.vy;
      for (const o of s.bu) if (o.id < b.id && o.s <= 0) { const dx = b.x - o.x, dy = b.y - o.y, D = (radio(b) + radio(o) - 5) * P; if (Math.abs(dx) < D && Math.abs(dy) < D && dx * dx + dy * dy < D * D) { const u = dx || dy ? Math.sign(dx || 1) * 45 : 45, w = Math.sign(dy) * 25; b.x += u; b.y += w; o.x -= u; o.y -= w; } }
    }
    b.x = lim(b.x, R, W * P - R); const pre = b.q.find(q => q.pid), v = pre && s.a.find(f => f.pid === pre.pid); if (v) { v.x = b.x; v.y = b.y + 3500; }
    if (b.p && b.k !== 'birra' && b.k !== 'rayo' && b.n < 46 && b.q.length < (b.k === 'g' ? 3 : 1) && atrapa(s, b, ev)) continue;
    if (b.n > 10 || b.s <= 0) if (pisan(s, b, ev)) continue;
    if (b.t <= 0) { if (pre && !s.vs) { if (v && s.vi > 0) { s.vi--; s.bu.splice(s.bu.indexOf(b), 1); coloca(s, v); v.inv = 180; suena(ev, 'vuelve', v, { p: v.pid, v: 1 }); } else b.t = 60; } else revienta(s, b, 0, 1, ev); }
  }
}
function atrapa(s, b, ev) {
  const R = radio(b) * P, dentro = (q, an, al) => Math.abs(q.x - b.x) < R + an && b.y > q.y - al - R && b.y < q.y + R * 0.6;
  for (const e of s.en) { if (!dentro(e, e.j ? 4200 : 1700, e.j ? 14000 : 7000)) continue; if (e.j) { if (e.e === 'preso') return false; if (!e.inv) { e.es += b.k === 'g' ? 4 : 1; const f = s.a.find(q => q.pid === b.p); if (f) f.pts += 10; suena(ev, 'moja', b, { k: e.id }); } s.bu.splice(s.bu.indexOf(b), 1); return true; }
    s.en.splice(s.en.indexOf(e), 1); mete(b, { k: e.k, id: e.id }, 560); ev.push({ t: 'atrapa', x: b.x, y: b.y, p: b.p }); return false; }
  const f = s.vs && s.a.find(q => q.pid === b.p); if (f) for (const v of s.a) if (v.eq !== f.eq && v.e === 'pie' && dentro(v, 1500, 7000)) { if (cae(s, v, ev, b.p)) { mete(b, { pid: v.pid }, 300); return false; } s.bu.splice(s.bu.indexOf(b), 1); ev.push({ t: 'pop', x: b.x, y: b.y, k: 'n', n: 0, p: 0, r: RADIO.n }); return true; }
  return false;
}
// Los cabros tocan la pompa: si lleva algo dentro, revienta; si está vacía, se rebota encima saltando o se empuja andando
function pisan(s, b, ev) {
  const R = radio(b) * P; for (const f of s.a) {
    if (f.e !== 'pie') continue; const dx = b.x - f.x, cy = lim(b.y, f.y - 6000, f.y - 1500), D = R + 1500; if (Math.abs(dx) > D || dx * dx + (b.y - cy) ** 2 > D * D) continue;
    if (b.q.length) { if (b.n < 9) continue; revienta(s, b, f.pid, 1, ev); return true; } if (b.s > 0) continue;
    if (b.k === 'birra' || b.k === 'rayo') { revienta(s, b, f.pid, 1, ev); return true; }
    if (f.vy > 0 && f.y < b.y + 1400) { if (f.pb & SALTA) { f.vy = -Math.floor(brinco(s) * 0.94); f.reb = 1; b.vy = 160; b.t -= 90; ev.push({ t: 'rebota', p: f.pid, x: b.x, y: b.y }); continue; } revienta(s, b, f.pid, 1, ev); return true; }
    if (!f.su) { revienta(s, b, f.pid, 1, ev); return true; } b.x = lim(b.x + (Math.sign(dx) || f.f) * 260, R, W * P - R);
  } return false;
}
function premios(s, ev) {
  for (const o of s.po) { o.t--; cuerpo(s, o, 2000); for (const f of s.a) if (f.e === 'pie' && o.t < 680 && Math.abs(f.x - o.x) < 3600 && o.y > f.y - 8000 && o.y < f.y + 3000) { o.t = 0; const M = { rapido: 'vel', largo: 'alc', triple: 'tri', bocata: 'esc' }[o.k]; if (M) { f[M] = Math.min(MEJORAS[o.k], f[M] + 1); f.pts += 50; } else f.pts += COMIDA[o.k]; suena(ev, 'coge', o, { p: f.pid, k: o.k }); break; } }
  s.po = s.po.filter(o => o.t > 0);
}
function trampas(s, ev) {
  if (s.vs && s.t % 400 === 200 && s.po.length < 3) suelta(s, (80 + azar(s, W - 160)) * P, 1000, true);
  if (!s.vs && !s.ira && s.t > FURIA && s.ro < 2) { s.ira = 1; ev.push({ t: 'furia' }); }
  if (s.es === 'club' && s.t % 330 === 0 && viento(s)) ev.push({ t: 'viento', k: viento(s) });
  if (s.es !== 'isla') return; if (s.zo) { if (--s.zo.t <= 0) { for (const x of s.zo.x) s.pr.push({ id: s.id++, k: 'roca', x, y: -3000, vx: 0, vy: 680, g: 0, t: 200 }); s.zo = null; } } else if (s.t % 430 === 300) { s.zo = { t: 85, x: [0, 1, 2].map(i => (90 + i * 330 + azar(s, 280)) * P) }; ev.push({ t: 'volcan' }); }
}
function coop(s, ev) {
  for (const e of s.en) if (e.j && e.e === 'preso' && e.t > 30) { const f = s.a.find(q => q.e === 'pie' && Math.abs(q.x - e.x) < 10500 && q.y > e.y - 15500 && q.y - 7000 < e.y + 3000); if (f) { e.hp--; e.es = 0; e.e = 'dano'; e.t = 0; e.inv = 150; e.vy = -300; f.pts += 1000; if (f.vy > 0) f.vy = -700; suena(ev, 'dano', e, { k: e.id, p: f.pid }); if (e.hp <= 0) { f.ba++; suena(ev, 'muere', { x: e.x, y: e.y - 6000 }, { m: e.k, n: 1, pts: 1000, j: 1 }); for (const q of s.en) if (q !== e) suena(ev, 'muere', { x: q.x, y: q.y - 4000 }, { m: q.k, n: 1, pts: 0 }); s.en = []; s.pr = []; } } }
  const limpio = !s.en.length && !s.bu.some(b => b.q.some(q => q.k));
  if (limpio) { for (const b of [...s.bu]) if (b.q.some(q => q.pid)) revienta(s, b, 0, 1, ev); for (const f of s.a) if (f.e === 'fuera') coloca(s, f); s.ft = 0; if (s.ro < 2) { s.fase = 'corte'; s.vi++; ev.push({ t: 'limpio' }); } else { s.fase = 'gana'; ev.push({ t: 'gana' }); } return; }
  const pie = s.a.some(f => f.e === 'pie'); if (pie || !s.a.length) return; if (s.vi > 0) { for (const b of s.bu) if (b.q.some(q => q.pid)) b.t = Math.min(b.t, 50); } else { s.fase = 'pierde'; s.ft = 0; ev.push({ t: 'pierde' }); } // todos encerrados: no hay a quién esperar
}
export const meta = s => (s.vs === 2 ? 18 : 5 + s.a.length * 2);
export const marcador = s => s.a.reduce((M, f) => { M[f.eq] = (M[f.eq] || 0) + f.gan; return M; }, {});
function finVs(s, ev) {
  const M = Object.entries(marcador(s)).sort((a, b) => b[1] - a[1] || a[0] - b[0]), n = meta(s), solo = new Set(s.a.map(f => f.eq)).size < 2, manda = M[0] && M[0][1] > (M[1]?.[1] ?? -1); if (s.t === LIMITE && !manda) ev.push({ t: 'muerte' });
  if (!(solo || manda && (M[0][1] >= n || s.t >= LIMITE))) return; const q = +M[0]?.[0], g = s.a.filter(f => f.eq === q).sort((a, b) => b.gan - a.gan || a.i - b.i)[0]; s.ge = g ? q : -1; s.gan = g?.pid ?? null; s.fase = 'gana'; s.ft = 0; ev.push({ t: 'gana', p: s.gan });
}

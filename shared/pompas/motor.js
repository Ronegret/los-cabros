// Pompazo: plataformas en una sola pantalla, de 1 a 5 cabros. Se soplan pompas de espuma, los malos quedan dentro y se revientan tocándolas.
// Motor determinista, solo con enteros: el servidor y el navegador dan el mismo resultado con los mismos botones. Un píxel mide 100. x, y: los pies.
import { BTN } from '../config.js';

export const W = 880, H = 640, LOSA = 40, P = 100, PRESA = 600, LIMITE = 150 * 60, FURIA = 32 * 60, COBRA = 9 * 60, JEFE = 5, PALABRA = 'CABROS';
export const RADIO = { n: 27, g: 46, birra: 30, rayo: 30, letra: 32 }, LLENA = { n: 44, g: 62 }, PISO = 600 * P;
const SOPLA = BTN.ATK | BTN.PATADA, SALTA = BTN.JUMP | BTN.U, GORDA = 40;
// Las mejoras duran hasta que te encierran. Cada malo reventado cae convertido en bebida: cuantos más de golpe, mejor bebida y más puntos
export const MEJORAS = { rapido: 3, largo: 3, triple: 1, bocata: 1 }, COMIDA = { lata: 500, chupito: 1000, jarra: 2000, petaca: 3000, vino: 5000, barril: 8000, platano: 1000, jamon: 4000 }, BEBIDA = ['lata', 'chupito', 'jarra', 'petaca', 'vino', 'barril'];
// borracho: camina y tira botellas. ladron: corre y salta detrás de ti. barra: embiste. diente: rebota sin parar. gorro: vuela en diagonal y rebota en todo
export const MALOS = { borracho: { v: 130 }, ladron: { v: 215 }, barra: { v: 160 }, diente: { v: 190 }, gorro: { v: 165 } };
// hp: veces que hay que reventarle la pompa. espuma: pompas para encerrarlo (más por cada cabro de más)
export const JEFES = { promesas: { v: 105, n: 3, arco: 380 }, gordzilla: { v: 95, n: 3, arco: 460 }, dolorosa: { v: 115, n: 5, arco: 420 }, batidora: { v: 125, n: 4, arco: 340 }, frigotron: { v: 95, n: 5, arco: 300 } }, CARNE = 3, ESPUMA = 6;
// Seis pantallas por etapa y la sexta es la del jefe. Plataformas: [fila, de, a] en losas de 22; las de la mitad izquierda se copian en espejo. g: huecos del suelo (se cae y se vuelve por arriba)
// m: los malos, por su inicial. c: las corrientes de aire arrastran las pompas, cada planta hacia un lado
const KIND = { B: 'borracho', L: 'ladron', F: 'barra', D: 'diente', G: 'gorro' }, Z = (m, p, g, c) => ({ m: JEFES[m] ? [m] : [...m].map(k => KIND[k]), p, g, c });
export const ETAPAS = {
  santiago: { name: 'La plaza de Santiago', donde: 'Sin trampas', toca: 'birra', pan: [
    Z('BBBB', [[12, 2, 9], [9, 6, 16], [6, 2, 7], [3, 6, 16]]), Z('BBLLB', [[12, 0, 5], [12, 8, 14], [9, 4, 9], [6, 0, 6], [6, 8, 14], [3, 4, 9]], [9, 13]), Z('LLLBB', [[12, 3, 19], [9, 5, 17], [6, 7, 15], [3, 9, 13]]),
    Z('BFFBL', [[12, 0, 8], [9, 5, 17], [6, 0, 8], [3, 5, 17]], [9, 13]), Z('DDLBFL', [[12, 1, 4], [12, 6, 10], [9, 3, 7], [9, 9, 13], [6, 1, 4], [6, 6, 10], [3, 3, 7], [3, 9, 13]], [2, 4]), Z('promesas', [[12, 1, 7], [9, 6, 16], [6, 1, 7]])] },
  club: { name: 'La playa al atardecer', donde: 'El viento se lleva las pompas', toca: 'birra', pan: [
    Z('DDBBD', [[12, 4, 10], [9, 0, 5], [9, 8, 14], [6, 4, 10], [3, 0, 5]], [2, 4]), Z('FFBLB', [[12, 0, 3], [12, 6, 16], [9, 2, 7], [6, 0, 3], [6, 6, 16], [3, 3, 8]]), Z('GGBBG', [[12, 0, 9], [9, 8, 14], [6, 0, 9], [3, 8, 14]], [9, 13]),
    Z('LLDDFF', [[12, 2, 6], [12, 9, 13], [9, 5, 10], [6, 2, 6], [6, 9, 13], [3, 5, 10]], [6, 9]), Z('GGFBLDB', [[12, 7, 15], [9, 2, 8], [6, 7, 15], [3, 0, 8]], [0, 2]), Z('gordzilla', [[12, 1, 6], [9, 5, 9], [6, 1, 6]])] },
  isla: { name: 'La isla del volcán', donde: 'Caen piedras del volcán', toca: 'birra', pan: [
    Z('GGGLL', [[12, 1, 5], [12, 8, 14], [9, 4, 9], [6, 1, 5], [6, 8, 14], [3, 4, 18]], [6, 8], 1), Z('FFFBBD', [[12, 5, 10], [9, 1, 6], [6, 5, 10], [3, 1, 6]], [9, 13]), Z('LLLLDD', [[12, 0, 4], [9, 3, 8], [6, 7, 15], [3, 2, 8]], null, 1),
    Z('BBBGGF', [[12, 3, 8], [9, 0, 4], [9, 7, 15], [6, 3, 8], [3, 0, 4], [3, 7, 15]], [4, 7]), Z('DDDGGLL', [[12, 2, 5], [12, 7, 10], [9, 4, 8], [9, 9, 13], [6, 2, 5], [6, 7, 10], [3, 4, 8]], [1, 4], 1), Z('dolorosa', [[12, 3, 8], [9, 0, 4], [9, 7, 15], [6, 4, 8]])] },
  neon: { name: 'El callejón de los neones', donde: 'Pompas de rayo', toca: 'rayo', pan: [
    Z('LLLLB', [[12, 0, 8], [9, 7, 15], [6, 0, 8], [3, 6, 16]]), Z('DDDFFG', [[12, 1, 5], [12, 7, 15], [9, 0, 2], [9, 4, 9], [6, 2, 6], [6, 8, 14], [3, 5, 10]], [4, 6], 1), Z('FFFBBLL', [[12, 5, 17], [9, 0, 6], [6, 5, 17], [3, 0, 6]], [8, 14]),
    Z('GGGGDDL', [[12, 0, 4], [12, 6, 9], [9, 3, 7], [9, 8, 14], [6, 0, 4], [6, 6, 9], [3, 3, 7], [3, 8, 14]], [5, 8], 1), Z('LLFFDDBB', [[12, 3, 7], [9, 6, 16], [6, 3, 7], [6, 9, 13], [3, 0, 4], [3, 6, 16]], [8, 14]), Z('batidora', [[12, 1, 7], [9, 6, 16], [6, 1, 7]])] },
  luna: { name: 'La base de la luna', donde: 'Se salta a cámara lenta', toca: 'rayo', pan: [
    Z('GGGDDD', [[12, 3, 7], [12, 9, 13], [9, 0, 5], [9, 6, 16], [6, 4, 9], [3, 1, 6]], [8, 10], 1), Z('BBBFFFL', [[12, 1, 5], [12, 7, 10], [9, 4, 8], [6, 7, 15], [6, 1, 5], [3, 4, 9]], [1, 3]), Z('LLLLGGD', [[12, 0, 3], [12, 8, 14], [9, 2, 9], [6, 0, 3], [6, 8, 14], [3, 2, 9]], [6, 8], 1),
    Z('FFFFDDGG', [[12, 4, 10], [9, 1, 5], [9, 9, 13], [6, 4, 10], [3, 1, 5], [3, 9, 13]], [2, 5]), Z('GGDDLLFFB', [[12, 6, 16], [9, 3, 7], [6, 0, 4], [6, 6, 16], [3, 3, 7], [3, 9, 13]], [0, 3], 1), Z('frigotron', [[12, 2, 7], [9, 6, 16], [6, 2, 7]])] },
};
export const ORDEN = Object.keys(ETAPAS), TOTAL = ORDEN.length * (JEFE + 1);
const nivel = s => ORDEN.indexOf(s.es); // qué etapa es, de 0 a 4
export const numero = s => nivel(s) * (JEFE + 1) + s.ro + 1;
// Lo deprisa que va todo: sube con cada pantalla y con lo bien que juguéis (ra), y baja un poco cuando os encierran
const brio = (s, v) => Math.floor(v * (100 + Math.min(4, nivel(s)) * 7 + s.ro * 3 + s.ra * 4) / 100);
// Las plataformas de una pantalla, ya en espejo: [y, x0, x1]. El suelo va en trozos entre huecos y no se puede bajar de él
const HECHAS = new Map();
export function tablas(s) {
  const k = `${s.es}${pantalla(s)}`; let T = HECHAS.get(k); if (T) return T; const E = ETAPAS[s.es].pan[pantalla(s)], M = W / LOSA, C = [], z = (y, a, b) => C.push([y * LOSA * P, a * LOSA * P, b * LOSA * P]);
  for (const [y, a, b] of E.p) { z(y, a, b); if (a + b !== M) z(y, M - b, M - a); }
  const G = E.g ? (E.g[0] + E.g[1] === M ? [E.g] : [E.g, [M - E.g[1], M - E.g[0]]]) : []; let x = 0; for (const [a, b] of G) { if (a > x) z(15, x, a); x = b; } if (x < M) z(15, x, M); HECHAS.set(k, T = C); return T;
}
export const pantalla = s => (s.vs ? [0, 2, 1][s.ro % 3] : s.ro);
export const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
function azar(s, n) { let r = s.r; r ^= r << 13; r ^= r >>> 17; r ^= r << 5; s.r = r >>> 0 || 1; return s.r % n; }
export const copia = s => structuredClone(s);
const grave = s => (s.es === 'luna' ? 23 : 42), brinco = s => (s.es === 'luna' ? 835 : 1120);
// Hacia dónde sopla el viento de la playa
export const viento = s => (s.es === 'club' ? [0, 1, 0, -1][Math.floor(s.t / 330) % 4] : 0);

// vs: 0 todos juntos, 1 individual, 2 por equipos (ge: el que gana)
export function crea(semilla, vs, es) { return { n: 0, r: semilla >>> 0 || 1, es: ETAPAS[es] ? es : 'santiago', vs: +vs || 0, ro: 0, fase: 'intro', ft: 0, t: 0, a: [], en: [], bu: [], po: [], pr: [], zo: null, id: 1, vi: 0, gan: null, ge: -1, ira: 0, ra: 0, re: 0, fa: [], ol: [], pal: 0, le: 0, tr: [0, 0], cu: [0, 0, 0], px: 0 }; }
export function entra(s, pid, c) {
  const i = [0, 1, 2, 3, 4].find(k => !s.a.some(p => p.i === k)); if (i === undefined) return null;
  const f = { pid, c, i, eq: s.vs === 2 ? [0, 0, 1, 1, 0][i] : i, x: 0, y: 0, vx: 0, vy: 0, f: 1, su: 1, co: 0, e: 'pie', t: 0, inv: 0, cd: 0, ca: 0, so: 9, vel: 0, alc: 0, tri: 0, esc: 0, pts: 0, gan: 0, ba: 0, ko: 0, sa: 0, pb: 0 };
  coloca(s, f); s.a.push(f); s.a.sort((a, b) => a.i - b.i); if (!s.vs) s.vi += s.a.length === 1 ? 3 : 1; if (s.fase !== 'intro') f.inv = 180; return f;
}
const SALE = [130, 750, 270, 610, 440], firme = (s, x) => tablas(s).some(([y, a, b]) => y === PISO && x > a + 2500 && x < b - 2500);
function coloca(s, f, lejos) { let x = SALE[s.vs === 2 ? [0, 2, 1, 3, 4][f.i] : f.i] * P; if (lejos) { const R = s.a.filter(q => q !== f && q.e === 'pie'); x = [...SALE].map(q => [Math.min(99999, ...R.map(r => Math.abs(r.x - q * P) + Math.abs(r.y - PISO))), q]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1] * P; } for (let k = 0; k < 20 && !firme(s, x); k++) x += x < W * P / 2 ? -LOSA * P : LOSA * P; x = lim(x, 3000, (W - 30) * P); Object.assign(f, { x, y: PISO, vx: 0, vy: 0, su: 1, co: 0, e: 'pie', t: 0, inv: 130, cd: 0, ca: 0, so: 9, f: x > W * P / 2 ? -1 : 1 }); }
function monta(s) {
  s.en = []; s.bu = []; s.po = []; s.pr = []; s.fa = []; s.ol = []; s.zo = null; s.t = 0; s.re = 0; s.ira = 0; for (const f of s.a) coloca(s, f); if (s.vs) { for (const f of s.a) f.esc = s.vs === 2 && s.a.filter(q => q.eq === f.eq).length * 2 < s.a.length ? 1 : 0; return; } // con cinco, el equipo de dos sale con bocata
  const E = ETAPAS[s.es].pan[s.ro], N = [...E.m, ...(s.ro === JEFE ? [] : Array(s.a.length - 1).fill(0).map((_, i) => E.m[(i * 2 + 1) % E.m.length]))], T = tablas(s).filter(q => q[0] < 480 * P);
  N.forEach((k, i) => { const [y, a, b] = T[(i * 2 + azar(s, 2)) % T.length]; malo(s, k, a + 3000 + azar(s, Math.max(1, b - a - 6000)), y); });
}
function malo(s, k, x, y, ira = 0) { const J = JEFES[k], e = { id: s.id++, k, x: J ? W * P / 2 : x, y: J ? 360 * P : y, vx: 0, vy: 0, f: x > W * P / 2 ? -1 : 1, su: 1, e: 'anda', t: azar(s, 40), cd: 90, ira }; if (k === 'gorro') e.va2 = -1; if (J) Object.assign(e, { j: 1, hp: CARNE + (nivel(s) > 1 ? 1 : 0), mx: CARNE + (nivel(s) > 1 ? 1 : 0), es: 0, nec: ESPUMA + 3 * (s.a.length - 1), sig: 0, inv: 60 }); e.va = e.f; s.en.push(e); return e; }

// Mueve un cuerpo con gravedad sobre tablas que solo paran al caer. Devuelve true si acaba de pisar
function cuerpo(s, q, ancho) {
  q.x = lim(q.x + q.vx, ancho, W * P - ancho); const y0 = q.y, caia = q.vy; q.vy = Math.min(900, q.vy + grave(s)); q.y += q.vy; q.su = 0;
  if (q.vy >= 0) for (const [y, a, b] of tablas(s)) if (y0 <= y && q.y >= y && q.x > a - 1000 && q.x < b + 1000) { q.y = y; q.vy = 0; q.su = 1; break; }
  if (q.y > (H + 70) * P) { q.y = -30 * P; q.vy = 200; } return q.su && caia > 120;
}
export const sobre = (s, q) => tablas(s).find(([y, a, b]) => y === q.y && q.x > a - 1000 && q.x < b + 1000);
const SUYA = { birra: 1, rayo: 1, letra: 1 }; // las que entran solas por abajo
const suena = (ev, t, q, o) => ev.push({ t, x: q.x, y: q.y, ...o });
const nueva = (s, o) => { const b = { id: s.id++, p: 0, x: 0, y: 0, vx: 0, vy: 0, t: 620, s: 0, n: 0, k: 'n', q: [], m: 0, mp: 0, ...o }; s.bu.push(b); return b; };
export const radio = b => (b.q.length ? LLENA[b.k] : RADIO[b.k]);

function sopla(s, f, gorda, ev) {
  cuenta(s, 2); const V = gorda ? [0] : f.tri ? [0, -230, 230] : [0]; for (const vy of V) nueva(s, { p: f.pid, x: lim(f.x + f.f * 2400, 2700, W * P - 2700), y: f.y - 4300, vx: f.f * (gorda ? 620 : 900), vy, s: 12 + f.alc * 5 + (gorda ? 8 : 0), k: gorda ? 'g' : 'n', t: gorda ? 780 : 620 });
  f.cd = gorda ? 34 : Math.max(11, 17 - f.vel); ev.push({ t: 'sopla', p: f.pid, x: f.x, y: f.y, g: gorda ? 1 : 0 });
  const M = s.bu.filter(b => b.p === f.pid && !b.q.length && !SUYA[b.k]); for (let i = 0; i < M.length - (f.tri ? 10 : 7); i++) M[i].m ||= 1;
}
function cae(s, f, ev, de) {
  if (f.e !== 'pie' || f.inv > 0) return false; if (f.esc) { f.esc = 0; f.inv = 90; suena(ev, 'escudo', f, { p: f.pid }); return false; }
  if (!s.vs) { s.ra = Math.max(0, s.ra - 2); s.ira = 0; s.re = 0; s.fa = []; for (const e of s.en) e.ira = 0; } f.ko++; Object.assign(f, { e: 'pompa', t: 0, vx: 0, vy: 0, su: 0, ca: 0, vel: 0, alc: 0, tri: 0 }); suena(ev, 'cae', f, { p: f.pid, de: de || 0 }); return true;
}
// La pompa b se cierra alrededor de lo que haya cogido
const mete = (b, q, t) => { b.q.push(q); b.s = 0; b.vx = Math.trunc(b.vx / 4); b.vy = 0; b.n = 0; b.t = t; };
function revienta(s, b, pid, n, ev) {
  const i = s.bu.indexOf(b); if (i < 0) return; s.bu.splice(i, 1); const f = s.a.find(q => q.pid === pid), R = radio(b); ev.push({ t: 'pop', x: b.x, y: b.y, k: b.k, n: b.q.length ? n : 0, p: pid || 0, r: R });
  for (const q of b.q) {
    if (q.pid) { const v = s.a.find(z => z.pid === q.pid); if (v) libera(s, v, b, f, ev); continue; }
    if (!f) { Object.assign(malo(s, q.k, b.x, b.y + 3000, 1), { su: 0, x: b.x, y: b.y + 3000 }); ev.push({ t: 'escapa', x: b.x, y: b.y }); continue; }
    mata(s, f, q.k, b.x, b.y, ev);
  }
  if (!pid) return; if (f && !b.q.length) f.pts += 10; cuenta(s, 1); if (b.k === 'letra') letra(s, b, f, ev); else if (SUYA[b.k]) traca(s, b, f, ev); const m = n + (b.q.length ? 1 : 0);
  if (!SUYA[b.k]) for (const o of s.bu) if (!o.m && o.k !== 'letra' && o.s <= 0 && Math.hypot(o.x - b.x, o.y - b.y) < (R + radio(o) + 16) * P && !o.q.some(q => q.pid)) { o.m = 5; o.mp = pid; o.mn = m; }
}
function libera(s, v, b, f, ev) {
  if (!s.vs || f && f.eq === v.eq) { Object.assign(v, { e: 'pie', t: 0, inv: 190, x: b.x, y: b.y + 3500, vy: -500 }); if (f) f.sa++; ev.push({ t: 'salva', p: v.pid, q: f?.pid || 0, x: b.x, y: b.y }); return; }
  if (!f) { Object.assign(v, { e: 'pie', t: 0, inv: 60, x: b.x, y: b.y + 3500, vy: -400 }); ev.push({ t: 'libre', p: v.pid, x: b.x, y: b.y }); return; }
  v.e = 'fuera'; v.t = 0; f.ba++; f.pts += 100; f.gan++; ev.push({ t: 'punto', p: f.pid, q: v.pid, x: b.x, y: b.y });
}
// Un malo menos: los que caen casi a la vez cuentan juntos (1000, 2000, 4000, 8000...) y dejan mejor bebida. Con dos o más de golpe vienen letras
function mata(s, f, k, x, y, ev) {
  if (s.n - s.tr[1] > 14) s.tr[0] = 0; s.tr[1] = s.n; const n = ++s.tr[0], pts = n < 2 ? 1000 : Math.min(32000, 1000 * 2 ** (n - 2)); f.ba++; f.pts += pts; ev.push({ t: 'muere', x, y, m: k, n, pts });
  suelta(s, x, y, BEBIDA[Math.min(5, n - 1)]); if (n === 2 || n > 3) s.le++; if (n === 3) suelta(s, x, y - 2000, 'bocata');
}
// Las mejoras no salen por suerte: saltar, reventar y soplar mucho trae cada una la suya
function cuenta(s, i) { if (s.vs || s.ro === JEFE) return; if (++s.cu[i] >= [30, 30, 45][i] * (1 + s.a.length >> 1 || 1)) { s.cu[i] = 0; suelta(s, (80 + azar(s, W - 160)) * P, 1000, ['triple', 'rapido', 'largo'][i]); } }
// Las seis letras de la palabra, entre todos: una vida más y la pantalla limpia
function letra(s, b, f, ev) {
  const ya = s.pal >> b.l & 1; s.pal |= 1 << b.l; f.pts += ya ? 500 : 1000; ev.push({ t: 'letra', x: b.x, y: b.y, l: b.l, ya }); if (s.pal !== (1 << PALABRA.length) - 1) return;
  s.pal = 0; s.vi++; ev.push({ t: 'palabra' }); for (const e of s.en) if (!e.j) { ev.push({ t: 'muere', x: e.x, y: e.y - 4000, m: e.k, n: 1, pts: 0 }); suelta(s, e.x, e.y - 4000, 'jarra'); } s.en = s.en.filter(e => e.j); for (const o of s.bu) if (o.q.some(q => q.k)) { for (const q of o.q) { ev.push({ t: 'muere', x: o.x, y: o.y, m: q.k, n: 1, pts: 0 }); suelta(s, o.x, o.y, 'jarra'); } o.q = []; o.m = 1; o.mp = 0; }
}
// Una pompa especial: la cerveza cae y corre por las tablas llevándose a los malos; el rayo cruza toda la fila
function traca(s, b, f, ev) {
  ev.push({ t: b.k, x: b.x, y: b.y }); if (b.k === 'birra') { for (let i = 0; i < 7; i++) s.ol.push({ id: s.id++, p: f.pid, x: b.x, y: b.y + 1500, vx: 0, vy: 0, f: f.f, d: i * 5, t: 250 }); return; }
  for (const e of [...s.en]) if (Math.abs(e.y - 4000 - b.y) < 6500) { if (e.j) { if (!e.inv && e.e !== 'preso') e.es += 6; continue; } s.en.splice(s.en.indexOf(e), 1); mata(s, f, e.k, e.x, e.y - 4000, ev); }
  if (s.vs) for (const v of s.a) if (v.eq !== f.eq && Math.abs(v.y - 4000 - b.y) < 6500) pesca(s, v, f.pid, ev);
}
const pesca = (s, v, pid, ev) => { if (cae(s, v, ev, pid)) mete(nueva(s, { p: pid, x: v.x, y: v.y - 4000 }), { pid: v.pid }, 300); };
function olas(s, ev) {
  for (const o of s.ol) {
    if (o.d > 0) { o.d--; continue; } o.t--; if (o.y > (H + 20) * P) { o.t = 0; continue; } const a = o.x; o.vx = o.su ? o.f * 620 : Math.trunc(o.vx * 9 / 10); cuerpo(s, o, 1500); if (o.su && a === o.x && o.vx) o.f = -o.f;
    const f = s.a.find(q => q.pid === o.p); if (!f) continue; for (const e of [...s.en]) if (Math.abs(e.x - o.x) < 3200 && o.y > e.y - 8000 && o.y < e.y + 2500) { if (e.j) { if (!e.inv && e.e !== 'preso') e.es++; o.t = 0; break; } s.en.splice(s.en.indexOf(e), 1); mata(s, f, e.k, e.x, e.y - 4000, ev); }
    if (s.vs) for (const v of s.a) if (v.eq !== f.eq && Math.abs(v.x - o.x) < 3000 && o.y > v.y - 7000 && o.y < v.y + 2000) pesca(s, v, o.p, ev);
  } s.ol = s.ol.filter(o => o.t > 0);
}
function suelta(s, x, y, k) { s.po.push({ id: s.id++, k, x: lim(x, 3000, (W - 30) * P), y, vx: 0, vy: -500, t: 700 }); }

// b: botones de cada cabro, en el orden de s.a
export function paso(s, Bt, ev = []) {
  s.n++; s.ft++; const fija = () => s.a.forEach((f, i) => { f.pb = Bt[i] || 0; f.so = 9; f.ca = 0; });
  if (s.fase === 'intro') { if (s.ft === 1) { monta(s); ev.push({ t: 'ronda', k: s.ro }); } fija(); if (s.ft > 80) { s.fase = 'juega'; s.ft = 0; ev.push({ t: 'ya' }); } return ev; }
  if (s.fase !== 'juega') {
    if (s.fase === 'corte' || s.fase === 'gana' && !s.vs) s.a.forEach((f, i) => cabro(s, f, (Bt[i] || 0) & ~SOPLA, ev)); else { fija(); for (const f of s.a) if (f.e === 'pie') { f.vx = 0; cuerpo(s, f, 2000); } } premios(s, ev); // entre pantallas hay unos segundos para recoger
    if (s.fase === 'corte' && s.ft > (s.po.length ? 330 : 110)) { s.fase = 'intro'; s.ft = 0; if (s.ro < JEFE) s.ro++; else { s.ro = 0; s.es = ORDEN[nivel(s) + 1]; } } else if ((s.fase === 'gana' || s.fase === 'pierde') && s.ft > (s.fase === 'gana' && !s.vs ? 380 : 190)) { s.fase = 'fin'; s.ft = 0; } return ev;
  }
  s.t++; s.a.forEach((f, i) => cabro(s, f, Bt[i] || 0, ev));
  for (const e of [...s.en]) (e.j ? jefe : bicho)(s, e, ev); tiros(s, ev); olas(s, ev); cobra(s, ev); pompas(s, ev); premios(s, ev); trampas(s, ev);
  if (s.vs) finVs(s, ev); else coop(s, ev); return ev;
}
function cabro(s, f, b, ev) {
  const nuevo = b & ~f.pb; f.pb = b; f.t++; if (f.inv > 0) f.inv--; if (f.cd > 0) f.cd--;
  if (f.e === 'pompa') { if (s.vs && nuevo & (SOPLA | SALTA)) { const o = s.bu.find(q => q.q.some(z => z.pid === f.pid)); if (o) o.t -= 11; } return; }
  if (f.e === 'fuera') { if (s.vs && f.t > 70) { coloca(s, f, true); suena(ev, 'vuelve', f, { p: f.pid }); } return; }
  const d = b & BTN.R ? 1 : b & BTN.L ? -1 : 0, v = 300 + f.vel * 42; if (d) f.f = d; f.vx += lim(d * v - f.vx, f.su ? -70 : -38, f.su ? 70 : 38); f.co = f.su ? 7 : Math.max(0, f.co - 1);
  if (nuevo & SALTA && f.co) { const T = sobre(s, f); if (b & BTN.D && T && T[0] < PISO) { f.y += 300; f.vy = 250; f.co = 0; } else { f.vy = -brinco(s); f.co = 0; f.su = 0; cuenta(s, 0); ev.push({ t: 'salta', p: f.pid, x: f.x, y: f.y }); } } else if (!(b & SALTA) && f.vy < -380 && !f.reb) f.vy += 55;
  if (f.vy >= 0) f.reb = 0; if (cuerpo(s, f, 2000)) ev.push({ t: 'pisa', p: f.pid, x: f.x, y: f.y });
  if (b & SOPLA) { if (f.so > 2 && !f.cd) sopla(s, f, 0, ev); f.so = 0; f.ca = Math.min(GORDA + 1, f.ca + 1); if (f.ca === GORDA) ev.push({ t: 'llena', p: f.pid, x: f.x, y: f.y }); } else if (++f.so === 3) { if (f.ca >= GORDA) sopla(s, f, 1, ev); f.ca = 0; } else if (f.so > 9) f.so = 9;
}
const cerca = (s, e) => s.a.filter(f => f.e === 'pie').sort((a, b) => Math.abs(a.x - e.x) + Math.abs(a.y - e.y) - Math.abs(b.x - e.x) - Math.abs(b.y - e.y) || a.i - b.i)[0];
const toca = (s, e, dx, dy, ev) => { for (const f of s.a) if (f.e === 'pie' && Math.abs(f.x - e.x) < dx && f.y > e.y - dy && f.y - 7000 < e.y && cae(s, f, ev)) encierra(s, f); };
const encierra = (s, f) => mete(nueva(s, { x: f.x, y: f.y - 4000 }), { pid: f.pid }, s.vs ? 300 : PRESA);
function bicho(s, e, ev) {
  const M = MALOS[e.k], f = cerca(s, e), v = Math.floor(brio(s, M.v) * (e.ira || s.ira ? 15 : 10) / 10); e.t++; if (e.cd > 0) e.cd--;
  if (e.k === 'gorro') return vuela(s, e, v, ev); if (e.k === 'diente') return bota(s, e, f, v, ev);
  if (e.e === 'avisa') { e.vx = 0; if (e.t > 32) { e.t = 0; if (e.k === 'barra') e.e = 'corre'; else { e.e = 'tira'; s.pr.push({ id: s.id++, k: 'botella', x: e.x + e.f * 2400, y: e.y - 5200, vx: e.f * brio(s, 400), vy: -420, g: 1, t: 240 }); ev.push({ t: 'tira', x: e.x, y: e.y }); } } }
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
// Rebota en diagonal contra paredes, techo, suelo y tablas
function vuela(s, e, v, ev) {
  const a = e.y; e.x += e.va * v; e.y += e.va2 * v; if (e.x < 2400 || e.x > (W - 24) * P) { e.x = lim(e.x, 2400, (W - 24) * P); e.va = -e.va; } if (e.y < 7000) { e.y = 7000; e.va2 = 1; } else if (e.y > PISO - 800) { e.y = PISO - 800; e.va2 = -1; }
  if (e.cd <= 0) for (const [y, x0, x1] of tablas(s)) if (e.x > x0 && e.x < x1 && (e.va2 > 0 ? a <= y - 800 && e.y > y - 800 : a - 5200 >= y && e.y - 5200 < y)) { e.y = a; e.va2 = -e.va2; if (azar(s, 4) === 0) e.cd = 70; break; } // a veces atraviesa la siguiente: así no se queda en una sola planta
  e.f = e.va; toca(s, e, 3200, 5000, ev);
}
// Siempre en el aire: bote corto, bote largo o dejarse caer
function bota(s, e, f, v, ev) {
  if (e.su) { const dy = f ? f.y - e.y : 0; if (f && azar(s, 100) < 55) e.va = f.x > e.x ? 1 : -1; if (dy > 6000 && e.y < PISO && azar(s, 2)) e.y += 300; else { e.vy = -(dy < -6000 || !azar(s, 3) ? brinco(s) : Math.floor(brinco(s) * 7 / 10)); } e.su = 0; }
  if (e.x <= 2400) e.va = 1; else if (e.x >= (W - 24) * P) e.va = -1; e.vx = e.va * v; e.f = e.va; cuerpo(s, e, 2200); toca(s, e, 3000, 4600, ev);
}
// La Dolorosa viene a cobrar: no se la puede encerrar, atraviesa todo, va a tirones en horizontal o en vertical y cada vez más deprisa
function cobra(s, ev) {
  for (const q of s.fa) { const f = s.a.find(z => z.pid === q.p && z.e === 'pie') || cerca(s, q); q.t++; if (!f) continue; const c = q.t % 50, dx = f.x - q.x, dy = f.y - q.y; if (c === 1) { q.h = Math.abs(dx) > Math.abs(dy) ? 1 : 0; } if (c > 14) { const v = Math.min(620, 230 + Math.floor(q.t / 5)); if (q.h) { q.x += lim(dx, -v, v); if (dx) q.f = Math.sign(dx); } else q.y += lim(dy, -v, v); } if (q.t > 50 && !s.a.some(z => z.e !== 'pie')) toca(s, q, 3200, 6500, ev); if (!s.fa.length) return; }
}
function jefe(s, e, ev) {
  const J = { ...JEFES[e.k], v: brio(s, JEFES[e.k].v) }, f = cerca(s, e); e.t++; if (e.inv > 0) e.inv--; if (e.e !== 'preso' && e.es >= e.nec) { Object.assign(e, { e: 'preso', t: 0, vx: 0, vy: 0, su: 0 }); suena(ev, 'preso', e); }
  if (e.e === 'preso') { e.y += lim(38000 - e.y, -150, 150); e.x += lim(W * P / 2 - e.x, -60, 60); if (e.t > 420) { e.e = 'anda'; e.t = 0; e.es = Math.floor(e.nec / 2); e.inv = 40; suena(ev, 'rompe', e); } return; }
  if (e.e === 'dano') { cuerpo(s, e, 5000); if (e.t > 70) { e.e = 'anda'; e.t = 60; } return; }
  if (e.e === 'avisa') { e.vx = 0; if (e.t > 46) { e.t = 0;
    if (e.sig === 0) { e.e = 'salta'; e.su = 0; e.vy = -brinco(s) - (s.es === 'luna' ? 200 : 260); e.vx = f ? lim(Math.trunc((f.x - e.x) / (s.es === 'luna' ? 85 : 62)), -650, 650) : 0; if (f && f.y > e.y + 6000 && e.y < PISO) { e.vy = -500; e.y += 300; } }
    else if (e.sig === 1) { e.e = 'tira'; for (let i = 0; i < J.n; i++) s.pr.push({ id: s.id++, k: e.k, x: e.x + e.f * 4000, y: e.y - 9000, vx: e.f * (150 + i * Math.floor(J.arco / J.n)), vy: -680 + i * 60, g: 1, t: 300 }); suena(ev, 'tira', e); }
    else { e.e = 'llama'; for (let i = s.en.length; i < 2 + Math.floor(s.a.length / 2); i++) malo(s, ['borracho', 'barra', 'ladron', 'diente', 'gorro'][azar(s, 3 + Math.min(2, nivel(s)))], (i % 2 ? 80 + azar(s, 200) : W - 80 - azar(s, 200)) * P, -3000).su = 0; suena(ev, 'llama', e); } } }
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
  const vi = viento(s) * 190, aire = !s.vs && ETAPAS[s.es].pan[s.ro].c, sube = o => nueva(s, { x: (100 + azar(s, W - 200)) * P, y: (H + 30) * P, t: 1500, ...o }); if (s.t % (s.vs || s.ro === JEFE ? 480 : 840) === 300 && s.bu.filter(b => b.k === 'birra' || b.k === 'rayo').length < 2) sube({ k: azar(s, 4) ? ETAPAS[s.es].toca : 'rayo' });
  if (!s.vs && s.ro < JEFE) { if (s.t === 600 && azar(s, 100) < 40) s.le++; if (s.le > 0 && s.t % 150 === 60 && !s.bu.some(b => b.k === 'letra')) { s.le--; let l = azar(s, PALABRA.length); if (s.pal >> l & 1) l = azar(s, PALABRA.length); sube({ k: 'letra', l }); } }
  for (const b of [...s.bu]) {
    if (!s.bu.includes(b)) continue; const R = radio(b) * P; b.n++; b.t--;
    if (b.m) { if (--b.m <= 0) { revienta(s, b, b.mp, b.mn || 1, ev); } continue; }
    if (b.s > 0) { b.s--; b.x += b.vx; b.y += b.vy; if (b.x < R || b.x > W * P - R) b.s = 0; if (!b.s) b.vx = Math.trunc(b.vx / 6); }
    else { // flota: sube, el viento la lleva y arriba se juntan en el centro
      const alto = b.y < R + 4200, cx = alto && !vi ? Math.sign(W * P / 2 - b.x) * 55 : vi || (aire ? (Math.floor(b.y / 12000) % 2 ? 90 : -90) : 0); b.vx += lim(cx - b.vx, -14, 14); b.vy += lim((alto ? Math.sign(R + 3000 - b.y) * 20 : b.q.length ? -85 : -125) - b.vy, -12, 12); b.x += b.vx; b.y += b.vy;
      for (const o of s.bu) if (o.id < b.id && o.s <= 0) { const dx = b.x - o.x, dy = b.y - o.y, D = (radio(b) + radio(o) - 5) * P; if (Math.abs(dx) < D && Math.abs(dy) < D && dx * dx + dy * dy < D * D) { const u = dx || dy ? Math.sign(dx || 1) * 45 : 45, w = Math.sign(dy) * 25; b.x += u; b.y += w; o.x -= u; o.y -= w; } }
    }
    b.x = lim(b.x, R, W * P - R); const pre = b.q.find(q => q.pid), v = pre && s.a.find(f => f.pid === pre.pid); if (v) { v.x = b.x; v.y = b.y + 3500; }
    if (b.p && !SUYA[b.k] && (b.s > 0 || b.n < 26) && b.q.length < (b.k === 'g' ? 3 : 1) && atrapa(s, b, ev)) continue;
    if (b.n > 10 || b.s <= 0) if (pisan(s, b, ev)) continue;
    if (b.t <= 0) { if (pre && !s.vs) { if (v && s.vi > 0) { s.vi--; s.bu.splice(s.bu.indexOf(b), 1); coloca(s, v); v.inv = 180; suena(ev, 'vuelve', v, { p: v.pid, v: 1 }); } else b.t = 60; } else revienta(s, b, 0, 1, ev); }
  }
}
function atrapa(s, b, ev) {
  const R = radio(b) * P, dentro = (q, an, al) => Math.abs(q.x - b.x) < R + an && b.y > q.y - al - R && b.y < q.y + R * 0.6;
  for (const e of s.en) { if (!dentro(e, e.j ? 4200 : 1700, e.j ? 14000 : 7000)) continue; if (e.j) { if (e.e === 'preso') return false; if (!e.inv) { e.es += b.k === 'g' ? 4 : 1; const f = s.a.find(q => q.pid === b.p); if (f) f.pts += 10; suena(ev, 'moja', b, { k: e.id }); } s.bu.splice(s.bu.indexOf(b), 1); return true; }
    s.en.splice(s.en.indexOf(e), 1); mete(b, { k: e.k, id: e.id }, 500 - nivel(s) * 45 - s.ro * 8); ev.push({ t: 'atrapa', x: b.x, y: b.y, p: b.p }); return false; }
  const f = s.vs && s.a.find(q => q.pid === b.p); if (f) for (const v of s.a) if (v.eq !== f.eq && v.e === 'pie' && dentro(v, 1500, 7000)) { if (cae(s, v, ev, b.p)) { mete(b, { pid: v.pid }, 300); return false; } s.bu.splice(s.bu.indexOf(b), 1); ev.push({ t: 'pop', x: b.x, y: b.y, k: 'n', n: 0, p: 0, r: RADIO.n }); return true; }
  return false;
}
// Los cabros tocan la pompa: si lleva algo dentro, revienta; si está vacía, se rebota encima saltando o se empuja andando
function pisan(s, b, ev) {
  const R = radio(b) * P; for (const f of s.a) {
    if (f.e !== 'pie') continue; const dx = b.x - f.x, cy = lim(b.y, f.y - 6000, f.y - 1500), D = R + 1500; if (Math.abs(dx) > D || dx * dx + (b.y - cy) ** 2 > D * D) continue;
    if (b.q.length) { if (b.n < 9) continue; revienta(s, b, f.pid, 1, ev); return true; } if (b.s > 0) continue;
    if (SUYA[b.k]) { revienta(s, b, f.pid, 1, ev); return true; }
    if (f.vy > 0 && f.y < b.y + 1400) { if (f.pb & SALTA) { f.vy = -Math.floor(brinco(s) * 0.94); f.reb = 1; b.vy = 160; b.t -= 90; ev.push({ t: 'rebota', p: f.pid, x: b.x, y: b.y }); continue; } revienta(s, b, f.pid, 1, ev); return true; }
    if (!f.su) { revienta(s, b, f.pid, 1, ev); return true; } b.x = lim(b.x + (Math.sign(dx) || f.f) * 260, R, W * P - R);
  } return false;
}
function premios(s, ev) {
  for (const o of s.po) { o.t--; cuerpo(s, o, 2000); for (const f of s.a) if (f.e === 'pie' && o.t < 680 && Math.abs(f.x - o.x) < 3600 && o.y > f.y - 8000 && o.y < f.y + 3000) { o.t = 0; const M = { rapido: 'vel', largo: 'alc', triple: 'tri', bocata: 'esc' }[o.k]; if (M) { f[M] = Math.min(MEJORAS[o.k], f[M] + 1); f.pts += 50; } else f.pts += COMIDA[o.k]; suena(ev, 'coge', o, { p: f.pid, k: o.k }); break; } }
  s.po = s.po.filter(o => o.t > 0);
}
function trampas(s, ev) {
  if (s.vs && s.t % 400 === 200 && s.po.length < 3) suelta(s, (80 + azar(s, W - 160)) * P, 1000, Object.keys(MEJORAS)[azar(s, 4)]);
  if (!s.vs && s.ro < JEFE) {
    s.re++; if (s.t === 420) suelta(s, (80 + azar(s, W - 160)) * P, 1000, azar(s, 3) ? 'platano' : 'jamon'); if (s.re === FURIA) { s.ira = 1; ev.push({ t: 'furia' }); } // lo que tardáis: primero se enfadan y luego llega la cuenta
    if (s.re === FURIA + COBRA) { const V = s.a.filter(f => f.e === 'pie').slice(0, 2); V.forEach((f, i) => s.fa.push({ id: s.id++, p: f.pid, x: W * P / 2 + (i ? 15000 : -15000), y: 12000, t: 0, h: 0, f: 1 })); if (V.length) ev.push({ t: 'cobra', x: W * P / 2, y: 12000 }); else s.re--; }
    if (s.en.length === 1 && s.t > 300 && !s.en[0].ira && !s.bu.some(b => b.q.some(q => q.k))) s.en[0].ira = 1; // el último siempre se enfada
  }
  if (s.es === 'club' && s.t % 330 === 0 && viento(s)) ev.push({ t: 'viento', k: viento(s) });
  if (s.es !== 'isla') return; if (s.zo) { if (--s.zo.t <= 0) { for (const x of s.zo.x) s.pr.push({ id: s.id++, k: 'roca', x, y: -3000, vx: 0, vy: 680, g: 0, t: 200 }); s.zo = null; } } else if (s.t % 430 === 300) { s.zo = { t: 85, x: [0, 1, 2].map(i => (60 + i * 260 + azar(s, 230)) * P) }; ev.push({ t: 'volcan' }); }
}
function coop(s, ev) {
  for (const e of s.en) if (e.j && e.e === 'preso' && e.t > 30) { const f = s.a.find(q => q.e === 'pie' && Math.abs(q.x - e.x) < 10500 && q.y > e.y - 15500 && q.y - 7000 < e.y + 3000); if (f) { e.hp--; e.es = 0; e.e = 'dano'; e.t = 0; e.inv = 150; e.vy = -300; f.pts += 5000; if (f.vy > 0) f.vy = -700; suena(ev, 'dano', e, { k: e.id, p: f.pid }); if (e.hp <= 0) { f.ba++; suena(ev, 'muere', { x: e.x, y: e.y - 6000 }, { m: e.k, n: 1, pts: 5000, j: 1 }); for (const q of s.en) if (q !== e) suena(ev, 'muere', { x: q.x, y: q.y - 4000 }, { m: q.k, n: 1, pts: 0 }); s.en = []; s.pr = []; for (let i = 0; i < 14; i++) suelta(s, (60 + i * 58) * P, 2000 + (i * 37 % 9) * 1400, BEBIDA[2 + i % 4]); } } }
  const suma = s.a.reduce((n, f) => n + f.pts, 0); if (suma >= [50, 150, 300, 500, 800, 1200][s.px] * 1000) { s.px++; s.vi++; ev.push({ t: 'vida' }); }
  const limpio = !s.en.length && !s.bu.some(b => b.q.some(q => q.k));
  if (limpio) { for (const b of [...s.bu]) if (b.q.some(q => q.pid)) revienta(s, b, 0, 1, ev); for (const f of s.a) if (f.e === 'fuera') coloca(s, f); s.ft = 0; s.fa = []; s.pr = []; s.ol = []; s.zo = null; s.ra = Math.min(6, s.ra + 1); const pronto = s.ro < JEFE && s.t < 1500; for (const b of s.bu) if (b.k !== 'letra') { ev.push({ t: 'pop', x: b.x, y: b.y, k: b.k, n: 0, p: 0, r: radio(b) }); if (pronto && b.y > 0) suelta(s, b.x, b.y, 'lata'); } s.bu = []; // si acabáis pronto, las pompas que quedan son latas
    if (s.ro < JEFE || nivel(s) < ORDEN.length - 1) { s.fase = 'corte'; ev.push({ t: 'limpio', k: s.ro === JEFE ? 2 : pronto ? 1 : 0 }); } else { s.fase = 'gana'; ev.push({ t: 'gana' }); } return; }
  const pie = s.a.some(f => f.e === 'pie'); if (pie || !s.a.length) return; if (s.vi > 0) { for (const b of s.bu) if (b.q.some(q => q.pid)) b.t = Math.min(b.t, 50); } else { s.fase = 'pierde'; s.ft = 0; ev.push({ t: 'pierde' }); } // todos encerrados: no hay a quién esperar
}
export const meta = s => (s.vs === 2 ? 18 : 5 + s.a.length * 2);
export const marcador = s => s.a.reduce((M, f) => { M[f.eq] = (M[f.eq] || 0) + f.gan; return M; }, {});
function finVs(s, ev) {
  const M = Object.entries(marcador(s)).sort((a, b) => b[1] - a[1] || a[0] - b[0]), n = meta(s), solo = new Set(s.a.map(f => f.eq)).size < 2, manda = M[0] && M[0][1] > (M[1]?.[1] ?? -1); if (s.t === LIMITE && !manda) ev.push({ t: 'muerte' });
  if (!(solo || manda && (M[0][1] >= n || s.t >= LIMITE))) return; const q = +M[0]?.[0], g = s.a.filter(f => f.eq === q).sort((a, b) => b.gan - a.gan || a.i - b.i)[0]; s.ge = g ? q : -1; s.gan = g?.pid ?? null; s.fase = 'gana'; s.ft = 0; ev.push({ t: 'gana', p: s.gan });
}

// Barrilazo: laberinto de casillas visto desde arriba, de 1 a 5 cabros. Cooperativo por rondas contra los malos, o todos contra todos.
// Motor determinista, solo con enteros: el servidor y el navegador dan el mismo resultado con los mismos botones. Una casilla mide 1000.
import { BTN } from '../config.js';

export const ANCHO = 15, ALTO = 9, MIL = 1000, MECHA = 150, FUEGO = 32, CAIDO = 720, RESCATA = 66;
const LIBRE = 0, PILAR = 1, CAJA = 2, SUELTA = BTN.ATK | BTN.PATADA | BTN.JUMP | BTN.SPEC, DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const SALIDAS = [[0, 0], [14, 8], [14, 0], [0, 8], [7, 0]], LADO = [0, 3, 1, 2, 4]; // por equipos, cada uno sale por su lado
// Lo que sale de las cajas. tope: cuántas veces sirve
export const MEJORAS = { barril: 5, chorro: 5, rapido: 4, patada: 1, bocata: 1 };
const SACO = ['barril', 'barril', 'barril', 'chorro', 'chorro', 'chorro', 'rapido', 'rapido', 'patada', 'bocata'];
// v: lo que anda por tic. hp: golpes que aguanta
export const MALOS = { borracho: { v: 20, hp: 1 }, ladron: { v: 36, hp: 1 }, barra: { v: 28, hp: 1 }, bombo: { v: 22, hp: 5, jefe: 1, at: 'cruz', n: 2, ve: 3 }, revisor: { v: 24, hp: 5, jefe: 1, at: 'fila', n: 7, ve: 6 }, gordzilla: { v: 20, hp: 6, jefe: 1, at: 'cerca', n: 2, ve: 3 }, batidora: { v: 26, hp: 5, jefe: 1, at: 'ondas', n: 3, ve: 4 }, frigotron: { v: 20, hp: 6, jefe: 1, at: 'cruz', n: 5, ve: 5 } };
// Las etapas. sin: filas sin cajas. El aspecto de cada malo lo pone la pantalla (client/src/barriles/escena.js)
const tres = (a, b, c) => [{ n: 'Ronda 1', m: a, mas: 'borracho' }, { n: 'Ronda 2', m: b, mas: 'barra' }, { n: 'Última ronda', m: c, mas: 'ladron' }], B = 'borracho', L = 'ladron', F = 'barra';
export const ETAPAS = {
  bodega: { name: 'La bodega', donde: 'Sin trampas', sin: [], r: tres([B, B, B], [B, B, L, F], ['bombo', F, L]) },
  metro: { name: 'El andén', donde: 'El tren arrasa la vía', sin: [4], r: tres([B, B, L], [B, F, L, L], ['revisor', F, L]) },
  puerto: { name: 'El muelle', donde: 'Las cintas arrastran', sin: [2, 6], r: tres([B, B, F], [B, F, F, L], ['gordzilla', F, B]) },
  disco: { name: 'La pista', donde: 'El suelo suelta chispazos', sin: [], r: tres([B, L, L], [B, F, L, L], ['batidora', L, L]) },
  nieve: { name: 'La pista de hielo', donde: 'Todo resbala', sin: [], r: tres([B, L, F], [L, L, F, F], ['frigotron', F, L]) },
};
export const ORDEN = Object.keys(ETAPAS), TREN = { cada: 720, avisa: 130, pasa: 60, largo: 6, fila: 4 }, PISTA = { cada: 400, avisa: 110 }, CINTA = { 2: 1, 6: -1 };
// El tren: cuánto falta (avisa) o qué casillas ocupa ahora [desde, hasta]. va: hacia dónde
export function tren(s) { if (s.es !== 'metro' || s.fase !== 'juega') return null; const k = s.t % TREN.cada, fin = TREN.cada - TREN.pasa, va = Math.floor(s.t / TREN.cada) % 2 ? -1 : 1; if (k < fin - TREN.avisa) return null; if (k < fin) return { falta: fin - k, va }; const p = (k - fin) * (ANCHO + TREN.largo) / TREN.pasa, a = Math.floor(p) - TREN.largo, b = Math.floor(p); return { falta: 0, va, p, de: va > 0 ? a : ANCHO - 1 - b, a: va > 0 ? b : ANCHO - 1 - a }; }
// Casillas que moja el ataque de un jefe: [casilla, dirección, punta]
export function zona(s, e) {
  const M = MALOS[e.k], x = Math.floor(e.x / 1000), y = Math.floor(e.y / 1000), Z = [[y * ANCHO + x, -1, 0]];
  if (M.at === 'cruz' || M.at === 'fila') { [[1, 0], [-1, 0], [0, 1], [0, -1]].slice(0, M.at === 'fila' ? 2 : 4).forEach(([dx, dy], d) => { for (let k = 1; k <= M.n; k++) { const a = x + dx * k, c = y + dy * k; if (a < 0 || c < 0 || a >= ANCHO || c >= ALTO || s.g[c * ANCHO + a]) break; Z.push([c * ANCHO + a, d, k === M.n ? 1 : 0]); } }); return Z; }
  for (let c = 0; c < ALTO; c++) for (let a = 0; a < ANCHO; a++) { const q = Math.abs(a - x) + Math.abs(c - y); if (q && !s.g[c * ANCHO + a] && (M.at === 'cerca' ? q <= M.n : q === 1 || q === M.n)) Z.push([c * ANCHO + a, -1, 0]); } return Z;
}
export const rondas = s => ETAPAS[s.es].r;
export const GANAR = 2, LIMITE = 90 * 60; // todos contra todos: rondas que hay que ganar, y cuándo empiezan a caer barriles del techo

const cel = v => Math.floor(v / MIL), cen = c => c * MIL + 500, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const en = (x, y) => y * ANCHO + x;
const dentro = (x, y) => x >= 0 && y >= 0 && x < ANCHO && y < ALTO;
function azar(s, n) { let r = s.r; r ^= r << 13; r ^= r >>> 17; r ^= r << 5; s.r = r >>> 0 || 1; return s.r % n; }
export const copia = s => structuredClone(s);

// vs: 0 todos juntos, 1 todos contra todos, 2 por equipos (ge: el que gana)
export function crea(semilla, vs, es) { return { n: 0, r: semilla >>> 0 || 1, es: ETAPAS[es] ? es : 'bodega', zo: null, ge: -1, vs: +vs || 0, ro: 0, fase: 'intro', ft: 0, t: 0, g: [], po: [], ba: [], fu: [], a: [], en: [], id: 1, vi: 0, gan: null }; }
export function entra(s, pid, c) {
  const i = [0, 1, 2, 3, 4].find(k => !s.a.some(p => p.i === k)); if (i === undefined) return null;
  const f = { pid, c, i, eq: s.vs === 2 ? [0, 0, 1, 1, 0][i] : i, de: 0, x: 0, y: 0, d: 2, f: 1, anda: 0, e: 'pie', t: 0, inv: 0, res: 0, max: 1, alc: 2, vel: 0, pat: 0, esc: 0, gan: 0, pb: 0, ba: 0, ko: 0, sa: 0, cj: 0 };
  coloca(s, f); s.a.push(f); s.a.sort((a, b) => a.i - b.i); if (!s.vs) s.vi += s.a.length === 1 ? 3 : 1; if (s.fase !== 'intro') { if (s.vs) f.e = 'fuera'; else f.inv = 180; } return f;
}
function coloca(s, f) { const [x, y] = SALIDAS[s.vs === 2 ? LADO[f.i] : f.i]; Object.assign(f, { x: cen(x), y: cen(y), e: 'pie', t: 0, res: 0, inv: 120, anda: 0, de: 0, f: x > 7 ? -1 : 1 }); }
// Una ronda nueva: cajas al azar, con las salidas despejadas, y los malos lejos de ellas
function monta(s) {
  s.g = Array(ANCHO * ALTO).fill(LIBRE); s.po = []; s.ba = []; s.fu = []; s.en = []; s.t = 0; s.zo = null; const sin = ETAPAS[s.es].sin;
  const limpia = (x, y) => SALIDAS.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 2);
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) { if (x % 2 && y % 2) s.g[en(x, y)] = PILAR; else if (!sin.includes(y) && !limpia(x, y) && azar(s, 100) < (s.vs ? 68 : 52)) s.g[en(x, y)] = CAJA; }
  for (const f of s.a) { coloca(s, f); if (s.vs) Object.assign(f, { max: 1, alc: 2, vel: 0, pat: 0, esc: s.vs === 2 && s.a.filter(q => q.eq === f.eq).length * 2 < s.a.length ? 1 : 0 }); } // con cinco, el equipo de dos sale con un bocata
  if (s.vs) return;
  const R = rondas(s)[s.ro], L = [...R.m, ...Array(Math.max(0, s.a.length - 1)).fill(R.mas)], lejos = [], dist = (x, y) => Math.min(...s.a.map(f => Math.abs(cel(f.x) - x) + Math.abs(cel(f.y) - y)));
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) if (s.g[en(x, y)] !== PILAR) lejos.push([x, y, dist(x, y)]);
  lejos.sort((a, b) => b[2] - a[2] || a[1] - b[1] || a[0] - b[0]); const sitios = lejos.slice(0, Math.max(L.length + 6, lejos.filter(q => q[2] > 6).length)); // las más apartadas de todos
  for (const k of L) {
    const [x, y] = sitios.splice(azar(s, sitios.length), 1)[0]; s.g[en(x, y)] = LIBRE; for (const [a, b] of DIR) if (dentro(x + a, y + b) && s.g[en(x + a, y + b)] === CAJA) s.g[en(x + a, y + b)] = LIBRE;
    const hp = MALOS[k].hp + (MALOS[k].jefe ? s.a.length - 1 : 0); s.en.push({ id: s.id++, k, x: cen(x), y: cen(y), d: azar(s, 4), f: -1, hp, mx: hp, inv: 0, t: 0, e: 'anda', va: 0 });
  }
}
const barrilEn = (s, x, y) => s.ba.find(b => cel(b.x) === x && cel(b.y) === y);
export const libre = (s, x, y) => dentro(x, y) && s.g[en(x, y)] === LIBRE && !barrilEn(s, x, y);
const hayFuego = (s, x, y) => s.fu.some(q => q.c === en(x, y));

// Avanza v en la dirección d, sin salirse de los pasillos. En las esquinas ayuda a entrar por el hueco
function anda(s, f, d, v) {
  const [dx, dy] = DIR[d], cx = cel(f.x), cy = cel(f.y), P = dx ? 'x' : 'y', L = dx ? 'y' : 'x', q = dx || dy, m = (f[P] - cen(dx ? cx : cy)) * q, lat = f[L] - cen(dx ? cy : cx);
  if (libre(s, cx + dx, cy + dy)) { const a = Math.min(v, Math.abs(lat)); f[L] -= Math.sign(lat) * a; f[P] += q * (v - a); return v; }
  if (m < 0) { const a = Math.min(v, -m); f[P] += q * a; return a; }
  const g = Math.sign(lat), lx = dx ? 0 : g, ly = dx ? g : 0;
  if (g && Math.abs(lat) > 120 && libre(s, cx + lx, cy + ly) && libre(s, cx + lx + dx, cy + ly + dy)) { f[L] += g * v; return v; }
  if (g && m === 0) f[L] -= g * Math.min(v, Math.abs(lat)); return 0;
}
// Con dos direcciones a la vez (la palanca en diagonal) gira en cuanto hay hueco; si no, sigue recto
function rumbo(s, f, b) {
  const h = b & BTN.R ? 0 : b & BTN.L ? 1 : -1, v = b & BTN.D ? 2 : b & BTN.U ? 3 : -1; if (h < 0 || v < 0) return h < 0 ? v : h;
  const otra = f.d < 2 ? v : h, igual = f.d < 2 ? h : v, cx = cel(f.x), cy = cel(f.y), cabe = d => libre(s, cx + DIR[d][0], cy + DIR[d][1]), desvio = f.d < 2 ? Math.abs(f.x - cen(cx)) : Math.abs(f.y - cen(cy));
  return cabe(otra) && desvio < 300 || !cabe(igual) ? otra : igual;
}
function revienta(s, b, ev) {
  const i = s.ba.indexOf(b); if (i < 0) return; s.ba.splice(i, 1); const x = cel(b.x), y = cel(b.y), pon = (a, c, d, fin) => s.fu.push({ c: en(a, c), t: FUEGO, d, fin: fin ? 1 : 0, p: b.p }); ev.push({ t: 'boom', x, y, k: b.id, a: b.a }); pon(x, y, -1);
  DIR.forEach(([dx, dy], d) => {
    for (let k = 1; k <= b.a; k++) {
      const a = x + dx * k, c = y + dy * k; if (!dentro(a, c) || s.g[en(a, c)] === PILAR) break;
      if (s.g[en(a, c)] === CAJA) { s.g[en(a, c)] = LIBRE; pon(a, c, d, 1); ev.push({ t: 'caja', x: a, y: c }); const de = s.a.find(f => f.pid === b.p); if (de) de.cj++; if (azar(s, 100) < 36) s.po.push({ c: en(a, c), k: SACO[azar(s, SACO.length)] }); break; }
      pon(a, c, d, k === b.a); const o = barrilEn(s, a, c); if (o) { revienta(s, o, ev); break; }
    }
  });
}
function cae(s, f, ev, de) {
  if (f.e !== 'pie' || f.inv > 0) return; if (f.esc) { f.esc = 0; f.inv = 90; ev.push({ t: 'escudo', p: f.pid, x: f.x, y: f.y }); return; }
  f.e = s.vs === 1 ? 'fuera' : 'caido'; f.de = 0; f.t = 0; f.res = 0; f.ko++; ev.push({ t: 'cae', p: f.pid, x: f.x, y: f.y }); const q = de && de !== f.pid && s.a.find(p => p.pid === de); if (q && s.vs && q.eq !== f.eq) q.ba++;
}
function malo(s, e, ev) {
  const M = MALOS[e.k]; if (e.inv > 0) e.inv--; e.t++; const cx = cel(e.x), cy = cel(e.y);
  if (e.e === 'dano') { if (e.t > 40) { e.e = 'anda'; e.t = 0; } return; }
  if (e.e === 'avisa') { // el del bombo: mazazo en cruz, con aviso
    if (e.t === 54) { e.e = 'pega'; e.t = 0; ev.push({ t: 'bombo', x: cx, y: cy, k: e.id }); for (const [c, d, fin] of zona(s, e)) s.fu.push({ c, t: 18, d, fin, m: 1 }); } return;
  }
  if (e.e === 'pega') { if (e.t > 36) { e.e = 'anda'; e.t = 0; } return; }
  const [dx, dy] = DIR[e.d], ox = cen(cx), oy = cen(cy), m = dx ? (e.x - ox) * dx : (e.y - oy) * dy; let v = M.v;
  if (m === 0 || m < 0 && m + v >= 0) { // en el centro de una casilla decide por dónde sigue
    e.x = ox; e.y = oy; if (M.jefe && e.t > 200 && s.a.some(f => f.e === 'pie' && Math.abs(cel(f.x) - cx) + Math.abs(cel(f.y) - cy) <= M.ve)) { e.e = 'avisa'; e.t = 0; ev.push({ t: 'avisa', x: cx, y: cy, k: e.id }); return; }
    const L = [0, 1, 2, 3].filter(d => libre(s, cx + DIR[d][0], cy + DIR[d][1]) && !hayFuego(s, cx + DIR[d][0], cy + DIR[d][1])); if (!L.length) return;
    const vuelta = e.d ^ 1, sigue = L.filter(d => d !== vuelta); let d = (sigue.length ? sigue : L)[azar(s, (sigue.length ? sigue : L).length)];
    const listo = e.k === 'borracho' ? 15 : e.k === 'ladron' ? 45 : 70; // de cada cien veces, las que va a por el más cercano
    if (azar(s, 100) < listo) { const metas = e.k === 'ladron' && s.po.length ? s.po.map(p => [p.c % ANCHO, Math.floor(p.c / ANCHO)]) : s.a.filter(f => f.e === 'pie').map(f => [cel(f.x), cel(f.y)]); const q = metas.map(([x, y]) => [Math.abs(x - cx) + Math.abs(y - cy), x, y]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0]; if (q) { const cerca = L.filter(k => Math.abs(q[1] - cx - DIR[k][0]) + Math.abs(q[2] - cy - DIR[k][1]) < q[0]); if (cerca.length) d = cerca[azar(s, cerca.length)]; } }
    e.d = d; if (DIR[d][0]) e.f = DIR[d][0];
  } else if (m > 0 && !libre(s, cx + dx, cy + dy)) { e.d ^= 1; return; } // le han puesto un barril delante
  e.x += DIR[e.d][0] * v; e.y += DIR[e.d][1] * v; e.va++;
  const i = e.k === 'ladron' ? s.po.findIndex(p => p.c === en(cel(e.x), cel(e.y))) : -1; if (i >= 0) { s.po.splice(i, 1); ev.push({ t: 'roba', x: cel(e.x), y: cel(e.y) }); }
}
// b: botones de cada cabro, en el orden de s.a
export function paso(s, B, ev = []) {
  s.n++; s.ft++;
  if (s.fase === 'intro') { if (s.ft === 1) { monta(s); ev.push({ t: 'ronda', k: s.ro }); } s.a.forEach((f, i) => { f.pb = B[i] || 0; }); if (s.ft > 130) { s.fase = 'juega'; s.ft = 0; ev.push({ t: 'ya' }); } return ev; }
  if (s.fase !== 'juega') {
    if (s.fase === 'corte' && s.ft > 170) { s.fase = 'intro'; s.ft = 0; }
    else if ((s.fase === 'gana' || s.fase === 'pierde') && s.ft > 190) { s.fase = 'fin'; s.ft = 0; } s.a.forEach((f, i) => { f.pb = B[i] || 0; }); mechas(s, ev); return ev;
  }
  s.t++;
  s.a.forEach((f, i) => {
    const b = B[i] || 0, nuevo = b & SUELTA && !(f.pb & SUELTA); f.pb = b; f.t++; if (f.inv > 0) f.inv--; if (f.e !== 'pie') return;
    const hielo = s.es === 'nieve', v = 52 + f.vel * 7, d = rumbo(s, f, b); if (d >= 0) {
      f.de = hielo ? 26 : 0;
      f.d = d; if (DIR[d][0]) f.f = DIR[d][0]; const cx = cel(f.x), cy = cel(f.y), o = (f.pat || hielo) && barrilEn(s, cx + DIR[d][0], cy + DIR[d][1]);
      if (o && o.d < 0 && libre(s, cx + 2 * DIR[d][0], cy + 2 * DIR[d][1])) { o.d = d; o.x = cen(cel(o.x)); o.y = cen(cel(o.y)); ev.push({ t: 'rueda', p: f.pid, k: o.id }); }
      f.anda = anda(s, f, d, v) ? f.anda + 1 : 0;
    } else { f.anda = 0; if (f.de > 0) { f.de--; if (!anda(s, f, f.d, Math.floor(v * f.de / 26))) f.de = 0; } } // en el hielo se sigue un poco
    if (s.es === 'puerto') cinta(s, f);
    const cx = cel(f.x), cy = cel(f.y);
    if (nuevo && !barrilEn(s, cx, cy) && s.ba.filter(q => q.p === f.pid).length < f.max) { s.ba.push({ id: s.id++, p: f.pid, x: cen(cx), y: cen(cy), t: MECHA, a: f.alc, d: -1 }); ev.push({ t: 'pone', p: f.pid, x: cx, y: cy }); }
    const k = s.po.findIndex(q => q.c === en(cx, cy)); if (k >= 0) { const q = s.po.splice(k, 1)[0].k, C = { barril: 'max', chorro: 'alc', rapido: 'vel', patada: 'pat', bocata: 'esc' }[q]; f[C] = Math.min(f[C] + 1, MEJORAS[q] + (q === 'chorro' ? 2 : 0)); ev.push({ t: 'coge', p: f.pid, k: q, x: cx, y: cy }); }
  });
  if (s.vs && s.t > LIMITE && s.t % Math.max(24, 80 - Math.floor((s.t - LIMITE) / 40)) === 0) { const x = azar(s, ANCHO), y = azar(s, ALTO); if (libre(s, x, y)) { s.ba.push({ id: s.id++, p: 0, x: cen(x), y: cen(y), t: 90, a: 2, d: -1, c: 1 }); ev.push({ t: 'techo', x, y }); } } // que no se eternice
  for (const e of s.en) malo(s, e, ev); trampas(s, ev); mechas(s, ev); const T = tren(s), pilla = f => T && !T.falta && cel(f.y) === TREN.fila && cel(f.x) >= T.de && cel(f.x) <= T.a;
  const quema = new Map(); for (const q of s.fu) if (!quema.has(q.c) || !q.m) quema.set(q.c, q);
  for (const f of s.a) { const q = quema.get(en(cel(f.x), cel(f.y))); if (q || pilla(f)) cae(s, f, ev, q?.p); }
  for (const e of s.en) { const q = quema.get(en(cel(e.x), cel(e.y))); if ((q && !q.m || pilla(e)) && e.inv <= 0) { e.hp--; e.inv = 70; if (e.hp > 0) { e.e = 'dano'; e.t = 0; ev.push({ t: 'dano', x: e.x, y: e.y, k: e.id }); } else { const de = q && s.a.find(f => f.pid === q.p); if (de) de.ba++; ev.push({ t: 'muere', x: e.x, y: e.y, k: e.id, m: e.k, f: e.f }); } } }
  s.en = s.en.filter(e => e.hp > 0);
  for (const e of s.en) if (e.e !== 'dano') for (const f of s.a) if (Math.abs(e.x - f.x) + Math.abs(e.y - f.y) < 620) cae(s, f, ev);
  if (s.vs) finVs(s, ev); else coop(s, ev); return ev;
}
const cinta = (s, q) => { const cx = cel(q.x), cy = cel(q.y), v = CINTA[cy]; if (v && ((q.x - cen(cx)) * v < 0 || libre(s, cx + v, cy))) q.x += v * 18; };
function trampas(s, ev) {
  const T = tren(s); if (T?.falta === TREN.avisa) ev.push({ t: 'trenva', va: T.va }); if (T && !T.falta) { if (s.t % TREN.cada === TREN.cada - TREN.pasa) ev.push({ t: 'tren', va: T.va }); for (const b of [...s.ba]) if (cel(b.y) === TREN.fila && cel(b.x) >= T.de && cel(b.x) <= T.a) revienta(s, b, ev); }
  if (s.es === 'puerto') for (const b of s.ba) if (b.d < 0) cinta(s, b);
  if (s.es !== 'disco') return; if (s.zo) { if (--s.zo.t <= 0) { for (const c of s.zo.c) if (!s.g[c]) s.fu.push({ c, t: 20, d: -1, fin: 0, m: 1 }); ev.push({ t: 'chispa' }); s.zo = null; } return; }
  if (s.t % PISTA.cada) return; const k = azar(s, 3), f = 2 * azar(s, 5), q = 2 * azar(s, 8), C = []; // una fila y una columna, un damero o casillas sueltas
  for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) if (s.g[en(x, y)] !== PILAR && (k === 0 ? y === f || x === q : k === 1 ? (x + y + f / 2) % 3 === 0 : azar(s, 100) < 26)) C.push(en(x, y)); s.zo = { c: C, t: PISTA.avisa }; ev.push({ t: 'pista' });
}
// Un rescate: quien cae espera a que un compañero se ponga a su lado
function rescata(s, f, pie, ev) { const q = pie.find(p => p.eq !== undefined && (s.vs !== 2 || p.eq === f.eq) && Math.abs(p.x - f.x) + Math.abs(p.y - f.y) <= 1600); if (q) { f.t--; if (++f.res >= RESCATA) { Object.assign(f, { e: 'pie', t: 0, res: 0, inv: 150 }); q.sa++; ev.push({ t: 'salva', p: f.pid, q: q.pid, x: f.x, y: f.y }); } } else if (f.res > 0) f.res--; }
function mechas(s, ev) {
  for (const q of s.fu) q.t--; s.fu = s.fu.filter(q => q.t > 0);
  for (const b of [...s.ba]) {
    if (b.d >= 0) { const [dx, dy] = DIR[b.d], cx = cel(b.x), cy = cel(b.y), m = dx ? (b.x - cen(cx)) * dx : (b.y - cen(cy)) * dy, x = cx + dx, y = cy + dy, tapa = !libre(s, x, y) || [...s.a.filter(f => f.e === 'pie'), ...s.en].some(f => cel(f.x) === x && cel(f.y) === y); if (m >= 0 && tapa) { b.x = cen(cx); b.y = cen(cy); b.d = -1; } else { b.x += dx * 125; b.y += dy * 125; } }
    if (--b.t <= 0 || hayFuego(s, cel(b.x), cel(b.y)) && !s.fu.find(q => q.c === en(cel(b.x), cel(b.y)) && q.m)) revienta(s, b, ev);
  }
}
// Entre todos: quien cae espera en el suelo a que un compañero se ponga a su lado. Si nadie llega, gasta una vida del grupo
function coop(s, ev) {
  const pie = s.a.filter(f => f.e === 'pie');
  for (const f of s.a) {
    if (f.e !== 'caido') continue; rescata(s, f, pie, ev);
    if (f.e === 'caido' && f.t >= (pie.length ? CAIDO : 100)) { if (s.vi > 0) { s.vi--; coloca(s, f); f.inv = 180; ev.push({ t: 'vuelve', p: f.pid, x: f.x, y: f.y }); } else if (pie.length) f.t = CAIDO; else f.e = 'fuera'; }
  }
  if (!s.en.length) { s.ft = 0; if (s.ro + 1 < rondas(s).length) { s.fase = 'corte'; s.ro++; ev.push({ t: 'limpio' }); } else { s.fase = 'gana'; ev.push({ t: 'gana' }); } }
  else if (s.a.length && s.a.every(f => f.e === 'fuera')) { s.fase = 'pierde'; s.ft = 0; ev.push({ t: 'pierde' }); }
}
function finVs(s, ev) {
  const V = s.a.filter(f => f.e === 'pie'); for (const f of s.a) if (f.e === 'caido') { rescata(s, f, V, ev); if (f.e === 'caido' && (f.t > CAIDO / 2 || !V.some(q => q.eq === f.eq))) { f.e = 'fuera'; f.t = 0; } }
  const queda = new Set(V.map(f => f.eq)); if (queda.size > 1) { s.ul = 0; return; } if (!s.ul) { s.ul = 1; return; } if (++s.ul < 40) return; s.ul = 0; // un respiro: si caen casi a la vez, empate
  s.ft = 0; const g = V[0]; if (g) for (const f of s.a) if (f.eq === g.eq) f.gan++; if (g && g.gan >= (s.ro > 4 ? 1 : GANAR) || new Set(s.a.map(f => f.eq)).size < 2) { s.gan = g?.pid ?? null; s.ge = g?.eq ?? -1; s.fase = 'gana'; ev.push({ t: 'gana', p: s.gan }); } else { s.fase = 'corte'; s.ro++; ev.push({ t: 'punto', p: g?.pid ?? 0, q: g?.eq ?? -1 }); }
}

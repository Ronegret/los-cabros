// Motor de la arena: de 2 a 5 cabros, tejado, tablas y vacío. Determinista como el del duelo (posiciones y velocidades enteras, azar dentro del estado),
// para que cada navegador calcule la pelea entera y pueda rebobinar: ver red.js. Alturas (y) hacia arriba; el tejado está en 0.
import { BTN } from '../config.js';
import { MUNDOS } from './mundos.js';
import { SIN, siempre, sinPeso } from './sucesos-mundos.js';
import { LUCHADOR, ESCENARIOS, VIDAS, TIEMPO, FUERZA, EURO, COSAS, tablasEn, tiroDe, vuelta } from './datos.js';
import { campos, mando, empieza, cambia, veloz, brinco, cadaTic, cursa, echa, traga, ajusta, alcanza, toca, antes, despues, vive, suelo } from './propios.js';
import { monta, juega, corta, atropella, toma, cobra, pasa, REGLAS } from './fiesta.js';
import { sucede } from './sucesos.js';
import { ACTOS, CABROTITI } from '../super.js';

const GRAV = 56, BUF = 10, KI = 10000, GUARDIA = 100, FOTO = 42, FOTITO = 16, CAIDA = -1500, COLGADO = 9400;
const RABIA = { da: 135, pesa: 120 }; // tantos por cien de lo que pega y pesa quien pelea en inferioridad: con esto, 2 contra 3 sale parejo (56 de 120 entre máquinas)
export const REMATE = 330, remateDe = s => (s.a.length > 2 && !s.eqs ? 240 : REMATE); // tics para hacer el CABROTITI: con más gente mirando, menos
const ent = Math.trunc, c2 = v => Math.round(v * 100), lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const QUIETO = new Set(['quieto', 'anda', 'corre', 'cubre']), MUERTO = new Set(['ko', 'fuera']), DIRS = BTN.L | BTN.R;
export const vivo = f => !MUERTO.has(f.e);
// Por equipos: los del mismo no se hacen daño. Sin equipos cada uno es el suyo (eq = su puesto)
export const amigo = (a, b) => a !== b && a.eq === b.eq, gana = (s, f) => s.gana >= 0 && f.eq === s.a[s.gana].eq;
export const enActo = (s, f) => !!s.acto && (s.acto.p === f.i || s.acto.q === f.i);

export const nuevo = (i, c, x, eq = i) => ({ i, c, eq, ido: 0, rab: 0, x: x * 100, y: 0, vx: 0, vy: 0, f: x > 0 ? -1 : 1, e: 'quieto', t: 0, m: null, g: 1, pc: 0, vi: VIDAS, ki: 0, gu: GUARDIA, hs: 0, st: 0, bA: 0, bE: 0, bD: 0, bJ: 0, bB: 0, bK: 0, pb: 0, b: 0, sa: 0, da: 0, re: 0, le: 0, li: 0, ba: 0, gi: 0, co: 0, ca: 0, cx: 0, inv: 0, ar: 0, rap: 0, fue: 0, sin: 0, di: 0, de: -1, dt: 0, by: -1, bt: 0, dtot: 0, pag: 0, kos: 0, cai: 0, beb: 0, max: 0, sal: 0, su: 0, de2: -1, lo: 0, deu: 0, cob: -99, la: 0, ay: 0, ja: -99, jk: 0, ...campos(), tn: LUCHADOR[c].tragos || 1 });
// eq: equipo de cada uno (0 o 1), o nada si es todos contra todos. El equipo con menos gente sale con una vida más, media barra y con rabia (RABIA)
// fiesta: las tres pruebas de fiesta.js en vez de la pelea
export function crea(ids, esc = 'azotea', sem = 1, eq = null, fiesta = 0) {
  if (fiesta) return monta({ ...crea(ids, 'azotea', sem), fi: 1 }, fiesta); if (eq && new Set(eq).size < 2) eq = null; const S = ESCENARIOS[esc].salen, n = [0, 0], tam = e => eq.filter(q => q === e).length, a = ids.map((c, i) => { if (!eq) return nuevo(i, c, S[i % S.length]); const e = eq[i]; return Object.assign(nuevo(i, c, (e ? 1 : -1) * (S[1] - 105 * n[e]++), e), tam(e) < tam(1 - e) ? { vi: VIDAS + 1, rab: 1, ki: KI / 2 } : {}); });
  return { n: 0, eqs: eq ? 1 : 0, reo: -1, hecho: 0, esc, az: (sem | 0) || 1, fase: 'intro', ft: 0, reloj: TIEMPO, gana: -1, pausa: 0, lenta: 0, acto: null, a, pr: [], ob: [], sig: 540, pid: 1, mt: 0, gn: 0, ga: 0, bl: 1, vv: null, fi: null };
}
export const copia = s => ({ ...s, vv: s.vv && { ...s.vv }, acto: s.acto && { ...s.acto }, fi: s.fi && { ...s.fi }, a: s.a.map(f => ({ ...f })), pr: s.pr.map(p => ({ ...p })), ob: s.ob.map(o => ({ ...o })), ...(s.tb && { tb: s.tb.slice() }) });
export function huella(s) { let h = 7; const m = v => { h = (Math.imul(h, 31) + (v | 0)) | 0; }; m(s.reloj); m(s.az); m(s.pausa); m(s.gn); m(s.gana); m(s.reo); if (s.vv) for (const k in s.vv) m(s.vv[k]); if (s.fi) { for (const k in s.fi) m(s.fi[k]); for (const f of s.a) m(f.deu); } for (const f of s.a) for (const k of ['x', 'y', 'vx', 'vy', 'pc', 'vi', 'ki', 't', 'hs', 'st', 'gu', 'inv', 'cg', 'rv', 'par']) m(f[k]); for (const p of s.pr) { m(p.x); m(p.y); } for (const o of s.ob) m(o.y); return h; }

const E = s => ESCENARIOS[s.esc], cab = f => LUCHADOR[f.c], gol = f => cab(f).golpes[f.m];
export const azar = (s, n) => { s.az = (Math.imul(s.az, 1103515245) + 12345) & 0x7fffffff; return (s.az >> 8) % n; };
export const entra = (f, e) => { f.e = e; f.t = 0; f.m = null; };
const dir = f => (f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0);
const T = s => tablasEn(s.esc, s.gn), alto = (s, g) => (g > 1 ? T(s)[g - 2][2] : 0);
export const borde = (s, g, x = 0) => { if (g > 1) return [T(s)[g - 2][0], T(s)[g - 2][1]]; const L = E(s).x * 100, F = (E(s).foso || 0) * 100; return !F ? [-L, L] : x < 0 ? [-L, -F] : [F, L]; };
// foso: el suelo tiene un hueco en medio (medio ancho). filo: el borde del suelo que queda más cerca y hacia qué lado está el vacío
const hay = (s, x) => Math.abs(x) <= E(s).x * 100 && Math.abs(x) >= (E(s).foso || 0) * 100;
export const filo = (s, x) => { const L = E(s).x, F = E(s).foso || 0, l = Math.sign(x) || 1, d = F && Math.abs(x) < (F + L) * 50; return d ? [l * F * 100, -l] : [l * L * 100, l]; };
// Donde caben todos en llano para el final: el suelo entero o, si hay foso, el lado de quien gana
const llano = (s, x) => { const [a, b] = borde(s, 1, x); return [a + 3000, b - 3000]; }, entre = (v, [a, b]) => (v < a ? a : v > b ? b : v);
export const cubierto = f => (f.e === 'cubre' && f.t > 1) || f.e === 'guarda';

// En cada tic empieza uno distinto: si dos se pegan a la vez, no gana siempre el mismo
const ronda = s => { const n = s.n % s.a.length; return n ? [...s.a.slice(n), ...s.a.slice(0, n)] : s.a; };
export function paso(s, B, ev = []) {
  s.n++; const solo = s.fi && ['intro', 'lucha', 'corte'].includes(s.fase) ? ~(BTN.SPEC | BTN.BURLA) : -1; s.a.forEach((f, i) => { const b = (B[i] || 0) & solo; lee(f, f.ay === 1 && s.fase === 'lucha' ? socorro(s, f, mando(f, b)) : mando(f, b)); }); // en la fiesta basta con moverse, saltar y pegar
  if (s.fase === 'fin') { s.ft++; return ev; }
  jaleo(s, ev);
  if (s.acto) { const c = s.acto.c; acto(s, ev); if (c || s.a.length < 3) return ev; } // de tres en adelante el súper es cosa de dos: el resto sigue peleando
  if (s.pausa > 0) { s.pausa--; return ev; }
  if (s.lenta > 0) { s.lenta--; if (s.lenta % 3) return ev; }
  s.ft++;
  if (s.fase === 'intro' && s.ft >= (s.fi ? REGLAS : 100)) { s.fase = 'lucha'; s.ft = 0; ev.push({ t: 'ya' }); }
  sitio(s, ev);
  for (const f of ronda(s)) { if (enActo(s, f)) continue; if (f.hs > 0) { if (--f.hs === 0 && f.e === 'vuela') guia(f); continue; } mueve(s, f, ev); }
  tiros(s, ev); cosas(s, ev); separa(s);
  for (const f of ronda(s)) if (f.e === 'golpe' && f.hs <= 0 && !enActo(s, f)) pega(s, f, ev);
  for (const f of s.a) if (vivo(f) && f.e !== 'baja') sale(s, f, ev);
  if (s.fase === 'corte') corta(s, ev);
  else if (s.fase === 'lucha' && s.fi) juega(s, ev);
  else if (s.fase === 'lucha') {
    const q = s.a.filter(f => f.vi > 0), Q = [...new Set(q.map(f => f.eq))].map(e => { const L = q.filter(f => f.eq === e).sort(mejor); return { i: L[0].i, vi: L.reduce((n, f) => n + f.vi, 0), pc: L.reduce((n, f) => n + f.pc, 0) }; }); if (Q.length < 2) acaba(s, Q.length ? Q[0].i : -1, ev);
    else if (--s.reloj <= 0) { s.reloj = 0; ev.push({ t: 'tiempo' }); const [a, b] = Q.sort(mejor); acaba(s, a.vi === b.vi && a.pc === b.pc ? -1 : a.i, ev); }
  } else if (s.fase === 'remate') {
    const r = s.a[s.reo]; if (r.e === 'vuela' || !vivo(r)) { s.fase = 'ko'; s.ft = 30; } else if (s.ft > remateDe(s)) { s.fase = 'ko'; s.ft = 30; suelta(s, r); Object.assign(r, { e: 'vuela', t: 0, m: null, st: 30, y: r.y + 1, g: 0, vy: 900, vx: (s.a.length > 2 ? -380 : -900) * r.f, by: -1 }); ev.push({ t: 'tarde', p: s.gana }); }
  } else if (s.fase === 'ko' && !s.hecho && s.gana >= 0 && s.ft >= (s.a.length > 2 ? 70 : 100) && (s.a[s.gana].g || s.ft > 220)) alremate(s, ev);
  else if (s.fase === 'ko' && s.ft === 50 && s.gana >= 0 && !s.a[s.gana].g) { // si ha ganado cayéndose, vuelve al tejado a bailar
    const f = s.a[s.gana]; entra(f, 'salto'); Object.assign(f, { x: lim(f.x, -30000, 30000), y: Math.max(f.y, 26000), vx: 0, vy: -500, sal: 0, hs: 0 });
  } else if (s.fase === 'ko' && s.ft > (s.a.length > 2 ? 300 : 340)) { s.fase = 'fin'; s.ft = 0; ev.push({ t: 'fin', p: s.gana }); }
  return ev;
}
// Lo propio de cada escenario
function sitio(s, ev) {
  const { noria: N, barriles: B, funi: C, ciclo } = E(s), G = ciclo; if (s.fase === 'intro') return; const c = s.mt++; if (!s.fi) sucede(s, ev, c); if (MUNDOS[s.esc]) siempre(s, ev);
  if (N || C || G) { // la noria y el funicular se llevan a quien esté encima
    const q = N && c % N.cada, A = T(s); s.ga = s.gn; if (G) s.gn = (s.gn + 1) % G; if (C) { s.gn = (s.gn + 1) % vuelta(C); if (s.gn % (C.va + C.para) === 0) ev.push({ t: 'funi', n: s.gn ? 1 : -1, x: 0, y: 0 });
      // La cabina que acaba de llegar abajo carga algo, y lo sube: motivo para montarse o para esperarla
      if (s.fase === 'lucha' && !s.fi && s.gn % (C.va + C.para) === C.va && s.ob.filter(o => o.p < 0).length < 4) { const g = s.gn > C.va ? 3 : 4, z = T(s)[g - 2], o = pone(s, sortea(s, 'barril'), (z[0] + z[1]) / 2, z[2]); Object.assign(o, { q: 1, g, h: z[2] }); ev.push({ t: 'carga', k: o.k, x: o.x, y: o.y }); } }
    if (N && q === N.cada - N.dura - 70) ev.push({ t: 'aviso', k: 'noria' }); if (N) s.gn = (s.gn + (q >= N.cada - N.dura ? N.corre : N.va)) % 6400; const Z = T(s);
    const lleva = o => { const a = A[o.g - 2], z = Z[o.g - 2]; o.x += z[0] - a[0]; o.y += z[2] - a[2]; }; for (const f of s.a) if (f.g > 1 && vivo(f)) lleva(f); for (const o of [...s.ob, ...s.pr]) if (o.q && o.g > 1) lleva(o);
  }
  if (B && !s.fi && s.fase === 'lucha') { const q = c % B.cada; if (q === B.cada - B.avisa) { s.bl = azar(s, 2) ? 1 : -1; ev.push({ t: 'aviso', k: 'barril', x: -s.bl * B.x * 100, y: B.y * 100 }); } if (q === B.cada - 1) { Object.assign(pone(s, 'barril', -s.bl * B.x * 100, B.y * 100), { on: 1, vx: s.bl * 420, bo: 1 }); ev.push({ t: 'suelta', k: 'barril', x: -s.bl * B.x * 100, y: B.y * 100 }); } }
}
const mejor = (x, y) => x.deu - y.deu || y.vi - x.vi || x.pc - y.pc;
// Antes de cobrar: el último en caer vuelve al suelo, mareado, y el que ha ganado tiene unos segundos para hacerle un CABROTITI
function alremate(s, ev) {
  s.hecho = 1; const f = s.a[s.gana], L = s.a.filter(r => !gana(s, r) && !r.ido), r = L.filter(q => q.vi > 0).sort((x, y) => mejor(y, x))[0] || L.sort((x, y) => y.sal - x.sal)[0]; if (!r || !f.g || !vivo(f)) return;
  s.fase = 'remate'; s.ft = 0; s.lenta = 0; s.pr = []; s.ob = []; s.reo = r.i; for (const q of s.a) { q.lo = 0; q.hs = 0; q.bA = q.bE = q.bK = q.bD = q.bJ = q.bB = 0; } if (f.e === 'golpe') entra(f, 'quieto'); if (f.g > 1) { const [a, b] = borde(s, 1, f.x); f.x = lim(f.x, a + 6000, b - 6000); f.y = 0; f.vy = 0; f.g = 1; entra(f, 'aterriza'); } // en el suelo: el rótulo no le tapa
  entra(r, 'salto'); const Z = llano(s, f.x), d = f.x > (Z[0] + Z[1]) / 2 ? -1 : 1; Object.assign(r, { ...campos(), x: entre(lim(f.x + d * 13000, E(s).foso ? -1e6 : -28000, E(s).foso ? 1e6 : 28000), Z), y: 36000, vx: 0, vy: -900, g: 0, f: -d, sal: r.sal, st: 0, ba: 150, inv: 40, pc: Math.max(r.pc, 1400), ar: 0, rap: 0, fue: 0 }); f.f = d; for (const q of s.a) if (q !== f && q !== r && !q.ido && !vivo(q)) { entra(q, 'quieto'); Object.assign(q, { ...campos(), inv: 0, st: 0 }); } /* los que ya habían caído suben a mirar */ mirones(s, f, r); ev.push({ t: 'remate', p: f.i, q: r.i });
}
// Los demás se quedan detrás del que gana: nadie tapa el remate
function mirones(s, f, r) { let j = 0; const Z = llano(s, f.x), hueco = (f.f > 0 ? f.x - Z[0] : Z[1] - f.x) - 7400, paso = Math.max(1200, Math.min(4600, ent(hueco / Math.max(1, s.a.length - 3)))); for (const q of s.a) if (q !== f && q !== r && vivo(q)) { Object.assign(q, { x: entre(lim(f.x - f.f * (7400 + paso * j++), E(s).foso ? -1e6 : -44000, E(s).foso ? 1e6 : 44000), Z), y: 0, g: 1, vx: 0, vy: 0, hs: 0, f: f.f }); entra(q, 'quieto'); } }
// Quien ha perdido no se queda de brazos cruzados: golpe o patada, abuchea y tira algo; salto o dash, pide otra; especial o burla, baila con el que gana
function jaleo(s, ev) {
  if (s.a.length < 3 || s.acto || !s.hecho || (s.fase !== 'remate' && s.fase !== 'ko')) return;
  for (const f of s.a) { if (f.ido || gana(s, f) || !vivo(f) || (s.fase === 'remate' && f.i === s.reo) || s.n - f.ja < 34) continue; const k = f.bA === BUF || f.bK === BUF ? 1 : f.bJ === BUF || f.bD === BUF ? 2 : f.bE === BUF || f.bB === BUF ? 3 : 0; if (k) { f.ja = s.n; f.jk = k; ev.push({ t: 'jalea', p: f.i, q: s.gana, k }); } }
}
function cabrotiti(s, f, ev) {
  const r = s.a[s.reo]; s.gana = f.i; s.acto = { p: f.i, q: r.i, t: 0, n: 0, c: 1 }; f.f = r.x === f.x ? f.f : r.x > f.x ? 1 : -1; r.f = -f.f; const Z = llano(s, r.x), x = E(s).foso ? entre(r.x, [Z[0] + 9000, Z[1] - 9000]) : lim(r.x, -15000, 15000);
  Object.assign(r, { x, y: 0, g: 1, vx: 0, vy: 0, hs: 0, inv: 0 }); Object.assign(f, { x: x - f.f * 9000, y: 0, g: 1, vx: 0, vy: 0, hs: 0, sa: 0, da: 0, re: 0, li: 0, di: 0 }); mirones(s, f, r);
  entra(f, 'quieto'); entra(r, 'preso'); ev.push({ t: 'cabrotiti', p: f.i, q: r.i });
}
export function acaba(s, g, ev) { s.fase = 'ko'; s.ft = 0; s.gana = g; s.lenta = 45; ev.push({ t: 'final', p: g }); }

// Cada pulsación nueva se recuerda BUF tics
function lee(f, b) {
  if ((b & 3) === 3) b &= ~3; const n = b & ~f.pb; f.pb = b; f.b = b;
  for (const [k, m] of [['bA', BTN.ATK], ['bE', BTN.SPEC], ['bD', BTN.DASH], ['bJ', BTN.JUMP], ['bB', BTN.BURLA], ['bK', BTN.PATADA]]) if (n & m) f[k] = BUF; else if (f[k] > 0 && f.hs <= 0) f[k]--;
}

// ---------- Decisiones ----------
export function golpe(s, f, m, ev) { f.e = 'golpe'; f.m = m; f.t = 0; f.gi = 0; f.co = 0; f.ca = 0; f.ar = gol(f).arm ? 1 : 0; empieza(s, f); ev.push({ t: 'golpe', p: f.i, k: m }); return true; }
const cerca = (s, f, d, q) => s.a.find(r => r !== f && r.eq !== f.eq && vivo(r) && r.inv <= 0 && r.g === f.g && f.g && (r.x - f.x) * f.f > -800 && Math.abs(r.x - f.x) < d && q(r));
// Ayuda para quien juega contra la máquina (f.ay: 1, encendida; 2, se enciende al perder la primera vida): fuera del tejado y cayendo, vuelve solo con lo que le quede: salto, especial hacia arriba y esquiva
function socorro(s, f, b) {
  const [eb, wb] = filo(s, f.x), l = (f.x - eb) * wb; if (f.g || l < 500 || wb * f.x < 0 && f.y > -500 || f.vy > 100 || !['salto', 'golpe'].includes(f.e) || b & BTN.D) return b; const casa = wb > 0 ? BTN.L : BTN.R, k = casa | (b & (l > 3000 ? BTN.U : BTN.U | BTN.ATK | BTN.PATADA)); /* lejos del borde primero se vuelve y luego se pega: quien solo aporrea no volvía nunca */ if (f.e === 'golpe') return casa;
  if (f.y > (l > 9000 ? 9000 : 0) || f.pb & (BTN.JUMP | BTN.SPEC | BTN.DASH)) return k; if (!f.sa) return casa | BTN.JUMP; if (f.y < -5000 && !(f.re & 1)) return casa | BTN.U | BTN.SPEC; return l > 14000 && !f.da ? casa | BTN.DASH : k;
}
const PIE = new Set(['p1', 'p2', 'p3', 'abajo']), MANO = new Set(['g1', 'g2', 'g3', 'b1', 'agarre']);
const sello = f => (f.b & BTN.D ? 'mano2' : dir(f) ? 'pies' : 'cab');
// or: orden del golpe que se cancela (0 si está libre). En el aire los especiales de lado y arriba salen una vez por salto
function elige(s, f, ev, or = 0, tras = null) {
  if (s.fase === 'remate' && f.bE > 0) { if (!f.g || s.a[s.reo].e !== 'mareo') return false; f.bE = 0; cabrotiti(s, f, ev); return true; }
  if (f.bA > 0 && !or && !(f.bK > 0)) {
    if (f.lo) { const d = dir(f); f.bA = 0; if (d) f.f = d; return golpe(s, f, 'arroja', ev); }
    const o = s.ob.find(o => COSAS[o.k].usa && o.p < 0 && !o.on && Math.abs(o.x - f.x) < 5000 && Math.abs(o.y - f.y) < 7000); if (o) { f.bA = 0; coge(s, f, o, ev); return false; }
  }
  const G = cab(f).golpes, suelo = !!f.g, d = dir(f), vale = m => G[m] && G[m].or > or && k !== m, k = tras;
  if (f.bE > 0) {
    if (suelo && f.b & BTN.U && f.ki >= KI && or < 6 && !s.acto && !s.a.some(q => q.e === 'golpe' && q.m === 'super')) { f.bE = 0; f.ki = 0; if (d) f.f = d; golpe(s, f, 'super', ev); s.pausa = s.a.length > 2 ? FOTITO : FOTO; ev.push({ t: 'cine', p: f.i }); return true; }
    if (suelo && f.b & BTN.D && !or && f.tn > 0) { f.bE = 0; return golpe(s, f, 'trago', ev); }
    let m = f.b & BTN.U ? 'eb' : !suelo && f.b & BTN.D ? 'eA' : d ? 'ea' : 'e';
    if (f.sin && G.sin && (m === 'e' || m === 'ea' || m === 'eA')) m = m === 'eA' ? 'a3' : m === 'ea' ? 'sin' : G.lata ? 'lata' : 'sin';
    if (m === 'e' && s.pr.some(p => p.p === f.i && p.on && p.t < 90)) m = 'ea';
    const gasta = !suelo ? { eb: 1, ea: 2, sin: 2 }[m] || 0 : 0;
    if (vale(m) && !(f.re & gasta)) { f.bE = 0; f.re |= gasta; if (d) f.f = d; return golpe(s, f, cambia(s, f, m), ev); }
  }
  if (f.bA > 0 && f.bK > 0 && suelo) { const m = sello(f); if (vale(m)) { f.bA = f.bK = 0; if (d) f.f = d; return golpe(s, f, m, ev); } }
  if (f.bK > 0) {
    const m = suelo ? (f.e === 'corre' ? 'desliza' : f.b & BTN.U ? 'p3' : f.b & BTN.D ? 'abajo' : ['p1', 'p2', 'p3'].find(vale)) : f.b & BTN.D || !vale('k1') ? 'k2' : 'k1';
    if (m && vale(m)) { f.bK = 0; if (d && !or) f.f = d; return golpe(s, f, m, ev); }
  }
  if (f.bA > 0) {
    if (cubierto(f) && f.b & BTN.DASH) { const v = cerca(s, f, 6200, () => true); if (v || f.e === 'cubre') { f.bA = 0; return golpe(s, f, 'agarre', ev); } }
    if (suelo && d && !or && f.e !== 'corre' || cubierto(f)) { const v = cerca(s, f, 5600, cubierto); if (v) { f.bA = 0; if (d) f.f = d; return golpe(s, f, 'agarre', ev); } }
    const m = suelo ? (f.e === 'corre' ? 'hombro' : f.b & BTN.U ? 'lanza' : f.b & BTN.D ? (vale('b1') ? 'b1' : 'abajo') : ['g1', 'g2', 'g3'].find(vale)) : f.b & BTN.D ? 'a3' : f.b & BTN.U ? 'a2' : ['a1', 'a2', 'a3'].find(vale);
    if (m && vale(m)) { f.bA = 0; if (d && !or) f.f = d; return golpe(s, f, m, ev); }
  }
  return false;
}
function coge(s, f, o, ev) { o.p = f.i; o.q = 0; o.t = 0; f.lo = o.id; ev.push({ t: 'coge', p: f.i, k: o.k, n: 0, x: f.x, y: f.y }); }
export function suelta(s, f) { if (!f.lo) return; const o = s.ob.find(o => o.id === f.lo); f.lo = 0; if (o) Object.assign(o, { p: -1, q: 0, on: 0, vx: -200 * f.f, vy: 500, y: f.y + 6000, t: 0 }); }
// Hacia delante; con arriba, en globo; con abajo, a los pies. Corriendo o saltando llega más lejos
function arroja(s, f, ev) {
  const o = s.ob.find(o => o.id === f.lo); f.lo = 0; if (!o) return; const T = COSAS[o.k], u = f.b & BTN.U, a = f.b & BTN.D;
  Object.assign(o, { p: -1, d: f.i, on: 1, q: 0, gi: 0, t: 0, x: f.x + 2600 * f.f, y: f.y + 8800, vx: ent((u ? 380 : a ? 260 : c2(T.vx)) * f.f + f.vx * 0.4), vy: u ? 1500 : a ? -900 : c2(T.vy) }); ev.push({ t: 'tira', p: f.i, k: o.k });
}
function salta(s, f, ev, k = 1, n = 1) { const d = dir(f), y = f.y; entra(f, 'salto'); f.vy = c2(cab(f).salto * k * brinco(f)); f.vx = Math.abs(f.vx) > 300 && d === Math.sign(f.vx) ? f.vx : c2(cab(f).avance) * d; if (d) f.f = d; f.g = 0; f.bJ = 0; f.sal = n === 1 ? 1 : 0; ev.push({ t: 'salto', p: f.i, n, x: f.x, y }); }
function rueda(f, d, ev) { entra(f, 'rueda'); if (d) f.f = d; ev.push({ t: 'rueda', p: f.i, x: f.x, y: f.y }); }

function mueve(s, f, ev) {
  if (f.e === 'fuera') { if (++f.t > 50 && f.bE > 0 && s.fase === 'lucha') presta(s, f, ev); return; }
  const C = cab(f), lucha = s.fase === 'lucha' || (s.fase === 'remate' && gana(s, f)), vel = (f.rap > 0 ? 125 : f.rap < 0 ? 82 : 100) * veloz(s, f), d = lucha ? dir(f) : 0; f.t++;
  if (f.inv > 0) f.inv--; if (f.rap > 0) { if (--f.rap === 0 && C.trago.baja) f.rap = -C.trago.baja; } else if (f.rap < 0) f.rap++; if (f.fue > 0) f.fue--; if (f.le > 0) f.le--; if (f.ba > 0) f.ba--;
  if (f.gu < GUARDIA && !cubierto(f) && s.n % 5 === 0) f.gu++;
  if (lucha && f.ki < KI && s.n % 6 === 0 && vivo(f)) f.ki = Math.min(KI, f.ki + 10);
  if (!['dano', 'vuela', 'tirado', 'mareo', 'preso'].includes(f.e)) f.cx = 0;
  if (cadaTic(s, f, ev)) return;
  switch (f.e) {
    case 'quieto': case 'anda': case 'corre': case 'cubre': {
      if (s.fase === 'ko' && s.hecho && gana(s, f) && s.ft > 40) { entra(f, 'victoria'); f.vx = 0; if (f.i === s.gana) ev.push({ t: 'gana', p: f.i }); break; }
      if (!lucha) { f.vx = ent(f.vx * 0.7); if (f.e !== 'quieto') entra(f, 'quieto'); f.bA = f.bE = f.bK = f.bJ = f.bD = f.bB = 0; if (s.fase === 'remate' && f.i === s.reo) { entra(f, 'mareo'); f.st = 999; } break; }
      if (f.b & BTN.D && f.g > 1 && f.g - 1 > (E(s).firmes || 0) && !(f.b & (BTN.ATK | BTN.PATADA | BTN.SPEC)) && !f.bA && !f.bK && !f.bE && (f.bJ > 0 || f.e !== 'cubre' || f.t > 5)) { f.bJ = 0; f.ba = 12; f.g = 0; entra(f, 'salto'); f.sal = 0; f.vy = -260; break; }
      if (elige(s, f, ev)) { if (f.m && !gol(f).tiro && f.m !== 'hombro' && f.m !== 'desliza') f.vx = ent(f.vx / 3); break; }
      if (f.bB > 0) { f.bB = 0; golpe(s, f, 'burla', ev); break; }
      if (f.bJ > 0) { salta(s, f, ev); break; }
      if (f.bD > 0 && (d || f.b & BTN.D)) { f.bD = 0; rueda(f, d, ev); break; }
      if (f.b & (BTN.DASH | BTN.D)) { if (f.e !== 'cubre') entra(f, 'cubre'); f.vx = ent(f.vx * 0.7); if (d && f.t > 3 && f.bD <= 0) f.f = d; break; }
      if (!d) { if (f.e === 'corre' && Math.abs(f.vx) > 380) ev.push({ t: 'frena', p: f.i, x: f.x, y: f.y, k: Math.sign(f.vx) }); f.vx = ent(f.vx * (E(s).hielo && f.g === 1 ? 0.965 : 0.78)); if (f.e !== 'quieto') entra(f, 'quieto'); break; }
      if (d !== f.f) { f.f = d; if (f.e === 'corre') { entra(f, 'anda'); if (Math.abs(f.vx) > 380) ev.push({ t: 'frena', p: f.i, x: f.x, y: f.y, k: -d }); } }
      const top = c2(C.corre) * vel / 100; const liso = E(s).hielo && f.g === 1; f.vx = ent(lim(f.vx + d * (liso ? 38 : 90), -top, top)); if (f.vx * d < 0) f.vx = ent(f.vx * (liso ? 0.95 : 0.74)); // al dar la vuelta derrapa un par de pasos
      if (f.e !== 'corre') { if (f.e !== 'anda') entra(f, 'anda'); if (f.t > 9) { entra(f, 'corre'); ev.push({ t: 'dash', p: f.i, k: 0, x: f.x, y: f.y }); } } break;
    }
    case 'rueda': if (f.t > 2 && f.t < 17) f.inv = Math.max(f.inv, 2); f.vx = f.t < 19 ? ent(c2(8) * f.f * vel / 100) : ent(f.vx * 0.68); if (f.t > 26) entra(f, 'quieto'); break;
    case 'salto': {
      if (f.sal && f.t === 5) { if (!(f.b & BTN.JUMP)) f.vy = ent(f.vy * 0.62); f.sal = 0; } // pulsación corta, salto corto
      if (lucha && f.t > 1 && elige(s, f, ev)) break;
      if (lucha && f.bJ > 0 && f.t > 5) {
        const [eb, wb] = filo(s, f.x), w = f.y < 0 && Math.abs((f.x - eb) * wb - C.ancho * 100) < 900 ? wb : 0;
        if (w && f.li < 2) { f.li++; f.bJ = 0; entra(f, 'salto'); f.vy = c2(C.salto * 0.95); f.vx = c2(5) * w; f.f = w; f.sal = 0; ev.push({ t: 'salto', p: f.i, n: 2, x: f.x, y: f.y }); break; }
        if (!f.sa) { f.sa = 1; salta(s, f, ev, 0.94, 2); break; }
      }
      if (lucha && f.bD > 0 && !f.da) { // esquiva en el aire, hacia donde se apunte
        f.bD = 0; f.da = 1; f.t = 0; f.inv = Math.max(f.inv, 13); const v = f.b & BTN.U ? 1 : f.b & BTN.D ? -1 : 0; f.vx = d ? c2(C.corre * 1.25) * d : v ? 0 : f.vx; f.vy = v ? 900 * v : 190; if (d) f.f = d; ev.push({ t: 'dash', p: f.i, k: 2, x: f.x, y: f.y }); break;
      }
      aire(f, C, d, vel); agarraBorde(s, f, d, ev); break;
    }
    case 'cuelga': { // colgado del tejado
      f.vx = f.vy = 0; const w = -f.f, dentro = d === -w; if (!lucha) break; if (f.t < 7) break;
      if (f.b & BTN.D || d === w || f.t > 200) { entra(f, 'salto'); f.le = 26; f.sal = 0; f.x += 300 * w; }
      else if (f.bJ > 0) { f.le = 20; salta(s, f, ev, 1.02, 1); f.sal = 0; f.vx = -c2(3.4) * w; f.f = -w; f.inv = 8; }
      else if (f.bA > 0 || f.bK > 0 || dentro || f.b & BTN.U || f.bD > 0) { const p = f.bA > 0 || f.bK > 0 ? 1 : f.bD > 0 ? 2 : 0; f.bA = f.bK = f.bD = 0; entra(f, 'trepa'); f.st = p; f.inv = 20; }
      break;
    }
    case 'trepa': {
      const w = -f.f, L = w * filo(s, f.x)[0]; f.vx = f.vy = 0; f.y = Math.min(0, -COLGADO + ent(COLGADO * f.t / 11)); f.x = f.t < 9 ? f.x : w * (L - ent(f.t - 8) * 420); f.f = -w;
      if (f.t >= 14) { const p = f.st; f.st = 0; f.y = 0; f.g = 1; f.sa = f.da = f.re = f.li = 0; if (p === 1) golpe(s, f, 'b1', ev); else if (p === 2) rueda(f, -w, ev); else entra(f, 'quieto'); } break;
    }
    case 'aterriza': f.vx = ent(f.vx * 0.55); if (f.t > f.st) entra(f, 'quieto'); break;
    case 'golpe': curso(s, f, ev, C, d, vel); break;
    case 'dano': f.vx = ent(f.vx * 0.88); if (f.t >= f.st) { f.st = 0; entra(f, f.g ? 'quieto' : 'salto'); f.sal = 0; } break;
    case 'mareo': f.vx = ent(f.vx * 0.8); if (f.t >= f.st) { entra(f, 'quieto'); f.st = 0; f.gu = GUARDIA; } break;
    case 'guarda': f.vx = ent(f.vx * 0.84); if (f.t >= f.st) { f.st = 0; entra(f, f.b & (BTN.DASH | BTN.D) ? 'cubre' : 'quieto'); f.t = 9; } break;
    case 'vuela': f.vx = ent(f.vx * 0.985); if (f.t >= f.st) { f.st = 0; entra(f, 'salto'); f.sal = 0; f.sa = Math.min(f.sa, 0); f.re = 0; } break;
    case 'tirado': f.vx = ent(f.vx * 0.82); if (f.i === s.reo) break; f.inv = Math.max(f.inv, 1); if (f.t > (f.b ? 10 : 30)) { if (d) { rueda(f, d, ev); } else entra(f, 'levanta'); f.inv = 14; } break;
    case 'levanta': f.vx = ent(f.vx * 0.9); if (f.t > 14) { entra(f, 'quieto'); f.inv = 6; } break;
    case 'ko': f.vx = f.vy = 0; if (f.t > 64 && s.fase === 'lucha') nace(s, f, ev); return;
    case 'baja': f.vx = f.vy = 0; f.inv = 2; if (f.t < 30) f.y = 23000 + (30 - f.t) * 500; else if (lucha && (f.b || f.t > 150)) { entra(f, 'salto'); f.sal = 0; f.inv = 100; f.vy = -100; } return;
    case 'preso': case 'victoria': break;
    default: entra(f, 'quieto');
  }
  fisica(s, f, ev);
}
function aire(f, C, d, vel) { const top = c2(C.corre * 0.86) * vel / 100; if (d) { f.vx = Math.abs(f.vx + d * 42) <= top || f.vx * d < 0 ? f.vx + d * 42 : f.vx; } else f.vx = ent(f.vx * 0.97); if (f.b & BTN.D && f.vy < 100 && f.vy > -1250 && f.ba <= 0) f.vy = -1250; }
// Mientras se sale despedido se puede torcer un poco el vuelo
function guia(f) { const d = dir(f), v = f.b & BTN.U ? 1 : f.b & BTN.D ? -1 : 0, k = ent((Math.abs(f.vx) + Math.abs(f.vy)) * 0.11); f.vx += d * k; f.vy += v * k; }

function agarraBorde(s, f, d, ev) {
  const [L, w] = filo(s, f.x), fu = (f.x - L) * w; if (f.le > 0 || f.vy > 260 || fu < 0 || fu > 5200 || f.y > -3600 || f.y < -13500 || f.b & BTN.D || d === w) return;
  if (s.a.some(r => r !== f && (r.e === 'cuelga' || r.e === 'trepa') && filo(s, r.x)[0] === L)) return;
  entra(f, 'cuelga'); f.x = L + w * 1500; f.y = -COLGADO; f.vx = f.vy = 0; f.f = -w; f.inv = f.di ? 0 : 34; f.di = 1; f.sa = f.da = f.re = f.li = 0; f.bA = f.bK = f.bJ = f.bD = 0; ev.push({ t: 'cuelga', p: f.i, x: f.x, y: 0 });
}

function fisica(s, f, ev) {
  if (['cuelga', 'trepa', 'preso'].includes(f.e)) return; const S = E(s), L = S.x * 100, w = cab(f).ancho * 100, g = f.e === 'golpe' && gol(f);
  if (f.g) { // en el suelo: quien pega o recibe un golpe flojo no se cae del borde; quien corre, sí (menos con la ayuda de fácil)
    const [a, b] = borde(s, f.g, f.x); f.x += f.vx; if (f.x < a || f.x > b) { if (f.e === 'golpe' && !f.vy || f.ay === 1 && f.g === 1 && !(f.b & BTN.D) && ['anda', 'corre'].includes(f.e) || ['cubre', 'guarda', 'rueda', 'aterriza', 'levanta', 'tirado', 'mareo', 'quieto', 'victoria'].includes(f.e)) { f.x = lim(f.x, a, b); if (f.ay === 1 && ['anda', 'corre'].includes(f.e)) { f.vx = 0; entra(f, 'quieto'); } } else { f.g = 0; f.vy = 0; if (f.e === 'dano') { f.e = 'vuela'; f.st = Math.max(f.st, 14); } else if (f.e !== 'golpe') { entra(f, 'salto'); f.sal = 0; } } }
    if (f.vy > 0) f.g = 0; else if (f.g) { f.y = alto(s, f.g); return; } else return;
  } else f.x += f.vx;
  if (!(g && g.cae && f.t <= g.cae.en)) f.vy -= S.g ? ent((f.e === 'vuela' ? 46 : GRAV * S.g / 100) * (sinPeso(s) ? (f.e === 'vuela' ? 0.7 : 0.36) : 1)) : f.e === 'vuela' ? GRAV - 8 : GRAV; if (S.g && f.vy > SIN.tope && f.e !== 'vuela' && sinPeso(s)) f.vy = SIN.tope;
  const tope = f.e === 'vuela' || (g && g.cae) || f.b & BTN.D ? -1700 : CAIDA; if (f.vy < tope) f.vy = tope;
  const y0 = f.y; f.y += f.vy;
  if (f.y < 0 && y0 < 0 && Math.abs(f.x) < L + w && Math.abs(f.x) > (S.foso || 0) * 100 - (S.foso ? w : 1)) { const [eb, l] = filo(s, f.x); if (f.e === 'vuela' && Math.abs(f.vx) > 700) { f.vx = -ent(f.vx * 0.5); ev.push({ t: 'muro', p: f.i, de: f.de, x: f.x, y: f.y + 4500 }); } else f.vx = 0; f.x = eb + l * w; } // la pared del edificio
  if (f.vy > 0) return;
  if (y0 >= 0 && f.y <= 0 && hay(s, f.x)) { posa(s, f, 1, ev); return; }
  if (f.ba <= 0 && f.e !== 'vuela' || f.e === 'vuela' && f.vy > -1500) T(s).forEach((q, i) => { if (!f.g && y0 >= tablasEn(s.esc, s.ga)[i][2] && f.y <= q[2] && f.x >= q[0] && f.x <= q[1]) posa(s, f, i + 2, ev); });
}
function posa(s, f, g, ev) {
  const v = -f.vy; f.y = alto(s, g); f.g = g; f.vy = 0; f.sa = f.da = f.re = f.li = f.di = 0;
  if (f.e === 'vuela') {
    if (f.bD > 0 || f.bJ > 0) { f.bD = f.bJ = 0; f.inv = 12; const d = dir(f); if (d) rueda(f, d, ev); else { entra(f, 'levanta'); f.vx = 0; } ev.push({ t: 'tecnica', p: f.i, x: f.x, y: f.y }); return; }
    if (v > 1250 && !f.su) { f.su = 1; f.g = 0; f.vy = ent(v * 0.62); f.y += 1; f.hs = 3; ev.push({ t: 'rebota', p: f.i, de: f.de, x: f.x, y: alto(s, g) }); return; }
    f.su = 0; entra(f, 'tirado'); ev.push({ t: 'cae', p: f.i, x: f.x, y: f.y, v }); return;
  }
  if (f.e === 'golpe') { const q = gol(f); if (q.cae || q.fin) { f.t = Math.max(f.t, q.i + q.a); f.vx = 0; ev.push({ t: 'planta', p: f.i, x: f.x, y: f.y }); return; } if (!q.aire) { if (q.suelto) return; f.st = 4; entra(f, 'aterriza'); return; } f.st = f.co ? 3 : 7; entra(f, 'aterriza'); return; }
  if (f.e === 'dano') return;
  entra(f, 'aterriza'); f.st = 2; ev.push({ t: 'posa', p: f.i, x: f.x, y: f.y });
}

function curso(s, f, ev, C, d, vel) {
  const g = gol(f), fin = g.i + g.a + g.r;
  // Mantener los dos botones carga el golpe único
  if (g.para && f.t === g.para && f.ca < 60 && s.fase === 'lucha' && f.b & (BTN.ATK | BTN.PATADA)) { if (f.ca++ === 8) ev.push({ t: 'carga', p: f.i }); f.t--; f.vx = ent(f.vx * 0.7); if (d) f.f = d; return; }
  cursa(s, f, g, ev); if (f.e !== 'golpe' || gol(f) !== g) return;
  if (f.m === 'trago' && f.t === 24) { f.tn--; f.beb++; f.pc = Math.max(0, f.pc - 200); f.ki = Math.min(KI, f.ki + C.trago.ki * 100); if (C.trago.duro) f.fue = 420; if (C.trago.rap) f.rap = C.trago.rap; ev.push({ t: 'trago', p: f.i }); traga(s, f, ev); if (f.e !== 'golpe') return; }
  if (f.m === 'trago' && f.t > 26 && f.bE > 0 && C.golpes.lata) { f.bE = 0; golpe(s, f, 'lata', ev); return; }
  if (f.m === 'burla' && f.t === 40) f.ki = Math.min(KI, f.ki + 1500);
  if (g.inv && f.t < g.inv[1]) f.inv = Math.max(f.inv, 1); if (g.arm && f.t === g.arm[1]) f.ar = 0;
  if (g.sube) { if (f.t === g.i) { f.g = 0; f.y += 1; f.vy = c2(g.sube); f.vx = c2(3.2) * d; } else if (f.t < g.i) { f.vx = ent(f.vx * 0.6); if (!f.g) f.vy = Math.max(f.vy, -80); } }
  else if (g.mov) { let v = null; for (const m of g.mov) if (f.t >= m[0]) v = m; if (v) { if (v[2]) { if (f.t === v[0]) { f.vx = c2(v[1]) * f.f; f.vy = c2(v[2]); f.g = 0; f.y += 1; } } else f.vx = c2(v[1]) * f.f; } if (f.m === 'ea' && !f.g && f.t < g.i + g.a && f.vy < -120) f.vy = -120; }
  else if (f.g && !g.cae) f.vx = ent(f.vx * 0.8);
  if (g.cae) { if (f.t < g.cae.en) { f.vx = ent(f.vx * 0.8); f.vy = 0; } else if (f.t === g.cae.en) { f.vx = c2(g.cae.vx) * f.f; f.vy = c2(g.cae.vy); } }
  else if (g.aire) aire(f, C, d, vel);
  if (f.m === 'arroja' && f.t === g.i) arroja(s, f, ev);
  if (g.suelto && !f.g) aire(f, C, d, vel);
  if (g.tiro && f.t === g.tiro.en) echa(s, f, g, ev);
  if (f.t < 5 && !f.co && f.g && (MANO.has(f.m) ? f.bK > 4 : PIE.has(f.m) && f.bA > 4)) { f.bA = f.bK = 0; golpe(s, f, sello(f), ev); return; } // el segundo botón puede llegar un pelo tarde
  if (f.co && s.fase === 'lucha') {
    if (f.co === 1 && f.bJ > 0 && (f.g || !f.sa) && f.t > g.i + 1) { const v = s.a[f.de2] || null; if (!f.g) f.sa = 1; salta(s, f, ev, f.m === 'lanza' ? 1.18 : 1, 3); f.sal = 0; if (v && vivo(v)) f.vx = lim(ent((v.x + v.vx * 8 - f.x) / 16), -900, 900); return; } // detrás del que acaba de lanzar
    if (elige(s, f, ev, g.or, f.m)) return;
  }
  // La recogida se puede cortar rodando o saltando: nadie se queda clavado después de fallar
  if (s.fase === 'lucha' && f.g && !g.echa && f.t > g.i + g.a + g.r * 0.35 && !['trago', 'super'].includes(f.m)) { if (f.bD > 0 && d) { f.bD = 0; rueda(f, d, ev); return; } if (f.bJ > 0) { salta(s, f, ev); return; } }
  if (f.t >= fin) { if (g.echa && f.g && !f.co) { entra(f, 'tirado'); f.vx = 0; } else { entra(f, f.g ? 'quieto' : 'salto'); f.sal = 0; } }
}

// ---------- Golpes ----------
const BAJO = { abajo: 64, b1: 64, desliza: 48 };
export const cuerpo = f => { const C = cab(f), w = C.ancho * 100, h = (f.e === 'cubre' && f.b & BTN.D ? 68 : f.e === 'rueda' ? 44 : f.e === 'golpe' && BAJO[f.m] || C.alto) * 100; return [f.x - w, f.x + w, f.y, f.y + h]; };
export const caja = (f, c) => { const a = f.x + c[0] * 100 * f.f, b = f.x + c[1] * 100 * f.f; return [Math.min(a, b), Math.max(a, b), f.y + c[2] * 100, f.y + c[3] * 100]; };
export const cruza = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
const punto = (a, b) => [ent((Math.max(a[0], b[0]) + Math.min(a[1], b[1])) / 2), ent((Math.max(a[2], b[2]) + Math.min(a[3], b[3])) / 2)];

function pega(s, f, ev) {
  const g = gol(f); if (s.fase !== 'lucha' && !(s.fase === 'remate' && gana(s, f))) return;
  for (let i = 0; i < g.gs.length; i++) {
    const h = g.gs[i]; if (f.t < h.t || f.t >= h.t + h.a) continue; const A = caja(f, alcanza(f, h));
    for (const r of s.a) {
      const bit = 1 << (i * 5 + r.i); if (r === f || f.gi & bit || !vivo(r) || r.e === 'baja' || !toca(f, r)) continue; const B = cuerpo(r); if (!cruza(A, B)) continue; if (h.agarre && (!r.g || f.co)) continue;
      const [x, y] = punto(A, B), z = golpea(s, f, r, h, x, y, ev, 0); if (!z) continue; f.gi |= bit; f.co = f.co === 1 ? 1 : z; if (z === 1) f.de2 = r.i; if (s.acto) return;
    }
  }
}
// Devuelve 0 si no cuenta, 1 si entra y 2 si se cubre
export function golpea(s, f, r, h, x, y, ev, tiro) {
  if (amigo(f, r) || (s.fase === 'remate' && r.i !== s.reo)) return 0;
  if (enActo(s, r) || r.inv > 0 || r.e === 'tirado' || r.e === 'victoria' || r.e === 'preso') return 0;
  const raro = antes(s, f, r, h, x, y, ev, tiro); if (raro !== undefined) return raro; h = ajusta(f, r, h);
  const lado = !tiro && (r.x - f.x) * f.f < -1200 ? -f.f : f.f; let d = tiro || lado; const carga = f.ca ? 100 + f.ca : 100, d0 = ent(h.d * carga * (f.fue > 0 ? 125 : 100) * (f.rab ? RABIA.da : 100) / 1000000);
  if (!h.agarre && !h.super && r.e === 'cubre' && r.t > 1 && r.t < 8 && r.b & BTN.DASH) { // cubrirse en el momento justo: el que pegaba se queda vendido
    r.f = -d; r.inv = 10; r.ki = Math.min(KI, r.ki + 700); r.gu = Math.min(GUARDIA, r.gu + 25); r.t = 9; r.hs = 5; if (!tiro) { suelta(s, f); f.m = null; f.t = 0; f.co = 0; f.hs = 9; if (f.g) { f.e = 'dano'; f.st = 30; f.vx = -c2(3) * d; } else { f.e = 'vuela'; f.st = 22; f.vx = -c2(4) * d; f.vy = 500; } } ev.push({ t: 'parada', p: r.i, q: f.i, x, y }); return 2;
  }
  if (!h.agarre && cubierto(r)) {
    r.f = -d; const P = Math.max(4, h.p - 3); r.e = 'guarda'; r.t = 0; r.m = null; r.st = h.cu; r.hs = P; if (!tiro) { f.hs = P; if (f.g) f.vx = -c2(2.4) * d; } r.vx = ent(c2(h.em) * d * 0.7); r.gu -= ent((h.g || 0) * 1.5) + 4 + ent(f.ca / 3);
    f.ki = Math.min(KI, f.ki + 120); r.ki = Math.min(KI, r.ki + 160); if (r.gu <= 0) { r.gu = 0; entra(r, 'mareo'); r.st = 100; ev.push({ t: 'rota', p: r.i, x, y }); }
    ev.push({ t: 'cubre', p: f.i, q: r.i, x, y, g: h.peso, f: d }); if (h.super) ev.push({ t: 'falla', p: f.i, q: r.i, c: 1 }); return 2;
  }
  if (h.super) { // acierta: los demás se paran a mirar
    s.acto = { p: f.i, q: r.i, t: 0, n: 0 }; if (s.a.length < 3) for (const q of s.a) q.hs = 0; f.hs = r.hs = 0; f.vx = f.vy = r.vx = r.vy = 0; r.cx++; r.de = f.i; r.by = f.i; r.bt = s.n; suelta(s, r); entra(r, 'preso'); f.co = 1; ev.push({ t: 'acto', p: f.i, q: r.i, n: r.cx - 1 }); return 1;
  }
  if (r.ar > 0) { r.ar--; suma(s, f, r, ent(d0 * 0.6)); r.hs = f.hs = h.p; ev.push({ t: 'aguanta', p: r.i, x, y }); return 1; }
  if (h.agarre && dir(f) === -f.f) { d = -d; f.f = d; } // agarrado, se lanza hacia donde se apunte
  const contra = r.e === 'golpe' && !r.co ? 1 : 0; r.cx++; f.max = Math.max(f.max, r.cx); const q = suma(s, f, r, Math.max(1, ent(d0 * (contra ? 115 : 100) * Math.max(45, 104 - r.cx * 8) / 10000)));
  const K = s.a.length > 2 ? 0.45 : 0.75; f.ki = Math.min(KI, f.ki + ent(Math.max(60, d0 * 8) * K)); r.ki = Math.min(KI, r.ki + ent(d0 * 5 * K)); r.m = null; r.t = 0; r.ar = 0; r.su = 0; r.f = -d;
  const [a, b] = FUERZA[Math.min(3, h.peso || 0)], v = (a + r.pc / 10 * b) * (carga + 200) / 300 * (contra ? 1.06 : 1) * (h.empu || 100) / (r.rab ? RABIA.pesa : 100) / cab(r).peso, U = h.agarre && f.b & BTN.U ? [0.12, 1] : h.u, [ux, uy] = U, vuela = !(h.ef?.para && r.g) && (v > 7.2 || h.vy || h.vyg || !r.g); // px por tic
  const P = h.p + (v > 17 ? 5 : v > 12 ? 2 : 0); r.hs = P; if (!tiro) f.hs = P; r.st = Math.max(10, Math.round((9 + v * 1.55) * Math.max(0.5, 1.04 - r.cx * 0.05)));
  if (vuela) { r.e = 'vuela'; r.vx = Math.round(ux * v * 100) * d; r.vy = Math.round(uy * v * 100); if (r.g && r.vy < 300) r.vy = Math.max(300, ent(-r.vy * 0.75)); if (h.l && r.cx < 4) r.vy = Math.max(r.vy, 1050); r.g = 0; r.y += 1; if (!tiro && !f.g && r.vy > 0 && !gol(f)?.cae) f.vy = Math.max(f.vy, 180); }
  else { r.e = 'dano'; r.vx = ent(c2(Math.min(h.em, 4.6)) * d); }
  despues(s, f, r, h, d, ev); suelta(s, r); if (r.cx >= 9) { r.inv = 40; } // nadie pega para siempre
  ev.push({ t: 'da', p: f.i, q: r.i, x, y, d: q, g: h.peso, n: r.cx, f: d, c: contra, a: h.agarre ? 1 : 0, l: h.lanza ? 1 : 0, u: v > 17 ? 1 : 0 }); if (s.fi) pasa(s, f, r, ev); return 1;
}
// La cuenta: en décimas de euro
export function suma(s, f, r, d) { const q = Math.max(1, Math.round(d * EURO)); r.pc = Math.min(9990, r.pc + q); r.pag += q; f.dtot += q; r.de = f.i; r.by = f.i; r.bt = s.n; return q; }

// ---------- Súper ----------
// Con tres o más, el súper va un tercio más rápido: quien lo recibe vuelve antes a la pelea. La pantalla usa el mismo número
export const ACTO_VIVO = 4 / 3;
function acto(s, ev) {
  const A = s.acto, f = s.a[A.p], r = s.a[A.q], T = ACTOS[f.c]; A.t += !A.c && s.a.length > 2 && s.n % 3 === 0 ? 2 : 1;
  if (A.c) { if (A.t < CABROTITI[f.c] * 0.06) return; s.acto = null; entra(r, 'tirado'); entra(f, 'quieto'); s.fase = 'ko'; s.ft = 60; ev.push({ t: 'fincabro', p: f.i, q: r.i }); return; }
  while (A.n < T.length && A.t >= Math.round(T[A.n] * 0.06)) {
    const u = A.n === T.length - 1; suma(s, f, r, u ? 140 : ent(140 / (T.length - 1))); r.cx++; f.max = Math.max(f.max, r.cx); A.n++; if (!u) continue;
    s.acto = null; entra(f, 'aterriza'); f.st = 20; f.f = r.x === f.x ? f.f : r.x > f.x ? 1 : -1;
    const lanza = (q, d, a, b) => { const v = (a + q.pc / 10 * b) / cab(q).peso; q.e = 'vuela'; q.t = 0; q.m = null; q.su = 0; q.g = 0; q.y += 1; q.vx = Math.round(v * 74) * d; q.vy = Math.round(v * 67); q.st = Math.round(10 + v * 1.5); q.hs = 8; q.f = -d; q.de = q.by = f.i; q.bt = s.n; };
    for (const q of s.a) if (q !== f && q !== r && q.eq !== f.eq && vivo(q) && q.inv <= 0 && !['baja', 'tirado'].includes(q.e) && Math.abs(q.x - r.x) < 13000 && Math.abs(q.y - r.y) < 13000) { suma(s, f, q, 70); lanza(q, q.x >= r.x ? 1 : -1, ...FUERZA[2]); ev.push({ t: 'da', p: f.i, q: q.i, x: q.x, y: q.y + 5000, d: 80, g: 2, n: 1, f: q.x >= r.x ? 1 : -1, c: 0 }); }
    lanza(r, f.f, 11, 0.112); ev.push({ t: 'finacto', p: f.i, q: r.i }); return;
  }
}

// ---------- Fuera de la pantalla ----------
function sale(s, f, ev) {
  const F = E(s).fuera; if (Math.abs(f.x) < F.x * 100 && f.y > F.abajo * 100 && !(f.y > F.arriba * 100 && f.e === 'vuela')) return; if (s.fase !== 'lucha') { if (f.i === s.reo) { if (vivo(f)) { ev.push({ t: 'adios', p: f.i, x: f.x, y: f.y }); entra(f, 'fuera'); f.vx = f.vy = 0; } return; } if (s.fase === 'remate') { entra(f, 'salto'); Object.assign(f, { x: 0, y: 30000, vx: 0, vy: 0, sal: 0 }); return; } if (f.y <= F.abajo * 100) { f.y = F.abajo * 100; f.vy = 0; } return; }
  const by = f.by >= 0 && s.n - f.bt < 420 && f.by !== f.i ? f.by : -1; f.cai++; if (s.fi) cobra(s, f, 10, 'calle', ev); else { f.vi--; if (f.ay === 2) f.ay = 1; } if (by >= 0) { s.a[by].kos++; s.a[by].ki = Math.min(KI, s.a[by].ki + 1500); }
  ev.push({ t: 'ko', p: f.i, by, x: f.x, y: f.y, l: f.vi }); s.pr = s.pr.filter(p => p.p !== f.i); if (f.lo) { s.ob = s.ob.filter(o => o.id !== f.lo); f.lo = 0; } if (f.vi === 0) f.sal = s.n;
  const { x, y } = f; entra(f, f.vi > 0 ? 'ko' : 'fuera'); Object.assign(f, { x: lim(x, -F.x * 100, F.x * 100), y: lim(y, F.abajo * 100, F.arriba * 100), vx: 0, vy: 0, g: 0, hs: 0, st: 0, sin: 0, rap: 0, fue: 0, by: -1, ...campos() });
}
function nace(s, f, ev) { const N = E(s).nacen; entra(f, 'baja'); Object.assign(f, { x: N[f.i % N.length] * 100, y: 38000, pc: 0, gu: GUARDIA, tn: cab(f).tragos || 1, sa: 0, da: 0, re: 0, li: 0, di: 0, le: 0, su: 0, f: N[f.i % N.length] > 0 ? -1 : 1, inv: 2 }); ev.push({ t: 'nace', p: f.i, x: f.x, y: 23000 }); }
// Por equipos, quien se ha quedado sin vidas le pide una al compañero que más tenga
function presta(s, f, ev) { const c = s.a.filter(r => amigo(r, f) && r.vi > 1).sort((x, y) => y.vi - x.vi || x.i - y.i)[0]; if (!c || f.ido) return; c.vi--; f.vi = 1; f.sal = 0; f.bE = 0; nace(s, f, ev); ev.push({ t: 'presta', p: c.i, q: f.i }); }
// Quien se va de la sala deja su sitio
export function retira(s, i) { const f = s.a[i]; f.ido = 1; if (f.vi <= 0) return; f.vi = 0; f.sal = s.n; if (s.acto && (s.acto.p === i || s.acto.q === i)) { for (const k of [s.acto.p, s.acto.q]) entra(s.a[k], s.a[k].g ? 'quieto' : 'salto'); s.acto = null; } s.pr = s.pr.filter(p => p.p !== i); suelta(s, f); entra(f, 'fuera'); }

// ---------- Cosas que vuelan ----------
export const sobre = (s, o, x, y0, y1) => { if (y0 >= 0 && y1 <= 0 && hay(s, x)) { o.g = 1; return 0; } const V = tablasEn(s.esc, s.ga), L = T(s); for (let i = 0; i < L.length; i++) { const q = L[i]; if (y0 >= V[i][2] && y1 <= q[2] && x >= q[0] && x <= q[1]) { o.g = i + 2; return q[2]; } } return null; };
// Lo que hace daño sin ser de nadie
const NADIE = () => ({ ...campos(), i: -1, c: 'rodrigo', x: 0, y: 0, f: 1, ca: 0, fue: 0, ki: 0, max: 0, dtot: 0, kos: 0, co: 0, g: 1, b: 0, e: '' }), quien = (s, o) => s.a[o.d] || NADIE();
// Juguetes de Toño y ondas: botan, ruedan por el suelo o se quedan de trampa
function rebota(s, p, T, ev) {
  if (p.q) { // trampa puesta: el primero que la pisa; a su dueño, pasado un segundo y a mitad de daño
    if (s.fase === 'lucha') for (const z of ronda(s)) { if (!z.g || z.g !== p.g || Math.abs(z.x - p.x) > 3000 || (z.i === p.p && p.t < 60) || !['quieto', 'anda', 'corre', 'cubre', 'golpe', 'aterriza', 'rueda'].includes(z.e)) continue; if (golpea(s, s.a[p.p], z, { ...T, d: z.i === p.p ? T.d / 2 : T.d, trampa: 1 }, p.x, p.y, ev, z.vx > 0 ? 1 : -1)) { p.fin = 1; ev.push({ t: 'pisa', p: z.i, x: p.x, y: p.y - T.r * 100 }); return; } } return;
  }
  if (!suelo(s, p, T)) return; if (T.rueda) { p.vy = 0; return; } ev.push({ t: 'bota', k: p.k, x: p.x, y: p.y - T.r * 100 }); if (T.trampa) Object.assign(p, { q: 1, on: 0, t: 0, vx: 0, vy: 0 }); else if (p.u++ < T.bota) p.vy = c2(6.6 - p.u * 0.7); else p.fin = 1;
}
function tiros(s, ev) {
  const F = E(s).fuera;
  for (const p of s.pr) {
    const f = s.a[p.p], T = tiroDe(p), R = T.r * 100; if (p.hs > 0) { p.hs--; continue; } p.t++; if (T.propio) { vive(s, p, T, ev); if (Math.abs(p.x) > F.x * 100 || p.y < F.abajo * 100) p.fin = 1; continue; }
    if (T.bota || T.rueda || T.trampa) { rebota(s, p, T, ev); } else
    if (!p.q) { const y0 = p.y - R; p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; const h = T.gr && p.vy <= 0 ? sobre(s, p, p.x, y0, p.y - R) : null;
      if (h !== null) { p.y = h + R; if (T.queda) { p.vy = p.on && p.vy < -300 ? ent(-p.vy * 0.3) : 0; p.vx = ent(p.vx * 0.55); if (p.on) ev.push({ t: 'clava', p: p.p, x: p.x, y: h }); p.on = 0; if (!p.vy) { p.q = 1; p.t = 0; } } else p.fin = 1; } }
    if (Math.abs(p.x) > F.x * 100 || p.y < F.abajo * 100) p.fin = 1;
    if (p.on && !p.fin && s.fase === 'lucha') { const A = [p.x - R, p.x + R, p.y - R, p.y + R]; for (const r of s.a) { if (r === f || !vivo(r) || r.e === 'baja' || p.gi & (1 << r.i)) continue; const B = cuerpo(r); if (!cruza(A, B)) continue; const z = golpea(s, f, r, T, ...punto(A, B), ev, p.vx > 0 ? 1 : -1); if (!z) continue; p.gi |= 1 << r.i; if (f.m === p.m && f.e === 'golpe') f.co = z; if (T.pasa) continue; if (T.queda) { p.on = 0; p.vx = ent(-p.vx * 0.22); p.vy = 380; p.hs = 6; } else p.fin = 1; break; } }
    if (T.queda && !p.on && p.t > 14 && Math.abs(f.x - p.x) < 3800 && Math.abs(f.y - p.y) < 6000 && vivo(f) && f.e !== 'vuela') { p.fin = 1; ev.push({ t: 'recoge', p: p.p, x: p.x, y: p.y }); }
    if (p.t > T.vida) p.fin = 1; if (p.fin && T.queda) f.sin = 0;
  }
  if (s.pr.some(p => p.fin)) s.pr = s.pr.filter(p => !p.fin);
}
const NADA = ['vuela', 'baja', 'dano', 'preso', 'cuelga', 'trepa', 'tirado'], TODO = Object.values(COSAS).reduce((n, c) => n + c.sale, 0);
export function sortea(s, sin = '') { let q = azar(s, TODO); for (const k in COSAS) if ((q -= COSAS[k].sale) < 0) return k === sin ? 'barril' : k; return 'jarra'; }
export const pone = (s, k, x, y) => { const o = { id: s.pid++, k, x, y, vx: 0, vy: 0, q: 0, t: 0, p: -1, d: -1, on: 0, gi: 0, n: 0 }; s.ob.push(o); return o; };
function cosas(s, ev) {
  if (s.fase === 'lucha' && !s.fi && --s.sig <= 0) { s.sig = 260 + azar(s, 300); if (s.ob.filter(o => o.p < 0).length < 4) { const o = pone(s, sortea(s), (azar(s, 780) - 390) * 100, 52000); o.pa = 1; ev.push({ t: 'llega', k: o.k, x: o.x }); } }
  const F = E(s).fuera; for (const o of [...s.ob]) {
    const T = COSAS[o.k], R = (T.r || 12) * 100; o.t++;
    if (o.p >= 0) { const f = s.a[o.p]; o.x = f.x; o.y = f.y + 9000; continue; }
    if (!o.q) {
      const y0 = o.y; if (o.pa) o.vy = -230; else if (o.ve) o.vy = -o.ve; else o.vy = Math.max(o.vy - c2(T.gr || 0.4), -1500); o.x += o.vx; o.y += o.vy; const h = o.vy <= 0 ? sobre(s, o, o.x, y0, o.y) : null;
      if (h !== null) { o.y = h; o.pa = 0; if (o.on && T.usa === 'revienta') { revienta(s, o, ev); continue; } if (o.on && T.usa === 'sorpresa') { abre(s, o, ev); continue; } if (o.vy < -500) ev.push({ t: 'clava', p: Math.max(0, o.d), x: o.x, y: h }); o.vy = 0; o.q = 1; o.h = h; o.ve = 0; if (o.on && T.usa === 'rueda') { o.vx = Math.sign(o.vx || 1) * (o.ro || 560); } else { o.vx = 0; o.t = 0; } if (T.usa === 'queda' && o.on) { o.on = 0; if (o.n >= T.aguanta) { o.fin = 1; ev.push({ t: 'rompe', k: o.k, x: o.x, y: o.y }); continue; } } }
    } else if (o.on && T.usa === 'rueda') { o.x += o.vx; const [a, b] = borde(s, o.g || 1, o.x); if (o.x < a || o.x > b) o.q = 0; }
    if (Math.abs(o.x) > F.x * 100 || o.y < F.abajo * 100 || (o.q && o.t > (o.on && T.usa === 'rueda' ? 260 : s.fi ? 240 : 900))) { o.fin = 1; continue; }
    if (s.fase !== 'lucha') continue;
    if (o.bo && o.on && devuelve(s, o, R, ev)) continue;
    for (const f of ronda(s)) {
      if (!vivo(f) || f.e === 'baja') continue;
      if (!T.usa) { if (NADA.includes(f.e) || Math.abs(f.x - o.x) > 3600 || o.y > f.y + 9500 || o.y + 3000 < f.y) continue; o.fin = 1; f.beb++; if (s.fi) { toma(s, f, o.k, ev); break; } let n = 0; if (T.baja) f.pc = Math.max(0, f.pc - T.baja); else if (o.k === 'petaca') f.ki = KI; else { n = azar(s, 4); if (n === 0) f.rap = 420; else if (n < 3) f.fue = 480; else if (f.g) { suelta(s, f); entra(f, 'mareo'); f.st = 70; } else f.rap = -200; } ev.push({ t: 'coge', p: f.i, k: o.k, n, x: f.x, y: f.y }); break; }
      if (!o.on || o.gi & (1 << f.i) || (f.i === o.d && !(T.usa === 'resbala' && o.q && o.t > 30)) || (o.d >= 0 && amigo(s.a[o.d], f) && !(T.usa === 'resbala' && o.q))) continue;
      const B = cuerpo(f), A = [o.x - R, o.x + R, o.y, o.y + R * 2]; if (!cruza(A, B)) continue;
      if (T.usa === 'resbala' && o.q) { if (!f.g || f.inv > 0 || NADA.includes(f.e)) continue; suelta(s, f); suma(s, quien(s, o), f, 40); f.vx = 500 * f.f; entra(f, 'tirado'); f.vx = 520 * f.f; o.fin = 1; ev.push({ t: 'resbala', p: f.i, x: f.x, y: f.y }); break; }
      if (T.usa === 'revienta') { if (f.inv > 0) continue; revienta(s, o, ev); break; }
      if (s.fi && cubierto(f)) entra(f, 'quieto'); // en la fiesta los barriles no se tapan
      const z = golpea(s, quien(s, o), f, T, ...punto(A, B), ev, o.vx >= 0 ? 1 : -1); if (!z) continue; o.gi |= 1 << f.i; if (s.fi) atropella(s, f, ev);
      if (T.usa === 'sorpresa') { abre(s, o, ev); break; } if (T.usa === 'resbala') { o.vx = ent(-o.vx * 0.3); o.vy = 400; break; } if (++o.n >= T.aguanta && T.usa !== 'queda') { o.fin = 1; ev.push({ t: 'rompe', k: o.k, x: o.x, y: o.y }); break; } if (T.usa === 'queda') { o.vx = ent(-o.vx * 0.3); o.vy = 450; break; }
    }
  }
  if (s.ob.some(o => o.fin)) s.ob = s.ob.filter(o => !o.fin);
}
// Un golpe a tiempo manda el barril de vuelta, y pasa a ser de quien lo ha dado
function devuelve(s, o, R, ev) {
  if (o.z > 0) { o.z--; return false; } const A = [o.x - R, o.x + R, o.y, o.y + 7000];
  for (const f of ronda(s)) { const g = f.e === 'golpe' && f.hs <= 0 && gol(f); if (!g || f.i === o.d) continue; for (const h of g.gs) if (!h.agarre && !h.super && f.t >= h.t && f.t < h.t + h.a && cruza(caja(f, h.caja), A)) { o.vx = 900 * f.f; if (!o.q) o.vy = 300; o.d = f.i; o.gi = 1 << f.i; o.t = 0; o.n = 0; o.z = 14; f.hs = 4; f.ki = Math.min(KI, f.ki + 400); ev.push({ t: 'devuelve', p: f.i, x: o.x, y: o.y + R }); return true; } }
  return false;
}
// ¿Alcanza algún golpe de f la caja A? Una vez por golpe: marca su propio bit
export function pegando(f, A) { const g = f.e === 'golpe' && f.hs <= 0 && gol(f); if (!g || f.gi & 1024) return false; for (const h of g.gs) if (!h.agarre && !h.super && f.t >= h.t && f.t < h.t + h.a && cruza(caja(f, h.caja), A)) { f.gi |= 1024; f.hs = 4; return true; } return false; }
function revienta(s, o, ev) { const T = COSAS[o.k]; o.fin = 1; ev.push({ t: 'rompe', k: o.k, x: o.x, y: o.y }); for (const r of s.a) if (r.i !== o.d && vivo(r) && r.e !== 'baja' && Math.abs(r.x - o.x) < T.r2 * 100 && Math.abs(r.y + 4000 - o.y) < T.r2 * 100) golpea(s, quien(s, o), r, T, r.x, r.y + 5000, ev, r.x === o.x ? Math.sign(o.vx) || 1 : r.x > o.x ? 1 : -1); }
function abre(s, o, ev) { o.fin = 1; ev.push({ t: 'rompe', k: o.k, x: o.x, y: o.y }); const n = pone(s, sortea(s, 'sorpresa'), lim(o.x, -44000, 44000), o.y + 3000); n.vy = 900; }
// Dos cabros en el mismo sitio se apartan poco a poco
function separa(s) { for (const p of s.a) for (const q of s.a) if (p.i < q.i && p.g && p.g === q.g && QUIETO.has(p.e) | QUIETO.has(q.e) && !['tirado', 'rueda', 'levanta', 'preso'].includes(p.e) && !['tirado', 'rueda', 'levanta', 'preso'].includes(q.e)) { const dx = q.x - p.x; if (Math.abs(dx) < 3600) { const d = dx < 0 || (dx === 0 && p.f < 0) ? -1 : 1, [a, b] = borde(s, p.g, p.x); p.x = lim(p.x - 110 * d, a, b); q.x = lim(q.x + 110 * d, a, b); } } }
export const puesto = (s, f) => [gana(s, f) ? 1 : 0, f.vi, f.sal, -f.pc];

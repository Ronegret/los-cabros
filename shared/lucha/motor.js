// Motor de la lucha. Determinista: mismo estado y mismos botones dan siempre lo mismo, en el servidor y en cada navegador.
// Por eso guarda posiciones y velocidades enteras (centésimas de px), no usa azar, reloj ni funciones trigonométricas, y el estado se copia entero.
// Sirve para rebobinar: ver red.js. Alturas (y) positivas hacia arriba, con el suelo en 0.
import { BTN } from '../config.js';
import { CABROS, ACTO_DANO, IMPACTO, tiroDe } from './golpes.js';
import { ACTOS, CABROTITI } from '../super.js';
import { campos, mando, empieza, cambia, veloz, brinco, cadaTic, cursa, traga, ajusta, alcanza, antes, despues, vive } from './propios.js';
import { turnos, ayudas, caza, flojea, vidas, banca, MANTIENE, tiempoEquipo } from './parejas.js';
import { borde, cae as cayendo } from './plantas.js';
import { COSAS, PREMIOS, RITMO, dado, cualCae } from '../cosas.js';

export const MURO = 62000, SEPARA = 56000, INICIO = 11000; // paredes, distancia máxima entre los dos y salida
export const RONDAS = 2, TIEMPO = 99 * 60;
export const REMATE = 330; // tics para hacer el CABROTITI
const GRAV = 56, BUF = 9, KI = 10000, GUARDIA = 100, FOTO = 42;
// Parón de cada impacto: lo justo para notar el golpe sin que la pelea parezca atascada
const paron = (p, x = 0, muere = 0) => Math.min(muere ? 16 : 11, Math.max(3, Math.round(p * 0.62)) + x + (muere ? 6 : 0));
const ent = Math.trunc, c2 = v => Math.round(v * 100), lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const ESCALA = [100, 100, 100, 88, 76, 66, 57, 49, 42, 36, 31, 27, 24, 21, 19, 17, 15];
const LIBRE = new Set(['quieto', 'anda', 'cubre', 'gira']);

export const nuevo = (i, c) => ({ i, c, x: i ? INICIO : -INICIO, y: 0, vx: 0, vy: 0, f: i ? -1 : 1, e: 'quieto', t: 0, m: null, hp: CABROS[c].vida, rojo: CABROS[c].vida, ki: 0, gu: GUARDIA, hs: 0, st: 0, bA: 0, bE: 0, bD: 0, bJ: 0, bB: 0, bK: 0, pb: 0, b: 0, sa: 0, da: 0, gi: 0, co: 0, cx: 0, cd: 0, mu: 0, su: 0, la: 0, inv: 0, arm: 0, ar: 0, tn: CABROS[c].tragos || 1, du: 0, rap: 0, dob: 0, sin: 0, vic: 0, max: 0, dt: 0, emp: 0, ob: 0, pa: 0, pc: 0, en: 0, mr: 0, hc: 0, bC: 0, bR: 0, kd: 0, ag: 100, ...campos() });
// duo: los dos compañeros, si se pelea por parejas (una sola ronda, hasta que caigan los dos)
export const meta = s => (s.eq || s.corta ? 1 : RONDAS);
export function crea(c0, c1, sem = 1, duo = null, corta = 0, pl = 0) { return { corta, pl, pi: 0, baja: null, eq: duo && duo.map(banca), ay: duo && [null, null], sem: (sem | 0) || 1, prox: RITMO.primero, cs: [], hecho: 0, n: 0, fase: 'intro', ft: 0, reloj: duo ? tiempoEquipo(duo) : TIEMPO, ronda: 1, gana: -1, pausa: 0, lenta: 0, acto: null, a: [nuevo(0, c0), nuevo(1, c1)], pr: [], pid: 1 }; }
export const copia = s => ({ ...s, acto: s.acto && { ...s.acto }, baja: s.baja && { ...s.baja }, a: [{ ...s.a[0] }, { ...s.a[1] }], pr: s.pr.map(p => ({ ...p })), cs: s.cs.map(p => ({ ...p })), eq: s.eq && s.eq.map(p => ({ ...p })), ay: s.ay && s.ay.map(p => p && { ...p }) });
// Huella del estado para comprobar que servidor y navegador siguen iguales
export function huella(s) { let h = 7; const m = v => { h = (Math.imul(h, 31) + (v | 0)) | 0; }; m(s.reloj); m(s.ronda); m(s.pausa); for (const f of s.a) for (const k of ['x', 'y', 'vx', 'vy', 'hp', 'ki', 't', 'hs', 'st', 'cx', 'gu']) m(f[k]); for (const p of s.pr) { m(p.x); m(p.y); } for (const p of s.cs) { m(p.x); m(p.y); m(p.e); } if (s.eq) for (const i of [0, 1]) { m(s.eq[i].hp); m(s.eq[i].z?.hp); m(s.eq[i].rc); m(s.eq[i].ac); m(s.ay[i]?.x); m(s.ay[i]?.y); } m(s.pi); m(s.baja?.t); m(s.sem); return h; }

const viva = s => s.fase === 'lucha' || s.fase === 'remate'; // en el remate solo se mueve quien ha ganado
const cab = f => CABROS[f.c]; export const gol = f => cab(f).golpes[f.m];
export const entra = (f, e) => { f.e = e; f.t = 0; f.m = null; };
const enSuelo = f => f.y === 0;
const lado = (f, r) => (r.x === f.x ? f.f : r.x > f.x ? 1 : -1);

// Quién se resuelve primero va alternando: si los dos golpean en el mismo tic, no gana siempre el de la izquierda
const turno = s => (s.n & 1 ? s.a : [s.a[1], s.a[0]]);
export function paso(s, b0, b1, ev = []) {
  s.n++; let [p, q] = s.a; lee(p, mando(p, b0)); lee(q, mando(q, b1));
  if (s.fase === 'fin') { s.ft++; return ev; }
  if (s.acto) { acto(s, ev); return ev; }
  if (s.baja) { cayendo(s, MURO, ev); return ev; }
  if (s.pausa > 0) { s.pausa--; return ev; }
  if (s.lenta > 0) { s.lenta--; if (s.lenta % 3) return ev; }
  s.ft++;
  if (s.fase === 'intro') { if (s.ft === 1) ev.push({ t: 'ronda', n: s.ronda, x: s.ronda > 2 ? 1 : 0 }); if (s.ft >= (s.ronda === 1 ? 108 : 64)) { s.fase = 'lucha'; s.ft = 0; ev.push({ t: 'ya' }); } }
  if (s.eq) { turnos(s, ev); [p, q] = s.a; }
  for (const f of turno(s)) { if (f.hs > 0) { f.hs--; continue; } mueve(s, f, s.a[1 - f.i], ev); }
  tiros(s, ev); cosas(s, ev); if (borde(s, MURO, ev)) return ev; separa(s, ev);
  for (const f of turno(s)) if (f.e === 'golpe' && f.hs <= 0) pega(s, f, s.a[1 - f.i], ev);
  if (s.eq) ayudas(s, ev);
  if (s.fase === 'lucha') for (const f of s.a) if (f.hp <= 0 && !['vuela', 'tirado', 'preso'].includes(f.e)) desploma(f); // aguantó el golpe sin moverse, pero ya no le queda vida
  if (s.fase === 'lucha') {
    if (--s.reloj <= 0) { s.reloj = 0; ev.push({ t: 'tiempo' }); const a = vidas(s, 0), b = vidas(s, 1); acaba(s, a === b ? -1 : a > b ? 0 : 1, ev); }
    else if (cae0(s, p) || cae0(s, q)) { const g = !cae0(s, p) ? 0 : !cae0(s, q) ? 1 : -1; s.lenta = 45; ev.push({ t: 'ko', p: g < 0 ? 0 : 1 - g, x: s.a[g < 0 ? 0 : 1 - g].x, y: s.a[g < 0 ? 0 : 1 - g].y, s: 0 }); acaba(s, g, ev); }
  } else if (s.fase === 'remate') {
    const r = s.a[1 - s.gana]; if (r.e === 'vuela') { s.fase = 'ko'; s.ft = 30; } else if (s.ft > REMATE) { s.fase = 'ko'; s.ft = 40; r.e = 'vuela'; r.t = 0; r.m = null; r.y = 1; r.vy = 300; r.vx = -150 * r.f; r.su = 2; ev.push({ t: 'tarde', p: s.gana }); }
  } else if (s.fase === 'ko') {
    if (!s.hecho && s.gana >= 0 && s.a[s.gana].vic >= meta(s)) { // ha ganado el combate: el otro se levanta grogui y queda a su merced
      if (s.ft >= 100 && enSuelo(s.a[0]) && enSuelo(s.a[1])) { const f = s.a[s.gana], r = s.a[1 - s.gana]; s.hecho = 1; s.fase = 'remate'; s.ft = 0; s.lenta = 0; s.pr = []; entra(r, 'levanta'); r.vx = 0; r.hs = f.hs = 0; r.f = lado(r, f); f.bA = f.bE = f.bK = f.bD = f.bJ = 0; if (f.e === 'golpe') entra(f, 'quieto'); ev.push({ t: 'remate', p: f.i, q: r.i }); }
    } else if (s.ft > (s.hecho ? 380 : 200)) otra(s, ev); // con el combate ganado hay tiempo para el baile
  }
  return ev;
}

const desploma = f => { f.e = 'vuela'; f.t = 0; f.m = null; f.ar = f.du = 0; f.hs = 4; f.y = Math.max(1, f.y); f.vy = c2(6); f.vx = -c2(4) * f.f; f.su = f.mu = 2; };
const cae0 = (s, f) => f.hp <= 0 && !(s.eq && s.eq[f.i].hp > 0); // sin compañero que entre
function acaba(s, g, ev) { s.fase = 'ko'; s.ft = 0; s.gana = g; if (g >= 0) { s.a[g].vic++; if (s.a[g].hp === cab(s.a[g]).vida && (!s.eq || s.eq[g].hp === CABROS[s.eq[g].c].vida && (!s.eq[g].z || s.eq[g].z.hp === CABROS[s.eq[g].z.c].vida))) ev.push({ t: 'perfecto', p: g }); } }
function otra(s, ev) {
  const g = s.a.findIndex(f => f.vic >= meta(s)); if (g >= 0 || s.eq || s.ronda >= 5) { s.fase = 'fin'; s.ft = 0; s.gana = g >= 0 ? g : s.a[0].vic === s.a[1].vic ? -1 : s.a[0].vic > s.a[1].vic ? 0 : 1; ev.push({ t: 'fin', p: s.gana }); return; }
  s.a = s.a.map(f => ({ ...nuevo(f.i, f.c), ki: ent(f.ki / 2), vic: f.vic, max: f.max, dt: f.dt, pb: f.pb, b: f.b, ag: f.ag })); s.pr = []; s.ronda++; s.fase = 'intro'; s.ft = 0; s.reloj = TIEMPO; s.gana = -1; s.lenta = 0; s.cs = []; s.prox = RITMO.primero;
}

// Cada pulsación nueva se recuerda BUF tics (también durante el parón): si sale un poco antes de tiempo, no se pierde
function lee(f, b) {
  if ((b & 3) === 3) b &= ~3; const n = b & ~f.pb; f.pb = b; f.b = b;
  for (const [k, m] of [['bA', BTN.ATK], ['bE', BTN.SPEC], ['bD', BTN.DASH], ['bJ', BTN.JUMP], ['bB', BTN.BURLA], ['bK', BTN.PATADA]]) if (n & m) f[k] = BUF; else if (f[k] > 0 && f.hs <= 0) f[k]--;
  if (b & BTN.COMPA) { if (++f.hc === MANTIENE) f.bR = BUF * 2; } else { if (f.hc > 0 && f.hc < MANTIENE) f.bC = BUF * 2; else if (f.bC > 0) f.bC--; if (f.bR > 0) f.bR--; f.hc = 0; } if (f.hc > 200) f.hc = 200;
  // Parada: hacia delante justo antes del golpe. Machacar la dirección no vale
  if (f.pa > 0) f.pa--; if (f.pc > 0) f.pc--; if (n & (f.f > 0 ? BTN.R : BTN.L)) { if (!f.pc) f.pa = 8; f.pc = 22; }
}
const adel = f => !!(f.b & (f.f > 0 ? BTN.R : BTN.L)), atras = f => !!(f.b & (f.f > 0 ? BTN.L : BTN.R));
const cubierto = f => atras(f) || !!(f.b & BTN.D);
// Agachado para todo menos los golpes de arriba; de pie, todo menos los bajos; en el aire, todo
const para = (f, h) => cubierto(f) && (!enSuelo(f) || (f.b & BTN.D ? !h.alto : !h.bajo));

// ---------- Movimiento y decisiones ----------
export function golpe(s, f, m, ev) { f.e = 'golpe'; f.m = m; f.t = 0; empieza(s, f); f.gi = 0; f.co = 0; const g = gol(f); if (g.arm) f.ar = 1; ev.push({ t: 'golpe', p: f.i, k: m }); return true; }
const sello = f => (adel(f) ? 'pies' : atras(f) ? 'mano2' : 'cab');
const PIE = new Set(['p1', 'p2', 'p3', 'b2']), MANO = new Set(['g1', 'g2', 'g3', 'b1', 'agarre']); // el segundo botón puede llegar un pelo tarde
function elige(s, f, r, ev, or = 0, tras = null) { // or: orden del golpe que se cancela; 0 si está libre
  const G = cab(f).golpes, suelo = enSuelo(f), vale = m => G[m] && (G[m].or > or) && !!G[m].aire === !suelo;
  if (s.fase === 'remate' && f.bE > 0) { if (!suelo) return false; f.bE = 0; cabrotiti(s, f, r, ev); return true; }
  if (f.bA > 0 && f.bK <= 0 && !or) {
    if (f.ob) { f.bA = 0; return golpe(s, f, suelo ? 'tira' : 'tiraA', ev); }
    if (suelo && Math.abs(r.x - f.x) > 7000 && aMano(s, f)) { f.bA = 0; f.vx = 0; return golpe(s, f, 'coge', ev); }
  }
  if (f.bE > 0) {
    if (suelo && (f.b & BTN.U) && f.ki >= KI && or < 6) { f.bE = 0; f.ki = 0; golpe(s, f, 'super', ev); s.pausa = FOTO; ev.push({ t: 'cine', p: f.i }); return true; }
    if (suelo && (f.b & BTN.D) && !or && f.tn > 0) { f.bE = 0; return golpe(s, f, 'trago', ev); }
    let m = !suelo ? 'eA' : adel(f) ? 'ea' : atras(f) || f.b & BTN.U ? 'eb' : 'e'; if (f.sin && G.sin) m = !suelo ? 'a3' : m === 'e' && G.lata ? 'lata' : 'sin'; // sin la pesa, a puños
    if (m === 'e' && s.pr.some(p => p.p === f.i && p.on)) m = 'ea';
    m = cambia(s, f, r, m); if (vale(m)) { f.bE = 0; return golpe(s, f, m, ev); }
  }
  if (f.bA > 0 && f.bK > 0 && suelo) { const m = sello(f); if (vale(m)) { f.bA = f.bK = 0; return golpe(s, f, m, ev); } }
  if (f.bK > 0) {
    const b = f.b & BTN.D, m = suelo ? (f.e === 'corre' ? 'desliza' : f.b & BTN.U ? 'p3' : b ? (adel(f) || !vale('b2') ? 'abajo' : 'b2') : ['p1', 'p2', 'p3'].find(k => vale(k) && k !== tras)) : b || !vale('k1') ? 'k2' : 'k1';
    if (m && vale(m)) { f.bK = 0; return golpe(s, f, m, ev); }
  }
  if (f.bA > 0) {
    if (suelo && f.e === 'corre') { f.bA = 0; return golpe(s, f, 'hombro', ev); }
    if (suelo && !or && (adel(f) || atras(f)) && Math.abs(r.x - f.x) < 5200 && enSuelo(r) && r.inv <= 0 && ['quieto', 'anda', 'cubre', 'guarda', 'gira', 'golpe', 'dash', 'corre'].includes(r.e) && r.st < 3) { f.bA = 0; if (atras(f)) f.f = -f.f; return golpe(s, f, 'agarre', ev); }
    const cadena = suelo ? ['g1', 'g2', 'g3'] : ['a1', 'a2', 'a3'];
    const m = suelo && (f.b & BTN.U) ? 'lanza' : suelo && (f.b & BTN.D) ? (vale('b1') ? 'b1' : 'abajo') : cadena.find(k => G[k].or > or && k !== tras);
    if (m && vale(m)) { f.bA = 0; return golpe(s, f, m, ev); }
  }
  return false;
}
function salta(f, r, alto, ev) { const C = cab(f), d = f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0; entra(f, 'salto'); f.vy = c2(C.salto * (alto ? 1.42 : 1) * brinco(f)); f.vx = c2(C.avance) * d; f.y = 1; f.bJ = 0; ev.push({ t: 'salto', p: f.i, n: alto ? 3 : 1, x: f.x, y: 0 }); }

// Quitárselo de encima en mitad de una paliza: puño y patada a la vez, a cambio de media barra
const QUITA = 5000;
function quita(s, f, r, ev) {
  f.ki -= QUITA; f.bA = f.bK = 0; f.cx = f.mu = f.su = f.la = 0; r.cd = 0; f.hs = 0; f.st = 0; f.inv = 26; f.vx = 0; if (enSuelo(f)) entra(f, 'quieto'); else { entra(f, 'salto'); f.vy = Math.max(f.vy, 300); }
  if (Math.abs(r.x - f.x) < 15000 && Math.abs(r.y - f.y) < 14000 && !['tirado', 'levanta', 'preso'].includes(r.e)) { r.m = null; r.e = 'vuela'; r.t = 0; r.y = Math.max(1, r.y); r.vy = c2(5); r.vx = c2(9) * (r.x >= f.x ? 1 : -1); r.hs = 4; r.inv = Math.max(r.inv, 12); r.su = 2; r.mu = 2; }
  ev.push({ t: 'quita', p: f.i, x: f.x, y: f.y + 5000 });
}

function rueda(f, ev) { entra(f, 'rueda'); ev.push({ t: 'rueda', p: f.i, x: f.x, y: 0 }); }

export function mueve(s, f, r, ev) {
  const C = cab(f), lucha = s.fase === 'lucha' || (s.fase === 'remate' && f.i === s.gana), vel = ent((f.rap > 0 ? 125 : f.rap < 0 ? 82 : 100) * veloz(f) / 100); f.t++;
  if (f.inv > 0) f.inv--; if (f.rap > 0) { if (--f.rap === 0 && C.trago.baja) f.rap = -C.trago.baja; } else if (f.rap < 0) f.rap++; if (f.dob > 0) f.dob--;
  if (f.gu < GUARDIA && f.e !== 'guarda' && s.n % 6 === 0) f.gu++;
  if (lucha && f.ki < KI && s.n % 6 === 0) f.ki = Math.min(KI, f.ki + 12);
  if (!['dano', 'vuela', 'tirado', 'guarda', 'preso'].includes(f.e) && f.cx && !f.mt) { f.cx = f.mu = f.su = f.la = 0; r.cd = r.en = 0; }
  if (s.fase === 'remate' && !lucha) { f.bA = f.bE = f.bK = f.bD = f.bJ = f.bB = f.b = 0; if (f.e === 'quieto') { entra(f, 'mareo'); f.st = 999; } }
  if (f.ob && ['dano', 'vuela', 'mareo', 'preso', 'tirado'].includes(f.e)) suelta(s, f);
  cadaTic(s, f, ev);
  if (lucha && f.cx > 1 && f.bA > 5 && f.bK > 5 && f.ki >= QUITA && f.hp > 0 && ['dano', 'vuela'].includes(f.e)) { quita(s, f, r, ev); return; }
  switch (f.e) {
    case 'quieto': case 'anda': case 'cubre': case 'gira': {
      const d = lado(f, r); if (d !== f.f) { f.f = d; entra(f, 'gira'); } if (f.e === 'gira' && f.t > 6) entra(f, 'quieto');
      if (s.fase === 'ko' && f.i === s.gana && !f.ayu && s.ft > 70 && (s.hecho || f.vic < meta(s))) { entra(f, 'victoria'); f.vx = 0; ev.push({ t: 'gana', p: f.i }); break; }
      if (!lucha) { f.vx = ent(f.vx * 0.7); if (f.e !== 'quieto') entra(f, 'quieto'); f.bA = f.bE = 0; break; }
      if (elige(s, f, r, ev)) { f.vx = 0; break; }
      if (f.bB > 0) { f.bB = 0; f.vx = 0; golpe(s, f, 'burla', ev); break; }
      if (f.bD > 0) { f.bD = 0; if (f.b & BTN.D && !atras(f)) { rueda(f, ev); break; } const at = atras(f); entra(f, at ? 'atras' : 'dash'); ev.push({ t: 'dash', p: f.i, k: at ? 1 : 0, x: f.x, y: 0 }); break; }
      if (f.bJ > 0) { salta(f, r, 0, ev); break; }
      if (f.b & BTN.D) { if (f.e !== 'cubre') entra(f, 'cubre'); f.vx = 0; break; }
      const w = adel(f) ? C.anda : atras(f) ? -C.atras : 0; f.vx = ent(c2(w) * f.f * vel / 100); if (w && f.e !== 'anda') entra(f, 'anda'); if (!w && f.e !== 'quieto' && f.e !== 'gira') entra(f, 'quieto'); break;
    }
    case 'dash': f.vx = ent(c2(C.corre) * f.f * vel / 100 * (f.t < 12 ? 1 : 0.5)); if (f.t > 3) { if (elige(s, f, r, ev)) break; if (f.bJ > 0) { salta(f, r, 0, ev); f.vx = ent(c2(C.avance) * f.f * 1.35); break; } } if (f.t > 14) entra(f, adel(f) ? 'corre' : 'quieto'); break;
    case 'corre': // mientras se siga hacia delante
      f.vx = ent(c2(C.corre) * f.f * vel * 0.8 / 100); if (!lucha || !adel(f)) { entra(f, 'quieto'); break; } if (elige(s, f, r, ev)) break;
      if (f.bD > 0 || f.b & BTN.D) { f.bD = 0; rueda(f, ev); break; } if (f.bJ > 0) { salta(f, r, 0, ev); f.vx = ent(c2(C.avance) * f.f * 1.6); break; } if (Math.sign(r.x - f.x) === -f.f) entra(f, 'quieto'); break;
    case 'rueda': { // por debajo de los golpes y a través del rival; al levantarse se le puede pillar
      if (f.t > 3 && f.t < 18) f.inv = Math.max(f.inv, 2); f.vx = f.t < 20 ? ent(c2(7.2) * f.f * vel / 100) : ent(f.vx * 0.72); if (f.t > 28) entra(f, 'quieto'); break;
    }
    case 'atras': if (f.t === 1) { f.vx = -c2(C.corre) * f.f; f.inv = 7; } else f.vx = ent(f.vx * 0.91); if (f.t > 18) entra(f, 'quieto'); break;
    case 'salto': {
      if (lucha && f.t > 2 && elige(s, f, r, ev)) break;
      if (f.bJ > 0 && !f.mr && f.t > 3 && Math.abs(f.x) > MURO - 1500) { const d = -Math.sign(f.x); f.mr = 1; f.bJ = 0; f.sa = f.da = 0; f.vy = c2(C.salto * 0.95); f.vx = c2(C.avance * 1.7) * d; f.f = d; f.t = 0; ev.push({ t: 'salto', p: f.i, n: 4, x: f.x, y: f.y }); }
      if (f.bJ > 0 && !f.sa && f.t > 6) { f.sa = 1; f.bJ = 0; const d = f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0; f.vy = c2(C.salto * 0.86); f.vx = c2(C.avance) * d; f.t = 0; ev.push({ t: 'salto', p: f.i, n: 2, x: f.x, y: f.y }); }
      if (f.bD > 0 && !f.da) { f.bD = 0; f.da = 1; const d = f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : f.f; f.vx = c2(C.corre) * d; f.vy = 160; f.t = 0; ev.push({ t: 'dash', p: f.i, k: 2, x: f.x, y: f.y }); }
      f.vx += d2(f) * 9; f.vx = lim(f.vx, -c2(C.corre), c2(C.corre)); break;
    }
    case 'aterriza': f.vx = ent(f.vx * 0.5); if (f.t > f.st) entra(f, 'quieto'); break;
    case 'golpe': curso(s, f, r, ev); break;
    case 'dano': f.vx = ent(f.vx * 0.86); if (f.t >= f.st) { entra(f, 'quieto'); f.st = 0; } break;
    case 'mareo': f.vx = 0; if (f.t >= f.st) { entra(f, 'quieto'); f.st = 0; f.gu = GUARDIA; } break;
    case 'guarda':
      f.vx = ent(f.vx * 0.84);
      if (f.bD > 0 && enSuelo(f)) { f.bD = 0; r.vx = -c2(9) * (r.f || 1); r.hs = Math.min(r.hs, 2); if (enSuelo(r)) r.emp = 14; ev.push({ t: 'empuja', p: f.i, x: f.x + f.f * 2600, y: 5000 }); }
      if (f.bE > 0 && f.ki >= 5000 && enSuelo(f)) { f.bE = 0; f.ki -= 5000; f.st = 0; golpe(s, f, 'contra', ev); ev.push({ t: 'contra', p: f.i }); break; }
      if (f.t >= f.st) { f.st = 0; entra(f, enSuelo(f) ? 'quieto' : 'salto'); } break;
    case 'preso': break;
    case 'vuela': break;
    case 'tirado': f.vx = ent(f.vx * 0.8); f.inv = 2; if (f.hp <= 0) break; if (f.t > (f.b & 19 || f.bA || f.bK ? 6 : 18)) { const d = f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0; entra(f, 'levanta'); f.vx = c2(5.5) * d; f.inv = 20; } break;
    case 'levanta': f.vx = ent(f.vx * 0.93); if (f.t > 13) { entra(f, 'quieto'); f.inv = 5; } break;
    case 'victoria': break;
    default: entra(f, 'quieto');
  }
  // Empuje recibido por "quítate de encima"
  if (f.emp > 0) { f.emp--; f.vx = -c2(7) * f.f; }
  if (f.y > 0 || f.vy > 0) {
    if (!(f.e === 'golpe' && gol(f).cae && f.t <= gol(f).cae.en)) f.vy -= f.e === 'vuela' ? GRAV - 6 + Math.min(18, f.cx) : GRAV; f.vy = Math.max(f.vy, -1600);
    f.y += f.vy; if (f.y <= 0) cae(s, f, r, ev);
  }
  f.x += enHumo(s, f) ? ent(f.vx * 0.58) : f.vx;
}
const d2 = f => (f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0);

function cae(s, f, r, ev) {
  const v = f.vy; f.y = 0; f.vy = 0; f.sa = f.da = f.mr = 0;
  if (f.e === 'vuela') {
    if (f.su === 1) { f.su = 2; f.y = 1; f.vy = c2(8.6); f.vx = ent(f.vx * 0.6); f.hs = 4; ev.push({ t: 'rebota', p: f.i, x: f.x, y: 0 }); return; }
    entra(f, 'tirado'); f.inv = 2; ev.push({ t: 'cae', p: f.i, x: f.x, y: 0, v: -v }); return;
  }
  if (f.e === 'preso') return;
  if (f.e === 'golpe') { const g = gol(f); if (g.fin || g.cae) { f.t = Math.max(f.t, g.i + g.a); f.vx = 0; f.inv = 0; ev.push({ t: 'planta', p: f.i, x: f.x, y: 0 }); return; } f.st = f.co ? 3 : 6; entra(f, 'aterriza'); return; }
  if (f.e === 'guarda') return;
  entra(f, 'aterriza'); f.st = 3; ev.push({ t: 'posa', p: f.i, x: f.x, y: 0 });
}

function curso(s, f, r, ev) {
  const g = gol(f), fin = g.i + g.a + g.r;
  if (f.m === 'trago' && f.t === 24) { const T = cab(f).trago; f.tn--; f.ki = Math.min(KI, f.ki + T.ki * 100); f.hp = Math.min(f.rojo, f.hp + 140); if (T.duro) f.du = 1; if (T.rap) f.rap = T.rap; if (T.doble) f.dob = T.doble; ev.push({ t: 'trago', p: f.i }); traga(s, f, T, ev); if (f.e !== 'golpe') return; }
  if (f.m === 'coge' && f.t === 5) { const p = aMano(s, f); if (p && COSAS[p.k].que === 'cura') { p.fin = 1; const m = cab(f).vida; f.hp = Math.min(m, f.hp + ent(m * COSAS[p.k].cura / 100)); f.rojo = Math.max(f.rojo, f.hp); ev.push({ t: 'premio', p: f.i, k: 'vida' }); } else if (p) { p.e = 2; p.p = f.i; p.t = 0; f.ob = p.id; ev.push({ t: 'coge', p: f.i, k: p.k, x: p.x, y: p.y }); } }
  if ((f.m === 'tira' || f.m === 'tiraA') && f.t === g.i && f.ob) { const p = s.cs.find(p => p.id === f.ob), T = COSAS[p.k]; f.ob = 0; Object.assign(p, { e: 3, t: 0, y: f.y + 7000, x: f.x + f.f * 2400, vx: c2(f.b & BTN.U ? T.vx * 0.7 : T.vx) * f.f, vy: f.m === 'tiraA' ? c2(-2) : c2(f.b & BTN.U ? T.alta : T.vy) }); ev.push({ t: 'lanza', p: f.i, k: p.k }); }
  if (f.m === 'burla' && f.t === 60) f.ki = Math.min(KI, f.ki + 1200);
  if (g.inv && f.t < g.inv[1]) f.inv = Math.max(f.inv, 1);
  if (g.arm) { if (f.t === g.arm[1]) f.ar = 0; }
  if (g.mov) { let v = null; for (const m of g.mov) if (f.t >= m[0]) v = m; if (v) { if (v[2]) { if (f.t === v[0]) { f.vx = c2(v[1]) * f.f; f.vy = c2(v[2]); f.y = 1; } } else f.vx = c2(v[1]) * f.f; } } else if (enSuelo(f) && !g.cae) f.vx = ent(f.vx * 0.8);
  if (g.cae) { if (f.t < g.cae.en) { f.vx = ent(f.vx * 0.8); f.vy = 0; } else if (f.t === g.cae.en) { f.vx = c2(g.cae.vx) * f.f; f.vy = c2(g.cae.vy); } if (f.y > 0 && f.t >= g.i + g.a - 1) f.t = g.i + g.a - 1; }
  if (g.fin && f.y > 0 && f.t >= g.i + g.a - 1) f.t = g.i + g.a - 1;
  cursa(s, f, r, g, ev); if (f.m === 'chispa' && f.t === 0) return;
  if (g.tiro && f.t === g.tiro.en) echa(s, f, g.tiro, ev);
  if (f.m === 'trago' && f.t > 26 && f.bE > 0 && cab(f).golpes.lata) { f.bE = 0; golpe(s, f, 'lata', ev); return; } // la lata vacía, a la cabeza
  if (f.t < 5 && !f.co && enSuelo(f) && (MANO.has(f.m) ? f.bK > 5 : PIE.has(f.m) && f.bA > 5)) { f.bA = f.bK = 0; golpe(s, f, sello(f), ev); return; }
  // Cadena: solo si el golpe ha tocado algo
  if (f.co && viva(s)) {
    if (g.lanza && f.co === 1 && (f.bJ > 0 || f.bA > 0 || f.bK > 0) && f.t > g.i + 2) { f.bA = f.bJ = f.bK = 0; entra(f, 'salto'); f.vy = Math.max(c2(12.5), ent(r.vy * 0.94) + 160); f.y = 1; f.vx = ent((r.x - f.x - f.f * 3400) / 16); f.sa = 0; ev.push({ t: 'salto', p: f.i, n: 3, x: f.x, y: 0 }); return; }
    // Enganche: tras tocar con un golpe del suelo, Correr persigue al rival y deja empezar otra cadena (una vez por combo), y Saltar sigue por el aire
    if (g.or < 5 && enSuelo(f) && !g.aire && !g.lanza) {
      if (f.bD > 0 && !f.en && !atras(f)) { f.bD = 0; f.en = 1; entra(f, 'dash'); f.t = 2; ev.push({ t: 'engancha', p: f.i, x: f.x, y: 0 }); return; }
      if (f.bJ > 0) { salta(f, r, 0, ev); return; }
    }
    if (elige(s, f, r, ev, g.or, f.m)) return;
  }
  // Los golpes flojos que fallan se recogen con otra acción: el cabro no se queda clavado
  if (viva(s) && !f.co && enSuelo(f) && g.or < 2 && g.gs[0]?.peso === 0 && f.t >= g.i + g.a + 4) {
    if (f.bJ > 0) { salta(f, r, 0, ev); return; } if (f.bD > 0) { const at = atras(f); f.bD = 0; entra(f, at ? 'atras' : 'dash'); ev.push({ t: 'dash', p: f.i, k: at ? 1 : 0, x: f.x, y: 0 }); return; } if (elige(s, f, r, ev, 0, f.m)) return;
  }
  if (f.t >= fin) { if (g.echa) { entra(f, 'tirado'); f.vx = 0; } else if (enSuelo(f)) { if (f.b & BTN.D && viva(s)) { entra(f, 'cubre'); f.t = 9; } else entra(f, 'quieto'); } else entra(f, 'salto'); }
}

// Suelta un proyectil. Con varios, sale uno al azar, y dos si acaba de beber
export function echa(s, f, Q, ev) {
  const V = Q.varios, v = V ? dado(s, V.length) : 0; for (let j = 0; j < (V && f.dob > 0 ? 2 : 1); j++) {
    const n = V ? (v + j) % V.length : 0, T = V ? V[n] : Q, mios = s.pr.filter(p => p.p === f.i && p.k === T.k); if (T.zona && mios.length) continue; if (T.max && mios.length >= T.max) mios[0].fin = 1;
    s.pr.push({ id: s.pid++, p: f.i, c: f.c, m: f.m, v: n, k: T.k, x: lim(f.x + (Q.x ?? T.x) * 100 * f.f, -MURO, MURO), y: f.y + T.y * 100, vx: ent(c2(T.vx) * (j ? 0.7 : 1)) * f.f, vy: c2(T.vy + j * 2.6), t: 0, on: T.zona ? 0 : 1, q: T.zona ? 1 : 0, u: 0 }); if (T.queda) f.sin = 1; ev.push({ t: 'tira', p: f.i, k: T.k });
  }
}
// El humo de Toño frena lo que uno se mueve por su cuenta
const FRENA = new Set(['anda', 'dash', 'corre', 'rueda', 'atras', 'salto', 'golpe']);
const enHumo = (s, f) => FRENA.has(f.e) && s.pr.some(p => p.k === 'humo' && p.p !== f.i && p.t > 10 && Math.abs(p.x - f.x) < 10500 && f.y < 13000);

// ---------- Golpes ----------
const BAJO = { abajo: 64, b1: 64, b2: 64, desliza: 48 }; // golpes que se dan agachado
export const cuerpo = f => { const C = cab(f), w = C.ancho * 100, h = (f.e === 'cubre' ? 66 : f.e === 'rueda' ? 44 : f.e === 'golpe' && BAJO[f.m] || (f.y > 0 ? 88 : C.alto)) * 100; return [f.x - w, f.x + w, f.y + (f.y > 0 ? 600 : 0), f.y + h]; };
export const caja = (f, c) => { const a = f.x + c[0] * 100 * f.f, b = f.x + c[1] * 100 * f.f; return [Math.min(a, b), Math.max(a, b), f.y + c[2] * 100, f.y + c[3] * 100]; };
export const cruza = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
const punto = (a, b) => [ent((Math.max(a[0], b[0]) + Math.min(a[1], b[1])) / 2), ent((Math.max(a[2], b[2]) + Math.min(a[3], b[3])) / 2)];

export function pega(s, f, r, ev) {
  const g = gol(f); if (!viva(s) || (s.fase === 'remate' && f.i !== s.gana)) return; toca(s, f, g, ev); if (s.eq) caza(s, f, g, ev);
  for (let i = 0; i < g.gs.length; i++) {
    const h = g.gs[i]; if (f.gi & (1 << i) || f.t < h.t || f.t >= h.t + h.a) continue;
    const A = caja(f, alcanza(f, h)), B = cuerpo(r); if (!cruza(A, B)) continue;
    if (h.agarre && (!enSuelo(r) || ['dano', 'vuela', 'tirado'].includes(r.e))) continue;
    const [x, y] = punto(A, B), z = golpea(s, f, r, h, x, y, ev, 0); if (!z) continue;
    f.gi |= 1 << i; f.co = f.co === 1 ? 1 : z; return;
  }
}

// Devuelve 0 si no cuenta, 1 si entra y 2 si se cubre
const TOPE = 10; // a partir de aquí, un golpe en el suelo lo manda por los aires: ninguna cadena lo deja clavado de pie
export function golpea(s, f, r, h, x, y, ev, tiro) {
  if (r.inv > 0 || r.e === 'tirado' || r.e === 'victoria' || (r.hp <= 0 && s.fase === 'lucha')) return 0; // a quien ya ha caído no se le sigue pegando
  const otro = antes(s, f, r, h, x, y, ev, tiro); if (otro !== undefined) return otro; h = ajusta(f, r, h); if (f.ayu) h = flojea(h);
  const d = tiro || lado(f, r), aire = !enSuelo(r), libre = LIBRE.has(r.e) || r.e === 'guarda' || (r.e === 'salto' && atras(r)) || (r.e === 'aterriza');
  if (r.pa > 0 && !h.agarre && !h.super && !h.trampa && enSuelo(r) && ['quieto', 'anda'].includes(r.e)) { // parada: ni daño ni empujón, y el que pega se queda vendido
    r.pa = r.pc = 0; r.f = -d; entra(r, 'quieto'); r.hs = 4; r.vx = 0; r.inv = 6; r.ki = Math.min(KI, r.ki + 900); if (!tiro) { f.hs = 6; if (enSuelo(f)) { entra(f, 'dano'); f.st = 24; f.vx = -c2(2) * d; } else { entra(f, 'salto'); f.vy = 380; f.vx = -c2(3) * d; } }
    ev.push({ t: 'parada', p: r.i, q: f.i, x, y }); return 2;
  }
  if (h.agarre) { // el otro se suelta si pulsa golpe a la vez
    if (r.e === 'golpe' && r.m === 'agarre' || r.bA > 5) { for (const q of s.a) { entra(q, 'dano'); q.st = 16; q.vx = -c2(6) * (q === f ? d : -d); q.hs = 5; } ev.push({ t: 'suelta', x, y }); return 2; }
  } else if (libre && !h.trampa && para(r, h)) {
    r.f = -d; const P = Math.max(3, paron(h.p) - 2); r.e = 'guarda'; r.t = 0; r.m = null; r.st = h.cu; r.hs = P; if (!tiro) f.hs = P; empuja(f, r, h.em * 1.15, d, tiro); r.vy = aire ? 150 : 0; r.gu -= h.g || 0;
    if (h.ch) { const q = Math.max(2, flojo(s, f, h.super ? 60 : Math.max(4, h.d / 9))); r.hp = Math.max(1, r.hp - q); r.rojo = Math.max(r.hp, r.rojo - ent(q / 2)); }
    f.ki = Math.min(KI, f.ki + 120); r.ki = Math.min(KI, r.ki + 160);
    if (r.gu <= 0) { r.gu = 0; if (!aire) { entra(r, 'mareo'); r.st = 62; } ev.push({ t: 'rota', p: r.i, x, y }); }
    ev.push({ t: 'cubre', p: f.i, q: r.i, x, y, g: h.peso, f: d }); if (h.super) ev.push({ t: 'falla', p: f.i, c: 1 }); return 2;
  }
  if (h.super) { // acierta: empieza el acto
    if (r.y > 0) { r.y = 0; r.vy = 0; } s.acto = { p: f.i, t: 0, n: 0 }; if (s.eq) s.ay = [null, null]; for (const q of s.a) { q.hs = 0; q.vx = q.vy = 0; q.y = 0; } r.cx++; f.cd = r.cx; entra(r, 'preso'); f.co = 1; s.pr = s.pr.filter(p => p.p === f.i && p.q); ev.push({ t: 'acto', p: f.i, q: r.i, n: r.cx - 1 }); return 1;
  }
  if (r.ar > 0 || (r.du && r.e === 'golpe')) { if (r.ar > 0) r.ar--; else r.du = 0; resta(s, r, f, ent(h.d * 0.6)); r.hs = f.hs = paron(h.p); ev.push({ t: 'aguanta', p: r.i, x, y }); return 1; }
  const contra = r.e === 'golpe' && !r.co ? 1 : 0, abre = libre && !aire && cubierto(r) ? (h.bajo ? 1 : 2) : 0;
  r.cx++; r.cd = 0; f.cd = r.cx; f.max = Math.max(f.max, r.cx); const k = ESCALA[Math.min(ESCALA.length - 1, r.cx - 1)];
  let q = Math.max(1, ent(h.d * k * (contra ? 120 : 100) / 10000)); q = resta(s, r, f, q); f.dt += q;
  const gan = Math.max(40, ent(h.d * 11 * k / 100)); f.ki = Math.min(KI, f.ki + gan); r.ki = Math.min(KI, r.ki + ent(h.d * 6));
  const muere = r.hp <= 0, P = paron(h.p, contra ? 2 : 0, muere); r.hs = P; if (!tiro) f.hs = P; r.f = -d;
  const pesa = 1 / cab(r).peso, sale = h.vy || aire || muere || r.cx >= TOPE; r.m = null; r.t = 0; r.ar = 0;
  if (h.pared && !r.mu) r.mu = 1; if (h.suelo && aire && !r.su) r.su = 1;
  if (sale) {
    r.e = 'vuela'; let vy = h.vy ?? 3.4; if (r.cx >= TOPE && !aire) { vy = Math.max(vy, 5.5); r.su = r.mu = 2; } if (muere) vy = Math.max(vy, 7.5); if (h.lanza) { if (r.la) vy *= 0.6; r.la = 1; } if (h.vy < 0 && !aire) vy = 5; r.vy = c2(vy * (vy > 0 ? pesa : 1)); if (r.y === 0) r.y = 1; r.vx = c2(h.em * (muere ? 1.2 : 1)) * d;
    if (!tiro && !enSuelo(f) && h.vy > 0) { f.vy = Math.max(f.vy, r.vy - 60); f.vx = ent((r.x - f.x - f.f * 3200) / 14); } // en el aire van juntos
    if (r.cx >= 22) r.inv = 60; // nadie pega para siempre
  } else { r.e = 'dano'; r.st = Math.max(9, h.at + (contra ? 5 : 0) - ent(Math.max(0, r.cx - 5) * 1.5)); empuja(f, r, h.em, d, tiro); }
  if (h.agarre) f.f = d;
  ev.push({ t: 'da', p: f.i, q: r.i, x, y, d: q, g: h.peso, n: r.cx, f: d, c: contra, a: h.agarre ? 1 : 0, l: h.lanza ? 1 : 0, u: muere ? 1 : 0, v: abre }); despues(s, f, r, h, d, ev); return 1;
}
// Lo que quita de verdad un golpe de f: el impacto general del duelo y la fuerza de cada cabro. Devuelve lo que ha restado
export const flojo = (s, f, q) => ent(q * IMPACTO[s.eq ? s.eq[0].z ? 2 : 1 : 0] * cab(f).fuerza / 10000);
function resta(s, r, f, q) { q = Math.max(1, flojo(s, f, q)); if (r.ag !== 100) q = Math.max(1, ent(q * 100 / r.ag)); r.hp = Math.max(0, r.hp - q); r.rojo = Math.max(r.hp, r.rojo - ent(q * 0.4)); return q; }
// Contra la pared retrocede el que pega
function empuja(f, r, v, d, tiro) { const pared = Math.abs(r.x) > MURO - 2600 && Math.sign(r.x) === d; if (pared && !tiro) { f.vx = -c2(v) * d; f.emp = 0; f.x -= c2(Math.min(12, v * 2.4)) * d; r.vx = 0; } else r.vx = c2(v) * d; }

// ---------- CABROTITI ----------
function cabrotiti(s, f, r, ev) { s.acto = { p: f.i, t: 0, n: 0, c: 1 }; f.f = lado(f, r); r.f = -f.f; for (const q of s.a) { q.hs = 0; q.vx = q.vy = 0; q.y = 0; } if (f.ob) suelta(s, f); entra(f, 'quieto'); entra(r, 'preso'); ev.push({ t: 'cabrotiti', p: f.i, q: r.i }); }

// ---------- Súper: el acto ----------
function acto(s, ev) {
  if (s.acto.c) { // el remate no quita vida: dura lo que dura su escena
    const A = s.acto, f = s.a[A.p], r = s.a[1 - A.p]; if (++A.t < CABROTITI[f.c] * 0.06) return;
    s.acto = null; r.x = lim(f.x + f.f * 9000, -MURO, MURO); f.x = lim(r.x - f.f * 9000, -MURO, MURO); entra(r, 'tirado'); r.t = 60; r.hp = r.rojo = 0; entra(f, 'quieto'); s.fase = 'ko'; s.ft = 60; ev.push({ t: 'fincabro', p: f.i, q: r.i }); return;
  }
  const A = s.acto, f = s.a[A.p], r = s.a[1 - A.p], T = ACTOS[f.c]; A.t++;
  while (A.n < T.length && A.t >= Math.round(T[A.n] * 0.06)) {
    const u = A.n === T.length - 1, q = u ? ACTO_DANO / 2 : ent(ACTO_DANO / 2 / (T.length - 1)), k = Math.max(45, ESCALA[Math.min(16, Math.max(0, r.cx - T.length))]); f.dt += resta(s, r, f, ent(q * k / 100)); r.cx++; f.max = Math.max(f.max, r.cx); A.n++;
    if (u) { s.acto = null; f.m = null; f.f = lado(f, r); f.x = lim(r.x - f.f * 7000, -MURO, MURO); entra(f, 'aterriza'); f.st = 24; r.e = 'vuela'; r.t = 0; r.y = 1; r.vy = c2(9.5); r.vx = c2(6.5) * f.f; r.su = 2; r.mu = 2; r.f = -f.f; r.hs = 8; ev.push({ t: 'finacto', p: f.i, q: r.i, u: r.hp <= 0 ? 1 : 0 }); return; }
  }
}

// ---------- Proyectiles ----------
function tiros(s, ev) {
  for (const p of s.pr) {
    const f = s.a[p.p], r = s.a[1 - p.p], T = tiroDe(p); if (p.hs > 0) { p.hs--; continue; } p.t++;
    if (T.propio) { vive(s, p, T, ev); continue; }
    if (!p.q) { p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; if (p.y <= T.r * 100 && T.gr) { p.y = T.r * 100; if (T.queda) { p.vy = p.on && p.vy < -300 ? ent(-p.vy * 0.3) : 0; p.vx = ent(p.vx * 0.55); if (p.on !== 0) ev.push({ t: 'clava', p: p.p, x: p.x, y: 0 }); p.on = 0; if (!p.vy) { p.q = 1; p.t = 0; } } else if (T.bota && p.u < T.bota) { p.u++; p.vy = c2(6.6 - p.u * 0.7); ev.push({ t: 'bota', k: p.k, x: p.x, y: 0 }); } else if (T.rueda) p.vy = 0; else if (T.trampa) { p.q = 1; p.on = 0; p.t = 0; p.vx = p.vy = 0; ev.push({ t: 'bota', k: p.k, x: p.x, y: 0 }); } else p.fin = 1; } }
    if (Math.abs(p.x) > MURO + (T.queda ? 0 : 6000)) { if (T.queda) { p.x = lim(p.x, -MURO, MURO); p.vx = ent(-p.vx * 0.4); } else p.fin = 1; }
    if (p.on && s.fase === 'lucha' && f.hs >= 0) { const R = T.r * 100, B = cuerpo(r), A = [p.x - R, p.x + R, p.y - R, p.y + R]; if (cruza(A, B)) { const z = golpea(s, f, r, { ...T, vy: T.vyg }, ...punto(A, B), ev, p.vx > 0 ? 1 : -1); if (z) { if (f.m === p.m && f.e === 'golpe') f.co = z; if (T.queda) { p.on = 0; p.vx = ent(-p.vx * 0.22); p.vy = 380; p.hs = 6; } else p.fin = 1; } } }
    if (T.trampa && p.q && s.fase === 'lucha') for (const z of turno(s)) { // el primero que la pisa; a su dueño, pasado un segundo y a mitad de daño
      if (z.y > 0 || Math.abs(z.x - p.x) > 3000 || (z === f && p.t < 60) || ['tirado', 'levanta', 'vuela', 'dano', 'preso', 'mareo', 'guarda'].includes(z.e)) continue;
      if (golpea(s, s.a[1 - z.i], z, { ...T, d: z === f ? T.d / 2 : T.d, vy: T.vyg, trampa: 1 }, p.x, 1200, ev, z.vx > 0 ? 1 : -1)) { p.fin = 1; ev.push({ t: 'pisa', p: z.i, x: p.x, y: 0 }); break; }
    }
    if (T.queda && !p.on && p.t > 14 && Math.abs(f.x - p.x) < 3600 && f.y < 5000 && f.e !== 'vuela' && f.e !== 'tirado') { p.fin = 1; f.sin = 0; ev.push({ t: 'recoge', p: p.p, x: p.x, y: p.y }); }
    if (p.t > T.vida && !p.fin) { p.fin = 1; if (T.queda) { f.sin = 0; ev.push({ t: 'recoge', p: p.p, x: f.x, y: 5000 }); } }
  }
  for (const p of s.pr) for (const q of s.pr) if (p.p < q.p && p.on && q.on && !tiroDe(p).pasa && !tiroDe(q).pasa && !p.fin && !q.fin && Math.abs(p.x - q.x) < 3200 && Math.abs(p.y - q.y) < 3200) { ev.push({ t: 'choque', x: ent((p.x + q.x) / 2), y: ent((p.y + q.y) / 2) }); for (const z of [p, q]) { if (tiroDe(z).queda) { z.on = 0; z.vx = ent(-z.vx * 0.3); z.vy = 400; } else z.fin = 1; } }
  if (s.pr.some(p => p.fin)) s.pr = s.pr.filter(p => !p.fin);
}

// ---------- Objetos que se recogen y se tiran ----------
// e: 0 cayendo del techo, 1 en el suelo, 2 en la mano, 3 volando o rodando, 4 trampa puesta. p: quién lo lleva o lo ha tirado
const aMano = (s, f) => s.cs.find(p => p.e === 1 && Math.abs(p.x - f.x) < 4200);
const pon = (s, k, x, y, vy) => { const p = { id: s.pid++, k, x, y, vx: 0, vy, e: 0, t: 0, p: -1, u: 0 }; s.cs.push(p); return p; };
export function suelta(s, f) { const p = s.cs.find(p => p.id === f.ob); f.ob = 0; if (p) Object.assign(p, { e: 0, t: 0, x: f.x, y: f.y + 5000, vx: -f.f * 120, vy: 500 }); }
function rompe(s, p, f, ev) { // la caja sorpresa se abre: sale otra cosa o un premio para quien la rompe
  p.fin = 1; ev.push({ t: 'rompe', k: p.k, x: p.x, y: p.y }); if (COSAS[p.k].que !== 'sorpresa') return;
  const g = PREMIOS[dado(s, PREMIOS.length)]; if (COSAS[g.k]) { const q = pon(s, g.k, p.x, p.y, 800); q.vx = p.x > 0 ? -90 : 90; return; }
  if (g.k === 'vida') { const m = cab(f).vida; f.hp = Math.min(m, f.hp + ent(m * g.v / 100)); f.rojo = Math.max(f.rojo, f.hp); } else f.ki = Math.min(KI, f.ki + g.v * 100); ev.push({ t: 'premio', p: f.i, k: g.k });
}
// Un golpe alcanza un objeto: lo que venía volando se devuelve, el barril parado sale rodando y la caja sorpresa se abre
function toca(s, f, g, ev) {
  for (const h of g.gs) { if (f.t < h.t || f.t >= h.t + h.a) continue; const A = caja(f, h.caja);
    for (const p of s.cs) { const T = COSAS[p.k], R = T.r * 100; if (p.fin || p.p === f.i && p.e === 3 || p.e === 2 || p.e === 4 || (p.e === 0 && T.que !== 'sorpresa') || !cruza(A, [p.x - R, p.x + R, p.y - R, p.y - R + T.h * 115])) continue;
      if (p.e === 3) { p.p = f.i; p.t = 0; p.vx = f.f * Math.abs(ent(p.vx * 1.15)) || c2(T.vx) * f.f; p.vy = T.que === 'rueda' && p.y <= R ? 0 : 420; f.hs = 5; ev.push({ t: 'devuelve', p: f.i, x: p.x, y: p.y }); }
      else if (T.que === 'sorpresa') { rompe(s, p, f, ev); f.hs = 4; } else if (T.que === 'rueda') { Object.assign(p, { e: 3, t: 0, p: f.i, vx: c2(T.vx) * f.f, vy: 120 }); f.hs = 4; ev.push({ t: 'devuelve', p: f.i, x: p.x, y: p.y }); } } }
}
function cansa(s, p, T, f, ev) { if (++p.u >= T.aguanta) { rompe(s, p, f, ev); return; } p.e = 0; p.t = 0; p.p = -1; ev.push({ t: 'bota', k: p.k, x: p.x, y: p.y }); }
function cosas(s, ev) {
  if (s.fase === 'lucha' && --s.prox <= 0) { s.prox = RITMO.cada + dado(s, RITMO.varia); if (s.cs.length < RITMO.max) { const [p, q] = s.a, m = ent((p.x + q.x) / 2), x = lim(m + (dado(s, 400) - 200) * 100, -MURO + 4000, MURO - 4000), k = cualCae(s); pon(s, k, x, 36000, 0); ev.push({ t: 'cosa', k, x }); } }
  for (const p of s.cs) {
    const T = COSAS[p.k], R = T.r * 100, dueño = p.p >= 0 ? s.a[p.p] : null; p.t++;
    if (p.e === 2) { p.x = dueño.x; p.y = dueño.y + 5000; continue; }
    if (p.e === 0) { p.vy = Math.max(p.vy - 34, -1100); p.x += p.vx; p.y += p.vy; if (p.y <= R) { p.y = R; if (p.vy < -500) { p.vy = ent(-p.vy * 0.3); ev.push({ t: 'bota', k: p.k, x: p.x, y: 0 }); } else { p.e = 1; p.t = 0; p.vx = p.vy = 0; } } }
    else if (p.e === 1) { if (p.t > RITMO.espera) p.fin = 1; }
    else if (p.e === 4) {
      if (p.t > T.vida) p.fin = 1; if (s.fase !== 'lucha' || p.t < 8) continue;
      for (const r of s.a) { if ((r.i === p.p && p.t < 50) || !enSuelo(r) || Math.abs(r.x - p.x) > 2400 || Math.abs(r.vx) < 60 || r.e === 'rueda') continue; const f = s.a[1 - r.i]; if (golpea(s, f, r, { ...T.golpe, vy: T.golpe.vyg }, p.x, 1200, ev, r.vx > 0 ? 1 : -1) === 1) { p.fin = 1; ev.push({ t: 'resbala', p: r.i, x: p.x, y: 0 }); break; } }
    } else { // volando o rodando
      p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; let choca = Math.abs(p.x) > MURO + 1500;
      if (p.y <= R) { p.y = R; if (T.que === 'rueda') { if (p.vy < -500) ev.push({ t: 'bota', k: p.k, x: p.x, y: 0 }); p.vy = p.vy < -500 ? ent(-p.vy * 0.25) : 0; } else if (T.que === 'resbala') { Object.assign(p, { e: 4, t: 0, vx: 0, vy: 0 }); continue; } else if (T.que === 'queda') { p.vx = ent(p.vx * 0.4); cansa(s, p, T, dueño, ev); continue; } else choca = true; }
      const r = s.a[1 - p.p], B = cuerpo(r), A = [p.x - R, p.x + R, p.y - R, p.y + R];
      if (s.fase === 'lucha' && cruza(A, B)) { const z = golpea(s, dueño, r, { ...T.golpe, vy: T.golpe.vyg, trampa: 0 }, ...punto(A, B), ev, p.vx > 0 ? 1 : -1); if (z) { if (T.que === 'queda') { p.vx = ent(-p.vx * 0.25); p.vy = 420; cansa(s, p, T, dueño, ev); continue; } choca = true; } }
      if (choca && T.que === 'queda') { p.x = lim(p.x, -MURO + 1500, MURO - 1500); p.vx = ent(-p.vx * 0.2); cansa(s, p, T, dueño, ev); continue; }
      if (choca || p.t > T.vida) { p.x = lim(p.x, -MURO, MURO); rompe(s, p, dueño, ev); }
    }
  }
  if (s.cs.some(p => p.fin)) s.cs = s.cs.filter(p => !p.fin);
}

// ---------- Cuerpos y paredes ----------
function separa(s, ev) {
  const [p, q] = s.a, w = (cab(p).ancho + cab(q).ancho) * 100, dx = q.x - p.x, libre = f => !['tirado', 'levanta', 'preso', 'rueda'].includes(f.e) && !(f.e === 'atras' && f.t < 7);
  if (Math.abs(dx) < w && Math.abs(p.y - q.y) < 7000 && libre(p) && libre(q)) { const m = (w - Math.abs(dx)) / 2, d = dx === 0 ? p.f : dx > 0 ? 1 : -1, k = Math.min(ent(m) + 1, 420); p.x -= k * d; q.x += k * d; }
  for (const f of turno(s)) {
    if (f.e === 'vuela' && f.mu === 1 && Math.abs(f.x) >= MURO && f.hs <= 0) { f.mu = 2; f.x = Math.sign(f.x) * MURO; f.vx = -ent(f.vx * 0.42); f.vy = c2(7.6); f.hs = 7; ev.push({ t: 'muro', p: f.i, x: f.x, y: f.y + 4500 }); }
    f.x = lim(f.x, -MURO, MURO);
  }
  const dd = q.x - p.x; if (Math.abs(dd) > SEPARA) { const m = Math.sign(dd), sobra = Math.abs(dd) - SEPARA; const a = Math.abs(p.vx), b = Math.abs(q.vx); if (a > b) p.x += sobra * m; else if (b > a) q.x -= sobra * m; else { p.x += ent(sobra / 2) * m; q.x -= ent(sobra / 2) * m; } }
}
export const ocupado = f => !LIBRE.has(f.e) && f.e !== 'salto';

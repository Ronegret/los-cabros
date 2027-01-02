// Duelo por parejas: cada jugador lleva dos cabros. Uno pelea y el otro espera, entra a ayudar o le da el relevo. Todo sigue siendo determinista.
// s.eq[i]: el que espera { c, hp, rojo, tn trago, rc y ac: tics hasta el próximo relevo y la próxima ayuda }. s.ay[i]: el que ha entrado a ayudar, o null.
// s.eq[i].z: el tercero del equipo, si sois tres { c, hp, rojo, tn }. No se toca nunca por dentro: se cambia entero, porque el estado se copia solo un nivel.
// Toque corto del botón de compañero: ayuda. Mantenerlo: relevo.
import { CABROS, LISTOS, tiroDe } from './golpes.js';
import { nuevo, suelta, mueve, pega, golpe, gol, cuerpo, caja, cruza, flojo, MURO } from './motor.js';

// Un minuto y 39 por cabro de cada equipo: con menos, casi todas las peleas de tres acababan por tiempo
export const tiempoEquipo = duo => 99 * 60 * (1 + [duo[0]].flat().length);
export const MANTIENE = 13; // tics apretado para que cuente como relevo
export const ESPERA = { relevo: 240, ayuda: 270, herida: 480 };
const ent = Math.trunc, lim = (v, a, b) => (v < a ? a : v > b ? b : v), DANO_AYUDA = 60;
// El equipo de un cabro cuando nadie lo ha elegido: n compañeros
export const equipo = (c, n = 1, pide = []) => { const L = [...new Set([...pide, compa(c), ...Object.keys(LISTOS)])].filter(k => k !== c && LISTOS[k]); return L.slice(0, n); };
const AMIGO = { rodrigo: 'charles', charles: 'rodrigo', tono: 'rodrigo' };
export const compa = c => (LISTOS[AMIGO[c]] ? AMIGO[c] : Object.keys(LISTOS).find(k => k !== c) || c);
const entero = c => ({ c, hp: CABROS[c].vida, rojo: CABROS[c].vida, tn: CABROS[c].tragos || 1 });
// Un compañero o una lista de dos
export const banca = c => { const [a, b] = [c].flat(); return { ...entero(a), rc: 0, ac: 0, z: b ? entero(b) : null }; };
const LIBRE = new Set(['quieto', 'anda', 'cubre', 'gira', 'dash', 'corre']), MAL = new Set(['dano', 'vuela', 'tirado', 'levanta', 'preso', 'mareo', 'guarda']);

// Qué se puede pedir ahora mismo. Lo usan también el marcador y la máquina
export const puedeRelevo = (s, i) => !!s.eq && s.fase === 'lucha' && !s.acto && s.eq[i].hp > 0 && s.eq[i].rc <= 0 && !s.ay[i] && s.a[i].hp > 0;
export const puedeAyuda = (s, i) => !!s.eq && s.fase === 'lucha' && !s.acto && s.eq[i].hp > 0 && s.eq[i].ac <= 0 && !s.ay[i] && s.a[i].hp > 0;

// Antes de mover a nadie: relevos, llamadas y lo que se recupera el que espera
export function turnos(s, ev) {
  for (const i of [0, 1]) {
    const f = s.a[i], E = s.eq[i]; if (E.rc > 0) E.rc--; if (E.ac > 0 && !s.ay[i]) E.ac--;
    if (E.hp > 0 && E.hp < E.rojo && s.n % 5 === 0) E.hp++; if (E.z && E.z.hp > 0 && E.z.hp < E.z.rojo && s.n % 5 === 0) E.z = { ...E.z, hp: E.z.hp + 1 };
    if (s.fase !== 'lucha') continue;
    if (f.hp <= 0) { // ha caído: si queda compañero, entra él
      if (E.hp <= 0) continue; if (!f.kd) { f.kd = 1; s.lenta = 24; ev.push({ t: 'caido', p: i, x: f.x, y: f.y }); }
      if (f.e === 'tirado' && f.t > 30 && !s.a[1 - i].kd) { s.ay[i] = null; entraOtro(s, i, 1, ev); } else if (f.e === 'tirado' && f.t > 44) { s.ay[i] = null; entraOtro(s, i, 1, ev); }
      continue;
    }
    if (f.hs > 0) continue;
    const enCombo = f.e === 'golpe' && f.co === 1 && gol(f).or < 5;
    if (f.bR > 0 && f.y === 0 && (LIBRE.has(f.e) || enCombo) && puedeRelevo(s, i)) { f.bR = 0; entraOtro(s, i, 0, ev); continue; }
    if (f.bC > 0 && !MAL.has(f.e) && puedeAyuda(s, i)) {
      f.bC = 0; const r = s.a[1 - i], d = r.x === f.x ? f.f : r.x > f.x ? 1 : -1;
      s.ay[i] = { ...nuevo(i, E.c), x: lim(f.x - d * 7000, -MURO, MURO), y: 6000, vx: d * 900, vy: -300, f: d, e: 'salto', v: 0, ayu: 1, hecho: 0, fuera: 0 }; ev.push({ t: 'llama', p: i, x: f.x, y: f.y });
    }
  }
}
function entraOtro(s, i, caido, ev) {
  const f = s.a[i], E = s.eq[i], r = s.a[1 - i]; if (f.ob) suelta(s, f); s.pr = s.pr.filter(p => !(p.p === i && tiroDe(p).queda)); // la pesa se va con su dueño
  const d = r.x === f.x ? f.f : r.x > f.x ? 1 : -1, x = lim(caido ? r.x - d * 26000 : f.x - d * 5500, -MURO, MURO);
  const n = { ...nuevo(i, E.c), hp: E.hp, rojo: E.rojo, tn: E.tn, ki: f.ki, vic: f.vic, max: f.max, dt: f.dt, pb: f.pb, b: f.b, ag: f.ag, hc: 99, cd: f.cd, f: d, x, y: caido ? 16000 : 6000, vx: d * (caido ? 300 : 950), vy: -200, e: 'salto', inv: caido ? 45 : 8 };
  const va = { c: f.c, hp: Math.max(0, f.hp), rojo: Math.max(0, f.rojo), tn: f.tn }, sale = E.z && E.z.hp > 0 ? [E.z, va] : [va, E.z]; // van rotando, y los caídos al final
  s.eq[i] = { ...sale[0], rc: ESPERA.relevo, ac: Math.max(E.ac, 120), z: sale[1] || null }; s.a[i] = n; r.cd = 0;
  ev.push({ t: 'relevo', p: i, k: n.c, u: caido, x: f.x, y: f.y }); if (!caido) golpe(s, n, 'k1', ev);
}

// El que ayuda: cae, da su golpe y se va. Si lo cazan, le duele y tarda más en volver
export function ayudas(s, ev) {
  for (const i of [0, 1]) {
    const A = s.ay[i]; if (!A) continue; if (A.hs > 0) { A.hs--; continue; } A.v++;
    if (A.fuera) { A.vy -= 56; A.x += A.vx; A.y = Math.max(0, A.y + A.vy); if (A.v > 28) { s.eq[i].ac = A.fuera > 1 ? ESPERA.herida : ESPERA.ayuda; s.ay[i] = null; } continue; }
    const f = s.a[i], r = s.a[1 - i], mios = []; mueve(s, A, r, mios); A.x = lim(A.x, -MURO, MURO);
    if (A.e === 'golpe' && A.hs <= 0) pega(s, A, r, mios);
    f.ki = Math.min(10000, f.ki + A.ki); f.dt += A.dt; f.max = Math.max(f.max, A.max); A.ki = A.dt = 0;
    if (!A.hecho && A.y === 0 && s.fase === 'lucha') { A.hecho = 1; A.vx = 0; A.f = r.x === A.x ? A.f : r.x > A.x ? 1 : -1; golpe(s, A, CABROS[A.c].golpes.ea.gs.length ? 'ea' : 'hombro', mios); }
    else if (A.v > 130 || (A.y === 0 && ['quieto', 'anda', 'gira', 'tirado', 'cubre'].includes(A.e))) vete(A, 1, -A.f);
    for (const e of mios) { e.ay = 1; ev.push(e); }
  }
}
function vete(A, como, d) { A.fuera = como; A.v = 0; A.e = como > 1 ? 'vuela' : 'salto'; A.m = null; A.t = 0; A.vx = d * 900; A.vy = 900; A.y = Math.max(1, A.y); }
// Un golpe del rival alcanza al que ayuda
export function caza(s, f, g, ev) {
  const A = s.ay[1 - f.i]; if (!A || A.fuera || A.hs > 0 || f.ayu) return;
  for (const h of g.gs) if (!h.agarre && !h.super && f.t >= h.t && f.t < h.t + h.a && cruza(caja(f, h.caja), cuerpo(A))) {
    const E = s.eq[A.i], q = flojo(s, f, h.d * 0.7); E.hp = Math.max(1, E.hp - q); E.rojo = Math.max(E.hp, E.rojo - ent(q / 2)); f.dt += q; A.hs = 7; f.hs = 4; vete(A, 2, A.x >= f.x ? 1 : -1); ev.push({ t: 'cazado', p: A.i, q: f.i, x: A.x, y: A.y + 5000, g: h.peso }); return;
  }
}
export const flojea = h => ({ ...h, d: ent(h.d * DANO_AYUDA / 100) });
export const vidas = (s, i) => ent(s.a[i].hp * 1000 / CABROS[s.a[i].c].vida) + (s.eq ? ent(s.eq[i].hp * 1000 / CABROS[s.eq[i].c].vida) + (s.eq[i].z ? ent(s.eq[i].z.hp * 1000 / CABROS[s.eq[i].z.c].vida) : 0) : 0);

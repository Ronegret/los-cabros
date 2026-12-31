// Lo que solo saben hacer Toño y los nueve, con las cuentas de la arena: de 2 a 5 cabros, tablas, bordes y euros en vez de vida.
// Los datos de sus golpes son los del duelo (shared/lucha/golpes.js y nueve.js); el original para dos está en shared/lucha/propios.js.
// Solo cuenta para quien ya pelea con lo suyo: los que usan un cuerpo prestado siguen las reglas de ese cuerpo.
// Campos del luchador, iguales que en el duelo, y además: dob juguetes dobles; pd quién le ha puesto el parche.
import { BTN } from '../config.js';
import { LUCHADOR, tiroDe, tablasEn } from './datos.js';
import { golpea, golpe, entra, cuerpo, caja, cruza, borde, sobre, azar, suma, vivo } from './motor.js';

export const COMPAS = 30, VENTANA = 5;
export const campos = () => ({ cm: 0, cg: 0, rv: 0, fl: 0, nm: 0, mt: 0, par: 0, pd: -1, cie: 0, tq: 0, lar: 0, ej: 0, vv: 0, fu: 0, c1: 0, c2: 0, c3: 0, ct: 0, zp: 0, zz: 0, dob: 0 });
const ent = Math.trunc, BAJA = ['rv', 'fl', 'nm', 'par', 'cie', 'tq', 'fu', 'zp', 'dob'], C2 = v => Math.round(v * 100), FUERTE = 80, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const cab = f => LUCHADOR[f.c], es = f => cab(f).cuerpo, gol = f => f.e === 'golpe' && cab(f).golpes[f.m], NO = new Set(['tirado', 'levanta', 'preso', 'cuelga', 'trepa', 'baja', 'victoria']);
export const enCompas = n => { const q = n % COMPAS; return q <= VENTANA || q >= COMPAS - VENTANA; };

// Botones tal como llegan al muñeco
export const mando = (f, b) => (f.rv > 0 ? (b & ~3) | ((b & 1) << 1) | ((b >> 1) & 1) : b);
export function empieza(s, f) { f.cg = 0; f.cm = es(f) === 'migue' ? (f.tq > 0 || enCompas(s.n) ? 1 : 2) : 0; }
// Qué golpe sale de verdad. La descarga de Carreño busca a quien lleve un parche suyo
const parcheado = (s, f) => s.a.find(r => r.par > 0 && r.pd === f.i && vivo(r) && Math.abs(r.x - f.x) < 35000 && Math.abs(r.y - f.y) < 16000);
export function cambia(s, f, m) {
  if (m !== 'ea') return m; const c = es(f); if (c === 'polonio' && f.lar) return 'eaL';
  if (c === 'carreno') { const r = parcheado(s, f); if (r) { if (r.x !== f.x) f.f = r.x > f.x ? 1 : -1; return 'chispa'; } } return m;
}
// Lo que corre: chupitos y el humo de Toño, que frena a los demás
export const veloz = (s, f) => (100 + f.c2 * 20) * (s.pr.some(p => p.k === 'humo' && s.a[p.p].eq !== f.eq && p.t > 10 && Math.abs(p.x - f.x) < 10500 && f.y - p.y > -3000 && f.y - p.y < 13000) ? 0.62 : 1) / 100;
export const brinco = f => 1 + f.c3 * 0.1;

// Cada tic, antes de decidir. true: esta vez no decide él
export function cadaTic(s, f, ev) {
  for (const k of BAJA) if (f[k] > 0) f[k]--;
  if (f.mt && f.e !== 'mareo') f.mt = 0; if (f.ct > 0 && --f.ct === 0) f.c1 = f.c2 = f.c3 = 0;
  if (f.g && f.c1 + f.c2 + f.c3 >= 3 && (f.e === 'anda' || f.e === 'corre')) f.x += s.n % 60 < 30 ? 90 : -90;
  if (f.zz && f.g && f.e === 'quieto' && s.fase === 'lucha') { f.zz = 0; f.vx = 0; golpe(s, f, cab(f).torpe, ev); return true; }
  return false;
}
// Durante un golpe
export function cursa(s, f, g, ev) {
  if (g.carga && f.t > g.carga.en && f.cg < g.carga.max && f.b & BTN.SPEC && f.t <= g.i) { f.t = g.carga.en; if (++f.cg === g.carga.max) ev.push({ t: 'cargado', p: f.i }); }
  if (g.saca?.includes(f.t)) echa(s, f, g, ev);
  if (g.atrae && f.t < g.i && f.t > 3) for (const r of s.a) { const d = f.x - r.x; if (r.eq !== f.eq && vivo(r) && r.g && r.g === f.g && Math.abs(d) < g.atrae && Math.abs(d) > 5200 && r.inv <= 0 && !NO.has(r.e)) r.x += Math.sign(d) * 520; }
  if (g.bebe === f.t) chupito(s, f, ev);
  if (g.pasea && f.g) f.vx = ent((f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0) * cab(f).anda * 80);
  if (f.m === 'ea' && es(f) === 'carreno' && f.co === 1 && f.t > g.i + g.a && !(f.b & BTN.SPEC)) { const r = parcheado(s, f); if (r) { f.bE = 0; if (r.x !== f.x) f.f = r.x > f.x ? 1 : -1; golpe(s, f, 'chispa', ev); } } // descarga al soltar el botón
}
// Suelta un proyectil. Con varios, sale uno al azar, y dos si acaba de beber
export function echa(s, f, g, ev) {
  const Q = g.tiro, V = Q.varios, v = V ? azar(s, V.length) : 0; for (let j = 0; j < (V && f.dob > 0 ? 2 : 1); j++) {
    const n = V ? (v + j) % V.length : 0, T = V ? V[n] : Q, mios = s.pr.filter(p => p.p === f.i && p.k === T.k); if (T.zona && mios.length) continue; if (T.max && mios.length >= T.max) mios[0].fin = 1;
    const p = { id: s.pid++, p: f.i, c: f.c, m: g.k, v: n, k: T.k, x: f.x + (Q.x ?? T.x) * 100 * f.f, y: f.y + T.y * 100, vx: ent(C2(T.vx) * (j ? 0.7 : 1)) * f.f, vy: C2((T.vy || 0) + j * 2.6), t: 0, on: T.zona ? 0 : 1, q: T.zona ? 1 : 0, gi: 0, u: 0, w: 0, z: 0, r: -1, g: T.zona ? f.g : 0 };
    if (T.mas && g.carga) p.vx += ent(C2(T.mas) * f.cg / g.carga.max) * f.f; if (f.vv > 0 && T.k === 'saque') { f.vv--; p.w = 1; }
    s.pr.push(p); if (T.queda) f.sin = 1; ev.push({ t: 'tira', p: f.i, k: T.k });
  }
}
function chupito(s, f, ev) { f.ct = 480; if (f.c1 + f.c2 + f.c3 >= 3) return; const k = 1 + azar(s, 3); f['c' + k]++; ev.push({ t: 'chupito', p: f.i, k }); }
// El trago hace efecto; la cuenta ya ha bajado lo de siempre
export function traga(s, f, ev) {
  const T = cab(f).trago; if (T.compas) f.tq = T.compas; if (T.largo) f.lar = 1; if (T.empuja) f.ej = 1; if (T.vuelven) f.vv = T.vuelven; if (T.fuerza) f.fu = T.fuerza; if (T.doble) f.dob = T.doble; if (T.cura) f.pc = Math.max(0, f.pc - T.cura * 10);
  if (T.chupito) chupito(s, f, ev); if (es(f) === 'peter' && f.tn === 0) { f.pc = Math.max(0, f.pc - 150); entra(f, 'mareo'); f.mt = 3; f.st = 120; ev.push({ t: 'siesta', p: f.i }); }
}

// ---------- Impactos ----------
// El golpe con lo que le suma o le quita cada uno. empu: empuje en tantos por cien
export function ajusta(f, r, h) {
  let d = 100, e = 100; const g = gol(f); if (f.cm) d = f.cm === 1 ? 135 : 85;
  if (f.c1) d += f.c1 * 20; if (f.fu > 0) d += 20; if (f.fl > 0) d -= 20; if (g?.carga && g.gs.includes(h)) { d += ent(70 * f.cg / g.carga.max); e += ent(35 * f.cg / g.carga.max); }
  if (f.ej && h.em && !h.agarre) e *= 1.5; if (cab(r).vuela) e = ent(e * cab(r).vuela / 100);
  return d === 100 && e === 100 ? h : { ...h, d: ent(h.d * d / 100), empu: e };
}
export const alcanza = (f, h) => { const g = gol(f); if (!g?.crece) return h.caja; const q = ent(g.crece * f.cg / g.carga.max); return [h.caja[0], h.caja[1] + q, h.caja[2], h.caja[3] + ent(q / 4)]; };
// La descarga solo salta a quien lleva el parche
export const toca = (f, r) => f.m !== 'chispa' || (r.par > 0 && r.pd === f.i);
// Contraataque de Luis y escudo de Isa. undefined: sigue como siempre
export function antes(s, f, r, h, x, y, ev, tiro) {
  if (h.super || h.agarre || h.trampa) return undefined; const g = gol(r); if (!g) return undefined; const d = tiro || (r.x === f.x ? f.f : r.x > f.x ? 1 : -1);
  if (Array.isArray(g.para) && r.t >= g.para[0] && r.t < g.para[1]) { r.f = r.x === f.x ? -d : f.x > r.x ? 1 : -1; if (!tiro) f.hs = 14; golpe(s, r, 'vuelta', ev); r.inv = 18; ev.push({ t: 'esquiva', p: r.i, x, y }); return tiro ? 2 : 0; }
  if (g.escudo && r.t >= 3 && r.t < g.i && d === -r.f) { r.hs = Math.min(8, h.p); if (!tiro) { f.hs = h.p; f.vx = -C2(3) * d; } r.cg = Math.min(g.carga.max, r.cg + 10); ev.push({ t: 'escudo', p: r.i, x, y }); return 2; }
  return undefined;
}
// Ha entrado: efectos sobre el que recibe
export function despues(s, f, r, h, d, ev) {
  if (f.ej && h.em && !h.agarre) f.ej = 0; if (h.cambia) { f.lar = 0; const [a, b] = borde(s, f.g || 1, f.x); r.x = lim(f.x - d * 4000, a, b); r.vx = -r.vx; r.f = d; f.f = -d; }
  const T = cab(r).torpe; if (T && h.d >= FUERTE && r.zp <= 0 && (T !== 'derrama' || r.rap > 0)) { r.zz = 1; r.zp = 720; if (T === 'derrama') r.rap = 0; }
  const E = h.ef; if (!E) return;
  if (E.reves && r.rv <= 0) { r.rv = E.reves; ev.push({ t: 'reves', p: r.i }); } if (E.flojo) { r.fl = E.flojo; ev.push({ t: 'flojo', p: r.i }); }
  if (E.parche) { r.par = E.parche; r.pd = f.i; ev.push({ t: 'parche', p: r.i }); } if (E.suelta) r.par = 0; if (E.ciega) { r.cie = E.ciega; ev.push({ t: 'ciega', p: r.i }); }
  if (E.para && r.nm <= 0 && r.g && r.e === 'dano') { entra(r, 'mareo'); r.vx = 0; r.st = E.para; r.mt = E.tipo; r.nm = E.para + 120; ev.push({ t: 'parado', p: r.i, k: E.tipo }); }
}

// ---------- Proyectiles con vida propia ----------
const tapa = (p, T, m = 0) => [p.x - (T.r + m) * 100, p.x + (T.r + m) * 100, p.y - (T.r + m) * 100, p.y + (T.r + m) * 100], rivales = (s, p) => s.a.filter(r => r.eq !== s.a[p.p].eq && vivo(r) && r.e !== 'baja');
const cerca = (s, p) => rivales(s, p).reduce((m, r) => (!m || Math.abs(r.x - p.x) + Math.abs(r.y - p.y) < Math.abs(m.x - p.x) + Math.abs(m.y - p.y) ? r : m), null);
const da = (s, f, r, p, T, ev, d) => golpea(s, f, r, T, p.x, p.y, ev, d || (p.vx > 0 ? 1 : p.vx < 0 ? -1 : f.f));
// Da al primero que toque y todavía no haya tocado; devuelve a quién y si ha entrado
function pilla(s, f, p, T, ev, L = rivales(s, p)) { for (const r of L) { if (p.gi & (1 << r.i) || !cruza(tapa(p, T), cuerpo(r))) continue; const z = da(s, f, r, p, T, ev); if (z) { p.gi |= 1 << r.i; return [r, z]; } } return null; }
// Cae y se apoya en el suelo o en una tabla
export function suelo(s, p, T) { const y0 = p.y - T.r * 100; p.vy = Math.max(-1500, p.vy - C2(T.gr)); p.x += p.vx; p.y += p.vy; const h = p.vy <= 0 ? sobre(s, p, p.x, y0, p.y - T.r * 100) : null; if (h === null) { p.g = 0; return false; } p.y = h + T.r * 100; return true; }
export function vive(s, p, T, ev) { if (p.t > (p.q === 4 ? T.charco : T.vida)) { p.fin = 1; return; } VIDA[p.k](s, p, T, s.a[p.p], s.fase === 'lucha', ev); }
const pasota = (s, p, ev) => { if (p.t === 1 && azar(s, 5) === 0) { p.u = 9; p.on = 0; ev.push({ t: 'pasota', p: p.p, x: p.x, y: p.y }); } return p.u === 9; };
const VIDA = {
  // Va, corta y vuelve a la mano: un golpe a cada uno por sentido
  lechuga(s, p, T, f, pelea, ev) {
    if (p.t === T.ida) p.gi = 0; if (p.t >= T.ida) { const dx = f.x - p.x, dy = f.y + 5600 - p.y; p.vx = Math.sign(dx) * Math.min(1300, 200 + (p.t - T.ida) * 80); p.vy = lim(ent(dy / 6), -900, 900); if (!vivo(f) || Math.abs(dx) < 2400 && Math.abs(dy) < 6000) { p.fin = 1; ev.push({ t: 'recoge', p: p.p, x: p.x, y: p.y }); return; } }
    p.x += p.vx; p.y += p.vy; if (pelea) pilla(s, f, p, T, ev);
  },
  saque(s, p, T, f, pelea, ev) {
    const y0 = p.y - T.r * 100; p.x += p.vx; p.y += p.vy; if (p.vy < 0) { const h = sobre(s, p, p.x, y0, p.y - T.r * 100); if (h !== null) { p.y = h + T.r * 100; p.vy = -p.vy; } } if (p.w === 2 && Math.abs(p.x - f.x) < 2600) { p.fin = 1; return; }
    const z = pelea && pilla(s, f, p, T, ev); if (!z) return; if (p.w === 1) { p.w = 2; p.gi = 0; p.vx = -Math.sign(p.vx) * 1100; p.vy = 0; p.y = f.y + 6000; p.x += p.vx * 4; p.t = 0; } else p.fin = 1;
  },
  // Rebota por el suelo y las tablas y vuelve sola desde fuera. Cualquier golpe la devuelve y la acelera; después de volver le puede dar a cualquiera
  pelota(s, p, T, f, pelea, ev) {
    if (suelo(s, p, T)) { p.vy = Math.max(560, -ent(p.vy * 0.92)); ev.push({ t: 'bota', k: p.k, x: p.x, y: p.y - T.r * 100 }); }
    const L = borde(s, 1, 1)[1] + 12000; if (Math.abs(p.x) > L) { p.x = Math.sign(p.x) * L; p.vx = -p.vx; p.vy = Math.max(p.vy, 700); p.w = 1; p.gi = 0; ev.push({ t: 'bota', k: p.k, x: p.x, y: p.y }); }
    if (!pelea) return; if (p.z > 0) { p.z--; return; }
    for (const q of s.a) { const g = gol(q); if (!g || q.hs > 0) continue; for (const h of g.gs) if (q.t >= h.t && q.t < h.t + h.a && cruza(caja(q, h.caja), tapa(p, T, 8))) {
      p.vx = q.f * Math.min(2500, ent(Math.abs(p.vx) * 1.15)); p.vy = q.b & BTN.U ? 900 : q.b & BTN.D ? -300 : 260; p.p = q.i; p.w = 0; p.gi = 0; p.z = 8; p.t = Math.min(p.t, T.vida - 180); q.hs = 3; ev.push({ t: 'devuelve', p: q.i, x: p.x, y: p.y }); return; } }
    const z = pilla(s, f, p, T, ev, p.w ? s.a.filter(r => vivo(r) && r.e !== 'baja') : undefined); if (z) { p.vx = -ent(p.vx * 0.8); p.vy = 600; p.z = 26; p.w = 0; p.gi = 0; }
  },
  // El naranja persigue al más cercano, el negro salta a la cara y el gordo se tumba y corta el paso. Uno de cada cinco pasa de todo
  naranja(s, p, T, f, pelea, ev) {
    if (pasota(s, p, ev)) { p.vx = Math.sign(p.vx) * 180; suelo(s, p, T); if (p.t > 100) p.fin = 1; return; }
    const r = cerca(s, p), d = r ? Math.sign(r.x - p.x) : 0; if (p.g && d) { p.vx = d * Math.min(C2(T.vx), Math.abs(p.vx) + 40); if ((Math.abs(r.x - p.x) < 7000 || r.y > p.y + 6000) && p.t % 24 === 0) p.vy = r.y > p.y + 6000 ? 1150 : 620; }
    if (suelo(s, p, T)) p.vy = 0; if (pelea && pilla(s, f, p, T, ev)) p.fin = 1;
  },
  negro(s, p, T, f, pelea, ev) {
    const u = pasota(s, p, ev); if (u) p.vx = Math.sign(p.vx) * 180; if (suelo(s, p, T)) { p.vy = 0; p.vx = Math.sign(p.vx) * (u ? 180 : 500); } if (pelea && !u && pilla(s, f, p, T, ev)) p.fin = 1;
  },
  gordo(s, p, T, f, pelea, ev) {
    p.on = 0; if (!p.q) { if (suelo(s, p, T) && p.t > 18) { p.q = 1; p.vx = p.vy = 0; } return; }
    const h = p.y - T.r * 100; for (const o of s.pr) if (o !== p && o.p !== p.p && o.on && !o.fin && Math.abs(o.x - p.x) < 2600 && Math.abs(o.y - p.y) < 4000) { if (!tiroDe(o).queda) o.fin = 1; p.u++; ev.push({ t: 'miau', p: p.p, x: p.x, y: p.y }); }
    for (const r of rivales(s, p)) {
      const g = gol(r); if (g && r.hs <= 0) for (const q of g.gs) if (r.t === q.t && cruza(caja(r, q.caja), tapa(p, T))) { p.u++; ev.push({ t: 'miau', p: p.p, x: p.x, y: p.y }); }
      const d = r.x - p.x, m = 2000 + cab(r).ancho * 100; if (r.g && Math.abs(r.y - h) < 1000 && Math.abs(d) < m && !['rueda', 'preso'].includes(r.e)) { const [a, b] = borde(s, r.g, r.x); r.x = lim(p.x + (d < 0 ? -m : m), a, b); }
    }
    if (p.u >= T.muro) p.fin = 1;
  },
  // Muerde y no suelta: cuatro mordiscos sin cortar lo que esté haciendo
  dentadura(s, p, T, f, pelea, ev) {
    if (p.q === 2) { const r = s.a[p.r]; if (!pelea || !vivo(r)) { p.fin = 1; return; } p.x = r.x; p.y = r.y + 5200; if (p.t % 22 === 0) { suma(s, f, r, 9); ev.push({ t: 'muerde', p: r.i, x: p.x, y: p.y }); if (++p.u >= T.muerde) p.fin = 1; } return; }
    if (suelo(s, p, T)) { if (++p.u > T.bota) { p.fin = 1; return; } p.vy = 560; ev.push({ t: 'bota', k: p.k, x: p.x, y: p.y - T.r * 100 }); }
    const z = pelea && pilla(s, f, p, T, ev); if (z) { if (z[1] === 1) Object.assign(p, { q: 2, r: z[0].i, on: 0, t: 0, u: 0, vx: 0, vy: 0, g: 0 }); else p.fin = 1; }
  },
  // Charco: quien corre por encima se cae, también Peter pasado un segundo; andando no pasa nada
  pasta(s, p, T, f, pelea, ev) {
    if (!p.q) { if (pelea && p.on && pilla(s, f, p, T, ev)) { p.on = 0; p.vx = 0; } if (suelo(s, p, T)) { Object.assign(p, { q: 4, on: 0, t: 0, vx: 0, vy: 0 }); ev.push({ t: 'charco', x: p.x, y: p.y - T.r * 100 }); } return; }
    if (pelea) for (const z of s.a) if (z.g === p.g && z.g && Math.abs(z.x - p.x) < 5200 && z.e === 'corre' && (z !== f || p.t > 60) && da(s, f, z, p, { ...T, trampa: 1 }, ev, z.vx > 0 ? 1 : -1)) { p.fin = 1; ev.push({ t: 'resbala', p: z.i, x: p.x, y: p.y - T.r * 100 }); return; }
  },
};

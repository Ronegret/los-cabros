// Lo que solo saben hacer los nueve de nueve.js. motor.js llama aquí en puntos fijos; sin azar propio, reloj ni trigonometría, como el resto del motor.
// Campos del luchador: cm a compás (1) o fuera (2); cg carga; rv mandos al revés; fl pega flojo; nm no se le puede volver a parar; mt por qué está parado
// (1 baila, 2 selfi, 3 siesta); par parches puestos; cie gato en la cara; tq compás perfecto; lar agarre largo; ej empujón doble; vv pelotas que vuelven;
// fu pega fuerte; c1 c2 c3 chupitos de fuerza, velocidad y salto; ct lo que les queda; zp espera del despiste; zz despiste pendiente.
import { BTN } from '../config.js';
import { CABROS } from './golpes.js';
import { dado } from '../cosas.js';
import { golpea, golpe, entra, echa, cuerpo, caja, cruza, MURO } from './motor.js';

export const COMPAS = 30, VENTANA = 5; // medio segundo por tiempo; margen para acertar
export const campos = () => ({ cm: 0, cg: 0, rv: 0, fl: 0, nm: 0, mt: 0, par: 0, cie: 0, tq: 0, lar: 0, ej: 0, vv: 0, fu: 0, c1: 0, c2: 0, c3: 0, ct: 0, zp: 0, zz: 0 });
const ent = Math.trunc, BAJA = ['rv', 'fl', 'nm', 'par', 'cie', 'tq', 'fu', 'zp'], C2 = v => Math.round(v * 100), FUERTE = 80;
const gol = f => f.e === 'golpe' && CABROS[f.c].golpes[f.m];
export const enCompas = n => { const q = n % COMPAS; return q <= VENTANA || q >= COMPAS - VENTANA; };

// Botones tal como llegan al muñeco
export const mando = (f, b) => (f.rv > 0 ? (b & ~3) | ((b & 1) << 1) | ((b >> 1) & 1) : b);
// Empieza un golpe
export function empieza(s, f) { f.cg = 0; if (f.c === 'migue') f.cm = f.tq > 0 || enCompas(s.n) ? 1 : 2; }
// Qué golpe sale de verdad
export function cambia(s, f, r, m) {
  if (m === 'ea' && f.c === 'polonio' && f.lar) return 'eaL';
  if (m === 'ea' && f.c === 'carreno' && r.par > 0 && Math.abs(r.x - f.x) < 35000) return 'chispa';
  return m;
}
export const veloz = f => 100 + f.c2 * 20, brinco = f => 1 + f.c3 * 0.1;

// Cada tic, antes de decidir
export function cadaTic(s, f, ev) {
  for (const k of BAJA) if (f[k] > 0) f[k]--;
  if (f.mt && f.e !== 'mareo') f.mt = 0;
  if (f.ct > 0 && --f.ct === 0) f.c1 = f.c2 = f.c3 = 0;
  if (f.c1 + f.c2 + f.c3 >= 3 && f.e === 'anda') f.x += s.n % 60 < 30 ? 90 : -90;
  if (f.zz && f.e === 'quieto' && f.y === 0 && s.fase === 'lucha') { f.zz = 0; f.vx = 0; golpe(s, f, CABROS[f.c].torpe, ev); return true; }
  return false;
}

// Durante un golpe
export function cursa(s, f, r, g, ev) {
  if (g.carga && f.t > g.carga.en && f.cg < g.carga.max && f.b & BTN.SPEC && f.t <= g.i) { f.t = g.carga.en; if (++f.cg === g.carga.max) ev.push({ t: 'cargado', p: f.i }); }
  if (g.saca?.includes(f.t)) saca(s, f, g, ev);
  if (g.atrae && f.t < g.i && f.t > 3) { const d = f.x - r.x; if (Math.abs(d) < g.atrae && Math.abs(d) > 5200 && r.y === 0 && r.inv <= 0 && !['tirado', 'levanta', 'preso'].includes(r.e)) r.x += Math.sign(d) * 520; }
  if (g.bebe === f.t) chupito(s, f, ev);
  if (g.pasea) f.vx = ent((f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0) * CABROS[f.c].anda * 80);
  // Los electrodos descargan al soltar el botón
  if (f.c === 'carreno' && f.m === 'ea' && f.co === 1 && f.t > g.i + g.a && !(f.b & BTN.SPEC) && r.par > 0) { f.bE = 0; golpe(s, f, 'chispa', ev); }
}
function saca(s, f, g, ev) {
  const n = s.pr.length; echa(s, f, g.tiro, ev); const p = s.pr[n]; if (!p) return;
  if (g.tiro.mas && g.carga) p.vx += ent(C2(g.tiro.mas) * f.cg / g.carga.max) * f.f;
  if (f.vv > 0 && p.k === 'saque') { f.vv--; p.w = 1; }
}
function chupito(s, f, ev) {
  if (f.c1 + f.c2 + f.c3 >= 3) { f.ct = 480; return; }
  const k = 1 + dado(s, 3); f['c' + k]++; f.ct = 480; ev.push({ t: 'chupito', p: f.i, k });
}
// El trago hace efecto
export function traga(s, f, T, ev) {
  if (T.compas) f.tq = T.compas; if (T.largo) f.lar = 1; if (T.empuja) f.ej = 1; if (T.vuelven) f.vv = T.vuelven; if (T.fuerza) f.fu = T.fuerza;
  if (T.cura) { const m = CABROS[f.c].vida; f.hp = Math.min(m, f.hp + ent(m * T.cura / 100)); f.rojo = Math.max(f.rojo, f.hp); }
  if (T.chupito) chupito(s, f, ev);
  if (f.c === 'peter' && f.tn === 0) { f.hp = Math.min(CABROS.peter.vida, f.hp + 90); f.rojo = Math.max(f.rojo, f.hp); entra(f, 'mareo'); f.mt = 3; f.st = 120; ev.push({ t: 'siesta', p: f.i }); }
}

// ---------- Impactos ----------
// El golpe con lo que le suma o le quita cada uno
export function ajusta(f, r, h) {
  let k = 100, e = 100; const g = gol(f);
  if (f.cm && f.c === 'migue') k = f.cm === 1 ? 135 : 85;
  if (f.c1) k += f.c1 * 20; if (f.fu > 0) k += 20; if (f.fl > 0) k -= 20; if (g?.carga && g.gs.some(q => q.caja === h.caja)) k += ent(70 * f.cg / g.carga.max);
  if (f.ej && h.em && !h.agarre) e *= 2; if (CABROS[r.c].vuela) e = ent(e * CABROS[r.c].vuela / 100);
  return k === 100 && e === 100 ? h : { ...h, d: ent(h.d * k / 100), em: h.em * e / 100 };
}
// Alcance que crece con la carga
export const alcanza = (f, h) => { const g = gol(f); return g?.crece ? [h.caja[0], h.caja[1] + ent(g.crece * f.cg / g.carga.max), h.caja[2], h.caja[3] + ent(g.crece * f.cg / g.carga.max / 4)] : h.caja; };
// Contraataque de Luis y escudo de Isa. undefined: sigue como siempre
export function antes(s, f, r, h, x, y, ev, tiro) {
  if (h.super || h.agarre || h.trampa) return undefined; const g = gol(r); if (!g) return undefined; const d = tiro || (r.x === f.x ? f.f : r.x > f.x ? 1 : -1);
  if (g.para && r.t >= g.para[0] && r.t < g.para[1]) { r.f = r.x === f.x ? -d : f.x > r.x ? 1 : -1; if (!tiro) f.hs = 14; golpe(s, r, 'vuelta', ev); r.inv = 18; ev.push({ t: 'esquiva', p: r.i, x, y }); return tiro ? 2 : 0; }
  if (g.escudo && r.t >= 3 && r.t < g.i && d === -r.f) { r.hs = Math.min(8, h.p); if (!tiro) { f.hs = h.p; f.vx = -C2(3) * d; } r.cg = Math.min(g.carga.max, r.cg + 10); ev.push({ t: 'escudo', p: r.i, x, y }); return 2; }
  return undefined;
}
// Ha entrado: efectos sobre el que recibe
export function despues(s, f, r, h, d, ev) {
  if (f.ej && h.em && !h.agarre) f.ej = 0; if (h.cambia) { f.lar = 0; r.x = Math.max(-MURO, Math.min(MURO, f.x - d * 4000)); r.vx = -r.vx; r.f = d; f.f = -d; }
  const T = CABROS[r.c].torpe; if (T && h.d >= FUERTE && r.zp <= 0 && r.hp > 0 && (T !== 'derrama' || r.rap > 0)) { r.zz = 1; r.zp = 720; if (T === 'derrama') r.rap = 0; }
  const E = h.ef; if (!E || r.hp <= 0) return;
  if (E.reves && r.rv <= 0) { r.rv = E.reves; ev.push({ t: 'reves', p: r.i }); } if (E.flojo) { r.fl = E.flojo; ev.push({ t: 'flojo', p: r.i }); }
  if (E.parche) { r.par = E.parche; ev.push({ t: 'parche', p: r.i }); } if (E.suelta) r.par = 0; if (E.ciega) { r.cie = E.ciega; ev.push({ t: 'ciega', p: r.i }); }
  if (E.para && r.nm <= 0 && r.y === 0 && r.e === 'dano') { entra(r, 'mareo'); r.vx = 0; r.st = E.para; r.mt = E.tipo; r.nm = E.para + 120; ev.push({ t: 'parado', p: r.i, k: E.tipo }); }
}

// ---------- Proyectiles con vida propia ----------
const quien = (s, p) => [s.a[p.p], s.a[1 - p.p]], tapa = (p, T) => [p.x - T.r * 100, p.x + T.r * 100, p.y - T.r * 100, p.y + T.r * 100];
const da = (s, f, r, p, T, ev, d) => golpea(s, f, r, { ...T, vy: T.vyg }, p.x, p.y, ev, d ?? (p.vx > 0 ? 1 : p.vx < 0 ? -1 : f.f));
export function vive(s, p, T, ev) {
  const [f, r] = quien(s, p), pelea = s.fase === 'lucha'; if (p.t > (p.q === 4 ? T.charco : T.vida)) { p.fin = 1; return; }
  VIDA[p.k](s, p, T, f, r, pelea, ev);
}
const suelo = (p, T) => { p.vy -= C2(T.gr); p.x += p.vx; p.y += p.vy; if (p.y <= T.r * 100) { p.y = T.r * 100; return true; } return false; };
const fuera = p => Math.abs(p.x) > MURO + 4000;
const VIDA = {
  // Va, corta y vuelve a la mano: un golpe por sentido
  lechuga(s, p, T, f, r, pelea, ev) {
    if (p.t === T.ida) { p.u = 0; p.q = 0; } if (p.t >= T.ida) { const dx = f.x - p.x, dy = f.y + 5600 - p.y; p.vx = Math.sign(dx) * Math.min(1300, 200 + (p.t - T.ida) * 80); p.vy = Math.max(-500, Math.min(500, ent(dy / 6))); if (Math.abs(dx) < 2400) { p.fin = 1; ev.push({ t: 'recoge', p: p.p, x: p.x, y: p.y }); return; } }
    p.x += p.vx; p.y += p.vy; if (pelea && !p.u && cruza(tapa(p, T), cuerpo(r)) && da(s, f, r, p, T, ev)) p.u = 1;
  },
  saque(s, p, T, f, r, pelea, ev) {
    p.x += p.vx; p.y += p.vy; if (p.y < T.r * 100) { p.y = T.r * 100; p.vy = -p.vy; } if (p.w === 2 && Math.abs(p.x - f.x) < 2600) { p.fin = 1; return; }
    const da1 = pelea && cruza(tapa(p, T), cuerpo(r)) && !p.u && da(s, f, r, p, T, ev); if (da1) p.u = 1;
    if (p.w === 1 && (da1 || fuera(p))) { p.w = 2; p.u = 0; p.vx = -Math.sign(p.vx) * 1100; p.vy = 0; p.y = 6000; p.x += p.vx * 4; p.t = 0; return; } if (da1 || fuera(p)) p.fin = 1;
  },
  // Rebota por todo el escenario. Cualquier golpe la devuelve y la acelera; tras tocar una pared le puede dar a cualquiera
  pelota(s, p, T, f, r, pelea, ev) {
    if (suelo(p, T)) { p.vy = Math.max(560, -ent(p.vy * 0.92)); ev.push({ t: 'bota', k: p.k, x: p.x, y: 0 }); }
    if (Math.abs(p.x) > MURO) { p.x = Math.sign(p.x) * MURO; p.vx = -p.vx; p.w = 1; ev.push({ t: 'bota', k: p.k, x: p.x, y: p.y }); } if (p.y > 26000) { p.y = 26000; p.vy = -Math.abs(p.vy); }
    if (!pelea) return; if (p.z > 0) { p.z--; return; }
    for (const q of s.a) { const g = gol(q); if (!g || q.hs > 0) continue; for (const h of g.gs) if (q.t >= h.t && q.t < h.t + h.a && cruza(caja(q, h.caja), tapa(p, { r: T.r + 8 }))) {
      p.vx = q.f * Math.min(2500, ent(Math.abs(p.vx) * 1.15)); p.vy = q.b & BTN.U ? 900 : q.b & BTN.D ? -300 : 260; p.p = q.i; p.w = 0; p.z = 8; p.t = Math.min(p.t, T.vida - 180); q.hs = 3; ev.push({ t: 'devuelve', p: q.i, x: p.x, y: p.y }); return; } }
    for (const z of p.w ? [r, f] : [r]) if (cruza(tapa(p, T), cuerpo(z)) && da(s, s.a[1 - z.i], z, p, T, ev)) { p.vx = -ent(p.vx * 0.8); p.vy = 600; p.z = 26; p.w = 0; return; }
  },
  // El naranja persigue, el negro salta a la cara y el gordo se tumba y corta el paso. Uno de cada cinco pasa de todo
  naranja(s, p, T, f, r, pelea, ev) {
    if (p.t === 1 && dado(s, 5) === 0) { p.u = 9; p.on = 0; ev.push({ t: 'pasota', p: p.p, x: p.x, y: p.y }); }
    if (p.u === 9) { p.vx = Math.sign(p.vx) * 180; suelo(p, T); if (p.t > 100 || fuera(p)) p.fin = 1; return; }
    const d = Math.sign(r.x - p.x); if (p.y <= T.r * 100 && d) p.vx = d * Math.min(C2(T.vx), Math.abs(p.vx) + 40) || d * 100; if (p.y <= T.r * 100 && Math.abs(r.x - p.x) < 7000 && p.t % 24 === 0) p.vy = 620;
    if (suelo(p, T)) p.vy = 0; if (pelea && cruza(tapa(p, T), cuerpo(r)) && da(s, f, r, p, T, ev)) p.fin = 1;
  },
  negro(s, p, T, f, r, pelea, ev) {
    if (p.t === 1 && dado(s, 5) === 0) { p.u = 9; p.on = 0; ev.push({ t: 'pasota', p: p.p, x: p.x, y: p.y }); } if (p.u === 9) p.vx = Math.sign(p.vx) * 180;
    if (suelo(p, T)) { p.vy = 0; p.vx = Math.sign(p.vx) * (p.u === 9 ? 180 : 500); } if (fuera(p)) { p.fin = 1; return; } if (pelea && p.u !== 9 && cruza(tapa(p, T), cuerpo(r)) && da(s, f, r, p, T, ev)) p.fin = 1;
  },
  gordo(s, p, T, f, r, pelea, ev) {
    if (p.t === 1) p.on = 0; if (!p.q) { if (suelo(p, T) && p.t > 18) { p.q = 1; p.vx = p.vy = 0; } return; }
    for (const o of s.pr) if (o !== p && o.p !== p.p && o.on && !o.fin && Math.abs(o.x - p.x) < 2600 && o.y < 6000) { if (!CABROS[o.c].golpes[o.m].tiro.queda) o.fin = 1; p.u++; ev.push({ t: 'miau', p: p.p, x: p.x, y: 2000 }); }
    const g = gol(r); if (g && r.hs <= 0) for (const h of g.gs) if (r.t === h.t && cruza(caja(r, h.caja), tapa(p, T))) { p.u++; ev.push({ t: 'miau', p: p.p, x: p.x, y: 2000 }); }
    if (p.u >= T.muro || fuera(p)) { p.fin = 1; return; }
    const d = r.x - p.x, m = 2000 + CABROS[r.c].ancho * 100; if (r.y < 3600 && Math.abs(d) < m && !['rueda', 'preso'].includes(r.e)) r.x = Math.max(-MURO, Math.min(MURO, p.x + (d < 0 ? -m : m)));
  },
  // Muerde y no suelta: cuatro mordiscos sin cortar lo que esté haciendo
  dentadura(s, p, T, f, r, pelea, ev) {
    if (p.q === 2) { p.x = r.x; p.y = r.y + 5200; if (!pelea) { p.fin = 1; return; } if (p.t % 22 === 0) { r.hp = Math.max(1, r.hp - 9); r.rojo = Math.max(r.hp, r.rojo - 4); ev.push({ t: 'muerde', p: r.i, x: p.x, y: p.y }); if (++p.u >= T.muerde) p.fin = 1; } return; }
    if (suelo(p, T)) { if (++p.u > T.bota) { p.fin = 1; return; } p.vy = 560; ev.push({ t: 'bota', k: p.k, x: p.x, y: 0 }); } if (fuera(p)) { p.fin = 1; return; }
    if (pelea && cruza(tapa(p, T), cuerpo(r))) { const z = da(s, f, r, p, T, ev); if (z === 1) { p.q = 2; p.on = 0; p.t = 0; p.u = 0; p.vx = p.vy = 0; } else if (z) p.fin = 1; }
  },
  // Charco: quien corre por encima se cae, también Peter pasado un segundo; andando no pasa nada
  pasta(s, p, T, f, r, pelea, ev) {
    if (!p.q) { if (suelo(p, T)) { p.q = 4; p.on = 0; p.t = 0; p.vx = p.vy = 0; ev.push({ t: 'charco', x: p.x, y: 0 }); } else if (pelea && cruza(tapa(p, T), cuerpo(r)) && da(s, f, r, p, { ...T, vyg: undefined }, ev)) { p.q = 4; p.on = 0; p.t = 0; p.y = T.r * 100; p.vx = p.vy = 0; ev.push({ t: 'charco', x: p.x, y: 0 }); } return; }
    if (pelea) for (const z of s.a) if (z.y === 0 && Math.abs(z.x - p.x) < 5200 && ['dash', 'corre', 'atras'].includes(z.e) && (z !== f || p.t > 60) && da(s, s.a[1 - z.i], z, p, { ...T, trampa: 1 }, ev, z.vx > 0 ? 1 : -1)) { p.fin = 1; ev.push({ t: 'resbala', p: z.i, x: p.x, y: 0 }); return; }
  },
};

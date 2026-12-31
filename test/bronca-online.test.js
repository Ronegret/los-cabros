import test from 'node:test';
import assert from 'node:assert/strict';
import { BroncaSim, Sesion } from '../shared/bronca/red.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { huella } from '../shared/bronca/motor.js';
import { LUCHADOR } from '../shared/bronca/datos.js';

// Cinco personas (las mueve la máquina desde su navegador) por una red con retraso, variación y parones, en orden, como un websocket.
// El quinto se cae 6 segundos y vuelve con la página cargada de nuevo
const T = Object.keys(LUCHADOR);
function juega(j, { fijo, varia, corte, dura }, seg = 50) {
  const S = new BroncaSim(['azotea', 'noria', 'bodega'][j % 3], { semilla: j * 7 + 3 }), ids = Array.from({ length: 5 }, (_, i) => T[(j * 5 + i) % 12]); ids.forEach((c, i) => S.addPlayer(i + 1, i, c));
  let a = j * 99 + 5, t = 0; const az = () => (a = (a * 16807) % 2147483647) / 2147483647, sucesos = new Set(), bien = new Map(), malos = [];
  const linea = () => ({ q: [], u: 0, par: 0 }), envia = (L, f) => { if (L.par < t && az() < corte) L.par = t + dura * (0.5 + az()); L.u = Math.max(L.u, Math.max(t, L.par) + fijo + Math.floor(az() * (varia + 1))); L.q.push([L.u, f]); }, corre = L => { while (L.q.length && L.q[0][0] <= t) L.q.shift()[1](); };
  const C = ids.map((_, i) => { const o = { up: linea(), down: linea(), m: mente(i + 50), lag: 0 }; o.abre = () => { o.up = linea(); o.down = linea(); o.c = new Sesion({ manda: d => envia(o.up, () => S.input(i + 1, d)), suceso: (e, firme) => { if (firme) sucesos.add(e.t); } }); }; o.abre(); return o; }); S.step();
  for (t = 1; t < 60 * seg; t++) {
    for (const o of C) { corre(o.up); corre(o.down); } S.step(); bien.set(S.s.n, huella(S.s));
    if (t === 1500) C[4].fuera = 1; if (t === 1860) { C[4].fuera = 0; C[4].abre(); S.pide = true; }
    if (t % 2 === 0) { const p = S.paquete(); C.forEach((o, i) => { if (!o.fuera) envia(o.down, () => { o.c.llega(structuredClone(p), i + 1); const c = o.c.conf; if (c && !o.c.fallos && huella(c) !== bien.get(c.n)) malos.push([i, c.n]); }); }); }
    for (const o of C) if (!o.fuera && o.c.s) { if (t % 5 === 0) o.b = piensa(o.c.s, o.c.lado, o.m, 2); o.c.tic(o.b || 0); if (t === 1980 && o === C[4]) o.lag = Math.abs(S.s.n - o.c.s.n); }
  }
  return { S, C, sucesos, malos, fallos: C.reduce((n, o) => n + (o.c.fallos || 0), 0) };
}
test('cinco con retraso y cortes, en los tres escenarios y con los doce: todas las pantallas acaban viendo la misma pelea', () => {
  const vistos = new Set(); for (let j = 0; j < 6; j++) { const r = juega(j, { fijo: 8, varia: 6, corte: 0.004, dura: 45 }); assert.equal(r.fallos, 0); assert.deepEqual(r.malos, []); assert.ok(r.C[4].lag < 60, `al volver va ${r.C[4].lag} tics desfasado`); r.sucesos.forEach(e => vistos.add(e)); }
  assert.ok(vistos.has('ko') && vistos.has('ya'));
});
test('los botones salen más tarde solo si la conexión lo pide', () => {
  const media = r => r.C.reduce((n, o) => n + o.c.retraso, 0) / 5; assert.ok(media(juega(1, { fijo: 0, varia: 0, corte: 0, dura: 0 }, 32)) <= 1); assert.ok(media(juega(1, { fijo: 9, varia: 4, corte: 0, dura: 0 }, 32)) >= 2);
});
test('mandar el estado entero no se come lo que pasa en esos tics', () => {
  const oye = pide => { const E = [], T = new BroncaSim('azotea', { semilla: 3 }); [1, 2].forEach(p => T.addPlayer(p, 0, T0[p - 1], true)); const c = new Sesion({ manda: () => {}, suceso: (e, firme) => firme && E.push(e.t) }); for (let t = 0; t < 7000; t++) { T.step(); if (t % 2) { if (pide) T.pide = true; c.llega(structuredClone(T.paquete()), 9); c.tic(0); } } return E; }, T0 = ['rodrigo', 'charles'];
  const a = oye(false); assert.ok(a.includes('ko')); const cuenta = L => L.filter(t => ['ko', 'nace', 'ya', 'llega'].includes(t)).length; assert.equal(cuenta(oye(true)), cuenta(a));
});

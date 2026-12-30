// Arena por equipos y CABROTITI
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, huella, REMATE } from '../shared/bronca/motor.js';
import { BroncaSim, Sesion } from '../shared/bronca/red.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { BTN } from '../shared/config.js';

const ids = ['rodrigo', 'charles', 'rodrigo', 'charles', 'rodrigo'];
const lista = (n, eq, esc = 'azotea') => { const s = crea(ids.slice(0, n), esc, 5, eq); while (s.fase !== 'lucha') paso(s, []); s.sig = 1e9; return s; };
const tira = f => Object.assign(f, { vi: 1, x: 60000, y: -39000, g: 0, vy: -900 });
const corre = (s, n, b = [], ev = []) => { for (let i = 0; i < n; i++) ev.push(...(paso(s, b) || [])); return ev; };
const hasta = (s, si, b = [], max = 1200) => { for (let i = 0; i < max && !si(); i++) paso(s, b); assert.ok(si(), `no llega: ${s.fase} ${s.ft}`); };

test('a los del mismo equipo no se les pega y a los otros sí', () => {
  for (const [eq, da] of [[[0, 0, 1, 1], false], [[0, 1, 0, 1], true]]) {
    const s = lista(4, eq); s.a.forEach((f, i) => { Object.assign(f, { x: i < 2 ? i * 4500 : 30000 + i * 3000, y: 0, g: 1, inv: 0 }); }); s.a[0].f = 1; s.a[1].inv = 0;
    for (let i = 0; i < 40; i++) paso(s, [i % 20 < 3 ? BTN.ATK : 0, 0, 0, 0]); assert.equal(s.a[1].pc > 0, da);
  }
});
test('dos contra tres: la pareja sale con una vida más y la pelea acaba cuando cae un equipo entero', () => {
  const s = lista(5, [0, 0, 1, 1, 1]); assert.deepEqual(s.a.map(f => f.vi), [4, 4, 3, 3, 3]);
  tira(s.a[2]); tira(s.a[3]); corre(s, 120); assert.equal(s.fase, 'lucha'); tira(s.a[4]); hasta(s, () => s.fase !== 'lucha'); hasta(s, () => s.fase === 'remate' || s.gana >= 0); assert.ok([0, 1].includes(s.gana));
});
test('CABROTITI: con Especial se hace, y si no se pulsa se escapa la ocasión', () => {
  for (const pulsa of [true, false]) {
    const s = lista(4, [0, 0, 1, 1]); tira(s.a[2]); tira(s.a[3]); hasta(s, () => s.fase === 'remate'); const ev = [];
    for (let i = 0; i < REMATE + 700 && s.fase !== 'fin'; i++) paso(s, s.a.map((f, j) => (pulsa && j === 1 && i > 130 && i % 20 < 3 ? BTN.SPEC : 0)), ev);
    const T = ev.map(e => e.t); assert.equal(T.includes('cabrotiti'), pulsa); assert.equal(T.includes('tarde'), !pulsa); assert.ok(T.includes('gana')); if (!pulsa) continue;
    const e = ev.find(q => q.t === 'cabrotiti'); assert.equal(e.p, 1); assert.ok(Math.abs(s.a[0].x - s.a[1].x) > 5000, 'los compañeros no se tapan');
  }
});
test('sin vidas se puede pedir una al compañero, pero no la última', () => {
  const s = lista(4, [0, 0, 1, 1]); tira(s.a[0]); hasta(s, () => s.a[0].vi === 0); corre(s, 60);
  for (let i = 0; i < 12; i++) paso(s, [i % 6 < 3 ? BTN.SPEC : 0, 0, 0, 0]); assert.deepEqual([s.a[0].vi, s.a[1].vi], [1, 2]);
  s.a[1].vi = 1; tira(s.a[0]); hasta(s, () => s.a[0].vi === 0); corre(s, 60); for (let i = 0; i < 12; i++) paso(s, [i % 6 < 3 ? BTN.SPEC : 0, 0, 0, 0]); assert.deepEqual([s.a[0].vi, s.a[1].vi], [0, 1]);
});
test('la misma pelea por equipos da lo mismo en dos navegadores y termina', () => {
  for (let j = 0; j < 4; j++) {
    const eq = [[0, 0, 1, 1], [0, 0, 0, 1, 1]][j % 2], esc = ['azotea', 'noria', 'bodega'][j % 3], L = ids.slice(0, eq.length), s = crea(L, esc, j + 1, eq), r = crea(L, esc, j + 1, eq), m = L.map((_, i) => mente(i + j)); let n = 0;
    for (; s.fase !== 'fin' && n < 20000; n++) { const b = L.map((_, i) => piensa(s, i, m[i], 3)); paso(s, b); paso(r, b); if (n % 50 === 0 && huella(s) !== huella(r)) assert.fail(`distintas en ${n}`); } assert.equal(s.fase, 'fin');
  }
});
test('por equipos en red: cinco navegadores con retraso acaban igual que el servidor y la cuenta dice los equipos', () => {
  const S = new BroncaSim('noria', { semilla: 9 }); S.o.eq = { 1: 0, 2: 1, 3: 0, 4: 1, 5: 1 }; ids.forEach((c, i) => S.addPlayer(i + 1, i % 2, c)); const red = [], viaje = (ida, f) => red.push([t + ida, f]); let t = 0;
  const C = ids.map((_, i) => { const c = new Sesion({ manda: d => viaje(2 + i, () => S.input(i + 1, d)), suceso: () => {}, retraso: 1 }); c.pid = i + 1; c.m = mente(i * 11 + 3); return c; });
  for (t = 0; t < 60 * 260 && !S.done; t++) { for (let k = 0; k < red.length;) if (red[k][0] <= t) red.splice(k, 1)[0][1](); else k++; S.step(); if (t % 2 === 0) { const p = S.paquete(); C.forEach((c, i) => viaje(2 + i, () => c.llega(structuredClone(p), c.pid))); } for (const c of C) if (c.s) c.tic(piensa(c.s, c.lado, c.m, 2)); }
  for (const c of C) assert.equal(c.fallos || 0, 0, 'huellas'); const R = S.result(); assert.ok(R.winner); assert.deepEqual(R.rows.map(q => [q.pid, q.eq]).sort((a, b) => a[0] - b[0]), [[1, 0], [2, 1], [3, 0], [4, 1], [5, 1]]); const g = R.rows[0].eq; for (const q of R.rows) assert.equal(q.wins, q.eq === g ? 1 : 0);
});

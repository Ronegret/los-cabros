import test from 'node:test';
import assert from 'node:assert/strict';
import { Partida, ATAQUES, TABLEROS, abs, largo, meta, carga, casilla, salida, jugadas } from '../shared/parchis/motor.js';
import { ParchisSim } from '../shared/parchis/red.js';
import { Room } from '../shared/room.js';

const dados = semilla => { let r = semilla; return () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 2 ** 32; }; }, C = Object.keys(ATAQUES);
for (const [n, me, eq] of [[2, 2], [3, 2], [4, 2], [5, 2], [4, 2, 1], [4, 4]]) test(`partidas enteras entre máquinas, ${n} cabros a ${me} fichas${eq ? ' por parejas' : ''}: todas acaban y el sitio no decide`, () => {
  const gana = Array(n).fill(0), min = []; let cierres = 0; for (let k = 0; k < 60; k++) { const m = new ParchisSim(Object.keys(TABLEROS)[k % 4], { azar: dados(k * 7919 + 3), meter: me, pareja: eq }); m.nivel = 1 + k % 3; for (let i = 0; i < n; i++) m.addPlayer(i + 1, i, C[(i + k) % 12], true); while (!m.done && m.n < 60 * 60 * 60) m.step(); assert.ok(m.done, `partida ${k}`); const r = m.result(); assert.equal(r.rows.find(q => q.pid === r.winner).bando, 1); assert.equal(r.rows[0].bando, 1); if (!r.extra.todas) cierres++; if (eq) assert.equal(r.extra.ganan.length, 2); gana[r.winner - 1]++; min.push(m.time / 60); }
  min.sort((a, b) => a - b); console.log(n, me, eq ? 'parejas' : '', 'minutos', min[30].toFixed(1), 'máximo', min.at(-1).toFixed(1), 'ganan', gana.join(' '), 'por cierre', cierres); assert.ok(min[30] < (me === 4 ? 26 : 17) && min.at(-1) < 45); assert.ok(Math.min(...gana) > 0);
});
test('los tableros: 13 casillas por brazo, la salida primero y con suerte, rayo y mesa segura', () => { for (const t of Object.values(TABLEROS)) { assert.equal(t.length, 13); assert.equal(t[0], 's'); for (const c of '?rm') assert.ok(t.includes(c)); } assert.equal(largo(4), 52); assert.equal(largo(5), 65); assert.equal(meta(4), 56); });
const mesa = (n, c = C, o) => { const g = new Partida(Array.from({ length: n }, (_, i) => ({ pid: i + 1, c: c[i] })), () => 0.5, 2, o); while (g.luego) g.paso(); return g; }, corre = g => { let k = 0; while (g.luego && k++ < 900) g.paso(); };
const pon = (g, i, da, us = [0, 1]) => { g.luego = null; g.s.de = i; g.s.da = da; g.s.us = us; g.s.otra = 0; g.s.fase = 'elige'; };
test('comer manda a casa y cuenta diez; en la mesa segura, con bocata y a la pareja, no', () => {
  const segura = TABLEROS.mesa.indexOf('m');
  for (const [p, bo, eq, come] of [[2, 0, 0, true], [2, 1, 0, false], [segura, 0, 0, false], [2, 0, 1, false]]) { const g = mesa(4, C, { eq }), a = eq ? 2 : 1, q = g.s.j[0], r = g.s.j[a]; assert.equal(casilla('mesa', 2), '.'); pon(g, 0, [1, 1]); q.f = [p - 1, -1, -1, -1]; r.f = [(p - salida(4, a) + largo(4)) % largo(4), -1, -1, -1]; r.b = [bo, 0, 0, 0]; assert.equal(abs(4, a, r.f[0]), p); g.mueve(0, 0); corre(g); assert.equal(r.f[0] === -1, come); assert.equal(q.f[0], come ? 12 : p); assert.equal(g.s.de, 1); assert.equal(r.b[0], 0); }
});
test('dos dados: cada uno mueve una ficha, con 5 o 6 se sale y los dobles repiten', () => {
  const g = mesa(2); pon(g, 0, [5, 2], [0, 0]); g.s.j[0].f = [3, 9, -1, -1]; const L = jugadas(g.s); assert.ok(L.some(([k, u]) => k === 2 && u === 0)); assert.ok(!L.some(([k, u]) => k === 2 && u === 1)); g.mueve(2, 0); corre(g); assert.equal(g.s.j[0].f[2], 0); assert.equal(g.s.fase, 'elige'); assert.deepEqual(g.s.us, [1, 0]);
  const h = mesa(2); h.s.j[h.s.de].f = [-1, -1, -1, -1]; const de = h.s.de; h.azar = () => 0.3; h.tira(); assert.deepEqual(h.s.da, [2, 2]); corre(h); assert.equal(h.s.de, de); assert.ok(h.s.j[de].f.some(p => p >= 0), 'sin fichas en juego se sale con cualquiera');
});
test('por parejas ganan las fichas de los dos', () => { const g = mesa(4, C, { eq: 1 }), M = meta(4); pon(g, 0, [1, 6]); g.s.j[0].f = [M - 1, M, 0, 0]; g.s.j[2].f = [M, 3, 0, 0]; g.mueve(0, 0); corre(g); assert.equal(g.s.gan, null); pon(g, 2, [6, 6]); g.s.j[2].f[1] = M - 2; g.mueve(1, 0); corre(g); assert.equal(g.s.gan, 3); });
test('cada ataque hace lo suyo, gasta la carga y deja tirar después', () => {
  for (const c of C) { const g = mesa(3, [c, 'x', 'y']); g.s.de = 0; g.pide('tira'); const [a, b] = g.s.j; a.f = [5, -1, -1, -1]; b.f = [22, -1, -1, -1]; b.k = 2; a.k = carga(3) - 1; g.ataca(1, 0); assert.ok(!g.luego, 'sin carga no sale'); a.k++; g.ataca(1, 0); corre(g); const A = ATAQUES[c]; assert.equal(b.f[0], 22 - A.n, c); assert.equal(a.k, 0); assert.equal(g.s.fase, 'tira'); if (A.tipo === 'duerme') assert.equal(b.z, 1); if (A.tipo === 'vacia') assert.equal(b.k, 0); if (A.tipo === 'roba') assert.equal(a.f[0], 5 + A.n); }
  const g = mesa(4, C, { eq: 1 }); g.s.de = 0; g.pide('tira'); g.s.j[0].k = 9; g.ataca(2, 0); assert.ok(!g.luego, 'a la pareja no');
});
test('en la sala: con retraso, quien calla no para la partida, quien se va deja el sitio y otro lo coge', async () => {
  const cola = [], r = new Room('X', (id, ev, d) => { if (ev === 'l') cola.push([id, structuredClone(d)]); }, {}), H = (i, e, d) => r.handle(i, e, d); r.join('a', 'a', 'a'); assert.ok((await H('a', 'mode', 'parchis')).ok); assert.ok((await H('a', 'start', 'mesa')).error); r.join('b', 'b', 'b'); await H('b', 'ready', true); assert.ok((await H('a', 'start', 'mesa')).ok);
  for (let i = 0; i < 400; i++) r.tick(); const g = r.sim.g, de = g.yo.pid; assert.ok(g.s.fase === 'tira'); await H(de === 1 ? 'b' : 'a', 'in', ['T', g.s.d]); assert.equal(g.s.da[0], 0, 'no es su turno'); await H(de === 1 ? 'a' : 'b', 'in', ['T', g.s.d - 1]); assert.equal(g.s.da[0], 0, 'pulsación vieja'); await H(de === 1 ? 'a' : 'b', 'in', ['T', g.s.d]); assert.ok(g.s.da[0]);
  for (const malo of [null, {}, ['M', g.s.d, 9, 0], ['M', g.s.d, 0, 7], ['A', g.s.d, 9, 9], ['A', g.s.d], 'x', [], ['M', g.s.d, '__proto__']]) { await H('a', 'in', malo); await H('b', 'in', malo); }
  r.drop('b'); r.rejoin('b2', 'b'); cola.length = 0; for (let i = 0; i < 70; i++) r.tick(); assert.ok(cola.some(q => q[0] === 'b2'), 'quien vuelve recibe el tablero');
  for (let i = 0; i < 60 * 50; i++) r.tick(); assert.ok(r.state === 'playing' && g.s.d > 4, 'sigue sin nadie a los mandos'); assert.ok(cola.length < 2500 / 8, `envíos ${cola.length}`);
  r.join('c', 'c', 'c'); assert.equal(g.s.j.length, 2); r.leave('b2'); for (let i = 0; i < 300 && r.state === 'playing'; i++) r.tick(); assert.equal(r.state, 'result'); assert.equal(r.result.winner, 1);
});

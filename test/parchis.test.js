import test from 'node:test';
import assert from 'node:assert/strict';
import { Partida, ATAQUES, abs, largo, meta, carga, casilla, salida } from '../shared/parchis/motor.js';
import { ParchisSim } from '../shared/parchis/red.js';
import { Room } from '../shared/room.js';

const dados = semilla => { let r = semilla; return () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 2 ** 32; }; }, C = Object.keys(ATAQUES);
test('partidas enteras entre máquinas: todas acaban, son cortas y el orden de salida no decide', () => {
  const gana = {}, min = {}, cierres = {}; for (let k = 0; k < 400; k++) { const n = 2 + k % 4, m = new ParchisSim('mesa', { azar: dados(k * 7919 + 3) }); m.nivel = 1 + k % 3; for (let i = 0; i < n; i++) m.addPlayer(i + 1, i, C[(i + k) % 12], true); while (!m.done && m.n < 60 * 60 * 30) m.step(); assert.ok(m.done, `partida ${k}`); const r = m.result(); assert.equal(r.rows[0].pid, r.winner); if (r.rows[0].metas < 2) cierres[n] = (cierres[n] || 0) + 1; (gana[n] ??= Array(n).fill(0))[r.winner - 1]++; (min[n] ??= []).push(m.time / 60); }
  for (const n in min) { min[n].sort((a, b) => a - b); console.log(n, 'cabros, minutos:', min[n][50].toFixed(1), 'máximo', min[n].at(-1).toFixed(1), 'ganan', gana[n].join(' '), 'por cierre', cierres[n] || 0); assert.ok(min[n][50] < 9); assert.ok(min[n].at(-1) < 12); }
});
const mesa = (n, c = C) => { const g = new Partida(Array.from({ length: n }, (_, i) => ({ pid: i + 1, c: c[i] })), () => 0.5); while (g.luego) g.paso(); return g; }, corre = g => { let k = 0; while (g.luego && k++ < 900) g.paso(); };
test('comer manda a casa y da otra tirada; en la mesa y con bocata no', () => {
  for (const [p, bo, come] of [[1, 0, true], [1, 1, false], [3, 0, false]]) { const g = mesa(4); g.s.de = 0; const q = g.s.j[0], r = g.s.j[1]; q.f = [p - 1, -1]; r.f = [(p - salida(4, 1) + largo(4)) % largo(4), -1]; r.b = [bo, 0]; assert.equal(abs(4, 1, r.f[0]), p); g.s.fase = 'elige'; g.s.dado = 1; g.mueve(0); corre(g); assert.equal(r.f[0] === -1, come); assert.equal(g.s.de, come ? 0 : 1); assert.equal(r.b[0], 0); }
  assert.equal(casilla(4, 3), 'm');
});
test('cada ataque hace lo suyo, gasta la carga y deja tirar después', () => {
  for (const c of C) { const g = mesa(3, [c, 'x', 'y']); g.s.de = 0; g.pide('tira'); const [a, b] = g.s.j; a.f = [5, -1]; b.f = [12, -1]; b.k = 2; a.k = carga(3) - 1; g.ataca(1, 0); assert.ok(!g.luego, 'sin carga no sale'); a.k++; g.ataca(1, 0); corre(g); const A = ATAQUES[c]; assert.equal(b.f[0], 12 - A.n, c); assert.equal(a.k, 0); assert.equal(g.s.fase, 'tira'); if (A.tipo === 'duerme') assert.equal(b.z, 1); if (A.tipo === 'vacia') assert.equal(b.k, 0); if (A.tipo === 'roba') assert.equal(a.f[0], 9); }
  assert.equal(meta(5), 33);
});
test('en la sala: con retraso, quien calla no para la partida, quien se va deja el sitio y otro lo coge', async () => {
  const cola = [], r = new Room('X', (id, ev, d) => { if (ev === 'l') cola.push([id, structuredClone(d)]); }, {}), H = (i, e, d) => r.handle(i, e, d); r.join('a', 'a', 'a'); assert.ok((await H('a', 'mode', 'parchis')).ok); assert.ok((await H('a', 'start', 'mesa')).error); r.join('b', 'b', 'b'); await H('b', 'ready', true); assert.ok((await H('a', 'start', 'mesa')).ok);
  for (let i = 0; i < 400; i++) r.tick(); const g = r.sim.g, de = g.yo.pid; assert.ok(g.s.fase === 'tira'); await H(de === 1 ? 'b' : 'a', 'in', ['T', g.s.d]); assert.equal(g.s.dado, 0, 'no es su turno'); await H(de === 1 ? 'a' : 'b', 'in', ['T', g.s.d - 1]); assert.equal(g.s.dado, 0, 'pulsación vieja'); await H(de === 1 ? 'a' : 'b', 'in', ['T', g.s.d]); assert.ok(g.s.dado);
  for (const malo of [null, {}, ['M', g.s.d, 9], ['A', g.s.d, 9, 9], ['A', g.s.d], 'x', [], ['M', g.s.d, '__proto__']]) { await H('a', 'in', malo); await H('b', 'in', malo); }
  r.drop('b'); r.rejoin('b2', 'b'); cola.length = 0; for (let i = 0; i < 70; i++) r.tick(); assert.ok(cola.some(q => q[0] === 'b2'), 'quien vuelve recibe el tablero');
  for (let i = 0; i < 60 * 40; i++) r.tick(); assert.ok(r.state === 'playing' && g.s.d > 4, 'sigue sin nadie a los mandos'); assert.ok(cola.length < 2500 / 8, `envíos ${cola.length}`);
  r.join('c', 'c', 'c'); assert.equal(g.s.j.length, 2); r.leave('b2'); for (let i = 0; i < 300 && r.state === 'playing'; i++) r.tick(); assert.equal(r.state, 'result'); assert.equal(r.result.winner, 1);
});

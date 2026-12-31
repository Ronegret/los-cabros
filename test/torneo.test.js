import test from 'node:test';
import assert from 'node:assert/strict';
import { TorneoSim, sortea } from '../shared/lucha/torneo.js';
import { Room } from '../shared/room.js';

const juega = (T, tope = 400000) => { const js = new Set(), cuadros = []; for (let n = 0; n < tope && !T.done; n++) { T.step(); const m = n % 2 ? T.paquete() : null; if (m) { js.add(m.j); if (m.t) cuadros.push(m.t); } } const m = T.paquete(); if (m?.t) cuadros.push(m.t); return { js, cuadros }; };
const monta = (n, semilla = 5) => { const T = new TorneoSim(null, { semilla }); for (let i = 1; i <= n; i++) T.addPlayer(i, i % 2, i % 2 ? 'charles' : 'rodrigo', true); T.nivel = 3; return T; };

test('el sorteo da un cuadro sin huecos para 2, 3, 4 y 5', () => {
  for (const [n, partidos] of [[2, 1], [3, 2], [4, 3], [5, 4]]) {
    const P = sortea(Array.from({ length: n }, (_, i) => i + 1), Math.random), dentro = P.flatMap(m => [m.a, m.b]);
    assert.equal(P.length, partidos); assert.deepEqual(dentro.filter(Number.isInteger).sort(), Array.from({ length: n }, (_, i) => i + 1));
    P.forEach((m, i) => [m.a, m.b].forEach(x => { if (typeof x === 'object') assert.ok(x.de < i, 'solo depende de peleas anteriores'); })); assert.equal(P.at(-1).n, 'Final');
  }
});

test('un torneo de 3, 4 o 5 acaba con un campeón, un segundo y el resto detrás', () => {
  for (const n of [3, 4, 5]) {
    const T = monta(n), { cuadros } = juega(T); assert.ok(T.done, `el de ${n} acaba`);
    const R = T.result(); assert.equal(R.rows.length, n); assert.equal(R.rows[0].pid, R.winner); assert.deepEqual(R.rows.slice(0, 3).map(r => r.pos), [1, 2, 3]);
    assert.equal(cuadros.at(-1).p.at(-1).g, R.winner); assert.ok(R.rows[0].wins >= 2 - (n === 3));
  }
});

test('quien se va pierde su pelea y el torneo sigue', () => {
  const T = monta(4); T.step(); T.step(); const se = T.partidos[2 - 1].a; T.removePlayer(se); juega(T);
  assert.ok(T.done); assert.notEqual(T.result().winner, se); assert.equal(T.partidos[1].g, T.partidos[1].b);
});

test('si se van todos menos uno, ese es el campeón', () => {
  const T = monta(3); T.step(); T.step(); T.removePlayer(1); T.removePlayer(2); juega(T); assert.equal(T.result().winner, 3);
});

test('la sala pide 3, deja repetir cabro y quien vuelve a medias recibe la pelea entera', async () => {
  const sale = [], r = new Room('X', (id, e, d) => { sale.push([id, e, d]); }, {}), H = (id, e, d) => r.handle(id, e, d);
  for (const id of ['a', 'b']) r.join(id, id, 't' + id);
  await H('a', 'mode', 'torneo'); await H('b', 'ready', true); assert.match((await H('a', 'start', 'bar')).error, /3 cabros/);
  r.join('c', 'c', 'tc'); await H('c', 'ready', true); for (const id of ['a', 'b', 'c']) await H(id, 'char', 0);
  assert.deepEqual(r.members.map(m => m.ch), [0, 0, 0], 'los tres con el mismo cabro'); assert.ok(!(await H('a', 'start', 'bar'))?.error);
  for (let i = 0; i < 700; i++) r.tick(); assert.ok(sale.some(x => x[1] === 'l' && x[2].t)); assert.ok(r.sim.sim.s.n > 100);
  r.drop('c'); sale.length = 0; r.rejoin('c2', 'tc'); for (let i = 0; i < 4; i++) r.tick();
  const m = sale.filter(x => x[0] === 'c2' && x[1] === 'l').map(x => x[2]).find(q => q.e); assert.ok(m?.t && m.o.length === 2);
});

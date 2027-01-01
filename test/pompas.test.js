import test from 'node:test';
import assert from 'node:assert/strict';
import { PompaSim, SesionPompa } from '../shared/pompas/red.js';
import { ORDEN, ETAPAS } from '../shared/pompas/motor.js';
import { Room } from '../shared/room.js';
import { BTN } from '../shared/config.js';

const juega = (n, modo, semilla, es = 'santiago', nivel = 2) => { const m = new PompaSim(es, { modo, semilla }); m.nivel = nivel; for (let i = 0; i < n; i++) m.addPlayer(i + 1, i, 'rodrigo', true); let k = 0; while (!m.done && k++ < 60 * 60 * 12) m.step(); return m; };
for (const es of ORDEN) test(`Pompazo, ${ETAPAS[es].name}: acaba en las tres formas`, () => {
  for (let i = 1; i <= 5; i++) { const m = juega(i, 'juntos', i * 77, es), n = Math.max(2, i), t = juega(n, 'todos', i * 13, es), q = juega(Math.max(3, i), 'equipos', i * 17, es), R = q.result(); assert.ok(m.done && t.done && q.done); assert.ok(t.result().winner); assert.ok(R.extra.eq >= 0 && R.rows[0].eq === R.extra.eq); }
});
test('Pompazo: la misma semilla da la misma partida', () => assert.deepEqual(juega(4, 'juntos', 9, 'isla').s, juega(4, 'juntos', 9, 'isla').s));
test('Pompazo en la sala: a solas se puede, y el navegador ve lo mismo que el servidor con retraso', async () => {
  const cola = [], envia = [], r = new Room('P', (id, ev, d) => { if (ev === 'l') cola.push([r.ticks + 6, id, structuredClone(d)]); }, {}); r.join('a', 'a', 'a'); const H = (i, e, d) => r.handle(i, e, d);
  assert.ok((await H('a', 'mode', 'burbujas')).ok); assert.ok((await H('a', 'start', 'santiago')).ok); for (let i = 0; i < 60; i++) r.tick(); assert.equal(r.sim.s.a.length, 1); await H('a', 'lobby', 'modo');
  r.join('b', 'b', 'b'); assert.ok((await H('a', 'barril', 'equipos')).ok); await H('a', 'bot', {}); await H('a', 'bot', {}); await H('b', 'ready', true); cola.length = 0; assert.ok((await H('a', 'start', 'club')).ok); assert.equal(r.sim.s.vs, 2); const q = k => r.sim.s.a.find(f => f.pid === r.member(k).pid); assert.equal(q('a').eq, q('b').eq);
  const S = ['a', 'b'].map(id => new SesionPompa({ manda: d => envia.push([r.ticks + 6, id, d]), suceso() {} })), donde = new Map(); let mal = 0, mide = 0;
  for (let i = 0; i < 1500; i++) { r.tick(); while (cola[0]?.[0] <= r.ticks) { const [, id, d] = cola.shift(); S[id === 'a' ? 0 : 1].llega(d, r.member(id).pid); } while (envia[0]?.[0] <= r.ticks) { const [, id, d] = envia.shift(); H(id, 'in', d); } S.forEach((z, k) => z.tic([BTN.R, BTN.L][(Math.floor(i / 50) + k) % 2] | (i % 90 < 12 ? BTN.JUMP : 0) | (i % 40 < 3 ? BTN.ATK : 0))); const v = q('a'), k = S[0].s; if (k) { const f = k.a.find(z => z.pid === v.pid); donde.set(k.n, [f.x, f.y, f.e]); } const t = donde.get(r.sim.s.n); if (t && t[2] === 'pie' && v.e === 'pie') { mide++; if (Math.abs(t[0] - v.x) + Math.abs(t[1] - v.y) > 2000) mal++; } }
  console.log('separación', mal, mide); assert.ok(S[0].s.n > 900); assert.ok(mide > 300 && mal < mide * 0.05);
});

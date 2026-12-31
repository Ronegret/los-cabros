import test from 'node:test';
import assert from 'node:assert/strict';
import { LuchaSim, Sesion } from '../shared/lucha/red.js';
import { mente, piensa } from '../shared/lucha/cpu.js';

test('con mala conexión (120 ms y atascos de hasta 400) la pelea no se congela ni se desajusta', () => {
  let a = 5, t = 0; const az = () => (a = (a * 16807) % 2147483647) / 2147483647, S = new LuchaSim(0, { semilla: 80 }); S.addPlayer('a', 0, 'rodrigo'); S.addPlayer('b', 1, 'charles');
  const linea = () => ({ q: [], u: 0 }), envia = (L, f) => { L.u = Math.max(L.u, t + 4 + az() * 6 + (az() < 0.012 ? 9 + az() * 15 : 0)); L.q.push([L.u, f]); }, corre = L => { while (L.q[0]?.[0] <= t) L.q.shift()[1](); };
  const C = ['a', 'b'].map((pid, i) => { const o = { pid, up: linea(), down: linea(), m: mente(i + 9), quieto: 0 }; o.ses = new Sesion({ manda: d => envia(o.up, () => S.input(pid, d)), suceso() {} }); return o; });
  for (; t < 60 * 50; t++) {
    for (const o of C) corre(o.up); S.step(); if (t % 2 === 0) { const p = JSON.stringify(S.paquete()); for (const o of C) envia(o.down, () => o.ses.llega(JSON.parse(p), o.pid)); }
    for (const o of C) { corre(o.down); const z = o.ses; if (z.s && !z.tic(piensa(z.s, z.lado, o.m, 2)) && z.s.n - z.conf.n > 30) o.quieto++; }
  }
  for (const o of C) { assert.ok(o.quieto <= 6, `${o.quieto} tics congelado`); assert.equal(o.ses.fallos || 0, 0); }
});

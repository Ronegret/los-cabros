import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/lucha/motor.js';
import { LuchaSim, Sesion } from '../shared/lucha/red.js';
import { mente, piensa } from '../shared/lucha/cpu.js';
import { CABROS } from '../shared/lucha/golpes.js';
import { BTN } from '../shared/config.js';
import { Room } from '../shared/room.js';
import { MODES } from '../shared/modes.js';

const lista = (a = 'rodrigo', b = 'charles', dx = 50) => { const s = crea(a, b); for (let i = 0; i < 152; i++) paso(s, 0, 0); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; s.log = []; return s; };
const run = (s, n, b0 = 0, b1 = 0) => { for (let i = 0; i < n; i++) paso(s, typeof b0 === 'function' ? b0(i) : b0, typeof b1 === 'function' ? b1(i) : b1, s.log); };
const son = (s, t) => s.log.filter(e => e.t === t), toca = b => i => (i % 8 < 4 ? b : 0);

test('la cadena de tres golpes entra y manda contra la pared', () => { const s = lista(); run(s, 60, toca(BTN.ATK)); assert.deepEqual(son(s, 'da').map(e => e.n), [1, 2, 3]); assert.equal(s.a[1].e, 'vuela'); });
test('lanzar, subir detrás y combo aéreo con rebote en el suelo', () => { const s = lista(); run(s, 14, BTN.U | BTN.ATK); run(s, 90, toca(BTN.ATK)); assert.ok(s.a[0].max >= 4, `combo ${s.a[0].max}`); assert.ok(son(s, 'rebota').length); });
test('atrás y abajo cubren; el agarre rompe la cobertura', () => {
  for (const b of [BTN.R, BTN.D]) { const s = lista(); run(s, 10, i => (i < 3 ? BTN.ATK : 0), b); assert.equal(son(s, 'cubre').length, 1); assert.equal(s.a[1].hp, CABROS.charles.vida); }
  const s = lista('rodrigo', 'charles', 42); run(s, 40, i => (i < 3 ? BTN.R | BTN.ATK : 0), BTN.D); assert.equal(son(s, 'da')[0]?.a, 1);
});
test('súper: foto fija, acto con daño y todos libres al acabar', () => { const s = lista(); s.a[0].ki = 10000; run(s, 400, i => (i < 3 ? BTN.U | BTN.SPEC : 0)); assert.equal(son(s, 'acto').length, 1); assert.equal(son(s, 'finacto').length, 1); assert.ok(s.a[1].hp <= CABROS.charles.vida - 300); assert.equal(s.a[0].e, 'quieto'); });
test('la pesa sale, golpea, se queda en el suelo y se recoge', () => { const s = lista('rodrigo', 'charles', 220); run(s, 70, i => (i < 3 ? BTN.SPEC : 0)); assert.equal(son(s, 'da').length, 1); assert.equal(s.a[0].sin, 1); run(s, 300); assert.equal(s.a[0].sin, 0); });
test('ningún golpe se queda sin dibujo y todos acaban', () => { for (const c in CABROS) for (const [k, g] of Object.entries(CABROS[c].golpes)) { assert.ok(g.clip, k); const s = lista(c, 'rodrigo', 300); Object.assign(s.a[0], { e: 'golpe', m: k, t: 0, y: g.aire ? 9000 : 0 }); run(s, 160); assert.notEqual(s.a[0].e, 'golpe', `${c} ${k}`); } });
test('cuarenta combates de la máquina: siempre acaban y nadie queda bloqueado', () => {
  const gana = [0, 0, 0]; let tics = 0, mx = 0; for (let j = 0; j < 40; j++) { const s = crea('rodrigo', 'charles'), m = [mente(j * 7 + 1), mente(j * 13 + 5)]; while (s.fase !== 'fin' && s.n < 60 * 600) paso(s, piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)); assert.equal(s.fase, 'fin'); gana[s.gana + 1]++; tics += s.n; mx = Math.max(mx, s.a[0].max, s.a[1].max); }
  console.log('empate/rodrigo/charles', gana, 's por combate', Math.round(tics / 40 / 60), 'combo máx', mx);
});
test('copiar y repetir da el mismo resultado', () => { const s = lista(), m = [mente(3), mente(9)], B = []; for (let i = 0; i < 900; i++) { const b = [piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)]; B.push(b); paso(s, ...b); } const c = copia(lista()); for (const b of B) paso(c, ...b); assert.equal(huella(c), huella(s)); });
test('online con retraso y saltos: los dos navegadores acaban igual que el servidor y mi golpe sale al instante', () => {
  const S = new LuchaSim('x', {}); S.addPlayer(1, 0, 'rodrigo'); S.addPlayer(2, 1, 'charles'); const red = [], azar = (() => { let a = 5; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(); let t = 0;
  const viaje = (ida, f) => red.push([t + ida + Math.floor(azar() * 3), f]); const C = [1, 2].map((pid, i) => { const c = new Sesion({ manda: d => viaje(4 + i * 2, () => S.input(pid, d)), suceso: () => {}, retraso: 1 }); c.pid = pid; c.m = mente(pid * 11); return c; });
  let lento = 0; for (t = 0; t < 60 * 90; t++) {
    for (let k = 0; k < red.length;) if (red[k][0] <= t) red.splice(k, 1)[0][1](); else k++;
    S.step(); if (t % 2 === 0) { const p = S.paquete(); C.forEach((c, i) => viaje(4 + i * 2, () => c.llega(structuredClone(p), c.pid))); }
    for (const c of C) if (c.s) c.tic(piensa(c.s, c.lado, c.m, 2)); if (C[0].s && t > 200) lento = Math.max(lento, C[0].s.n - C[0].conf.n);
  }
  for (const c of C) { assert.equal(c.fallos || 0, 0, 'huellas'); assert.ok(c.margen > 0.5, `margen ${c.margen}`); } console.log('predicción máx', lento, 'rebobinado máx', C.map(c => c.peor), 'margen', C.map(c => c.margen.toFixed(1)));
});
test('en la sala: el modo reparte a los dos que pelean, los demás miran y sale un resultado', async () => {
  const visto = {}, r = new Room('X', (id, ev, d) => { (visto[id] ??= {})[ev] = d; if (ev === 'l') visto[id].n = (visto[id].n || 0) + 1; }, {});
  for (const k of ['a', 'b', 'c']) r.join(k, k, k); for (const k of ['b', 'c']) await r.handle(k, 'ready', true);
  assert.ok((await r.handle('a', 'mode', 'lucha')).ok); assert.equal(new Set(r.members.map(m => m.ch)).size, 3); assert.ok((await r.handle('a', 'start', MODES.lucha.stages[0].id)).ok);
  assert.deepEqual(r.sim.orden, [1, 2]); for (let i = 0; i < 400; i++) r.tick(); assert.ok(visto.c.n > 50); assert.ok(!visto.a.s); await r.handle('c', 'in', [500, 32, 32]);
  r.leave('b'); r.tick(); assert.equal(r.state, 'result'); assert.equal(visto.c.result.winner, 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { BarrilSim, SesionBarril } from '../shared/barriles/red.js';
import { ORDEN, crea, entra, paso, en, DURA, RELOJ, VELOZ } from '../shared/barriles/motor.js';
import { Room } from '../shared/room.js';
import { BTN } from '../shared/config.js';

const juega = (n, modo, semilla, nivel = 3, etapa = 'bodega') => { const m = new BarrilSim(etapa, { modo, semilla }); m.nivel = nivel; for (let i = 0; i < n; i++) m.addPlayer(i + 1, i, 'rodrigo', true); let k = 0; while (!m.done && k++ < 60 * 60 * 12) m.step(); return m; };
test('partidas enteras entre máquinas: todas acaban, en grupo y a solas', () => {
  const r = { gana: 0, t: [] }; for (let i = 1; i <= 24; i++) { const m = juega(1 + i % 5, 'juntos', i * 77); assert.ok(m.done, `coop ${i}`); r.gana += m.result().extra.logro; r.t.push(Math.round(m.time)); } console.log('coop', r);
  for (let i = 1; i <= 8; i++) { const m = juega(2 + i % 4, 'todos', i * 91); assert.ok(m.done, `todos ${i}`); assert.ok(m.result().winner); }
});
for (const e of ORDEN) test(`etapa ${e}: acaba en los tres modos y la máquina sobrevive lo bastante`, () => {
  const r = { gana: 0, t: [] }; for (let i = 1; i <= 10; i++) { const m = juega(1 + i % 5, 'juntos', i * 77, 3, e); assert.ok(m.done, `${e} juntos ${i}`); r.gana += m.result().extra.logro; r.t.push(Math.round(m.time)); } console.log(e, r);
  for (let i = 1; i <= 5; i++) { const n = 3 + i % 3, m = juega(n, 'equipos', i * 13, 3, e), R = m.result(); assert.ok(m.done); assert.ok(R.extra.eq >= 0 && R.rows[0].eq === R.extra.eq); assert.ok(juega(n, 'todos', i * 17, 3, e).result().winner); }
});
test('un compañero rescata al que cae y el barril propio también tumba', () => {
  const m = new BarrilSim('bodega', { semilla: 5 }); m.addPlayer(1, 0, 'rodrigo'); m.addPlayer(2, 1, 'charles'); const pon = (a, b) => { const s = m.s; m.players.forEach(p => { p.queue = [[p.ack + 1, p.id === 1 ? a : b]]; }); m.step(); return s; };
  for (let i = 0; i < 132; i++) pon(0, 0); m.s.en.forEach(e => { e.x = 14500; e.y = 500; e.inv = 1e9; e.e = 'dano'; e.t = -1e9; }); m.s.a[0].inv = 0; pon(BTN.ATK, 0); for (let i = 0; i < 190; i++) pon(0, 0);
  assert.equal(m.s.a[0].e, 'caido'); Object.assign(m.s.a[1], { x: 1500, y: 500 }); for (let i = 0; i < 70; i++) pon(0, 0); assert.equal(m.s.a[0].e, 'pie'); assert.equal(m.s.a[1].sa, 1);
});
test('en la sala: a solas se puede, cualquiera elige forma solo si es el Host, y el navegador ve lo mismo que el servidor con retraso', async () => {
  const cola = [], r = new Room('X', (id, ev, d) => { if (ev === 'l') cola.push([r.ticks + 6, id, structuredClone(d)]); }, {}); r.join('a', 'a', 'a'); const H = (i, e, d) => r.handle(i, e, d);
  assert.ok((await H('a', 'mode', 'barriles')).ok); assert.ok((await H('a', 'start', 'bodega')).ok); for (let i = 0; i < 300; i++) r.tick(); assert.ok(r.sim.s.a.length === 1); await H('a', 'lobby', 'modo');
  r.join('b', 'b', 'b'); assert.ok((await H('b', 'barril', 'todos')).error); await H('b', 'ready', true); assert.ok((await H('a', 'start', 'bodega')).ok);
  const S = ['a', 'b'].map((id, k) => new SesionBarril({ manda: d => envia.push([r.ticks + 6, id, d]), suceso() {} })), envia = []; const donde = new Map(); let mal = 0, mide = 0;
  for (let i = 0; i < 1500; i++) { r.tick(); while (cola[0]?.[0] <= r.ticks) { const [, id, d] = cola.shift(); S[id === 'a' ? 0 : 1].llega(d, r.member(id).pid); } while (envia[0]?.[0] <= r.ticks) { const [, id, d] = envia.shift(); H(id, 'in', d); } S.forEach((q, k) => q.tic([BTN.R, BTN.D, BTN.L, BTN.U][(Math.floor(i / 40) + k) % 4])); const v = r.sim.s.a[0], k = S[0].s; if (k) donde.set(k.n, [k.a[0].x, k.a[0].y, k.a[0].e]); const t = donde.get(r.sim.s.n); if (t && t[2] === 'pie' && v.e === 'pie') { mide++; if (Math.abs(t[0] - v.x) + Math.abs(t[1] - v.y) > 300) mal++; } }
  console.log('separación', mal, mide); assert.ok(S[0].s.n > 900); assert.ok(mide > 300 && mal < mide * 0.05);
});
test('por equipos en la sala: las dos personas van juntas, el compañero puede rescatar y nadie puede elegirlo sin ser el Host', async () => {
  const r = new Room('Y', () => {}, {}); r.join('a', 'a', 'a'); const H = (i, e, d) => r.handle(i, e, d); await H('a', 'mode', 'barriles'); assert.ok((await H('a', 'barril', 'equipos')).ok); await H('a', 'bot', {}); await H('a', 'bot', {}); r.join('b', 'b', 'b'); await H('b', 'ready', true); assert.ok((await H('b', 'barril', 'todos')).error);
  assert.ok((await H('a', 'start', 'metro')).ok); const s = r.sim.s, f = k => s.a.find(q => q.pid === r.member(k).pid); assert.equal(s.vs, 2); assert.equal(s.es, 'metro'); assert.equal(f('a').eq, f('b').eq); assert.equal(s.a.filter(q => q.eq === 1).length, 2);
  for (let i = 0; i < 400; i++) r.tick(); Object.assign(f('a'), { e: 'caido', t: 0, res: 0 }); Object.assign(f('b'), { e: 'pie', x: f('a').x, y: f('a').y, inv: 500 }); for (let i = 0; i < 80; i++) r.tick(); assert.equal(f('a').e, 'pie');
});
const mesa = (ro = 0, es = 'bodega') => { const s = crea(7, 0, es, ro); entra(s, 1, 'rodrigo'); while (s.fase === 'intro') paso(s, [0]); s.en.forEach(e => { e.x = 14500; e.y = 8500; e.inv = 1e9; e.e = 'dano'; e.t = -1e9; }); s.a[0].inv = 1e9; return s; };
test('cada mejora sube un solo paso, las cajas de hierro aguantan dos explosiones y lo que se deja arde', () => {
  const s = mesa(), f = s.a[0]; assert.deepEqual([f.max, f.alc, f.vel], [1, 1, 0]); const v = VELOZ(f); for (const k of ['barril', 'chorro', 'rapido']) { s.po.push({ c: 0, k, t: 0 }); paso(s, [0]); } assert.deepEqual([f.max, f.alc, f.vel], [2, 2, 1]); assert.ok(VELOZ(f) - v <= 6);
  s.g[en(1, 0)] = DURA; const tira = () => { const ev = []; paso(s, [0], ev); paso(s, [BTN.ATK], ev); for (let i = 0; i < 200; i++) paso(s, [0], ev); return ev.map(e => e.t); }; assert.ok(tira().includes('raja')); assert.equal(s.g[en(1, 0)], 2); s.oc = [[en(1, 0), 'bocata']]; assert.ok(tira().includes('caja')); assert.equal(s.po[0].k, 'bocata'); assert.ok(tira().includes('quema')); assert.equal(s.po.length, 0);
});
test('la salida está bajo una caja, solo se abre sin malos, y si le da una explosión salen dos', () => {
  const s = mesa(), P = s.pu; assert.ok(P && s.g[P.c] >= 2 && !P.v); const f = s.a[0], ve = c => { f.x = c % 15 * 1000 + 500; f.y = Math.floor(c / 15) * 1000 + 500; }; s.g[P.c] = 0; P.v = 1; ve(P.c); paso(s, [0]); assert.equal(s.fase, 'juega'); const n = s.en.length, ev = []; s.fu.push({ c: P.c, t: 5, d: -1, fin: 0, p: 1 }); paso(s, [0], ev); assert.equal(s.en.length, n + 2); assert.ok(ev.some(e => e.t === 'salen'));
  s.en = []; ve(0); paso(s, [0]); assert.equal(P.ab, 1); assert.equal(s.fase, 'juega'); ve(P.c); paso(s, [0]); assert.equal(s.fase, 'corte'); assert.equal(s.ro, 1);
});
test('cuando se acaba el tiempo llegan refuerzos, y se puede seguir por la pantalla en la que se cayó', async () => {
  const s = mesa(), n = s.en.length; s.t = RELOJ - 1; paso(s, [0]); assert.equal(s.en.length, n + 1); assert.ok(s.en.at(-1).ra);
  const r = new Room('Z', () => {}, {}); r.join('a', 'a', 'a'); await r.handle('a', 'mode', 'barriles'); assert.ok((await r.handle('a', 'start', 'metro:4')).ok); assert.equal(r.sim.s.ro, 4); assert.ok(r.sim.s.a[0].max > 1); await r.handle('a', 'lobby', 'modo'); assert.ok((await r.handle('a', 'start', 'metro:99')).ok); assert.equal(r.sim.s.ro, 7);
});

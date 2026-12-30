import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../shared/room.js';
import { MENU, MODES } from '../shared/modes.js';
import { LISTOS } from '../shared/lucha/golpes.js';
import { CHARACTERS, TICK } from '../shared/config.js';

const sala = async (n, modo) => {
  const got = [], r = new Room('ABCD', (id, ev, d) => got.push([id, ev, d]), { save: async () => 'X' }), H = (id, ev, d) => r.handle(id, ev, d);
  for (const k of 'abcde'.slice(0, n)) { r.join(k, k.toUpperCase(), k); await H(k, 'ready', true); }
  await H('a', 'step', 'modo'); if (modo) await H('a', 'mode', modo); r.got = got; r.H = H; return r;
};
const ticks = (r, n) => { for (let i = 0; i < n; i++) r.tick(); };

test('la sala ofrece tres modos y todos arrancan con un grupo de cinco', async () => {
  assert.deepEqual(MENU.map(k => MODES[k].name), ['Arena', 'Duelo', 'Aventura']);
  for (const k of MENU) { const r = await sala(5, k); assert.ok((await r.H('a', 'start', MODES[k].stages[0].id)).ok, k); ticks(r, 400); assert.equal(r.state, 'playing'); assert.ok(r.sim.time > 0, k); assert.equal(new Set(r.members.map(m => m.ch)).size, 5, k); }
});
test('duelo por turnos: pelean dos con cabros que ya saben, quien gana se queda y pasa el siguiente', async () => {
  const r = await sala(4, 'lucha'), p = k => r.member(k).pid;
  await r.H('d', 'char', 10); assert.equal(r.member('d').want, 10);
  await r.H('a', 'start', 'bar'); assert.deepEqual(r.sim.orden, [p('a'), p('b')]); for (const k of 'ab') assert.ok(LISTOS[CHARACTERS[r.member(k).ch].id]);
  const gana = q => { r.sim.result = () => ({ winner: p(q), rows: [] }); r.sim.done = true; r.finish(); };
  gana('b'); assert.deepEqual(r.result.sigue, ['B', 'C']);
  await r.H('a', 'start', 'bar'); assert.deepEqual(r.sim.orden, [p('b'), p('c')]); assert.equal(r.member('d').ch, 10, 'quien mira conserva el suyo');
  gana('c'); await r.H('a', 'start', 'bar'); assert.deepEqual(r.sim.orden, [p('c'), p('d')]); assert.ok(LISTOS[CHARACTERS[r.member('d').ch].id]);
  gana('c'); assert.deepEqual(r.result.sigue, ['C', 'A']); r.leave('a'); await r.H('b', 'start', 'bar'); assert.deepEqual(r.sim.orden, [p('c'), p('b')]);
});
test('con una sola persona, siempre pelea ella y las máquinas se turnan', async () => {
  const r = await sala(1); for (let i = 0; i < 3; i++) await r.H('a', 'bot', {}); await r.H('a', 'mode', 'lucha');
  const rivales = new Set(); for (let i = 0; i < 3; i++) { await r.H('a', 'start', 'bar'); assert.equal(r.sim.orden[0], r.member('a').pid); const b = r.sim.orden[1]; rivales.add(b); r.sim.result = () => ({ winner: r.sim.orden[0], rows: [] }); r.finish(); } assert.equal(rivales.size, 3);
});
test('la pelea espera a que carguen todos, sin quedarse esperando para siempre', async () => {
  const r = await sala(3, 'bronca'); r.esperaCarga = true; await r.H('a', 'start', 'azotea'); ticks(r, 5 * TICK); assert.equal(r.sim.time, 0);
  await r.H('a', 'cargado'); await r.H('b', 'cargado'); ticks(r, TICK); assert.equal(r.sim.time, 0); assert.deepEqual(r.got.at(-1)[2].cargan, [r.member('c').pid]);
  await r.H('c', 'cargado'); ticks(r, 10); assert.ok(r.sim.time > 0);
  const q = await sala(2, 'etapas'); q.esperaCarga = true; await q.H('a', 'start', 'barrio'); q.drop('b'); await q.H('a', 'cargado'); ticks(q, 5); assert.ok(q.sim.time > 0, 'no espera a quien se ha caído');
  const z = await sala(2, 'bronca'); z.esperaCarga = true; await z.H('a', 'start', 'azotea'); ticks(z, 21 * TICK); assert.ok(z.sim.time > 0, 'a los 20 s empieza');
});
test('si se cae el anfitrión, otro lleva la sala y al volver la recupera con su partida', async () => {
  const r = await sala(3), a = r.member('a').pid; r.saveCode = 'CLAVE'; r.drop('a'); ticks(r, 9 * TICK); assert.equal(r.host, r.member('b').pid); assert.match((await r.H('b', 'save')).error, /creó la sala/); assert.ok((await r.H('b', 'mode', 'lucha')).ok);
  r.rejoin('a2', 'a'); assert.equal(r.host, a); assert.equal(r.saveCode, 'CLAVE');
  r.drop('a2'); ticks(r, 46 * TICK); assert.equal(r.size, 2); assert.equal(r.duena, r.host); assert.equal(r.saveCode, null);
});
test('cambiar de modo tras una pelea no obliga a prepararse otra vez', async () => {
  const r = await sala(3, 'bronca'); await r.H('a', 'start', 'azotea'); await r.H('a', 'lobby', 'modo'); assert.equal(r.step, 'modo'); assert.equal(r.pending().length, 0); assert.ok((await r.H('a', 'mode', 'lucha')).ok); assert.ok((await r.H('a', 'start', 'bar')).ok);
});

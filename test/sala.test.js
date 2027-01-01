import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../shared/room.js';
import { MENU, MODES } from '../shared/modes.js';
import { NIVELES } from '../shared/aventura/dificultad.js';
import { LISTOS } from '../shared/lucha/golpes.js';
import { CHARACTERS, TICK } from '../shared/config.js';

const sala = async (n, modo) => {
  const got = [], r = new Room('ABCD', (id, ev, d) => got.push([id, ev, d]), { save: async () => 'X' }), H = (id, ev, d) => r.handle(id, ev, d);
  for (const k of 'abcde'.slice(0, n)) { r.join(k, k.toUpperCase(), k); await H(k, 'ready', true); }
  await H('a', 'step', 'modo'); if (modo) await H('a', 'mode', modo); r.got = got; r.H = H; return r;
};
const ticks = (r, n) => { for (let i = 0; i < n; i++) r.tick(); };

test('la sala ofrece siete modos y todos arrancan con un grupo de cinco', async () => {
  assert.deepEqual(MENU.map(k => MODES[k].name), ['Arena', 'Duelo', 'Aventura', 'Barrilazo', 'Pompazo', 'Chapazo', 'Cabrochís']);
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
  const q = await sala(2, 'etapas'); q.esperaCarga = true; await q.H('a', 'start', 'barrio'); q.drop('b'); await q.H('a', 'cargado'); ticks(q, 4 * TICK); assert.ok(q.sim.time > 0, 'no espera a quien se ha caído');
  const z = await sala(2, 'bronca'); z.esperaCarga = true; await z.H('a', 'start', 'azotea'); ticks(z, 21 * TICK); assert.ok(z.sim.time > 0, 'a los 20 s empieza');
});
test('si se cae el anfitrión, otro lleva la sala y al volver la recupera con su partida', async () => {
  const r = await sala(3), a = r.member('a').pid; r.saveCode = 'CLAVE'; r.drop('a'); ticks(r, 9 * TICK); assert.equal(r.host, r.member('b').pid); assert.match((await r.H('b', 'save')).error, /creó la sala/); assert.ok((await r.H('b', 'mode', 'lucha')).ok);
  r.rejoin('a2', 'a'); assert.equal(r.host, a); assert.equal(r.saveCode, 'CLAVE');
  r.drop('a2'); ticks(r, 181 * TICK); assert.equal(r.size, 2); assert.equal(r.duena, r.host); assert.equal(r.saveCode, null);
});
test('cambiar de modo tras una pelea no obliga a prepararse otra vez', async () => {
  const r = await sala(3, 'bronca'); await r.H('a', 'start', 'azotea'); await r.H('a', 'lobby', 'modo'); assert.equal(r.step, 'modo'); assert.equal(r.pending().length, 0); assert.ok((await r.H('a', 'mode', 'lucha')).ok); assert.ok((await r.H('a', 'start', 'bar')).ok);
});
test('entrar en cualquier momento y modo deja sitio, cabro y partida', async () => {
  for (const k of MENU) for (const cuando of ['votando', 'cargando', 'peleando', 'resultado']) {
    const r = await sala(2, k); r.esperaCarga = true; if (cuando !== 'votando') await r.H('a', 'start', MODES[k].stages[0].id); if (cuando !== 'votando' && cuando !== 'cargando') { await r.H('a', 'cargado'); await r.H('b', 'cargado'); ticks(r, 300); } if (cuando === 'resultado') r.finish();
    r.got.length = 0; const q = r.join('z', 'Z', 'z'), m = r.member('z'), t = `${k} ${cuando}`; assert.ok(q.pid && CHARACTERS[m.ch], t); assert.equal(new Set(r.members.map(x => x.ch)).size, 3, t); await r.H('z', 'say');
    if (k === 'etapas' && ['cargando', 'peleando'].includes(cuando)) { assert.ok(!r.sim.players.has(q.pid), t); assert.ok((await r.H('z', 'entra', r.member('a').ch)).error, t); assert.ok((await r.H('z', 'entra', m.ch)).ok, t); assert.ok(r.sim.players.has(q.pid), t); }
    const suyos = r.got.filter(g => g[0] === 'z'); if (cuando !== 'votando') assert.equal(suyos.find(g => g[1] === 'level')[2].pid, q.pid, t); assert.equal(suyos.some(g => g[1] === 'result'), cuando === 'resultado', t);
    if (cuando === 'votando') { await r.H('z', 'ready', true); assert.ok((await r.H('a', 'start', MODES[k].stages[0].id)).ok, t); }
  }
});
test('irse antes de que empiece la pelea la vuelve a montar con los que quedan', async () => {
  for (const k of ['lucha', 'bronca']) { const r = await sala(3, k); r.member('c').want = 10; await r.H('a', 'start', MODES[k].stages[0].id); ticks(r, 10); r.leave('b'); assert.equal(r.sim.orden.length, 2, k); ticks(r, 300); assert.ok(r.sim.time > 0, k); }
  const r = await sala(2, 'lucha'); await r.H('a', 'start', 'bar'); r.leave('b'); assert.equal(r.state, 'lobby');
});
test('quien se cae suelta los botones, no pelea hasta volver y no se salta turnos; paga alguien que ha peleado', async () => {
  const e = await sala(2, 'etapas'); await e.H('a', 'start', 'barrio'); ticks(e, 300); await e.H('b', 'in', [1, 1]); ticks(e, 5); const pb = e.member('b').pid; e.drop('b'); assert.equal(e.sim.players.get(pb).ult, 0);
  const r = await sala(4, 'lucha'), p = k => r.member(k).pid; await r.H('a', 'start', 'bar'); ticks(r, 300); const pa = p('a'), pc = p('c'), pd = p('d'); r.leave('b'); ticks(r, 1); assert.equal(r.state, 'result'); assert.ok(r.result.rows.find(q => q.pid === r.result.paga).pos); assert.deepEqual(r.pareja().map(m => m.pid), [pa, pc]);
  r.drop('c'); assert.deepEqual(r.pareja().map(m => m.pid), [pa, pd]);
});
test('una persona que entra en una sala llena quita a una máquina que no pelea', async () => {
  const r = await sala(1); for (let i = 0; i < 4; i++) await r.H('a', 'bot', {}); await r.H('a', 'mode', 'lucha'); await r.H('a', 'start', 'bar'); ticks(r, 300); r.join('z', 'Z', 'z'); ticks(r, 5); assert.equal(r.state, 'playing'); assert.equal(r.size, 5);
});
test('en el duelo se pueden sumar máquinas hasta cinco aunque solo haya dos cabros con golpes', async () => {
  const r = await sala(1, 'lucha'); for (let i = 0; i < 4; i++) assert.ok((await r.H('a', 'bot', {})).ok);
  assert.equal(new Set(r.members.map(m => m.ch)).size, 5); assert.ok((await r.H('a', 'start', 'bar')).ok);
});

test('arena recién abierta: con tres o más, todos contra todos mientras el Host no elija otra cosa', async () => {
  const r = await sala(4, 'bronca'); await r.H('a', 'start', 'azotea'); ticks(r, 5 * TICK); assert.equal(r.eqs, null); assert.ok(!r.sim.o.eq);
});

test('arena por equipos: al azar quedan repartidos y contra la máquina las personas van juntas', async () => {
  const r = await sala(4, 'bronca'); assert.ok((await r.H('b', 'reparto', 'azar')).error, 'solo el Host'); assert.ok((await r.H('a', 'reparto', 'nada')).error);
  assert.ok((await r.H('a', 'reparto', 'azar')).ok); await r.H('a', 'start', 'azotea'); ticks(r, 5 * TICK); assert.deepEqual(Object.values(r.eqs).sort(), [0, 0, 1, 1]); assert.ok(r.sim.s.eqs);
  const z = await sala(2, 'bronca'); await z.H('a', 'lobby'); await z.H('a', 'bot', {}); await z.H('a', 'bot', {}); await z.H('a', 'reparto', 'maquina'); await z.H('b', 'ready', true); await z.H('a', 'start', 'azotea'); for (const m of z.members) assert.equal(z.eqs[m.pid], m.bot ? 1 : 0);
  await z.H('a', 'lobby', 'modo'); await z.H('a', 'reparto', 'todos'); await z.H('a', 'start', 'azotea'); assert.equal(z.eqs, null);
});

test('duelo por parejas: se elige en la sala, solo el Host, y las sesiones se enteran', async () => {
  const r = await sala(3, 'lucha'); assert.ok((await r.H('b', 'doble', true)).error); assert.ok((await r.H('a', 'doble', true)).ok); r.got.length = 0; assert.ok((await r.H('a', 'start', 'playa')).ok);
  assert.equal(r.mode, 'lucha'); assert.equal(r.got.find(q => q[1] === 'level')[2].mode, 'parejas'); ticks(r, 5 * TICK); assert.ok(r.sim.s.eq); assert.equal(r.sim.orden.length, 2);
  await r.H('a', 'lobby', 'modo'); await r.H('a', 'doble', false); await r.H('a', 'start', 'bar'); ticks(r, 5 * TICK); assert.ok(!r.sim.s.eq);
});

test('la fiesta se elige en la arena, sin equipos, y no se cuela en los otros modos', async () => {
  const r = await sala(5, 'bronca'); assert.ok((await r.H('a', 'reparto', 'fiesta')).ok); await r.H('a', 'start', 'azotea'); ticks(r, 5 * TICK); assert.ok(r.sim.s.fi); assert.equal(r.eqs, null); assert.ok(!r.sim.s.eqs);
  const z = await sala(3, 'lucha'); await z.H('a', 'reparto', 'fiesta'); await z.H('a', 'start', 'bar'); assert.equal(z.fiesta, 0); assert.ok(!z.sim.o.fiesta);
});

test('el torneo se elige en el duelo: hacen falta tres, todos entran en el cuadro y no mueve los turnos', async () => {
  const d = await sala(2, 'lucha'); await d.H('a', 'doble', 'torneo'); assert.ok((await d.H('a', 'start', 'bar')).error); 
  const r = await sala(4, 'lucha'); await r.H('a', 'doble', 'torneo'); assert.ok(r.members.every(m => LISTOS[CHARACTERS[m.ch].id])); const T = [...r.turno]; assert.ok((await r.H('a', 'start', 'bar')).ok); ticks(r, 60);
  assert.equal(r.sim.partidos.length, 3); assert.equal(r.got.filter(q => q[1] === 'level').at(-1)[2].mode, 'torneo'); r.sim.done = true; ticks(r, 1); assert.equal(r.state, 'result'); assert.equal(r.result.mode, 'torneo'); assert.deepEqual(r.turno, T); assert.equal(r.result.sigue, undefined);
  await r.H('a', 'lobby', 'modo'); await r.H('a', 'doble', false); assert.equal(new Set(r.members.map(m => m.ch)).size, 4);
});
test('la aventura guarda a quien se encuentra escondido y presta cabros solo si faltan', async () => {
  const id = i => CHARACTERS[i].id, r = await sala(2, 'etapas'); assert.equal(r.chars().length, 4); assert.equal((await sala(5, 'etapas')).chars().length, 5);
  await r.H('a', 'start', 'barrio'); ticks(r, 300); r.sim.s.se = 2; r.finishEtapa();
  assert.deepEqual(r.result.unlocked.map(id), ['tono', 'migue']); await r.H('a', 'lobby', 'modo'); assert.ok(['rodrigo', 'charles', 'tono', 'migue'].every(k => r.chars().map(id).includes(k)));
});
test('cambiar la dificultad no toca el tipo de duelo ni los equipos, y contra la máquina sin máquinas es todos contra todos', async () => {
  const r = await sala(4, 'lucha'); await r.H('a', 'doble', 'torneo'); await r.H('a', 'reparto', 'maquina'); await r.H('a', 'dif', Object.keys(NIVELES)[0]); assert.equal(r.doble, 'torneo'); assert.equal(r.reparto, 'maquina');
  assert.equal(r.equipos(), null);
});
test('lo que mira cada uno al elegir llega al resto sin llenar la red y se borra al terminar o al caerse', async () => {
  const r = await sala(3); r.got.length = 0; const de = ev => r.got.filter(([id, e]) => id === 'c' && e === ev).map(g => g[2]), ve = () => r.members[1].mira ?? null;
  await r.H('b', 'mira', 3); assert.equal(r.got.length, 0, 'se reparte en el siguiente turno'); ticks(r, 5); assert.equal(ve(), 3); assert.equal(de('room').at(-1).members[1].mira, 3);
  for (let i = 0; i < 60; i++) { await r.H('b', 'mira', i % 12); r.tick(); } assert.ok(de('mira').length <= 12 && de('mira').length > 5); assert.equal(de('room').length, 1);
  await r.H('b', 'mira', 'x'); ticks(r, 5); assert.equal(ve(), null); await r.H('b', 'mira', 4); ticks(r, 5); r.drop('b'); ticks(r, 5); assert.equal(ve(), null);
});

test('quien entra con la aventura empezada y no elige cabro entra solo a los veinte segundos', async () => {
  const r = await sala(1, 'etapas'); await r.H('a', 'start', 'calle'); ticks(r, 60); const q = r.join('z', 'Z', 'z'); ticks(r, 10 * TICK); assert.ok(!r.sim.players.has(q.pid)); ticks(r, 11 * TICK); assert.ok(r.sim.players.has(q.pid)); assert.equal(r.member('z').elige, 0);
});
test('una aventura en solitario pasa a una sala desde su último punto, y los datos raros no rompen nada', async () => {
  const r = await sala(1); assert.ok((await r.H('a', 'traslado', { id: 'nada' })).error); assert.ok((await r.H('a', 'traslado', null)).error);
  assert.ok((await r.H('a', 'traslado', { id: 'calle', cp: 0, zh: 1, chapas: 37, vi: 2, n: 6000, dif: 'normal', ch: 0, etapas: {} })).ok); const s = r.sim.s; assert.deepEqual([s.cp, s.zh, s.ch, s.a[0].vi, r.mode, r.state], [0, 1, 37, 2, 'etapas', 'playing']); ticks(r, 300); assert.ok(s.a[0].hp > 0); assert.ok((await r.H('a', 'traslado', { id: 'calle' })).error);
  for (const v of [NaN, -5, 1e99, 'x', {}, [], null]) { const q = await sala(1); await q.H('a', 'traslado', { id: 'calle', cp: v, zh: v, ev: v, ev2: v, oro: v, chapas: v, vi: v, n: v, ch: v, dif: v, etapas: v, maquinas: v }); ticks(q, 200); for (const k of ['cp', 'zh', 'ev', 'ev2', 'oro', 'ch', 'n']) assert.ok(Number.isInteger(q.sim.s[k]), `${k} ${v}`); }
});
test('el servidor deja pasar todo lo que la sala entiende', async () => {
  const { readFile } = await import('node:fs/promises'), lee = f => readFile(new URL(f, import.meta.url), 'utf8'), [sala, servidor] = await Promise.all([lee('../shared/room.js'), lee('../server/index.js')]);
  const pasan = new Set([...servidor.matchAll(/for \(const ev of \[([^\]]+)\]/g)].flatMap(m => [...m[1].matchAll(/'(\w+)'/g)].map(q => q[1]))), faltan = [...sala.matchAll(/case '(\w+)':/g)].map(m => m[1]).filter(e => !pasan.has(e));
  assert.deepEqual(faltan, []);
});

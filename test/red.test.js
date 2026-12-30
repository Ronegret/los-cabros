import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { io } from 'socket.io-client';
import { startServer } from '../server/index.js';
import { BTN, MAX_PLAYERS } from '../shared/config.js';

test('partida completa por red: salas, permisos del Host, sincronización, reconexión y guardado', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'cabros-'));
  const srv = await startServer({ port: 0, savesDir: dir, secret: 'prueba' }), socks = [];
  t.after(() => { socks.forEach(s => s.close()); srv.close(); });
  const client = () => { const s = io(`http://localhost:${srv.port}`, { transports: ['websocket'], forceNew: true }); socks.push(s); s.on('room', r => { s.room = r; }); s.on('level', () => s.emit('cargado')); s.on('s', d => { s.snap = d; s.snaps = (s.snaps || 0) + 1; }); s.ask = (e, d) => s.timeout(3000).emitWithAck(e, d); return s; };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  const host = client(), h = await host.ask('create', { name: '<b>Ro</b>drigo' });
  assert.match(h.code, /^[A-Z0-9]{4}$/);
  const guests = [];
  for (let i = 1; i < MAX_PLAYERS; i++) { const g = client(); g.me = await g.ask('join', { code: h.code.toLowerCase(), name: `Amigo ${i}` }); assert.ok(g.me.pid); guests.push(g); }
  assert.match((await client().ask('join', { code: h.code, name: 'Sexto' })).error, /llena/);
  assert.ok(!host.room.members[0].name.includes('<'));
  assert.equal(new Set(host.room.members.map(m => m.ch)).size, 5);

  assert.match((await guests[0].ask('mode', 'aventura')).error, /Host/);
  assert.ok((await host.ask('mode', 'aventura')).ok); assert.equal(host.room.chars.length, 5);
  assert.match((await guests[0].ask('char', 9)).error, /desbloqueado/);
  assert.match((await guests[0].ask('start', '1-1')).error, /Host/);
  assert.match((await guests[0].ask('save')).error, /Host/);
  assert.match((await guests[0].ask('char', 0)).error, /cogido/);
  assert.match((await host.ask('start', '1-1')).error, /Falta que se prepare Amigo 1/);
  for (const g of guests) assert.ok((await g.ask('ready', true)).ok);
  assert.match((await host.ask('start', '3-3')).error, /bloqueado/);
  assert.ok((await host.ask('start', '1-1')).ok);

  await wait(300);
  const x0 = host.snap.p.find(p => p.id === guests[0].me.pid).m[0];
  let seq = 0; const mv = setInterval(() => guests[0].emit('in', [[++seq, BTN.R, 1], [++seq, BTN.R, 1]]), 33);
  guests[1].emit('in', 'basura'); guests[1].emit('in', [[null, {}, 'x'], 7]); guests[1].emit('say', { a: 1 });
  await wait(900); clearInterval(mv); await wait(100);
  const see = [host, ...guests].map(s => s.snap.p.find(p => p.id === guests[0].me.pid).m[0]);
  assert.ok(see.every(x => x > x0 + 120), String(see));
  assert.ok(Math.max(...see) - Math.min(...see) < 20, 'todos ven lo mismo');
  assert.ok(host.snaps > 15, `instantáneas: ${host.snaps}`);

  // Reconexión: conserva sitio y personaje
  guests[3].close(); await wait(150);
  assert.equal(host.room.members[4].on, false);
  const back = client(), rj = await back.ask('rejoin', { code: h.code, token: guests[3].me.token });
  assert.equal(rj.pid, guests[3].me.pid);

  // Fin de nivel y guardado
  srv.rooms.get(h.code).sim.done = true; await wait(150);
  assert.equal(host.room.state, 'result'); assert.equal(host.room.progress.unlocked, 1); assert.equal(host.room.chars.length, 6);
  const sv = await host.ask('save'); assert.match(sv.saveCode, /^\w{4}-\w{4}-\w{4}$/);
  assert.ok(!JSON.stringify(guests[0].room).includes(sv.saveCode), 'los invitados no ven el código');
  await host.ask('save'); assert.equal((await readdir(dir)).length, 1);
  const again = client(), l = await again.ask('load', { saveCode: sv.saveCode.toLowerCase(), name: 'Rodrigo' });
  assert.ok(l.code && l.code !== h.code); await wait(50); assert.equal(again.room.progress.unlocked, 1);
  assert.ok((await again.ask('load', { saveCode: 'AAAA-BBBB-CCCC' })).error);

  // El alojamiento borra el disco: la copia firmada del Host recupera la partida, pero no vale manipulada ni con otro código
  await rm(dir, { recursive: true });
  const vuelta = client(), L = d => vuelta.ask('load', { saveCode: sv.saveCode, ...d });
  assert.ok((await L({})).error); assert.ok((await L({ copia: 'x' + sv.copia })).error); assert.ok((await L({ copia: 'basura' })).error);
  assert.ok((await L({ copia: sv.copia, saveCode: 'AAAA-BBBB-CCCC' })).error);
  assert.ok((await L({ copia: sv.copia })).code); await wait(50); assert.equal(vuelta.room.progress.unlocked, 1);

  // Si el Host se va, otro hereda la sala
  host.emit('leave'); await wait(100); assert.equal(guests[0].room.host, guests[0].me.pid);
});

test('arena y duelo contra la máquina, de principio a fin en una sala', async () => {
  const { Room } = await import('../shared/room.js');
  for (const [mode, stage] of [['arena', 'azotea'], ['duelo', 'duelo-1']]) {
    const got = {}, r = new Room('X', (_, e, d) => { got[e] = d; }, {});
    r.join('yo', 'Rodrigo', 't'); await r.handle('yo', 'mode', mode);
    assert.match((await r.handle('yo', 'start', stage)).error, /rival/);
    await r.handle('yo', 'bot', {}); await r.handle('yo', 'bot', { level: 3 }); assert.equal(r.botLevel, 3);
    if (mode === 'arena') for (let i = 0; i < 3; i++) await r.handle('yo', 'bot', {});
    assert.ok((await r.handle('yo', 'start', stage)).ok);
    for (let i = 0; i < 60 * 600 && r.state === 'playing'; i++) r.tick();
    assert.equal(r.state, 'result', mode); assert.ok(got.result.winner && got.result.winner !== 1); assert.ok(got.s.v);
    r.leave('yo'); assert.equal(r.size, 0);
  }
});

test('lobby: se reúne el grupo, se prepara, vota la modalidad y vuelve junto', async () => {
  const { Room } = await import('../shared/room.js');
  const got = [], r = new Room('X', (id, e, d) => { got.push([id, e, d]); }, {}), H = (id, e, d) => r.handle(id, e, d);
  for (const id of ['a', 'b', 'c']) r.join(id, id.toUpperCase(), id);
  assert.equal(r.step, 'grupo');
  assert.ok((await H('b', 'char', 11)).ok, 'con el grupo reunido se elige cualquiera');
  assert.match((await H('b', 'step', 'modo')).error, /Host/);
  assert.match((await H('a', 'step', 'modo')).error, /B, C/);
  assert.ok((await H('b', 'vote', 'duelo')).error, 'aún no se vota');
  await H('b', 'ready', true); await H('c', 'ready', true);
  assert.ok((await H('a', 'step', 'modo')).ok);
  await H('a', 'vote', 'arena'); await H('b', 'vote', 'duelo'); assert.equal(r.mode, 'arena', 'el empate lo decide el Host');
  await H('c', 'vote', 'duelo'); assert.equal(r.mode, 'duelo');
  for (const bad of ['toString', 5, null, {}]) assert.ok((await H('c', 'vote', bad)).error);
  // La aventura cambia al bloqueado y se lo devuelve al salir de ella
  await H('b', 'vote', 'aventura'); await H('c', 'vote', 'aventura');
  assert.equal(r.mode, 'aventura'); assert.ok(r.member('b').ch < 5); assert.equal(new Set(r.members.map(m => m.ch)).size, 3);
  await H('a', 'bot', {}); await H('c', 'vote', 'arena'); assert.equal(r.mode, 'arena'); assert.equal(r.member('b').ch, 11); assert.equal(r.size, 4);
  // Quien llega tarde tiene que prepararse, o el Host lo saca
  r.join('d', 'D', 'd'); assert.match((await H('a', 'start', 'azotea')).error, /prepare D/);
  assert.ok((await H('b', 'kick', r.member('d').pid)).error); assert.ok((await H('a', 'kick', r.member('d').pid)).ok);
  assert.ok(got.some(([id, e]) => id === 'd' && e === 'fuera'));
  await H('b', 'say'); // recién creada la sala aún no ha pasado el margen entre frases
  assert.ok((await H('a', 'start', 'azotea')).ok); assert.ok(r.wait > 0); r.tick(); assert.equal(r.sim.tick, 0, 'espera a la presentación');
  await H('a', 'lobby'); assert.equal(r.step, 'grupo'); assert.equal(r.humans.length, 3); assert.equal(r.pending().length, 2);
  // Si se va el Host, el voto y la sala pasan a otra persona
  r.leave('a'); assert.equal(r.host, r.member('b').pid); assert.equal(r.pending().length, 1);
});

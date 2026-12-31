import test from 'node:test';
import assert from 'node:assert/strict';
import { io } from 'socket.io-client';
import { startServer } from '../server/index.js';
import { publico } from '../server/amigos.js';
const S = c => c.repeat(32), A = S('a'), B = S('b'), C = S('c'), T = ms => new Promise(r => setTimeout(r, ms));
async function monta(t) {
  const srv = await startServer({ port: 0, savesDir: '/tmp/amigos-test', secret: 'x' }), U = `http://localhost:${srv.port}`, todos = []; t.after(() => { todos.forEach(s => s.close()); srv.close(); });
  const abre = async (sec, lista = []) => { const s = io(`${U}/amigos`, { forceNew: true }); todos.push(s); s.v = null; s.con = []; s.inv = []; s.on('amigos', d => { s.v = d; }); s.on('conoce', d => s.con.push(d)); s.on('invita', d => s.inv.push(d)); await s.emitWithAck('yo', { secreto: sec, lista: lista.map(publico) }); await T(30); return s; };
  const juega = async (ev, d) => { const s = io(U, { forceNew: true }); todos.push(s); return { s, ...(await s.emitWithAck(ev, d)) }; }; return { srv, abre, juega };
}
test('solo se ven quienes se tienen los dos, y al irse o quitarse dejan de verse', async t => {
  const { abre } = await monta(t), a = await abre(A, [B, C]), b = await abre(B, [A]), c = await abre(C); await T(30);
  assert.deepEqual(a.v, { [publico(B)]: {} }); assert.deepEqual(b.v, { [publico(A)]: {} }); assert.deepEqual(c.v ?? {}, {});
  await b.emitWithAck('lista', { lista: [] }); await T(30); assert.deepEqual(a.v, {}); await b.emitWithAck('lista', { lista: [publico(A)] }); await T(30); assert.ok(a.v[publico(B)]); b.close(); await T(60); assert.deepEqual(a.v, {});
});
test('quien comparte sala se conoce, se ve la sala y se puede invitar; un extraño no puede', async t => {
  const { abre, juega } = await monta(t), a = await abre(A), b = await abre(B), c = await abre(C, [A]), ra = await juega('create', { name: 'Ana' }), rb = await juega('join', { name: 'Beto', code: ra.code });
  await a.emitWithAck('sitio', { sitio: { code: ra.code, token: ra.token } }); await b.emitWithAck('sitio', { sitio: { code: ra.code, token: 'inventado' } }); await T(30); assert.equal(a.con.length, 0, 'con un sitio inventado no se conoce a nadie');
  await b.emitWithAck('sitio', { sitio: { code: rb.code, token: rb.token } }); await T(30); assert.deepEqual(a.con, [{ id: publico(B), n: 'Beto', code: ra.code }]); assert.equal(b.con[0].n, 'Ana'); assert.ok(!JSON.stringify([a.con, b.con]).includes(B));
  await a.emitWithAck('lista', { lista: [publico(B)] }); await b.emitWithAck('lista', { lista: [publico(A)] }); await T(30); assert.deepEqual(b.v[publico(A)], { code: ra.code, llena: false });
  assert.match((await a.emitWithAck('invita', { id: publico(B) })).error, /Ya está/); rb.s.emit('leave'); await b.emitWithAck('sitio', {}); assert.ok((await a.emitWithAck('invita', { id: publico(B) })).ok); await T(30); assert.deepEqual(b.inv, [{ id: publico(A), code: ra.code }]);
  assert.match((await a.emitWithAck('invita', { id: publico(B) })).error, /invitación/); assert.match((await c.emitWithAck('invita', { id: publico(A) })).error, /sala/); assert.equal(a.inv.length, 0); assert.deepEqual(c.v ?? {}, {});
});
test('lo que llega mal escrito no tira el servidor', async t => {
  const { abre } = await monta(t), a = await abre(A); for (const d of [null, 5, 'x', { lista: 'x' }, { lista: [null, 5, {}] }, { sitio: 5 }, { sitio: { code: 1 } }, { id: {} }]) for (const ev of ['lista', 'sitio', 'invita', 'yo']) a.emit(ev, d); await T(60); assert.ok(a.connected);
});

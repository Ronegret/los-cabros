import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../shared/room.js';
import { Sesion } from '../shared/lucha/red.js';

// Dos personas en un duelo online con un poco de retraso. `mudo` apaga la línea de alguien
async function monta(doble) {
  let t = 0; const C = {}, R = new Room('AAAA', (id, ev, d) => { const c = Object.values(C).find(c => c.id === id); if (c && !c.mudo) c.baja.push([t + 3, ev, JSON.stringify(d)]); }, {}); R.enRed = true;
  for (const n of ['a', 'b']) { const c = C[n] = { id: n, token: n, baja: [], sube: [], z: [] }; c.nueva = () => { c.ses = new Sesion({ manda: d => c.sube.push([t + 3, d]), suceso() {} }); }; c.nueva(); c.pid = R.join(n, n.toUpperCase(), n).pid; }
  await R.handle('b', 'ready', true); await R.handle('a', 'mode', 'lucha'); if (doble) { await R.handle('a', 'doble', doble); await R.handle('a', 'bot', {}); } const r = await R.handle('a', 'start', 'bar'); assert.ok(!r?.error, r?.error);
  const pasa = async n => { while (n--) { t++; for (const c of Object.values(C)) { while (c.sube[0]?.[0] <= t) { const [, d] = c.sube.shift(); if (!c.mudo) await R.handle(c.id, 'in', d); } }
    R.tick(); for (const c of Object.values(C)) { while (c.baja[0]?.[0] <= t) { const [, ev, d] = c.baja.shift(), m = JSON.parse(d); if (ev === 'l' && m?.o) { if (m.z !== undefined) c.z.push(m); c.ses.llega(m, c.pid); } } if (!c.mudo) c.ses.tic(t % 40 < 20 ? 1 : 0); } } };
  return { R, C, pasa };
}

test('si se cae alguien, el duelo se para, al volver sigue donde estaba y nadie se desajusta', async () => {
  const { R, C, pasa } = await monta(); await pasa(500); const n0 = R.sim.s.n; assert.ok(n0 > 100); C.b.mudo = true; R.drop('b'); await pasa(300);
  assert.ok(R.sim.s.n - n0 <= 1, 'parado'); assert.equal(C.a.z.at(-1).q, C.b.pid); assert.ok(C.a.z.at(-1).z <= 16);
  C.b.mudo = false; C.b.id = 'b2'; C.b.baja = []; C.b.sube = []; C.b.nueva(); assert.ok(!R.rejoin('b2', 'b').error); await pasa(60); assert.ok(R.sim.s.n - n0 <= 1, 'espera a que cargue'); await R.handle('b2', 'cargado');
  await pasa(300); assert.ok(R.sim.s.n - n0 > 250, 'sigue'); assert.equal(R.parada, null); for (const c of [C.a, C.b]) { assert.equal(c.ses.fallos || 0, 0); assert.ok(c.ses.s.n - c.ses.conf.n < 20, `${c.ses.s.n - c.ses.conf.n} por delante`); }
});

test('sin noticias también se para, y a los 20 segundos se sigue sin esa persona', async () => {
  const { R, C, pasa } = await monta(); await pasa(500); C.b.mudo = true; await pasa(200); assert.equal(R.parada, C.b.pid); const n = R.sim.s.n; await pasa(900); assert.ok(R.sim.s.n - n <= 1);
  await pasa(400); assert.ok(R.sim.s.n - n > 100, 'sigue'); assert.equal(R.parada, null);
});

test('el sitio se guarda tres minutos', async () => {
  const { R, C, pasa } = await monta(); await pasa(300); C.b.mudo = true; R.drop('b'); for (let i = 0; i < 170 * 60; i++) R.tick(); assert.equal(R.size, 2); for (let i = 0; i < 15 * 60; i++) R.tick(); assert.equal(R.size, 1);
});

test('en el torneo la pausa solo cuenta durante las peleas', async () => {
  const { R, C, pasa } = await monta('torneo'); await pasa(250); const m = R.sim.partidos[0], c = [C.a, C.b].find(c => c.pid === m.a || c.pid === m.b); c.mudo = true; R.drop(c.id); await pasa(30); assert.equal(R.parada, null); await pasa(400); assert.equal(R.parada, c.pid);
});

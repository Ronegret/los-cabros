import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { io } from 'socket.io-client';
import { startServer } from '../server/index.js';
import { SesionEtapa } from '../shared/aventura/red.js';
import { BTN } from '../shared/config.js';

test('la aventura por etapas entre dos por internet: los dos avanzan y ven lo mismo que el servidor', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'etapa-')), srv = await startServer({ port: 0, savesDir: dir, secret: 'prueba' }), socks = [];
  t.after(async () => { socks.forEach(s => s.close()); srv.close(); await rm(dir, { recursive: true, force: true }); });
  const cliente = () => { const s = io(`http://localhost:${srv.port}`, { transports: ['websocket'], forceNew: true }); socks.push(s); s.on('room', r => { s.room = r; }); s.on('level', l => { s.nivel = l; s.emit('cargado'); }); s.on('l', m => { s.l = m; s.ses?.llega(m, s.yo.pid); }); s.ask = (e, d) => new Promise(ok => s.emit(e, d, ok)); return s; };
  const a = cliente(), b = cliente(), espera = ms => new Promise(r => setTimeout(r, ms));
  a.yo = await a.ask('create', { name: 'Ro' }); b.yo = await b.ask('join', { code: a.yo.code, name: 'Cha' }); await b.ask('ready', true);
  assert.ok((await b.ask('mode', 'etapas')).error); assert.ok((await a.ask('mode', 'etapas')).ok); assert.ok((await b.ask('start', 'barrio')).error);
  for (const s of [a, b]) s.ses = new SesionEtapa({ manda: m => s.emit('in', m), suceso() {} });
  assert.ok((await a.ask('start', 'barrio')).ok); for (let i = 0; i < 240; i++) { await espera(16); for (const s of [a, b]) if (s.ses.s) s.ses.tic(i > 130 ? BTN.R : 0); }
  assert.equal(a.nivel.mode, 'etapas'); assert.ok(b.l); await espera(300); const f = s => s.ses.s.a.map(p => Math.round(p.x / 100)); console.log(f(a), f(b));
  for (const s of [a, b]) assert.ok(f(s).every(x => x > 180), 'avanzan'); f(a).forEach((x, i) => assert.ok(Math.abs(x - f(b)[i]) < 40));
});
test('la palanca no parpadea entre dos direcciones con el pulgar casi quieto', async () => {
  const { direcciones } = await import('../client/src/mandos.js'); let ya = 0, cambios = 0;
  for (let i = 0; i < 60; i++) { const g = (22.5 + (i % 2 ? 3 : -3)) * Math.PI / 180, d = direcciones(40 * Math.cos(g), 40 * Math.sin(g), 11, true, ya); if (i && d !== ya) cambios++; ya = d; } assert.ok(cambios <= 1);
});

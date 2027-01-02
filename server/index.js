import express from 'express';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Server } from 'socket.io';
import { Room } from '../shared/room.js';
import { TICK } from '../shared/config.js';
import { amigos } from './amigos.js';
import { SaveStore, randomCode } from './saves.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
// La web puede servirse desde otro sitio que no se duerme (scripts/web.mjs)
const WEBS = [/^https:\/\/loscabros\.rodd\.es$/, /^https:\/\/los-cabros[a-z0-9-]*\.onrender\.com$/, /^http:\/\/localhost(:\d+)?$/];
const MAX_ROOMS = Number(process.env.MAX_ROOMS || 200);

export function startServer({ port = 3000, savesDir = path.join(ROOT, 'saves'), secret } = {}) {
  const app = express(), http = createServer(app), io = new Server(http, { maxHttpBufferSize: 16e3, pingInterval: 8000, pingTimeout: 8000, cors: { origin: WEBS } });
  const rooms = new Map(), store = new SaveStore(savesDir, secret), cierraAmigos = amigos(io, rooms);

  app.disable('x-powered-by');
  app.get('/salud', (_, res) => res.json({ ok: true, salas: rooms.size }));
  app.use('/shared', express.static(path.join(ROOT, 'shared')));
  app.get('/vendor/phaser.js', (_, res) => res.sendFile(path.join(ROOT, 'node_modules/phaser/dist/phaser.min.js')));
  app.use('/fonts', express.static(path.join(ROOT, 'node_modules/@fontsource'), { maxAge: '30d' }));
  // Recursos opcionales: el cliente pregunta qué hay para no pedir archivos que no existen
  app.get('/assets.json', async (_, res) => {
    const dir = path.join(ROOT, 'client/assets'), all = await readdir(dir, { recursive: true }).catch(() => []);
    res.json(all.map(f => f.split(path.sep).join('/')).filter(f => /\.(jpg|png|webp|mp3|json)$/.test(f)));
  });
  app.use(express.static(path.join(ROOT, 'client')));

  io.on('connection', socket => {
    let room = null, tokens = 20;
    const refill = setInterval(() => { tokens = Math.min(20, tokens + 2); }, 1000);
    // Mensajes que cuestan algo (crear sala, probar códigos...) con límite por conexión
    const limited = fn => async (data, ack) => {
      if (typeof data === 'function') { ack = data; data = undefined; }
      const reply = typeof ack === 'function' ? ack : () => {};
      if (tokens-- <= 0) { tokens = 0; return reply({ error: 'Vas muy rápido. Espera un momento.' }); }
      try { reply((await fn(data ?? {})) ?? { ok: true }); } catch (e) { console.error(e); reply({ error: 'Error del servidor.' }); }
    };
    const enter = (r, name) => {
      if (room) { room.leave(socket.id); room = null; }
      const res = r.join(socket.id, name, randomUUID());
      if (!res.error) room = r;
      return res;
    };
    const newRoom = () => {
      if (rooms.size >= MAX_ROOMS) return null;
      let code; do code = randomCode(4); while (rooms.has(code));
      const r = new Room(code, (id, ev, data) => (ev === 's' ? io.to(id).volatile.emit(ev, data) : io.to(id).emit(ev, data)), store);
      r.esperaCarga = r.enRed = true; rooms.set(code, r); return r;
    };
    const find = code => rooms.get(String(code ?? '').toUpperCase().trim());

    socket.on('create', limited(d => { const r = newRoom(); return r ? enter(r, d.name) : { error: 'El servidor está lleno ahora mismo.' }; }));
    socket.on('join', limited(d => { const r = find(d.code); return r ? enter(r, d.name) : { error: 'No existe ninguna sala con ese código.' }; }));
    socket.on('rejoin', limited(d => { const r = find(d.code), res = r ? r.rejoin(socket.id, d.token) : { error: 'La sala se ha cerrado.' }; if (!res.error) room = r; return res; }));
    socket.on('load', limited(async d => {
      const data = await store.load(d.saveCode) ?? store.open(d.saveCode, d.copia);
      if (!data) return { error: 'No hay ninguna partida con ese código. Si es tuya, prueba desde el navegador donde la guardaste.' };
      const r = newRoom(); if (!r) return { error: 'El servidor está lleno ahora mismo.' };
      r.restore(String(d.saveCode).toUpperCase(), data);
      return enter(r, d.name);
    }));
    for (const ev of ['char', 'start', 'lobby', 'save', 'mode', 'dif', 'reparto', 'barril', 'chapa', 'meter', 'duos', 'plazas', 'doble', 'equipo', 'bot', 'ready', 'step', 'vote', 'kick', 'entra', 'traslado']) socket.on(ev, limited(d => room?.handle(socket.id, ev, d) ?? { error: 'No estás en ninguna sala.' }));
    for (const ev of ['in', 'say', 'mira', 'cargado']) socket.on(ev, d => room?.handle(socket.id, ev, d)?.catch(e => console.error(ev, e))); // un fallo suelto no puede tirar el servidor
    socket.on('leave', () => { room?.leave(socket.id); room = null; });
    socket.on('disconnect', () => { clearInterval(refill); room?.drop(socket.id); });
  });

  // Reloj de paso fijo a 60 Hz para todas las salas
  let last = performance.now(), acc = 0;
  const loop = setInterval(() => {
    const now = performance.now(); acc = Math.min(250, acc + now - last); last = now;
    while (acc >= 1000 / TICK) {
      acc -= 1000 / TICK;
      for (const [code, r] of rooms) {
        try { r.tick(); } catch (e) { console.error(`Sala ${code}:`, e); }
        if (!r.size) rooms.delete(code);
      }
    }
  }, 8);

  return new Promise(res => http.listen(port, () => res({ port: http.address().port, rooms, close: () => { clearInterval(loop); cierraAmigos(); io.close(); } })));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = await startServer({ port: Number(process.env.PORT || 3000), savesDir: process.env.SAVES_DIR, secret: process.env.SAVE_SECRET });
  console.log(`LOS CABROS en http://localhost:${s.port}`);
}

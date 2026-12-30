import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella, retira, vivo } from '../shared/bronca/motor.js';
import { BroncaSim, Sesion } from '../shared/bronca/red.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { COSAS, LUCHADOR, ESCENARIOS } from '../shared/bronca/datos.js';
import { BTN } from '../shared/config.js';
import { Room } from '../shared/room.js';

const lista = (ids = ['rodrigo', 'charles'], dx = 50) => { const s = crea(ids, 'azotea', 3); while (s.fase !== 'lucha') paso(s, []); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; s.a[0].f = 1; s.a[1].f = -1; s.sig = 1e9; s.log = []; return s; };
const run = (s, n, b0 = 0, b1 = 0) => { for (let i = 0; i < n; i++) paso(s, [b0, b1].map(b => (typeof b === 'function' ? b(i) : b)), s.log); }, son = (s, t) => s.log.filter(e => e.t === t);
const pon = (s, k, x) => { const o = { id: s.pid++, k, x: x * 100, y: 0, vx: 0, vy: 0, q: 1, t: 0, p: -1, d: -1, on: 0, gi: 0, n: 0 }; s.ob.push(o); return o; };

test('cuanto más se debe, más lejos se sale', () => { const L = [0, 900, 1800].map(pc => { const s = lista(); s.a[1].pc = pc; run(s, 60, i => (i < 3 ? BTN.ATK | BTN.PATADA : 0)); assert.ok(son(s, 'da').length); return Math.abs(s.a[1].x); }); assert.ok(L[0] < L[1] && L[1] < L[2], L.join()); });
test('salir de la pantalla quita una vida, apunta el KO y se vuelve sin cuenta', () => { const s = lista(); s.a[1].pc = 3000; run(s, 260, i => (i < 3 ? BTN.ATK | BTN.PATADA : 0)); assert.equal(son(s, 'ko')[0].by, 0); assert.equal(s.a[1].vi, 2); assert.equal(s.a[0].kos, 1); run(s, 200); assert.equal(s.a[1].pc, 0); assert.ok(vivo(s.a[1])); });
test('el especial hacia arriba devuelve al tejado y el borde se agarra', () => { const s = lista(); Object.assign(s.a[0], { x: 53000, y: -8000, g: 0, e: 'salto', vy: -300, vx: 0, f: -1 }); run(s, 150, i => (i < 3 ? BTN.U | BTN.SPEC : s.a[0].e === 'cuelga' ? BTN.L : BTN.L)); assert.equal(s.a[0].vi, 3); assert.ok(s.a[0].g > 0, s.a[0].e); });
test('cada objeto se recoge, se tira y hace algo; las bebidas y el bocata se toman al pasar', () => {
  for (const k in COSAS) { const s = lista(undefined, 200); s.a[0].pc = 500; pon(s, k, -100); run(s, 4); if (!COSAS[k].usa) { assert.ok(son(s, 'coge').length, k); assert.equal(s.ob.length, 0); continue; } run(s, 4, BTN.ATK); assert.ok(s.a[0].lo, k); run(s, 12); run(s, 90, i => (i < 3 ? BTN.ATK : 0)); assert.equal(son(s, 'tira').length, 1, k); assert.equal(s.a[0].lo, 0); run(s, 200); assert.ok(son(s, 'da').length || son(s, 'rompe').length || k === 'platano', k); }
  const s = lista(undefined, 260); Object.assign(pon(s, 'platano', 0), { on: 1, d: 0, t: 40 }); run(s, 120, 0, BTN.L); assert.equal(son(s, 'resbala').length, 1);
});
test('ningún golpe se queda colgado, con los doce cabros', () => { for (const c in LUCHADOR) for (const [k, g] of Object.entries(LUCHADOR[c].golpes)) { const s = lista([c, 'rodrigo'], 400); Object.assign(s.a[0], { e: 'golpe', m: k, t: 0, y: g.aire ? 9000 : 0, g: g.aire ? 0 : 1 }); run(s, 200); assert.notEqual(s.a[0].e, 'golpe', `${c} ${k}`); } });
test('peleas de la máquina de 2 a 5: acaban, el ganador baila y repetir los botones da lo mismo', () => {
  const T = Object.keys(LUCHADOR); for (let j = 0; j < 16; j++) { const n = 2 + j % 4, ids = [...T.slice(j % 8), ...T].slice(0, n), s = crea(ids, 'azotea', j + 1), c = crea(ids, 'azotea', j + 1), m = ids.map((_, i) => mente(j * 9 + i)), ev = []; while (s.fase !== 'fin' && s.n < 60 * 330) { const b = ids.map((_, i) => piensa(s, i, m[i], 1 + j % 3)); paso(s, b, ev); paso(c, b); } assert.equal(s.fase, 'fin'); assert.equal(huella(s), huella(c)); if (s.gana >= 0) assert.ok(ev.some(e => e.t === 'gana'), `pelea ${j}`); for (const f of s.a) for (const k in f) if (typeof f[k] === 'number') assert.ok(Number.isInteger(f[k]), k); }
});
test('cinco navegadores con retraso y saltos acaban igual que el servidor, también si uno se va', () => {
  const ids = ['rodrigo', 'charles', 'tono', 'jano', 'isa'], S = new BroncaSim('azotea', { semilla: 9 }); ids.forEach((c, i) => S.addPlayer(i + 1, i, c)); const red = []; let a = 5, t = 0; const azar = () => (a = (a * 16807) % 2147483647) / 2147483647, viaje = (ida, f) => red.push([t + ida + Math.floor(azar() * 3), f]);
  const C = ids.map((_, i) => { const c = new Sesion({ manda: d => viaje(2 + i, () => S.input(i + 1, d)), suceso: () => {}, retraso: 1 }); c.pid = i + 1; c.m = mente(i * 11 + 3); return c; });
  for (t = 0; t < 60 * 60; t++) { for (let k = 0; k < red.length;) if (red[k][0] <= t) red.splice(k, 1)[0][1](); else k++; if (t === 1800) { S.removePlayer(5); C.pop(); } S.step(); if (t % 2 === 0) { const p = S.paquete(); C.forEach((c, i) => viaje(2 + i, () => c.llega(structuredClone(p), c.pid))); } for (const c of C) if (c.s) c.tic(piensa(c.s, c.lado, c.m, 2)); }
  for (const c of C) { assert.equal(c.fallos || 0, 0, 'huellas'); assert.ok(c.margen > 0.5, `margen ${c.margen}`); } assert.equal(S.s.a[4].vi, 0); console.log('rebobinado máx', C.map(c => c.peor).join());
});
test('en la sala: entran los cinco con cualquier cabro y sale la cuenta con todos', async () => {
  const visto = {}, r = new Room('X', (id, ev, d) => { (visto[id] ??= {})[ev] = d; }, {}); r.join('a', 'a', 'a'); assert.ok((await r.handle('a', 'mode', 'bronca')).ok); for (let i = 0; i < 4; i++) await r.handle('a', 'bot', {}); await r.handle('a', 'bot', { level: 3 }); assert.equal(r.chars().length, 12);
  assert.ok((await r.handle('a', 'start', 'azotea')).ok); for (let i = 0; i < 60 * 300 && r.state === 'playing'; i++) r.tick(); assert.equal(r.state, 'result'); assert.equal(visto.a.result.rows.length, 5); assert.ok(visto.a.result.rows.some(q => q.kills > 0));
});
test('cubrirse en el momento justo para el golpe; mantenerlo solo lo cubre', () => {
  const s = lista(undefined, 24); run(s, 14, i => (i < 2 ? BTN.ATK : 0), i => (i >= 1 ? BTN.DASH : 0)); assert.ok(son(s, 'parada').length); assert.equal(s.a[1].pc, 0); assert.equal(s.a[0].e, 'dano');
  const t = lista(undefined, 24); run(t, 20, 0, BTN.DASH); run(t, 20, i => (i < 2 ? BTN.ATK : 0), BTN.DASH); assert.ok(son(t, 'cubre').length); assert.equal(son(t, 'parada').length, 0);
});
test('cubierto y puño agarra, y se lanza hacia donde se apunte', () => { for (const [b, k] of [[BTN.L, x => x.vx < -300], [BTN.R, x => x.vx > 300], [BTN.U, x => x.vy > 700 && Math.abs(x.vx) < 400]]) { const s = lista(undefined, 24); run(s, 4, BTN.DASH); let v = null; for (let i = 0; i < 30 && !v; i++) { run(s, 1, i < 2 ? BTN.DASH | BTN.ATK : b); if (son(s, 'da').length) v = { ...s.a[1] }; } assert.ok(v && k(v), `${b} ${v?.vx} ${v?.vy}`); } });
test('con tres o más, el súper no para a los demás', () => { const s = crea(['rodrigo', 'charles', 'tono'], 'azotea', 3); while (s.fase !== 'lucha') paso(s, []); s.sig = 1e9; s.a[0].x = 0; s.a[0].f = 1; s.a[0].ki = 10000; s.a[1].x = 9000; s.a[2].x = -30000; const ev = []; for (let i = 0; i < 60 && !s.acto; i++) paso(s, [i < 3 ? BTN.U | BTN.SPEC : 0, 0, 0], ev); assert.ok(s.acto); const x = s.a[2].x; for (let i = 0; i < 20; i++) paso(s, [0, 0, BTN.R], ev); assert.ok(s.a[2].x > x + 3000); assert.equal(s.a[1].e, 'preso'); for (let i = 0; i < 200; i++) paso(s, [0, 0, 0], ev); assert.ok(!s.acto && ev.some(e => e.t === 'finacto')); });
test('nadie se queda bloqueado aunque se pulse cualquier cosa', () => { let a = 77; const az = n => (a = (a * 48271) % 2147483647) % n; for (let j = 0; j < 6; j++) { const n = 2 + j % 4, s = crea(Object.keys(LUCHADOR).slice(0, n), 'azotea', j + 1), B = Array(n).fill(0), q = Array(n).fill(null).map(() => ['', 0]); while (s.fase !== 'fin' && s.n < 20000) { for (let i = 0; i < n; i++) if (az(9) === 0) B[i] = az(1024); paso(s, B); if (s.fase !== 'lucha') continue; s.a.forEach((f, i) => { const k = f.e + f.m; if (q[i][0] === k && f.t > 0 && !['quieto', 'anda', 'corre', 'cubre', 'fuera', 'salto'].includes(f.e)) { q[i][1]++; assert.ok(q[i][1] < 330, `${k} ${q[i][1]}`); } else q[i] = [k, 0]; }); } assert.equal(s.fase, 'fin'); } });

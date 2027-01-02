import test from 'node:test';
import assert from 'node:assert/strict';
import { ChapaSim, SesionChapa } from '../shared/chapas/red.js';
import { mesa, mesaDe, CANCHAS, VMAX, RC, RM, alSitio, sitio, enZona, aLado } from '../shared/chapas/motor.js';
import { Room } from '../shared/room.js';
import { BTN } from '../shared/config.js';

test('partidas enteras de 2 a 5 entre máquinas: acaban, la mesa pierde lados y la chapa acelera sin salirse', () => {
  for (let i = 0; i < 24; i++) {
    const n = 2 + i % 4, nivel = 1 + (i >> 2) % 4, m = new ChapaSim('mesa', { semilla: i * 77 + 1 }); m.nivel = nivel; for (let k = 0; k < n; k++) m.addPlayer(k + 1, k, 'rodrigo', true);
    const formas = new Set(); let k = 0, top = 0, golpes = 0; while (!m.done && k++ < 60 * 60 * 15) { m.step(); const s = m.s, M = s.l.length > 1 && mesa(s.l.length); if (M) formas.add(M.n); for (const d of s.d) { top = Math.max(top, d.v); assert.ok(d.v <= VMAX && Number.isFinite(d.x)); for (const p of M.planos) assert.ok(d.x * p.x + d.y * p.y < p.d + RC + 2, `fuera ${n} ${s.n}`); } }
    for (const f of m.s.a) golpes += f.gp; assert.ok(m.done, `no acaba ${n} nivel ${nivel}`); assert.ok(m.result().winner); assert.deepEqual([...formas], Array.from({ length: n - 1 }, (_, q) => n - q)); assert.ok(top > 6); console.log(`${n} cabros, nivel ${nivel}: ${Math.round(m.time)} s, ${golpes} golpes, tope ${top.toFixed(1)}, ${m.s.a.reduce((t, f) => t + f.en, 0)} goles, ${m.s.a.reduce((t, f) => t + f.go, 0)} a favor`);
  }
});
test('cinco canchas y por equipos: todas las partidas acaban', () => {
  for (const { id } of CANCHAS) for (let i = 0; i < 9; i++) {
    const n = 2 + i % 4, eq = i > 3 && n > 2, m = new ChapaSim(id, { semilla: i * 31 + 7, eq: eq ? Object.fromEntries([1, 2, 3, 4, 5].map(p => [p, p % 2])) : null }); m.nivel = 1 + i % 4; for (let k = 0; k < n; k++) m.addPlayer(k + 1, k, 'rodrigo', true);
    let k = 0, golpes = 0; while (!m.done && k++ < 60 * 60 * 15) { m.step(); for (const d of m.s.d) for (const p of mesaDe(m.s).planos) assert.ok(d.x * p.x + d.y * p.y < p.d + RC + 2, `fuera ${id} ${n}`); } for (const f of m.s.a) golpes += f.gp; assert.ok(m.done, `no acaba ${id} ${n} ${eq}`); const R = m.result(); assert.ok(R.winner); if (eq) assert.ok(R.rows.every(r => (r.lugar === 1) === (R.extra.eq[r.pid] === R.extra.eq[R.winner])));
    console.log(id, n, eq ? 'equipos' : 'solos', `${Math.round(m.time)} s, ${golpes} golpes`);
  }
});
test('la sala reparte los equipos de Chapazo', async () => {
  const r = new Room('X', () => {}, {}), H = (e, d) => r.handle('a', e, d); r.join('a', 'a', 'a'); await H('mode', 'chapas'); for (let i = 0; i < 3; i++) await H('bot', {}); assert.equal(r.ladosChapa(), null); await H('chapa', 'equipos'); assert.deepEqual(Object.values(r.ladosChapa()).sort(), [0, 0, 1, 1]); await H('chapa', 'maquina'); assert.deepEqual(Object.values(r.ladosChapa()).sort(), [0, 0, 1, 1]); assert.ok((await H('start', 'isla')).ok); for (let i = 0; i < 900; i++) r.tick(); assert.equal(r.sim.s.eq, 1); r.finish(); assert.ok(r.result.eq);
});
test('cada golpe acelera la chapa y quien se va deja un lado menos', () => {
  const m = new ChapaSim('mesa', { semilla: 3 }); for (let k = 1; k < 5; k++) m.addPlayer(k, k, 'isa'); while (m.s.fase !== 'juega') m.step(); const f = m.s.a[0], d = m.s.d[0]; Object.assign(d, { x: f.x, y: f.y - 70, vx: 0, vy: 5, v: 5 }); for (let i = 0; i < 6; i++) m.step(); assert.ok(d.v > 5 && d.vy < 0);
  m.removePlayer(2); assert.equal(m.s.l.length, 3); m.removePlayer(3); m.removePlayer(4); assert.equal(m.s.gan, 1); while (!m.done) m.step();
});
test('online con retraso: el navegador ve casi lo mismo que el servidor', async () => {
  const cola = [], envia = [], r = new Room('X', (id, ev, d) => { if (ev === 'l') cola.push([r.ticks + 6, id, structuredClone(d)]); }, {}); const H = (i, e, d) => r.handle(i, e, d); r.join('a', 'a', 'a'); await H('a', 'mode', 'chapas'); assert.ok((await H('a', 'start', 'mesa')).error); r.join('b', 'b', 'b'); await H('b', 'ready', true); await H('a', 'bot', {}); assert.ok((await H('a', 'start', 'mesa')).ok);
  const S = ['a', 'b'].map(id => new SesionChapa({ manda: d => envia.push([r.ticks + 6, id, d]), suceso() {} })), donde = new Map(); let mal = 0, mide = 0;
  for (let i = 0; i < 1500; i++) { r.tick(); while (cola[0]?.[0] <= r.ticks) { const [, id, d] = cola.shift(); S[id === 'a' ? 0 : 1].llega(d, r.member(id).pid); } while (envia[0]?.[0] <= r.ticks) { const [, id, d] = envia.shift(); H(id, 'in', d); } S.forEach((q, k) => q.tic([BTN.R, BTN.U, BTN.L, BTN.D][(Math.floor(i / 20) + k) % 4])); const k = S[0].s, v = r.sim.s; if (k) donde.set(k.n, [k.a[0].x, k.a[0].y, k.fase]); const t = donde.get(v.n); if (t && t[2] === 'juega' && v.fase === 'juega') { mide++; if (Math.abs(t[0] - v.a[0].x) + Math.abs(t[1] - v.a[0].y) > 12) mal++; } }
  console.log('separación', mal, mide); assert.ok(mide > 200 && mal < mide * 0.06);
});
test('con el dedo: el mazo va al sitio marcado, sin salir de su zona, en todas las mesas', () => {
  for (const [x, y] of [[-512, 511], [0, 0], [123, -77]]) assert.deepEqual(sitio(alSitio(x, y)), [x, y]); assert.ok(alSitio(9999, 9999) > 0);
  for (let n = 2; n < 6; n++) for (const e of ['mesa', 'glaciar']) {
    const m = new ChapaSim(e, { semilla: 5 }); for (let k = 1; k <= n; k++) m.addPlayer(k, k, 'isa'); while (m.s.fase !== 'saca') m.step(); m.s.ft = -400; const M = mesaDe(m.s); let sec = 0;
    for (const t of [[90, M.A * 0.8], [-90, M.A * 0.6], [0, M.A * 0.55], [-500, 500], [300, -400]]) { const q = enZona(M, n - 1, ...t), f = m.s.a[n - 1]; let pasos = 0; for (let i = 0; i < 70; i++) { m.input(n, [++sec, alSitio(...t)]); m.step(); const [x, y] = aLado(M, n - 1, f.x, f.y); if (Math.hypot(x - q[0], y - q[1]) > 12) pasos = i; } const [x, y] = aLado(M, n - 1, f.x, f.y); if (t[1] > 0 && t[0] > -400) { assert.ok(Math.hypot(x - q[0], y - q[1]) < (e === 'glaciar' ? 8 : 3), `${n} ${e} ${t} ${x} ${y}`); if (e === 'mesa') assert.ok(pasos < 24, `tarda ${pasos}`); } const fuera = Math.max(...M.planos.map(p => f.x * p.x + f.y * p.y - p.d + RM), RM - Math.min(y * M.cu[1] - x * M.cu[0], y * M.cu[1] + x * M.cu[0])); assert.ok(fuera < 1, `fuera de su zona ${n} ${e} ${t} ${fuera}`); }
  }
});
test('con el dedo y retraso, el navegador y el servidor van a la par', () => {
  const m = new ChapaSim('mesa', { semilla: 9 }), ida = [], vuelta = []; m.addPlayer(1, 1, 'isa'); m.addPlayer(2, 2, 'jano'); const S = new SesionChapa({ manda: d => ida.push([m.s.n + 5, d]), suceso() {} }); let mal = 0, mide = 0; const donde = new Map();
  for (let i = 0; i < 1200; i++) { while (ida[0]?.[0] <= m.s.n) m.input(1, ida.shift()[1]); m.step(); if (i % 3 === 0) vuelta.push([m.s.n + 5, structuredClone(m.paquete())]); while (vuelta[0]?.[0] <= m.s.n) S.llega(vuelta.shift()[1], 1); S.tic(alSitio(Math.sin(i / 14) * 170, 340 + Math.cos(i / 9) * 90)); if (S.s) donde.set(S.s.n, [S.s.a[0].x, S.s.a[0].y]); const t = donde.get(m.s.n); if (t && m.s.fase === 'juega') { mide++; if (Math.hypot(t[0] - m.s.a[0].x, t[1] - m.s.a[0].y) > 12) mal++; } }
  assert.ok(mide > 200 && mal < mide * 0.06, `${mal} de ${mide}`);
});

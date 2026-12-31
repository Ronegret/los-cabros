// Segunda etapa: se termina en los tres niveles, y sus enemigos y máquinas hacen lo que prometen
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, etapa, prensa, ENEMIGOS, PRENSA } from '../shared/aventura/motor.js';
import { EtapaSim, SesionEtapa } from '../shared/aventura/red.js';
import { GRUPO, NIVELES, POR_ETAPA, ajuste } from '../shared/aventura/dificultad.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { ETAPAS } from '../shared/aventura/etapas.js';
import { BTN } from '../shared/config.js';
import { Room } from '../shared/room.js';

const nueva = (df, ...c) => { const s = crea('poligono', 5, df); c.forEach((k, i) => entra(s, i + 1, k)); s.fase = 'juega'; s.log = []; return s; };
const run = (s, n, b = 0) => { for (let i = 0; i < n; i++) paso(s, s.a.map(() => (typeof b === 'function' ? b(i) : b)), s.log); }, son = (s, t) => s.log.filter(e => e.t === t);
const pon = (s, k, x, o = {}) => { const D = ENEMIGOS[k], e = { id: s.id++, k, x: x * 100, y: 0, vx: 0, vy: 0, f: -1, e: 'anda', t: 0, gr: 1, hp: D.vida, mx: D.vida, hs: 0, st: 0, cx: 0, o: 0, n: 0, gu: D.dura || 0, u: 0, ul: 0, inv: 0, z: 0, ho: 0, vh: 0, ...o }; s.en.push(e); return e; };
const limpia = (s, x) => { s.en = []; s.zh = 15; s.eg = -1; s.a[0].x = x * 100; s.a[0].y = 0; s.a[0].inv = 0; };

for (const [df, ...G] of [['facil', 'rodrigo'], ['normal', 'charles'], ['dificil', 'rodrigo', 'charles'], ['normal', 'rodrigo', 'charles', 'migue', 'polonio', 'vegano']]) test(`el polígono se termina en ${df} con ${G.length}`, () => {
  const s = nueva(df, ...G), m = G.map((_, i) => mente(i * 31 + 3)), v = new Set(); let n = 0; while (s.fase !== 'fin' && n++ < 60 * 60 * 12) { const ev = []; paso(s, s.a.map((p, i) => piensaCabro(s, p.pid, m[i], i === 0)), ev); for (const e of ev) v.add(e.t); }
  console.log(df, G.length, 'min', (s.n / 3600).toFixed(1)); assert.equal(s.fase, 'fin'); for (const t of ['boom', 'prensa', 'jefeko']) assert.ok(v.has(t), t);
});
test('todas las etapas caben en lo que viaja por la red', () => { for (const E of ETAPAS) { assert.ok(E.chapas.length <= 120 && E.items.length <= 30 && E.enemigos.length <= 60, E.id); assert.ok(POR_ETAPA[E.id] && E.musica && E.mundo && E.fin && E.libera, E.id); } });
test('la dificultad cambia la vida y el daño, y se elige en la sala', async () => {
  const V = {}; for (const df of Object.keys(NIVELES)) { const s = nueva(df, 'rodrigo'); s.zh = 7; s.a[0].x = 685000; run(s, 200); V[df] = s.en.find(e => e.k === 'frigotron').mx; } assert.ok(V.facil < V.normal && V.normal < V.dificil); assert.equal(V.normal, Math.round(ENEMIGOS.frigotron.vida * POR_ETAPA.poligono.vida)); assert.ok(GRUPO.slice(1).every((g, i, L) => !i || g > L[i - 1]), 'cuantos más, más duele');
  const r = new Room('X', () => {}, {}); r.join('a', 'a', 'a'); await r.handle('a', 'mode', 'etapas'); assert.ok((await r.handle('a', 'dif', 'nada')).error); assert.ok((await r.handle('a', 'dif', 'dificil')).ok);
  assert.ok((await r.handle('a', 'start', 'poligono')).error); r.progress.etapas.barrio = 100; assert.ok((await r.handle('a', 'start', 'poligono')).ok); assert.equal(r.sim.s.df, 'dificil');
});
test('el portero aguanta de frente y no por la espalda', () => { const D = [1, -1].map(f => { const s = nueva('normal', 'rodrigo'); limpia(s, 300); const e = pon(s, 'portero', 345, { f: -f }); run(s, 24, i => (i < 4 ? BTN.ATK : 0)); return e.mx - e.hp; }); assert.ok(D[0] > 0 && D[1] > D[0] * 3, D.join()); });
test('la bombona hiere si la dejas y, si la rompes, solo a los suyos', () => {
  const s = nueva('normal', 'rodrigo'); limpia(s, 300); pon(s, 'bombona', 340, { e: 'avisa' }); run(s, 90); assert.equal(son(s, 'boom').length, 1); assert.ok(s.a[0].hp < 1000);
  const q = nueva('normal', 'rodrigo'); limpia(q, 300); pon(q, 'bombona', 345, { hp: 1 }); const r = pon(q, 'rata', 400, { e: 'dano', st: 400 }); run(q, 80, i => (i % 8 < 4 ? BTN.ATK : 0)); assert.equal(son(q, 'boom').length, 1); assert.equal(q.a[0].hp, 1000); assert.ok(r.hp < r.mx);
});
test('la cinta arrastra y la prensa aplasta', () => {
  const s = nueva('normal', 'rodrigo'); limpia(s, 3800); s.a[0].y = 5700; run(s, 30); const x = s.a[0].x; run(s, 20); assert.equal(s.a[0].x - x, 1200);
  const P = etapa('poligono').prensas.find(p => p.y === 0), q = nueva('normal', 'rodrigo'); limpia(q, P.x); q.n = PRENSA.avisa - P.fase + PRENSA.ciclo; assert.ok(prensa(q, P).avisa); run(q, PRENSA.cae - PRENSA.avisa - 2); assert.equal(q.a[0].hp, 1000); run(q, 12); assert.equal(q.a[0].hp, 1000 - Math.round(170 * ajuste(q, 'dano')));
});
test('el pescado pasa por encima si te agachas; el frío deja lento', () => {
  for (const [b, dado] of [[BTN.D, 0], [0, 1]]) { const s = nueva('normal', 'rodrigo'); s.zh = 7; s.a[0].x = 685000; run(s, 200); const e = s.en.find(q => q.k === 'frigotron'); s.a[0].hp = 1000; s.a[0].inv = 0; Object.assign(e, { e: 'pez', t: 0, n: 0, x: 710000, y: 0, vx: 0, gr: 1 }); s.a[0].x = 690000; s.log = []; run(s, 105, b); assert.equal(son(s, 'dale').length > 0, !!dado); }
  const s = nueva('normal', 'rodrigo'); s.zh = 7; s.a[0].x = 685000; run(s, 200); const e = s.en.find(q => q.k === 'frigotron'); Object.assign(e, { e: 'helada', t: 0, n: 0, x: 710000, y: 0, vx: 0 }); s.a[0].x = 695000; s.a[0].inv = 0; run(s, 60); assert.equal(s.a[0].al, 5);
});
test('online en el polígono: cintas y prensas van iguales en los dos lados', () => {
  const S = new EtapaSim('poligono', { semilla: 3 }); S.addPlayer(1, 0, 'rodrigo'); const red = []; let t = 0, salto = 0; const c = new SesionEtapa({ manda: d => red.push([t + 4, () => S.input(1, d)]), suceso: () => {} }); c.pid = 1; c.m = mente(1); S.s.zh = 3; S.s.a[0].x = 369000; let max = 0;
  for (t = 0; t < 60 * 25; t++) { for (const q of red.filter(q => q[0] <= t)) q[1](); for (let i = red.length - 1; i >= 0; i--) if (red[i][0] <= t) red.splice(i, 1); S.step(); if (t % 2 === 0) { const p = S.paquete(); if (p) { const j = JSON.stringify(p); red.push([t + 4, () => { const a = c.s?.a[0]?.x; c.llega(JSON.parse(j), 1); if (a !== undefined && t > 60 && Math.abs(a - c.s.a[0].x) > 1500) salto++; }]); } } if (c.s) c.tic(piensaCabro(c.s, 1, c.m, true)); max = Math.max(max, S.s.a[0].x); }
  console.log('saltos', salto, 'x', max / 100 | 0); assert.ok(max > 440000); assert.ok(salto < 20);
});

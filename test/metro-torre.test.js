// Quinta y sexta etapa: se terminan, y sus trenes, máquinas, enemigos y jefes hacen lo que prometen
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, etapa, ENEMIGOS } from '../shared/aventura/motor.js';
import { ahora, laser, LASER, tren, TREN } from '../shared/aventura/decorado.js';
import { ENCARGOS, PISO, peso } from '../shared/aventura/retos.js';
import { EtapaSim, SesionEtapa } from '../shared/aventura/red.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { BTN } from '../shared/config.js';

const nueva = (et, df, ...c) => { const s = crea(et, 5, df); c.forEach((k, i) => entra(s, i + 1, k)); s.fase = 'juega'; s.log = []; return s; };
const run = (s, n, b = 0) => { for (let i = 0; i < n; i++) paso(s, s.a.map(() => (typeof b === 'function' ? b(i) : b)), s.log); }, son = (s, t) => s.log.filter(e => e.t === t);
const pon = (s, k, x, o = {}) => { const D = ENEMIGOS[k], e = { id: s.id++, k, x: x * 100, y: 0, vx: 0, vy: 0, f: -1, e: 'anda', t: 0, gr: 1, hp: D.vida, mx: D.vida, hs: 0, st: 0, cx: 0, o: 0, n: 0, gu: D.dura || 0, u: 0, ul: 0, inv: 0, z: 0, ho: 0, vh: 0, ...o }; s.en.push(e); return e; };
const limpia = (s, x, y = 0) => { s.en = []; s.cs = []; s.zh = 1023; s.eg = -1; Object.assign(s.a[0], { x: x * 100, y: y * 100, inv: 0 }); };
const jefe = (et, k, o, x = -200) => { const s = nueva(et, 'normal', 'rodrigo'), J = etapa(et).zonas.findIndex(z => z.jefe), Z = etapa(et).zonas[J]; s.zh = (1 << J) - 1; s.a[0].x = (Z.x0 + 200) * 100; run(s, 200); const e = s.en.find(q => q.k === k); Object.assign(e, { t: 0, n: 0, x: (Z.x0 + 450) * 100, y: 0, vx: 0, f: -1, ...o }); Object.assign(s.a[0], { x: e.x + x * 100, y: 0, hp: 1000, inv: 0, e: 'quieto', gr: 1 }); s.pr = []; s.log = []; return [s, e]; };
const via = (s, i = 0) => { const L = etapa('metro').pisos.filter(q => q.k === 'tren')[i]; s.rj = L.mv.per * 3 - L.mv.fase + L.mv.sale - TREN.avisa - 1; return L; };

for (const [et, df, ...G] of [['metro', 'facil', 'rodrigo'], ['metro', 'dificil', 'rodrigo', 'charles'], ['metro', 'normal', 'rodrigo', 'charles', 'migue', 'polonio', 'vegano'], ['torre', 'facil', 'rodrigo'], ['torre', 'dificil', 'rodrigo', 'charles'], ['torre', 'normal', 'rodrigo', 'charles', 'migue', 'polonio', 'vegano']]) test(`${et} se termina en ${df} con ${G.length}`, () => {
  const s = nueva(et, df, ...G), m = G.map((_, i) => mente(i * 31 + 3)), v = new Set(); let n = 0; while (s.fase !== 'fin' && n++ < 60 * 60 * 12) { const ev = []; paso(s, s.a.map((p, i) => piensaCabro(s, p.pid, m[i], i === 0)), ev); for (const e of ev) v.add(e.t); }
  assert.equal(s.fase, 'fin'); for (const t of ['jefeko', 'cumplido', ...(et === 'metro' ? ['tren', 'empuja'] : ['laser', 'planta10', 'escote'])]) assert.ok(v.has(t), t);
});
test('el tren avisa, se lleva a cabros y malos, y por el techo se va montado', () => {
  const s = nueva('metro', 'normal', 'rodrigo'), q = via(s); limpia(s, q.mv.a + 300); const e = pon(s, 'maleta', q.mv.a + 260); run(s, 2); assert.equal(son(s, 'trenviene').length, 1); run(s, 60); assert.equal(s.a[0].hp, 1000); s.a[0].x = (q.mv.a + 300) * 100; e.x = (q.mv.a + 260) * 100; run(s, 70, i => 0); assert.ok(s.a[0].hp < 1000); assert.ok(e.hp <= 0 || !s.en.includes(e));
  const r = nueva('metro', 'normal', 'rodrigo'); via(r); limpia(r, q.mv.a + 300, 92); r.rj += TREN.avisa + 26; r.a[0].gr = 1; const i = etapa('metro').pisos.indexOf(q); const x = r.a[0].x; run(r, 10); assert.ok(tren(r, q).on && !ahora(r)[i].fuera); assert.ok(r.a[0].x > x + 8000, r.a[0].x - x); assert.equal(r.a[0].hp, 1000);
});
test('la escalera sube sola y bajo la señal se pasa agachado', () => {
  const s = nueva('metro', 'normal', 'rodrigo'), i = etapa('metro').pisos.findIndex(q => q.k === 'peldano'); s.rj = 20 - etapa('metro').pisos[i].mv.fase + 260; const q = ahora(s)[i]; limpia(s, (q.x0 + q.x1) / 2, q.y); s.a[0].gr = 1; run(s, 170); assert.ok(s.a[0].y > 12000, s.a[0].y);
  const V = etapa('metro').vigas[0]; for (const [b, dado] of [[0, 1], [BTN.D, 0]]) { const r = nueva('metro', 'normal', 'rodrigo'); limpia(r, V.x - 200, 14); const g = () => { r.a[0].x = V.x * 100; r.a[0].y = 1400; r.a[0].vy = 0; r.a[0].gr = 1; }; g(); r.a[0].e = b ? 'cubre' : 'quieto'; paso(r, [b], r.log); assert.equal(son(r, 'coscorron').length, dado); }
});
test('el músico cura a los suyos y la mochila para los golpes por la espalda', () => {
  const s = nueva('metro', 'normal', 'rodrigo'); limpia(s, 700); pon(s, 'musico', 900, { e: 'ataca' }); const m = pon(s, 'maleta', 960, { hp: 40, st: 0 }); run(s, 12); assert.equal(m.hp, 85); assert.ok(s.pr.some(p => p.k === 'nota'));
  const d = f => { const r = nueva('metro', 'normal', 'rodrigo'); limpia(r, 700); const e = pon(r, 'mochila', 746, { f, e: 'avisa', t: 31 }); run(r, 12, i => (i < 4 ? BTN.ATK : 0)); return e.mx - e.hp; }; assert.ok(d(1) < d(-1), `${d(1)} ${d(-1)}`);
});
test('El Revisor: colgado de la barra se le pasa por debajo, y cansado en la vía se lo lleva el tren', () => {
  for (const [b, dado] of [[0, 1], [BTN.D, 0]]) { const [s] = jefe('metro', 'revisor', { e: 'cuelga' }, -200); s.rj = 100; run(s, 100, b); assert.equal(s.a[0].hp < 1000, !!dado); }
  const [s, e] = jefe('metro', 'revisor', { e: 'cansado', st: 400 }, -200), h = e.hp; via(s, 2); s.a[0].inv = 999; e.t = -300; run(s, 170); assert.equal(son(s, 'atropella').length, 1); assert.ok(e.hp < h - 200);
});
test('el láser avisa, y fríe a cabros y malos solo cuando está encendido', () => {
  const q = etapa('torre').laseres[0], prueba = t => { const s = nueva('torre', 'normal', 'rodrigo'); limpia(s, q.x); s.rj = LASER.ciclo * 3 - q.fase + t; const e = pon(s, 'datafono', q.x + 8, { e: 'recoge' }); paso(s, [0], s.log); return [s.a[0].hp < 1000, e.hp < e.mx, laser(s, q)]; };
  assert.deepEqual(prueba(20).slice(0, 2), [false, false]); const a = prueba(LASER.avisa + 5); assert.ok(a[2].avisa && !a[0]); assert.deepEqual(prueba(LASER.on + 5).slice(0, 2), [true, true]);
});
test('el montacargas no sube con sobrepeso, y sube cuando se echa a los grandes', () => {
  const E = etapa('torre'), j = E.zonas.findIndex(z => z.reto?.k === 'peso'), z = E.zonas[j], s = nueva('torre', 'normal', 'rodrigo'); s.zh = (1 << j) - 1; s.a[0].x = (z.x0 + 200) * 100; run(s, 130); assert.equal(s.zo, j); s.a[0].inv = 9999;
  const llena = () => { s.en = [pon(s, 'hucha', z.x0 + 500, { z: 1 }), pon(s, 'corbata', z.x0 + 520, { z: 1 })]; }; llena(); assert.ok(peso(s, z).pasa); let a = [s.rt, s.rq]; for (let i = 0; i < 62; i++) paso(s, [0], s.log); assert.deepEqual([s.rt, s.rq], a); assert.ok(son(s, 'sobrepeso').length);
  const e = s.en[0]; Object.assign(e, { e: 'vuela', x: (z.x1 - 12) * 100, y: 4000, vx: 900, vy: 200, gr: 0, o: 1, t: 0 }); run(s, 8); assert.equal(son(s, 'fuera').length, 1); assert.ok(e.hp <= 0 || !s.en.includes(e)); s.en = []; a = s.rt * PISO + s.rq; run(s, 20); assert.ok(s.rt * PISO + s.rq > a); assert.equal(ENCARGOS.peso.pide(), 10);
});
test('La Dolorosa: la cuenta alta se pasa agachado, la baja saltando, y a escote o pagan todos o duele', () => {
  const prueba = (alta, pose) => { const [s, e] = jefe('torre', 'dolorosa', { e: 'lengua' }, -200); let i = 0; while (i++ < 400 && !(son(s, 'lengua').some(q => q.n === alta))) { s.a[0].hp = 1000; Object.assign(s.a[0], { x: e.x - 20000, y: pose === 'salto' ? 9000 : 0, vy: 0, gr: pose === 'salto' ? 0 : 1, e: pose, inv: 0, hs: 0 }); s.pr = []; paso(s, [pose === 'cubre' ? BTN.D : 0], s.log); } for (let k = 0; k < 3; k++) paso(s, [pose === 'cubre' ? BTN.D : 0], s.log); return s.a[0].hp < 1000; };
  assert.equal(prueba(1, 'quieto'), true); assert.equal(prueba(1, 'cubre'), false); assert.equal(prueba(0, 'quieto'), true); assert.equal(prueba(0, 'salto'), false);
  for (const d of [0, 200]) { const [s, e] = jefe('torre', 'dolorosa', { e: 'escote' }, -300); run(s, 160); s.a[0].x = e.st + d * 100; run(s, 14); assert.equal(son(s, 'paga')[0].k, d ? 0 : 1); assert.equal(s.a[0].hp < 1000, !!d); assert.equal(e.e, d ? 'cansado' : 'mareo'); }
});
for (const [et, zh, x] of [['metro', 3, 405000], ['torre', 3, 335000]]) test(`online en ${et}: lo que se mueve va igual en los dos lados`, () => {
  const S = new EtapaSim(et, { semilla: 3 }); S.addPlayer(1, 0, 'rodrigo'); const red = []; let t = 0, salto = 0, max = 0; const c = new SesionEtapa({ manda: d => red.push([t + 4, () => S.input(1, d)]), suceso: () => {} }); c.pid = 1; c.m = mente(1); S.s.zh = zh; S.s.fase = 'juega'; S.s.a[0].x = x;
  for (t = 0; t < 60 * 20; t++) { for (const q of red.filter(q => q[0] <= t)) q[1](); for (let i = red.length - 1; i >= 0; i--) if (red[i][0] <= t) red.splice(i, 1); S.step(); if (t % 2 === 0) { const p = S.paquete(); if (p) { const j = JSON.stringify(p); red.push([t + 4, () => { const a = c.s?.a[0], y = a && [a.x, a.y]; c.llega(JSON.parse(j), 1); const b = c.s.a[0]; if (y && Math.hypot(b.x - y[0], b.y - y[1]) > 1500) salto++; }]); } }
    if (c.s) { c.tic(piensaCabro(c.s, 1, c.m)); max = Math.max(max, c.s.a[0].x); } }
  assert.ok(max > x + 60000, max); assert.ok(salto < 20, salto);
});

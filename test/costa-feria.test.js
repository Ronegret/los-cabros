// Tercera y cuarta etapa: se terminan, y sus enemigos, jefes y máquinas hacen lo que prometen
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, etapa, ENEMIGOS } from '../shared/aventura/motor.js';
import { ahora, baldosa, CHORRO, LUZ } from '../shared/aventura/decorado.js';
import { EtapaSim, SesionEtapa } from '../shared/aventura/red.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { BTN } from '../shared/config.js';

const nueva = (et, df, ...c) => { const s = crea(et, 5, df); c.forEach((k, i) => entra(s, i + 1, k)); s.fase = 'juega'; s.log = []; return s; };
const run = (s, n, b = 0) => { for (let i = 0; i < n; i++) paso(s, s.a.map(() => (typeof b === 'function' ? b(i) : b)), s.log); }, son = (s, t) => s.log.filter(e => e.t === t);
const pon = (s, k, x, o = {}) => { const D = ENEMIGOS[k], e = { id: s.id++, k, x: x * 100, y: 0, vx: 0, vy: 0, f: -1, e: 'anda', t: 0, gr: 1, hp: D.vida, mx: D.vida, hs: 0, st: 0, cx: 0, o: 0, n: 0, gu: D.dura || 0, u: 0, ul: 0, inv: 0, z: 0, ho: 0, vh: 0, ...o }; s.en.push(e); return e; };
const limpia = (s, x, y = 0) => { s.en = []; s.cs = []; s.zh = 1023; s.eg = -1; Object.assign(s.a[0], { x: x * 100, y: y * 100, inv: 0 }); };
const jefe = (et, k, o, x = -200) => { const s = nueva(et, 'normal', 'rodrigo'), J = etapa(et).zonas.findIndex(z => z.jefe), Z = etapa(et).zonas[J]; s.zh = (1 << J) - 1; s.a[0].x = (Z.x0 + 200) * 100; run(s, 200); const e = s.en.find(q => q.k === k); Object.assign(e, { t: 0, n: 0, x: (Z.x0 + 450) * 100, y: 0, vx: 0, f: -1, ...o }); Object.assign(s.a[0], { x: e.x + x * 100, y: 0, hp: 1000, inv: 0, e: 'quieto', gr: 1 }); s.pr = []; s.log = []; return [s, e]; };

for (const [et, df, ...G] of [['paseo', 'facil', 'rodrigo'], ['paseo', 'dificil', 'rodrigo', 'charles'], ['feria', 'normal', 'charles'], ['feria', 'normal', 'rodrigo', 'charles', 'migue', 'polonio', 'vegano']]) test(`${et} se termina en ${df} con ${G.length}`, () => {
  const s = nueva(et, df, ...G), m = G.map((_, i) => mente(i * 31 + 3)), v = new Set(); let n = 0; while (s.fase !== 'fin' && n++ < 60 * 60 * 12) { const ev = []; paso(s, s.a.map((p, i) => piensaCabro(s, p.pid, m[i], i === 0)), ev); for (const e of ev) v.add(e.t); }
  assert.equal(s.fase, 'fin'); for (const t of ['jefeko', et === 'paseo' ? 'chorro' : 'pista']) assert.ok(v.has(t), t);
});
test('la barca y la noria llevan encima a quien se sube', () => { for (const [et, k] of [['paseo', 'barca'], ['feria', 'gondola']]) {
  const s = nueva(et, 'normal', 'rodrigo'), i = etapa(et).pisos.findIndex(q => q.k === k), q = ahora(s)[i]; limpia(s, (q.x0 + q.x1) / 2, q.y); s.a[0].gr = 1; let max = 0; const d0 = s.a[0].x / 100 - q.x0; for (let n = 0; n < 200; n++) { run(s, 1); const p = ahora(s)[i]; assert.ok(s.a[0].gr, et + n); assert.ok(Math.abs(s.a[0].x / 100 - p.x0 - d0) < 3); max = Math.max(max, Math.abs(p.x0 - q.x0)); } assert.ok(max > 60); } });
test('el chorro levanta hasta la pérgola', () => { const s = nueva('paseo', 'normal', 'rodrigo'), q = etapa('paseo').chorros[0]; limpia(s, q.x); s.rj = CHORRO.sube - 5 - q.fase + CHORRO.ciclo; let y = 0; for (let i = 0; i < 60; i++) { run(s, 1); y = Math.max(y, s.a[0].y); } assert.ok(y > 23000, y); assert.equal(s.a[0].hp, 1000); });
test('la baldosa que avisa da calambre, y la de al lado no', () => { const L = etapa('feria').luces[0]; for (const [i, dado] of [[0, 1], [1, 0]]) { const s = nueva('feria', 'normal', 'rodrigo'); limpia(s, L.x + (i + 0.5) * L.w); s.rj = LUZ.turno * 2 + LUZ.avisa; assert.equal(baldosa(s.rj, i), dado); run(s, 50); assert.equal(s.a[0].hp < 1000, !!dado); } });
test('del cangrejo se sale andando, y la medusa encendida no se toca', () => {
  for (const [b, dado] of [[0, 1], [BTN.L, 0]]) { const s = nueva('paseo', 'normal', 'rodrigo'); limpia(s, 700); pon(s, 'cangrejo', 706, { e: 'sale' }); run(s, 40, b); assert.equal(s.a[0].hp < 1000, !!dado, `${b}`); }
  const s = nueva('paseo', 'normal', 'rodrigo'); limpia(s, 700); const e = pon(s, 'medusa', 742, { e: 'ataca', y: 3000, gr: 0 }); run(s, 14, i => (i < 4 ? BTN.ATK : 0)); assert.equal(e.hp, e.mx); assert.ok(s.a[0].hp < 1000);
});
test('Gordzilla: el coletazo se salta y, si aspira y le tiras algo, se atraganta', () => {
  for (const [y, dado] of [[0, 1], [9000, 0]]) { const [s] = jefe('paseo', 'gordzilla', { e: 'coletazo', t: 42 }, -110); s.a[0].y = y; s.a[0].gr = y ? 0 : 1; run(s, 4); assert.equal(son(s, 'coletazo').length, 1); assert.equal(s.a[0].hp < 1000, !!dado); }
  const [s, e] = jefe('paseo', 'gordzilla', { e: 'aspira', t: 40 }); const x = s.a[0].x; run(s, 20); assert.ok(s.a[0].x > x + 3000); s.cs = [{ ...{ id: 900, k: 'taburete', x: e.x - 9000, y: 6000, vx: 900, vy: 0, t: 0, e: 3, p: 1, hp: 1, n: 0, gr: 0, hs: 0, ho: 0, vh: 0 } }]; run(s, 14); assert.equal(son(s, 'traga').length, 1, JSON.stringify(s.cs)); assert.equal(e.e, 'mareo');
});
test('DJ Batidora: el disco va y vuelve, y tras el turbo queda mareado', () => {
  const [s] = jefe('feria', 'batidora', { e: 'discos', t: 30 }, 380); run(s, 12); const p = s.pr.find(q => q.k === 'disco'), v = Math.sign(p.vx); s.a[0].y = 40000; s.a[0].gr = 0; let vuelve = 0; for (let i = 0; i < 120; i++) { s.a[0].y = 40000; run(s, 1); if (s.pr.some(q => q.id === p.id && Math.sign(q.vx) === -v)) vuelve = 1; } assert.ok(vuelve);
  const [q, e] = jefe('feria', 'batidora', { e: 'licua' }); let c = 0; for (let i = 0; i < 400 && !c; i++) { q.a[0].inv = 9; run(q, 1); c = e.e === 'cansado' ? 1 : 0; } assert.ok(c);
});
for (const [et, zh, x] of [['paseo', 1, 249000], ['feria', 1, 249000]]) test(`online en ${et}: lo que se mueve va igual en los dos lados`, () => {
  const S = new EtapaSim(et, { semilla: 3 }); S.addPlayer(1, 0, 'rodrigo'); const red = []; let t = 0, salto = 0, max = 0, peor = 0; const c = new SesionEtapa({ manda: d => red.push([t + 4, () => S.input(1, d)]), suceso: () => {} }); c.pid = 1; c.m = mente(1); S.s.zh = zh; S.s.fase = 'juega'; S.s.a[0].x = x;
  for (t = 0; t < 60 * 20; t++) { for (const q of red.filter(q => q[0] <= t)) q[1](); for (let i = red.length - 1; i >= 0; i--) if (red[i][0] <= t) red.splice(i, 1); S.step(); if (t % 2 === 0) { const p = S.paquete(); if (p) { const j = JSON.stringify(p); red.push([t + 4, () => { const a = c.s?.a[0], y = a && [a.x, a.y]; c.llega(JSON.parse(j), 1); const b = c.s.a[0]; if (y && Math.hypot(b.x - y[0], b.y - y[1]) > 1500) { salto++; peor = Math.max(peor, Math.hypot(b.x - y[0], b.y - y[1])); } }]); } } if (c.s) { c.tic(piensaCabro(c.s, 1, c.m, true)); max = Math.max(max, S.s.a[0].x); } }
  console.log(et, 'saltos', salto, 'peor', peor / 100 | 0, 'x', max / 100 | 0); assert.ok(max > 330000); assert.ok(salto < 20);
});

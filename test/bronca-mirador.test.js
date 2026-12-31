// El mirador del cerro: el funicular y el temblor
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/bronca/motor.js';
import { AVISA, FIN, TEMBLOR } from '../shared/bronca/sucesos.js';
import { ESCENARIOS, EN_OBRAS, LUCHADOR, tablasEn, vuelta } from '../shared/bronca/datos.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { MODES } from '../shared/modes.js';
import { BTN } from '../shared/config.js';

const E = ESCENARIOS.mirador, lista = (ids = ['rodrigo', 'charles']) => { const s = crea(ids, 'mirador', 3); while (s.fase !== 'lucha') paso(s, []); s.sig = 1e9; return s; };
const tiembla = f => { const s = lista(); for (let i = 0; i < 900 && !s.vv; i++) { s.sb = 1e9; paso(s, []); } assert.ok(s.vv); f?.(s); return s; };
const suelo = s => s.a.forEach((f, i) => Object.assign(f, { x: i ? 9000 : -9000, y: 0, g: 1, e: 'quieto', vx: 0, vy: 0 }));
const hasta = (s, n, f = () => 0) => { const L = []; for (let i = 0; i < n && s.vv; i++) { const e = [], t = s.vv.t; paso(s, [f(t), f(t)], e); L.push(...e.map(x => ({ ...x, T: t + 1 }))); } return L; };

test('mientras no esté pintado, la sala no lo ofrece', () => { for (const id of EN_OBRAS) { assert.ok(ESCENARIOS[id]); assert.ok(!MODES.bronca.stages.some(q => q.id === id)); } });
test('las cabinas van a la vez y al revés, sin saltos, y abajo quedan fuera del suelo', () => {
  const V = vuelta(E.funi); let peor = 0; for (let t = 0; t < V; t++) { const [, a, b] = tablasEn('mirador', t), [, c, d] = tablasEn('mirador', (t + 1) % V); peor = Math.max(peor, Math.abs(a[0] - c[0]), Math.abs(a[2] - c[2]), Math.abs(b[0] - d[0])); assert.ok(Math.abs(a[2] + b[2] - (E.funi.y0 + E.funi.y1) * 100) <= 2); }
  assert.ok(peor < 400, `${peor}`); assert.ok(tablasEn('mirador', 0)[1][1] < -E.x * 100); assert.equal(tablasEn('mirador', 0)[2][2], E.funi.y1 * 100);
});
test('quien sale por el lado y cae en la cabina vuelve con ella al mirador', () => {
  const s = lista(); s.a[1].inv = 1e6; while (s.gn !== vuelta(E.funi) - 60) paso(s, []); const [a, b, y] = tablasEn('mirador', s.gn)[1]; Object.assign(s.a[0], { x: (a + b) / 2, y: y + 200, g: 0, e: 'salto', vy: -100, vx: 0 });
  for (let i = 0; i < 60 + E.funi.va + 5; i++) { s.vv = null; s.mt = 1; paso(s, []); if (i > 5) { assert.equal(s.a[0].g, 3, `se cae en ${i}`); assert.equal(s.a[0].y, tablasEn('mirador', s.gn)[1][2]); } } assert.equal(s.a[0].vi, 3); assert.ok(Math.abs(s.a[0].x) < E.x * 100);
});
test('el temblor avisa, da tres sacudidas y tira a quien pisa el suelo', () => {
  const s = tiembla(suelo), L = hasta(s, 900), t = L.filter(e => e.t === 'tiembla'), q = L.filter(e => e.t === 'sacudon'); assert.deepEqual(t.map(e => e.T), [0, 1, 2].map(i => AVISA + i * TEMBLOR.cada)); assert.equal(q[0].T, AVISA); assert.ok(s.a[0].pc > 0 && s.a[0].vi === 3); assert.equal(s.vv, null); assert.ok(FIN.mirador < 420);
});
test('saltando a tiempo o subido al cenador no se nota; cubrirse lo aguanta', () => {
  const s = tiembla(suelo), L = hasta(s, 900, t => ((t - AVISA + 14) % TEMBLOR.cada < 4 && t > AVISA - 20 ? BTN.JUMP : 0)); assert.equal(L.filter(e => e.t === 'tiembla').length, 3); assert.equal(L.filter(e => e.t === 'sacudon').length, 0);
  const c = tiembla(suelo); Object.assign(c.a[0], { x: 0, y: E.tablas[0][2] * 100, g: 2 }); assert.ok(!hasta(c, 900).some(e => e.t === 'sacudon' && e.p === 0));
  const d = tiembla(suelo), Q = hasta(d, 900, () => BTN.DASH).filter(e => e.t === 'sacudon'); assert.ok(Q.length && Q.every(e => e.c === 1)); assert.equal(d.a[0].pc + d.a[1].pc, 0);
});
test('las peleas de la máquina acaban y se repiten igual desde una copia', () => {
  const T = Object.keys(LUCHADOR); for (let j = 0; j < 5; j++) { const n = 2 + j % 4, ids = T.slice(j * 2, j * 2 + n), m = ids.map((_, i) => mente(j * 7 + i)), s = crea(ids, 'mirador', j + 1); let r = null, k = 0; for (; k < 60 * 290 && s.fase !== 'fin'; k++) { const b = ids.map((_, i) => piensa(s, i, m[i], 1 + j % 4)); if (k === 1500) r = copia(s); paso(s, b); if (r) { paso(r, b); if (k % 50 === 0) assert.equal(huella(r), huella(s), `pelea ${j}, tic ${k}`); } } assert.equal(s.fase, 'fin', `pelea ${j}`); }
});
test('la cabina que llega abajo carga algo y lo sube', () => {
  const s = lista(); let o = null; for (let i = 0; i < 900 && !o; i++) { s.vv = null; const e = []; paso(s, [], e); if (e.some(q => q.t === 'carga')) o = s.ob.find(q => q.g > 2); } assert.ok(o); const g = o.g, y = o.y; assert.ok(Math.abs(o.x) > E.x * 100);
  for (let i = 0; i < E.funi.para + E.funi.va; i++) { s.vv = null; paso(s, []); } assert.equal(o.g, g); assert.ok(o.y > y && Math.abs(o.x) < E.x * 100);
});

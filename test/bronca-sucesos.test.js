import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/bronca/motor.js';
import { AVISA, FIN, COCHE, coche } from '../shared/bronca/sucesos.js';
import { ESCENARIOS } from '../shared/bronca/datos.js';
import { BTN } from '../shared/config.js';

// Pelea de dos quietos y sin objetos, justo cuando empieza el suceso del escenario
const hasta = (esc, sem = 3) => { const s = crea(['rodrigo', 'charles'], esc, sem); while (s.fase !== 'lucha') paso(s, []); s.sig = 1e9; for (let i = 0; i < 900 && !s.vv; i++) { s.sb = 1e9; paso(s, []); } assert.ok(s.vv, esc); return s; };
const sigue = (s, n, f = () => 0) => { const L = []; for (let i = 0; i < n && s.vv; i++) { const e = [], t = s.vv.t; paso(s, [f(i, 0), f(i, 1)], e); L.push(...e.map(x => ({ ...x, T: t + 1 }))); } return L; };
const DA = { azotea: 'mojado', noria: 'atropello', bodega: 'empapa' };

test('cada escenario avisa al menos segundo y medio antes de hacer nada, da a quien no se mueve y termina', () => {
  for (const E in DA) { const s = hasta(E); if (E !== 'azotea') { s.a[0].x = -9000; s.a[1].x = 9000; for (const f of s.a) Object.assign(f, { y: 0, g: 1, e: 'quieto', vx: 0, vy: 0 }); } const L = sigue(s, 900), q = L.filter(e => e.t === DA[E]); assert.ok(q.length, E); assert.ok(q[0].T >= AVISA && AVISA >= 90, `${E} ${q[0].T}`); assert.equal(s.vv, null); assert.ok(FIN[E] < 420, E); }
});
test('cubrirse aguanta el cubo y el coche sin salir volando', () => {
  for (const E of ['azotea', 'noria']) { const s = hasta(E); if (E === 'noria') { s.a[0].x = -9000; s.a[1].x = 9000; for (const f of s.a) Object.assign(f, { y: 0, g: 1, e: 'quieto' }); } const L = sigue(s, 900, () => BTN.DASH), q = L.filter(e => e.t === DA[E]); assert.ok(q.length, E); assert.ok(q.every(e => e.c === 1), E); assert.equal(s.a[0].pc + s.a[1].pc, 0, E); }
});
test('el coche se esquiva saltando y encima hace de trampolín', () => {
  const s = hasta('noria'), f = s.a[0], o = s.a[1]; for (const z of s.a) z.inv = 1e6; while (s.vv.t < AVISA + 2) paso(s, []); while (Math.abs(coche(s)[0]) > COCHE.v) paso(s, []);
  Object.assign(f, { inv: 0, x: coche(s)[0], y: coche(s)[1] + COCHE.h + 300, g: 0, e: 'salto', vy: -400, vx: 0 }); const L = sigue(s, 3); assert.ok(L.some(e => e.t === 'bote' && e.p === 0)); assert.ok(f.vy > 1000); assert.equal(f.pc, 0);
});
test('en la bodega el vino empuja por el suelo y no llega a las tablas', () => {
  const s = hasta('bodega'); const [a, b, y] = ESCENARIOS.bodega.tablas[0]; Object.assign(s.a[0], { x: 0, y: 0, g: 1, e: 'quieto', vx: 0 }); Object.assign(s.a[1], { x: (a + b) * 50, y: y * 100 + 200, g: 0, e: 'salto', vy: -100, vx: 0 }); const d = s.vv.d, x1 = s.a[1].x, L = sigue(s, 900);
  assert.ok(L.some(e => e.t === 'empapa' && e.p === 0)); assert.ok(!L.some(e => e.t === 'empapa' && e.p === 1)); assert.ok(s.a[0].x * d > 5000 || s.a[0].e === 'baja' || s.a[0].vi < 3); assert.ok(Math.abs(s.a[1].x - x1) < 200);
});
test('rebobinar en mitad de un suceso da lo mismo, y en la fiesta no hay', () => {
  for (const E in DA) { const s = hasta(E, 7); sigue(s, 60); const c = copia(s), h = huella(s); assert.notEqual(c.vv, s.vv); sigue(c, 120); assert.equal(huella(s), h); sigue(s, 120); assert.equal(huella(s), huella(c)); }
  const f = crea(['rodrigo', 'charles'], 'azotea', 3, null, 1); for (let i = 0; i < 1200; i++) paso(f, []); assert.equal(f.vv, null);
});

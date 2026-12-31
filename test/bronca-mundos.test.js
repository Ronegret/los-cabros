// Las arenas de shared/bronca/mundos.js: que cada una haga lo suyo, que las máquinas acaben la pelea y que copiar el estado no cambie nada
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/bronca/motor.js';
import { ESCENARIOS, EN_OBRAS, tablasEn } from '../shared/bronca/datos.js';
import { MUNDOS } from '../shared/bronca/mundos.js';
import { AVISA } from '../shared/bronca/sucesos.js';
import { TUNEL, ZARPA, VIENTO } from '../shared/bronca/sucesos-mundos.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { BTN } from '../shared/config.js';

const nada = [0, 0], corre = (s, n, b = nada) => { const E = []; for (let i = 0; i < n; i++) paso(s, b, E); return E; };
const lista = (esc, x = [-200, 200]) => { const s = crea(['rodrigo', 'charles'], esc, 7); while (s.fase !== 'lucha') paso(s, nada, []); s.a.forEach((f, i) => Object.assign(f, { x: x[i] * 100, y: 0, g: 1, vx: 0, vy: 0, e: 'quieto', t: 0, inv: 0 })); s.sig = 1e6; s.vv = null; return s; };
const suceso = (s, d = 1) => { s.sig = 1; corre(s, 1); s.vv ||= null; while (!s.vv) corre(s, 1); s.vv.d = d; while (s.vv.t < AVISA - 1) corre(s, 1); s.a.forEach(f => { f.inv = 0; }); };

test('no salen en las listas mientras no estén pintadas', () => { for (const id in MUNDOS) { assert.ok(EN_OBRAS.includes(id)); assert.ok(!Object.keys(ESCENARIOS).includes(id)); assert.equal(ESCENARIOS[id].id, id); } });
test('tren: el túnel da a quien está en alto y perdona a quien sigue en el suelo', () => {
  const s = lista('tren', [-290, 250]); Object.assign(s.a[0], { y: 11600, g: 2 }); suceso(s); assert.equal(s.a[0].g, 2); const E = corre(s, TUNEL.dura); const c = E.filter(e => e.t === 'coscorron'); assert.deepEqual(c.map(e => e.p), [0]); assert.ok(E.some(e => e.t === 'tunel'));
});
const salto = (esc, sin) => { const s = lista(esc); if (sin) { suceso(s); corre(s, 60); Object.assign(s.a[0], { y: 0, g: 1, vy: 0, vx: 0, e: 'quieto', t: 0, sa: 0 }); } let m = 0; for (let i = 0; i < 70; i++) { paso(s, [i < 12 ? BTN.JUMP : 0, 0], []); m = Math.max(m, s.a[0].y); } return m; };
test('luna: se salta mucho más, y sin gravedad aún más', () => { const t = salto('azotea'), l = salto('luna'), z = salto('luna', true); assert.ok(l > t * 1.4, `${t} ${l}`); assert.ok(z > l * 1.15, `${l} ${z}`); });
test('cubos: el que se pisa se rompe, vuelve, y el suceso los cambia de sitio', () => {
  const s = lista('cubos', [-340, 300]), R = MUNDOS.cubos.rompe; Object.assign(s.a[0], { y: 10000, g: 2 }); const E = corre(s, R.aguanta + 2); assert.ok(E.some(e => e.t === 'cuboroto' && e.n === 0)); assert.notEqual(s.a[0].g, 2); assert.ok(tablasEn('cubos', s.gn)[0][2] < 0);
  s.a[0].x = 0; assert.ok(corre(s, R.vuelve + 5).some(e => e.t === 'cubovuelve')); assert.equal(s.gn, 0); suceso(s); assert.ok(corre(s, 3).some(e => e.t === 'recoloca')); assert.equal(s.gn, 64); assert.notDeepEqual(tablasEn('cubos', 64), tablasEn('cubos', 0));
});
test('galeón: el zarpazo barre media cubierta y luego la otra', () => { const s = lista('galeon', [-200, 200]); suceso(s, 1); const E = corre(s, 6).filter(e => e.t === 'zarpazo'); assert.deepEqual(E.map(e => e.p), [1]); s.a[0].inv = 0; s.a[0].x = -20000; const F = corre(s, ZARPA.cada).filter(e => e.t === 'zarpazo'); assert.ok(F.some(e => e.p === 0)); });
test('galeón: la cubierta se mece pero no tira a nadie por el borde', () => { const s = lista('galeon', [-460, 460]); corre(s, 1200); for (const f of s.a) { assert.equal(f.g, 1); assert.ok(Math.abs(f.x) < 48000); } });
test('glaciar: el hielo resbala y la ventisca empuja menos a quien se cubre', () => {
  const frena = esc => { const s = lista(esc, [0, 200]); s.a[0].vx = 800; corre(s, 25); return s.a[0].x; }; assert.ok(frena('glaciar') > frena('azotea') * 1.8); const s = lista('glaciar', [-100, 100]); suceso(s, 1); const x0 = s.a[0].x; corre(s, VIENTO.dura); assert.ok(s.a[0].x - x0 > 12000 || s.a[0].e === 'baja' || s.a[0].vi < 3);
});
for (const esc of Object.keys(MUNDOS)) test(`${esc}: cinco máquinas acaban la pelea, con enteros y con la copia igual`, () => {
  const ids = ['rodrigo', 'charles', 'tono', 'isa', 'migue'], s = crea(ids, esc, 11), m = ids.map((_, i) => mente(i + 5)); let r = null, k = 0; for (; k < 60 * 280 && s.fase !== 'fin'; k++) { const b = ids.map((_, i) => piensa(s, i, m[i], 3)); if (k === 700) r = copia(s); paso(s, b, []); if (r) paso(r, b); if (r && k % 120 === 0) assert.equal(huella(r), huella(s)); for (const f of s.a) assert.ok(Number.isInteger(f.x) && Number.isInteger(f.y) && Number.isInteger(f.vx) && Number.isInteger(f.vy)); } assert.equal(s.fase, 'fin');
});

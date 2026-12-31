import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso } from '../shared/bronca/motor.js';
import { BroncaSim } from '../shared/bronca/red.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { LUCHADOR } from '../shared/bronca/datos.js';
import { BTN } from '../shared/config.js';

const lista = (c, ay = 1) => { const s = crea([c, 'charles'], 'azotea', 3); while (s.fase !== 'lucha') paso(s, []); s.sig = 1e9; s.a[0].ay = ay; s.a[1].x = -30000; s.a[1].inv = 1e6; Object.assign(s.a[0], { x: 40000, y: 0, g: 1, e: 'quieto', vx: 0, vy: 0, f: 1 }); return s; };
test('en fácil, correr hacia el borde no tira a la calle; en las demás, sí; y con abajo se puede bajar', () => {
  const con = (ay, b) => { const s = lista('rodrigo', ay); for (let i = 0; i < 120; i++) paso(s, [b, 0]); return s.a[0]; };
  const a = con(1, BTN.R); assert.equal(a.g, 1); assert.equal(a.cai, 0); assert.ok(con(0, BTN.R).y < 0 || con(0, BTN.R).cai);
});
test('en fácil, los doce vuelven solos al tejado aunque no se toque nada', () => {
  for (const c in LUCHADOR) { const s = lista(c), f = s.a[0]; Object.assign(f, { x: 56000, y: 3000, vx: 200, vy: 0, g: 0, e: 'salto', sa: 1 }); let ok = 0; for (let i = 0; i < 260 && !ok; i++) { paso(s, [0, 0]); ok = f.g || f.e === 'cuelga' || f.e === 'trepa'; } assert.ok(ok && !f.cai, c); }
});
test('la ayuda es solo para personas y con máquina de rival: en fácil desde el principio y en normal al perder una vida', () => {
  const con = (nivel, bot, fiesta) => { const S = new BroncaSim('azotea', { semilla: 4, fiesta }); S.nivel = nivel; S.addPlayer(1, 0, 'rodrigo'); S.addPlayer(2, 1, 'charles', bot); S.step(); return S.s.a.map(f => f.ay).join(''); };
  assert.equal(con(1, true), '10'); assert.equal(con(2, true), '20'); assert.equal(con(3, true), '00'); assert.equal(con(1, false), '00'); assert.equal(con(1, true, 1), '00');
});
test('en fácil la máquina pega mucho menos que en difícil', () => {
  const golpes = nv => { let n = 0; for (let j = 0; j < 6; j++) { const ids = ['rodrigo', 'luis', 'isa'], s = crea(ids, 'azotea', j + 1), m = ids.map((_, i) => mente(j * 9 + i + 1)); for (let t = 0; t < 2400 && s.fase !== 'fin'; t++) { const ev = []; paso(s, ids.map((_, i) => piensa(s, i, m[i], nv)), ev); n += ev.filter(e => e.t === 'da').length; } } return n; };
  const a = golpes(1), b = golpes(3); assert.ok(a > 20 && a < b * 0.6, `${a} ${b}`);
});
test('fiesta: al acabar una prueba nadie se queda en el vacío', () => {
  const S = new BroncaSim('azotea', { semilla: 4, fiesta: [1, 1, 1] }); for (let i = 0; i < 4; i++) S.addPlayer(i + 1, i, ['rodrigo', 'charles', 'isa', 'luis'][i]); S.step(); const s = S.s; let n = 0; while (s.fase !== 'corte' && n++ < 6000) { if (s.fase === 'lucha') Object.assign(s.a[1], { x: 70000, y: -9000, g: 0, e: 'salto', vy: -300, vx: 0 }); paso(s, []); }
  assert.equal(s.fase, 'corte'); for (const f of s.a) assert.ok(f.y >= 0 || f.e === 'ko', `${f.i} ${f.e} ${f.y}`);
});

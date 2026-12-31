// Las tres vidas de la aventura
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, empaca, desempaca, VIDAS } from '../shared/aventura/motor.js';
import { etapa } from '../shared/aventura/etapas.js';

const E = etapa('calle'), lista = n => { const s = crea('calle', 3, 'normal'); ['rodrigo', 'charles', 'isa'].slice(0, n).forEach((c, i) => entra(s, i + 1, c)); while (s.fase !== 'juega') paso(s, [], []); s.zh = 7; s.ev = s.ev2 = 2 ** 30 - 1; s.en = []; s.cs = []; return s; };
const anda = (s, n) => { const L = []; for (let i = 0; i < n; i++) { for (const p of s.a) if (p.hp > 0) p.inv = 9; s.en = []; paso(s, [], L); } return L; }, cae = p => Object.assign(p, { hp: 0, e: 'tirado', t: 0 }), son = (L, t) => L.filter(e => e.t === t).length;

test('la cuenta gasta una vida, el compañero no, y sin vidas se vuelve en el siguiente punto', () => {
  const s = lista(3), [a, b, c] = s.a; assert.equal(a.vi, VIDAS); a.x = c.x = 100000; b.x = 130000;
  cae(b); let L = anda(s, 520); assert.equal(son(L, 'vuelve'), 1); assert.equal(b.vi, 2);
  a.x = 100000; b.x = 100500; cae(b); L = anda(s, 200); assert.equal(son(L, 'arriba'), 1); assert.equal(b.vi, 2);
  for (const q of [1, 0]) { b.x = 130000; a.x = c.x = 100000; cae(b); L = anda(s, 520); assert.equal(b.vi, q); } assert.equal(son(L, 'sinvidas'), 1); b.x = a.x;
  L = anda(s, 900); assert.equal(b.e, 'ko'); assert.equal(son(L, 'arriba') + son(L, 'vuelve'), 0); assert.equal(desempaca(empaca(s)).a[1].vi, 0);
  a.vi = 1; a.x = E.puntos[s.cp + 1] * 100 + 500; L = anda(s, 2); assert.equal(son(L, 'vuelve'), 1); assert.ok(b.hp > 0); assert.deepEqual([a.vi, b.vi, c.vi], [2, 1, 3]);
});
test('si caen todos se repite desde el punto con las tres vidas', () => {
  const s = lista(2); s.cp = 1; s.a[0].vi = 0; Object.assign(s.a[0], { hp: 0, e: 'ko' }); s.a[1].vi = 2; cae(s.a[1]); const L = anda(s, 200); assert.equal(son(L, 'otravez'), 1); assert.ok(s.a.every(p => p.vi === VIDAS && p.hp > 0 && Math.abs(p.x - E.puntos[1] * 100) < 12000));
});
test('a solas se sigue desde donde se cayó hasta gastar las tres; después, al último punto', () => {
  const s = lista(1), f = s.a[0]; s.cp = 0; f.x = 420000; let L = [];
  for (const q of [2, 1]) { cae(f); L = anda(s, 200); assert.equal(f.vi, q); assert.equal(son(L, 'otravez'), 0); assert.ok(f.hp > 0 && Math.abs(f.x - 420000) < 3000); }
  cae(f); L = anda(s, 200); assert.equal(son(L, 'otravez'), 1); assert.equal(f.vi, VIDAS); assert.ok(Math.abs(f.x - E.puntos[0] * 100) < 12000);
});

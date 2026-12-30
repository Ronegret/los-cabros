import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/lucha/motor.js';
import { mente, piensa } from '../shared/lucha/cpu.js';
import { CABROS } from '../shared/lucha/golpes.js';
import { MODES, esLucha } from '../shared/modes.js';
import { BTN } from '../shared/config.js';

const DUO = ['charles', 'rodrigo'], lista = (dx = 60) => { const s = crea('rodrigo', 'charles', 3, DUO); for (let i = 0; i < 152; i++) paso(s, 0, 0); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; s.log = []; return s; };
const run = (s, n, f = () => 0, g = () => 0) => { for (let i = 0; i < n; i++) paso(s, f(i), g(i), s.log); }, hay = (s, t) => s.log.filter(e => e.t === t);

test('un toque llama al compañero: pega, se va y quien pelea no cambia', () => {
  const s = lista(); run(s, 6, i => (i < 4 ? BTN.COMPA : 0)); assert.equal(s.ay[0]?.c, 'charles'); run(s, 150);
  assert.ok(hay(s, 'da').some(e => e.ay && e.p === 0)); assert.ok(s.a[1].hp < CABROS.charles.vida); assert.equal(s.ay[0], null); assert.equal(s.a[0].c, 'rodrigo'); assert.ok(s.eq[0].ac > 0);
});
test('mantener el botón da el relevo, el rojo se recupera en el banquillo y hay que esperar para repetir', () => {
  const s = lista(); s.a[0].hp = 500; s.a[0].rojo = 600; run(s, 40, i => (i < 24 ? BTN.COMPA : 0));
  assert.equal(s.a[0].c, 'charles'); assert.equal(s.eq[0].c, 'rodrigo'); assert.equal(hay(s, 'llama').length, 0); const h = s.eq[0].hp; run(s, 60); assert.ok(s.eq[0].hp > h && s.eq[0].hp <= 600);
  run(s, 30, i => (i < 24 ? BTN.COMPA : 0)); assert.equal(s.a[0].c, 'charles');
});
test('si cae uno entra el otro, y solo se gana al tumbar a los dos', () => {
  const s = lista(); let n = 0; while (s.fase !== 'fin' && n++ < 4000) { if (s.fase === 'lucha' && s.a[1].hp > 1) s.a[1].hp = 1; if (s.fase === 'lucha') s.a[0].hp = 900; paso(s, n % 8 < 4 ? BTN.ATK | (Math.abs(s.a[1].x - s.a[0].x) > 5000 ? (s.a[1].x > s.a[0].x ? BTN.R : BTN.L) : 0) : 0, 0, s.log); }
  assert.equal(hay(s, 'caido').filter(e => e.p === 1).length, 1); assert.equal(hay(s, 'relevo').filter(e => e.u).length, 1); assert.equal(s.fase, 'fin'); assert.equal(s.gana, 0); assert.equal(s.eq[1].hp, 0);
});
test('máquina contra máquina: rebobinar da el mismo combate y siempre termina', () => {
  for (let k = 1; k <= 6; k++) {
    const s = crea('rodrigo', 'charles', k, DUO), m = [mente(k), mente(k + 9)], L = []; let foto; while (s.fase !== 'fin' && L.length < 36000) { const b = [piensa(s, 0, m[0], 1 + k % 4), piensa(s, 1, m[1], 2)]; L.push(b); if (L.length === 900) foto = copia(s); paso(s, b[0], b[1]); if (s.a.some(f => !Number.isInteger(f.x + f.y + f.hp))) assert.fail('no entero'); }
    assert.equal(s.fase, 'fin'); if (foto) { for (const b of L.slice(899)) paso(foto, b[0], b[1]); assert.equal(huella(foto), huella(s)); }
  }
});
test('el modo parejas está en la sala con cuatro niveles', () => { assert.ok(esLucha('parejas') && MODES.parejas.versus); assert.equal(MODES.parejas.niveles, 4); assert.equal(esLucha('arena'), false); });

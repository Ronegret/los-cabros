// El final con cinco: los eliminados suben a mirar, jalean con los botones y todo acaba antes
import test from 'node:test'; import assert from 'node:assert/strict';
import { crea, paso, vivo, remateDe, REMATE } from '../shared/bronca/motor.js'; import { BTN } from '../shared/config.js';
const fin = n => { const s = crea(['rodrigo', 'charles', 'migue', 'isa', 'sammy'].slice(0, n)); while (s.fase !== 'lucha') paso(s, []); s.a.forEach((f, i) => { if (!i) return; f.vi = i === 1 ? 1 : 0; if (i > 1) f.e = 'fuera'; }); Object.assign(s.a[1], { x: -60000, y: -60000, g: 0, e: 'vuela' }); return s; };
const corre = (s, b) => { const ev = []; for (let i = 0; i < 2000 && s.fase !== 'fin'; i++) paso(s, b(s), ev); assert.equal(s.fase, 'fin'); return ev; };
test('los eliminados vuelven al tejado a mirar, sin recuperar vidas', () => { const s = fin(5); while (s.fase !== 'remate') paso(s, []); for (const f of s.a) assert.ok(vivo(f)); assert.deepEqual(s.a.map(f => f.vi), [3, 0, 0, 0, 0]); });
test('quien ha perdido jalea; quien gana, no', () => { const ev = corre(fin(5), s => [s.fase === 'ko' && s.n % 20 < 3 ? BTN.ATK : 0, 0, s.n % 50 < 3 ? BTN.ATK : 0, s.n % 50 < 3 ? BTN.JUMP : 0, s.n % 50 < 3 ? BTN.SPEC : 0]).filter(e => e.t === 'jalea'); assert.deepEqual([...new Set(ev.map(e => `${e.p}${e.k}`))].sort(), ['21', '32', '43']); });
test('con cinco hay menos espera que con dos', () => { assert.equal(remateDe(fin(2)), REMATE); assert.ok(remateDe(fin(5)) < REMATE); const a = fin(2), b = fin(5); corre(a, () => []); corre(b, () => []); assert.ok(b.n < a.n - 120, `${b.n} ${a.n}`); });

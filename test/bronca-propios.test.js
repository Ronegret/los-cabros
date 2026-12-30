// Toño y los nueve en la arena con lo suyo, de 2 a 5. Se prueban aunque todavía no se puedan elegir
process.env.PROV = '1';
import test from 'node:test';
import assert from 'node:assert/strict';
const { crea, paso, huella, copia } = await import('../shared/bronca/motor.js');
const { LUCHADOR } = await import('../shared/bronca/datos.js');
const { mente, piensa } = await import('../shared/bronca/cpu.js');
const { BTN } = await import('../shared/config.js');
const lista = (ids, esc = 'azotea') => { const s = crea(ids, esc, 5); while (s.fase !== 'lucha') paso(s, []); s.sig = 1e9; return s; };
const pon = (s, i, x, f = 1) => Object.assign(s.a[i], { x: x * 100, f });
const corre = (s, n, B, log = []) => { for (let i = 0; i < n; i++) paso(s, B(i), log); return log; };

test('cada uno pelea con lo suyo y sus números son enteros', () => {
  for (const c of Object.keys(LUCHADOR)) assert.equal(LUCHADOR[c].cuerpo, c);
  const ids = Object.keys(LUCHADOR); for (let j = 0; j < 24; j++) {
    const L = Array.from({ length: 2 + j % 4 }, (_, i) => ids[(j + i * 5) % 12]), esc = ['azotea', 'noria', 'bodega'][j % 3], s = crea(L, esc, j + 1), r = crea(L, esc, j + 1), m = L.map((_, i) => mente(j * 7 + i)); let k = 0, q = null;
    while (s.fase !== 'fin' && k++ < 18000) { const B = L.map((_, i) => piensa(s, i, m[i], 2)); paso(s, B); paso(r, B); if (k === 1500) q = copia(s); for (const o of [...s.a, ...s.pr]) for (const v of Object.values(o)) if (typeof v === 'number' && !Number.isInteger(v)) assert.fail(JSON.stringify(o)); }
    assert.equal(s.fase, 'fin', L.join()); assert.equal(huella(s), huella(r)); assert.ok(q);
  }
});
test('la vuelta de Sammy atrae a todos los que tiene cerca', () => {
  const s = lista(['sammy', 'rodrigo', 'charles', 'luis']); pon(s, 0, 0); pon(s, 1, 130); pon(s, 2, -130); pon(s, 3, 400); corre(s, 14, i => [i < 3 ? BTN.R | BTN.SPEC : 0]);
  assert.ok(s.a[1].x < 11000 && s.a[2].x > -11000); assert.equal(s.a[3].x, 40000);
});
test('el parche de Carreño: la descarga solo salta a quien lo lleva', () => {
  const s = lista(['carreno', 'rodrigo', 'charles']); pon(s, 0, 0); pon(s, 1, 200); pon(s, 2, 120); Object.assign(s.a[1], { par: 200, pd: 0 }); const log = corre(s, 14, i => [i < 3 ? BTN.R | BTN.SPEC : 0]).filter(e => e.t === 'da'); assert.deepEqual(log.map(e => e.q), [1]);
});
test('los botones al revés, el contraataque de Luis y el humo de Toño', () => {
  const s = lista(['luis', 'rodrigo', 'charles']); pon(s, 0, 0); pon(s, 1, 50, -1); pon(s, 2, 400); s.a[2].rv = 30; corre(s, 8, () => [0, 0, BTN.R]); assert.ok(s.a[2].x < 40000);
  const log = corre(s, 30, i => [i < 3 ? BTN.R | BTN.SPEC : 0, i > 2 && i < 6 ? BTN.ATK : 0]); assert.ok(log.some(e => e.t === 'esquiva' && e.p === 0)); assert.ok(log.some(e => e.t === 'da' && e.p === 0 && e.q === 1));
  const t = lista(['tono', 'rodrigo', 'rodrigo']); pon(t, 0, -100); pon(t, 1, 300); pon(t, 2, 400); corre(t, 20, i => [i < 3 ? BTN.R | BTN.SPEC : 0]); const p = t.pr.find(q => q.k === 'humo'); assert.ok(p); t.a[1].x = p.x - 5000; t.a[2].x = p.x + 20000; const x1 = t.a[1].x, x2 = t.a[2].x; corre(t, 14, () => [0, BTN.R, BTN.R]); assert.ok(t.a[1].x - x1 < (t.a[2].x - x2) * 0.8);
});
test('la pelota de Jano la devuelve cualquiera y entonces es suya', () => {
  const s = lista(['jano', 'rodrigo', 'charles']); pon(s, 0, -200); pon(s, 1, 100, -1); pon(s, 2, -420); corre(s, 12, i => [i < 3 ? BTN.SPEC : 0]); const p = s.pr[0]; assert.equal(p.k, 'pelota'); Object.assign(p, { x: 7000, y: 6500, vx: 300, vy: 0 }); s.a[1].x = 12000; p.x = 2000; p.vy = 220;
  const log = corre(s, 40, i => [0, i % 14 < 3 ? BTN.ATK : 0]); const d = log.find(e => e.t === 'devuelve'); assert.ok(d); assert.equal(d.p, 1); assert.ok(log.every(e => e.t !== 'da' || e.p !== 1 || e.q !== 1));
});
test('nadie se queda parado con botones al azar', () => {
  let z = 9; const az = n => (z = (Math.imul(z, 1103515245) + 12345) & 0x7fffffff, (z >> 8) % n), ids = Object.keys(LUCHADOR);
  for (let j = 0; j < 12; j++) { const L = Array.from({ length: 4 }, (_, i) => ids[(j + i * 3) % 12]), s = crea(L, ['noria', 'bodega', 'azotea'][j % 3], j + 2), q = L.map(() => ({ k: '', n: 0 })), b = [0, 0, 0, 0]; for (let i = 0; i < 4000 && s.fase !== 'fin'; i++) { paso(s, b.map((v, k) => (b[k] = i % 5 === 0 ? az(1024) : v))); s.a.forEach((f, k) => { const e = `${f.e}${f.m}${f.x}${f.y}`; q[k].n = e === q[k].k ? q[k].n + 1 : 0; q[k].k = e; if (s.fase === 'lucha' && f.e !== 'fuera') if (q[k].n >= 330) assert.fail(`${f.c} ${e}`); }); } }
});

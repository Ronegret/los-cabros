// Lo que hacía que la partida se quedara pegada, y los objetos que se cogen y se tiran
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, ENEMIGOS, CABROS, empaca, desempaca } from '../shared/aventura/motor.js';
import { EtapaSim, SesionEtapa } from '../shared/aventura/red.js';
import { BTN } from '../shared/config.js';

const nueva = x => { const s = crea('barrio', 5); entra(s, 1, 'rodrigo'); s.fase = 'juega'; s.ev = s.ev2 = 0x3fffffff; s.zh = 15; s.it = 0x3fffffff; Object.assign(s.a[0], { x: x * 100, inv: 0 }); s.log = []; return s; };
const run = (s, n, b = 0) => { for (let i = 0; i < n; i++) paso(s, [typeof b === 'function' ? b(i) : b], s.log); };
const enemigo = (s, k, x, o = {}) => { const e = { id: s.id++, k, x: x * 100, y: 0, vx: 0, vy: 0, f: -1, e: 'anda', t: 0, gr: 1, hp: ENEMIGOS[k].vida, mx: ENEMIGOS[k].vida, hs: 0, st: 0, cx: 0, o: 0, n: 0, gu: ENEMIGOS[k].dura || 0, u: 0, ul: 0, inv: 0, z: 0, q: 0, ho: 0, vh: 0, ...o }; s.en.push(e); return e; };
const objeto = (s, k, x) => { s.cs.push({ id: s.id++, k, x: x * 100, y: 3000, vx: 0, vy: 0, e: 0, t: 0, p: 0, u: 0, w: 0, ho: 0, vh: 0 }); run(s, 40); return s.cs[0]; };

test('en el filo de un tejado nadie se queda cayendo y posándose sin parar', () => {
  const s = nueva(4573); Object.assign(s.a[0], { y: 22600 }); run(s, 20); assert.equal(s.a[0].e, 'quieto'); const x = s.a[0].x; run(s, 20, BTN.L); assert.ok(s.a[0].x < x - 3000);
});
test('un enemigo sin vida nunca se queda en pie', () => { const s = nueva(700); enemigo(s, 'paloma', 800, { e: 'cae', hp: -10, y: 15000, gr: 0 }); run(s, 120); assert.equal(s.en.length, 0); });
test('fallar un golpe no deja clavado: moverse corta la recogida', () => {
  const tarda = b => { const s = nueva(700); let n = 0; run(s, 3, BTN.ATK); while (s.a[0].e === 'golpe' && n++ < 90) run(s, 1, b); return n; }; assert.ok(tarda(BTN.L) < tarda(0));
});
test('Puño coge un barril, Puño lo tira y rueda llevándose a varios', () => {
  const s = nueva(700); objeto(s, 'barril', 705); run(s, 3, BTN.ATK); run(s, 20); assert.equal(s.a[0].ob, s.cs[0].id); const v = desempaca(JSON.parse(JSON.stringify(empaca(s)))); assert.deepEqual(v.cs, s.cs); assert.equal(v.a[0].ob, s.a[0].ob);
  enemigo(s, 'croqueta', 860); enemigo(s, 'croqueta', 930); run(s, 3, BTN.ATK); run(s, 50); assert.equal(new Set(s.log.filter(e => e.t === 'da').map(e => e.q)).size, 2); assert.equal(s.a[0].ob, 0);
});
test('al recibir un golpe se suelta lo que se lleva y se puede volver a coger', () => { const s = nueva(700); objeto(s, 'taburete', 705); run(s, 3, BTN.ATK); run(s, 20); s.a[0].e = 'dano'; s.a[0].st = 5; s.a[0].t = 0; run(s, 60); assert.equal(s.a[0].ob, 0); assert.equal(s.cs[0].e, 1); });
test('con un enemigo encima, Puño pega en vez de coger', () => { const s = nueva(700); objeto(s, 'taburete', 705); enemigo(s, 'croqueta', 740); run(s, 3, BTN.ATK); assert.equal(s.a[0].m, 'g1'); });
test('la cáscara de plátano tumba a quien la pisa', () => { const s = nueva(700); objeto(s, 'platano', 705); run(s, 3, BTN.ATK); run(s, 20); run(s, 3, BTN.ATK); run(s, 60); assert.equal(s.cs[0].e, 4); enemigo(s, 'croqueta', s.cs[0].x / 100 + 60); run(s, 90); assert.ok(s.log.some(e => e.t === 'resbala')); });
test('tras un corte de internet la partida vuelve a moverse', () => {
  const S = new EtapaSim('barrio', { semilla: 5 }); S.addPlayer(1, 0, 'rodrigo'); S.s.fase = 'juega'; let corte = false; const c = new SesionEtapa({ manda: d => { if (!corte) S.input(1, d); }, suceso() {} });
  const tic = b => { S.step(); const m = S.paquete(); if (m && !corte) c.llega(JSON.parse(JSON.stringify(m)), 1); return c.tic(b); };
  for (let i = 0; i < 60; i++) tic(0); corte = true; for (let i = 0; i < 120; i++) tic(BTN.R); corte = false; for (let i = 0; i < 40; i++) tic(0); const x = S.s.a[0].x; let v = 0; for (let i = 0; i < 60; i++) v += tic(BTN.R); assert.ok(v > 45, `avanza ${v}`); assert.ok(S.s.a[0].x > x + 5000);
});
test('ningún golpe para el juego más de una décima', () => { const s = nueva(700), e = enemigo(s, 'croqueta', 750, { hp: 9999, mx: 9999 }); let mx = 0; run(s, 400, i => { mx = Math.max(mx, s.a[0].hs); e.x = s.a[0].x + 4500 * s.a[0].f; return i % 6 < 3 ? BTN.ATK : 0; }); assert.ok(mx > 0 && mx <= 7); assert.ok(CABROS.rodrigo); });

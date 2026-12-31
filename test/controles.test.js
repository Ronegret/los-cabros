import test from 'node:test';
import assert from 'node:assert/strict';
import { BTN } from '../shared/config.js';
import { direcciones, leePad, pad } from '../client/src/mandos.js';
import { Fluidez } from '../client/src/fluidez.js';

const mando = (ejes, ...pulsados) => ({ axes: ejes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pulsados.includes(i), value: pulsados.includes(i) ? 1 : 0 })) });
test('la palanca algo torcida solo anda; hacia abajo de verdad, cubre', () => {
  assert.equal(direcciones(3, 2, 11), 0);
  assert.equal(direcciones(40, 22, 11), BTN.R);
  assert.equal(direcciones(-40, 5, 11), BTN.L);
  assert.equal(direcciones(4, 40, 11), BTN.D);
  assert.equal(direcciones(2, -40, 11), BTN.U);
  assert.equal(direcciones(30, -30, 11), BTN.R | BTN.U);
});
test('el mando estándar se traduce a los botones del juego', () => {
  assert.equal(leePad(mando([0.1, 0.1])).btn, 0);
  assert.equal(leePad(mando([1, 0], 0, 2)).btn, BTN.R | BTN.JUMP | BTN.ATK);
  assert.equal(leePad(mando([0, 0], 14, 3)).btn, BTN.L | BTN.SPEC);
  const g = leePad(mando([0, 0], 7, 9)); assert.ok(g.super && g.pausa && !g.trago); assert.equal(g.btn, 0);
});
test('la nitidez baja solo si va lento de forma sostenida', () => {
  const f = new Fluidez(3), va = (ms, s) => { for (let t = 0; t < s * 1000; t += ms) f.mide(ms); }; assert.equal(f.densidad, 2);
  va(16.7, 5); assert.equal(f.densidad, 2); f.mide(900); va(16.7, 2); assert.equal(f.densidad, 2);
  va(33, 4); assert.equal(f.densidad, 1.6); va(16.7, 30); assert.equal(f.densidad, 1.6, 'si con eso basta, se queda');
  let n = 0; const l = new Fluidez(2); l.alAligerar = () => !!++n; for (let t = 0; t < 6500; t += 33) l.mide(33); assert.equal(n, 1); assert.equal(l.densidad, 2, 'primero aligera el fondo');
  const c = new Fluidez(1); for (let i = 0; i < 2000; i++) c.mide(40); assert.equal(c.densidad, 1, 'nunca por debajo de la pantalla');
});
test('si bajar la nitidez no acelera nada, vuelve a la completa', () => {
  const f = new Fluidez(1.25); for (let i = 0; i < 600; i++) f.mide(33); assert.equal(f.densidad, 1.25); assert.ok(f.fija);
  f.pantalla(2); assert.equal(f.densidad, 2); assert.ok(!f.fija);
});
test('RB llama al compañero en el duelo y conserva su nombre', () => { assert.ok(leePad(mando([0, 0], 5)).arma); assert.equal(pad.tecla('colega'), 'RB'); });
test('con profundidad la palanca reparte ocho direcciones y LB no anda', () => {
  assert.equal(direcciones(40, 22, 11, true), BTN.R | BTN.D); assert.equal(direcciones(40, 5, 11, true), BTN.R); assert.equal(direcciones(5, -40, 11, true), BTN.U);
  assert.equal(leePad(mando([0, 0], 4)).btn, BTN.D); assert.equal(leePad(mando([0, 0], 4), true).btn, 0);
});

// El guía del entrenamiento manda en la simulación y el navegador la sigue sin desajustes
import test from 'node:test';
import assert from 'node:assert/strict';
import { LuchaSim, Sesion } from '../shared/lucha/red.js';
import { huella } from '../shared/lucha/motor.js';
import { BTN } from '../shared/config.js';
test('con guía, la máquina hace lo que pide la lección y el estado tocado llega al navegador', () => {
  const sim = new LuchaSim(null, { semilla: 3 }); sim.addPlayer(1, 0, 'rodrigo'); sim.addPlayer(2, 1, 'charles', true); let toques = 0;
  sim.guia = { boton: () => BTN.D, tras: s => { if (s.n % 50) return false; toques++; s.a[0].ki = 10000; s.reloj = 4800; return true; } };
  const S = new Sesion({ manda: m => sim.input(1, m), suceso() {} });
  for (let n = 0; n < 400; n++) { sim.step(); S.llega(sim.paquete(), 1); S.tic(n % 40 < 3 ? BTN.ATK : 0); }
  assert.equal(sim.s.a[1].e, 'cubre'); assert.ok(toques > 5); assert.equal(huella(S.conf), huella(sim.s)); assert.ok(!S.fallos);
});
test('un estado entero no se traga los sucesos de los tics que lo acompañan', () => {
  const sim = new LuchaSim(null, { semilla: 3 }), vistos = []; sim.addPlayer(1, 0, 'rodrigo'); sim.addPlayer(2, 1, 'charles', true); sim.guia = { boton: () => 0, tras: () => true };
  const S = new Sesion({ manda: m => sim.input(1, m), suceso: (e, firme) => firme && vistos.push(e.t) });
  for (let n = 0; n < 130; n++) { sim.step(); S.llega(sim.paquete(), 1); S.tic(0); }
  assert.ok(vistos.includes('ya')); assert.equal(vistos.filter(t => t === 'ya').length, 1);
});

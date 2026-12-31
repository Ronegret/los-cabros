import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTOS, CABROTITI } from '../shared/super.js';

// El guion de cada súper (client/src/espectaculo.js) y su tabla de golpes van a juego: un instante que no existe deja la pantalla vacía
test('ningún súper usa un golpe que no está en su tabla, y todos llegan al último', () => {
  const guion = readFileSync(new URL('../client/src/espectaculo.js', import.meta.url), 'utf8').split('\nexport class')[0].split(/X\.empieza\('(\w+)'\)/);
  const vistos = [];
  for (let i = 1; i < guion.length; i += 2) {
    const id = guion[i], usa = [...guion[i + 1].matchAll(/M\[(\d+)\]/g)].map(m => +m[1]); vistos.push(id);
    assert.equal(Math.max(...usa), ACTOS[id].length - 1, id);
  }
  assert.deepEqual(vistos.sort(), Object.keys(ACTOS).sort());
});
test('los golpes de cada súper van en orden y cada cabro tiene su tiempo de CABROTITI', () => {
  for (const [id, T] of Object.entries(ACTOS)) { T.forEach((t, i) => assert.ok(i === 0 || t > T[i - 1], id)); assert.ok(CABROTITI[id] > 3000, id); }
});

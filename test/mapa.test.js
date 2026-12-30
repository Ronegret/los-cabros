// Lo que enseña el mapa: estrellas, etapas abiertas y quién está en la pandilla
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ETAPAS } from '../shared/aventura/etapas.js';
import { CHARACTERS } from '../shared/config.js';
import { abiertas, apunta, estrellas, jugables, todas, lee, DORMIDO, MARCAS } from '../shared/aventura/sala.js';

const id = i => CHARACTERS[i].id;
test('las estrellas salen del mejor tiempo y no bajan al repetir peor', () => { const pr = { etapas: {} }; assert.equal(estrellas(pr, 'barrio'), 0); apunta(pr, 'barrio', MARCAS.plata + 50); assert.equal(estrellas(pr, 'barrio'), 1); apunta(pr, 'barrio', MARCAS.oro + 1); assert.equal(estrellas(pr, 'barrio'), 2); apunta(pr, 'barrio', MARCAS.oro); assert.equal(estrellas(pr, 'barrio'), 3); apunta(pr, 'barrio', 9999); assert.equal(estrellas(pr, 'barrio'), 3); });
test('cada etapa abre la siguiente y libera a uno distinto', () => { const pr = { etapas: {} }; assert.equal(new Set(ETAPAS.map(e => e.libera)).size, ETAPAS.length); ETAPAS.forEach((e, i) => { assert.equal(abiertas(pr).length, i + 1); const { unlocked } = apunta(pr, e.id, 900); assert.deepEqual(unlocked.map(id), [e.libera]); }); });
test('Peter se despierta con estrellas, no antes', () => { const pr = { etapas: {} }; for (const e of ETAPAS) { const n = todas(pr); assert.equal(jugables(pr).map(id).includes(DORMIDO.id), n >= DORMIDO.estrellas); apunta(pr, e.id, 100); } assert.equal(todas(pr), ETAPAS.length * 3); assert.ok(ETAPAS.length * 3 >= DORMIDO.estrellas); });
test('lo guardado que no es de una etapa se descarta', () => { assert.deepEqual(lee({ barrio: 300, nada: 5 }, v => v), { barrio: 300 }); });
test('el mapa tiene un sitio para cada etapa, el mismo que en el dibujo', () => { const saca = f => readFileSync(new URL(f, import.meta.url), 'utf8').match(/SITIOS ?= ?\[(.*?)\](?:;|\n)/)[1].match(/\d+/g).join(); const a = saca('../client/src/aventura/mapa.js'), b = saca('../arte/aventura_mapa.py'); assert.equal(a, b); assert.ok(a.split(',').length / 2 >= ETAPAS.length); });

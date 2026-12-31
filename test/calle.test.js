// La calle ancha: subir y bajar, pegar solo en la misma línea, malos nuevos y grupo siempre junto
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANCHAS } from '../shared/aventura/etapas.js';
import { crea, entra, paso, empaca, desempaca } from '../shared/aventura/motor.js';
import { HONDO } from '../shared/aventura/calle.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { siguiente } from '../shared/aventura/sala.js';
import { BTN } from '../shared/config.js';

const lista = (n = 1, df) => { const s = crea('calle', 5, df); ['rodrigo', 'charles', 'carreno', 'isa', 'migue'].slice(0, n).forEach((c, i) => entra(s, i + 1, c)); while (s.fase !== 'juega') paso(s, s.a.map(() => 0), []); for (let i = 0; i < 60; i++) paso(s, s.a.map(() => 0), []); return s; };
const anda = (s, b, n) => { const L = []; for (let i = 0; i < n; i++) paso(s, [b, ...s.a.slice(1).map(() => 0)], L); return L; };
// Trae a un malo de una partida de verdad
const con = (k, n = 1) => { const s = lista(n); const m = s.a.map((_, i) => mente(3 + i)); for (let i = 0; i < 60 * 200; i++) { const e = s.en.find(q => q.k === k && q.hp > 0 && q.e === 'anda'); if (e) { s.en = [e]; s.pr = []; return [s, e]; } paso(s, s.a.map(p => piensaCabro(s, p.pid, m[p.pid - 1], p.pid === 1)), []); } throw new Error(`no sale ${k}`); };

test('se sube y se baja por la calle sin salirse', () => {
  const s = lista(), f = s.a[0]; anda(s, BTN.D, 300); assert.equal(f.ho, HONDO); assert.equal(f.y, 0); anda(s, BTN.U, 300); assert.equal(f.ho, 0);
});
test('el puño solo da a quien está en la misma línea', () => {
  for (const [dh, da] of [[0, true], [7000, false]]) { const [s, e] = con('barra'), f = s.a[0]; f.e = 'quieto'; f.t = 0; f.vx = 0; f.f = 1; f.gr = 1; f.y = 0; f.ho = 3000; e.x = f.x + 4000; e.y = 0; e.ho = 3000 + dh; e.e = 'mareo'; e.t = 0; const v = e.hp; anda(s, 0, 1); anda(s, BTN.ATK, 14); assert.equal(e.hp < v, da, `a ${dh / 100} px`); }
});
test('todo el recorrido es de números enteros y viaja entero por la red', () => {
  const s = lista(3), m = s.a.map((_, i) => mente(i + 1)); for (let i = 0; i < 3000; i++) { paso(s, s.a.map(p => piensaCabro(s, p.pid, m[p.pid - 1], p.pid === 1)), []); if (i % 200 === 0) { const c = desempaca(JSON.parse(JSON.stringify(empaca(s)))); for (const k of ['a', 'en', 'pr', 'cs', 'ob']) assert.deepEqual(c[k], JSON.parse(JSON.stringify(s[k])), k); for (const p of [...s.a, ...s.en, ...s.pr]) assert.ok(Number.isInteger(p.ho) && Number.isInteger(p.x) && Number.isInteger(p.y)); } }
});
test('la máquina la termina con uno, tres y cinco, y nadie se separa más de lo que cabe en pantalla', () => {
  for (const n of [1, 3, 5]) { const s = lista(n), m = s.a.map((_, i) => mente(i + 4)), V = new Set(); let lejos = 0, i = 0; for (; i < 60 * 400 && s.fase !== 'fin'; i++) { const L = []; paso(s, s.a.map(p => piensaCabro(s, p.pid, m[p.pid - 1], p.pid === 1)), L); L.forEach(e => V.add(e.t)); const xs = s.a.filter(p => p.e !== 'ko').map(p => p.x); if (xs.length && s.fase === 'juega') lejos = Math.max(lejos, Math.max(...xs) - Math.min(...xs)); } assert.equal(s.fase, 'fin', `con ${n}`); assert.ok(lejos < 82000, `con ${n}: ${lejos / 100} px`); for (const t of ['claxon', 'abuelo', 'jefeko']) assert.ok(V.has(t), t); }
});
test('es una etapa suelta: no abre ninguna otra', () => { assert.equal(siguiente('calle'), null); assert.equal(siguiente('barrio'), 'poligono'); assert.equal(siguiente('torre'), null); });

test('las otras cinco etapas anchas: enteros, se terminan con uno y con cinco y nadie se queda atrás', () => {
  assert.equal(ANCHAS.length, 6);
  for (const { id } of ANCHAS.slice(1)) for (const n of [1, 5]) {
    const s = crea(id, 9 + n); ['rodrigo', 'charles', 'carreno', 'isa', 'migue'].slice(0, n).forEach((c, i) => entra(s, i + 1, c));
    const m = s.a.map((_, i) => mente(i + 4)); let lejos = 0, bajo = 0, jefe = 0;
    for (let i = 0; i < 60 * 500 && s.fase !== 'fin'; i++) {
      const L = []; paso(s, s.a.map(p => piensaCabro(s, p.pid, m[p.pid - 1], p.pid === 1)), L); if (L.some(e => e.t === 'jefeko')) jefe = 1;
      for (const p of [...s.a, ...s.en, ...s.pr]) if (!Number.isInteger(p.ho) || !Number.isInteger(p.x) || !Number.isInteger(p.y)) assert.fail(`${id}: ${p.k} con decimales`);
      const xs = s.a.filter(p => p.e !== 'ko').map(p => p.x); if (xs.length && s.fase === 'juega') lejos = Math.max(lejos, Math.max(...xs) - Math.min(...xs)); bajo = Math.max(bajo, ...s.a.map(p => p.ho));
      if (i % 600 === 0) { const c = desempaca(JSON.parse(JSON.stringify(empaca(s)))); for (const k of ['a', 'en', 'pr', 'cs', 'ob']) assert.deepEqual(c[k], JSON.parse(JSON.stringify(s[k])), `${id} ${k}`); }
    }
    assert.equal(s.fase, 'fin', `${id} con ${n}`); assert.ok(jefe, `${id}: falta el jefe`); assert.ok(lejos < 82000, `${id} con ${n}: ${lejos / 100} px`); assert.ok(bajo > 3000, `${id}: no se usa la calle`);
  }
});

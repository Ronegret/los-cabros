// El muelle elevado del puerto: suelo alto junto a la pared, con rampas, en una calle con profundidad
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso } from '../shared/aventura/motor.js';
import { etapa } from '../shared/aventura/etapas.js';
import { alza } from '../shared/aventura/decorado.js';
import { pon } from '../shared/aventura/objetos.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { BTN } from '../shared/config.js';

const E = etapa('puerto2'), Q = E.altos[0], MED = (Q.x0 + Q.x1) * 50, ALTO = Q.y * 100;
const lista = () => { const s = crea('puerto2', 3, 'normal'); entra(s, 1, 'rodrigo'); while (s.fase !== 'juega') paso(s, [0], []); s.zh = 7; s.ev = s.ev2 = 2 ** 30 - 1; s.it = 2 ** 30 - 1; s.en = []; s.cs = []; return s; };
const pone = (s, x, ho, y = 0) => { const f = s.a[0]; Object.assign(f, { x, ho, y, vx: 0, vy: 0, vh: 0, gr: 1, e: 'quieto', t: 0, f: 1 }); return f; };
const anda = (s, b, n) => { const L = []; for (let i = 0; i < n; i++) paso(s, [typeof b === 'function' ? b(i) : b], L); return L; };

test('por la rampa se sube y se baja andando, sin saltar', () => {
  const s = lista(), f = pone(s, Q.x0 * 100 - 3000, 2500); let salto = 0;
  for (let i = 0; i < 400 && f.x < MED; i++) { anda(s, BTN.R, 1); salto += f.e === 'salto'; assert.ok(Number.isInteger(f.y)); } assert.equal(f.y, ALTO);
  for (let i = 0; i < 400 && f.x < Q.x1 * 100 + 3000; i++) { anda(s, BTN.R, 1); salto += f.e === 'salto'; } assert.equal(f.y, 0); assert.equal(salto, 0);
});
test('contra el canto no se pasa andando; de un salto sí, y al salir se cae abajo', () => {
  const s = lista(), f = pone(s, MED, Q.hh * 100 + 2500); anda(s, BTN.U, 90); assert.equal(f.y, 0); assert.ok(f.ho > Q.hh * 100);
  anda(s, BTN.U | BTN.JUMP, 70); assert.equal(f.y, ALTO); assert.ok(f.ho <= Q.hh * 100);
  anda(s, BTN.D, 120); assert.equal(f.y, 0); assert.ok(f.ho > Q.hh * 100);
});
const malo = (s, x, ho, k = 'maton') => { const o = crea('puerto2', 4, 'normal'); entra(o, 1, 'rodrigo'); const m = mente(4); for (let i = 0; i < 60 * 200; i++) { const e = o.en.find(q => q.k === k && q.hp > 0 && q.e === 'anda'); if (e) { const q = { ...e, id: 900, x, ho, y: 0, vx: 0, vy: 0, vh: 0, gr: 1, o: 1, z: 0, t: 0, inv: 0 }; s.en.push(q); return q; } paso(o, [piensaCabro(o, 1, m, true)], []); } throw new Error(k); };
test('un barril tirado desde arriba da al que está abajo, en otra línea', () => {
  const s = lista(), f = pone(s, MED, 4000, ALTO), e = malo(s, MED + 19000, 9000); e.e = 'mareo'; e.st = 400; const hp = e.hp;
  pon(s, 'barril', f.x, ALTO + 2000, 0, f.ho); anda(s, 0, 40); anda(s, i => (i < 3 ? BTN.ATK : 0), 30); assert.ok(f.ob, 'no lo coge'); anda(s, i => (i < 3 ? BTN.ATK : 0), 150); assert.ok(e.hp < hp, 'no le da');
});
test('los malos trepan a por quien está arriba, y lo que cruza la calle no llega al muelle', () => {
  const s = lista(), f = pone(s, MED, 1500, ALTO), e = malo(s, MED, 9000); let sube = 0, dentro = 0, coche = 0; for (let i = 0; i < 900; i++) { f.hp = 1000; f.inv = 9; anda(s, 0, 1); if (e.y === ALTO && e.gr) sube = 1; if (e.y < alza(E, e.x, e.ho, s.rj) - 1300) dentro++; for (const p of s.pr) if (p.k === 'contenedor') { coche = 1; assert.ok(p.ho > Q.hh * 100 + 2000); } } assert.ok(sube); assert.equal(dentro, 0); assert.ok(coche);
});
const otra = (et, x, ho, y) => { const s = crea(et, 3, 'normal'); entra(s, 1, 'rodrigo'); while (s.fase !== 'juega') paso(s, [0], []); s.zh = 0; s.ev = s.ev2 = 2 ** 30 - 1; s.it = 2 ** 30 - 1; s.en = []; s.cs = []; return [s, pone(s, x, ho, y)]; };
test('las plataformas del polígono suben al andamio a quien se monta', () => {
  const P = etapa('poligono2'), q = P.altos.find(a => a.mv), D = P.altos.find(a => !a.mv), [s, f] = otra('poligono2', (q.x0 + q.x1) * 50, 2500, 0); s.zh = 7; f.x = q.x0 * 100 - 9000; while (alza(P, (q.x0 + q.x1) * 50, 2500, s.rj) > 500) { s.en = []; paso(s, [0], []); } pone(s, (q.x0 + q.x1) * 50, 2500, 500); let alto = 0, salto = 0;
  for (let i = 0; i < 420; i++) { f.hp = 1000; f.inv = 9; s.en = []; paso(s, [0], []); alto = Math.max(alto, f.y); salto += f.e === 'salto' && i > 5; if (f.y === q.y * 100 && f.gr) break; } assert.equal(alto, q.y * 100); assert.equal(salto, 0);
  for (let i = 0; i < 80; i++) { f.hp = 1000; f.inv = 9; s.en = []; paso(s, [BTN.R], []); } assert.ok(f.x > D.x0 * 100 && f.y === D.y * 100, `${f.x} ${f.y}`);
});
test('por la escalera del cerro ruedan barriles hasta que alguien llega arriba', () => {
  const C = etapa('cerro2'), q = C.altos[0]; const cuenta = (x, y) => { const [s, f] = otra('cerro2', x, 2700, y), L = []; s.zh = (1 << (C.zonas.length - 1)) - 1; for (let i = 0; i < 900; i++) { f.hp = 1000; paso(s, [0], L); { f.x = x; f.y = y; f.gr = 1; f.ho = 2700; } for (const p of s.pr) if (p.k === 'rodillo') assert.ok(Number.isInteger(p.y)); } return [L.filter(e => e.t === 'rodillo').length, L.filter(e => e.t === 'atropello' && e.p === 1).length]; };
  const abajo = cuenta(q.x0 * 100 + 6000, 2400), arriba = cuenta(q.x1 * 100 - 12000, q.y * 100); assert.ok(abajo[0] >= 2 && abajo[1] >= 1, `${abajo}`); assert.equal(arriba[0], 0);
});

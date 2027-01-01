import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/lucha/motor.js';
import { mente, piensa } from '../shared/lucha/cpu.js';
import { CABROS, LISTOS, tiroDe } from '../shared/lucha/golpes.js';
import { enCompas } from '../shared/lucha/propios.js';
import { BTN } from '../shared/config.js';

const NUEVE = ['migue', 'polonio', 'vegano', 'carreno', 'luis', 'isa', 'jano', 'peter', 'sammy', 'marcial', 'luchin'];
const lista = (a, b = 'charles', dx = 50, sem = 1) => { const s = crea(a, b, sem); for (let i = 0; i < 152; i++) paso(s, 0, 0); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; s.prox = 1e6; s.log = []; return s; };
const run = (s, n, b0 = 0, b1 = 0) => { for (let i = 0; i < n; i++) paso(s, typeof b0 === 'function' ? b0(i) : b0, typeof b1 === 'function' ? b1(i) : b1, s.log); return s; };
const son = (s, t) => s.log.filter(e => e.t === t), pulsa = (b, n = 3) => i => (i < n ? b : 0), falta = s => CABROS[s.a[1].c].vida - s.a[1].hp;
const TRAGO = pulsa(BTN.D | BTN.SPEC), E = pulsa(BTN.SPEC), EA = pulsa(BTN.R | BTN.SPEC);

const DIBUJADOS = ['carreno', 'isa', 'migue', 'luis', 'vegano', 'sammy', 'jano', 'polonio', 'peter', 'marcial', 'luchin'];
test('los nueve están, y solo se ofrecen los que ya tienen dibujos', () => { for (const c of NUEVE) { assert.ok(CABROS[c], c); assert.equal(!!LISTOS[c], DIBUJADOS.includes(c), c); } });
test('su cadena de puños entra entera y todos sus golpes gastan lo mismo a los dos lados', () => {
  for (const c of NUEVE) { const H = [1, -1].map(m => { const s = lista(c); if (m < 0) { s.a.forEach(f => { f.x = -f.x; f.f = -f.f; }); } run(s, 70, i => (i % 8 < 4 ? BTN.ATK : 0)); assert.ok(son(s, 'da').length >= 3, `${c} ${son(s, 'da').length}`); assert.equal(['vuela', 'tirado', 'levanta'].includes(s.a[1].e), true, c); return s.a[1].hp; }); assert.equal(H[0], H[1], c); }
});
test('Migue: a compás pega más y con el tequila acierta siempre', () => {
  const da = k => { const s = lista('migue'); while (enCompas(s.n + 1) !== k || enCompas(s.n + 2) !== k) paso(s, 0, 0); run(s, 14, pulsa(BTN.ATK)); return falta(s); }; assert.ok(da(true) > da(false) * 1.4, `${da(true)} ${da(false)}`);
  const s = lista('migue', 'charles', 200); run(s, 45, TRAGO); assert.ok(s.a[0].tq > 0);
});
test('Migue: tres notas; la onda del zapateado va por el suelo y no la para quien se cubre de pie', () => {
  const s = lista('migue', 'charles', 220); run(s, 80, E); assert.equal(son(s, 'tira').length, 3); assert.ok(son(s, 'da').length >= 2);
  const t = lista('migue', 'charles', 160); run(t, 50, EA, BTN.R); assert.equal(son(t, 'da').length, 1);
});
test('Polonio: la vuelta de salsa agarra al que se cubre y cambia de lado; el cubata la alarga', () => {
  let s = lista('polonio', 'charles', 76); run(s, 40, EA, BTN.D); assert.equal(son(s, 'da')[0]?.a, 1); assert.ok(s.a[1].x < s.a[0].x);
  s = lista('polonio', 'charles', 175); run(s, 40, EA); assert.equal(son(s, 'da').length, 0); s = lista('polonio', 'charles', 175); run(s, 50, TRAGO); run(s, 40, EA); assert.equal(son(s, 'da').length, 1); assert.equal(s.a[0].lar, 0);
});
test('Polonio: las ventanas dejan los mandos al revés un segundo', () => { const s = lista('polonio', 'charles', 200); run(s, 50, E); assert.equal(son(s, 'reves').length, 1); while (s.a[1].e !== 'quieto') paso(s, 0, 0); s.a[1].rv = 60; const x = s.a[1].x; run(s, 15, 0, BTN.R); assert.ok(s.a[1].x < x); run(s, 60); assert.equal(s.a[1].rv, 0); });
test('El Vegano: la lechuga corta al ir y al volver, y la berenjena crece al cargar', () => {
  const s = lista('vegano', 'charles', 170); run(s, 90, E); assert.equal(son(s, 'da').length, 2); assert.equal(s.pr.length, 0);
  const g = n => { const t = lista('vegano', 'charles', 125); run(t, 90, pulsa(BTN.R | BTN.SPEC, n)); return t; }; assert.ok(falta(g(60)) > 100, `${falta(g(60))}`); const c = lista('vegano', 'charles', 60); run(c, 30, EA); assert.ok(falta(c) < 90);
});
test('El Vegano: el batido cura', () => { const s = lista('vegano', 'charles', 300); s.a[0].hp = s.a[0].rojo = 400; run(s, 45, TRAGO); assert.ok(s.a[0].hp >= 400 + Math.trunc(CABROS.vegano.vida * 0.15)); });
test('El Carreño: electrodos que descargan al soltar, y otra vez desde lejos si siguen puestos', () => {
  let s = lista('carreno'); run(s, 60, pulsa(BTN.R | BTN.SPEC, 24)); assert.deepEqual(son(s, 'golpe').map(e => e.k), ['ea', 'chispa']); assert.equal(s.a[1].par, 0);
  s = lista('carreno', 'charles', 330); s.a[1].par = 200; run(s, 40, EA); assert.equal(son(s, 'da').length, 1); assert.equal(s.a[1].par, 0);
});
test('El Carreño: el selfi para a quien no se cubre, no dos veces seguidas', () => {
  const s = lista('carreno', 'charles', 200); run(s, 24, E); assert.equal(s.a[1].e, 'mareo'); run(s, 60); run(s, 24, E); assert.equal(son(s, 'parado').length, 1); const t = lista('carreno', 'charles', 200); run(t, 30, E, BTN.R); assert.equal(son(t, 'parado').length, 0);
});
test('Luis: su pose devuelve el golpe, y si nadie pega se queda vendido', () => { const s = lista('charles', 'luis'); run(s, 60, pulsa(BTN.ATK), pulsa(BTN.L | BTN.SPEC)); assert.equal(son(s, 'esquiva').length, 1); assert.equal(s.a[1].hp, CABROS.luis.vida); assert.ok(s.a[0].hp < CABROS.charles.vida - 90); });
test('Luis: hasta tres chupitos, y se le pasan', () => { const s = lista('luis', 'charles', 400), f = s.a[0]; for (let i = 0; i < 5; i++) run(s, 45, E); assert.equal(f.c1 + f.c2 + f.c3, 3); run(s, 500); assert.equal(f.c1 + f.c2 + f.c3, 0); assert.equal(f.tn, 3); });
test('Isa: el escudo aguanta de frente mientras carga y luego embiste', () => { const s = lista('isa', 'charles', 60); run(s, 90, pulsa(BTN.R | BTN.SPEC, 34), pulsa(BTN.ATK)); assert.ok(son(s, 'escudo').length >= 1); assert.equal(s.a[0].hp, CABROS.isa.vida); assert.ok(son(s, 'da').some(e => e.p === 0)); });
test('Isa: salen los tres gatos, algunos pasan de todo y el gordo corta el paso hasta que le dan tres veces', () => {
  const k = new Set(); let pasa = 0; for (let q = 1; q < 60; q++) { const s = lista('isa', 'charles', 300, q * 977); s.sem = q * 7919; run(s, 120, E); son(s, 'tira').forEach(e => k.add(e.k)); pasa += son(s, 'pasota').length; } assert.deepEqual([...k].sort(), ['gordo', 'naranja', 'negro']); assert.ok(pasa > 2 && pasa < 25, pasa);
  const s = lista('isa', 'charles', 500); s.pr.push({ id: 99, p: 0, c: 'isa', m: 'e', v: 2, k: 'gordo', x: 5000, y: 2000, vx: 0, vy: 0, t: 30, on: 0, q: 1, u: 0 }); run(s, 100, 0, BTN.L); assert.ok(s.a[1].x > 5000, `${s.a[1].x}`); run(s, 80, 0, i => (i % 24 < 3 ? BTN.ATK : 0)); assert.equal(s.pr.length, 0);
});
test('Jano: el saque cargado va más rápido y la clara lo hace volver', () => {
  const v = n => { const s = lista('jano', 'charles', 500); run(s, n + 12, pulsa(BTN.R | BTN.SPEC, n)); return s.pr[0]?.vx || 0; }; assert.ok(v(60) > v(3) * 1.6, `${v(60)} ${v(3)}`);
  const s = lista('jano', 'charles', 250); run(s, 45, TRAGO); assert.equal(s.a[0].vv, 3); run(s, 110, EA); assert.equal(s.a[0].vv, 2); assert.ok(s.pr.length === 0);
});
test('Jano: la pelota viva la devuelve cualquiera, más rápida, y le puede dar a él', () => {
  const s = lista('jano', 'charles', 130); run(s, 11, E); const v = Math.abs(s.pr[0].vx); for (let i = 0; i < 40 && !son(s, 'devuelve').length; i++) paso(s, 0, s.pr[0].x > s.a[1].x - 11500 ? BTN.ATK : 0, s.log); assert.equal(son(s, 'devuelve').length, 1); assert.equal(s.pr[0].p, 1); assert.ok(Math.abs(s.pr[0].vx) > v); run(s, 60); assert.ok(s.a[0].hp < CABROS.jano.vida);
});
test('Peter: anestesia, dentadura que no suelta y pasta que hace caer al que corre', () => {
  let s = lista('peter', 'charles', 80); run(s, 30, EA); assert.ok(s.a[1].fl > 100);
  s = lista('peter', 'charles', 300); s.pr.push({ id: 99, p: 0, c: 'peter', m: 'e', v: 0, k: 'dentadura', x: s.a[1].x - 2000, y: 5000, vx: 500, vy: 0, t: 1, on: 1, q: 0, u: 0 }); run(s, 130); assert.equal(son(s, 'muerde').length, 4);
  for (const [b, n] of [[BTN.L | BTN.DASH, 1], [BTN.L, 0]]) { s = lista('peter', 'charles', 400); s.pr.push({ id: 99, p: 0, c: 'peter', m: 'e', v: 1, k: 'pasta', x: s.a[1].x - 9000, y: 1200, vx: 0, vy: 0, t: 1, on: 0, q: 4, u: 0 }); run(s, 34, 0, b); assert.equal(son(s, 'resbala').length, n); }
});
test('Peter: un golpe fuerte le baja la cremallera, no más de una vez cada doce segundos; la segunda copa le duerme', () => {
  const s = lista('charles', 'peter'); for (let k = 0; k < 2; k++) { run(s, 200, i => (i % 8 < 4 && i < 60 ? BTN.ATK : 0)); s.a[0].x = -2500; s.a[1].x = 2500; } assert.equal(son(s, 'golpe').filter(e => e.k === 'cremallera').length, 1);
  const t = lista('peter', 'charles', 400); run(t, 60, TRAGO); assert.equal(son(t, 'siesta').length, 0); assert.ok(t.a[0].fu > 0); run(t, 30, TRAGO); assert.equal(t.a[0].e, 'mareo'); run(t, 130); assert.equal(t.a[0].e, 'quieto');
});
test('Sammy: atrae, hace bailar, bebe andando y un golpe fuerte le tira la cerveza', () => {
  let s = lista('sammy', 'charles', 140); run(s, 30, EA); assert.equal(son(s, 'da').length, 1);
  s = lista('sammy', 'charles', 180); run(s, 50, E); assert.equal(son(s, 'parado')[0]?.k, 1);
  s = lista('sammy', 'charles', 300); const x = s.a[0].x; run(s, 28, i => BTN.R | (i < 3 ? BTN.D | BTN.SPEC : 0)); assert.ok(s.a[0].x > x + 3000); assert.ok(s.a[0].rap > 0);
  s = lista('charles', 'sammy'); s.a[1].rap = 300; run(s, 160, i => (i % 8 < 4 && i < 60 ? BTN.ATK : 0)); assert.ok(son(s, 'golpe').some(e => e.k === 'derrama')); assert.equal(s.a[1].rap, 0);
});
test('todo proyectil acaba y copiar y repetir da lo mismo', () => {
  for (const c of NUEVE) { const s = lista(c, 'rodrigo', 200), a = copia(s), m = [mente(3), mente(9)], B = []; for (let i = 0; i < 1500; i++) { const b = [piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)]; B.push(b); paso(s, ...b); for (const p of s.pr) assert.ok(tiroDe(p), c); for (const f of s.a) for (const k in f) if (typeof f[k] === 'number') assert.ok(Number.isInteger(f[k]), `${c} ${k} ${f[k]}`); } for (const b of B) paso(a, ...b); assert.equal(huella(a), huella(s), c); }
});
test('contra la máquina: todos los combates acaban y nadie gana ni pierde siempre', () => {
  const N = +process.env.N || 2, T = {}; for (const c of NUEVE) { let g = 0, n = 0, tics = 0; for (const r of ['rodrigo', 'charles', 'tono', ...NUEVE]) if (r !== c) for (let j = 0; j < N; j++) { const s = crea(c, r, j * 97 + 5), m = [mente(j * 7 + 1), mente(j * 13 + 5)]; while (s.fase !== 'fin' && s.n < 36000) paso(s, piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)); assert.equal(s.fase, 'fin', `${c} ${r}`); g += s.gana === 0; n++; tics += s.n; } T[c] = [Math.round(g / n * 100), Math.round(tics / n / 60)]; }
  console.log('% que gana y s por combate', JSON.stringify(T)); for (const c in T) assert.ok(T[c][0] > 15 && T[c][0] < 85, `${c} ${T[c][0]}`);
});
test('si los dos golpean en el mismo instante, ningún lado sale siempre ganando', () => {
  const g = [0, 0]; for (let q = 0; q < 8; q++) { const s = lista('rodrigo', 'rodrigo', 22); run(s, q); const hp = s.a.map(f => f.hp); run(s, 9, pulsa(BTN.ATK), pulsa(BTN.ATK)); s.a.forEach((f, i) => { if (f.hp < hp[i]) g[1 - i]++; }); }
  assert.ok(g[0] > 0 && g[0] === g[1], g.join());
});
test('Marcial: la cartera pega de lejos y la cámara deja posando', () => {
  let s = lista('marcial', 'charles', 200); run(s, 60, E); assert.equal(son(s, 'tira')[0]?.k, 'billetera'); assert.ok(falta(s) > 0);
  s = lista('marcial', 'charles', 180); run(s, 50, EA); assert.equal(son(s, 'parado')[0]?.k, 2);
});
test('Luchín: micrófono recto y los tres juguetes de su hijo, dos a la vez después de beber', () => {
  const s = lista('luchin', 'charles', 220); run(s, 60, E); assert.equal(son(s, 'tira')[0]?.k, 'micro'); assert.ok(falta(s) > 0);
  const k = new Set(); for (let q = 1; q < 40; q++) { const t = lista('luchin', 'charles', 300, q * 977); t.sem = q * 7919; run(t, 30, EA); son(t, 'tira').forEach(e => k.add(e.k)); } assert.deepEqual([...k].sort(), ['dino', 'oso', 'robot']);
  const t = lista('luchin', 'charles', 400); run(t, 45, TRAGO); run(t, 30, EA); assert.equal(son(t, 'tira').length, 2);
});

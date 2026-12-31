// La calle ancha: subir y bajar, pegar solo en la misma línea, malos nuevos y grupo siempre junto
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANCHAS, etapa } from '../shared/aventura/etapas.js';
import { crea, entra, paso, empaca, desempaca } from '../shared/aventura/motor.js';
import { HONDO, caera } from '../shared/aventura/calle.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { siguiente } from '../shared/aventura/sala.js';
import { BTN } from '../shared/config.js';

const lista = (n = 1, df) => { const s = crea('calle', 5, df); ['rodrigo', 'charles', 'carreno', 'isa', 'migue'].slice(0, n).forEach((c, i) => entra(s, i + 1, c)); while (s.fase !== 'juega') paso(s, s.a.map(() => 0), []); for (let i = 0; i < 60; i++) paso(s, s.a.map(() => 0), []); return s; };
const anda = (s, b, n) => { const L = []; for (let i = 0; i < n; i++) paso(s, [b, ...s.a.slice(1).map(() => 0)], L); return L; };
// Trae a un malo de una partida de verdad
const con = (k, n = 1) => { for (let v = 3; v < 9; v++) { const s = lista(n); const m = s.a.map((_, i) => mente(v + i)); for (let i = 0; i < 60 * 200; i++) { const e = s.en.find(q => q.k === k && q.hp > 0 && q.e === 'anda'); if (e) { s.en = [e]; s.pr = []; return [s, e]; } paso(s, s.a.map(p => piensaCabro(s, p.pid, m[p.pid - 1], p.pid === 1)), []); } } throw new Error(`no sale ${k}`); };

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
test('cada calle ancha lleva a la siguiente, aparte de las seis de siempre', () => { assert.equal(siguiente('calle'), 'mercado2'); assert.equal(siguiente('mercado2'), 'estadio2'); assert.equal(siguiente('estadio2'), 'poligono2'); assert.equal(siguiente('torre2'), null); assert.equal(siguiente('barrio'), 'poligono'); assert.equal(siguiente('torre'), null); });

const CON_JEFE = ANCHAS.filter(E => E.zonas.some(z => z.jefe)), SIN_JEFE = ANCHAS.filter(E => !CON_JEFE.includes(E));
test('las otras cinco etapas anchas con jefe: enteros, se terminan con uno y con cinco y nadie se queda atrás', () => {
  assert.equal(CON_JEFE.length, 6); assert.equal(SIN_JEFE.length, 6);
  for (const { id } of CON_JEFE.slice(1)) for (const n of [1, 5]) {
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

test('¡aúpa!: caer sobre un compañero con Salto apretado lanza, y al caer tumba al corro', () => {
  const [s, e] = con('barra', 2), [f, o] = s.a; anda(s, 0, 40); for (const p of s.a) { p.hp = 900; p.inv = 0; } e.hp = e.mx = 900; o.e = 'quieto'; o.gr = 1; o.y = 0; o.vx = 0; o.ho = f.ho = 5000; f.x = o.x; f.y = 7000; f.vy = -300; f.gr = 0; f.e = 'salto'; f.t = 9; f.sa = f.da = 1; e.x = f.x + 5000; e.ho = 5000; e.e = 'mareo'; e.st = 900; e.t = 0;
  const L = anda(s, BTN.JUMP, 140).map(q => q.t); assert.ok(L.includes('aupa')); assert.ok(L.includes('bombazo')); assert.ok(e.hp < 900); assert.equal(f.bz, 0);
});
test('súper a dos: solo si el segundo llega a tiempo, y una sola vez', () => {
  for (const [espera, sale] of [[20, true], [400, false]]) { const [s, e] = con('bombo', 2), [f, o] = s.a; for (let i = 0; i < 60; i++) { e.e = 'mareo'; e.t = 0; e.st = 900; e.hp = 9000; s.pr = []; anda(s, 0, 1); } e.hp = e.mx = 9000; for (const p of s.a) { p.us = -9999; p.dd = 0; p.ki = 10000; p.e = 'quieto'; p.gr = 1; p.y = 0; p.hp = 1000; p.vy = 0; } const L = [], ve = (a, b, n) => { for (let i = 0; i < n; i++) { s.a.forEach(p => { p.hp = 1000; p.inv = 9; }); e.hp = 9000; paso(s, [a, b], L); } };
    ve(BTN.U, 0, 1); ve(BTN.U | BTN.SPEC, 0, 4); ve(0, 0, espera); ve(0, BTN.U, 1); ve(0, BTN.U | BTN.SPEC, 4); ve(0, 0, 240); assert.equal(L.filter(q => q.t === 'cine').length, 2); assert.equal(L.filter(q => q.t === 'duopum').length, sale ? 1 : 0, `espera ${espera}`); }
});
test('los jefes usan la calle entera y siempre dejan una franja libre', () => {
  for (const [et, k] of [['poligono2', 'abanico'], ['paseo2', 'carriles'], ['feria2', 'corro'], ['torre2', 'carriles']]) { let v = 0, par = 0; for (let q = 1; q < 6 && !v; q++) { const s = crea(et, q); entra(s, 1, 'rodrigo'); entra(s, 2, 'charles'); const m = [mente(q), mente(q + 9)]; for (let i = 0; i < 60 * 400 && s.fase !== 'fin'; i++) { const L = []; paso(s, s.a.map((p, j) => piensaCabro(s, p.pid, m[j], !j)), L); if (L.some(e => e.t === 'jefe' && e.k === k)) v++; const C = s.pr.filter(p => (p.k === 'ola' || p.k === 'monedaza') && p.w === 73); if (k === 'carriles' && C.length > 1) { par++; assert.ok([2600, 7200, 11800].some(h => C.every(p => p.ho !== h))); } } } assert.ok(v, `${et}: ${k}`); if (k === 'carriles') assert.ok(par, `${et}: sin parejas de franjas`); }
});

test('el cubo cae donde avisa y el coche cruza la pantalla entera', () => {
  const s = crea('calle', 3); entra(s, 1, 'rodrigo'); s.fase = 'juega'; let cubos = 0, coches = 0; const donde = new Map(); s.a[0].x = 420000; const m = mente(4);
  for (let i = 0; i < 60 * 150 && s.fase !== 'fin'; i++) { const L = []; paso(s, s.a.map(p => { p.hp = Math.max(p.hp, 500); return piensaCabro(s, p.pid, m, true); }), L);
    for (const q of L) if (q.t === 'estalla' && donde.has(q.i)) { const o = donde.get(q.i); cubos++; assert.ok(Math.abs(q.x - o.x) < 1600 && Math.abs(q.ho - o.ho) < 1600, `cae fuera ${JSON.stringify([q, o])}`); }
    for (const p of s.pr) { if (p.p) continue; if (p.k === 'agua' || p.k === 'lejia') { const c = caera(p); if (!donde.has(p.id)) donde.set(p.id, c); const o = donde.get(p.id); assert.ok(Math.abs(c.x - o.x) < 60 && Math.abs(c.ho - o.ho) < 60, 'el redondel se mueve'); }
      if (p.k === 'coche') { const o = donde.get(p.id) || donde.set(p.id, { x: p.x, l: 0 }).get(p.id); o.l = Math.abs(p.x - o.x); if (o.l > 88000 + 45000) coches++; } } }
  assert.ok(cubos, 'sin cubos'); assert.ok(coches, 'el coche no llega al otro lado');
});
test('el humo de Toño frena a los malos y los hace toser, sin quitarles vida ni desajustarse', () => {
  const [s, e] = con('barra'), f = s.a[0]; f.c = 'tono'; f.x = e.x - 6000; f.f = 1; f.y = 0; f.gr = 1; f.ho = e.ho; f.e = 'golpe'; f.m = 'ea'; f.t = 0; const L = []; let tose = 0, humo = 0;
  for (let i = 0; i < 150; i++) { L.length = 0; paso(s, s.a.map(() => 0), L); const p = s.pr.find(q => q.k === 'humo'); if (p) { if (!humo) { e.x = p.x; e.ho = p.ho; e.e = 'anda'; e.t = 0; e.hp = 400; } humo++; } tose += L.filter(q => q.t === 'tose').length; assert.ok(Number.isInteger(e.x) && Number.isInteger(e.ho) && Number.isInteger(e.hp)); }
  assert.ok(humo > 60); assert.ok(tose > 0); assert.equal(e.hp, 400);
});
test('el patito y la caja de Toño vuelan, pegan y desaparecen', () => {
  for (const m of ['e', 'eA']) { const [s, e] = con('barra'), f = s.a[0]; f.c = 'tono'; f.vx = 0; f.x = e.x - (m === 'e' ? 22000 : 12000); f.f = 1; f.gr = m === 'e' ? 1 : 0; f.y = m === 'e' ? 0 : 6000; f.ho = e.ho; f.e = 'golpe'; f.m = m; f.t = 0; e.e = 'mareo'; e.t = 0; e.st = 200; e.hp = 400; let vio = 0; for (let i = 0; i < 400; i++) { paso(s, s.a.map(() => 0), []); vio += s.pr.some(p => p.p === f.i || ['patito', 'bloques'].includes(p.k)); for (const p of s.pr) assert.ok(Number.isInteger(p.x) && Number.isInteger(p.y)); } assert.ok(vio > 2, m); assert.ok(e.hp < 400, `${m}: ${e.hp}`); assert.ok(!s.pr.some(p => ['patito', 'bloques'].includes(p.k)), m); }
});

test('las notas y el taconazo de Migue atraviesan a la fila, y a compás pega más', () => {
  for (const m of ['e', 'ea']) { const [s, e] = con('barra'), f = s.a[0], o = { ...e, id: e.id + 50, x: e.x + 6000 }; s.en.push(o); f.c = 'migue'; f.x = e.x - 9000; f.f = 1; f.y = 0; f.gr = 1; f.ho = e.ho; f.e = 'golpe'; f.m = m; f.t = 0; for (const q of [e, o]) { q.e = 'mareo'; q.t = 0; q.st = 200; q.hp = 900; } let n = 0;
    for (let i = 0; i < 200; i++) { paso(s, s.a.map(() => 0), []); n = Math.max(n, s.pr.filter(p => p.p === f.pid).length); for (const q of [e, o]) assert.ok(Number.isInteger(q.x) && Number.isInteger(q.hp)); }
    assert.equal(n, m === 'e' ? 3 : 1, m); for (const q of [e, o]) assert.ok(q.hp < 900 && q.hp > 600, `${m}: ${q.hp}`); assert.ok(!s.pr.some(p => p.p === f.pid)); }
  const quita = (cm) => { const [s, e] = con('barra'), f = s.a[0]; f.c = 'migue'; f.x = e.x - 4500; f.f = 1; f.gr = 1; f.ho = e.ho; f.e = 'golpe'; f.m = 'g3'; f.t = 0; f.cm = cm; e.e = 'mareo'; e.st = 200; e.hp = 900; const L = []; for (let i = 0; i < 25; i++) paso(s, s.a.map(() => 0), L); return [900 - e.hp, L.filter(q => q.t === 'acompas').length]; };
  const [a, x] = quita(0), [b, y] = quita(1); assert.ok(a > 0 && b > a * 1.25, `${a} ${b}`); assert.equal(x, 0); assert.equal(y, 1);
});

test('Luis: la contra devuelve el golpe a los de los dos lados y el chupito invita a los compañeros', () => {
  const [s, e] = con('barra'), f = s.a[0], o = { ...e, id: e.id + 50 }; s.en.push(o); f.c = 'luis'; f.gr = 1; f.y = 0; f.ho = e.ho; f.f = 1; f.x = e.x - 4000; o.x = f.x - 4000; f.inv = 0; f.e = 'golpe'; f.m = 'ea'; f.t = 4; const hp = f.hp, L = [];
  s.pr.push({ id: 9999, p: 0, c: '', m: 0, k: 'multa', x: f.x + 300, y: 5000, vx: -300, vy: 0, t: 1, on: 1, q: 0, hs: 0, w: 0, ho: f.ho, vh: 0 }); for (const q of [e, o]) { q.e = 'mareo'; q.t = 0; q.st = 200; q.hp = 900; }
  for (let i = 0; i < 30; i++) paso(s, s.a.map(() => 0), L); assert.ok(L.some(q => q.t === 'contra')); assert.equal(f.hp, hp); for (const q of [e, o]) assert.ok(q.hp < 850, `${q.hp}`);
  const t = lista(3), g = t.a[0]; g.c = 'luis'; g.e = 'golpe'; g.m = 'e'; g.t = 0; t.a[2].x = g.x + 90000; const M = []; for (let i = 0; i < 20; i++) paso(t, [0, 0, 0], M); assert.deepEqual(M.filter(q => q.t === 'brindis').map(q => q.p), [1, 2]); for (const p of t.a.slice(0, 2)) assert.equal(p.c1 + p.c2 + p.c3, 1);
  for (let i = 0; i < 560; i++) { for (const p of t.a) p.inv = 9; paso(t, [0, 0, 0], M); } assert.equal(g.c1 + g.c2 + g.c3, 0);
});

// Un cabro delante de una fila de malos quietos; devuelve la lista de sucesos y los malos
const fila = (c, m, sep = [9000, 15000], pre = {}, n = 220, b = 0) => { const [s, e] = con('barra'), f = s.a[0]; s.en = sep.map((d, i) => ({ ...e, id: 700 + i, x: e.x + d, e: 'mareo', t: 0, st: 400, hp: 900, mx: 900, ho: f.ho = e.ho })); Object.assign(f, { c, x: e.x, f: 1, y: 0, gr: 1, e: 'golpe', m, t: 0, cg: 0, inv: 400 }, pre); if (!f.gr) f.y = 6000; const L = []; let pr = 0;
  for (let i = 0; i < n; i++) { paso(s, s.a.map(() => (i < 60 ? b : 0)), L); pr = Math.max(pr, s.pr.filter(p => p.p === f.pid).length); for (const q of [...s.en, ...s.pr, f]) for (const k of ['x', 'y', 'vx', 'vy', 'ho', 'vh', 'hp']) if (q[k] !== undefined) assert.ok(Number.isInteger(q[k]), `${c} ${m} ${k} ${q[k]}`); }
  assert.deepEqual(empaca(desempaca(JSON.parse(JSON.stringify(empaca(s))))), JSON.parse(JSON.stringify(empaca(s)))); return { s, f, L, pr, hp: sep.map((_, i) => s.en.find(q => q.id === 700 + i)?.hp ?? 0), x0: e.x }; };
const dio = (L, id) => L.filter(q => q.t === 'da' && q.q === id).length;
test('El Vegano: la lechuga va y vuelve por la fila, la berenjena cargada llega más lejos y el batido cura a los de al lado', () => {
  const a = fila('vegano', 'e'); assert.deepEqual([dio(a.L, 700), dio(a.L, 701)], [2, 2]); assert.equal(a.L.filter(q => q.t === 'recoge').length, 1); assert.equal(a.s.pr.length, 0);
  const b = fila('vegano', 'ea', [12500]), c = fila('vegano', 'ea', [12500], {}, 220, BTN.SPEC); assert.equal(dio(b.L, 700), 0); assert.ok(dio(c.L, 700) > 0, 'cargada no llega');
  const t = lista(3); t.a[0].c = 'vegano'; t.a[2].x = t.a[0].x + 90000; for (const p of t.a) p.hp = 300; Object.assign(t.a[0], { e: 'golpe', m: 'trago', t: 0 }); const L = []; for (let i = 0; i < 30; i++) paso(t, [0, 0, 0], L); assert.deepEqual(L.filter(q => q.t === 'sana').map(q => q.p), [1, 2]); assert.ok(t.a[0].hp > t.a[1].hp && t.a[1].hp > 300); assert.equal(t.a[2].hp, 300);
});
test('Sammy: el azúcar hace bailar a la fila y la vuelta y media junta a los de los dos lados', () => {
  const a = fila('sammy', 'e'); assert.equal(a.L.filter(q => q.t === 'parado').length, 2); const b = fila('sammy', 'ea', [11000, -11000], {}, 40); for (const h of b.hp) assert.ok(h < 900, `${b.hp}`);
});
test('Jano: la pelota salta de uno a otro, el saque cargado pega más y con la clara vuelve', () => {
  const a = fila('jano', 'e', [9000, 20000]); assert.ok(dio(a.L, 700) && dio(a.L, 701), 'no salta'); assert.ok(dio(a.L, 700) + dio(a.L, 701) <= 4); assert.equal(a.s.pr.length, 0);
  const b = fila('jano', 'ea'), c = fila('jano', 'ea', undefined, {}, 220, BTN.SPEC); assert.ok(b.hp.every(h => h < 900)); assert.ok(c.hp[0] < b.hp[0], `${c.hp} ${b.hp}`);
  const d = fila('jano', 'eaV'); assert.ok(dio(d.L, 700) + dio(d.L, 701) >= 3); assert.ok(d.L.some(q => q.t === 'recoge')); assert.ok(fila('jano', 'eA', [5000], { gr: 0 }).hp[0] < 900);
});
test('Polonio: tres ventanas en abanico que dejan colgado y la salsa lanza hacia atrás', () => {
  assert.equal(fila('polonio', 'e', [60000]).pr, 3); const a = fila('polonio', 'e'); assert.ok(a.L.some(q => q.t === 'parado' && q.k === 4)); const b = fila('polonio', 'ea', [4000], {}, 12); assert.ok(b.hp[0] < 900); assert.ok(b.s.en[0].x < b.f.x && b.s.en[0].vx < 0, 'no lo lanza atrás');
  const c = fila('polonio', 'eaL', [12000], { lar: 1 }, 40); assert.ok(c.hp[0] < 900); assert.equal(c.f.lar, 0);
});
test('Peter: la pasta deja un charco donde resbalan, la anestesia duerme y lleva dos copas', () => {
  const a = fila('peter', 'e', [60000]), L = []; assert.ok(a.L.some(q => q.t === 'charco')); assert.equal(a.pr, 1);
  const { s, f } = fila('peter', 'e', [60000], {}, 60), p = s.pr.find(q => q.k === 'pasta'), e = s.en[0]; assert.ok(p?.q); Object.assign(e, { x: p.x, ho: p.ho, y: p.y, gr: 1, e: 'anda', t: 0, hp: 900 }); for (let i = 0; i < 20; i++) paso(s, s.a.map(() => 0), L); assert.equal(L.filter(q => q.t === 'resbalon').length, 1); assert.ok(e.hp < 900 || s.en[0].hp < 900);
  const b = fila('peter', 'ea', [7000]); assert.ok(b.L.some(q => q.t === 'parado' && q.k === 3)); assert.ok(f.tn >= 1);
});

// ---------- El momento propio y las chapas doradas de cada etapa a lo ancho ----------
const enMomento = (id, n = 3) => { const s = crea(id, 11, 'normal'); for (let i = 0; i < n; i++) entra(s, i + 1, ['rodrigo', 'charles', 'isa'][i]); const Z = etapa(id).zonas, r = Z.findIndex(z => z.reto); s.zh = (1 << r) - 1; s.a.forEach((p, i) => { p.x = (Z[r].x0 + 40 - i * 30) * 100; p.ho = 3000 + i * 2200; }); return s; };
test('cada etapa a lo ancho tiene su momento, distinto, y tres chapas doradas', () => {
  assert.equal(new Set(ANCHAS.map(E => E.zonas.find(z => z.reto)?.reto.k)).size, ANCHAS.length);
  for (const E of ANCHAS) { assert.deepEqual(E.oros.map(q => q.k), ['aire', 'barril', 'reto'], E.id); const b = E.oros[1]; assert.ok(E.enemigos.some(e => e.k === 'barril' && e.x === b.x && e.y === b.y), `${E.id}: la dorada está dentro de un barril que existe`); }
});
test('la máquina sola y en grupo cumple todos los momentos', () => {
  for (const E of ANCHAS) for (const n of [1, 3]) { const s = enMomento(E.id, n), m = s.a.map((_, i) => mente(i + 3)); let ok = 0; for (let t = 0; t < 9000 && !ok; t++) { const L = []; paso(s, s.a.map((p, i) => piensaCabro(s, p.pid, m[i], !i)), L); ok = L.some(e => e.t === 'cumplido'); } assert.ok(ok, `${E.id} con ${n}`); }
});
test('las doradas: en lo alto con un salto doble, al romper el barril y sin caídas', () => {
  for (const E of ANCHAS) {
    const s = crea(E.id, 5, 'normal'); entra(s, 1, 'charles'); s.fase = 'juega'; s.zh = 7; const p = s.a[0], [aire, barril] = E.oros;
    Object.assign(p, { x: aire.x * 100, ho: aire.y * 100, inv: 9999 }); for (let i = 0; i < 20; i++) paso(s, [0], []); assert.equal(s.oro & 1, 0, `${E.id}: desde el suelo no`);
    for (let i = 0; i < 90; i++) { Object.assign(p, { x: aire.x * 100, ho: aire.y * 100, inv: 9999 }); s.en = []; s.pr = []; paso(s, [i < 14 || i > 17 && i < 30 ? 16 : 0], []); } assert.equal(s.oro & 1, 1, `${E.id}: saltando`);
    Object.assign(p, { x: (barril.x - 200) * 100, ho: 9000, y: 0, inv: 9999 }); for (let i = 0; i < 5; i++) paso(s, [0], []); assert.equal(s.orv & 2, 0); s.en = s.en.filter(e => e.k !== 'barril'); paso(s, [0], []); assert.equal(s.orv & 2, 2, `${E.id}: el barril la suelta`);
    Object.assign(p, { x: barril.x * 100, ho: barril.y * 100 }); paso(s, [0], []); assert.equal(s.oro & 2, 2); s.orv |= 4; p.ki = 0; Object.assign(p, { x: E.oros[2].x * 100, ho: E.oros[2].y * 100, y: 0 }); paso(s, [0], []); assert.equal(s.oro, 7); assert.ok(p.ki >= 9900, 'con las tres, el súper listo');
  }
});
test('si cae alguien durante el momento, no sale la tercera dorada', () => {
  const s = enMomento('paseo2', 2); for (let i = 0; i < 400 && s.zo < 0; i++) paso(s, [2, 2], []); for (let i = 0; i < 60; i++) paso(s, [0, 0], []); Object.assign(s.a[1], { hp: 0, e: 'ko', rev: 400 }); paso(s, [0, 0], []); assert.equal(s.mal, 1); s.rt = 4; paso(s, [0, 0], []); assert.equal(s.orv & 4, 0);
});

// ---------- Los lugares nuevos, sin jefe ----------
test('los lugares nuevos se terminan sin jefe, con su momento propio, y viajan enteros por la red', () => {
  for (const E of SIN_JEFE) for (const n of [1, 5]) {
    assert.ok(E.zonas.at(-1).fin && !E.zonas.some(z => z.jefe), E.id); const b = E.oros[1]; assert.ok(E.enemigos.some(e => e.k === 'barril' && e.x === b.x && e.y === b.y), E.id);
    const s = crea(E.id, 9 + n); ['rodrigo', 'charles', 'carreno', 'isa', 'migue'].slice(0, n).forEach((c, i) => entra(s, i + 1, c)); const m = s.a.map((_, i) => mente(i + 4)); let ok = 0;
    for (let i = 0; i < 60 * 400 && s.fase !== 'fin'; i++) { const L = []; paso(s, s.a.map(p => piensaCabro(s, p.pid, m[p.pid - 1], p.pid === 1)), L); ok ||= L.some(e => e.t === 'cumplido');
      for (const p of [...s.a, ...s.en, ...s.pr]) if (!Number.isInteger(p.ho) || !Number.isInteger(p.x) || !Number.isInteger(p.y) || !Number.isInteger(p.vx)) assert.fail(`${E.id}: ${p.k} con decimales`);
      if (i % 200 === 0) { const c = desempaca(JSON.parse(JSON.stringify(empaca(s)))); for (const k of ['a', 'en', 'pr', 'cs', 'ob', 'rt', 'rq']) assert.deepEqual(c[k], JSON.parse(JSON.stringify(s[k])), `${E.id} ${k}`); } }
    assert.ok(ok, `${E.id}: el momento`); assert.equal(s.fase, 'fin', `${E.id} con ${n}`);
  }
});
test('en la nieve cuesta arrancar y pararse; en el barrio, no', () => {
  const frena = id => { const s = crea(id, 5); entra(s, 1, 'rodrigo'); s.fase = 'juega'; s.zh = 31; s.en = []; const f = s.a[0], mira = b => { s.en = []; s.pr = []; paso(s, [b], []); return f.vx; }; mira(BTN.R); const a = f.vx; for (let i = 0; i < 60; i++) mira(BTN.R); mira(0); return [a, f.vx]; };
  assert.equal(frena('calle')[1], 0); const [a, b] = frena('nieve2'); assert.equal(a, 20); assert.ok(b > 100, `${b}`);
});
test('el cohete alcanza a los que están juntos y el vaso deja un charco en el que resbalan', () => {
  const tira = (k, xs) => { const [s, e] = con('barra'), f = s.a[0]; s.cs = []; s.prox = 1e6; f.x = e.x - 20000; f.ho = 6000; s.en = xs.map((x, i) => ({ ...e, id: 700 + i, x: e.x + x, y: 0, ho: 6000, hp: 900, mx: 900, e: 'mareo', t: 0, inv: 0 })); s.id = 800; s.cs.push({ id: s.id++, k, x: e.x - 9000, y: 6000, vx: 900, vy: 0, e: 3, t: 0, p: f.pid, u: 0, w: 0, ho: 6000 }); return [s, anda(s, 0, 40)]; };
  let [s, L] = tira('cohete', [0, 5000]); assert.ok(s.en.every(e => e.hp < 900)); assert.equal(L.filter(e => e.t === 'rompecosa').length, 1); assert.equal(s.cs.length, 0);
  [s, L] = tira('vaso', [0, 30000]); assert.ok(s.en[0].hp < 900); assert.equal(s.en[1].hp, 900); const c = s.cs.find(q => q.k === 'charco'); assert.ok(c && c.e === 4 && c.y === 0);
  const e = s.en[1]; Object.assign(e, { x: c.x, ho: c.ho, e: 'anda', t: 0, vx: 200, gr: 1 }); s.en = [e]; const M = anda(s, 0, 3); assert.ok(M.some(q => q.t === 'resbala' && q.k === 'charco')); assert.ok(!s.cs.some(q => q.k === 'charco'));
});

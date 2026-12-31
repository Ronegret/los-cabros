import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, copia, empaca, desempaca, CABROS, ETAPAS, ENEMIGOS } from '../shared/aventura/motor.js';
import { EtapaSim, SesionEtapa } from '../shared/aventura/red.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { BTN, CHARACTERS } from '../shared/config.js';
import { Room } from '../shared/room.js';

const nueva = (...c) => { const s = crea('barrio', 5); c.forEach((k, i) => entra(s, i + 1, k)); s.fase = 'juega'; s.log = []; return s; };
const run = (s, n, ...b) => { for (let i = 0; i < n; i++) paso(s, s.a.map((_, j) => (typeof b[j] === 'function' ? b[j](i) : b[j] || 0)), s.log); };
const son = (s, t) => s.log.filter(e => e.t === t);
const pon = (s, k, x, o = {}) => { s.en.push({ id: s.id++, k, x: x * 100, y: 0, vx: 0, vy: 0, f: -1, e: 'dano', t: 0, gr: 1, hp: ENEMIGOS[k].vida, mx: ENEMIGOS[k].vida, hs: 0, st: 400, cx: 0, o: 0, n: 0, gu: ENEMIGOS[k].dura || 0, u: 0, ul: 0, inv: 0, z: 0, q: 0, ...o }); return s.en.at(-1); };
const toca = b => i => (i % 8 < 4 ? b : 0);

test('la cadena de puños alcanza a varios a la vez y los tumba', () => { const s = nueva('rodrigo'), x = s.a[0].x / 100; pon(s, 'croqueta', x + 40); pon(s, 'croqueta', x + 48); run(s, 150, toca(BTN.ATK)); assert.ok(son(s, 'da').length >= 6); assert.equal(new Set(son(s, 'da').map(e => e.q)).size, 2); assert.equal(son(s, 'muere').length, 2); });
test('doble salto, plataformas y bajar de ellas', () => { const s = nueva('rodrigo'); s.zh = 1; s.a[0].x = 220000; run(s, 60, i => (i < 14 || (i > 16 && i < 40) ? BTN.JUMP : 0)); run(s, 40); assert.equal(s.a[0].y, 9200); run(s, 60, i => BTN.D | (i > 2 && i < 6 ? BTN.JUMP : 0)); assert.equal(s.a[0].y, 0); });
test('caer en una zanja quita vida y devuelve a sitio firme', () => { const s = nueva('rodrigo'); s.zh = 1; s.a[0].x = 190000; run(s, 120, i => (i < 60 && !son(s, 'zanja').length ? BTN.R : 0)); assert.equal(son(s, 'zanja').length, 1); assert.ok(s.a[0].hp < CABROS.rodrigo.vida && s.a[0].x < 197000 && s.a[0].y >= 0); });
test('agacharse a tiempo para el golpe; tarde, lo cubre; rodando no toca', () => {
  for (const [b, t] of [[i => (i > 4 ? BTN.D : 0), 'para'], [BTN.D, 'cubre'], [0, 'dale']]) { const s = nueva('rodrigo'); run(s, 60); s.a[0].inv = 0; if (b === BTN.D) run(s, 20, BTN.D); s.log = []; pon(s, 'croqueta', 200, { e: 'ataca', st: 0, vx: -560, vy: 430, gr: 0, x: s.a[0].x + 8000 }); run(s, 24, b); assert.equal(son(s, t).length, 1, t); }
});
test('el súper barre la pantalla y vacía el Ki; los especiales gastan', () => { const s = nueva('charles'); s.a[0].ki = 10000; pon(s, 'croqueta', 260); pon(s, 'jamon', 330); run(s, 160, i => (i < 3 ? BTN.U | BTN.SPEC : 0)); assert.equal(son(s, 'cine').length, 1); assert.equal(son(s, 'muere').length, 1); assert.ok(s.en.every(e => e.k !== 'jamon' || e.hp < 200)); });
test('semilla 100 %, hamburguesa 30 % y el agua resta', () => { for (const [k, a, z] of [['semilla', 4000, 10000], ['burger', 4000, 7000], ['agua', 9000, 6000]]) { const s = nueva('rodrigo'); s.a[0].ki = a; s.ob.push({ id: 99, k, x: s.a[0].x, y: 0, vx: 0, vy: 0, t: 20 }); run(s, 3); assert.equal(s.a[0].ki, z, k); } });
test('un compañero levanta al caído', () => { const s = nueva('rodrigo', 'charles'); Object.assign(s.a[1], { hp: 0, e: 'ko', rev: 480, x: s.a[0].x }); run(s, 110); assert.equal(son(s, 'arriba').length, 1); assert.ok(s.a[1].hp > 0); });
test('si caen todos, se vuelve al último punto y la oleada empieza de nuevo', () => { const s = nueva('rodrigo'); s.cp = 1; s.zh = 3; s.zo = 2; Object.assign(s.a[0], { hp: 0, e: 'ko', x: 560000 }); run(s, 200); assert.equal(son(s, 'otravez').length, 1); assert.equal(s.zo, -1); assert.equal(s.a[0].hp, CABROS.rodrigo.vida); assert.ok(Math.abs(s.a[0].x - 544000) < 200); });
test('todo lo que lanza un cabro es un solo proyectil con sus números', () => { for (const c in CABROS) for (const [k, g] of Object.entries(CABROS[c].golpes)) if (g.tiro) { assert.ok(!g.tiro.varios && g.tiro.k, `${c} ${k}`); for (const q of ['x', 'y', 'vx', 'vy', 'gr', 'r', 'd', 'vida']) assert.equal(typeof g.tiro[q], 'number', `${c} ${k} ${q}`); } });
test('el gato de Isa aturde al enemigo que toca', () => { const s = nueva('isa'), x = s.a[0].x / 100; s.a[0].ki = 10000; pon(s, 'croqueta', x + 110); const h = s.en[0].hp; run(s, 45, i => (i < 3 ? BTN.SPEC : 0)); assert.equal(son(s, 'tira').length, 1); assert.ok(s.en[0].hp < h); assert.equal(s.en[0].e, 'mareo'); });
test('todos los cabros tienen golpes con fin', () => { for (const c in CABROS) for (const [k, g] of Object.entries(CABROS[c].golpes)) { if (!g) assert.fail(`${c} ${k}`); const s = nueva(c); Object.assign(s.a[0], { e: 'golpe', m: k, t: 0, y: g.aire ? 9000 : 0, gr: g.aire ? 0 : 1 }); run(s, 170); assert.notEqual(s.a[0].e, 'golpe', `${c} ${k}`); } });
for (const G of [['rodrigo'], ['charles'], ['rodrigo', 'charles'], ['rodrigo', 'charles', 'migue', 'polonio', 'vegano']]) test(`la etapa se termina con ${G.length}: ${G[0]}`, () => {
  const s = nueva(...G), m = G.map((_, i) => mente(i * 31 + 3)); let n = 0; while (s.fase !== 'fin' && n++ < 60 * 60 * 14) { paso(s, s.a.map((p, i) => piensaCabro(s, p.pid, m[i], i === 0)), s.log); if (n % 600 === 0) s.log = s.log.filter(e => ['otravez', 'zanja', 'ko', 'zona', 'gana'].includes(e.t)); }
  console.log(G.length, 'min', (s.n / 3600).toFixed(1), 'x', s.a[0].x / 100, 'reintentos', son(s, 'otravez').length, 'zanjas', son(s, 'zanja').length, 'chapas', s.ch, 'zona', s.zh); assert.equal(s.fase, 'fin');
});
test('la foto que viaja se reconstruye igual y pesa poco', () => { const s = nueva('rodrigo', 'charles', 'migue', 'polonio', 'vegano'), m = s.a.map((_, i) => mente(i + 2)); for (let i = 0; i < 1500; i++) paso(s, s.a.map((p, j) => piensaCabro(s, p.pid, m[j], j === 0))); const c = desempaca(JSON.parse(JSON.stringify(empaca(s)))), a = copia(s); for (let i = 0; i < 200; i++) { paso(a, [2, 0, 0, 0, 0]); paso(c, [2, 0, 0, 0, 0]); } assert.deepEqual(JSON.parse(JSON.stringify(empaca(c))), JSON.parse(JSON.stringify(empaca(a)))); const kb = JSON.stringify(empaca(s)).length / 1000; console.log('foto KB', kb); assert.ok(kb < 4); });
test('online con retraso: el navegador responde al instante y no se separa del servidor', () => {
  const S = new EtapaSim('barrio', { semilla: 3 }); S.addPlayer(1, 0, 'rodrigo'); S.addPlayer(2, 1, 'charles'); const red = []; let t = 0, salto = 0; const C = [1, 2].map(pid => { const c = new SesionEtapa({ manda: d => red.push([t + 4 + t % 3, () => S.input(pid, d)]), suceso: () => {} }); c.pid = pid; c.m = mente(pid); return c; });
  for (t = 0; t < 60 * 60; t++) { for (const q of red.filter(q => q[0] <= t)) q[1](); for (let i = red.length - 1; i >= 0; i--) if (red[i][0] <= t) red.splice(i, 1); S.step(); if (t % 2 === 0) { const p = S.paquete(); if (p) { const j = JSON.stringify(p); C.forEach(c => red.push([t + 4, () => { const a = c.s?.a.find(q => q.pid === c.pid)?.x; c.llega(JSON.parse(j), c.pid); const b = c.s.a.find(q => q.pid === c.pid).x; if (a !== undefined && Math.abs(a - b) > 1500 && t > 300) salto++; }])); } } for (const c of C) if (c.s) c.tic(piensaCabro(c.s, c.pid, c.m, c.pid === 1)); }
  console.log('correcciones de más de 15 px en un minuto', salto, 'pendientes', C.map(c => c.pend.length), 'x', S.s.a.map(p => p.x / 100 | 0)); assert.ok(salto < 40); assert.ok(C.every(c => c.pend.length < 25));
});
test('en la sala: el compañero de la máquina entra, al acabar se une Toño y solo guarda el Host', async () => {
  const visto = {}, caja = [], abre = () => new Room('X', (id, ev, d) => { (visto[id] ??= {})[ev] = d; }, { save: async (c, d) => { caja.push(JSON.parse(JSON.stringify(d))); return c || 'COD'; } }), r = abre(), tono = CHARACTERS.findIndex(c => c.id === 'tono');
  for (const k of ['a', 'b']) r.join(k, k, k); await r.handle('b', 'ready', true); assert.ok((await r.handle('a', 'mode', 'etapas')).ok); assert.ok(!r.chars().includes(tono)); assert.equal(r.chars().length, 2); await r.handle('a', 'bot', true);
  assert.ok((await r.handle('b', 'start', 'barrio')).error); assert.ok((await r.handle('a', 'start', 'barrio')).ok); assert.equal(r.sim.s.a.length, r.members.length);
  for (let i = 0; i < 200; i++) r.tick(); assert.ok(visto.b.l); Object.assign(r.sim.s, { fase: 'fin', ft: 550 }); for (let i = 0; i < 40; i++) r.tick();
  assert.equal(r.state, 'result'); assert.deepEqual(visto.b.result.unlocked, [tono]); assert.ok(visto.b.result.record); assert.ok(r.chars().includes(tono));
  assert.ok((await r.handle('b', 'save')).error); assert.equal(caja.length, 0); assert.ok((await r.handle('a', 'save')).ok); assert.equal(caja.length, 1);
  const o = abre(); o.restore('COD', caja[0]); o.join('z', 'z', 'z'); await o.handle('z', 'mode', 'etapas'); assert.ok(o.chars().includes(tono)); assert.ok(o.progress.etapas.barrio > 0);
});
test('quien cae sin vida por un bordillo sigue tumbado: se le puede levantar o se vuelve al punto', () => { const s = nueva('rodrigo', 'charles'), a = s.a[0]; Object.assign(a, { hp: 0, e: 'tirado', t: 2, y: 9000, gr: 0, vy: 0 }); s.a[1].x = a.x + 90000; run(s, 60); assert.equal(a.e, 'ko'); });
test('la máquina sigue a las personas y, si se queda muy atrás, cae del cielo a su lado', () => { const S = new EtapaSim('barrio', { semilla: 3 }); S.addPlayer(1, 0, 'rodrigo'); S.addPlayer(2, 1, 'charles', true); S.addPlayer(3, 2, 'migue', true); S.s.fase = 'juega'; S.s.zh = 1023; S.s.en = []; S.s.ev = S.s.ev2 = -1; S.s.a[0].x = 340000; for (let i = 0; i < 260; i++) { S.s.en = []; S.input(1, [i + 1, 0]); S.step(); } assert.ok(S.s.a.slice(1).every(f => Math.abs(f.x - S.s.a[0].x) < 30000)); });
test('a quien se le corta la conexión lo lleva la máquina, y al volver manda otra vez', () => { const S = new EtapaSim('barrio', { semilla: 3 }); S.addPlayer(1, 0, 'rodrigo'); S.addPlayer(2, 1, 'charles'); S.s.fase = 'juega'; S.s.zh = 1023; S.s.ev = S.s.ev2 = -1; let n = 0; const va = (k, dos) => { for (let i = 0; i < k; i++) { S.s.en = []; n++; S.input(1, [n, BTN.R]); if (dos !== null) S.input(2, [n, dos]); S.step(); } }; va(60, 0); const x = S.s.a[1].x; va(60, null); assert.equal(S.s.a[1].x, x); va(240, null); assert.ok(S.s.a[1].x > x + 20000); va(30, 0); const y = S.s.a[1].x; va(20, 0); assert.equal(S.s.a[1].x, y); });
const limpia = (s, x) => { s.en = []; s.zh = 15; s.a[0].x = x * 100; s.a[0].y = 0; s.a[0].inv = 0; };
test('El Carreño pelea con lo suyo: el selfi aturde a los que pilla y los electrodos sueltan la descarga', () => {
  assert.ok(!CABROS.carreno.provisional);
  const prueba = b => { const s = nueva('carreno'); limpia(s, 300); const L = [350, 372, 420].map(x => pon(s, 'croqueta', x)); let mareo = 0; const g = new Set(); run(s, 60, i => { for (const e of L) if (e.e === 'mareo') mareo |= 1 << L.indexOf(e); g.add(s.a[0].m); return i < 4 ? b : 0; }); return { mareo, g, L }; };
  const a = prueba(BTN.SPEC), b = prueba(BTN.SPEC | BTN.R); assert.equal(a.mareo, 7); assert.ok(b.g.has('chispa')); assert.ok(b.L.every(e => e.hp < e.mx));
});

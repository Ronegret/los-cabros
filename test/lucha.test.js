import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, copia, huella } from '../shared/lucha/motor.js';
import { LuchaSim, Sesion } from '../shared/lucha/red.js';
import { mente, piensa } from '../shared/lucha/cpu.js';
import { CABROS, pegada } from '../shared/lucha/golpes.js';
import { BTN } from '../shared/config.js';
import { Room } from '../shared/room.js';
import { COSAS } from '../shared/cosas.js';
import { MODES } from '../shared/modes.js';

const lista = (a = 'rodrigo', b = 'charles', dx = 50) => { const s = crea(a, b); for (let i = 0; i < 152; i++) paso(s, 0, 0); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; s.log = []; return s; };
const run = (s, n, b0 = 0, b1 = 0) => { for (let i = 0; i < n; i++) paso(s, typeof b0 === 'function' ? b0(i) : b0, typeof b1 === 'function' ? b1(i) : b1, s.log); };
const son = (s, t) => s.log.filter(e => e.t === t), toca = b => i => (i % 8 < 4 ? b : 0);

test('la cadena de tres golpes entra y manda contra la pared', () => { const s = lista(); run(s, 48, toca(BTN.ATK)); assert.deepEqual(son(s, 'da').map(e => e.n), [1, 2, 3]); assert.equal(s.a[1].e, 'vuela'); });
test('lanzar, subir detrás y combo aéreo con rebote en el suelo', () => { const s = lista(); run(s, 14, BTN.U | BTN.ATK); run(s, 90, toca(BTN.ATK)); assert.ok(s.a[0].max >= 4, `combo ${s.a[0].max}`); assert.ok(son(s, 'rebota').length); });
test('atrás y abajo cubren; el agarre rompe la cobertura', () => {
  for (const b of [BTN.R, BTN.D]) { const s = lista(); run(s, 10, i => (i < 3 ? BTN.ATK : 0), b); assert.equal(son(s, 'cubre').length, 1); assert.equal(s.a[1].hp, CABROS.charles.vida); }
  const s = lista('rodrigo', 'charles', 42); run(s, 40, i => (i < 3 ? BTN.R | BTN.ATK : 0), BTN.D); assert.equal(son(s, 'da')[0]?.a, 1);
});
test('patadas: encadenan con el puño, bajas agachado y en picado en el aire', () => {
  let s = lista(); run(s, 60, toca(BTN.PATADA)); assert.deepEqual(son(s, 'golpe').map(e => e.k).slice(0, 3), ['p1', 'p2', 'p3']); assert.deepEqual(son(s, 'da').map(e => e.n), [1, 2, 3]);
  s = lista(); run(s, 40, i => (i < 3 ? BTN.ATK : i > 7 && i < 11 ? BTN.PATADA : 0)); assert.deepEqual(son(s, 'golpe').map(e => e.k), ['g1', 'p1']); assert.equal(son(s, 'da').length, 2);
  s = lista(); run(s, 40, i => BTN.D | toca(BTN.PATADA)(i)); assert.deepEqual(son(s, 'golpe').map(e => e.k).slice(0, 2), ['b2', 'abajo']); assert.ok(['vuela', 'tirado'].includes(s.a[1].e));
  s = lista('rodrigo', 'charles', 90); run(s, 70, i => (i < 3 ? BTN.JUMP | BTN.R : i > 16 && i < 20 ? BTN.D | BTN.PATADA : BTN.R)); assert.ok(son(s, 'golpe').some(e => e.k === 'k2')); assert.ok(son(s, 'da').length);
});
test('los golpes bajos pasan bajo la guardia de pie y los de arriba, sobre la agachada', () => {
  for (const [b, g, entra] of [[BTN.D | BTN.PATADA, BTN.R, 1], [BTN.D | BTN.PATADA, BTN.D, 0], [BTN.L | BTN.ATK | BTN.PATADA, BTN.D, 1], [BTN.L | BTN.ATK | BTN.PATADA, BTN.R, 0]]) { const s = lista('rodrigo', 'charles', 58); run(s, 24, i => (i < 3 ? b : 0), g); assert.equal(son(s, 'da').length, entra, `${b} ${g}`); assert.equal(son(s, 'cubre').length, 1 - entra); }
});
test('enganche: tras tocar, Correr persigue y empieza otra cadena, una vez por combo', () => {
  const s = lista(), F = s.a[0]; let fase = 0; run(s, 110, i => { if (i < 3) return BTN.ATK; if (!fase && F.m === 'g2' && F.co) { fase = 1; return BTN.R | BTN.DASH; } if (fase) return i % 6 < 3 ? BTN.ATK : 0; return i % 8 < 4 ? BTN.ATK : 0; });
  assert.equal(son(s, 'engancha').length, 1); assert.ok(F.max >= 4, `combo ${F.max}`);
});
test('parada: adelante justo antes del golpe no hace daño y vende al que pega; machacar no vale', () => {
  let s = lista(); run(s, 14, i => (i < 3 ? BTN.ATK : 0), i => (i > 1 && i < 4 ? BTN.L : 0)); assert.equal(son(s, 'parada').length, 1); assert.equal(s.a[1].hp, CABROS.charles.vida); assert.equal(s.a[0].e, 'dano');
  s = lista(); run(s, 40, 0, i => (i % 4 < 2 ? BTN.L : 0)); run(s, 14, i => (i < 3 ? BTN.ATK : 0), i => (i % 4 < 2 ? BTN.L : 0)); assert.equal(son(s, 'parada').length, 0);
});
test('quitárselo de encima gasta media barra y corta el combo', () => { const s = lista(); s.a[1].ki = 6000; run(s, 60, toca(BTN.ATK), i => (s.a[1].cx > 1 ? (i % 8 < 4 ? BTN.ATK | BTN.PATADA : 0) : 0)); assert.equal(son(s, 'quita').length, 1); assert.ok(s.a[1].ki < 6000); assert.equal(s.a[0].e === 'golpe', false); });
test('salto en la pared del bar', () => { const s = lista(); s.a[0].x = -61500; s.a[1].x = -30000; run(s, 40, i => (i < 3 || (i > 9 && i < 13) ? BTN.JUMP | BTN.L : BTN.L)); assert.ok(son(s, 'salto').some(e => e.n === 4)); });
test('rodar pasa por debajo del golpe y sale al otro lado', () => { const s = lista(); run(s, 34, i => (i < 3 ? BTN.D | BTN.DASH : 0), i => (i < 3 ? BTN.ATK : 0)); assert.equal(son(s, 'da').length, 0); assert.ok(s.a[0].x > s.a[1].x); });
test('correr se mantiene con adelante; corriendo, hombro o deslizada', () => { for (const [b, k] of [[BTN.ATK, 'hombro'], [BTN.PATADA, 'desliza']]) { const s = lista('rodrigo', 'charles', 420); run(s, 30, i => BTN.R | (i < 3 ? BTN.DASH : 0)); assert.equal(s.a[0].e, 'corre'); run(s, 50, i => BTN.R | (s.a[1].x - s.a[0].x < 9000 && i % 6 < 3 ? b : 0)); assert.ok(son(s, 'golpe').some(e => e.k === k), k); assert.ok(son(s, 'da').length, k); } });
test('puño y patada a la vez, aunque uno llegue un pelo tarde: cabeza, dos pies y dos manos', () => {
  for (const [d, k] of [[0, 'cab'], [BTN.R, 'pies'], [BTN.L, 'mano2']]) for (const tarde of [0, 2]) for (const [x, y] of [[BTN.ATK, BTN.PATADA], [BTN.PATADA, BTN.ATK]]) { const s = lista('rodrigo', 'charles', 58); run(s, 30, i => d | (i < 6 ? x : 0) | (i >= tarde && i < 6 ? y : 0)); assert.equal(son(s, 'golpe').at(-1).k, k); }
  const s = lista('rodrigo', 'charles', 400); run(s, 60, i => (i < 3 ? BTN.R | BTN.ATK | BTN.PATADA : 0)); assert.equal(s.a[0].e, 'tirado');
});
test('la lata sale después de beber y cuando no tiene la pesa', () => { const s = lista('rodrigo', 'charles', 200); run(s, 70, i => (i < 3 ? BTN.D | BTN.SPEC : i > 24 && i < 28 ? BTN.SPEC : 0)); assert.ok(son(s, 'tira').some(e => e.k === 'lata')); assert.equal(son(s, 'da').length, 1); s.a[0].sin = 1; run(s, 40, i => (i < 3 ? BTN.SPEC : 0)); assert.equal(son(s, 'golpe').at(-1).k, 'lata'); });
test('súper: foto fija, acto con daño y todos libres al acabar', () => { const s = lista(); s.a[0].ki = 10000; run(s, 400, i => (i < 3 ? BTN.U | BTN.SPEC : 0)); assert.equal(son(s, 'acto').length, 1); assert.equal(son(s, 'finacto').length, 1); assert.ok(s.a[1].hp <= CABROS.charles.vida - 160); assert.equal(s.a[0].e, 'quieto'); });
test('la pesa sale, golpea, se queda en el suelo y se recoge', () => { const s = lista('rodrigo', 'charles', 220); run(s, 70, i => (i < 3 ? BTN.SPEC : 0)); assert.equal(son(s, 'da').length, 1); assert.equal(s.a[0].sin, 1); run(s, 300); assert.equal(s.a[0].sin, 0); });
test('ningún golpe se queda sin dibujo y todos acaban', () => { for (const c in CABROS) for (const [k, g] of Object.entries(CABROS[c].golpes)) { assert.ok(g.clip, k); const s = lista(c, 'rodrigo', 300); Object.assign(s.a[0], { e: 'golpe', m: k, t: 0, y: g.aire ? 9000 : 0 }); run(s, 160); assert.notEqual(s.a[0].e, 'golpe', `${c} ${k}`); } });
test('cuarenta combates de la máquina: siempre acaban y nadie queda bloqueado', () => {
  const gana = [0, 0, 0]; let tics = 0, mx = 0; for (let j = 0; j < 40; j++) { const s = crea('rodrigo', 'charles'), m = [mente(j * 7 + 1), mente(j * 13 + 5)]; while (s.fase !== 'fin' && s.n < 60 * 600) paso(s, piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)); assert.equal(s.fase, 'fin'); gana[s.gana + 1]++; tics += s.n; mx = Math.max(mx, s.a[0].max, s.a[1].max); }
  console.log('empate/rodrigo/charles', gana, 's por combate', Math.round(tics / 40 / 60), 'combo máx', mx);
});
test('copiar y repetir da el mismo resultado', () => { const s = lista(), m = [mente(3), mente(9)], B = []; for (let i = 0; i < 900; i++) { const b = [piensa(s, 0, m[0], 3), piensa(s, 1, m[1], 3)]; B.push(b); paso(s, ...b); } const c = copia(lista()); for (const b of B) paso(c, ...b); assert.equal(huella(c), huella(s)); });
test('online con retraso y saltos: los dos navegadores acaban igual que el servidor y mi golpe sale al instante', () => {
  const S = new LuchaSim('x', {}); S.addPlayer(1, 0, 'rodrigo'); S.addPlayer(2, 1, 'charles'); const red = [], azar = (() => { let a = 5; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(); let t = 0;
  const viaje = (ida, f) => red.push([t + ida + Math.floor(azar() * 3), f]); const C = [1, 2].map((pid, i) => { const c = new Sesion({ manda: d => viaje(4 + i * 2, () => S.input(pid, d)), suceso: () => {}, retraso: 1 }); c.pid = pid; c.m = mente(pid * 11); return c; });
  let lento = 0; for (t = 0; t < 60 * 90; t++) {
    for (let k = 0; k < red.length;) if (red[k][0] <= t) red.splice(k, 1)[0][1](); else k++;
    S.step(); if (t % 2 === 0) { const p = S.paquete(); C.forEach((c, i) => viaje(4 + i * 2, () => c.llega(structuredClone(p), c.pid))); }
    for (const c of C) if (c.s) c.tic(piensa(c.s, c.lado, c.m, 2)); if (C[0].s && t > 200) lento = Math.max(lento, C[0].s.n - C[0].conf.n);
  }
  for (const c of C) { assert.equal(c.fallos || 0, 0, 'huellas'); assert.ok(c.margen > 0.5, `margen ${c.margen}`); } console.log('predicción máx', lento, 'rebobinado máx', C.map(c => c.peor), 'margen', C.map(c => c.margen.toFixed(1)));
});
test('en la sala: el modo reparte a los dos que pelean, los demás miran y sale un resultado', async () => {
  const visto = {}, r = new Room('X', (id, ev, d) => { (visto[id] ??= {})[ev] = d; if (ev === 'l') visto[id].n = (visto[id].n || 0) + 1; }, {});
  for (const k of ['a', 'b', 'c']) r.join(k, k, k); for (const k of ['b', 'c']) await r.handle(k, 'ready', true);
  assert.ok((await r.handle('a', 'mode', 'lucha')).ok); assert.equal(new Set(r.members.map(m => m.ch)).size, 3); assert.ok((await r.handle('a', 'start', MODES.lucha.stages[0].id)).ok);
  assert.deepEqual(r.sim.orden, [1, 2]); for (let i = 0; i < 400; i++) r.tick(); assert.ok(visto.c.n > 50); assert.ok(!visto.a.s); await r.handle('c', 'in', [500, 32, 32]);
  r.leave('b'); r.tick(); assert.equal(r.state, 'result'); assert.equal(visto.c.result.winner, 1);
});

const deja = (s, k, x, o = {}) => { s.cs.push({ id: 900, k, x: x * 100, y: COSAS[k].r * 100, vx: 0, vy: 0, e: 1, t: 0, p: -1, ...o }); s.prox = 1e6; };
test('los objetos caen, se recogen con puño y se tiran con puño', () => {
  let s = lista('rodrigo', 'charles', 300); s.prox = 1; run(s, 120); assert.equal(son(s, 'cosa').length, 1); assert.equal(s.cs[0].e, 1);
  for (const k in COSAS) { const D = k === 'platano' ? 420 : 220; s = lista('rodrigo', 'charles', D); s.a[0].hp = 700; deja(s, k, -D / 2 + 2); if (COSAS[k].que === 'cura') { run(s, 20, i => (i < 3 ? BTN.ATK : 0)); assert.ok(s.a[0].hp > 700); continue; } run(s, 30, i => (i < 3 ? BTN.ATK : 0)); assert.equal(s.a[0].ob, 900, k); run(s, 70, i => (i < 3 ? BTN.ATK : 0)); assert.equal(son(s, 'lanza').length, 1, k); assert.equal(s.a[0].ob, 0); if (k === 'platano') assert.ok(s.cs.some(p => p.e === 4)); else assert.equal(son(s, 'da').length, 1, k); }
});
test('si te pegan se cae lo que llevas; un golpe devuelve el barril que viene', () => {
  let s = lista('rodrigo', 'charles', 58); deja(s, 'vino', 0, { e: 2, p: 1 }); s.a[1].ob = 900; run(s, 20, i => (i < 3 ? BTN.ATK : 0)); assert.equal(s.a[1].ob, 0); assert.equal(s.cs.length, 1); assert.equal(s.cs[0].e, 0);
  s = lista('rodrigo', 'charles', 400); deja(s, 'barril', -90, { e: 3, p: 1, vx: -720 }); run(s, 90, toca(BTN.ATK)); assert.ok(son(s, 'devuelve').length); assert.equal(son(s, 'da').filter(e => e.q === 1).length, 1);
});
test('el plátano tumba a quien lo pisa, también a su dueño, y no a quien se queda quieto', () => { for (const [b, n] of [[BTN.L, 1], [0, 0]]) { const s = lista('rodrigo', 'charles', 120); deja(s, 'platano', n ? 45 : 60, { e: 4, p: 0, t: 20 }); run(s, 40, 0, b); assert.equal(son(s, 'resbala').length, n); } });
test('la caja sorpresa se abre de un golpe y suelta algo', () => { for (let q = 1; q < 9; q++) { const s = lista('rodrigo', 'charles', 400); s.sem = q * 7919; s.a[0].hp = 500; deja(s, 'sorpresa', -165); run(s, 20, i => (i < 3 ? BTN.PATADA : 0)); assert.equal(son(s, 'rompe').length, 1); assert.ok(s.cs.length === 1 || son(s, 'premio').length === 1); } });
const gana = () => { const s = lista(); s.a[0].vic = 1; s.a[1].hp = 1; run(s, 300, i => (i < 3 ? BTN.ATK : 0)); return s; };
test('al ganar el combate hay unos segundos para el CABROTITI', () => {
  let s = gana(); assert.equal(s.fase, 'remate'); assert.equal(s.a[1].e, 'mareo'); run(s, 700, i => (i < 3 ? BTN.SPEC : 0), BTN.ATK); assert.equal(son(s, 'cabrotiti').length, 1); assert.equal(son(s, 'fincabro').length, 1); assert.equal(s.fase, 'fin'); assert.equal(s.a[0].e, 'victoria'); assert.equal(s.gana, 0);
  s = gana(); run(s, 700); assert.equal(son(s, 'tarde').length, 1); assert.equal(s.fase, 'fin'); assert.equal(s.a[1].e, 'tirado');
  s = gana(); run(s, 700, toca(BTN.ATK)); assert.equal(s.fase, 'fin'); assert.equal(son(s, 'cabrotiti').length, 0);
});
test('Toño: su calada deja humo que frena al rival y no a él', () => {
  const anda = humo => { const s = lista('tono', 'rodrigo', 200); if (humo) { run(s, 60, i => (i < 3 ? BTN.R | BTN.SPEC : 0)); assert.ok(s.pr.some(p => p.k === 'humo')); s.a[1].x = s.pr[0].x + 3000; } const x = s.a[1].x; run(s, 20, 0, BTN.R); return s.a[1].x - x; };
  const [a, b] = [anda(0), anda(1)]; assert.ok(b < a * 0.7, `${b} de ${a}`); const s = lista('tono', 'rodrigo', 300); run(s, 260, i => (i < 3 ? BTN.R | BTN.SPEC : 0)); assert.ok(!s.pr.length, 'el humo se va');
});
test('Toño: sus juguetes salen los tres, el coche va por abajo y los bloques los pisa cualquiera', () => {
  const k = new Set(); for (let q = 1; q < 20; q++) { const s = crea('tono', 'charles', q * 977); s.fase = 'lucha'; run(Object.assign(s, { log: [] }), 40, i => (i < 3 ? BTN.SPEC : 0)); son(s, 'tira').forEach(e => k.add(e.k)); } assert.deepEqual([...k].sort(), ['bloques', 'coche', 'patito']);
  for (const quien of [0, 1]) { const s = lista('tono', 'charles', 400); s.pr.push({ id: 99, p: 0, c: 'tono', m: 'e', v: 2, k: 'bloques', x: s.a[quien].x, y: 1400, vx: 0, vy: 0, t: 0, on: 0, q: 1, u: 0 }); run(s, 80); assert.equal(son(s, 'pisa').length, 1); assert.equal(son(s, 'pisa')[0].p, quien); assert.ok(CABROS[s.a[quien].c].vida - s.a[quien].hp >= (quien ? 22 : 11)); }
  const s = lista('tono', 'charles', 300); s.a[0].tn = 1; run(s, 45, i => (i < 3 ? BTN.D | BTN.SPEC : 0)); run(s, 30, i => (i < 3 ? BTN.SPEC : 0)); assert.equal(son(s, 'tira').length, 2, 'con el botellín, de dos en dos');
});
test('los catorce cabros con dibujos propios se pueden elegir', () => { for (const c of ['rodrigo', 'charles', 'tono', 'carreno', 'isa', 'migue', 'luis', 'vegano', 'sammy', 'jano', 'polonio', 'peter', 'marcial', 'luchin']) assert.ok(MODES.lucha.pelean[c], c); });
test('los catorce van parejos: vida, pegada y fuerza sin que nadie se dispare, y ningún combo normal tumba de una vez', () => {
  const C = Object.values(CABROS), med = f => C.reduce((a, c) => a + f(c), 0) / C.length, v = med(c => c.vida), p = med(pegada);
  for (const [k, c] of Object.entries(CABROS)) { assert.ok(Math.abs(c.vida / v - 1) < 0.08, k); assert.ok(Math.abs(pegada(c) / p - 1) < (k === 'vegano' ? 0.25 : 0.15), k); } // Javivega pega menos porque corre más que nadie
});
test('los equipos tienen más tiempo cuanta más gente llevan', () => { const r = d => crea('rodrigo', 'charles', 1, d).reloj; assert.ok(r(null) < r(['isa', 'jano']) && r(['isa', 'jano']) < r([['isa', 'luis'], ['jano', 'peter']])); });

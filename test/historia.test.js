import test from 'node:test';
import assert from 'node:assert/strict';
import { HistoriaSim, camino, PELEAS, SITIOS } from '../shared/lucha/historia.js';
import { LuchaSim, Sesion } from '../shared/lucha/red.js';
import { LISTOS, CABROS } from '../shared/lucha/golpes.js';
import { crea, paso, huella, copia } from '../shared/lucha/motor.js';
import { BTN, CHARACTERS } from '../shared/config.js';
import { MODES } from '../shared/modes.js';
import { Room } from '../shared/room.js';

const ix = id => CHARACTERS.findIndex(c => c.id === id);
const H = o => { const S = new HistoriaSim('bar', { semilla: 5, ...o }); S.nivel = o?.nivel || 1; S.addPlayer(1, 0, 'rodrigo', false); S.addPlayer(2, 1, 'charles', true); return S; };
const acaba = (S, g) => { S.input(1, 'S'); S.step(); const s = S.sim.s; Object.assign(s, { fase: 'fin', ft: 240, gana: g }); S.step(); };

test('cada cabro tiene su camino: ocho peleas, sin repetir rival, con el suyo antes del jefe', () => {
  const V = new Set(); for (const c of Object.keys(LISTOS)) { const P = camino(c); assert.equal(P.length, PELEAS); assert.deepEqual(P.map(p => p.l), SITIOS); assert.equal(new Set(P.slice(0, 7).map(p => p.c)).size, 7); assert.ok(!P.slice(0, 7).some(p => p.c === c)); assert.equal(P[7].c, c); assert.ok(P[6].rival && P[7].jefe); assert.ok(SITIOS.every(l => MODES.lucha.stages.some(e => e.id === l))); V.add(P.map(p => p.c).join()); } assert.equal(V.size, Object.keys(LISTOS).length);
});
test('la historia espera a que sigas, repite si pierdes, sube de nivel y acaba con el jefe', () => {
  const S = H(); for (let i = 0; i < 50; i++) S.step(); assert.equal(S.ticks, 0); assert.ok(S.paquete().t.x); const n0 = S.sim.nivel;
  acaba(S, 1); assert.equal(S.i, 0); assert.equal(S.pierde, 1); assert.equal(S.estado().paso, 'pierde'); assert.equal(S.estado().j, 1);
  for (let i = 0; i < PELEAS; i++) { assert.equal(S.rival.ch, ix(S.P[i].c)); if (i === 7) { assert.equal(S.rival.mote, 'Tu Deuda'); assert.ok(S.sim.nivel > n0); S.input(1, 'S'); S.step(); assert.equal(S.sim.s.a[1].ag, 130); assert.ok(S.sim.s.a[1].ki >= 5000); } acaba(S, 0); }
  assert.ok(S.done); const r = S.result(); assert.equal(r.winner, 1); assert.equal(r.extra.logro, 1); assert.equal(r.extra.cuenta, 50);
});
test('se sigue por la pelea guardada', () => { const S = H({ desde: 5 }); assert.equal(S.i, 5); assert.equal(S.sitio, 'terraza'); });
test('Aguante: la vida pasa de una pelea a otra y se acaba al perder', () => {
  const S = H({ tipo: 'aguante' }); S.input(1, 'S'); S.step(); S.sim.s.a[0].hp = 200; Object.assign(S.sim.s, { fase: 'fin', ft: 240, gana: 0 }); S.step(); assert.equal(S.vida, 200 + Math.round(CABROS.rodrigo.vida * 0.3)); S.input(1, 'S'); S.step(); assert.equal(S.sim.s.a[0].hp, S.vida);
  for (let i = 0; i < 6; i++) acaba(S, 0); assert.ok(S.sim.nivel > 1); acaba(S, 1); assert.ok(S.done); assert.equal(S.result().extra.ganadas, 7);
});
test('equipos de tres: entran los tres, y hasta que no caen todos no se pierde', () => {
  const s = crea('rodrigo', 'charles', 3, [['isa', 'luis'], ['jano', 'peter']]); s.fase = 'lucha'; const van = new Set();
  for (let n = 0; n < 4000 && s.fase === 'lucha'; n++) { van.add(s.a[1].c); if (n % 300 === 299) s.a[1].hp = 0; paso(s, 0, 0); } assert.deepEqual([...van].sort(), ['charles', 'jano', 'peter']); assert.equal(s.gana, 0);
});
test('con tres, el relevo va rotando y el que espera se recupera', () => {
  const s = crea('rodrigo', 'charles', 3, [['isa', 'luis'], ['jano', 'peter']]); s.fase = 'lucha'; s.a[0].hp = 300; const L = []; for (let n = 0; n < 1500; n++) { const c = s.a[0].c; if (L.at(-1) !== c) L.push(c); paso(s, n % 320 < 20 ? BTN.COMPA : 0, 0); } assert.deepEqual(L.slice(0, 4), ['rodrigo', 'isa', 'luis', 'rodrigo']); const q = copia(s); assert.equal(huella(q), huella(s));
});
test('dos contra dos: al dar el relevo manda el otro jugador, y su navegador sigue igual que el servidor', () => {
  const S = new LuchaSim('bar', { semilla: 4, dos: true, parejas: 1 }), G = ['rodrigo', 'charles', 'isa', 'jano']; G.forEach((c, i) => S.addPlayer(i + 1, ix(c), c, i > 1)); S.step(); assert.deepEqual(S.lados.map(l => l.map(p => p.id)), [[1, 2], [3, 4]]);
  const mal = [], C = [1, 2].map(pid => new Sesion({ manda: m => S.input(pid, m), suceso() {} })); let cambio = 0;
  for (let n = 0; n < 1600; n++) { S.step(); const m = S.paquete(); C.forEach((c, i) => { c.llega(JSON.parse(JSON.stringify(m)), i + 1); c.tic(S.s.a[0].c === G[i] && S.s.eq[0].rc <= 0 && n % 60 < 25 ? BTN.COMPA : 0); if (c.fallos) mal.push(n); }); if (S.orden[0] === 2) cambio = 1; assert.equal(S.players.get(S.orden[0]).c, S.s.a[0].c); if (S.done) break; }
  assert.ok(cambio); assert.deepEqual(mal, []); S.removePlayer(2); assert.ok(!S.done);
});
test('en la sala: historia para uno, equipo elegido y dos contra dos con cuatro', async () => {
  const got = [], R = new Room('SOLO', (_, e, d) => got.push([e, d])); R.join('a', 'Ana', 't'); await R.handle('a', 'bot', {}); await R.handle('a', 'mode', 'lucha'); await R.handle('a', 'doble', 'historia'); R.botLevel = 1;
  assert.ok((await R.handle('a', 'start', 'playa:2')).ok); assert.equal(R.levelId, 'club'); for (let i = 0; i < 100; i++) R.tick(); assert.ok(got.some(([e, d]) => e === 'l' && d.t?.i === 2)); await R.handle('a', 'in', 'S'); for (let i = 0; i < 20; i++) R.tick(); assert.ok(R.sim.sim.s);
  Object.assign(R.sim.sim.s, { fase: 'fin', ft: 240, gana: 0 }); R.tick(); assert.equal(R.levelId, 'playanoche'); assert.equal(R.members[1].ch, R.sim.rival.ch);
  await R.handle('a', 'lobby', 'modo'); await R.handle('a', 'doble', 'tres'); await R.handle('a', 'equipo', { eq: ['isa', 'luis', 'nadie'] }); await R.handle('a', 'start', 'bar'); for (let i = 0; i < 300; i++) R.tick(); assert.equal(R.sim.s.eq[0].c, CHARACTERS[R.members[0].ch].id === 'isa' ? 'luis' : 'isa'); assert.ok(R.sim.s.eq[0].z);
  await R.handle('a', 'lobby', 'modo'); await R.handle('a', 'doble', 'dos'); assert.ok((await R.handle('a', 'start', 'bar')).error); for (let i = 0; i < 2; i++) await R.handle('a', 'bot', {}); assert.ok((await R.handle('a', 'start', 'bar')).ok); for (let i = 0; i < 300; i++) R.tick(); assert.equal(R.sim.lados.flat().length, 4);
  R.join('b', 'Blas', 'u'); await R.handle('a', 'lobby', 'modo'); assert.ok((await R.handle('a', 'doble', 'historia')).error);
});

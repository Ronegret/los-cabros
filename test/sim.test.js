import test from 'node:test';
import assert from 'node:assert/strict';
import { Sim } from '../shared/sim.js';
import { LEVELS } from '../shared/levels.js';
import { BTN, ENEMIES } from '../shared/config.js';
import { stepPlayer, newPlayer, MOVE_KEYS } from '../shared/physics.js';
import { botInput } from './bot.js';

const seeded = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
const mk = (id = '1-1', o = {}) => { const s = new Sim(id, { rng: seeded(7), ...o }); s.addPlayer(1, 0); s.enemies = []; return s; };
const run = (s, n, btn = 0, w = 1, id = 1) => { const p = s.players.get(id); for (let i = 0; i < n; i++) { p.seq = (p.seq || 0) + 1; s.input(id, [[p.seq, btn, w]]); s.step(); } return p; };

test('WASD mueve y espacio salta; el doble salto gasta Ki', () => {
  const s = mk(); let p = run(s, 60); const x = p.x;
  run(s, 30, BTN.R); assert.ok(p.x > x + 90);
  run(s, 20, BTN.JUMP); assert.ok(p.y < 14 * 48 - 60); assert.equal(p.ki, 100);
  run(s, 2); run(s, 1, BTN.JUMP); assert.equal(p.ki, 95);
});
test('semilla 100 %, hamburguesa +30 %, agua resta Ki y quita la borrachera', () => {
  const s = mk(), p = run(s, 1);
  p.ki = 10; s.consume(p, 'burger', 0, 0); assert.equal(p.ki, 40);
  s.consume(p, 'semilla', 0, 0); assert.equal(p.ki, 100);
  p.fx = [5, 5, 5, 5]; s.consume(p, 'agua', 0, 0); assert.equal(p.ki, 70); assert.deepEqual(p.fx, [0, 0, 0, 0]);
});
test('el alcohol reparte los cuatro efectos al azar', () => {
  const s = mk(), p = run(s, 1), seen = new Set();
  for (let i = 0; i < 80; i++) { p.fx = [0, 0, 0, 0]; s.consume(p, 'chupito', 0, 0); seen.add(p.fx.findIndex(v => v > 0)); }
  assert.equal(seen.size, 4);
});
test('solo se daña a los amigos con el efecto «mal beber»', () => {
  const s = mk(), p = run(s, 60); const q = s.addPlayer(2, 1); q.x = p.x + 40; q.y = p.y; q.inv = 0; q.st = 0;
  run(s, 1, BTN.ATK); assert.equal(q.hp, q.mx);
  p.fx[3] = 5; p.cd = 0; q.inv = 0; run(s, 1, BTN.ATK); assert.ok(q.hp < q.mx);
});
test('sin Ki el arma cambia a puños', () => {
  const s = mk(), p = run(s, 5); p.ki = 0; run(s, 1, BTN.ATK);
  assert.equal(s.events.findLast(e => e.t === 'fire').w, 0);
});
test('el bate devuelve proyectiles', () => {
  const s = mk(), p = run(s, 60); const b = s.shoot('maletin', p.x + 50, p.y - 50, -300, 0, { dmg: 10 });
  run(s, 1, BTN.ATK); assert.equal(b.own, 1); assert.ok(b.vx > 0);
});
test('la predicción del cliente reproduce exactamente al servidor, también borracho', () => {
  const s = mk('1-2'); s.taken.fill(true); const p = run(s, 60); p.fx = [6, 6, 6, 0];
  const c = structuredClone(Object.fromEntries([...MOVE_KEYS, 'fx', 'ch'].map(k => [k, p[k]])));
  const r = seeded(3); let btn = 0;
  for (let i = 0; i < 240; i++) { if (i % 9 === 0) btn = Math.floor(r() * 256) & ~BTN.ATK; run(s, 1, btn); stepPlayer(c, btn, 1, s.weapons, s.level.solids, s.bounds()); }
  assert.ok(Math.abs(c.x - p.x) < 0.01 && Math.abs(c.y - p.y) < 0.01);
});
test('enviar entradas más rápido no acelera al jugador', () => {
  const a = mk(), b = mk(); run(a, 120, BTN.R);
  const q = b.players.get(1); let n = 0;
  for (let i = 0; i < 120; i++) { b.input(1, [[++n, BTN.R, 1], [++n, BTN.R, 1], [++n, BTN.R, 1]]); b.step(); }
  assert.ok(q.x < a.players.get(1).x + 110, `${q.x} vs ${a.players.get(1).x}`);
});
for (const l of LEVELS) test(`nivel ${l.id} se puede terminar`, () => {
  const s = new Sim(l.id, { weapons: [0, 1], rng: seeded(11) }); const p = s.addPlayer(1, 0); let i = 0;
  // Se prueba el recorrido y el jefe, no la habilidad del bot: vida y Ki se rellenan
  for (; i < 60 * 240 && !s.done; i++) { p.hp = p.mx; p.ki = Math.max(p.ki, 50); p.fx = [0, 0, 0, 0]; s.input(1, [[i + 1, botInput(s, p), 1]]); s.step(); if (i % 60 === 0) s.snapshot(); assert.ok(Number.isFinite(p.x)); }
  assert.ok(s.done, `atascado en casilla ${(p.x / 48).toFixed(1)}, ${(p.y / 48).toFixed(1)} jefe ${s.enemies.find(e => ENEMIES[e.k].boss)?.hp}`);
  console.log(l.id, Math.round(i / 60) + 's');
});
test('todos los elementos del nivel son alcanzables en altura y están dentro del mapa', () => {
  for (const l of LEVELS) for (const i of l.items) {
    assert.ok(i.x > 0 && i.x < l.width, l.id);
    const below = l.solids.filter(s => !s.hazard && i.x > s.x - 200 && i.x < s.x + s.w + 200 && s.y > i.y - 30).map(s => s.y - i.y);
    assert.ok(below.length && Math.min(...below) < 230, `${l.id} ${i.k} casilla ${i.x / 48}, ${i.y / 48}`);
    assert.ok(!l.solids.some(s => !s.one && !s.hazard && i.x > s.x && i.x < s.x + s.w && i.y > s.y && i.y < s.y + s.h), `${l.id} ${i.k} enterrado en ${i.x / 48}`);
  }
});
import { CHARACTERS } from '../shared/config.js';
test('los 12 especiales hacen algo y gastan Ki', () => {
  assert.equal(CHARACTERS.length, 12);
  CHARACTERS.forEach((c, ch) => {
    const s = new Sim('1-1', { rng: seeded(5) }); s.addPlayer(1, ch); s.enemies = []; const p = run(s, 60); p.hp -= 30; const hp = p.hp;
    const e = s.spawn('jubilado', p.x + 70, p.y); e.hp = e.mx = 500; run(s, 1, BTN.SPEC); run(s, 2); assert.ok(p.ki < 100, c.id); run(s, 80);
    assert.ok(e.hp < 500 || p.hp > hp, `${c.id} no hace daño`);
  });
});

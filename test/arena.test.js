import test from 'node:test';
import assert from 'node:assert/strict';
import { ArenaSim, ARENA, ARENAS, STAGES, arenaLevel, think } from '../shared/arena.js';
import { BTN, CHARACTERS, KI_MAX, RULES } from '../shared/config.js';
import { stepPlayer, MOVE_KEYS } from '../shared/physics.js';

const seeded = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
const seq = new WeakMap();
// Avanza n tics; btns = { pid: botones } o función (sim, p) => [botones, arma]
function run(s, n, btns = {}) {
  for (let i = 0; i < n; i++) {
    const k = (seq.get(s) || 0) + 1; seq.set(s, k);
    for (const p of s.players.values()) { const r = typeof btns === 'function' ? btns(s, p) : [btns[p.id] || 0, 1]; s.input(p.id, [[k, ...r]]); }
    s.step();
  }
}
// Combate ya empezado, sin lluvia de objetos salvo que se pida
function mk(chs = [0, 0], { stage = 'terraza', seed = 1, rain = false } = {}) {
  const s = new ArenaSim(stage, { rng: seeded(seed) });
  chs.forEach((c, i) => s.addPlayer(i + 1, c));
  if (!rain) s.nextDrop = Infinity;
  run(s, ARENA.countdown * 60 + 1);
  return s;
}
const P = (s, id) => s.players.get(id);
const evs = (s, t) => s.events.filter(e => e.t === t);
const speed = p => Math.hypot(p.vx, p.vy);
const kill = (s, id) => { const p = P(s, id); p.inv = 0; p.x = s.level.blast.x1 + 5; run(s, 1); };
const cpu = lvl => (s, p) => think(s, p, lvl);

test('escenarios: forma de nivel, 5 salidas con suelo y sitio para salir', () => {
  assert.equal(STAGES.length, 4);
  assert.deepEqual([...new Set(STAGES.map(s => s.world))].sort(), [0, 1, 2]);
  for (const l of ARENAS) {
    assert.equal(arenaLevel(l.id), l); assert.equal(l.spawns.length, 5);
    for (const p of l.spawns) {
      assert.ok(l.solids.some(s => !s.one && s.y === p.y && p.x > s.x && p.x < s.x + s.w), `${l.id} salida sin suelo`);
      assert.ok(!l.solids.some(s => !s.one && p.x + 17 > s.x && p.x - 17 < s.x + s.w && p.y > s.y && p.y - 74 < s.y + s.h), `${l.id} salida enterrada`);
    }
    assert.ok(l.bounds[0] < l.blast.x0 && l.bounds[1] > l.blast.x1);
    for (const x of [24, l.width - 24]) assert.ok(!l.solids.some(s => x > s.x && x < s.x + s.w), 'debe haber vacío a los lados');
  }
});

test('la cuenta atrás de 3 s bloquea el control y luego se juega', () => {
  const s = new ArenaSim('terraza', { rng: seeded(1) }); s.addPlayer(1, 0); s.addPlayer(2, 1); const x = P(s, 1).x;
  assert.equal(s.snapshot().v.cd, 3);
  run(s, 170, { 1: BTN.R | BTN.ATK });
  assert.equal(P(s, 1).x, x); assert.equal(P(s, 2).pct, 0);
  run(s, 12); assert.equal(s.snapshot().v.cd, 0); run(s, 30, { 1: BTN.R }); assert.ok(P(s, 1).x > x + 50);
});

test('los golpes suben el porcentaje, no bajan la vida, y empujan y aturden cada vez más', () => {
  const s = mk(), q = P(s, 2), v = [], st = [];
  for (const pct of [0, 50, 100, 150]) { Object.assign(q, { pct, inv: 0, dash: 0, stun: 0 }); s.strike(P(s, 1), q, 24, 420, -280); assert.ok(q.pct > pct); v.push(speed(q)); st.push(q.stun); }
  for (let i = 1; i < 4; i++) { assert.ok(v[i] > v[i - 1] * 1.2, v.join()); assert.ok(st[i] > st[i - 1]); }
  assert.equal(q.hp, q.mx);
  Object.assign(q, { pct: 900, inv: 0, stun: 0 }); s.strike(P(s, 1), q, 24, 420, -280);
  assert.ok(q.stun <= ARENA.stunMax && speed(q) <= ARENA.maxV + 1);
});

test('el peso cuenta: Charles vuela menos que El Vegano', () => {
  const s = mk([0, 1, 5]); for (const id of [2, 3]) { P(s, id).inv = 0; P(s, id).pct = 80; s.strike(P(s, 1), P(s, id), 24, 420, -280); }
  assert.ok(speed(P(s, 2)) < speed(P(s, 3)) * 0.9);
});

test('encadenar golpes aturde cada vez menos', () => {
  const s = mk(), q = P(s, 2), st = [];
  for (let i = 0; i < 4; i++) { q.inv = 0; q.pct = 60; s.strike(P(s, 1), q, 20, 300, -200); st.push(q.stun); }
  assert.ok(st[3] < st[0] * 0.7);
});

test('el esquive es invulnerable, también al aturdimiento de Sammy', () => {
  const s = mk([11, 0]), p = P(s, 1), q = P(s, 2); q.x = p.x + 40; q.y = p.y; q.inv = 0; q.dash = 0.1;
  s.area(p, p.x, p.y - 44, 125, 16, 160, -160, 1.3);
  assert.equal(q.pct, 0); assert.equal(q.stun, 0);
  q.dash = 0; s.area(p, p.x, p.y - 44, 125, 16, 160, -160, 1.3); assert.ok(q.pct > 0 && q.stun > 0.5);
});

test('salir de la zona cuesta una vida por los cuatro lados y se reaparece arriba con Ki 60', () => {
  const s = mk(), b = s.level.blast, q = P(s, 2);
  for (const [i, at] of [{ x: b.x0 - 5 }, { x: b.x1 + 5 }, { y: b.y0 - 5 }, { y: b.y1 + 5 }].entries()) {
    q.lives = 3; q.pct = 77; q.ki = 5; q.vx = q.vy = 0; Object.assign(q, at); run(s, 1);
    assert.equal(q.lives, 2, `lado ${i}`); assert.equal(q.st, 1);
    run(s, 61);
    assert.equal(q.st, 0); assert.equal(q.pct, 0); assert.ok(q.inv > 1.5); assert.ok(Math.abs(q.ki - 60) < 1); assert.ok(q.y < 480);
    run(s, 90);
  }
});

test('andando se puede salir del escenario: los límites no lo impiden', () => {
  const s = mk(); run(s, 240, { 1: BTN.L }); assert.ok(P(s, 1).lives < 3);
});

test('el KO se atribuye al último que golpeó en 6 s, y no después', () => {
  const s = mk([0, 0, 0]);
  s.strike(P(s, 1), P(s, 2), 10, 100, -100); P(s, 2).inv = 0; s.strike(P(s, 3), P(s, 2), 10, 100, -100);
  kill(s, 2); assert.equal(P(s, 3).stats.kills, 1); assert.equal(P(s, 1).stats.kills, 0); assert.equal(evs(s, 'ko').at(-1).by, 3);
  run(s, 200); P(s, 2).inv = 0; s.strike(P(s, 1), P(s, 2), 1, 1, -1); run(s, 6 * 60 + 5); kill(s, 2);
  assert.equal(P(s, 1).stats.kills, 0); assert.equal(evs(s, 'ko').at(-1).by, 0); assert.equal(P(s, 2).stats.deaths, 2);
});

test('tres KO eliminan, sigue en la instantánea con st=2 y hay 3 s de margen', () => {
  const s = mk(), q = P(s, 2);
  for (let i = 0; i < 3; i++) { kill(s, 2); if (i < 2) run(s, 65); }
  assert.equal(q.st, 2); assert.equal(s.done, false);
  const n = s.snapshot(), o = n.p.find(p => p.id === 2);
  assert.equal(o.s, 2); assert.equal(o.u.lives, 0); assert.deepEqual(n.v, { t: n.v.t, cd: 0, over: true, win: 1 });
  const { x, y } = q; run(s, 100, { 2: BTN.R | BTN.JUMP }); assert.deepEqual([q.x, q.y], [x, y]); assert.equal(s.done, false);
  run(s, 85); assert.equal(s.done, true);
  const r = s.result(); assert.equal(r.winner, 1); assert.deepEqual(r.rows.map(x => x.pid), [1, 2]); assert.equal(r.rows[1].deaths, 3);
});

test('al acabar el tiempo deciden las vidas y luego el porcentaje; empate exacto, sin ganador', () => {
  for (const [a, b, win] of [[{ lives: 1, pct: 0 }, { lives: 2, pct: 90 }, 2], [{ lives: 2, pct: 20 }, { lives: 2, pct: 90 }, 1], [{ lives: 2, pct: 5 }, { lives: 2, pct: 5 }, null]]) {
    const s = mk(); Object.assign(P(s, 1), a); Object.assign(P(s, 2), b);
    s.tick = (ARENA.time + ARENA.countdown) * 60 - 2; run(s, 3);
    assert.equal(s.snapshot().v.t, 0); assert.equal(s.win, win); run(s, 181); assert.ok(s.done);
  }
});

test('KO simultáneo de los dos últimos: termina y desempata el porcentaje', () => {
  const s = mk(); for (const id of [1, 2]) Object.assign(P(s, id), { lives: 1, pct: id * 40, y: 5000 });
  run(s, 1); assert.equal(s.win, 1); run(s, 181); assert.ok(s.done);
});

test('las desconexiones no bloquean el final', () => {
  const s = mk([0, 1, 2]); s.removePlayer(3); run(s, 5); assert.equal(s.overAt, 0);
  s.removePlayer(1); run(s, 1); assert.equal(s.win, 2); run(s, 181); assert.ok(s.done);
  const e = mk(); e.removePlayer(1); e.removePlayer(2); run(e, 185); assert.ok(e.done); assert.equal(e.result().winner, null);
  // Se va mientras espera para reaparecer y con un golpe suyo pendiente
  const w = mk([0, 1, 2]); w.strike(P(w, 1), P(w, 2), 5, 10, -10); kill(w, 1); w.removePlayer(1); kill(w, 2); assert.equal(evs(w, 'ko').at(-1).by, 0);
  // Volver a entrar no devuelve vidas
  P(w, 3).lives = 2; w.removePlayer(3); w.addPlayer(3, 2); assert.equal(P(w, 3).lives, 2);
});

test('lanzado: recupera doble salto y un mínimo de Ki', () => {
  const s = mk(), q = P(s, 2); Object.assign(q, { jmp: 2, ki: 0, pct: 90, inv: 0, dcd: 0.5 });
  s.strike(P(s, 1), q, 24, 420, -280);
  assert.equal(q.jmp, 1); assert.equal(q.ki, ARENA.launchKi); assert.equal(q.dcd, 0);
});

test('todos los personajes vuelven solos desde fuera del escenario', () => {
  for (const l of ARENAS) CHARACTERS.forEach((c, ch) => {
    const s = mk([ch, 0], { stage: l.id }), p = P(s, 1), edge = Math.min(...l.solids.filter(q => !q.one).map(q => q.x));
    P(s, 2).inv = 1e9; Object.assign(p, { x: edge - 150, y: 560, vx: -350, vy: -100, gr: 0, jmp: 1, ki: ARENA.launchKi, stun: 0.2, pb: 0 });
    let ok = false; for (let i = 0; i < 200 && !ok; i++) { run(s, 1, (z, q) => (q.id === 1 ? think(z, q, 3) : [0, 1])); ok = !!p.gr; }
    assert.ok(ok && p.lives === 3, `${c.id} en ${l.id}`);
  });
});

test('objetos: caen del cielo, la hamburguesa cura 15 puntos y el alcohol sube el porcentaje', () => {
  const s = mk([0, 0], { rain: true }), p = P(s, 1); let n = 0; const seen = new Set();
  for (let i = 0; i < 60 * 60; i++) { s.players.forEach(q => { q.inv = 9; }); run(s, 1); n += evs(s, 'cae').length; s.drops.forEach(d => seen.add(d.k)); s.events = []; if (i % 200 === 0) s.drops = []; }
  assert.ok(n >= 9 && n <= 21, `${n} objetos en un minuto`); assert.ok(seen.size >= 5);
  p.pct = 40; p.ki = KI_MAX; assert.ok(s.consume(p, 'burger', 0, 0)); assert.equal(p.pct, 25); assert.equal(p.hp, p.mx);
  p.pct = 0; p.ki = KI_MAX; assert.equal(s.consume(p, 'burger', 0, 0), false);
  assert.ok(s.consume(p, 'cerveza', 0, 0)); assert.equal(p.pct, 3); assert.equal(p.hp, p.mx);
  p.ki = 10; assert.ok(s.consume(p, 'semilla', 0, 0)); assert.equal(p.ki, KI_MAX);
});

test('las armas son de cada uno y tienen usos limitados', () => {
  const s = mk(), p = P(s, 1), q = P(s, 2);
  for (const [w, uses] of [[2, 4], [3, 3], [4, 6]]) {
    s.consume(p, 'w' + w, 0, 0); assert.deepEqual(p.weps, [0, 1, w]); assert.deepEqual(q.weps, [0, 1]); assert.deepEqual(s.weapons, [0, 1]);
    assert.equal(s.consume(p, 'w' + w, 0, 0), false, 'con el cargador lleno no se gasta otra');
    s.events = []; let n = 0;
    for (let i = 0; i < 60 * 9 && p.weps.includes(w); i++) { p.ki = 100; p.x = 600; q.inv = 9; run(s, 1, (z, r) => [r.id === 1 ? BTN.ATK : 0, w]); s.shots = []; n += evs(s, 'fire').filter(e => e.w === w).length; s.events = []; }
    assert.equal(n, uses); assert.deepEqual(p.weps, [0, 1]); assert.equal(p.w, 1);
  }
  s.consume(p, 'w3', 0, 0); const u = s.snapshot().p[0].u;
  assert.deepEqual(Object.keys(u), ['pct', 'lives', 'weps', 'ammo', 'ko', 'tr', 'e']); assert.equal(u.ammo[3], 3);
  kill(s, 1); assert.deepEqual(p.weps, [0, 1]);
});

test('el cliente predice igual con u.weps, level.bounds y las reglas del modo', () => {
  const s = mk([0, 0], { stage: 'cinta' }), p = P(s, 1); P(s, 2).inv = 1e9; s.consume(p, 'w4', 0, 0);
  const c = structuredClone(Object.fromEntries([...MOVE_KEYS, 'fx', 'ch'].map(k => [k, p[k]]))), weps = s.snapshot().p[0].u.weps, r = seeded(4); let btn = 0;
  for (let i = 0; i < 150 && p.st === 0; i++) {
    if (i % 9 === 0) btn = Math.floor(r() * 256) & ~(BTN.ATK | BTN.SPEC);
    run(s, 1, (z, q) => [q.id === 1 ? btn : 0, 4]); if (p.st === 0) stepPlayer(c, btn, 4, weps, s.level.solids, s.level.bounds, RULES.arena);
  }
  assert.ok(Math.abs(c.x - p.x) < 0.01 && Math.abs(c.y - p.y) < 0.01); assert.equal(c.w, 4);
});

test('los 12 especiales y súper suben la cuenta del rival o lo dejan aturdido', () => {
  CHARACTERS.forEach((c, ch) => { for (const up of [0, BTN.U]) {
    const s = mk([ch, 0]), p = P(s, 1), q = P(s, 2); p.x = 600; q.x = 665; p.face = 1; p.ki = 100;
    run(s, 1, { 1: BTN.SPEC | up }); let par = 0; for (let i = 0; i < 150; i++) { run(s, 1); par = Math.max(par, q.stun); } assert.ok(q.pct > 0 || q.lives < 3 || par > 0.4, `${c.id} ${up ? 'súper' : ''}`); assert.ok(p.ki < 100);
  } });
});

for (const { id } of STAGES) test(`CPU contra CPU termina en ${id} con 2 a 5 jugadores`, () => {
  for (const n of [2, 3, 4, 5]) for (const lvl of [1, 2, 3]) {
    const s = new ArenaSim(id, { rng: seeded(n * 10 + lvl) }); for (let i = 0; i < n; i++) s.addPlayer(i + 1, (i * 5 + lvl) % 12);
    for (let i = 0; i < 60 * 250 && !s.done; i++) { run(s, 1, cpu(lvl)); if (i % 60 === 0) s.snapshot(); for (const p of s.players.values()) assert.ok(Number.isFinite(p.x + p.y + p.vx + p.vy + p.pct)); }
    assert.ok(s.done); assert.ok(s.result().winner); assert.equal(s.result().rows.length, n);
  }
});

test('la dificultad se nota: el nivel 3 gana casi siempre al 1', () => {
  let w = 0;
  for (let i = 0; i < 12; i++) {
    const s = new ArenaSim(STAGES[i % 4].id, { rng: seeded(i + 50) }), hard = 1 + (i % 2); s.addPlayer(1, i); s.addPlayer(2, i);
    while (!s.done) { run(s, 1, (z, p) => think(z, p, p.id === hard ? 3 : 1)); s.events = []; }
    if (s.win === hard) w++;
  }
  assert.ok(w >= 10, `${w}/12`);
});

test('nadie se queda atrapado: al quinto golpe seguido hay medio segundo para escapar', () => {
  const s = mk(), q = P(s, 2); q.inv = 0;
  for (let i = 0; i < 5; i++) { assert.ok(q.inv < 0.2); q.inv = 0; s.strike(P(s, 1), q, 5, 100, -100); }
  assert.ok(q.inv >= 0.5);
});

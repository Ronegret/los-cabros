import test from 'node:test';
import assert from 'node:assert/strict';
import { DuelSim, DUELO, STAGES, stageLevel, think } from '../shared/duel.js';
import { BTN, CHARACTERS, TICK, MAX_PLAYERS } from '../shared/config.js';

const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
const mk = (chs = [0, 1], stage = STAGES[0].id) => { const s = new DuelSim(stage, { rng: rng(9) }); s.log = []; chs.forEach((c, i) => s.addPlayer(i + 1, c)); return s; };
// btns: { pid: botones }. Cada tic manda una entrada a cada persona.
const tick = (s, btns = {}) => { s.n = (s.n || 0) + 1; for (const p of s.players.values()) s.input(p.id, [[s.n, btns[p.id] || 0, 1]]); s.step(); s.log.push(...s.events); s.events = []; };
const run = (s, n, btns) => { for (let i = 0; i < n; i++) tick(s, btns); };
const until = (s, f, max = 60 * 400) => { let i = 0; while (!f() && i++ < max) tick(s); assert.ok(f(), 'no ha llegado a tiempo'); };
const fight = (s, gap = 70) => { until(s, () => s.phase === 'fight'); const a = s.players.get(s.a), b = s.players.get(s.b); a.x = 14 * 48 - gap / 2; b.x = a.x + gap; run(s, 2); return [a, b]; };
const kill = (s, id) => { const q = s.players.get(id), p = s.rival(q); q.hp = 1; q.inv = q.dash = q.blk = 0; s.strike(p, q, 50, 100, -100); };
const has = (s, t) => s.log.filter(e => e.t === t);

test('cuenta atrás de 3 s sin control y luego se lucha', () => {
  const s = mk(); run(s, 1); const p = s.players.get(1), x = p.x;
  assert.equal(s.snapshot().v.phase, 'cd'); assert.equal(s.snapshot().v.cd, 3);
  run(s, 170, { 1: BTN.R }); assert.equal(p.x, x);
  run(s, 30, { 1: BTN.R }); assert.equal(s.phase, 'fight'); assert.ok(p.x > x + 20);
});
test('bloquear mirando al golpe reduce el daño al 15 %, no aturde y gasta Ki', () => {
  const s = mk([0, 1]), [a, b] = fight(s); run(s, 2, { 2: BTN.D }); const ki = b.ki;
  a.cd = 0; tick(s, { 1: BTN.ATK, 2: BTN.D }); const chip = b.mx - b.hp;
  assert.ok(chip > 0 && chip < 6, `desgaste ${chip}`); assert.equal(b.stun, 0); assert.ok(b.ki < ki); assert.equal(has(s, 'block').length, 1);
  // De espaldas no hay bloqueo que valga
  b.face = 1; a.combo = 0; b.x = a.x + 70; b.blk = 1; s.strike(a, b, 24, 100, 0); assert.ok(b.stun > 0); assert.ok(b.mx - b.hp > chip + 15);
});
test('el desgaste no mata y con Ki 0 se rompe la guardia', () => {
  const s = mk(), [a, b] = fight(s); run(s, 2, { 2: BTN.D }); b.hp = 1; b.ki = 5;
  s.strike(a, b, 24, 100, 0); assert.equal(b.hp, 1); assert.equal(b.st, 0);
  assert.ok(Math.abs(b.stun - DUELO.rotura) < 1e-9); assert.equal(s.events.filter(e => e.t === 'guard').length, 1);
});
test('la cadena de tres golpes pide ritmo; mantener pulsado no encadena', () => {
  const s = mk(), [a, b] = fight(s);
  for (let i = 0; i < 50 && has(s, 'golpe').length < 3; i++) tick(s, { 1: i % 6 < 3 ? BTN.ATK : 0 });
  assert.deepEqual(has(s, 'golpe').map(e => e.k), ['uno', 'dos', 'tres']); assert.equal(a.combo, 3); assert.ok(Math.abs(b.vx) > 500 && b.vy < 0);
  const h = mk(); fight(h, 400); run(h, 100, { 1: BTN.ATK });
  assert.deepEqual([...new Set(has(h, 'golpe').slice(1).map(e => e.k))], ['suelto']);
});
test('W + ataque lanza, otro golpe sube detrás, el combo aéreo se encadena solo y remata contra el suelo', () => {
  const s = mk(), [a, b] = fight(s); tick(s, { 1: BTN.U | BTN.ATK });
  assert.equal(has(s, 'launch').length, 1); assert.ok(b.vy < -600); assert.ok(a.hs > 5 && b.hs > 5, 'el lanzamiento para a los dos'); const y0 = a.y;
  for (let i = 0; i < 110 && !has(s, 'rebota').length; i++) tick(s, { 1: i % 6 < 3 ? BTN.ATK : 0 });
  assert.ok(has(s, 'jump').some(e => e.n === 4), 'sube detrás'); assert.ok(a.stats.maxCombo >= 5, `combo ${a.stats.maxCombo}`);
  assert.ok(has(s, 'golpe').some(e => e.k === 'aire3') && has(s, 'golpe').some(e => e.k === 'remate'), has(s, 'golpe').map(e => e.k).join());
  assert.equal(has(s, 'rebota').length, 1); assert.ok(b.vy < 0 && y0 > 0, 'rebota y se puede seguir');
});
test('el parón guarda lo que pulsas y un golpe acertado se cancela en especial y en súper', () => {
  const s = mk([5, 1]), [a, b] = fight(s, 60); a.ki = 50; tick(s, { 1: BTN.ATK }); assert.ok(a.hs > 0 && a.can > 0); const x = b.x;
  tick(s, { 1: BTN.SPEC }); assert.equal(b.x, x); assert.equal(has(s, 'spec').length, 0); run(s, 8); assert.equal(has(s, 'spec').length, 1, 'sale al soltarse el parón');
  a.ki = 100; s.normal = null; s.con({}, () => s.strike(a, b, 10, 50, 0)); assert.equal(a.cat, 2); const h = b.hp;
  tick(s, { 1: BTN.U | BTN.SPEC }); run(s, 14); assert.ok(has(s, 'spec').some(e => e.h)); assert.ok(s.pausa > 10 && b.hs > 0, 'todo se para con el súper'); const t = s.until - s.tick;
  run(s, 5); assert.equal(s.until - s.tick, t, 'el reloj también'); run(s, 260); assert.ok(b.hp < h); assert.ok(a.pb === 0);
});
test('rebote en la pared una vez por combo, choque de proyectiles y ayuda del compañero', () => {
  const s = mk(), [a, b] = fight(s); b.x = 1180; a.x = 1120; b.stun = 0.8; b.mur = 1; b.vx = 700; a.combo = 1; run(s, 12);
  assert.equal(has(s, 'muro').length, 1); assert.ok(b.vx < 0);
  const t = mk(), [c, d] = fight(t, 200); t.colega(c); assert.ok(c.as > 12); run(t, 70); assert.equal(has(t, 'colega').length, 1); assert.ok(c.stats.maxCombo >= 3 && d.hp < d.mx);
  t.colega(c); run(t, 1); assert.equal(has(t, 'colega').length, 1, 'hay que esperar');
  const u = mk(), [e] = fight(u, 300), base = { k: 'nota', t: 0, g: 0, hits: {}, vx: 0, vy: 0, r: 12, life: 1, dmg: 5, kx: 0, ky: 0 }; u.players.get(1).inv = u.players.get(2).inv = 2;
  u.shots.push({ ...base, id: 901, own: 1, x: e.x + 150, y: e.y - 200, vx: 60 }, { ...base, id: 902, own: 2, x: e.x + 160, y: e.y - 200, vx: -60 }); run(u, 3); assert.equal(has(u, 'choque').length, 1);
});
test('el daño escala hasta el mínimo y el combo tiene salida garantizada', () => {
  const s = mk(), [a, b] = fight(s), d = []; b.hp = b.mx = 900;
  for (let i = 0; i < DUELO.topeGolpes; i++) { const hp = b.hp; s.strike(a, b, 40, 10, 0); d.push(hp - b.hp); }
  assert.ok(d.at(-1) < d[0] * 0.25 && d.at(-1) >= d[0] * 0.15, d.join()); assert.ok(b.inv > 0.9); assert.equal(a.combo, 0);
  const hp = b.hp; s.strike(a, b, 40, 10, 0); assert.equal(b.hp, hp);
  // También por tiempo
  const t = mk(), [c, e] = fight(t); let i = 0;
  for (; i < 900 && !has(t, 'salida').length; i++) { if (i % 24 === 0) t.strike(c, e, 1, 10, 0); tick(t); }
  assert.ok(has(t, 'salida').length === 1 && i < 60 * 7.5);
});
test('el Ki sube al golpear y al recibir, y el súper gasta la barra', () => {
  const s = mk(), [a, b] = fight(s), ka = a.ki, kb = b.ki; s.strike(a, b, 24, 100, 0); assert.ok(a.ki > ka && b.ki > kb);
  a.ki = 100; b.stun = 0; const hp = b.hp; tick(s, { 1: BTN.U | BTN.SPEC }); assert.ok(a.ki < 15); assert.equal(has(s, 'spec')[0].h, 1); run(s, 100); assert.equal(has(s, 'acto').length, 1); run(s, 150); assert.equal(has(s, 'finacto').length, 1); assert.ok(b.hp < hp);
});
test('el súper se puede cubrir o esquivar, y si acierta encadena los golpes de su acto', () => {
  const c = mk(), [a, b] = fight(c, 120); a.ki = b.ki = 100; const h = b.hp; tick(c, { 1: BTN.U | BTN.SPEC }); run(c, 100, { 2: BTN.D });
  assert.equal(has(c, 'falla')[0]?.c, 1); assert.equal(has(c, 'acto').length, 0); assert.ok(b.hp < h && b.hp > h - 70 && b.ki < 70);
  const l = mk(), [d, e] = fight(l, 500); d.ki = 100; const h2 = e.hp; tick(l, { 1: BTN.U | BTN.SPEC }); run(l, 100); assert.equal(has(l, 'falla').length, 1); assert.equal(e.hp, h2);
  const s = mk(), [p, q] = fight(s, 120); p.ki = 100; const h3 = q.hp; tick(s, { 1: BTN.U | BTN.SPEC }); run(s, 260); assert.ok(p.stats.maxCombo >= 4); assert.ok(h3 - q.hp > 100 && h3 - q.hp < 190, `daño ${h3 - q.hp}`);
});
test('al mejor de tres: KO, perfecto, celebración, recolocación y final', () => {
  const s = mk(); fight(s); kill(s, 2); tick(s);
  assert.equal(s.phase, 'ko'); assert.equal(s.winR, 1); assert.deepEqual([has(s, 'ko')[0].p, has(s, 'ko')[0].w], [2, 1]); assert.equal(has(s, 'perfect').length, 1);
  until(s, () => s.phase === 'cd', 160); const b = s.players.get(2); assert.equal(b.hp, b.mx); assert.equal(b.st, 0); assert.equal(s.round, 2);
  fight(s); kill(s, 1); fight(s); assert.equal(s.round, 3); kill(s, 2);
  assert.equal(s.phase, 'end'); assert.equal(s.done, false); until(s, () => s.done, 300);
  const r = s.result(); assert.equal(r.winner, 1); assert.deepEqual(r.rows.map(q => [q.pid, q.wins, q.rounds]), [[1, 1, 2], [2, 0, 1]]);
});
test('se acaba el tiempo: gana quien tiene más % de vida', () => {
  const s = mk([5, 1]); const [a, b] = fight(s, 500); a.hp = a.mx * 0.8; b.hp = b.mx * 0.7; assert.ok(b.hp > a.hp);
  run(s, DUELO.ronda * TICK); assert.equal(s.winR, 1); assert.equal(has(s, 'tiempo').length, 1); assert.equal(has(s, 'chupito').length, 1);
});
test('con tres, quien gana se queda y la sesión acaba cuando el resto ha perdido', () => {
  const s = mk([0, 1, 2]); fight(s);
  assert.equal(s.players.get(3).st, 2); assert.deepEqual(s.snapshot().v.queue, [3]);
  for (let i = 0; i < 2; i++) { fight(s); kill(s, 1); } // gana el 2
  until(s, () => s.phase === 'cd'); assert.deepEqual([s.a, s.b], [2, 3]); assert.equal(s.players.get(1).st, 2);
  for (let i = 0; i < 2; i++) { fight(s); kill(s, 2); } // gana el 3: empate a uno, manda el campeón actual
  until(s, () => s.done); assert.equal(s.result().winner, 3); assert.deepEqual(s.snapshot().v.score, { 1: 0, 2: 1, 3: 1 });
});
test('desconectarse es perder el combate y nunca bloquea la sesión', () => {
  const s = mk([0, 1, 2]); fight(s); s.removePlayer(1); assert.equal(s.phase, 'end'); assert.equal(s.winR, 2);
  until(s, () => s.phase === 'cd', 300); assert.deepEqual([s.a, s.b], [2, 3]);
  s.removePlayer(3); until(s, () => s.done, 300); assert.equal(s.result().winner, 2);
  // Se van en cualquier momento, también el campeón celebrando o todos a la vez
  for (let seed = 0; seed < 60; seed++) {
    const r = rng(seed), m = mk([0, 1, 2, 3, 4]); let left = [1, 2, 3, 4, 5];
    for (let i = 0; i < 60 * 900 && !m.done; i++) {
      if (r() < 0.004 && left.length) { const id = left.splice(Math.floor(r() * left.length), 1)[0]; m.removePlayer(id); }
      if (m.phase === 'fight' && r() < 0.01) kill(m, r() < 0.5 ? m.a : m.b);
      tick(m); if (i % 3 === 0) JSON.stringify(m.snapshot());
    }
    assert.ok(m.done, `semilla ${seed} bloqueada`); const w = m.result().winner; assert.ok(w === null ? !left.length : left.includes(w));
  }
  const solo = mk([0]); until(solo, () => solo.done, 200); assert.equal(solo.result().winner, 1);
});
test('quien entra tarde va a la cola', () => {
  const s = mk(); fight(s); s.addPlayer(3, 4); assert.equal(s.players.get(3).st, 2); assert.deepEqual(s.line, [3]);
});
test('forma de la instantánea y escenarios', () => {
  const s = mk([0, 1, 2, 3, 4]); assert.equal(s.players.size, MAX_PLAYERS); run(s, 5); const n = s.snapshot();
  assert.deepEqual(Object.keys(n.p[0].u).sort(), ['act', 'as', 'combo', 'e', 'sub', 'tr', 'wins']);
  assert.deepEqual(Object.keys(n.v).sort(), ['a', 'b', 'cd', 'phase', 'queue', 'round', 'score', 't', 'winR']);
  assert.deepEqual(STAGES.map(q => q.world), [0, 1, 2]); for (const q of STAGES) assert.equal(stageLevel(q.id).id, q.id);
});
test('CPU contra CPU: 198 combates con los 12 personajes, duración y equilibrio', () => {
  const W = Array(12).fill(0), G = Array(12).fill(0), dur = []; let n = 0;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    const s = new DuelSim(STAGES[n % 3].id, { rng: rng(1000 + n) }); const o = n++ % 2 ? [i, j] : [j, i]; o.forEach((c, k) => s.addPlayer(k + 1, c));
    let t = 0, t0 = 0;
    while (!s.done && t < 60 * 230) {
      t++; for (const p of s.players.values()) s.input(p.id, [[t, ...think(s, p, r + 1)]]); s.step();
      for (const e of s.events) { if (e.t === 'lucha') t0 = t; if (e.t === 'ko' || e.t === 'tiempo') dur.push((t - t0) / 60); } s.events = [];
      for (const p of s.players.values()) assert.ok(Number.isFinite(p.x + p.y + p.hp + p.ki) && p.x > 150 && p.x < 1200);
    }
    assert.ok(s.done, 'combate sin final'); G[i]++; G[j]++; W[o[s.result().winner - 1]]++;
  }
  dur.sort((a, b) => a - b); const med = dur[dur.length >> 1]; assert.ok(med > 25 && med < 45, `mediana ${med}`);
  // 33 combates por personaje: margen ancho; el ajuste fino se hizo con miles
  W.forEach((w, i) => assert.ok(w / G[i] > 0.2 && w / G[i] < 0.8, `${CHARACTERS[i].id} ${w}/${G[i]}`));
  console.log('mediana', med.toFixed(1) + 's', CHARACTERS.map((c, i) => `${c.id} ${Math.round(100 * W[i] / G[i])}%`).join(' '));
});
test('la CPU de nivel alto gana a la de nivel bajo', () => {
  let w = 0; for (let i = 0; i < 24; i++) {
    const s = new DuelSim(STAGES[i % 3].id, { rng: rng(i) }), hi = 1 + i % 2; s.addPlayer(1, i % 12); s.addPlayer(2, (i * 5 + 3) % 12);
    for (let t = 1; !s.done && t < 60 * 230; t++) { for (const p of s.players.values()) s.input(p.id, [[t, ...think(s, p, p.id === hi ? 3 : 1)]]); s.step(); }
    w += s.result().winner === hi;
  }
  assert.ok(w >= 20, `${w}/24`);
});

import { CABROS } from './cabros/index.js';
import { BTN, DT, T, TICK, KI_MAX, RULES, WEAPONS, CHARACTERS } from './config.js';
import { Sim } from './sim.js';

// Modo ARENA: todos contra todos. Los golpes suben un porcentaje y, cuanto más alto, más lejos se vuela.
export const ARENA = {
  lives: 3, time: 240, countdown: 3, outro: 3, credit: 6, // credit: segundos en los que cuenta el último golpe
  dmg: 0.26,                // daño de la base -> puntos de porcentaje
  k0: 0.55, k1: 0.0115,     // empujón = base * (k0 + pct * k1) * peso
  weight: 0.45, ref: 105,   // peso = (ref / vida) ^ weight
  up: 1.7,                  // los golpes hacia arriba levantan más, para que también haya KO por el techo
  maxPush: 540, maxV: 2100, // tope del empujón base y de la velocidad final
  stun0: 0.14, stunK: 1 / 2100, stunMax: 0.85, combo: 0.14,
  gap: 0.09,                // respiro entre golpes: deja pasar los de las embestidas (uno cada 0,1 s)
  escape: 4,                // al quinto golpe seguido, medio segundo invulnerable para salir de la melé
  launch: 300, launchKi: 22, // a partir de esta velocidad se recupera el doble salto y un mínimo de Ki
  kiGolpe: 3, kiRecibe: 0.1,
  back: 1, backInv: 2.2, backKi: 60, burger: 15, drunkHit: 1.25,
  dropMin: 3, dropMax: 5.5, dropCap: 5,
  ammo: [-1, -1, 4, 3, 6],
};
// Ajuste por personaje (solo en este modo): atk multiplica el daño que hace, kb el empujón que da.
export const BAL = {
  rodrigo: { atk: 0.87 }, charles: { atk: 1.01 }, migue: { atk: 1.17 }, polonio: { atk: 0.84 }, tono: { atk: 1.12 }, vegano: { atk: 0.85 },
  carreno: { atk: 0.96 }, luis: { atk: 1.04 }, isa: { atk: 0.88 }, jano: { atk: 1.14 }, peter: { atk: 1.00 }, sammy: { atk: 1.14 },
};
const DROPS = [['burger', 22], ['semilla', 12], ['cerveza', 9], ['chupito', 8], ['agua', 9], ['w2', 15], ['w3', 9], ['w4', 13]];

// ---------- Escenarios (casillas de 48 px, 26 de ancho contando el vacío de los lados) ----------
const W = 26, F = 14, DEEP = 40;
function stage(id, world, name, sub, spawns, fn) {
  const solids = [], r = (k, x, y, w, h, o) => solids.push({ k, x: x * T, y: y * T, w: w * T, h: h * T, ...o });
  fn({
    g: (a, b, y = F) => r('suelo', a, y, b - a, DEEP - y), p: (x, y, w) => r('plat', x, y, w, 0.4, { one: true }),
    b: (x, y, w, h) => r('bloque', x, y, w, h), toldo: (x, y, w = 2) => r('toldo', x, y, w, 0.5, { one: true, bounce: true }),
    belt: (a, b, y, d) => r('cinta', a, y, b - a, 0.5, { belt: d * 130 }),
  });
  spawns = spawns.map(([x, y = F]) => ({ x: x * T, y: y * T }));
  const blast = { x0: -230, x1: W * T + 230, y0: -170, y1: 20.5 * T };
  // bounds: lo que usa la física como pared; queda más allá de la zona de KO para que se pueda salir
  return { id, world, name, intro: sub, solids, items: [], enemies: [], checkpoints: [], signs: [], arena: null, goal: null, spawn: spawns[0], spawns, width: W * T, blast, bounds: [blast.x0 - 200, blast.x1 + 200] };
}
export const ARENAS = [
  stage('azotea', 0, 'La Azotea', 'Los toldos perdonan. La acera, no.', [[6], [20], [13], [9.5], [16]], s => {
    s.g(4, 22); s.b(17.4, 12.7, 1.4, 1.3); s.p(6, 11.6, 5); s.p(12, 9.4, 4); s.toldo(1.6, 14.6); s.toldo(22.4, 14.6);
  }),
  stage('terraza', 0, 'La Terraza', 'Tres mesas, cinco cabros, cero reservas.', [[6], [20], [13], [9.5], [16.5]], s => {
    s.g(4, 22); s.p(6, 11.5, 4); s.p(16, 11.5, 4); s.p(11, 9, 4);
  }),
  stage('ruinas', 1, 'Ruinas Kaiju', 'Gordzilla pasó por aquí. Cuidado con el socavón.', [[5], [17], [11], [8], [22, 13]], s => {
    s.g(3, 18.5); s.g(20.5, 24, 13); s.b(8.6, 12.8, 1.6, 1.2); s.p(4, 11.4, 3.5); s.p(11.5, 11.4, 4.5); s.p(17.6, 10.4, 3.8);
  }),
  stage('cinta', 2, 'La Cinta', 'El polígono nunca para. Tú tampoco.', [[5.5], [20.5], [12.4], [9], [17]], s => {
    s.g(4, 7); s.g(19, 22); s.g(7, 19, 14.5); s.belt(7, 13, 14, -1); s.belt(13, 19, 14, 1); s.p(9, 11.5, 3); s.p(14, 11.5, 3); s.p(5, 9.4, 3.4); s.p(17.6, 9.4, 3.4);
  }),
];
export const STAGES = ARENAS.map(({ id, name, intro, world }) => ({ id, name, sub: intro, world }));
export const arenaLevel = id => ARENAS.find(a => a.id === id) || ARENAS[0];

const r1 = v => Math.round(v * 10) / 10;
const under = (s, x) => x >= s.x && x <= s.x + s.w;

export class ArenaSim extends Sim {
  constructor(stageId, opts = {}) {
    super(arenaLevel(stageId), { ...opts, weapons: [0, 1] }); // las armas del modo aventura no valen aquí
    this.rules = RULES.arena; this.pvp = true;
    this.gone = new Map(); this.most = 0; this.overAt = 0; this.win = null;
    this.nextDrop = (ARENA.countdown + 2) * TICK;
  }

  // ---------- Reloj y estado ----------
  get cd() { return Math.max(0, Math.ceil(ARENA.countdown - this.time)); }
  get left() { return Math.max(0, Math.min(ARENA.time, Math.ceil(ARENA.countdown + ARENA.time - this.time))); }
  get live() { return this.cd === 0 && !this.overAt; }
  bounds() { return this.level.bounds; }
  respawnPoint() { return this.level.spawn; }
  foes(p) { return this.live ? [...this.players.values()].filter(q => q !== p && q.st === 0) : []; }

  addPlayer(id, ch) {
    const used = new Set([...this.players.values()].map(p => p.slot));
    let slot = 0; while (used.has(slot)) slot++;
    const p = super.addPlayer(id, ch), s = this.level.spawns[slot % this.level.spawns.length];
    Object.assign(p, { slot, x: s.x, y: s.y - 2, face: s.x > this.level.width / 2 ? -1 : 1, pct: 0, lives: ARENA.lives, weps: [0, 1], ammo: [...ARENA.ammo], by: 0, byT: -1e9, combo: 0, out: 0 });
    this.limpia(p);
    if (this.cd) p.stun = ARENA.countdown - this.time;
    else {
      // Entrar tarde no da ventaja: quien se fue conserva su marcador y quien llega nuevo iguala al que peor va
      const old = this.gone.get(id), lives = this.alive().filter(q => q !== p).map(q => q.lives);
      if (old) { Object.assign(p, old); if (p.lives <= 0) p.st = 2; } else if (lives.length) p.lives = Math.min(...lives);
      p.y = 5 * T; p.inv = ARENA.backInv;
    }
    this.most = Math.max(this.most, this.players.size);
    return p;
  }
  removePlayer(id) {
    const p = this.players.get(id);
    if (p) this.gone.set(id, { lives: p.lives, pct: p.pct, stats: p.stats, out: p.out });
    super.removePlayer(id);
  }

  stepPlayer(p, b) {
    if (p.st === 0) return super.stepPlayer(p, b);
    if (p.queue.length) { p.ack = p.queue[p.queue.length - 1][0]; p.queue.length = 0; }
    if (p.st === 1 && this.tick >= p.back) {
      this.placeUp(p); p.st = 0; p.inv = ARENA.backInv;
      this.ev('up', { p: p.id, x: r1(p.x), y: r1(p.y) });
    }
  }
  placeUp(p) {
    this.limpia(p);
    const s = this.level.spawns[p.slot % this.level.spawns.length];
    Object.assign(p, { x: s.x, y: Math.min(s.y, F * T) - 9 * T, vx: 0, vy: 0, gr: 0, one: false, belt: 0, jmp: 1, stun: 0, dash: 0, dcd: 0, sd: 0, cd: 0, slam: 0, chg: 0, imp: 0, flt: 0, rush: 0, cut: 0, buf: 0, coy: 0, drop: 0, ki: ARENA.backKi, w: 1, by: 0, combo: 0, face: s.x > this.level.width / 2 ? -1 : 1 });
  }

  // La lista de armas desbloqueadas de la base es de equipo; aquí cada uno lleva la suya
  advance(p, btn, w, b) {
    const team = this.weapons;
    this.weapons = p.weps;
    super.advance(p, this.cd ? 0 : btn, w, b);
    this.weapons = team;
  }
  fire(p, w, btn) {
    super.fire(p, w, btn);
    if (w > 1 && --p.ammo[w] <= 0) { p.weps.splice(p.weps.indexOf(w), 1); p.ammo[w] = ARENA.ammo[w]; p.w = 1; this.ev('vacia', { p: p.id, w }); }
  }

  // ---------- Golpes ----------
  strike(p, q, dmg, kx, ky) {
    if (!this.live || q.st !== 0 || q.inv > 0 || q.dash > 0) return;
    const b = BAL[CHARACTERS[p.ch].id] || {}, g = { dmg, kx, ky };
    if (!this.antes(p, q, g)) return;
    this.push(q, g.dmg * (b.atk || 1) * (p.fx[3] > 0 ? ARENA.drunkHit : 1), g.kx * (b.kb || 1), g.ky * (b.kb || 1), p);
    p.ki = Math.min(KI_MAX, p.ki + Math.min(ARENA.kiGolpe, g.dmg * 0.15));
    this.pel(q)?.duele?.(this, q, p, g);
  }
  hurt(q, dmg, dir = 0) {
    if (!this.live || q.st !== 0 || q.inv > 0 || q.dash > 0) return false;
    this.push(q, dmg, dir * 300, -260, null);
    return true;
  }
  push(q, dmg, kx, ky, p) {
    const A = ARENA, add = dmg * A.dmg, before = q.pct;
    q.pct = Math.min(999, q.pct + add); q.stats.paga += add; q.ki = Math.min(KI_MAX, q.ki + dmg * A.kiRecibe);
    if (p) { q.by = p.id; q.byT = this.tick; p.stats.dmg += add; }
    const avisa = () => this.ev('hurt', { p: q.id, d: Math.max(1, Math.round(q.pct) - Math.round(before)), x: r1(q.x), y: r1(q.y - 60) });
    if (!dmg && !kx && !ky) return;
    if (q.arm > 0) { q.inv = A.gap; avisa(); return; } // con armadura duele, pero no mueve
    const base = Math.hypot(kx, ky) || 1, soft = Math.min(1, A.maxPush / base);
    const m = (A.k0 + q.pct * A.k1) * (A.ref / q.mx) ** A.weight * soft;
    const lift = -ky > Math.abs(kx) * 1.2 ? A.up : 1;
    const v = Math.min(A.maxV, base * m * lift), vx = kx / base * v / lift, vy = ky / base * v;
    q.combo = q.stun > 0 ? q.combo + (this.op?.multi ? 0.35 : 1) : 0;
    const stun = Math.min(A.stunMax, A.stun0 + v * A.stunK) * Math.max(0.35, 1 - A.combo * q.combo);
    Object.assign(q, { vx, vy, stun, inv: q.combo >= A.escape ? 0.5 : A.gap, gr: 0, coy: 0, buf: 0, dash: 0, slam: 0, chg: 0, imp: 0, flt: 0, rush: 0, cut: 0 });
    if (v > A.launch) { q.jmp = Math.min(q.jmp, 1); q.dcd = 0; q.ki = Math.max(q.ki, A.launchKi); }
    avisa();
    if (v > 900) this.ev('lanza', { p: q.id, x: r1(q.x), y: r1(q.y - 37), vx: Math.round(vx), vy: Math.round(vy) });
  }
  // La base aturde aunque el rival haya esquivado: se deshace en los que eran invulnerables
  area(p, x, y, r, dmg, push, lift, stun = 0) {
    const safe = stun ? this.foes(p).filter(q => q.inv > 0 || q.dash > 0).map(q => [q, q.stun]) : [];
    const n = super.area(p, x, y, r, dmg, push, lift, stun);
    for (const [q, s] of safe) q.stun = s;
    return n;
  }
  heal(p, n) { p.pct = Math.max(0, p.pct - n); }

  // ---------- Objetos ----------
  consume(p, k, x, y) {
    if (!this.live) return false;
    if (k[0] === 'w') {
      const w = +k[1];
      if (p.weps.includes(w) && p.ammo[w] >= ARENA.ammo[w]) return false;
      if (!p.weps.includes(w)) p.weps.push(w);
      p.ammo[w] = ARENA.ammo[w];
      this.ev('weapon', { p: p.id, w, x, y });
      return true;
    }
    p.hp = k === 'burger' && p.pct > 0 ? p.mx - 1 : p.mx; // con daño, la hamburguesa sirve aunque sobre Ki
    const ok = super.consume(p, k, x, y);
    if (ok && k === 'burger') this.heal(p, ARENA.burger);
    if (p.hp < p.mx && k !== 'burger') p.pct += p.mx - p.hp; // el alcohol pasa factura
    p.hp = p.mx;
    return ok;
  }
  rain() {
    let r = this.rng() * DROPS.reduce((a, d) => a + d[1], 0);
    const [k] = DROPS.find(d => (r -= d[1]) < 0) || DROPS[0];
    const on = this.level.solids.filter(s => !s.bounce && s.w > 2 * T), s = this.pick(on), x = this.rand(s.x + 34, s.x + s.w - 34);
    this.drops.push({ id: this.nextId++, k, x, y: -60, vx: 0, vy: 0, life: 16 });
    this.ev('cae', { k, x: r1(x) });
  }
  stepDrops() {
    if (this.live && this.tick >= this.nextDrop) {
      if (this.drops.length < ARENA.dropCap) this.rain();
      this.nextDrop = this.tick + Math.round(this.rand(ARENA.dropMin, ARENA.dropMax) * TICK * (this.alive().length > 3 ? 0.75 : 1));
    }
    for (const d of this.drops) d.vy = Math.min(d.vy, 260); // bajan en paracaídas
    super.stepDrops();
  }

  // ---------- Reglas ----------
  ko(p) {
    const b = this.level.blast, by = this.tick - p.byT <= ARENA.credit * TICK ? this.players.get(p.by) : null;
    if (!this.overAt) { p.lives--; p.stats.deaths++; if (by) by.stats.kills++; }
    this.ev('ko', { p: p.id, by: by ? by.id : 0, x: Math.round(Math.max(b.x0, Math.min(b.x1, p.x))), y: Math.round(Math.max(b.y0, Math.min(b.y1, p.y))), l: p.lives });
    Object.assign(p, { fx: [0, 0, 0, 0], weps: [0, 1], ammo: [...ARENA.ammo], queue: [] });
    if (p.lives <= 0) { p.st = 2; p.out = this.tick; p.vx = p.vy = p.stun = 0; this.ev('fuera', { p: p.id }); return; }
    p.pct = 0; p.st = 1; p.brain = null; p.back = this.tick + ARENA.back * TICK; this.placeUp(p);
  }
  // Clasificación: vidas, quién aguantó más y porcentaje
  order(a, b) { return b.lives - a.lives || b.out - a.out || Math.round(a.pct) - Math.round(b.pct); }
  finish() {
    const r = [...this.players.values()].sort(this.order);
    this.win = r.length && (r.length < 2 || this.order(r[0], r[1])) ? r[0].id : null;
    this.overAt = this.tick; this.ev('fin', { p: this.win });
  }
  stepRules() {
    if (this.tick === ARENA.countdown * TICK) { for (const p of this.players.values()) p.stun = 0; this.ev('ya', {}); }
    const b = this.level.blast;
    for (const p of this.players.values()) if (p.st === 0 && (p.x < b.x0 || p.x > b.x1 || p.y < b.y0 || p.y > b.y1)) this.ko(p);
    if (this.overAt) { if (this.tick >= this.overAt + ARENA.outro * TICK) this.done = true; return; }
    if (this.cd) return;
    // Quien empieza solo puede practicar hasta que se acabe el tiempo
    const n = [...this.players.values()].filter(p => p.st !== 2).length;
    if (n === 0 || (n === 1 && this.most > 1) || this.left <= 0) this.finish();
  }

  result() {
    const rows = [...this.players.values()].sort((a, b) => this.order(a, b) || a.stats.paga - b.stats.paga).map((p, i) => ({ pid: p.id, ch: p.ch, pos: i + 1, lives: p.lives, pct: Math.round(p.pct), ...p.stats, dmg: Math.round(p.stats.dmg), paga: Math.round(p.stats.paga) }));
    return { winner: this.win, rows };
  }
  snapshot() {
    const s = super.snapshot();
    for (const o of s.p) { const p = this.players.get(o.id); o.u = { pct: Math.round(p.pct), lives: p.lives, weps: [...p.weps], ammo: [...p.ammo], ko: p.stats.kills, tr: Math.ceil(p.tr) }; }
    s.v = { t: this.left, cd: this.cd, over: !!this.overAt, win: this.win };
    return s;
  }
}

// ---------- CPU ----------
// react: tics entre decisiones; err: probabilidad de decidir mal; esq: de esquivar; esp: de usar el especial a tiro; vuelve: de aprovechar todo para regresar
const LEVEL = [null,
  { react: 20, err: 0.3, esq: 0.12, esp: 0.25, vuelve: 0.55 },
  { react: 11, err: 0.12, esq: 0.45, esp: 0.5, vuelve: 0.9 },
  { react: 5, err: 0.03, esq: 0.85, esp: 0.8, vuelve: 1 },
];
const FAR = { barril: 400, nota: 430, molotov: 340, gato: 520, pelota: 560 }, NEAR = { confeti: 130, azucar: 118, batido: 78 };

// Suelo firme bajo un punto (los toldos no cuentan), o null si debajo solo hay vacío
const floorAt = (sim, x, y) => sim.level.solids.filter(s => !s.bounce && under(s, x) && s.y >= y - 8).sort((a, b) => a.y - b.y)[0] || null;

export function think(sim, p, level = 2) {
  const L = LEVEL[level] || LEVEL[2], b = p.brain ||= { at: 0, hold: 0, w: 1, dodged: -99, off: 0, trust: true };
  if (p.st !== 0 || p.stun > 0 || sim.cd) { b.hold = 0; b.at = 0; return [0, 1]; }
  const tap = x => (p.pb & x ? 0 : x); // los botones de pulsación hay que soltarlos antes de repetir
  const main = sim.level.solids.filter(s => !s.one), ground = p.gr ? null : floorAt(sim, p.x, p.y);

  // 1) Fuera del escenario: volver es lo primero
  if (!p.gr && !ground) {
    if (!b.off) { b.off = sim.tick; b.trust = sim.rng() < L.vuelve; }
    if (sim.tick - b.off < L.react * 0.5) return [0, 1];
    return [comeBack(sim, p, b, tap, main), 1];
  }
  b.off = 0;

  // 2) Esquivar lo que venga de frente
  if (sim.tick - b.dodged > 30) {
    const s = sim.shots.find(s => s.own !== p.id && !s.zone && Math.abs(s.x - p.x) < 60 + Math.abs(s.vx) * 0.16 && Math.abs(s.y - (p.y - 37)) < 90 && (p.x - s.x) * s.vx > 0);
    if (s) {
      b.dodged = sim.tick;
      if (sim.rng() < L.esq) {
        const d = -Math.sign(s.vx) || 1, safe = floorAt(sim, p.x + d * 150, p.y);
        if (safe && p.ki >= 20 && p.dcd <= 0) return [tap(BTN.DASH) | (d > 0 ? BTN.R : BTN.L), p.w];
        b.hold = BTN.JUMP; b.at = sim.tick + 12; return [tap(BTN.JUMP), p.w];
      }
    }
  }

  // 3) Decidir cada cierto tiempo; entre medias se mantiene lo pulsado
  if (sim.tick >= b.at) { b.at = sim.tick + Math.round(L.react * (0.7 + sim.rng() * 0.6)); decide(sim, p, b, L); }
  let hold = b.hold;
  // Nunca caminar hacia el vacío por inercia
  const d = hold & BTN.R ? 1 : hold & BTN.L ? -1 : 0;
  if (d && !b.leap && !floorAt(sim, p.x + d * (28 + Math.abs(p.vx) * (p.gr ? 0.07 : 0.22)), p.y)) {
    hold &= ~(BTN.L | BTN.R);
    if (!p.gr && p.vx * d > 60) hold |= d > 0 ? BTN.L : BTN.R; // en el aire hay que frenar a propósito
  }
  const one = b.once; b.once = 0;
  return [hold | (one ? tap(one & (BTN.JUMP | BTN.DASH | BTN.SPEC)) | (one & BTN.U) : 0), b.w];
}

function comeBack(sim, p, b, tap, main) {
  let best = null, dist = Infinity;
  for (const s of main) { const x = Math.max(s.x + 26, Math.min(s.x + s.w - 26, p.x)), d = Math.abs(x - p.x) + Math.max(0, p.y - s.y) * 0.5; if (d < dist) { dist = d; best = { x, y: s.y }; } }
  const dx = best.x - p.x, dir = Math.sign(dx) || 1, far = Math.abs(dx), low = p.y - best.y, k = CHARACTERS[p.ch].spec, move = dir > 0 ? BTN.R : BTN.L;
  if (p.vy < -100) return move | BTN.JUMP; // subiendo: mantener para no cortar el salto
  if (p.dash > 0) return move;
  // Doble salto lo más tarde posible: así frena más caída
  if (p.jmp < 2 && p.ki >= 5) return low > 34 || (far > 330 && low > -60) ? move | tap(BTN.JUMP) : move;
  if (!b.trust) return move;
  if ((k.k === 'taladro' || k.k === 'panzazo' || k.k === 'bachata') && p.sd <= 0 && p.ki >= k.ki && low > (k.k === 'bachata' ? -30 : 20)) return move | tap(BTN.SPEC);
  if (p.jmp >= 2 && p.imp < CABROS[CHARACTERS[p.ch].id].vuelo.n && p.ki >= 4 && p.vy > 60 && (low > 0 || far > 200)) return move | tap(BTN.JUMP);
  if (p.dcd <= 0 && p.ki >= 8 && far > 20 && low > -40) return move | tap(BTN.DASH);
  if (p.sd <= 0 && p.ki >= k.ki && low > 0) return move | tap(BTN.SPEC);
  return move;
}

function decide(sim, p, b, L) {
  b.hold = 0; b.once = 0; b.leap = false;
  b.w = p.ki > 20 || L.react > 15 ? 1 : 0; // con poco Ki se pega con los puños y se guarda para volver
  if (sim.rng() < L.err) { b.hold = sim.pick([0, BTN.L, BTN.R, BTN.JUMP, BTN.ATK]); return; }
  let q = null, near = Infinity;
  for (const f of sim.foes(p)) { const d = Math.hypot(f.x - p.x, (f.y - p.y) * 1.4) + (f.inv > 0.3 ? 350 : 0) + (floorAt(sim, f.x, f.y) ? 0 : 260); if (d < near) { near = d; q = f; } }
  // ¿Compensa ir a por un objeto?
  let goal = q, item = null, cost = Math.min(near * 0.9, 420);
  for (const d of sim.drops) {
    const want = d.k === 'burger' ? (p.pct > 25 || p.ki < 50 ? 1 : 0) : d.k === 'semilla' ? (p.ki < 65 ? 1.2 : 0) : d.k[0] === 'w' ? (p.weps.length < 3 ? 1 : 0) : d.k === 'agua' ? (p.fx[1] + p.fx[2] > 3 ? 0.8 : 0) : L.react > 15 ? 0.6 : 0;
    const c = Math.hypot(d.x - p.x, d.y - p.y) / (want || 1e-9);
    if (c < cost && floorAt(sim, d.x, d.y)) { cost = c; item = d; }
  }
  if (item) goal = item;
  if (!goal) return;
  const face = x => (x > p.x ? BTN.R : BTN.L);

  // Ataque
  if (q) {
    const dx = q.x - p.x, ax = Math.abs(dx), dy = q.y - p.y, open = q.inv <= 0.1, k = CHARACTERS[p.ch].spec;
    const go = face(q.x), ready = p.sd <= 0 && p.ki >= k.ki + (p.ki >= 99 ? 0 : 6), hyper = p.ki >= 99.6 ? BTN.U : 0;
    if (open && ready && sim.rng() < L.esp && wantsSpecial(sim, p, q, k.k, dx, dy)) { b.hold = go; b.once = BTN.SPEC | hyper; return; }
    if (open && ax < 96 && dy > -72 && dy < 66) { b.hold = BTN.ATK | (ax > 14 ? go : 0) | (q.pct > 70 && sim.rng() < 0.35 ? BTN.U : 0); return; }
    if (open && ax < 84 && dy <= -72 && dy > -140) { b.hold = BTN.ATK | BTN.U | go; return; }
    const w = p.weps.find(w => w > 1 && p.ki >= WEAPONS[w].ki);
    if (open && w && ax > 120 && ax < (w === 2 ? 380 : 520) && Math.abs(dy) < 80) { b.w = w; b.hold = BTN.ATK | go; return; }
    if (!open && !item && ax < 170) { b.hold = floorAt(sim, p.x - Math.sign(dx) * 120, p.y) ? face(p.x - dx) : 0; return; } // no pegarse a quien es invulnerable
  }

  // Movimiento
  const gx = goal.x, gy = goal.y, dx = gx - p.x, dir = Math.sign(dx) || 1;
  if (Math.abs(dx) > (item ? 8 : 48)) b.hold |= face(gx);
  const wall = sim.level.solids.some(s => !s.one && s.y < p.y - 8 && s.y + s.h > p.y - 60 && (dir > 0 ? p.x + 70 > s.x && p.x < s.x : p.x - 70 < s.x + s.w && p.x > s.x + s.w));
  const gap = p.gr && !floorAt(sim, p.x + dir * 60, p.y), across = gap && floorAt(sim, p.x + dir * 170, p.y - 60) && Math.abs(dx) > 90;
  if (across) b.leap = true;
  const climb = gy < p.y - 70 && Math.abs(dx) < 190;
  if (p.gr && (wall || across || climb)) { b.once = BTN.JUMP; b.hold |= BTN.JUMP; }
  else if (!p.gr) {
    if (p.vy < 0) b.hold |= BTN.JUMP;
    else if (climb && p.jmp < 2 && p.ki > 35) b.once = BTN.JUMP;
  }
  if (p.gr && p.one && gy > p.y + 60) b.hold |= BTN.D;
}

function wantsSpecial(sim, p, q, k, dx, dy) {
  const ax = Math.abs(dx), lvl = Math.abs(dy) < 85;
  if (FAR[k]) return lvl && ax < FAR[k] && ax > (k === 'molotov' ? 90 : 40);
  if (NEAR[k]) return (k === 'batido' && p.pct > 45 && ax > 200) || Math.hypot(dx, dy) < NEAR[k];
  if (k === 'megafono') return ax < 170 && ax > 10 && lvl;
  if (k === 'bachata') return ax < 210 && lvl && !!floorAt(sim, p.x + Math.sign(dx) * 260, p.y);
  if (k === 'taladro') return ax < 55 && dy < 40 && dy > -230;
  return ax < 105 && dy > -90 && dy < 40 && !!p.gr; // panzazo
}

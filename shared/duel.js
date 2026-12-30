import { BTN, DT, TICK, T, KI_MAX, RULES, CHARACTERS, HYPER_KI } from './config.js';
import { Sim } from './sim.js';
import { moveBody } from './physics.js';

// Modo DUELO: uno contra uno por rondas. Quien gana se queda y el siguiente de la cola entra.
export const DUELO = {
  ronda: 60, cuenta: 3, pausa: 2.5, final: 3.5, espera: 3, victorias: 2,
  vida: 5, kiInicio: 45,
  bloqueo: 0.15, kiBloqueo: 5, kiPorDmg: 0.22, rotura: 0.8, kiTrasRotura: 20,
  escala: 0.11, minimo: 0.25, topeGolpes: 10, topeTiempo: 2.6, invSalida: 1,
  kiGolpe: 5, kiRecibe: 0.2, aturde: 0.4, cura: 1.6, malBeber: 1.3,
  ritmo: 0.6, memoria: 10, chupito: [14, 20],
};
// Golpes cuerpo a cuerpo. d: daño, k: empuje, l: elevación, st: aturdimiento, cd: recuperación, ok: recuperación si acierta
const GOLPES = {
  suelto: { d: 0.8, k: 230, l: 0, st: 0.34, cd: 0.42 },
  uno: { d: 0.75, k: 80, l: 0, st: 0.4, cd: 0.27 },
  dos: { d: 0.85, k: 90, l: 0, st: 0.44, cd: 0.3 },
  tres: { d: 1.25, k: 620, l: -330, st: 0.55, cd: 0.64 },
  lanza: { d: 0.9, k: 60, l: -800, st: 0.9, cd: 0.56, ok: 0.18 },
  aire: { d: 0.7, k: 90, l: -270, st: 0.5, cd: 0.3 },
  remate: { d: 1.2, k: 170, l: 860, st: 0.7, cd: 0.55 },
};
// Equilibrio propio del duelo: [vida, daño] por personaje, encima de los valores de config.js
export const AJUSTE = {
  rodrigo: [0.90, 0.90], charles: [0.90, 0.90], migue: [1.08, 1.08], polonio: [0.87, 0.87], tono: [1.06, 1.06], vegano: [1.03, 1.03],
  carreno: [1.10, 1.10], luis: [1.09, 1.09], isa: [0.85, 0.85], jano: [1.08, 1.08], peter: [1.02, 1.02], sammy: [1.08, 1.08],
};

// ---------- Escenarios ----------
const SUELO = 14 * T, ANCHO = 28 * T, MUROS = [4 * T, 24 * T], CENTRO = 14 * T;
const S = (id, world, name, sub, extra = []) => ({
  id, world, name, sub, intro: sub, solids: [{ k: 'suelo', x: 0, y: SUELO, w: ANCHO, h: 26 * T }, ...extra],
  items: [], enemies: [], checkpoints: [], signs: [], arena: null, goal: null, spawn: { x: CENTRO, y: SUELO }, width: ANCHO,
});
const ESCENARIOS = [
  S('duelo-1', 0, 'Callejón de la Penúltima', 'Lo que pasa en el callejón se cuenta en el bar'),
  S('duelo-2', 1, 'Azotea con vistas al bicho', 'Alquiler razonable, vecino de sesenta metros'),
  S('duelo-3', 2, 'Nave 7, se traspasa', 'El palé aguanta. Creemos.', [{ k: 'plat', x: 12 * T, y: 12 * T, w: 4 * T, h: 0.4 * T, one: true }]),
];
export const STAGES = ESCENARIOS.map(({ id, name, sub, world }) => ({ id, name, sub, world }));
export const stageLevel = id => ESCENARIOS.find(s => s.id === id) || ESCENARIOS[0];

const R = Math.round;

export class DuelSim extends Sim {
  constructor(stageId, opts = {}) {
    super(stageLevel(stageId), { ...opts, weapons: [0, 1] });
    this.rules = RULES.duelo; this.pvp = true;
    Object.assign(this, { a: null, b: null, line: [], phase: 'cd', until: 0, round: 0, winR: null, bouts: 0, move: null, src: null, extra: 0, sweep: false, shotAt: 0, fightAt: 0 });
  }

  bounds() { return MUROS; }
  rival(p) { return this.players.get(p.id === this.a ? this.b : p.id === this.b ? this.a : -1) || null; }
  foes(p) { return this.phase === 'fight' ? super.foes(p) : []; }

  addPlayer(id, ch) {
    const p = super.addPlayer(id, ch);
    p.mx = p.hp = R(CHARACTERS[ch].hp * DUELO.vida * AJUSTE[CHARACTERS[ch].id][0]);
    Object.assign(p, { st: 2, x: CENTRO, y: SUELO, inv: 0, wins: 0, score: 0, sub: p.hp, combo: 0, chain: 0, chT: -999, tap: -999, c0: 0, spike: 0, dealt: 0 });
    Object.assign(p.stats, { rounds: 0, maxCombo: 0, perfects: 0 });
    this.limpia(p); this.line.push(id);
    return p;
  }
  removePlayer(id) {
    const other = id === this.a ? this.b : id === this.b ? this.a : null, fighter = id === this.a || id === this.b;
    this.line = this.line.filter(q => q !== id);
    super.removePlayer(id);
    if (!fighter) return;
    // Quien se va pierde el combate, salvo que ya estuviera decidido
    if (this.phase !== 'end' && this.players.has(other)) { this.endMatch(this.players.get(other)); this.ev('abandona', { p: id }); }
    if (this.a === id) this.a = null; else this.b = null;
    if (this.winR === id) this.winR = null;
  }

  // ---------- Combates y rondas ----------
  nextMatch() {
    // En la fase 'end', el campeón (si sigue aquí) espera en `a`
    if (this.a === null) this.a = this.line.shift() ?? null;
    this.b = this.line.shift() ?? null;
    this.bouts++; this.round = 0;
    for (const id of [this.a, this.b]) this.players.get(id).wins = 0;
    this.startRound();
  }
  startRound() {
    this.round++; this.phase = 'cd'; this.winR = null; this.until = this.tick + DUELO.cuenta * TICK;
    this.shots = []; this.later = []; this.drops = [];
    [this.a, this.b].forEach((id, i) => {
      const p = this.players.get(id), f = i ? -1 : 1;
      this.limpia(p);
      Object.assign(p, {
        st: 0, hp: p.mx, sub: p.mx, ki: DUELO.kiInicio, x: CENTRO - f * 190, y: SUELO, vx: 0, vy: 0, gr: 1, face: f, jmp: 0, coy: 0, buf: 0, dash: 0, dcd: 0, drop: 0,
        cd: 0, stun: DUELO.cuenta, cut: 0, one: false, belt: 0, sd: 0, slam: 0, chg: 0, imp: 0, flt: 0, blk: 0, rush: 0, fx: [0, 0, 0, 0], inv: 0, combo: 0, chain: 0, spike: 0, dealt: 0,
      });
    });
    this.ev('round', { n: this.round, a: this.a, b: this.b });
  }
  endRound(w, l, ko) {
    w.wins++; w.stats.rounds++; w.combo = l.combo = 0;
    this.winR = w.id; this.sweep = true;
    if (ko) { this.ev('ko', { p: l.id, w: w.id }); w.stats.kills++; l.stats.deaths++; } else { this.ev('tiempo', { w: w.id }); l.stun = DUELO.final; l.vx = 0; }
    if (w.hp >= w.mx) { this.ev('perfect', { p: w.id }); w.stats.perfects++; }
    if (w.wins >= DUELO.victorias) this.endMatch(w); else { this.phase = 'ko'; this.until = this.tick + R(DUELO.pausa * TICK); }
  }
  endMatch(w) {
    w.score++; this.phase = 'end'; this.winR = w.id; this.sweep = true; this.until = this.tick + R(DUELO.final * TICK);
    this.ev('combate', { w: w.id, n: w.score });
  }
  // Reparto tras un combate: el campeón queda en `a` y el perdedor pasa a mirar
  settle() {
    for (const id of [this.a, this.b]) if (id !== null && id !== this.winR) this.players.get(id).st = 2;
    this.a = this.winR ?? this.line.shift() ?? null; this.b = null;
    if ((this.a !== null) + this.line.length < 2) { this.done = true; return; }
    this.nextMatch();
  }

  stepRules() {
    if (this.done) return;
    if (this.sweep) { this.sweep = false; this.shots = []; this.later = []; for (const p of this.players.values()) p.rush = 0; }
    if (!this.bouts) {
      // Primer combate; con una sola persona se espera un momento y se cierra
      if (this.line.length >= 2) this.nextMatch(); else if (this.tick > DUELO.espera * TICK) this.done = true;
      return;
    }
    if (this.phase === 'end') { if (this.tick >= this.until) this.settle(); return; }
    const a = this.players.get(this.a), b = this.players.get(this.b);
    if (this.phase === 'ko') { if (this.tick >= this.until) this.startRound(); return; }
    if (this.phase === 'cd') {
      if (this.tick < this.until) return;
      this.phase = 'fight'; a.stun = b.stun = 0; this.fightAt = this.tick; this.until = this.tick + DUELO.ronda * TICK;
      this.shotAt = this.tick + R(this.rand(...DUELO.chupito) * TICK); this.ev('lucha', { n: this.round });
      return;
    }
    for (const [p, q] of [[a, b], [b, a]]) {
      if (q.stun <= 0) p.combo = 0;
      if (p.spike && p.gr) { p.spike = 0; p.vy = -260; p.gr = 0; p.stun = 0.4; p.inv = 0.8; this.ev('rebota', { p: p.id, x: R(p.x), y: R(p.y) }); }
      if (p.stun <= 0 && p.sub > p.hp) p.sub = Math.max(p.hp, p.sub - p.mx * 0.5 * DT);
      p.sub = Math.max(p.sub, p.hp);
      // Quieto en el suelo: de cara al rival
      if (p.gr && p.stun <= 0 && p.dash <= 0 && p.cd <= 0 && !(p.pb & (BTN.L | BTN.R | BTN.D)) && Math.abs(q.x - p.x) > 6) p.face = Math.sign(q.x - p.x);
    }
    // Los cuerpos no se quedan uno dentro del otro
    if (a.gr && b.gr && a.dash <= 0 && b.dash <= 0 && Math.abs(a.x - b.x) < 30) {
      const s = a.x === b.x ? 1 : Math.sign(a.x - b.x);
      for (const [p, d] of [[a, s], [b, -s]]) p.x = Math.max(MUROS[0] + 18, Math.min(MUROS[1] - 18, p.x + d * 1.5));
    }
    if (this.tick === this.shotAt) { this.drop('chupito', CENTRO + this.rand(-200, 200), SUELO - 330); this.ev('chupito', {}); }
    if (this.tick >= this.until) {
      // Empate exacto: gana quien más daño hizo y, si ni eso, el campeón
      const d = a.hp / a.mx - b.hp / b.mx || a.dealt - b.dealt;
      if (d >= 0) this.endRound(a, b); else this.endRound(b, a);
    }
  }

  // Turno alterno: si pegan a la vez no gana siempre quien entró antes en la sala
  step() {
    const id = this.tick % 2 ? this.a : this.b, p = this.players.get(id);
    if (p) { this.players.delete(id); this.players.set(id, p); }
    super.step();
  }
  stepPlayer(p, b) {
    if (p.st === 0) return super.stepPlayer(p, b);
    if (p.queue.length) { p.ack = p.queue[p.queue.length - 1][0]; p.queue.length = 0; }
    if (p.st !== 1) return;
    // El derrotado cae al suelo
    p.vy = Math.min(900, p.vy + 1700 * DT); if (p.gr) p.vx *= 0.88;
    p.gr = moveBody(p, 17, 74, this.level.solids) ? 1 : 0; p.x = Math.max(b[0] + 18, Math.min(b[1] - 18, p.x));
  }
  advance(p, btn, w, b) {
    if ((btn & BTN.ATK) && !(p.pb & BTN.ATK)) p.tap = this.tick;
    super.advance(p, btn, w, b);
  }

  // ---------- Golpes ----------
  fire(p, w, btn) {
    // La cadena solo avanza con pulsaciones nuevas y a ritmo: dejar el botón apretado da golpes sueltos
    const tap = this.tick - p.tap <= DUELO.memoria, seg = tap && p.chain > 0 && p.chain < 3 && this.tick - p.chT < DUELO.ritmo * TICK;
    let k;
    if (!p.gr) { k = btn & BTN.D ? 'remate' : 'aire'; p.chain = 0; }
    else if (btn & BTN.U) { k = 'lanza'; p.chain = 0; }
    else { p.chain = tap ? (seg ? p.chain + 1 : 1) : 0; k = ['suelto', 'uno', 'dos', 'tres'][p.chain]; }
    p.chT = this.tick;
    const m = GOLPES[k];
    p.cd = m.cd * (w ? 1 : 0.8);
    this.ev('golpe', { p: p.id, k });
    this.move = m; super.fire(p, w, btn); this.move = null;
  }
  area(p, x, y, r, dmg, push, lift, stun = 0) {
    // Las ondas propias empujan desde quien las hace, no desde su centro
    this.src = Math.hypot(x - p.x, y - p.y + 44) < 150 ? p : null; this.extra = stun * 0.5;
    const n = super.area(p, x, y, r, dmg, push, lift, 0);
    this.src = null; this.extra = 0;
    return n;
  }

  strike(p, q, dmg, kx, ky) {
    if (this.phase !== 'fight' || q.st !== 0 || q.inv > 0 || q.dash > 0) return;
    const c = CHARACTERS[p.ch], m = this.move, dir = (m || this.src ? Math.sign(q.x - p.x) : Math.sign(kx)) || p.face, x = R(q.x), y = R(q.y - 46);
    const wall = dir > 0 ? q.x > MUROS[1] - 40 : q.x < MUROS[0] + 40;
    const g = { dmg, kx, ky }, op = this.op;
    if (!this.antes(p, q, g)) return;
    ({ dmg, kx, ky } = g);
    dmg *= AJUSTE[c.id][1] * (m ? m.d : 1) * (p.fx[3] > 0 ? DUELO.malBeber : 1) * (q.fx[3] > 0 ? DUELO.malBeber : 1);
    if (m && wall && p.gr) p.vx = -dir * 240; // en la esquina retrocede quien pega

    if (!op?.agarre && q.blk && q.gr && q.stun <= 0 && q.face === -dir) {
      const chip = Math.min(q.hp - 1, R(dmg * DUELO.bloqueo)); // el desgaste no remata
      q.hp -= chip; q.stats.paga += chip; p.stats.dmg += chip; p.dealt += chip; q.vx = dir * 260; p.ki = Math.min(KI_MAX, p.ki + 2);
      q.ki = Math.max(0, q.ki - DUELO.kiBloqueo - dmg * DUELO.kiPorDmg);
      this.ev('block', { p: q.id, x, y });
      if (q.ki <= 0) { q.ki = DUELO.kiTrasRotura; q.blk = 0; q.stun = DUELO.rotura; q.vx = dir * 90; this.ev('guard', { p: q.id }); }
      return;
    }

    if (q.stun <= 0 || !p.combo) { p.combo = 0; p.esc = 0; q.c0 = this.tick; }
    const n = ++p.combo; p.esc += op?.multi && n > 1 ? 0.35 : 1; // una ráfaga cuenta como poco más de un golpe
    dmg = Math.max(1, R(dmg * Math.max(DUELO.minimo, 1 - DUELO.escala * (p.esc - 1)) * this.rand(0.95, 1.05)));
    q.hp = Math.max(0, q.hp - dmg); q.stats.paga += dmg; p.stats.dmg += dmg; p.dealt += dmg; p.stats.maxCombo = Math.max(p.stats.maxCombo, n);
    p.ki = Math.min(KI_MAX, p.ki + DUELO.kiGolpe / (1 + (n - 1) * 0.25)); q.ki = Math.min(KI_MAX, q.ki + dmg * DUELO.kiRecibe);
    q.combo = 0; q.chain = 0; q.rush = 0; q.slam = 0; q.blk = 0; q.spike = 0; q.cut = 0;
    this.ev('hurt', { p: q.id, d: dmg, x: R(q.x), y: R(q.y - 60) });
    if (n > 1) this.ev('combo', { p: p.id, n });
    this.pel(q)?.duele?.(this, q, p, g);

    if (q.hp <= 0) {
      Object.assign(q, { st: 1, back: 0, stun: 0, vx: dir * 520, vy: -520, gr: 0, fx: [0, 0, 0, 0] });
      this.ev('down', { p: q.id, x: R(q.x), y: R(q.y) });
      this.endRound(p, q, true);
      return;
    }
    if (q.arm > 0) return; // con armadura duele, pero no mueve
    if (p.esc >= DUELO.topeGolpes || this.tick - q.c0 > DUELO.topeTiempo * TICK) {
      // Salida garantizada: cae lejos e invulnerable
      Object.assign(q, { stun: 0.45, inv: DUELO.invSalida, vx: dir * 460, vy: -400, gr: 0 }); p.combo = 0;
      this.ev('salida', { p: q.id });
      return;
    }
    if (m) {
      const air = !q.gr;
      q.vx = dir * m.k * (c.push || 1); q.stun = m.st;
      if (m === GOLPES.remate) { if (air) { q.vy = m.l; q.spike = 1; } } else if (m.l || air) { q.vy = m.l || -210; q.gr = 0; }
      if (m.ok) p.cd = m.ok;
      if (m === GOLPES.lanza) this.ev('launch', { p: q.id, x, y });
      if (m === GOLPES.aire && air) p.vy = Math.min(p.vy, -230); // flota para seguir el combo
    } else {
      q.vx = dir * Math.abs(kx); q.vy = ky; q.gr = ky < 0 ? 0 : q.gr; q.stun = DUELO.aturde + this.extra;
    }
  }
  // Daño sin autor (no hay en estos escenarios, pero la base puede pedirlo)
  hurt(p, dmg) { if (this.phase !== 'fight' || p.st !== 0 || p.inv > 0) return false; p.hp = Math.max(1, p.hp - R(dmg)); this.ev('hurt', { p: p.id, d: R(dmg), x: R(p.x), y: R(p.y - 60) }); return true; }
  heal(p, n) { if (this.phase === 'fight') super.heal(p, n * DUELO.cura); }

  // ---------- Resultado ----------
  result() {
    const all = [...this.players.values()].sort((x, y) => x.id - y.id), top = Math.max(0, ...all.map(p => p.score)), best = all.filter(p => p.score === top);
    const w = best.find(p => p.id === this.a) || best.sort((x, y) => y.stats.rounds - x.stats.rounds || y.stats.dmg - x.stats.dmg)[0];
    return { winner: w ? w.id : null, rows: all.map(p => ({ pid: p.id, ...p.stats, dmg: R(p.stats.dmg), paga: R(p.stats.paga / DUELO.vida), wins: p.score })) };
  }

  snapshot() {
    const s = super.snapshot(), left = Math.max(0, Math.ceil((this.until - this.tick) / TICK));
    s.p.sort((x, y) => x.id - y.id);
    for (const o of s.p) { const p = this.players.get(o.id); o.u = { combo: p.combo, wins: p.wins, sub: R(p.sub), act: p.id === this.a || p.id === this.b, tr: Math.ceil(p.tr) }; }
    s.v = {
      a: this.a, b: this.b, round: this.round, phase: this.phase, winR: this.winR, queue: [...this.line],
      t: this.phase === 'cd' ? DUELO.ronda : this.phase === 'fight' ? left : 0, cd: this.phase === 'cd' && this.bouts ? left : 0,
      score: Object.fromEntries([...this.players.values()].map(p => [p.id, p.score])),
    };
    return s;
  }
}

// ---------- CPU ----------
const NIVEL = [null,
  { cada: 22, bloquea: 0.12, sigue: 0.35, lanza: 0, spec: 0.12, super: 0.15, castiga: 0.2, pasivo: 0.4 },
  { cada: 13, bloquea: 0.38, sigue: 0.75, lanza: 0.3, spec: 0.25, super: 0.5, castiga: 0.55, pasivo: 0.2 },
  { cada: 7, bloquea: 0.62, sigue: 0.95, lanza: 0.5, spec: 0.4, super: 0.9, castiga: 0.9, pasivo: 0.1 },
];
// Distancias a las que tiene sentido cada especial
const ALCANCE = { barril: [110, 460], nota: [80, 520], molotov: [150, 380], gato: [100, 600], pelota: [90, 700], confeti: [0, 130], azucar: [0, 115], megafono: [0, 180], bachata: [0, 210], taladro: [0, 55], panzazo: [0, 130], batido: [0, 80] };

export function think(sim, p, level = 2) {
  const q = sim.rival?.(p), N = NIVEL[level] || NIVEL[2], b = p.brain ??= { last: 0, hold: 0, btn: 0, until: 0, guard: 0, saw: false, go: true, air: 0 };
  const out = v => { b.last = v; return [v, 1]; }, rnd = () => sim.rng();
  if (p.st !== 0 || !q || sim.phase !== 'fight') return out(sim.winR === p.id && sim.tick % 50 < 12 ? BTN.JUMP : 0);
  if (p.stun > 0) { b.guard = 0; b.until = 0; return out(0); }
  const dx = q.x - p.x, ad = Math.abs(dx), dy = q.y - p.y, to = dx > 0 ? BTN.R : BTN.L, away = to ^ 3, k = CHARACTERS[p.ch].spec.k;
  const tap = v => out(p.cd <= 0 && !(b.last & BTN.ATK) ? v | BTN.ATK : v & ~BTN.ATK);
  const facing = p.face === Math.sign(dx), turn = facing ? 0 : to, reach = ad < 98 && Math.abs(dy) < 88;

  // Combo en marcha: se decide una vez por golpe si se sabe seguirlo
  if (p.combo > 0 && q.stun > 0.05) {
    if (b.n !== p.combo) { b.n = p.combo; b.go = rnd() < N.sigue; b.up = rnd() < N.lanza; }
    if (b.go) {
      if (p.ki >= HYPER_KI - 0.5 && ad < 150 && rnd() < N.super * 0.1) return out(turn | BTN.U | BTN.SPEC);
      if (p.gr && q.gr) return reach ? tap(turn | (p.chain === 2 && b.up ? BTN.U : 0)) : out(to);
      if (p.gr) { if (dy < -70 && level > 1) return out(to | (b.last & BTN.JUMP ? 0 : BTN.JUMP)); return reach ? tap(turn) : out(to); }
      return tap((ad > 50 ? to : turn) | (p.combo >= 5 ? BTN.D : 0) | (p.vy < 0 ? BTN.JUMP : 0));
    }
  } else b.n = 0;

  // Defensa: una sola tirada por amenaza
  const shot = sim.shots.some(s => s.own === q.id && Math.abs(s.x - p.x) < 170 && (s.x - p.x) * s.vx < 0 && Math.abs(s.y - p.y + 40) < 110);
  const danger = shot || q.stun <= 0 && ((ad < 125 && Math.abs(dy) < 100 && q.cd < 0.14 && q.face === -Math.sign(dx)) || q.rush > 0 && ad < 190 || q.slam && ad < 170);
  if (danger && !b.saw) { b.saw = true; if (rnd() < N.bloquea && p.ki > 14) b.guard = sim.tick + 14 + Math.floor(rnd() * 16); }
  if (!danger) b.saw = false;
  if (p.gr && sim.tick < b.guard) return out(BTN.D | turn);

  // Castigo: el rival acaba de fallar o tiene la guardia rota
  if (reach && p.gr && p.cd <= 0 && q.inv <= 0 && (q.cd > 0.2 || q.stun > 0.2) && rnd() < N.castiga * 0.25) return tap(turn);

  if (sim.tick < b.until) return b.btn & BTN.ATK ? tap(b.btn & ~BTN.ATK | turn) : out(b.btn);
  b.until = sim.tick + Math.round(N.cada * (0.7 + rnd() * 0.6));
  const r = rnd(), [r0, r1] = ALCANCE[k] || [0, 200], far = r0 > 70;
  if (p.ki >= HYPER_KI - 0.5 && q.inv <= 0 && (far ? ad < 420 : ad < 120) && rnd() < N.super) { b.btn = 0; return out(turn | BTN.U | BTN.SPEC); }
  const want = k === 'batido' ? p.hp < p.mx * 0.75 : ad >= r0 && ad <= r1 && q.inv <= 0;
  if (want && p.sd <= 0 && p.ki >= CHARACTERS[p.ch].spec.ki + 8 && rnd() < N.spec) { b.btn = 0; return out(turn | BTN.SPEC); }
  if (ad > 104) {
    if (r < N.pasivo) b.btn = rnd() < 0.4 ? away : 0;
    else if (r > 0.93 && p.ki > 40) b.btn = to | BTN.DASH;
    else if (r > 0.82) b.btn = to | BTN.JUMP;
    else b.btn = to;
  } else if (q.inv > 0) b.btn = away;
  else if (r < N.pasivo) b.btn = rnd() < 0.5 ? away : 0;
  else if (r < N.pasivo + 0.1) b.btn = away | BTN.JUMP;
  else if (r > 0.94 && level > 1 && p.gr) b.btn = BTN.U | BTN.ATK;
  else b.btn = BTN.ATK;
  return b.btn & BTN.ATK ? tap(b.btn & ~BTN.ATK | turn) : out(b.btn);
}

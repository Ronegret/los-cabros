import { BTN, DT, TICK, T, PHYS, KI_MAX, ITEMS, ENEMIES, RULES, WEAPONS, CHARACTERS, CHAPAS_PER_SEED, GESTO } from './config.js';
import { LEVELS, levelIndex } from './levels.js';
import { stepPlayer, newPlayer, moveBody, MOVE_KEYS } from './physics.js';
import { stepBoss } from './bosses.js';
import { special, hyper, slam, rush } from './specials.js';
import { CABROS } from './cabros/index.js';

const G = 1700, WAKE = 1050, VIEW = 1700;
const r1 = v => Math.round(v * 10) / 10;
// La furgoneta es mucho más baja que el robot
const VAN = { ...ENEMIES.frigotron, w: 150, h: 80 };
const dim = e => (e.s === 'furgo' ? VAN : ENEMIES[e.k]);
export const newStats = () => ({ kills: 0, dmg: 0, friend: 0, drinks: 0, water: 0, deaths: 0, chapas: 0, burgers: 0, paga: 0 });

// Simulación autoritativa de un nivel. No sabe nada de red ni de pantallas: entra gente con entradas, salen instantáneas.
export class Sim {
  constructor(level, { weapons = [0, 1], rng = Math.random } = {}) {
    this.level = typeof level === 'string' ? LEVELS[levelIndex(level)] : level;
    this.rules = RULES.aventura; this.pvp = false;
    this.weapons = [...weapons];
    this.rng = rng;
    this.tick = 0; this.nextId = 1;
    this.players = new Map(); this.enemies = []; this.shots = []; this.drops = []; this.events = []; this.later = [];
    this.taken = this.level.items.map(() => false);
    this.chapas = 0; this.check = -1; this.locked = false; this.bossId = 0;
    this.done = false; this.endAt = 0; this.wipeAt = 0;
    for (const e of this.level.enemies) this.spawn(e.k, e.x, e.y);
  }

  get time() { return this.tick * DT; }
  rand(a, b) { return a + this.rng() * (b - a); }
  pick(a) { return a[Math.floor(this.rng() * a.length)]; }
  ev(t, data) { this.events.push({ t, ...data }); }
  alive() { return [...this.players.values()].filter(p => p.st === 0); }
  after(sec, fn) { this.later.push({ at: this.tick + Math.round(sec * TICK), fn }); }
  bounds() { const a = this.level.arena; return this.locked ? [a.x0, a.x1] : [0, this.level.width]; }
  respawnPoint() { return this.check >= 0 ? this.level.checkpoints[this.check] : this.level.spawn; }
  nearest(x, y) {
    let best = null, d = Infinity;
    for (const p of this.players.values()) if (p.st === 0) { const q = Math.hypot(p.x - x, p.y - 37 - y); if (q < d) { d = q; best = p; } }
    return best && { p: best, d };
  }

  // Objetivo más cercano para lo que persigue y es de un jugador
  target(s) {
    let best = null, d = 700; const o = this.players.get(s.own);
    for (const e of this.enemies) if (!e.dead && e.k !== 'caja') { const q = Math.hypot(e.x - s.x, e.y - dim(e).h / 2 - s.y); if (q < d) { d = q; best = { x: e.x, y: e.y - dim(e).h / 2 + 37 }; } }
    if (o) for (const p of this.foes(o)) { const q = Math.hypot(p.x - s.x, p.y - 37 - s.y); if (q < d) { d = q; best = p; } }
    return best && { p: best, d };
  }

  addPlayer(id, ch) {
    const lead = this.alive()[0], s = lead || this.respawnPoint();
    const p = newPlayer(id, ch, s.x + (lead ? 0 : this.players.size * 34), s.y - 2);
    Object.assign(p, { queue: [], credit: 0, starve: 0, ack: 0, stats: newStats(), sx: p.x, sy: p.y, back: 0, away: false });
    this.players.set(id, p);
    return p;
  }
  removePlayer(id) { this.players.delete(id); }

  input(id, list) {
    const p = this.players.get(id);
    if (!p || !Array.isArray(list)) return;
    for (const it of list.slice(0, 40)) {
      if (!Array.isArray(it)) continue;
      const [seq, btn, w] = it;
      if (!Number.isInteger(seq) || !Number.isInteger(btn) || !Number.isInteger(w)) continue;
      const last = p.queue.length ? p.queue[p.queue.length - 1][0] : p.ack;
      if (seq > last && p.queue.length < 60) p.queue.push([seq, btn & 1023, w]);
    }
  }

  spawn(k, x, y, extra) {
    const d = ENEMIES[k], n = Math.max(1, this.players.size);
    const hp = k === 'caja' ? 1 : Math.round(d.hp * (d.boss ? 1 + 0.6 * (n - 1) : 1 + 0.3 * (n - 1)));
    const e = { id: this.nextId++, k, x, y, vx: 0, vy: 0, hp, mx: hp, f: -1, s: 'idle', t: this.rng() * 0.8, hx: x, hy: y, ...extra };
    this.enemies.push(e);
    return e;
  }
  shoot(k, x, y, vx, vy, o = {}) {
    const s = { id: this.nextId++, k, x, y, vx, vy, own: 0, dmg: 10, r: 12, life: 4, g: 0, t: 0, ...o };
    this.shots.push(s);
    return s;
  }
  drop(k, x, y) { this.drops.push({ id: this.nextId++, k, x, y: y - 16, vx: this.rand(-90, 90), vy: -380, life: 14 }); }

  // ---------- Pelea: lo que comparten la arena y el duelo ----------
  pel(p) { return this.pvp ? CABROS[CHARACTERS[p.ch].id].pelea : undefined; }
  vivo(p) { return this.players.get(p.id) === p && p.st === 0; }
  cab(p, k, o) { this.ev('cabro', { p: p.id, k, x: Math.round(p.x), y: Math.round(p.y), f: p.face, ...o }); }
  // Deja a cero todo lo que no debe pasar de una vida o de una ronda a la siguiente
  limpia(p) {
    const P = this.pel(p);
    Object.assign(p, { anc: 0, act: 0, rev: 0, vm: 1, vt: 0, res: 0, hs: 0, mb: 0, can: 0, lz: 0, sb: 0, tn: P?.trago ? P.trago.n || 1 : 0, tr: 0, arm: 0, flojo: 0, noAt: 0, mach: 0, paso: 0, pasoT: -99, z: {} });
    this.shots = this.shots.filter(s => s.own !== p.id || !s.suyo);
  }
  // Golpes con trato especial: { multi } forma parte de una ráfaga, { agarre } no se puede bloquear
  con(op, fn) { const a = this.op; this.op = op; const r = fn(); this.op = a; return r; }
  pega(p, q, dmg, kx, ky, op) { this.con(op || this.op, () => this.strike(p, q, dmg, kx, ky)); }
  // Paso previo a cualquier golpe entre jugadores. g: { dmg, kx, ky }. Devuelve false si no llega a dar.
  antes(p, q, g) {
    if (p.flojo > 0) g.dmg *= 0.8;
    this.pel(p)?.pega?.(this, p, q, g);
    return this.pel(q)?.recibe?.(this, q, p, g) !== false;
  }
  cubre(p, q) { return q.blk && q.gr && q.stun <= 0 && q.face === -(Math.sign(q.x - p.x) || p.face); }
  // Aturdir: con tope y sin encadenar
  aturde(p, q, s, k) {
    if (q.st !== 0 || q.inv > 0.1 || q.dash > 0 || q.arm > 0 || this.tick < (q.noAt || 0)) return false;
    if (this.cubre(p, q)) { this.ev('block', { p: q.id, x: Math.round(q.x), y: Math.round(q.y - 46) }); return false; }
    s = Math.min(GESTO.aturde, s);
    Object.assign(q, { stun: Math.max(q.stun, s), vx: 0, chg: 0, rush: 0, noAt: this.tick + Math.round((s + GESTO.inmune) * TICK) });
    this.ev('aturde', { p: q.id, k, s }); return true;
  }
  ritmo(p, vm, vt) { p.vm = vm; p.vt = vt; } // más rápido o más lento durante un rato
  clava(p, s) { p.anc = Math.max(p.anc, s); p.act = 3; p.vx = 0; p.chg = 0; }
  delante(p, d, alto = 70) {
    let best = null, b = d;
    for (const q of this.foes(p)) { const x = (q.x - p.x) * p.face; if (x > -20 && x < b && Math.abs(q.y - p.y) < alto && q.inv <= 0.1 && q.dash <= 0) { b = x; best = q; } }
    return best;
  }
  // Agarre: el rival va donde diga pon(t de 0 a 1) hasta que acaba o le pegan a quien agarra
  agarra(p, q, s, pon, fin) {
    let t = 0; this.clava(p, s); q.chg = q.rush = q.slam = 0; q.noAt = this.tick + Math.round((s + GESTO.inmune) * TICK);
    const va = () => {
      if (!this.vivo(p) || !this.vivo(q) || p.stun > 0) { q.stun = Math.min(q.stun, 0.2); p.anc = 0; return; }
      t += DT; q.stun = 0.15; q.vx = q.vy = 0; p.anc = Math.max(p.anc, DT * 2); p.act = 3;
      if (t >= s) { p.anc = 0; fin?.(); return; }
      const r = pon(t / s, t); if (r) { q.x = r[0]; q.y = Math.min(r[1], this.suelo(r[0], p.y) ?? r[1]); }
      this.after(DT, va);
    };
    q.stun = 0.15; this.after(DT, va);
  }
  // Suelo firme bajo un punto, o null
  suelo(x, y) { let s = null; for (const w of this.level.solids) if (!w.hazard && x > w.x && x < w.x + w.w && w.y >= y - 30 && (s === null || w.y < s)) s = w.y; return s; }
  bebe(p) {
    const T = this.pel(p)?.trago; if (!T) return;
    p.tr = T.dura ?? GESTO.efecto; p.stats.drinks++; T.hace?.(this, p); this.ev('trago', { p: p.id, n: T.nombre });
  }
  tic(p) {
    for (const k of ['arm', 'flojo']) p[k] = Math.max(0, (p[k] || 0) - DT);
    if (p.tr > 0 && (p.tr = Math.max(0, p.tr - DT)) === 0) this.pel(p)?.trago?.acaba?.(this, p);
    if (this.live !== false) this.pel(p)?.tic?.(this, p);
  }

  // ---------- Bucle principal ----------
  step() {
    this.tick++;
    for (let i = this.later.length - 1; i >= 0; i--) if (this.later[i].at <= this.tick) this.later.splice(i, 1)[0].fn();
    const b = this.bounds();
    for (const p of this.players.values()) this.stepPlayer(p, b);
    if (this.pvp) for (const p of this.players.values()) if (p.st === 0) this.tic(p);
    for (const e of this.enemies) this.stepEnemy(e);
    this.enemies = this.enemies.filter(e => !e.dead);
    for (const s of this.shots) this.stepShot(s);
    this.shots = this.shots.filter(s => !s.dead);
    this.stepDrops();
    this.stepRules();
  }

  stepPlayer(p, b) {
    p.inv = Math.max(0, p.inv - DT);
    if (p.st === 1) {
      // Caído: se consumen las entradas sin moverse para no acumular retraso
      if (p.queue.length) { p.ack = p.queue[p.queue.length - 1][0]; p.queue.length = 0; }
      if (this.tick >= p.back && this.alive().length) this.revive(p, this.alive()[0]);
      return;
    }
    // Un paso por tic de reloj, con pequeño crédito para recuperar cortes: acelerar el cliente no da ventaja.
    p.credit = Math.min(15, p.credit + 1);
    let n = Math.min(p.credit, p.queue.length, p.queue.length > 4 ? 2 : 1);
    if (!n) { if (++p.starve > 20) this.advance(p, 0, p.w, b); return; }
    p.starve = 0;
    while (n-- > 0 && p.st === 0) { const [seq, btn, w] = p.queue.shift(); p.ack = seq; p.credit--; this.advance(p, btn, w, b); }
  }

  advance(p, btn, w, b) {
    const P = this.pel(p);
    if (p.chg > 0) { if ((btn & BTN.ATK) && !(p.pb & BTN.ATK)) p.mach = Math.min(8, (p.mach || 0) + 1); } else p.mach = 0;
    const mach = p.mach, parado = p.hs > 0, out = stepPlayer(p, btn, w, this.weapons, this.level.solids, b, this.rules);
    if (parado) return;
    if (out.jump || out.dash || out.bounce) this.ev(out.dash ? 'dash' : out.bounce ? 'bounce' : 'jump', { p: p.id, x: r1(p.x), y: r1(p.y), n: out.jump });
    if (out.fire >= 0) this.fire(p, out.fire, btn);
    if (out.spec) { p.fz = out.lv; this.ev('spec', { p: p.id, h: out.hyper ? 1 : 0, lv: Math.round(out.lv * 100) / 100, x: r1(p.x), y: r1(p.y) }); if (P) { if (out.hyper) { p.inv = Math.max(p.inv, 0.35); if (this.cine) this.cine(p, () => P.super(this, p, btn)); else P.super(this, p, btn); } else if (out.lv > 0) P.cargado(this, p, btn, out.lv, mach); else P.especial(this, p, btn); } else if (out.hyper) hyper(this, p, btn); else if (out.lv > 0) CABROS[CHARACTERS[p.ch].id].lanza(this, p, btn, out.lv); else special(this, p, btn); }
    if (out.bebe) this.ev('bebe', { p: p.id });
    if (out.trago) this.bebe(p);
    if (out.mofa) this.ev('say', { p: p.id, b: 1, s: P?.frase || CHARACTERS[p.ch].lines[0] });
    if (out.burla) { p.ki = Math.min(KI_MAX, p.ki + GESTO.kiBurla); this.ev('mofa', { p: p.id }); }
    if (out.slam) { const cab = CABROS[CHARACTERS[p.ch].id]; if (p.fz > 0 && cab.cae) cab.cae(this, p, p.fz); else slam(this, p); }
    if (p.rush > 0) rush(this, p);
    if (p.gr && !p.one && this.level.solids.some(s => s.k !== 'pinchos' && !s.one && p.y === s.y && p.x > s.x + 40 && p.x < s.x + s.w - 40)
      && !this.level.solids.some(s => s.hazard && Math.abs(p.x - s.x - s.w / 2) < s.w / 2 + 60)) { p.sx = p.x; p.sy = p.y; }
    for (const s of this.level.solids) if (s.hazard && p.x + 15 > s.x && p.x - 15 < s.x + s.w && p.y > s.y && p.y - 60 < s.y + s.h && p.inv <= 0) {
      this.hurt(p, 14, Math.sign(p.x - s.x - s.w / 2) || 1); p.vy = -620;
    }
    if (p.y > 20 * T && !this.pvp) {
      this.ev('fall', { p: p.id });
      const hp = p.hp - 18;
      p.x = p.sx; p.y = p.sy - 4; p.vx = p.vy = 0; p.dash = 0;
      p.inv = 0; this.hurt(p, 18, 0); p.inv = 1.6;
      if (hp <= 0) return;
    }
    this.collect(p);
    this.level.checkpoints.forEach((c, i) => {
      if (i > this.check && p.x > c.x) { this.check = i; this.ev('check', { i, x: c.x, y: c.y }); for (const q of this.players.values()) if (q.st === 0) q.hp = Math.min(q.mx, q.hp + 15); }
    });
  }

  // ---------- Consumibles ----------
  collect(p) {
    const near = o => Math.abs(o.x - p.x) < 36 && Math.abs(o.y - (p.y - 37)) < 56;
    this.level.items.forEach((it, i) => { if (!this.taken[i] && near(it) && this.consume(p, it.k, it.x, it.y)) this.taken[i] = true; });
    for (const d of this.drops) if (!d.dead && d.life < 13.6 && near(d) && this.consume(p, d.k, d.x, d.y)) d.dead = true;
  }

  consume(p, k, x, y) {
    const c = CHARACTERS[p.ch];
    if (k[0] === 'w') {
      const w = +k[1];
      if (!this.weapons.includes(w)) this.weapons.push(w);
      this.ev('weapon', { p: p.id, w, x, y });
      return true;
    }
    if (k === 'chapa') {
      p.stats.chapas++; this.chapas++;
      this.ev('chapa', { p: p.id, x, y });
      if (this.chapas % CHAPAS_PER_SEED === 0) { this.drop('semilla', p.x, p.y - 60); this.ev('say', { p: p.id, s: '¡50 chapas! ¡Semilla para el equipo!' }); }
      return true;
    }
    const it = ITEMS[k];
    let ki = it.ki || 0;
    if (k === 'burger') ki *= c.burger || 1;
    // Lo que no hace falta se queda para el compañero
    if (ki > 0 && p.ki > 97 && p.hp >= p.mx) return false;
    p.ki = Math.max(0, Math.min(KI_MAX, p.ki + ki));
    if (it.hp > 0) p.hp = Math.min(p.mx, p.hp + it.hp);
    else if (it.hp < 0) p.hp = Math.max(1, p.hp + it.hp);
    if (k === 'burger') p.stats.burgers++;
    if (it.sober) { p.fx = [0, 0, 0, 0]; p.stats.water++; }
    let fx = -1;
    if (it.drink) {
      fx = Math.floor(this.rng() * 4) % 4;
      p.fx[fx] = Math.max(p.fx[fx], it.drink * (fx ? c.drunk || 1 : 1));
      if (fx === 2) p.wob = this.rand(0, 3);
      p.stats.drinks++;
    }
    this.ev('item', { p: p.id, k, x, y, fx });
    return true;
  }

  heal(p, n) { p.hp = Math.min(p.mx, p.hp + n); }

  // ---------- Armas del jugador ----------
  fire(p, w, btn) {
    const c = CHARACTERS[p.ch], def = WEAPONS[w], up = !!(btn & BTN.U), f = p.face, y = p.y - 46, N = w === 1 ? this.pel(p) : null; let g = null;
    if (N) { p.paso = this.tick - p.pasoT < 0.75 * TICK ? (p.paso + 1) % N.normal.length : 0; p.pasoT = this.tick; g = N.normal[p.paso]; N.golpe?.(this, p); if (!this.move) p.cd = def.cd * (g.cd || 1); }
    this.ev('fire', { p: p.id, w, ...(g && { i: p.paso }) });
    if (w <= 1) {
      const reach = g?.a || (w ? 88 : 56), x0 = f > 0 ? p.x - 12 : p.x - reach, box = [x0, p.y - (up ? 150 : 96), reach + 12, up ? 130 : 104];
      const inBox = (x, yy, hw, h) => x + hw > box[0] && x - hw < box[0] + box[2] && yy > box[1] && yy - h < box[1] + box[3];
      const dmg = def.dmg * c.melee * (g ? (this.move && g.dd) || g.d : 1), kk = g?.k ?? 1, kl = g?.l ?? 1;
      this.normal = true;
      for (const e of this.enemies) { const d = dim(e); if (inBox(e.x, e.y, d.w / 2, d.h)) this.hitEnemy(e, dmg, p, f * (w ? 420 : 220), w ? -260 : -120); }
for (const q of this.foes(p)) if (inBox(q.x, q.y, 17, 74)) this.strike(p, q, dmg, f * (w ? 420 : 220) * (c.push || 1) * kk, up ? -620 : (w ? -280 : -140) * kl);
      this.normal = false;
      for (const s of this.shots) if (s.own !== p.id && s.hp > 0 && inBox(s.x, s.y + s.r, s.r, s.r * 2)) { s.hp -= dmg; this.ev('crash', { k: 'bola', x: r1(s.x), y: r1(s.y) }); }
      for (const s of this.shots) if (s.raqueta && inBox(s.x, s.y, s.r + 16, s.r * 2 + 16)) s.raqueta(p, up);
      // El bate devuelve los proyectiles
      if (w === 1) for (const s of this.shots) if ((this.pvp ? s.own !== p.id : !s.own) && !s.ground && !s.beam && !s.fijo && inBox(s.x, s.y, s.r + 10, s.r * 2 + 10)) {
        s.own = p.id; s.dmg *= 2.2; s.life = 3; s.homing = 0; s.wait = 0;
        s.vx = f * Math.max(620, Math.abs(s.vx) * 1.4); s.vy = up ? -520 : -120; this.ev('parry', { p: p.id, x: r1(s.x), y: r1(s.y) });
      }
      return;
    }
    const dmg = def.dmg * c.range, o = { own: p.id, dmg };
    if (w === 2) this.shoot('botella', p.x + f * 18, y - 10, f * (up ? 330 : 560) + p.vx * 0.3, up ? -820 : -330, { ...o, g: 1500, r: 12, splash: 74 });
    if (w === 3) {
      this.shoot('cohete', p.x + f * 40, y - 6, up ? f * 430 : f * 780, up ? -640 : 0, { ...o, r: 12, splash: 135, life: 2 });
      if (!up) p.vx -= f * 240;
    }
    if (w === 4) this.shoot('chancla', p.x + f * 20, y, f * 700, up ? -480 : 0, { ...o, r: 18, pierce: true, boom: true, life: 2.4, hits: {} });
  }

  // A quién puede herir este jugador: en la aventura solo a los amigos cuando lleva «mal beber»; los modos de pelea lo cambian.
  foes(p) { return this.pvp || p.fx[3] > 0 ? [...this.players.values()].filter(q => q !== p && q.st === 0) : []; }
  // Golpe de un jugador a otro. kx/ky es el empujón base.
  strike(p, q, dmg, kx, ky) { // eslint-disable-line no-unused-vars
    if (q.inv > 0) return;
    p.stats.friend += dmg * 0.4; this.ev('friend', { p: p.id, q: q.id }); this.hurt(q, dmg * 0.4, Math.sign(kx) || 1);
  }
  // Golpe en círculo a enemigos y rivales
  area(p, x, y, r, dmg, push = 400, lift = -320, stun = 0) {
    let n = 0; const c = CHARACTERS[p.ch];
    for (const e of this.enemies) { const d = dim(e); if (Math.hypot(Math.max(0, Math.abs(e.x - x) - d.w / 2), Math.max(0, Math.abs(e.y - d.h / 2 - y) - d.h / 2)) < r) { n++; this.hitEnemy(e, dmg, p, (Math.sign(e.x - x) || p.face) * push, lift); if (stun && !d.boss) { e.kb = stun; e.vx = 0; } } }
    for (const q of this.foes(p)) if (Math.hypot(Math.max(0, Math.abs(q.x - x) - 17), Math.max(0, Math.abs(q.y - 37 - y) - 37)) < r) { n++; this.strike(p, q, dmg, (Math.sign(q.x - x) || p.face) * push * (c.push || 1), lift); if (stun && q.st === 0 && q.dash <= 0 && !q.blk) q.stun = Math.max(q.stun, stun * 0.5); }
    return n;
  }

  hitEnemy(e, dmg, p, kx = 0, ky = 0) {
    if (e.dead || e.hp <= 0 || e.shield) return;
    const d = dim(e);
    dmg = Math.max(1, Math.round(dmg * this.rand(0.9, 1.1)));
    e.hp -= dmg; e.hurt = 0.18;
    if (!d.boss && e.k !== 'caja') { e.vx = kx * (e.k === 'croqueta' ? 1 : 0.6); e.vy = ky; e.kb = 0.22; }
    if (p) p.stats.dmg += dmg;
    this.ev('hit', { x: r1(e.x), y: r1(e.y - d.h * 0.6), d: dmg, e: e.id });
    if (e.hp <= 0) this.killEnemy(e, p);
  }

  killEnemy(e, p) {
    const d = dim(e);
    e.dead = true;
    if (p && e.k !== 'caja') p.stats.kills++;
    this.ev('die', { k: e.k, x: r1(e.x), y: r1(e.y) });
    if (e.k === 'croqueta') for (const s of [-1, 1]) this.spawn('croquetita', e.x + s * 12, e.y - 8, { vx: s * 200, vy: -380, kb: 0.4, f: s });
    if (d.boss) {
      this.shots = this.shots.filter(s => s.own); this.locked = false; this.bossId = 0; this.endAt = this.tick + 5 * TICK;
      for (const m of this.enemies) if (m !== e && !m.dead) { m.dead = true; this.ev('die', { k: m.k, x: r1(m.x), y: r1(m.y) }); }
      for (let i = 0; i < 6; i++) this.drop(i % 2 ? 'burger' : 'chapa', e.x, e.y - 60);
      return;
    }
    const r = this.rng();
    if (e.k === 'caja') { if (r < 0.24) this.drop('burger', e.x, e.y); else if (r < 0.36) this.drop('agua', e.x, e.y); else if (r < 0.52) this.drop('cerveza', e.x, e.y); else this.drop('chapa', e.x, e.y); }
    else if (e.k !== 'croqueta') { if (r < 0.2) this.drop('burger', e.x, e.y); else if (r < 0.24) this.drop('semilla', e.x, e.y); else if (r < 0.32) this.drop(this.pick(['cerveza', 'chupito']), e.x, e.y); else if (r < 0.7) this.drop('chapa', e.x, e.y); }
  }

  explode(x, y, rad, dmg, own) {
    this.ev('boom', { x: r1(x), y: r1(y), r: rad });
    const p = this.players.get(own);
    if (own) {
      for (const e of this.enemies) { const d = dim(e), dx = Math.max(0, Math.abs(e.x - x) - d.w / 2), dy = Math.max(0, Math.abs(e.y - d.h / 2 - y) - d.h / 2), q = Math.hypot(dx, dy); if (q < rad) this.hitEnemy(e, dmg * (1 - 0.4 * q / rad), p, Math.sign(e.x - x) * 380, -380); }
      if (p) for (const q of this.foes(p)) { const h = Math.hypot(q.x - x, q.y - 37 - y); if (h < rad + 15) this.strike(p, q, dmg * (1 - 0.4 * h / (rad + 15)), (Math.sign(q.x - x) || 1) * 420, -420); }
      // Salto-bazuca: empuja al que dispara sin hacerle daño
      if (p && rad > 100 && p.st === 0 && Math.hypot(p.x - x, p.y - 37 - y) < rad) { p.vy = -820; p.gr = 0; p.jmp = 1; }
    } else for (const q of this.players.values()) if (q.st === 0 && Math.hypot(q.x - x, q.y - 37 - y) < rad) this.hurt(q, dmg, Math.sign(q.x - x));
  }

  hurt(p, dmg, dir = 0) {
    if (p.st !== 0 || p.inv > 0 || p.dash > 0) return false;
    p.hp = Math.max(0, p.hp - Math.round(dmg)); p.inv = 0.95;
    if (dir) { p.vx = dir * 380; p.vy = -330; p.gr = 0; }
    p.stun = 0.16;
    this.ev('hurt', { p: p.id, d: Math.round(dmg), x: r1(p.x), y: r1(p.y - 60) });
    if (p.hp <= 0) {
      p.st = 1; p.back = this.tick + 5 * TICK; p.stats.deaths++; p.fx = [0, 0, 0, 0];
      this.ev('down', { p: p.id, x: r1(p.x), y: r1(p.y) });
      if (!this.alive().length) this.wipeAt = this.tick + Math.round(2.4 * TICK);
    }
    return true;
  }
  revive(p, at) {
    Object.assign(p, { st: 0, hp: Math.round(p.mx * 0.7), ki: Math.max(p.ki, 60), x: at.x, y: at.y - 4, vx: 0, vy: 0, stun: 0, dash: 0, chg: 0, imp: 0, flt: 0, inv: 2.2, sx: at.sx ?? at.x, sy: at.sy ?? at.y });
    this.ev('up', { p: p.id, x: r1(p.x), y: r1(p.y) });
  }

  // ---------- Enemigos ----------
  stepEnemy(e) {
    if (e.dead) return;
    const d = dim(e);
    e.hurt = Math.max(0, (e.hurt || 0) - DT);
    const n = this.nearest(e.x, e.y - d.h / 2);
    if (d.boss) { stepBoss(this, e, d, n); this.contact(e, d); return; }
    if (!n || Math.abs(n.p.x - e.x) > WAKE) return;
    e.t += DT;
    if (e.y > 21 * T) { e.dead = true; return; }
    const solids = this.level.solids, dx = n.p.x - e.x, dir = Math.sign(dx) || 1;
    if (e.kb > 0) { e.kb -= DT; e.vy += G * DT; moveBody(e, d.w / 2, d.h, solids); return; }
    const walk = speed => {
      const g = e.g;
      if (g && ((e.f > 0 && e.x + d.w / 2 > g.x + g.w - 4) || (e.f < 0 && e.x - d.w / 2 < g.x + 4))) {
        const edge = e.f > 0 ? g.x + g.w + 6 : g.x - 6;
        if (!solids.some(s => s !== g && !s.hazard && edge > s.x && edge < s.x + s.w && Math.abs(s.y - e.y) < 6)) { e.f *= -1; e.turned = true; }
      }
      const a = e.x + e.f * (d.w / 2 + 8);
      if (solids.some(s => s.hazard && a > s.x && a < s.x + s.w && Math.abs(s.y - e.y) < 40)) { e.f *= -1; e.turned = true; }
      e.vx = e.f * speed;
    };
    const fall = () => { e.vy = Math.min(900, e.vy + G * DT); e.g = moveBody(e, d.w / 2, d.h, solids) || (e.vy > 60 ? null : e.g); if (e.hitWall) { e.f = -e.hitWall; e.turned = true; } };
    e.turned = false;

    switch (e.k) {
      case 'caja': e.vx *= 0.9; fall(); return;
      case 'croqueta': case 'croquetita':
        walk(e.k === 'croqueta' ? 78 : 130); fall();
        if (e.g && e.t > 1.6) { e.t = this.rand(0, 0.8); if (Math.abs(dx) < 330) { e.f = dir; e.vy = -430; } }
        break;
      case 'paloma': // Planea y se lanza en picado
        if (e.s === 'idle') {
          e.x += Math.sin(e.t * 1.3) * 1.3; e.y = e.hy + Math.sin(e.t * 2.6) * 16; e.f = dir;
          if (Math.abs(dx) < 330 && e.t > 1.4) { e.s = 'aim'; e.t = 0; this.ev('coo', { x: r1(e.x), y: r1(e.y) }); }
        } else if (e.s === 'aim') { if (e.t > 0.45) { const a = Math.atan2(n.p.y - 30 - e.y, dx); e.vx = Math.cos(a) * 560; e.vy = Math.sin(a) * 560; e.f = dir; e.s = 'dive'; e.t = 0; } }
        else if (e.s === 'dive') { e.x += e.vx * DT; e.y += e.vy * DT; if (e.t > 0.75 || e.y > e.hy + 320) { e.s = 'back'; e.t = 0; } }
        else { e.x += Math.sign(e.hx - e.x) * 120 * DT; e.y += (e.hy - e.y) * 2 * DT; if (Math.abs(e.y - e.hy) < 12) { e.s = 'idle'; e.t = 0; } }
        break;
      case 'patinete': // Pasea, avisa y embiste; si choca se queda aturdido
        if (e.s === 'idle') { walk(90); if (Math.abs(dx) < 420 && Math.abs(n.p.y - e.y) < 120 && e.t > 1) { e.s = 'aim'; e.t = 0; e.f = dir; e.vx = 0; this.ev('bell', { x: r1(e.x), y: r1(e.y) }); } }
        else if (e.s === 'aim') { e.vx = 0; if (e.t > 0.55) { e.s = 'dash'; e.t = 0; } }
        else if (e.s === 'dash') { walk(520); if (e.turned || e.t > 1.2) { e.s = 'stun'; e.t = 0; e.vx = 0; } }
        else { e.vx = 0; if (e.t > 1.1) { e.s = 'idle'; e.t = 0; } }
        fall(); if (e.s === 'dash' && e.hitWall) { e.s = 'stun'; e.t = 0; }
        break;
      case 'jubilado': // Critica la obra y lanza la dentadura
        e.vx = 0; e.f = dir; fall();
        if (e.s === 'idle' && n.d < 560 && e.t > 1.7) { e.s = 'aim'; e.t = 0; }
        else if (e.s === 'aim' && e.t > 0.5) {
          const tt = 0.85; this.shoot('dentadura', e.x + e.f * 14, e.y - 62, Math.max(-520, Math.min(520, dx / tt)), (n.p.y - 40 - (e.y - 62)) / tt - 0.5 * 1300 * tt, { g: 1300, dmg: 12, r: 11 });
          e.s = 'idle'; e.t = 0; if (this.rng() < 0.4) this.ev('esay', { e: e.id, s: this.pick(['Eso está torcido.', 'En mis tiempos había respeto.', '¡Echa más cemento!', 'Así no se hace, chaval.']) });
        }
        break;
      case 'influencer': // El flash ralentiza
        if (e.s === 'idle') { e.f = Math.abs(dx) < 500 ? dir : e.f; walk(Math.abs(dx) < 170 ? 0 : 95); if (Math.abs(dx) < 270 && e.t > 1.5) { e.s = 'aim'; e.t = 0; } }
        else if (e.s === 'aim') {
          e.vx = 0;
          if (e.t > 0.65) {
            this.ev('flash', { x: r1(e.x + e.f * 24), y: r1(e.y - 60), f: e.f }); e.s = 'rest'; e.t = 0;
            for (const p of this.alive()) { const q = (p.x - e.x) * e.f; if (q > -10 && q < 300 && Math.abs(p.y - e.y) < 110 && this.hurt(p, 9, e.f)) p.fx[1] = Math.max(p.fx[1], 2.5); }
          }
        } else { e.vx = 0; if (e.t > 0.9) { e.s = 'idle'; e.t = 0; } }
        fall(); break;
      case 'roomba': walk(Math.abs(dx) < 380 && Math.abs(n.p.y - e.y) < 60 ? 230 : 120); fall(); break;
      case 'tostadora':
        e.vx = 0; e.f = dir; fall();
        if (e.s === 'idle' && n.d < 520 && e.t > 1.5) { e.s = 'aim'; e.t = 0; }
        else if (e.s === 'aim' && e.t > 0.5) { for (const s of [0.75, 1.15]) this.shoot('tostada', e.x, e.y - 44, dx * s * 0.75, -820, { g: 1300, dmg: 12, r: 13 }); e.vy = -260; e.s = 'idle'; e.t = 0; this.ev('ding', { x: r1(e.x), y: r1(e.y) }); }
        break;
    }
    this.contact(e, d);
  }

  contact(e, d) {
    if (e.dead || !d.dmg || e.hp <= 0) return;
    for (const p of this.players.values()) {
      if (p.st !== 0 || Math.abs(p.x - e.x) > d.w / 2 + 13 || p.y < e.y - d.h || p.y - 66 > e.y) continue;
      // Pisotón al estilo clásico
      if (d.stomp && p.vy > 80 && p.y < e.y - d.h * 0.45) {
        p.vy = -PHYS.jump * 0.82; p.gr = 0; p.jmp = 1; p.cut = 0; p.inv = Math.max(p.inv, 0.15);
        this.ev('stomp', { p: p.id, x: r1(e.x), y: r1(e.y - d.h) }); this.hitEnemy(e, 18, p, 0, 0);
        if (e.s === 'dive') e.s = 'back';
      } else if (e.s !== 'stun') this.hurt(p, d.boss && e.s === 'furgo' ? 26 : d.dmg, Math.sign(p.x - e.x) || 1);
    }
  }

  // ---------- Proyectiles ----------
  stepShot(s) {
    s.t += DT; s.life -= DT;
    if (s.life <= 0) { s.dead = true; if (s.splash) this.explode(s.x, s.y, s.splash, s.dmg, s.own); return; }
    if (s.wait > 0) { s.wait -= DT; return; }
    if (s.beam) {
      for (const p of this.alive()) if (p.x > s.x && p.x < s.x + s.w && p.y - 66 < s.y + s.r && p.y > s.y - s.r) this.hurt(p, s.dmg, Math.sign(p.x - s.ox) || 1);
      return;
    }
    if (s.quieto) { s.tic?.(s); return; }
    if (s.zone) { // charco de fuego
      if (this.tick % 18 === 0) { const o = this.players.get(s.own); if (o) this.area(o, s.x, s.y - 14, s.r, s.dmg, 120, -160); }
      return;
    }
    if (s.homing) {
      const n = s.own ? this.target(s) : this.nearest(s.x, s.y);
      if (n) { const a = Math.atan2(n.p.y - 37 - s.y, n.p.x - s.x), v = Math.hypot(s.vx, s.vy), c = Math.atan2(s.vy, s.vx), q = Math.atan2(Math.sin(a - c), Math.cos(a - c)); const na = c + Math.max(-s.homing * DT, Math.min(s.homing * DT, q)); s.vx = Math.cos(na) * v; s.vy = Math.sin(na) * v; }
    }
    const owner = this.players.get(s.own);
    s.tic?.(s); if (s.dead || s.quieto) return;
    if (s.boom && s.t > 0.42) {
      if (!owner) { s.dead = true; return; }
      if (!s.back) { s.back = true; s.hits = {}; }
      const a = Math.atan2(owner.y - 40 - s.y, owner.x - s.x); s.vx = Math.cos(a) * 760; s.vy = Math.sin(a) * 760;
      if (Math.hypot(owner.x - s.x, owner.y - 40 - s.y) < 40) { s.dead = true; return; }
    }
    s.vy += s.g * DT; s.x += s.vx * DT; s.y += s.vy * DT;
    const crash = () => { s.dead = true; if (s.splash) this.explode(s.x, s.y, s.splash, s.dmg, s.own); else this.ev('crash', { k: s.k, x: r1(s.x), y: r1(s.y) }); };
    if (s.y > 22 * T || s.x < -200 || s.x > this.level.width + 200) { s.dead = true; return; }
    if (this.pvp && !s.muro) for (const g of this.shots) if (g.hp > 0 && g.own !== s.own && g !== s && !s.libre && Math.hypot(g.x - s.x, g.y - s.y) < g.r + s.r) { g.hp -= s.dmg || 15; crash(); return; }
    if (!s.ground && !s.boom && !s.libre) for (const w of this.level.solids) {
      if (w.hazard || s.x < w.x || s.x > w.x + w.w || s.y + s.r * 0.6 < w.y || s.y > w.y + w.h) continue;
      if (w.one && (s.vy <= 0 || s.y - s.vy * DT > w.y)) continue;
      if (!s.own && w.one) continue; // lo que cae del cielo atraviesa plataformas
      const top = s.y - s.vy * DT <= w.y + 2 || s.y - w.y < 16;
      if (s.posa && top) { s.y = w.y; s.posa(s, w); if (s.dead || s.quieto) return; }
      if (s.roll || s.rebote) {
        if (s.rebote && s.rebote-- > 0) { if (top) { s.y = w.y - s.r * 0.6; s.vy = -Math.abs(s.vy) * 0.8 - 160; } else { s.vx *= -1; s.x += s.vx * DT * 2; } this.ev('bote', { x: r1(s.x), y: r1(s.y) }); continue; }
        if (s.roll && top) { s.y = w.y - s.r * 0.6; s.vy = 0; continue; }
      }
      if (s.fire) { this.shoot('llama', s.x, w.y, 0, 0, { own: s.own, dmg: 9, r: 62, life: 2.6, zone: true }); }
      crash(); return;
    }
    if (s.ground && this.locked) { const [a, b] = this.bounds(); if (s.x < a || s.x > b) { s.dead = true; return; } }
    if (s.own) {
      for (const e of this.enemies) {
        const d = dim(e);
        if (e.dead || Math.abs(e.x - s.x) > d.w / 2 + s.r || s.y < e.y - d.h - s.r || s.y > e.y + s.r) continue;
        if (s.pierce) { if (!s.hits[e.id]) { s.hits[e.id] = 1; this.hitEnemy(e, s.dmg, owner, Math.sign(s.vx) * 300, -200); } continue; }
        if (!s.splash) this.hitEnemy(e, s.dmg, owner, Math.sign(s.vx) * 300, -200);
        crash(); return;
      }
      if (owner) for (const q of this.foes(owner)) if (Math.abs(q.x - s.x) < 17 + s.r && s.y > q.y - 76 - s.r * 0.5 && s.y < q.y + s.r * 0.5) {
        if (s.toca) { s.toca(q, s, owner); if (s.dead) return; continue; }
        if (s.pierce) { if (!s.hits['p' + q.id]) { s.hits['p' + q.id] = 1; this.strike(owner, q, s.dmg, Math.sign(s.vx) * 320, -240); } continue; }
        if (!s.splash) this.strike(owner, q, s.dmg, Math.sign(s.vx) * 340, -260);
        crash(); return;
      }
    } else for (const p of this.players.values()) {
      if (p.st !== 0 || Math.abs(p.x - s.x) > 15 + s.r || s.y < p.y - 72 - s.r || s.y > p.y + s.r * 0.6) continue;
      if (this.hurt(p, s.dmg, Math.sign(s.vx) || 1)) { if (s.slow) p.fx[1] = Math.max(p.fx[1], s.slow); if (!s.ground) { crash(); return; } }
    }
  }

  stepDrops() {
    for (const d of this.drops) { d.life -= DT; if (d.life <= 0 || d.y > 22 * T) d.dead = true; d.vy += 1300 * DT; d.vx *= 0.98; d.y += 14; if (moveBody(d, 12, 28, this.level.solids)) d.vx *= 0.8; d.y -= 14; }
    this.drops = this.drops.filter(d => !d.dead);
  }

  // ---------- Reglas del nivel ----------
  stepRules() {
    const { arena, goal } = this.level, live = this.alive();
    if (this.wipeAt && this.tick >= this.wipeAt) {
      this.wipeAt = 0;
      if (!live.length) {
        this.shots = []; this.later = [];
        if (this.bossId) { this.enemies = this.enemies.filter(e => e.x < arena.x0 - 60); this.bossId = 0; this.locked = false; }
        const at = this.respawnPoint(); let i = 0;
        for (const p of this.players.values()) { this.revive(p, { x: at.x + 34 * i++, y: at.y }); p.hp = p.mx; p.ki = Math.max(p.ki, 80); }
        this.ev('wipe', {});
      }
    }
    if (arena && !this.bossId && !this.endAt && live.some(p => p.x > arena.x0 + 90)) {
      this.locked = true;
      for (const p of live) if (p.x < arena.x0 + 60) { p.x = arena.x0 + 70; p.y = Math.min(p.y, arena.y - 4); p.vx = 0; }
      const b = this.spawn(arena.k, arena.x1 - 190, arena.y, { s: 'intro', t: 0, shield: true });
      this.bossId = b.id; this.ev('boss', { k: arena.k, e: b.id });
    }
    if (goal && live.length) {
      const inn = live.filter(p => p.x > goal.x);
      if (inn.length && !this.endAt) { this.endAt = this.tick + (this.players.size > 1 ? 12 : 1) * TICK; this.ev('goal', { p: inn[0].id }); }
      if (this.endAt && inn.length === live.length) this.endAt = Math.min(this.endAt, this.tick + TICK);
    }
    if (this.endAt && this.tick >= this.endAt && live.length) this.done = true;
  }

  snapshot() {
    const px = [...this.players.values()].map(p => p.x), near = o => px.some(x => Math.abs(x - o.x) < VIEW);
    const ev = this.events; this.events = [];
    return {
      n: this.tick,
      p: [...this.players.values()].map(p => ({ id: p.id, m: MOVE_KEYS.map(k => Math.round(+p[k] * 1000) / 1000), f: p.fx.map(v => Math.round(v * 1000) / 1000), hp: p.hp, mx: p.mx, s: p.st, i: p.inv > 0 ? 1 : 0, a: p.ack, b: p.st ? Math.max(0, Math.ceil((p.back - this.tick) / TICK)) : 0 })),
      e: this.enemies.filter(near).map(e => ({ id: e.id, k: e.k, x: r1(e.x), y: r1(e.y), f: e.f, s: e.s, t: Math.round(e.t * 100) / 100, hp: Math.max(0, e.hp), mx: e.mx, h: e.hurt > 0 ? 1 : 0, v: Math.round(e.vx), ...(e.lv !== undefined && { lv: e.lv }) })),
      s: this.shots.filter(near).map(s => ({ id: s.id, k: s.k, x: r1(s.x), y: r1(s.y), vx: Math.round(s.vx), vy: Math.round(s.vy), o: s.own ? 1 : 0, r: s.r, ...(s.w && { w: Math.round(s.w) }), ...(s.e && { e: Math.round(s.e * 100) / 100 }), ...(this.pvp && s.own && { p: s.own }), ...(s.wait > 0 && { q: 1 }), ...(s.zone && { z: s.r }) })),
      d: this.drops.map(d => ({ id: d.id, k: d.k, x: r1(d.x), y: r1(d.y), l: Math.round(d.life) })),
      tk: this.taken.reduce((a, v, i) => (v ? (a[i >> 4] = (a[i >> 4] || 0) | (1 << (i & 15))) : 0, a), Array(Math.ceil(this.taken.length / 16)).fill(0)),
      w: this.weapons, c: this.chapas, k: this.check, l: this.locked ? 1 : 0, z: this.endAt ? Math.max(0, Math.ceil((this.endAt - this.tick) / TICK)) : -1,
      ev,
    };
  }
}

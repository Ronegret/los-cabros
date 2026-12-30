import { S } from './pen.js';
import { ANIM } from './anim/index.js';
import { ESTILO } from './cabros/index.js';

export const hasAnim = (scene, id) => !!ANIM[id] && (scene.textures.exists(`anim_${id}`) || scene.textures.exists(`animhd_${id}`));
const ARMA = [0, 0, 'w_botella', 'w_bazuca', 'w_chancla'];

// Personaje animado fotograma a fotograma (brazos, piernas y cara). Mismo trato que PoseRig: attack, special, salto, tint y pose.
export class Actor {
  constructor(scene, id, scale = 1) {
    const A = this.A = ANIM[id], key = scene.nitido?.has(id) && scene.textures.exists(`animhd_${id}`) || !scene.textures.exists(`anim_${id}`) ? `animhd_${id}` : `anim_${id}`, tx = scene.textures.get(key), q = this.q = A.w ? tx.source[0].width / A.w : 1;
    if (!tx.has('reposo0')) for (const c in A.clips) A.clips[c].f.forEach((f, i) => tx.add(c + i, 0, f[0] * q, f[1] * q, f[2] * q, f[3] * q));
    this.id = id; this.base = scale; this.k = 100 / A.alto; this.im = scene.add.image(0, 0, key, 'reposo0').setScale(this.k / q);
    this.weapon = scene.add.image(0, 0, 'w_bate').setScale(1 / S).setVisible(false); this.box = scene.add.container(0, 0, [this.im, this.weapon]);
    this.expresa = true; this.st = ESTILO[id].pose; this.sq = 0; this.ph = 0; this.lean = 0; this.atk = this.spec = this.giro = this.bur = this.cae = this.dol = 9; this.atkDur = 0.3; this.atkW = 1; this.t = Math.random(); this.suelo = true; this.handX = 19; this.handY = -60;
  }
  attack(w, up) { this.atk = 0; this.up = up; this.atkW = w; this.atkDur = w === 1 ? (up ? 0.3 : 0.32) : 0.28; this.bur = 9; }
  special() { this.spec = 0; this.bur = 9; }
  salto(n = 2) { this.giro = 0; this.nSalto = n; }
  burla() { this.bur = 0; }
  // Orden de escena: manda sobre todo lo demás hasta que acaba (null la quita)
  clip(c, ms) { this.fz = c && this.A.clips[c] ? { c, t: 0, d: ms ? ms / 1000 : this.A.clips[c].d } : null; }
  tint(c) { if (this.lt === c) return; this.lt = c; for (const i of [this.im, this.weapon]) if (c) i.setTintFill(c); else i.clearTint(); }
  pon(c, q) { // q: 0..1 dentro del clip
    const { f, l } = this.A.clips[c], n = f.length, i = l ? Math.floor((((q % 1) + 1) % 1) * n) : Math.min(n - 1, Math.max(0, Math.floor(q * n))), a = f[i];
    if (this.fot !== c + i) { this.fot = c + i; this.im.setFrame(this.fot).setOrigin(a[4] / a[2], a[5] / a[3]); }
    this.handX = a[6] * this.k; this.handY = a[7] * this.k;
  }
  pose(o) {
    const { dt } = o, C = this.A.clips, face = o.face || 1, av = o.vx * face, v = Math.abs(o.vx), corre = o.ground && v > 26, ph0 = this.ph;
    for (const k of ['atk', 'spec', 'giro', 'bur', 'cae', 'dol']) this[k] += dt; this.t += dt; this.sq *= 1 - Math.min(1, dt * 11);
    if (o.ground && !this.suelo) this.cae = 0; this.suelo = o.ground; if (o.stun && !this.aturd) this.dol = 0; this.aturd = o.stun;
    if (corre) this.ph += dt * v / (this.A.paso * this.k); // un ciclo por cada zancada recorrida: el pie clavado no patina
    this.piso = corre && Math.floor(this.ph * 2) !== Math.floor(ph0 * 2);
    if (corre || !o.ground || o.stun || o.dead || o.block || o.dash || o.chg >= 0) this.bur = 9;
    const hit = this.atk < this.atkDur, spec = this.spec < C.suelta.d; let rot = 0, x = 0, w = hit ? this.atkW : o.weapon || 0, libre = false; if (this.fz && (this.fz.t += o.real ?? dt) > this.fz.d) this.fz = null;
    if (this.fz) { const c = this.fz.c; w = 0; this.pon(c, C[c].l ? this.fz.t / C[c].d : this.fz.t / this.fz.d); }
    else if (o.win) this.pon('victoria', this.t / C.victoria.d);
    else if (o.dead || o.stun) this.pon('dano', this.dol / C.dano.d);
    else if (spec) this.pon('suelta', this.spec / C.suelta.d);
    else if (o.chg >= 0) { this.pon('carga', this.t / C.carga.d * (1 + o.chg * 0.8)); x = Math.sin(this.t * 61) * 1.6 * o.chg; }
    else if (hit) { const c = w === 1 && !this.sinPesa ? (this.up ? 'golpeup' : 'golpe') : w === 3 ? 'frena' : 'puno'; this.pon(c, this.atk / this.atkDur); libre = w !== 1; }
    else if (o.dash) this.pon('embiste', this.t * 5 % 1);
    else if (!o.ground) {
      libre = true;
      if (this.giro < C.doble.d && this.nSalto < 3) { this.pon('doble', this.giro / C.doble.d); libre = false; }
      else if (o.vuelo && this.giro > C.impulso.d) this.pon('vuelo', this.t / C.vuelo.d);
      else if (this.nSalto > 2 && this.giro < 0.34) this.pon('impulso', this.giro / C.impulso.d);
      else this.pon('salto', 0.5 + o.vy / 1300);
      this.lean += (Math.max(-0.14, Math.min(0.14, av / 3000)) - this.lean) * Math.min(1, dt * 9); rot = this.lean;
    } else if (o.block) this.pon('bloqueo', this.t / C.bloqueo.d);
    else if (corre) { if (av < -60) this.pon('frena', 0); else this.pon('corre', this.ph); libre = true; }
    else if (this.cae < C.aterriza.d) this.pon('aterriza', this.cae / C.aterriza.d);
    else if (this.bur < C.burla.d) this.pon('burla', this.bur / C.burla.d);
    else if (o.arm2 !== undefined) this.pon('victoria', this.t / C.victoria.d);
    else { this.pon('reposo', this.t / C.reposo.d); libre = true; }
    if (o.ground || !libre) this.lean = 0; if (o.drunk) rot += Math.sin(o.t * 2.6) * 0.16;
    this.im.setPosition(x, 0).setRotation(rot).setScale(this.k / this.q);

    // El barril propio ya viene dibujado en sus golpes; aquí solo van la botella, la bazuca y la chancla
    const W = this.weapon, tirada = (w === 2 || w === 4) && (hit ? this.atk > this.atkDur * 0.35 : this.atk < this.atkDur + 0.12), on = w > 1 && libre && !tirada; W.setVisible(on);
    if (on) {
      if (W.texture.key !== ARMA[w]) W.setTexture(ARMA[w]); const c = Math.cos(rot), s = Math.sin(rot);
      if (w === 3) W.setOrigin(0.4, 0.5).setPosition(12 - (hit ? (1 - this.atk / this.atkDur) * 12 : 0), -52).setRotation(this.up && hit ? -0.9 : 0);
      else W.setOrigin(0.5, 0.2).setPosition(this.handX * c - this.handY * s, this.handX * s + this.handY * c).setRotation(-2.2);
    }
    this.box.setScale(this.base * face * (1 + this.sq * 0.6), this.base * (1 - this.sq * 0.6)).setRotation(o.dead ? -1.45 * face : 0);
  }
}

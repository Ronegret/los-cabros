import { buildLook, LOOKS } from './looks.js';
import { S } from './pen.js';

const lerp = (a, b, t) => a + (b - a) * t;
const out = t => 1 - (1 - t) ** 3;

// Muñeco articulado: 11 piezas colocadas por cinemática directa en cada fotograma.
export class Rig {
  constructor(scene, look, scale = 1) {
    const L = LOOKS[look]; scale *= L.escala || 1;
    this.scene = scene; this.look = look; buildLook(scene, look);
    const im = (n, ox, oy) => scene.add.image(0, 0, `${look}_${n}`).setOrigin(ox, oy).setScale(1 / S);
    this.bT = im('thigh', 0.5, 0.2); this.bS = im('shin', 0.38, 0.15); this.bU = im('uarm', 0.5, 0.25); this.bF = im('farm', 0.5, 0.2);
    this.fT = im('thigh', 0.5, 0.2); this.fS = im('shin', 0.38, 0.15); this.torso = im('torso', 0.5, 0.92);
    this.head = L.cara ? scene.add.image(0, 0, `cara_${look}`).setOrigin(L.cara.ox, L.cara.oy).setScale(L.cara.k) : im('head', 0.5, 0.74); this.own = L.cara ? `w_m_${look}` : 'w_bate'; this.fists = look === 'polonio'; this.weapon = scene.add.image(0, 0, 'w_bate').setScale(1 / S).setVisible(false);
    this.fU = im('uarm', 0.5, 0.25); this.fF = im('farm', 0.5, 0.2);
    for (const q of [this.bT, this.bS, this.bU, this.bF]) q.setTint(0xb9b4c6);
    this.parts = [this.bU, this.bF, this.bT, this.bS, this.fT, this.fS, this.torso, this.head, this.weapon, this.fU, this.fF];
    this.box = scene.add.container(0, 0, this.parts); this.base = scale;
    this.ph = Math.random() * 6; this.sq = 0; this.atk = 9; this.atkDur = 0.3; this.atkW = 1; this.blend = {}; this.tilt = 0;
  }
  salto() { this.sq = -0.25; }
  attack(w, up) { this.atk = 0; this.atkW = w; this.atkUp = up; this.atkDur = w === 1 ? 0.3 : w === 3 ? 0.4 : 0.26; }
  tint(c) { if (this.lastTint === c) return; this.lastTint = c; for (const p of this.parts) { if (c) p.setTintFill(c); else if ([this.bT, this.bS, this.bU, this.bF].includes(p)) p.setTint(0xb9b4c6); else p.clearTint(); } }

  // o: {vx, vy, ground, face, weapon, dash, stun, dead, drunk, sit, arm, dt, t}
  pose(o) {
    this.piso = o.ground && Math.abs(o.vx) > 40 && Math.floor(this.ph / Math.PI) !== Math.floor((this.ph + o.dt * 15) / Math.PI);
    if (o.chg >= 0) this.sq = 0.1 + Math.sin(o.t * 40) * 0.03 * o.chg;
    const { dt } = o, sp = Math.abs(o.vx) / 310;
    this.ph += dt * (o.ground ? 4 + sp * 13 : 5); this.atk += dt; this.sq = lerp(this.sq, 0, Math.min(1, dt * 11));
    const s = Math.sin(this.ph), c = Math.cos(this.ph), run = o.ground && sp > 0.08, amp = Math.min(1, sp * 1.1);
    let hip = 0, lean = 0, th = [0.05, -0.08], kn = [0.05, 0.1], ar = [0.15, -0.1], el = [-0.35, -0.5], headR = 0;
    if (o.sit) { th = [-0.1, -0.35]; kn = [0.15, 0.3]; ar = [-1.0, -1.15]; el = [-0.35, -0.3]; lean = 0.12; }
    else if (run) {
      th = [-s * 0.95 * amp, s * 0.95 * amp]; kn = [Math.max(0, c) * 1.5 * amp + 0.1, Math.max(0, -c) * 1.5 * amp + 0.1];
      ar = [s * 0.9 * amp, -s * 0.9 * amp]; el = [-1.1, -1.1]; hip = -Math.abs(c) * 4 * amp; lean = 0.13 * amp; headR = -0.06 * amp + s * 0.03;
    } else if (!o.ground) {
      const up = o.vy < 0; th = up ? [-0.9, 0.25] : [-0.35, 0.45]; kn = up ? [1.2, 0.7] : [0.5, 0.55]; ar = up ? [-2.5, 1.0] : [-2.1, 2.2]; el = up ? [-0.3, -0.5] : [-0.4, 0.4]; lean = up ? 0.08 : -0.05;
    } else { const b = Math.sin(o.t * 2.6 + this.base); hip = b * 0.8; ar = [0.12 + b * 0.05, -0.1 - b * 0.05]; headR = b * 0.02; }
    if (o.dash) { lean = 0.75; th = [0.7, 1.1]; kn = [0.3, 0.2]; ar = [1.6, 1.9]; el = [0, 0]; }
    if (o.stun) { lean = -0.35; headR = -0.3; ar = [-2.2, -1.9]; }
    if (o.drunk) { lean += Math.sin(o.t * 2.3) * 0.2; headR += Math.sin(o.t * 3.1) * 0.22; hip += Math.sin(o.t * 4) * 1.5; }
    if (o.block) { lean = -0.12; ar = [-1.5, -1.3]; el = [-1.5, -1.6]; th = [-0.35, 0.3]; kn = [0.6, 0.5]; hip = 5; }
    if (o.win) { ar = [-2.8 + Math.sin(o.t * 9) * 0.25, -2.6 - Math.sin(o.t * 9) * 0.25]; el = [-0.2, -0.2]; hip = -Math.abs(Math.sin(o.t * 6)) * 7; }
    if (o.cross) { ar = [0.6, 0.75]; el = [0.5, 0.4]; lean = 0.1; }
    if (o.arm !== undefined) { ar[0] = o.arm; el[0] = -0.15; }
    if (o.arm2 !== undefined) { ar[1] = o.arm2; el[1] = -0.15; }

    // Arma en mano y animación de ataque
    let wr = -1.2, wv = o.weapon > 0, wx = 0, wy = 0; const k = Math.min(1, this.atk / this.atkDur), hitting = k < 1, w = hitting ? this.atkW : o.weapon;
    if (o.weapon !== undefined && !o.win && !o.block) {
      if (w === 1 && this.fists) { wv = false; if (hitting) { const q = Math.sin(k * Math.PI); ar[0] = lerp(0.8, this.atkUp ? -2.9 : -1.6, q); el[0] = lerp(-2, 0, q); ar[1] = lerp(-1.4, 0.6, q); lean += q * 0.35; } }
      else if (w === 1) {
        if (hitting) { const q = out(k), top = this.atkUp ? 1.2 : 0; ar[0] = lerp(-3.4, -0.35, q) - top * (1 - q * 0.2); el[0] = lerp(-0.9, 0, q); wr = lerp(-1.5, 0.35, q); lean += lerp(-0.2, 0.3, q); }
        else if (!o.dash) { ar[0] = ar[0] * 0.25 + 0.35; el[0] = -2.25; wr = -2.15; } // al hombro, como en la lámina
      } else if (w === 3) { ar[0] = -1.1; el[0] = -0.6; ar[1] = -1.35; el[1] = -0.2; if (hitting) lean -= (1 - k) * 0.3; }
      else if (w === 2 || w === 4) { if (hitting) { const q = out(k); ar[0] = lerp(-3.3, -0.7, q); el[0] = lerp(-0.7, 0, q); wv = k < 0.25; lean += lerp(-0.15, 0.2, q); } else { ar[0] = ar[0] * 0.5 - 0.3; el[0] = -1.2; wv = this.atk > this.atkDur + 0.12; } wr = -0.6; }
      else if (hitting) { const q = Math.sin(k * Math.PI); ar[0] = lerp(0.6, -1.6, q); el[0] = lerp(-1.9, 0, q); lean += q * 0.2; }
    }
    // Suavizado entre poses (el golpe va directo)
    const f = hitting ? 1 : Math.min(1, dt * 22), B = this.blend, m = (n, v) => (B[n] = B[n] === undefined ? v : lerp(B[n], v, f));
    lean = m('l', lean); headR = m('h', headR); hip = m('y', hip);
    const a = [m('a0', ar[0]), m('a1', ar[1])], e = [m('e0', el[0]), m('e1', el[1])], tt = [m('t0', th[0]), m('t1', th[1])], kk = [m('k0', kn[0]), m('k1', kn[1])];

    const hy = -31 + hip, at = (x, y, r, l) => [x - Math.sin(r) * l, y + Math.cos(r) * l];
    const leg = (T, Sh, x, r, b) => { T.setPosition(x, hy).setRotation(r); const [kx, ky] = at(x, hy, r, 15); Sh.setPosition(kx, ky).setRotation(r + b); };
    leg(this.fT, this.fS, 3, tt[0], kk[0]); leg(this.bT, this.bS, -3, tt[1], kk[1]);
    this.torso.setPosition(0, hy + 3).setRotation(lean);
    const nx = Math.sin(lean) * 30, ny = hy + 3 - Math.cos(lean) * 30;
    this.head.setPosition(nx * 1.12, ny - 2).setRotation(lean * 0.5 + headR);
    const arm = (U, F, x, r, b) => { const sx = nx * 0.85 + x, sy = ny + 6; U.setPosition(sx, sy).setRotation(r); const [ex, ey] = at(sx, sy, r, 13); F.setPosition(ex, ey).setRotation(r + b); return [...at(ex, ey, r + b, 15), r + b]; };
    const hand = arm(this.fU, this.fF, 4, a[0], e[0]); arm(this.bU, this.bF, -6, a[1], e[1]);
    if (this.fists && w === 1) wv = false;
    this.weapon.setVisible(!!wv && !o.dead);
    const behind = w === 1 && !hitting; if (behind !== this.behind) { this.behind = behind; if (behind) this.box.moveTo(this.weapon, 0); else this.box.moveBelow(this.weapon, this.fU); }
    if (wv) {
      const tx = [this.own, this.own, 'w_botella', 'w_bazuca', 'w_chancla'][w]; if (this.weapon.texture.key !== tx) this.weapon.setTexture(tx);
      if (w === 3) this.weapon.setOrigin(0.4, 0.5).setPosition(nx + 8 - (hitting ? (1 - k) * 12 : 0), ny + 2).setRotation(this.atkUp && hitting ? -0.9 : 0);
      else this.weapon.setOrigin(0.5, w === 1 ? 0.1 : 0.2).setPosition(hand[0] + wx, hand[1] + wy).setRotation(hand[2] + wr);
    }
    const sq = this.sq;
    this.box.setScale(this.base * (o.face || 1) * (1 + sq), this.base * (1 - sq)).setRotation(o.dead ? -1.45 * (o.face || 1) : 0);
    this.handX = hand[0]; this.handY = hand[1];
  }
}

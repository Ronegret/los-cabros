import { POSES, has } from './assets.js';
import { buildLook } from './looks.js';
import { S } from './pen.js';

export const hasPoses = id => POSES.every(p => has(`characters/${id}/${p}.webp`));
const lerp = (a, b, t) => a + (b - a) * t;
// Puño delantero en cada pose, en unidades del juego desde los pies: ahí se coloca el arma
const HAND = { idle: [19, -67], run1: [35, -61], run2: [17, -42], jump: [21, -86], attack: [42, -67], special: [34, -62], hurt: [36, -62], win: [20, -86] };

// Personaje a partir de poses ilustradas (512x512, pies en 256,496): cambia de dibujo y añade estirado, balanceo y giro.
export class PoseRig {
  constructor(scene, id, scale = 1) {
    buildLook(scene, id);
    this.id = id; this.base = scale; this.k = 100 / 440; this.im = scene.add.image(0, 0, `pose_${id}_idle`).setOrigin(0.5, 496 / 512).setScale(this.k);
    this.own = `w_m_${id}`; this.fists = id === 'polonio'; this.weapon = scene.add.image(0, 0, 'w_bate').setScale(1 / S).setVisible(false);
    this.box = scene.add.container(0, 0, [this.weapon, this.im]); this.sq = 0; this.ph = 0; this.atk = 9; this.atkDur = 0.3; this.atkW = 1; this.spec = 9; this.handX = 19; this.handY = -67;
  }
  attack(w, up) { this.atk = 0; this.up = up; this.atkW = w; this.atkDur = w === 3 ? 0.4 : 0.28; }
  special() { this.spec = 0; }
  tint(c) { if (this.lt === c) return; this.lt = c; for (const i of [this.im, this.weapon]) if (c) i.setTintFill(c); else i.clearTint(); }
  pose(o) {
    const sp = Math.abs(o.vx) / 310, box = this.box; this.ph += o.dt * (3 + sp * 11); this.atk += o.dt; this.spec += o.dt; this.sq *= 1 - Math.min(1, o.dt * 11);
    const hit = this.atk < this.atkDur, k = Math.min(1, this.atk / this.atkDur), spec = this.spec < 0.45, w = hit ? this.atkW : o.weapon || 0;
    let p = 'idle', rot = 0, y = 0, br = Math.sin(o.t * 2.6) * 0.012;
    if (o.win) { p = 'win'; y = -Math.abs(Math.sin(o.t * 6)) * 7; } else if (o.dead || o.stun) { p = 'hurt'; rot = -0.08; } else if (spec) { p = 'special'; br = Math.max(0, 0.12 - this.spec) * 0.8; }
    else if (hit) { p = 'attack'; rot = lerp(this.up ? -0.35 : 0.1, 0, k); } else if (o.dash) { p = 'run1'; rot = 0.4; } else if (!o.ground) { p = 'jump'; rot = Math.max(-0.12, Math.min(0.12, o.vy / 5000)); }
    else if (o.block) { rot = -0.12; br = -0.07; } else if (sp > 0.1) { p = Math.sin(this.ph) > 0 ? 'run1' : 'run2'; y = -Math.abs(Math.cos(this.ph)) * 5; rot = 0.04; }
    else if (o.arm2 !== undefined) { p = 'win'; y = -Math.abs(Math.sin(o.t * 5)) * 4; } // saludo del menú
    if (o.drunk) rot += Math.sin(o.t * 2.6) * 0.2;
    const key = `pose_${this.id}_${p}`; if (this.im.texture.key !== key) this.im.setTexture(key);
    this.im.setPosition(0, y).setRotation(rot).setScale(this.k * (1 - br), this.k * (1 + br));

    // Arma: al hombro por detrás en reposo y en el puño al golpear. En la pose especial el objeto ya viene dibujado.
    const [hx, hy] = HAND[p], c = Math.cos(rot), s = Math.sin(rot), X = hx * c - hy * s, Y = hx * s + hy * c + y, W = this.weapon;
    let on = w > 0 && !o.win && !o.dead && !o.block && !o.stun && !spec && !(w === 1 && this.fists) && p !== 'win';
    if ((w === 2 || w === 4) && (hit ? k > 0.3 : this.atk < this.atkDur + 0.12)) on = false;
    W.setVisible(on);
    if (on) {
      const tx = [this.own, this.own, 'w_botella', 'w_bazuca', 'w_chancla'][w]; if (W.texture.key !== tx) W.setTexture(tx);
      const front = w !== 1 || hit; if (front !== this.front) { this.front = front; if (front) box.bringToTop(W); else box.sendToBack(W); }
      if (w === 3) W.setOrigin(0.4, 0.5).setPosition(10 - (hit ? (1 - k) * 12 : 0), -66 + y).setRotation(this.up && hit ? -0.9 : 0);
      else if (w === 1 && hit) W.setOrigin(0.5, 0.1).setPosition(X, Y).setRotation(lerp(-3.4, -1.1, 1 - (1 - k) ** 3) - (this.up ? 0.6 : 0));
      else if (w === 1) W.setOrigin(0.5, 0.1).setPosition(-4, -56 + y).setRotation(2.5 + Math.sin(this.ph) * 0.04);
      else W.setOrigin(0.5, 0.2).setPosition(X, Y).setRotation(-2.2);
    }
    box.setScale(this.base * (o.face || 1) * (1 + this.sq), this.base * (1 - this.sq)).setRotation(o.dead ? -1.45 * (o.face || 1) : 0); this.handX = X; this.handY = Y;
  }
}

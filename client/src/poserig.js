import { POSES, has } from './assets.js';

export const hasPoses = id => POSES.every(p => has(`characters/${id}/${p}.png`));

// Personaje a partir de poses ilustradas (512x512, pies en 256,496): cambia de dibujo y añade estirado, balanceo y giro.
export class PoseRig {
  constructor(scene, id, scale = 1) {
    this.id = id; this.base = scale; this.k = 100 / 440; this.im = scene.add.image(0, 0, `pose_${id}_idle`).setOrigin(0.5, 496 / 512).setScale(this.k);
    this.box = scene.add.container(0, 0, [this.im]); this.sq = 0; this.ph = 0; this.atk = 9; this.spec = 9;
  }
  attack(w, up) { this.atk = 0; this.up = up; }
  special() { this.spec = 0; }
  tint(c) { if (c) this.im.setTintFill(c); else this.im.clearTint(); }
  pose(o) {
    const sp = Math.abs(o.vx) / 310; this.ph += o.dt * (3 + sp * 11); this.atk += o.dt; this.spec += o.dt; this.sq *= 1 - Math.min(1, o.dt * 11);
    let p = 'idle', rot = 0, y = 0, br = Math.sin(o.t * 2.6) * 0.012;
    if (o.win) { p = 'win'; y = -Math.abs(Math.sin(o.t * 6)) * 7; } else if (o.dead || o.stun) p = 'hurt'; else if (this.spec < 0.4) p = 'special'; else if (this.atk < 0.26) { p = 'attack'; rot = 0.12; } else if (o.dash) { p = 'run2'; rot = 0.4; }
    else if (!o.ground) { p = 'jump'; rot = Math.max(-0.12, Math.min(0.12, o.vy / 5000)); } else if (o.block) { rot = -0.1; br = -0.06; } else if (sp > 0.1) { p = Math.sin(this.ph) > 0 ? 'run1' : 'run2'; y = -Math.abs(Math.cos(this.ph)) * 5; rot = 0.05; }
    if (o.drunk) rot += Math.sin(o.t * 2.6) * 0.2;
    const key = `pose_${this.id}_${p}`; if (this.im.texture.key !== key) this.im.setTexture(key);
    this.im.setPosition(0, y).setRotation(rot).setScale(this.k * (1 - br), this.k * (1 + br));
    this.box.setScale(this.base * (o.face || 1) * (1 + this.sq), this.base * (1 - this.sq)).setRotation(o.dead ? -1.45 * (o.face || 1) : 0); this.handX = 20; this.handY = -45;
  }
}

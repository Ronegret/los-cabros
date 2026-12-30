import { POSES, has } from './assets.js';
import { buildLook } from './looks.js';
import { S } from './pen.js';
import { ESTILO } from './cabros/index.js';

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
    this.box = scene.add.container(0, 0, [this.weapon, this.im]); this.sq = 0; this.ph = 0; this.atk = 9; this.atkDur = 0.3; this.atkW = 1; this.spec = 9; this.giro = this.bur = 9; this.lean = 0; this.st = ESTILO[id].pose; this.pasos = 0; this.zancada = [1, 2, 3, 4, 5, 6].every(n => this.hay(`run${n}`)) ? 6 : 2; this.handX = 19; this.handY = -67;
  }
  hay(p) { return this.im.scene.textures.exists(`pose_${this.id}_${p}`); }
  attack(w, up) { this.atk = 0; this.up = up; this.atkW = w; this.atkDur = w === 3 ? 0.4 : 0.28; }
  special() { this.spec = 0; }
  clip(c, ms) { if (!c) return; if (/golpe|puno|embiste/.test(c)) this.attack(1, c === 'golpeup'); else if (/carga|suelta/.test(c)) this.special(); else if (c === 'burla') this.burla(); }
  burla() { this.bur = 0; } // hasta que cada uno tenga la suya
  salto() { this.giro = 0; } // voltereta del doble salto y de cada impulso
  tint(c) { if (this.lt === c) return; this.lt = c; for (const i of [this.im, this.weapon]) if (c) i.setTintFill(c); else i.clearTint(); }
  // o: además de lo de Rig, chg (0..1 cargando, -1 si no) y vuelo (planeando)
  pose(o) {
    const E = this.st, sp = Math.min(1.25, Math.abs(o.vx) / 310), box = this.box, cargando = o.chg >= 0, face = o.face || 1, ph0 = this.ph;
    this.atk += o.dt; this.spec += o.dt; this.giro += o.dt; this.bur += o.dt; this.sq *= 1 - Math.min(1, o.dt * 11);
    const hit = this.atk < this.atkDur, k = Math.min(1, this.atk / this.atkDur), spec = this.spec < 0.45, w = hit ? this.atkW : o.weapon || 0, corre = o.ground && sp > 0.1;
    this.ph += o.dt * (corre ? (5 + sp * 12) * E.ritmo : 3); this.piso = corre && Math.floor(this.ph / Math.PI) !== Math.floor(ph0 / Math.PI);
    let p = 'idle', rot = 0, y = 0, x = 0, lean = 0, br = Math.sin(o.t * 2.6) * 0.014, sx = 1;
    if (o.win) { p = 'win'; y = -Math.abs(Math.sin(o.t * 6)) * 9; rot = Math.sin(o.t * 6) * 0.05; }
    else if (o.dead || o.stun) { p = 'hurt'; rot = -0.12 + Math.sin(o.t * 40) * 0.03; }
    else if (spec) { p = 'special'; br = Math.max(0, 0.16 - this.spec) * 0.9; }
    else if (cargando) { // se encoge, tiembla y se va hinchando
      p = this.hay('charge') ? 'charge' : E.carga; br = -0.09 + o.chg * 0.05 + Math.sin(o.t * (14 + o.chg * 26)) * 0.018; rot = -0.07 - o.chg * 0.06; x = Math.sin(o.t * 61) * E.temblor * o.chg; y = o.ground ? 0 : Math.sin(o.t * 9) * 2;
    } else if (hit) { p = 'attack'; rot = lerp(this.up ? -0.35 : 0.14, 0, k); x = Math.sin(k * Math.PI) * 5; }
    else if (o.dash) { p = this.zancada > 2 ? 'run3' : 'run1'; rot = 0.42; br = -0.1; }
    else if (!o.ground) {
      p = o.vuelo && this.hay('fly') ? 'fly' : 'jump'; br = Math.max(-0.05, Math.min(0.09, -o.vy / 9000)); lean = Math.max(-0.12, Math.min(0.12, o.vy / 5000));
      if (o.vuelo) { lean = o.vx * face / 310 * E.vuela; rot = Math.sin(o.t * 11) * E.aleteo; y = Math.sin(o.t * 8) * 3; }
    } else if (o.block) { rot = -0.12; br = -0.07; }
    else if (corre) {
      const c = Math.cos(this.ph); p = this.zancada > 2 ? `run${1 + Math.floor(this.ph / Math.PI * 3) % 6}` : Math.sin(this.ph) > 0 ? 'run1' : 'run2';
      y = -(1 - Math.abs(c)) * E.bote * Math.min(1, sp); br = (0.5 - Math.abs(c)) * 0.09 * sp; rot = Math.sin(this.ph * 2) * E.vaiven * sp; lean = E.inclina * sp * (o.vx * face < 0 ? -1.6 : 1); // contra la inercia, se echa atrás
    } else if (this.bur < 1.2) { p = 'win'; y = -Math.abs(Math.sin(this.bur * 10)) * 7; rot = Math.sin(this.bur * 10) * 0.09; }
    else if (o.arm2 !== undefined) { p = 'win'; y = -Math.abs(Math.sin(o.t * 5)) * 4; } // saludo del menú
    this.lean = lerp(this.lean, lean, Math.min(1, o.dt * 13)); rot += this.lean;
    if (this.giro < 0.38 && !o.ground && !hit && !spec && !o.stun) {
      const q = 1 - (1 - this.giro / 0.38) ** 2; if (E.salto === 'mortal') rot += q * Math.PI * 2; else if (E.salto === 'tornillo') { sx = Math.cos(q * Math.PI * 4); if (Math.abs(sx) < 0.15) sx = 0.15; } else br += Math.sin(q * Math.PI) * 0.22;
    }
    if (o.drunk) rot += Math.sin(o.t * 2.6) * 0.2;
    const m = E.extra?.(o, this); if (m) { rot += m.rot || 0; y += m.y || 0; sx *= m.sx ?? 1; br += (m.sy ?? 1) - 1; }
    const key = `pose_${this.id}_${p}`; if (this.im.texture.key !== key) this.im.setTexture(key);
    // Gira alrededor de la cintura, no de los pies, para que la voltereta no se vaya de sitio
    const R = Math.abs(rot) > 0.6 ? 44 : 0; x -= Math.sin(rot) * R; y += (Math.cos(rot) - 1) * R;
    this.im.setPosition(x, y).setRotation(rot).setScale(this.k * (1 - br) * sx, this.k * (1 + br));

    // Arma: al hombro por detrás en reposo y en el puño al golpear. En la pose especial el objeto ya viene dibujado.
    const [hx, hy] = HAND[p] || HAND[p === 'charge' ? 'special' : p === 'fly' ? 'jump' : 'run1'], c = Math.cos(rot), s = Math.sin(rot), X = hx * c - hy * s + x, Y = hx * s + hy * c + y, W = this.weapon;
    let on = w > 0 && !o.win && !o.dead && !o.block && !o.stun && !spec && !cargando && this.giro > 0.38 && !(w === 1 && this.fists) && p !== 'win';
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

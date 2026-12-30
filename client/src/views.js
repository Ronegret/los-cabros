import { Rig } from './rig.js';
import { S } from './pen.js';
import { ENEMIES } from '../../shared/config.js';
import { hasBoss } from './assets.js';

const lerp = (a, b, t) => a + (b - a) * t;
// Jefes ilustrados: altura en pantalla y pose de cada estado (lo que no aparece usa 'idle')
const ALTO = { promesas: 165, gordzilla: 235, frigotron: 205 };
const POSE = {
  promesas: { maletin: 'attack', salto: 'attack', carteles: 'special', asesores: 'special', intro: 'special' },
  gordzilla: { cola: 'attack', pisoton: 'attack', rayo: 'special', meteoros: 'special', intro: 'special' },
  frigotron: { golpe: 'attack', misiles: 'attack', cubitos: 'special', refuerzos: 'special', intro: 'attack' },
};

// Cada vista recibe el estado interpolado del enemigo y lo anima. No decide nada: solo pinta.
export class EnemyView {
  constructor(scene, e) {
    this.scene = scene; this.k = e.k; this.t = Math.random() * 9; this.def = ENEMIES[e.k]; this.imgs = [];
    const im = (key, x = 0, y = 0, ox = 0.5, oy = 1, sc = 1) => { const i = scene.add.image(x, y, key).setOrigin(ox, oy).setScale(sc / S); this.imgs.push(i); return i; };
    this.im = im; this.box = scene.add.container(e.x, e.y).setDepth(this.def.boss ? 9 : 10); this.sh = scene.add.image(0, 0, 'x_sombra').setDepth(5);
    const b = this.box, k = e.k;
    if (k === 'croqueta' || k === 'croquetita') b.add(this.m = im('e_croqueta', 0, 3, 0.5, 1, k === 'croquetita' ? 0.6 : 1));
    else if (k === 'paloma') { b.add([this.m = im('e_paloma', 0, -17, 0.5, 0.5), this.wing = im('e_ala', 0, -20, 0.9, 0.7)]); this.sh.setAlpha(0.5); }
    else if (k === 'roomba') b.add(this.m = im('e_roomba', 0, 4)); else if (k === 'tostadora') b.add(this.m = im('e_tostadora', 0, 3)); else if (k === 'caja') b.add(this.m = im('e_caja', 0, 3));
    else if (k === 'patinete') { this.rig = new Rig(scene, 'patinete', 0.92); this.rig.box.setPosition(-8, -14); b.add([this.rig.box, this.m = im('e_patin', 6, 2)]); }
    else if (k === 'jubilado') { this.rig = new Rig(scene, 'jubilado', 0.92); b.add([this.rig.box, this.cane = im('e_baston', 20, 0)]); }
    else if (k === 'influencer') { this.rig = new Rig(scene, 'influencer', 0.94); b.add([this.rig.box, this.phone = im('e_movil', 0, 0, 0.5, 0.9)]); }
    else if (hasBoss(k)) {
      b.add(this.big = scene.add.image(0, 0, `jefe_${k}_idle`).setOrigin(0.5, 748 / 768)); this.imgs.push(this.big); this.bk = ALTO[k] / (640 * 512 / 768); this.hurtT = 0; this.ap = '';
      if (k === 'frigotron') { b.add(this.van = im('f_furgo', 0, 3)); this.van.setVisible(false); this.morph = 0; }
    }
    else if (k === 'promesas') { this.rig = new Rig(scene, 'promesas', 1.62); b.add(this.rig.box); }
    else if (k === 'gordzilla') {
      b.add([this.tail = im('g_cola', -46, -34, 0.94, 0.55), this.armB = im('g_brazo', 30, -118, 0.15, 0.4), this.legB = im('g_pierna', 26, 4), this.body = im('g_cuerpo', 0, -26), this.legF = im('g_pierna', -24, 6), this.jaw = im('g_mandibula', 14, -172, 0.12, 0.3), this.head = im('g_cabeza', 0, -164, 0.3, 0.72), this.armF = im('g_brazo', 12, -112, 0.15, 0.4)]);
      this.glow = scene.add.image(-60, -110, 'x_luz').setBlendMode(1).setTint(0x7dff6a).setAlpha(0).setScale(2.2); b.addAt(this.glow, 0); this.legB.setTint(0xb0b0c0); this.armB.setTint(0xb0b0c0);
    } else if (k === 'frigotron') {
      b.add([this.armB = im('f_brazo', 48, -148, 0.5, 0.12), this.legB = im('f_pierna', 24, 2), this.legF = im('f_pierna', -26, 2), this.torso = im('f_torso', 0, -52, 0.5, 1), this.head = im('f_cabeza', 4, -160, 0.5, 1), this.armF = im('f_brazo', -50, -148, 0.5, 0.12), this.van = im('f_furgo', 0, 3)]); this.van.setVisible(false); this.morph = 0;
    }
    if (!this.def.boss && k !== 'caja') { const y = -this.def.h - 16; this.bar = [scene.add.rectangle(e.x, e.y + y, 40, 7, 0x1a1420).setDepth(12).setVisible(false), scene.add.rectangle(e.x, e.y + y, 36, 3.6, 0xff5b45).setOrigin(0, 0.5).setDepth(12).setVisible(false)]; }
    this.f = e.f;
  }
  tint(on) {
    if (this.lt === on) return; this.lt = on;
    if (this.rig) this.rig.tint(on ? 0xffffff : 0);
    for (const i of this.imgs) if (on) i.setTintFill(0xffffff); else if (i === this.legB || i === this.armB) i.setTint(0xb0b0c0); else i.clearTint();
  }
  update(e, dt, groundY) {
    this.t += dt; const t = this.t, b = this.box, k = this.k, sn = Math.sin; b.setPosition(e.x, e.y);
    this.f = this.def.boss ? lerp(this.f, e.f, Math.min(1, dt * 12)) : e.f; const flip = Math.abs(this.f) < 0.15 ? 0.15 : this.f; b.scaleX = flip;
    this.sh.setPosition(e.x, groundY).setScale(this.def.w / 62, 1).setVisible(groundY - e.y < 330).setAlpha(0.9 - (groundY - e.y) / 360);
    this.tint(!!e.h);
    if (this.bar) { const on = e.hp < e.mx, y = e.y - this.def.h - 18; this.bar[0].setPosition(e.x, y).setVisible(on); this.bar[1].setPosition(e.x - 18, y).setVisible(on).setScale(e.hp / e.mx, 1); }
    const w = 1 / S;
    if (this.big) this.boss(e, dt, groundY);
    else if (k === 'croqueta' || k === 'croquetita') { const s = (k === 'croqueta' ? 1 : 0.6) * w, q = sn(t * 9) * 0.07; this.m.setScale(s * (1 - q), s * (1 + q)).setRotation(sn(t * 4.5) * 0.1); }
    else if (k === 'paloma') { const d = e.s === 'dive'; this.wing.setRotation(d ? -0.7 : sn(t * (e.s === 'aim' ? 38 : 16)) * 0.75); b.setRotation(d ? 0.75 * e.f : 0); this.m.x = e.s === 'aim' ? sn(t * 70) * 2 : 0; }
    else if (k === 'roomba') { this.m.y = 4 + sn(t * 30) * 0.8; }
    else if (k === 'tostadora') { const a = e.s === 'aim' ? sn(t * 60) * 0.06 : 0, q = sn(t * 5) * 0.03; this.m.setRotation(a).setScale(w * (1 + q), w * (1 - q)); }
    else if (k === 'patinete') { const st = e.s === 'stun', ds = e.s === 'dash'; this.rig.pose({ vx: 0, vy: 0, ground: true, face: 1, dt, t, sit: !st, stun: st, arm: -1.15, arm2: -1.25 }); this.rig.box.rotation = ds ? 0.28 : 0; b.rotation = st ? sn(t * 20) * 0.05 : ds ? 0 : e.s === 'aim' ? -0.16 * e.f : 0; if (ds && Math.random() < 0.5) this.scene.puff(e.x - e.f * 30, e.y - 6, 1, 0xd8d0c8); }
    else if (k === 'jubilado') { this.rig.pose({ vx: 0, vy: 0, ground: true, face: 1, dt, t, arm: e.s === 'aim' ? -2.9 : -0.5, arm2: 0.7 }); this.cane.setPosition(this.rig.handX * 0.92 + 1, this.rig.handY * 0.92 + 38).setVisible(e.s !== 'aim'); }
    else if (k === 'influencer') { const a = e.s === 'aim'; this.rig.pose({ vx: Math.abs(e.v), vy: 0, ground: true, face: 1, dt, t, arm: a ? -1.75 : -1.3 }); this.phone.setPosition(this.rig.handX * 0.94, this.rig.handY * 0.94 + 4).setScale(w * (a ? 1.1 + sn(t * 40) * 0.12 : 0.9)); }
    else if (k === 'promesas') {
      const air = groundY - e.y > 12, o = { vx: Math.abs(e.v), vy: e.s === 'salto' && e.t < 0.75 ? -300 : 300, ground: !air, face: 1, dt, t };
      if (e.s === 'maletin') { const c = (e.t - 0.35) % 0.38; o.arm = e.t < 0.4 ? -2.9 : lerp(-2.9, -0.6, Math.min(1, Math.max(0, c) * 6)); } if (e.s === 'carteles' || e.s === 'asesores') { o.arm = -2.6 + sn(t * 12) * 0.2; o.arm2 = -2.3 - sn(t * 12) * 0.2; } if (e.s === 'intro') { o.arm = -2.5 + sn(t * 7) * 0.45; }
      this.rig.pose(o); const c = e.s === 'salto' && e.t < 0.45 ? 0.22 : 0; this.rig.box.scaleY *= 1 - c; this.rig.box.scaleX *= 1 + c * 0.7;
    } else if (k === 'gordzilla') {
      const wk = Math.abs(e.v) > 10, st = wk ? sn(t * 5) : 0, br = sn(t * 2) * 0.015, ray = e.s === 'rayo', stomp = e.s === 'pisoton' ? Math.max(0, sn((e.t - 0.32) / 0.75 * Math.PI * 2)) : 0;
      this.body.setScale(w * (1 - br), w * (1 + br)); this.legF.setPosition(-24 + st * 12, 6 - Math.max(0, st) * 12); this.legB.setPosition(26 - st * 12, 4 - Math.max(0, -st) * 12 - stomp * 46); b.rotation = st * 0.025 * e.f;
      const mouth = ray ? (e.t > 1.05 ? 0.55 : 0.12) : e.s === 'meteoros' || e.s === 'intro' ? 0.42 : 0.05 + Math.max(0, sn(t * 1.3)) * 0.08, hr = ray ? (e.lv ? -0.02 : 0.55) : e.s === 'meteoros' ? -0.4 : sn(t * 1.7) * 0.05;
      this.head.rotation = lerp(this.head.rotation, hr - mouth * 0.35, 0.2); this.jaw.rotation = lerp(this.jaw.rotation, hr + mouth, 0.2); this.armF.rotation = 0.3 + sn(t * 3) * 0.15 - (e.s === 'meteoros' ? 1.3 : 0); this.armB.rotation = 0.1 - sn(t * 3) * 0.15 - (e.s === 'meteoros' ? 1.5 : 0);
      this.tail.rotation = e.s === 'cola' ? (e.t < 0.5 ? 0.5 * (e.t / 0.5) : 0.5 - 0.9 * Math.min(1, (e.t - 0.5) * 7)) : sn(t * 1.8) * 0.1; this.tail.scaleX = w * (e.s === 'cola' && e.t > 0.5 ? 1.45 : 1);
      this.glow.setAlpha(ray ? Math.min(0.95, e.t) : 0);
    } else if (k === 'frigotron') {
      const van = e.s === 'furgo' || (e.s === 'transformar' && e.t > 0.55); this.morph = lerp(this.morph, van ? 1 : 0, Math.min(1, dt * 14)); const m = this.morph;
      this.van.setVisible(m > 0.35).setScale(w * (0.7 + 0.3 * m), w * (1.6 - 0.6 * m)); if (e.s === 'furgo') this.van.y = 3 + sn(t * 50) * 1.4; for (const p of [this.armB, this.legB, this.legF, this.torso, this.head, this.armF]) p.setVisible(m <= 0.35);
      const st = Math.abs(e.v) > 10 ? sn(t * 6) : 0, sh = e.s === 'transformar' ? sn(t * 60) * 3 : 0; this.legF.setPosition(-26 + st * 9, 2 - Math.max(0, st) * 9); this.legB.setPosition(24 - st * 9, 2 - Math.max(0, -st) * 9); this.torso.setPosition(sh, -52 + sn(t * 3) * 1.5); this.head.setPosition(4 + sh, -160 + sn(t * 3 + 0.6) * 2.4).setRotation(sn(t * 1.4) * 0.05);
      const up = e.s === 'cubitos' ? -1.5 : e.s === 'golpe' ? -2.8 : e.s === 'misiles' ? -2.4 : e.s === 'refuerzos' || e.s === 'intro' ? -2.2 + sn(t * 9) * 0.3 : -0.2 + st * 0.4; this.armB.rotation = lerp(this.armB.rotation, up, 0.2); this.armF.rotation = lerp(this.armF.rotation, e.s === 'cubitos' ? 0.2 : up * 0.9 - st * 0.5, 0.2);
    }
  }
  boss(e, dt, groundY) {
    const t = this.t, sn = Math.sin, air = groundY - e.y > 12, wk = !air && Math.abs(e.v) > 10; this.hurtT = e.h ? 0.22 : this.hurtT - dt;
    const p = POSE[this.k][e.s] || (this.hurtT > 0 ? 'hurt' : 'idle'), I = this.big;
    if (p !== this.ap) { this.ap = p; this.pop = 1; I.setTexture(`jefe_${this.k}_${p}`); } this.pop *= 1 - Math.min(1, dt * 9);
    const aim = e.s === 'salto' && e.t < 0.45 ? 0.2 : 0, q = sn(t * 2.4) * 0.014 + this.pop * 0.07 - aim, busy = p === 'attack' || p === 'special';
    I.setScale(this.bk * (1 - q), this.bk * (1 + q)).setPosition(e.s === 'transformar' ? sn(t * 60) * 3 : 0, wk ? -Math.abs(sn(t * 6)) * 6 : 0).setRotation((wk ? sn(t * 6) * 0.045 : busy ? sn(t * 16) * 0.018 : 0) + (air ? 0.08 : 0));
    if (!this.van) return;
    const van = e.s === 'furgo' || (e.s === 'transformar' && e.t > 0.55), w = 1 / S; this.morph = lerp(this.morph, van ? 1 : 0, Math.min(1, dt * 14)); const m = this.morph;
    this.van.setVisible(m > 0.35).setScale(w * (0.7 + 0.3 * m), w * (1.6 - 0.6 * m)); this.van.y = 3 + (e.s === 'furgo' ? sn(t * 50) * 1.4 : 0); I.setVisible(m <= 0.35);
  }
  destroy() { this.box.destroy(); this.sh.destroy(); this.bar?.forEach(b => b.destroy()); }
}

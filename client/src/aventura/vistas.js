// Quién se ve en la aventura: cabros (con todos sus dibujos o con sus poses sueltas), enemigos y jefe. Solo dibuja; las reglas están en shared/aventura.
import { CABROS, ENEMIGOS, debajo } from '../../../shared/aventura/motor.js';
import { assets } from '../assets.js';
import { ANIM } from '../lucha/anim.js';
import { Vista } from '../lucha/vista.js';
import { HOJA, K } from './hoja.js';

const t2 = t => t * 22, lim = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k, NADIE = { e: '', x: 1e9 };
export const POSES = ['idle', 'run1', 'run2', 'jump', 'attack', 'special', 'hurt', 'win'], JEFE = ['idle', 'attack', 'special', 'hurt'];
export const dibujado = id => !!ANIM[id];
export function sombra(g) { return g.add.ellipse(0, 0, 60, 12, 0x120a10, 0.42).setDepth(16); }
const pisa = (som, s, x, y, k) => { const h = debajo(s, x * 100, -y * 100); if (h === null) { som.setVisible(false); return; } const d = lim((-y - h / 100) / 260, 0, 1); som.setVisible(true).setPosition(x, -h / 100 - 1).setScale(k * (1 - d * 0.5), 1 - d * 0.5).setAlpha(1 - d * 0.6); };
// Estrellas de aturdido alrededor de la cabeza
export function mareo(G, x, y, t, r = 20) { for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.09, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.32; G.fillStyle(0x1c0d10).fillCircle(px, py, 4.6); G.fillStyle(0xffcd46).fillCircle(px, py, 3.1); } }

// ---------- Cabro con todos sus dibujos ----------
export class Cabro extends Vista {
  constructor(g, i, id) { super(g, i, id); this.face = 1; this.som.setDepth(16); }
  viene(s, f) { return s.en.some(e => (e.e === 'ataca' || e.e === 'avisa' || e.e === 'embiste') && Math.abs(e.x - f.x) < 11000 && Math.abs(e.y - f.y) < 9000) || s.pr.some(p => !p.p && !p.w && Math.abs(p.x - f.x) < 14000); }
  alerta() { return false; }
  dibuja(s, f, k, dt) {
    const m = 1 - Math.exp(-dt * 16), x0 = this.x; this.t += dt; this.off.x -= this.off.x * m; this.off.y -= this.off.y * m;
    this.x = lerp(this.a.x, this.b.x, k) + this.off.x; this.y = lerp(this.a.y, this.b.y, k) + this.off.y; this.face = f.f; this.sq *= Math.exp(-dt * 13);
    this.pose(s, f, Math.abs(this.x - x0)); const T = f.hs > 0 && ['dano', 'vuela', 'guarda'].includes(f.e) ? (Math.floor(this.t * 60) % 2 ? 1 : -1) * Math.min(3.2, 1 + f.hs * 0.22) : 0;
    this.im.setPosition(this.x + T, this.y).setScale(this.k * this.face * (1 + this.sq), this.k * (1 - this.sq)); this.color(f, dt); pisa(this.som, s, this.x, this.y, f.e === 'tirado' || f.e === 'ko' ? 1.5 : 1);
  }
  pose(s, f, d) {
    if (f.e === 'ko') { this.pon('tirado', 1); return; }
    if (f.e === 'golpe') { const g = CABROS[f.c].golpes[f.m]; if (f.m === 'super' && s.pausa > 0) { this.pon('carga', this.t / this.A.clips.carga.d * 1.6); return; } this.fase(f.sin && g.clip === 'pesazo' ? 'directo' : g.clip, f.t, Math.max(1, g.i), Math.max(1, g.a), g.r); return; }
    this.estado(s, f, NADIE, d);
  }
  color(f, dt) {
    if (this.luz > 0) { this.luz -= dt; this.im.setTintFill(0xffffff); this.tin = 1; return; }
    const c = f.al === 5 ? (Math.floor(this.t * 8) % 2 ? 0x9fdcff : 0xc8ecff) : f.al === 4 && Math.floor(this.t * 6) % 2 ? 0xffa0a0 : f.al && Math.floor(this.t * 5) % 2 ? 0xd8ffc0 : f.rap > 0 && Math.floor(this.t * 12) % 2 ? 0xc8e4ff : 0xffffff; if (this.tin !== c) { this.tin = c; this.im.clearTint(); if (c !== 0xffffff) this.im.setTint(c); }
    this.im.setAlpha(f.e === 'ko' ? 0.75 : f.inv > 12 && !['golpe', 'rueda', 'victoria'].includes(f.e) && Math.floor(this.t * 14) % 2 ? 0.45 : 1);
  }
  quita() { this.im.destroy(); this.som.destroy(); }
}

// ---------- Cabro con sus poses sueltas de cómic ----------
export class Suelto {
  constructor(g, i, id) { this.g = g; this.i = i; this.id = id; this.k = 100 / 440; this.som = sombra(g); this.im = g.add.image(0, 0, `p_${id}_idle`).setOrigin(0.5, 496 / 512).setDepth(20 + i * 0.1); this.a = { x: 0, y: 0 }; this.b = { x: 0, y: 0 }; this.off = { x: 0, y: 0 }; this.x = this.y = 0; this.face = 1; this.t = i * 0.4; this.paso = 0; this.luz = this.sq = 0; }
  ve(p) { const k = `p_${this.id}_${p}`; if (this.im.texture.key !== k) { this.im.setTexture(k).setOrigin(0.5, 496 / 512); this.sq += 0.05; } }
  pose(s, f, d) {
    let p = 'idle', r = 0, y = 0; const g = f.e === 'golpe' && CABROS[f.c].golpes[f.m], w = Math.sin(this.t * 4);
    if (g) { p = f.m === 'super' || /^e|lata|burla/.test(f.m) ? 'special' : f.t < g.i * 0.5 ? 'idle' : f.t < g.i + g.a + g.r * 0.7 ? 'attack' : 'idle'; r = f.t < g.i ? -0.16 : f.t < g.i + g.a + 4 ? 0.14 : 0; if (/^(k|a)\d/.test(f.m)) r += 0.25; if (/b\d|abajo|desliza/.test(f.m)) r = 0.4; }
    else switch (f.e) { case 'anda': case 'corre': case 'dash': this.paso += d / (f.e === 'anda' ? 34 : 46); p = Math.floor(this.paso) % 2 ? 'run1' : 'run2'; y = -Math.abs(Math.sin(this.paso * Math.PI)) * 3; r = f.e === 'anda' ? 0 : 0.12; break; case 'salto': p = 'jump'; r = f.sa && f.t < 18 ? f.t / 18 * 6.28 : lim(-f.vy / 9000, -0.2, 0.2); break; case 'rueda': p = 'jump'; r = f.t / 28 * 6.28; this.sq = 0.2; break; case 'atras': p = 'jump'; r = -0.2; break; case 'cubre': case 'guarda': this.sq = 0.16; break; case 'aterriza': this.sq = 0.08; break; case 'dano': p = 'hurt'; r = -0.15; break; case 'vuela': p = 'hurt'; r = -0.7; break; case 'tirado': case 'ko': p = 'hurt'; r = -1.45; y = -10; break; case 'levanta': p = 'hurt'; r = -1.45 * (1 - f.t / 17); break; case 'victoria': p = 'win'; y = -Math.abs(w) * 8; break; default: this.sq += (w * 0.012 - this.sq) * 0.2; }
    this.ve(p); this.r = r; this.dy = y;
  }
  dibuja(s, f, k, dt) { Cabro.prototype.dibuja.call(this, s, f, k, dt); this.im.setRotation(this.r * this.face).setY(this.y + this.dy); }
}
for (const m of ['toma', 'salta']) Suelto.prototype[m] = Vista.prototype[m]; for (const m of ['color', 'quita']) Suelto.prototype[m] = Cabro.prototype[m];

// ---------- Enemigos ----------
const AVISO = { embiste: 40, punetazo: 32, salton: 40, helada: 42, pez: 42, cubitos: 30 }, GOLPE = { rata: 'rata_anda1', portero: 'portero_cansa', jamon: 'jamon_cansa', patinete: 'patinete_anda' }, ZANCADA = { jamon: 17, portero: 19 }; // tics en que el jefe prepara el golpe
export function hojas(g) { const T = g.textures.get('av_cosas'); for (const n in HOJA) if (!T.has(n)) T.add(n, 0, ...HOJA[n].slice(0, 4)); }
export function cosa(g, n, x, y, d = 15, k = 1) { const i = g.add.image(x, y, 'av_cosas', n); return pon(i, n).setDepth(d).setScale(k / K); }
export function pon(i, n) { const h = HOJA[n]; return i.setFrame(n).setOrigin(h[4] / h[2], h[5] / h[3]); }
export class Bicho {
  constructor(g, e) {
    this.g = g; this.id = e.id; this.k = e.k; this.D = ENEMIGOS[e.k]; this.jefe = !!this.D.jefe; this.t = e.id * 0.37; this.som = sombra(g).setScale(this.D.an / 26); this.luz = this.sq = 0; this.fr = 0; this.paso = 0; this.hpv = 0; this.r = 0;
    this.im = this.jefe ? g.add.image(0, 0, `jefe_${e.k}_idle`).setOrigin(0.5, 496 / 512) : cosa(g, this.D.quieto ? g.barril : e.k + (e.k === 'patinete' ? '_anda' : '_anda1'), 0, 0); this.esc = this.jefe ? this.D.al / 440 : 1 / K; this.im.setDepth(this.D.quieto ? 14 : 18 + (e.id % 10) * 0.05); this.salta(e);
  }
  salta(e) { this.x0 = this.x1 = e.x / 100; this.y0 = this.y1 = -e.y / 100; this.ox = this.oy = 0; }
  toma(e, corrige) { const x = e.x / 100, y = -e.y / 100; if (corrige) { this.ox += this.x1 - x; this.oy += this.y1 - y; this.x0 += x - this.x1; this.y0 += y - this.y1; if (Math.hypot(this.ox, this.oy) > 90) this.ox = this.oy = 0; } else { this.x0 = this.x1; this.y0 = this.y1; } this.x1 = x; this.y1 = y; }
  ve(n) { if (this.jefe) { const k = `jefe_${this.k}_${n}`; if (this.im.texture.key !== k) this.im.setTexture(k).setOrigin(0.5, 496 / 512); } else if (this.im.frame.name !== n) pon(this.im, n); }
  dibuja(s, e, k, dt, G) {
    const m = 1 - Math.exp(-dt * 16), px = this.x || this.x1; this.t += dt; this.ox -= this.ox * m; this.oy -= this.oy * m; this.x = lerp(this.x0, this.x1, k) + this.ox; this.y = lerp(this.y0, this.y1, k) + this.oy; this.sq *= Math.exp(-dt * 11); const d = Math.abs(this.x - px); let r = 0, y = 0, q = this.sq;
    const o = this.jefe ? this.poseJefe(e, d) : this.D.quieto ? null : this.pose(e, d); if (o) { r = o[0] || 0; y = o[1] || 0; q += o[2] || 0; }
    this.r = e.e === 'vuela' ? this.r + (Math.abs(e.vx) > 300 ? 9 : 3) * dt : r; const T = e.hs > 0 && e.e !== 'muere' ? (Math.floor(this.t * 60) % 2 ? 2 : -2) : 0, f = e.f, h = e.e === 'vuela' ? this.D.al * 0.45 : 0, a = e.e === 'vuela' ? -this.r * f : r * f;
    // En el aire gira sobre su centro
    this.im.setPosition(this.x + T + Math.sin(a) * h, this.y + y - h + Math.cos(a) * h).setRotation(a).setScale(this.esc * f * (1 + q), this.esc * (1 - q)).setAlpha(e.e === 'muere' ? (Math.floor(e.t / 3) % 2 ? 0.2 : 0.9) : 1);
    if (this.luz > 0) { this.luz -= dt; this.im.setTintFill(0xffffff); this.tin = 1; } else { const c = (e.e === 'avisa' || (this.jefe && e.t < (AVISO[e.e] || 0))) && Math.floor(this.t * 14) % 2 ? 0xffb0a0 : 0xffffff; if (this.tin !== c) { this.tin = c; this.im.clearTint(); if (c !== 0xffffff) this.im.setTint(c); } }
    if (e.y < -500) this.som.setVisible(false); else { const g = debajo(s, e.x, e.y); this.som.setVisible(g !== null); if (g !== null) this.som.setPosition(this.x, -g / 100 - 1).setAlpha(lim(1 - (e.y - g) / 40000, 0.35, 1)); }
    if (e.e === 'helada' && e.t > 38 && e.t < 104) { const L = 215 * Math.min(1, (e.t - 38) / 12), X = this.x + e.f * 26, Y = this.y - 104; for (const [a, c, al] of [[1, 0x7fc0de, 0.3], [0.62, 0xdff5ff, 0.45]]) { G.fillStyle(c, al).beginPath().moveTo(X, Y - 10).lineTo(X, Y + 12); for (const [i, u, z] of [[0, 0.62, 104], [1, 0.96, 103], [2, 1, 80], [3, 0.97, 56], [4, 1, 34]]) G.lineTo(X + e.f * L * u * (0.55 + a * 0.45), Y + 4 + (z - 4) * (a < 1 ? 0.5 : 1) + (a < 1 ? 26 : 0) + (i ? Math.sin(t2(this.t) + i * 2) * 4 : 0)); G.closePath().fillPath(); } }
    if (e.e === 'mareo' || e.e === 'cansado') mareo(G, this.x, this.y - this.D.al - 6, this.t, this.D.an * 0.9);
    // Aviso de ataque: exclamación clara antes de que llegue el golpe
    if (e.e === 'avisa') { const z = Math.min(1, e.t / 6), X = this.x, Y = this.y - this.D.al - 14; G.fillStyle(0x1c0d10).fillRoundedRect(X - 5 * z, Y - 21 * z, 10 * z, 17 * z, 4).fillCircle(X, Y + 2, 5 * z); G.fillStyle(0xffcd46).fillRoundedRect(X - 2.8 * z, Y - 18.6 * z, 5.6 * z, 12.4 * z, 2.6).fillCircle(X, Y + 2, 2.8 * z); }
    if (e.hp !== this.hp) { this.hpv = this.hp === undefined ? 0 : 2; this.hp = e.hp; } this.hpv -= dt; if (!this.jefe && !this.D.quieto && this.hpv > 0 && e.hp > 0) { const w = this.D.an * 1.7, X = this.x - w / 2, Y = this.y - this.D.al - 8; G.fillStyle(0x1c0d10).fillRect(X - 1.6, Y - 1.6, w + 3.2, 6.2); G.fillStyle(0xe8542a).fillRect(X, Y, w * lim(e.hp / e.mx, 0, 1), 3); }
  }
  pose(e, d) {
    const k = e.k, t = this.t; this.paso += d;
    switch (e.e) {
      case 'avisa': this.ve(`${k}_avisa`); return k === 'bombona' ? [Math.sin(t * 50) * 0.06, 0, e.t / 500 + Math.sin(t * (18 + e.t)) * 0.06] : [0, 0, Math.sin(t * 40) * 0.03];
      case 'ataca': this.ve(`${k}_ataca`); return [k === 'paloma' ? lim(-e.vy / 2600, -0.5, 0.4) : 0, k === 'patinete' ? Math.sin(t * 60) * 1.2 : 0];
      case 'recoge': this.ve(k === 'paloma' ? this.ala() : GOLPE[k] || `${k}_dano`); return [0, 0, k === 'jamon' || k === 'portero' ? Math.sin(t * 9) * 0.03 : 0];
      case 'mareo': this.ve(ZANCADA[k] ? `${k}_cansa` : `${k}_dano`); return [Math.sin(t * 5) * 0.08];
      case 'dano': case 'vuela': case 'muere': this.ve(`${k}_dano`); return [e.e === 'dano' ? -0.12 : e.gr ? -1.4 : 0, 0];
      case 'tirado': this.ve(`${k}_dano`); return [-1.4, -this.D.an * 0.45];
      case 'levanta': this.ve(`${k}_dano`); return [-1.4 * (1 - e.t / 17), 0];
      default:
        if (k === 'paloma') { this.ve(this.ala()); return [lim(e.vx * e.f / 3600, -0.15, 0.2), Math.sin(t * 7) * 2]; }
        if (k === 'patinete') { this.ve(Math.floor(this.paso / 7) % 2 ? 'patinete_anda2' : 'patinete_anda'); return [0, Math.abs(e.vx) > 20 ? Math.sin(t * 30) * 0.8 : 0, Math.sin(t * 5) * 0.015]; }
        { const p = Math.floor(this.paso / (ZANCADA[k] || 11)) % 2; this.ve(`${k}_anda${p + 1}`); const w = this.paso / (ZANCADA[k] || 11) * Math.PI; return [Math.sin(w) * (ZANCADA[k] ? 0.05 : 0.08), -Math.abs(Math.sin(w)) * 2.4, Math.sin(t * 4) * 0.015]; }
    }
  }
  ala() { return Math.floor(this.t * 9) % 2 ? 'paloma_anda1' : 'paloma_anda2'; }
  poseJefe(e, d) {
    const t = this.t; this.paso += d / 30 * Math.PI;
    switch (e.e) {
      case 'papeles': this.ve(e.t < 24 || (e.t - 31) % 17 > 9 ? 'idle' : 'attack'); return [e.t < 24 ? -0.08 : 0.05];
      case 'embiste': this.ve(e.t < 40 ? 'idle' : 'attack'); return e.t < 40 ? [-0.2, 0, 0.05 + Math.sin(t * 50) * 0.03] : [0.22, -Math.abs(Math.sin(this.paso)) * 6];
      case 'carteles': case 'asesores': this.ve('special'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      case 'grito': this.ve('special'); return [(e.t % 34) > 24 ? -0.1 : 0.06, 0, (e.t - 42) % 34 < 6 ? 0.06 : 0];
      case 'cubitos': this.ve(e.t > 30 && (e.t - 31) % 13 < 8 ? 'special' : 'idle'); return [e.t < 30 ? -0.12 : -0.05, 0, e.t > 30 && (e.t - 31) % 13 < 4 ? 0.05 : 0];
      case 'pez': this.ve(e.t > 42 && (e.t - 44) % 30 < 18 ? 'special' : 'idle'); return [e.t < 42 ? -0.14 : 0.05, 0, e.t < 42 ? Math.sin(t * 40) * 0.02 : 0];
      case 'punetazo': this.ve(e.t < 30 ? 'idle' : 'attack'); return e.t < 30 ? [-0.18, 0, 0.04] : [0.14, 0, -0.02];
      case 'salton': this.ve(e.t < 40 ? 'hurt' : 'attack'); return e.t < 40 ? [0, 0, 0.1 + Math.sin(t * 50) * 0.02] : [lim(-e.vy / 9000, -0.15, 0.15), 0, -0.06];
      case 'helada': this.ve(e.t < 36 ? 'idle' : 'special'); return [e.t < 36 ? -0.14 : 0.08, 0, Math.sin(t * 45) * 0.025];
      case 'pedido': this.ve('special'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      case 'cansado': case 'mareo': this.ve('hurt'); return [Math.sin(t * 4) * 0.05, 0, 0.05 + Math.sin(t * 8) * 0.02];
      case 'vuela': case 'dano': this.ve('hurt'); return [-0.2]; case 'tirado': case 'muere': this.ve('hurt'); return [-1.45, -12];
      case 'entra': this.ve(e.t > 40 ? 'special' : 'idle'); return [0, 0, Math.sin(t * 3) * 0.01];
      default: this.ve('idle'); return [Math.sin(this.paso) * 0.05, -Math.abs(Math.sin(this.paso)) * 4, Math.sin(t * 3) * 0.008];
    }
  }
  quita() { this.im.destroy(); this.som.destroy(); }
}

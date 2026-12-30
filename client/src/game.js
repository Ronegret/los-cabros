import { BTN, DT, T, KI_MAX, FX, WEAPONS, ENEMIES, CHARACTERS, ITEMS } from '../../shared/config.js';
import { MODES } from '../../shared/modes.js';
import { stepPlayer, MOVE_KEYS } from '../../shared/physics.js';
import { input, readButtons, tecla } from './input.js';
import { buildArt, buildWorld, PAL } from './art.js';
import { S, tex } from './pen.js';
import { Rig } from './rig.js';
import { PoseRig, hasPoses } from './poserig.js';
import { Actor, hasAnim } from './actor.js';
import { preload, preloadBg, has } from './assets.js';
import { EnemyView } from './views.js';
import { sfx, play } from './audio.js';
import { COLOR } from './comun.js';
import { CARGA_MIN } from '../../shared/config.js';
import { CABROS } from '../../shared/cabros/index.js';
import { ESTILO } from './cabros/index.js';
import * as F from './impacto.js';
import { Espectaculo, PODERES, preload as cargaPoderes, hay as hayPoderes } from './espectaculo.js';
import { COLEGA } from '../../shared/duel.js';
import { estilo, sucesos, puesto, fiesta, armas, nombres, RECTO, LISO, hondo } from './pelea.js';

const Phaser = window.Phaser, lerp = (a, b, t) => a + (b - a) * t;
const hex = c => parseInt(c.slice(1), 16);
// Hojas de animación grandes: solo en el duelo, donde la cámara se acerca, y en equipos con pantalla y gráfica para ello
const nitida = s => !matchMedia('(pointer: coarse)').matches && s.scale.height > 600 && s.sys.renderer.type === Phaser.WEBGL && s.sys.renderer.getMaxTextureSize() >= 8192;
export const makeRig = (scene, id, k = 1) => (hasAnim(scene, id) ? new Actor(scene, id, k) : hasPoses(id) && scene.textures.exists(`pose_${id}_win`) ? new PoseRig(scene, id, k) : new Rig(scene, id, k));
const RESTOS = new Set(['cubito', 'maletin', 'cartel', 'tostada', 'tomate', 'palta', 'botella', 'dentadura', 'brava', 'barril', 'molotov']), DERECHO = new Set([...RECTO, 'llama']); // DERECHO: proyectiles que no dan vueltas
const HS = MOVE_KEYS.indexOf('hs');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ajusta la cámara para que siempre se vea lo mismo, sea móvil o monitor
export function fitZoom(scene, h = 600, w = 640) { const { width, height } = scene.scale; return Math.min(height / h, width / w); }

export function addBackdrop(scene, w, bg) {
  buildWorld(scene, w); let big = null;
  const L = [scene.add.image(0, 0, `cielo${w}`).setOrigin(0).setDepth(-100)];
  for (const [k, d] of [['lejos', -95], ['cerca', -90]]) L.push(scene.add.tileSprite(0, 0, 1024, 640, `${k}${w}`).setOrigin(0, 1).setDepth(d));
  if (scene.textures.exists(`bg_${bg}`)) { big = [0, 1, 2].map(() => scene.add.image(0, 0, `bg_${bg}`).setOrigin(0, 1).setDepth(-96)); L[1].setVisible(false); L[2].setVisible(false); }
  tex(scene, 'foso', 8, 256, q => { q.g.fillStyle = q.grad(0, 0, 0, 256, 'rgba(12,9,20,0)', 'rgba(12,9,20,.92)', '#0c0914'); q.g.fillRect(0, 0, 8, 256); }, 1);
  const pit = scene.add.image(0, 0, 'foso').setOrigin(0).setDepth(-80), deep = scene.add.rectangle(0, 0, 10, 10, 0x0c0914).setOrigin(0).setDepth(-80);
  return () => {
    const c = scene.cameras.main, z = c.zoom, vw = c.width / z + 80, vh = c.height / z + 80, x = c.scrollX + c.width / 2 - vw / 2, y = c.scrollY + c.height / 2 - vh / 2, lag = y + vh / 2 - 400;
    L[0].setPosition(x, y).setDisplaySize(vw, vh); pit.setPosition(x, 640).setDisplaySize(vw, 240); deep.setPosition(x, 879).setSize(vw, Math.max(10, y + vh - 879));
    if (big) {
      // Fondo ilustrado: copias en espejo con paralaje, con el cuarto inferior tras el suelo
      const k = Math.max(vh * 0.95, bg.startsWith('duelo') ? 560 : 760) / 1080, bw = 1920 * k, off = x * 0.8, n = Math.floor((x - off) / bw);
      big.forEach((b, i) => b.setScale(k).setPosition(off + (n + i) * bw, Math.max(672 + 270 * k, y + vh * 0.9) + lag * 0.25).setFlipX((n + i) % 2 !== 0)); return;
    }
    for (const [i, f, off] of [[1, 0.12, 20], [2, 0.35, 60]]) { const s = L[i]; if (Math.abs(s.width - vw) > 2) s.setSize(vw, 640); s.setPosition(x, 672 + off * 0.4 + lag * (1 - f) * 0.6); s.tilePositionX = x * f + (i === 2 ? w * 200 : 0); }
  };
}

export class GameScene extends Phaser.Scene {
  constructor() { super('juego'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, mode: d.mode, ui: d.ui, room: d.room }); }

  get touchy() { return input.control === 'tactil'; } // con los botones en pantalla el encuadre deja sitio abajo
  bgId() { const M = MODES[this.mode]; return M.versus ? this.levelId : ['barrio', 'kaiju', 'poligono'][M.level(this.levelId).world]; }
  preload() { const M = MODES[this.mode], a = M.level(this.levelId).arena; preloadBg(this, this.bgId()); const ids = (this.room()?.members || []).map(m => CHARACTERS[m.ch].id);
    this.nitido = new Set(this.mode === 'duelo' && nitida(this) ? ids : []); for (const k of this.textures.getTextureKeys()) if (k.startsWith('animhd_') && !this.nitido.has(k.slice(7))) this.textures.remove(k); // las grandes se sueltan al cambiar de pareja
    preload(this, [...new Set(this.mode === 'duelo' ? ids.flatMap(q => [q, COLEGA[q]]) : ids)], a?.k); if (M.versus) cargaPoderes(this, ids); }
  create() {
    buildArt(this); F.pinta(this); this.cine = null; this.colegas = []; this.golpeZoom = 0; this.M = MODES[this.mode]; this.versus = this.M.versus; this.X = this.versus && hayPoderes() && this.textures.exists('e_luz') ? new Espectaculo(this) : null; this.X?.ui.limpia();
    this.L = this.M.level(this.levelId); this.pal = PAL[this.L.world];
    Object.assign(this, { snaps: [], clock: 0, me: null, pend: [], outbox: [], seq: this.seq || 0, acc: 0, off: { x: 0, y: 0 }, prev: { x: 0, y: 0 }, pv: new Map(), ev: new Map(), sv: new Map(), dv: new Map(), items: [], bubbles: [], taken: [], shakeT: 0, fin: null, now: 0, bossId: 0, last: null });
    this.backdrop = addBackdrop(this, this.L.world, this.bgId());
    this.buildLevel(); this.buildFx();
    this.cam = { x: this.L.spawn.x, y: this.L.spawn.y - 130 };
    input.weapon = 1; input.pelea = this.versus; input.onSay = () => this.net.emit('say');
    this.fxPost = null;
    play(this.versus ? this.mode : `w${this.L.world}`); this.zoomNow = 0;
    this.events.once('shutdown', () => { this.dead = true; }); this.dead = false;
    if (!this.versus) this.ui.levelIntro(this.L);
    window.__juego = this; // útil para depurar y para las pruebas
  }

  buildLevel() {
    const w = this.L.world, g = this.add.graphics().setDepth(-9), ts = (x, y, W, H, k, d, s) => this.add.tileSprite(x, y, W, H, k).setOrigin(0).setTileScale(1 / s).setDepth(d);
    for (const s of this.L.solids) {
      if (s.k === 'suelo' || s.k === 'bloque') {
        const h = s.k === 'suelo' ? Math.min(s.h, 1100) : s.h; ts(s.x, s.y, s.w, h, `suelo${w}`, -11, 2).setTilePosition((s.x % 96) * 2, 0); ts(s.x - 2, s.y - 1, s.w + 4, 26, `borde${w}`, -10, 2);
        g.lineStyle(4, 0x1a1420).lineBetween(s.x, s.y, s.x, s.y + h).lineBetween(s.x + s.w, s.y, s.x + s.w, s.y + h);
        if (s.k === 'suelo') { g.fillStyle(0x0a0714, 0.16); for (let i = 1; i < 5; i++) g.fillRect(s.x, s.y + 70 + i * 60, s.w, h); }
      } else if (s.k === 'plat') { ts(s.x, s.y - 1, s.w, 22, `plat${w}`, -8, 2); g.lineStyle(4, 0x1a1420).lineBetween(s.x, s.y, s.x, s.y + 13).lineBetween(s.x + s.w, s.y, s.x + s.w, s.y + 13); }
      else if (s.k === 'toldo') { s.view = ts(s.x, s.y - 2, s.w, 24, 'm_toldo', -8, S); g.lineStyle(5, 0x1a1420).lineBetween(s.x + 4, s.y, s.x + 4, s.y + 50).lineBetween(s.x + s.w - 4, s.y, s.x + s.w - 4, s.y + 50); }
      else if (s.k === 'cinta') s.view = ts(s.x, s.y - 1, s.w, 25, 'm_cinta', -8, S).setFlipX(s.belt < 0);
      else if (s.k === 'pinchos') ts(s.x, s.y - 2, s.w, 24, 'm_pinchos', -9, S);
    }
    for (const c of this.L.signs) { this.add.image(c.x, c.y + 3, 'm_cartel').setOrigin(0.5, 1).setScale(1 / S).setDepth(-7); c.txt = this.text(c.x, c.y - 84, c.text, 15, '#fff6e0', { wordWrap: { width: 250 }, align: 'center', backgroundColor: 'rgba(26,20,32,.88)', padding: { x: 10, y: 7 }, stroke: undefined, strokeThickness: 0 }).setOrigin(0.5, 1).setDepth(45).setAlpha(0); }
    this.checks = this.L.checkpoints.map(c => ({ ...c, im: this.add.image(c.x, c.y + 3, 'm_sombrilla').setOrigin(0.5, 1).setScale(1 / S * 0.95).setDepth(-7).setTint(0x77778a), lit: false }));
    if (this.L.goal) { const x = this.L.goal.x + 70, y = this.L.goal.y; this.add.image(x, y + 2, 'm_bar').setOrigin(0.5, 1).setScale(0.5 * 1.12).setDepth(-12); this.glow(x + 45, y - 50, 0xffb347, 2.4, 0.5); }
    this.L.items.forEach((it, i) => { this.items[i] = this.itemView(it.k, it.x, it.y); });
    if (this.L.arena) { const a = this.L.arena; this.walls = [a.x0 - 10, a.x1 + 10].map(x => this.add.rectangle(x, a.y, 14, 900, 0xffc62e, 0.55).setOrigin(0.5, 1).setDepth(8).setVisible(false)); }
  }
  itemView(k, x, y) {
    const c = this.add.container(x, y).setDepth(3), col = { semilla: 0x9dff6a, chapa: 0, burger: 0xffd27a, agua: 0x8fdcff, cerveza: 0xffc62e, chupito: 0xff7a6a }[k];
    if (col) c.add(this.add.image(0, 0, 'x_luz').setBlendMode(1).setTint(col).setAlpha(0.42).setScale(0.62));
    const im = this.add.image(0, 0, `i_${k}`).setScale(1 / S * (k === 'chapa' ? 0.9 : 1.1)); c.add(im);
    if (k[0] === 'w') { c.add(this.add.image(0, 0, ['', '', 'w_botella', 'w_bazuca', 'w_chancla'][k[1]]).setScale(1 / S * 1.2).setRotation(k[1] === '3' ? -0.3 : 0.4)); }
    c.im = im; c.k = k; c.y0 = y; return c;
  }
  glow(x, y, tint, s, a) { return this.add.image(x, y, 'x_luz').setBlendMode(1).setTint(tint).setScale(s).setAlpha(a).setDepth(-6); }
  text(x, y, s, size, color, o = {}) { return this.add.text(x, y, s, { fontFamily: '"Barlow Semi Condensed", sans-serif', fontStyle: '700', fontSize: size, color, stroke: '#1a1420', strokeThickness: 4, resolution: Math.min(3, this.cameras.main.zoom * 1.2 || 2), ...o }); }

  // ---------- Efectos ----------
  buildFx() {
    const E = (k, o) => this.add.particles(0, 0, k, { emitting: false, ...o }).setDepth(40);
    this.P = {
      humo: E('x_humo', { speed: { min: 20, max: 110 }, scale: { start: 0.5, end: 1.3 }, alpha: { start: 0.55, end: 0 }, lifespan: { min: 260, max: 560 }, gravityY: -60, rotate: { min: 0, max: 360 } }),
      chispa: E('x_chispa', { speed: { min: 120, max: 460 }, scale: { start: 0.75, end: 0 }, lifespan: { min: 180, max: 460 }, rotate: { min: 0, max: 360 }, blendMode: 'ADD' }),
      trozo: E('x_trozo', { speed: { min: 120, max: 480 }, scale: { start: 0.9, end: 0.3 }, lifespan: { min: 380, max: 900 }, gravityY: 1300, rotate: { start: 0, end: 540 } }),
      fuego: E('x_luz', { speed: { min: 30, max: 250 }, scale: { start: 0.7, end: 0 }, lifespan: { min: 180, max: 520 }, tint: [0xffe07a, 0xff9a3d, 0xff5b2e], blendMode: 'ADD' }),
      cola: E('x_luz', { speed: 24, scale: { start: 0.26, end: 0 }, lifespan: 300, tint: [0xffe07a, 0xff7a3d], blendMode: 'ADD' }),
    };
  }
  burst(k, x, y, n, tint) { const p = this.P[k]; if (tint !== undefined) p.setParticleTint(tint); p.explode(n, x, y); }
  puff(x, y, n = 5, tint = 0xffffff) { this.burst('humo', x, y, n, tint); }
  shake(v) { if (!calm) this.shakeT = Math.min(22, Math.max(this.shakeT, v)); }
  float(x, y, s, color, size = 20) { const t = this.text(x, y, String(s).toUpperCase(), size, color, { fontFamily: '"Anton", sans-serif', fontStyle: '400', strokeThickness: 5 }).setOrigin(0.5).setDepth(50).setScale(0.4); this.tweens.add({ targets: t, scale: 1, duration: 130, ease: 'Back.out' }); this.tweens.add({ targets: t, y: y - 52, alpha: 0, delay: 260, duration: 480, ease: 'Quad.in', onComplete: () => t.destroy() }); }
  flashImg(key, x, y, s0, s1, ms, o = {}) { const i = this.add.image(x, y, key).setDepth(41).setScale(s0).setRotation(o.rot || 0).setAlpha(o.a ?? 1); if (o.tint) i.setTint(o.tint); if (o.add) i.setBlendMode(1); if (o.flip) i.setFlipX(true); this.tweens.add({ targets: i, scaleX: s1, scaleY: s1, alpha: 0, duration: ms, ease: 'Cubic.out', onComplete: () => i.destroy() }); return i; }
  say(ref, s, dy = 108) {
    this.bubbles = this.bubbles.filter(b => b.ref !== ref || (b.c.destroy(), false));
    const t = this.text(0, 0, s, 16, '#1a1420', { strokeThickness: 0, align: 'center', wordWrap: { width: 190 } }).setOrigin(0.5, 1), w = t.width + 22, h = t.height + 14, g = this.add.graphics();
    t.y = -7 - 9; g.fillStyle(0x1a1420).fillRoundedRect(-w / 2 - 3, -h - 12, w + 6, h + 6, 12).fillTriangle(-10, -9, 12, -9, 0, 5).fillStyle(0xfffaf0).fillRoundedRect(-w / 2, -h - 9, w, h, 10).fillTriangle(-6, -11, 8, -11, 0, 0);
    const c = this.add.container(0, 0, [g, t]).setDepth(48).setScale(0.3); this.tweens.add({ targets: c, scale: 1, duration: 170, ease: 'Back.out' });
    this.bubbles.push({ ref, c, dy, end: this.now + 1.4 + s.length * 0.05 }); sfx('say');
  }

  // ---------- Red ----------
  onSnap(s) {
    if (this.dead || !this.L) return;
    if (this.snaps.length && s.n < this.snaps.at(-1).n) this.snaps.length = 0;
    this.snaps.push(s); if (this.snaps.length > 30) this.snaps.shift(); this.last = s; const meS = s.p.find(q => q.id === this.pid); this.u = meS?.u; input.weapons = this.weps(s); if (!input.weapons.includes(input.weapon)) input.weapon = 1;
    const lag = this.net.local ? 4 : 7; if (Math.abs(this.clock - (s.n - lag)) > 40) this.clock = s.n - lag; else if (!(this.fin?.t > 0)) this.clock += (s.n - lag - this.clock) * 0.06;
    const p = s.p.find(q => q.id === this.pid);
    if (p) {
      const m = {}; MOVE_KEYS.forEach((k, i) => { m[k] = p.m[i]; }); m.fx = [...p.f]; m.ch = this.chOf(this.pid); m.pb |= 0;
      this.pend = this.pend.filter(q => q[0] > p.a); if (p.a > this.seq) this.seq = p.a;
      const old = this.me; if (p.s === 0) for (const [, b, w] of this.pend) stepPlayer(m, b, w, this.weps(s), this.L.solids, this.bounds(), this.M.rules);
      if (old && this.st === p.s) { const dx = old.x + this.off.x - m.x, dy = old.y + this.off.y - m.y; if (Math.hypot(dx, dy) < 160) { this.off.x = dx; this.off.y = dy; this.prev.x += m.x - old.x; this.prev.y += m.y - old.y; } else { this.off.x = this.off.y = 0; this.prev = { x: m.x, y: m.y }; } } else this.prev = { x: m.x, y: m.y };
      this.me = m; this.st = p.s;
    }
    for (const e of s.ev) this.onEvent(e);
    s.tk.forEach((bits, i) => { for (let b = 0; b < 16; b++) if (bits & (1 << b)) { const v = this.items[i * 16 + b]; if (v?.visible) v.setVisible(false); } });
    this.checks.forEach((c, i) => { if (!c.lit && s.k >= i) { c.lit = true; c.im.clearTint(); this.glow(c.x, c.y - 70, 0xffd98a, 1.8, 0.35); } });
    this.walls?.forEach(w => w.setVisible(!!s.l));
  }
  weps(s) { return s.p.find(q => q.id === this.pid)?.u?.weps || s.w; }
  bounds() { if (this.L.bounds) return this.L.bounds; const a = this.L.arena; return this.last?.l ? [a.x0, a.x1] : [0, this.L.width]; }
  chOf(pid) { return this.room().members.find(m => m.pid === pid)?.ch ?? 0; }
  posOf(pid) { const v = this.pv.get(pid); return v ? { x: v.x, y: v.y } : { x: this.cam.x, y: this.cam.y }; }
  empuje(k) { if (!calm) this.golpeZoom = Math.min(0.16, Math.max(this.golpeZoom, k)); } // la cámara da un tirón hacia el golpe
  near(x) { return Math.abs(x - this.cam.x) < 800; }

  onEvent(e) {
    const mine = e.p === this.pid, v = this.pv.get(e.p), snd = (n, x = v?.x ?? this.cam.x) => { if (mine || this.near(x)) sfx(n); };
    switch (e.t) {
      case 'jump': if (!mine) { this.jumpFx(v, e.n); snd(e.n === 3 ? 'vuela' : e.n === 2 ? 'jump2' : 'jump'); } break;
      case 'dash': if (!mine && v) { snd('dash'); this.puff(e.x, e.y - 20, 5); } break;
      case 'bounce': if (!mine && v) { snd('bounce'); v.rig.sq = -0.3; } break;
      case 'fire': if (!mine) this.fireFx(v, e.w); break;
      case 'spec': { if (!mine) this.specFx(v, e.h, e.lv); break; }
      case 'cabro': if (v) this.E(CHARACTERS[v.ch].id).suceso(this, v, e, hex(this.colOf(v.id))); break;
      case 'bebe': if (v) sucesos.bebe(this, v, CHARACTERS[v.ch].id); break;
      case 'trago': if (v) sucesos.trago(this, v, e); break;
      case 'mofa': if (v) sucesos.mofa(this, v, hex(this.colOf(v.id))); break;
      case 'aturde': if (v) sucesos.aturde(this, v, e); break;
      case 'cura': { const p = this.posOf(e.p); this.flashImg('x_luz', p.x, p.y - 40, 0.4, 2.2, 520, { add: true, tint: 0x7be07a }); this.float(p.x, p.y - 96, '¡QUÉ SANO!', '#b8ff8a', 19); snd('eat', p.x); break; }
      case 'cono': if (v) { for (let i = 0; i < 4; i++) this.time.delayedCall(i * 60, () => { const a = this.add.arc(v.x + e.f * 40, v.y - 48, 20, e.f > 0 ? -38 : 142, e.f > 0 ? 38 : 218, false).setStrokeStyle(7 - i, i % 2 ? 0xffc62e : 0xffffff).setClosePath(false).setDepth(30); a.isFilled = false; this.tweens.add({ targets: a, x: a.x + e.f * 80, scale: 4, alpha: 0, duration: 300, onComplete: () => a.destroy() }); }); snd('beam', v.x); this.shake(8); } break;
      case 'confeti': for (const c of [0xff5fa2, 0xffc62e, 0x35c2ba, 0x7be07a, 0xffffff]) this.burst('trozo', e.x, e.y, 9, c); this.flashImg('x_pum', e.x, e.y, 0.2, 2.2, 300); snd('boom', e.x); break;
      case 'ritmo': for (let i = 0; i < 3; i++) this.time.delayedCall(i * 90, () => this.flashImg('x_luz', e.x, e.y, 0.4, 3.4, 380, { add: true, tint: [0xffc62e, 0xff5b45, 0x7be07a][i] })); snd('check', e.x); break;
      case 'bote': snd('hit', e.x); break;
      // Arena
      case 'ya': case 'lucha': this.ui.big('¡DALE!', 700); sfx('win'); break;
      case 'ko': { if (e.by) { const q = this.pv.get(e.by); if (q) this.gesto(q, 'risa', 1.6); }
        if (this.mode === 'duelo') { this.ui.big('K.O.', 1700); this.finish(e.x, e.y); sfx('ko'); break; }
        const a = Math.atan2(480 - e.y, this.L.width / 2 - e.x); for (let i = 0; i < 16; i++) this.time.delayedCall(i * 14, () => this.burst('fuego', e.x + Math.cos(a) * i * 34, e.y + Math.sin(a) * i * 34, 3)); this.flashImg('x_pum', e.x, e.y, 0.5, 4.4, 520); this.shake(18); sfx('ko');
        const who = this.nameOf(e.p); this.ui.feed(e.by ? `${this.nameOf(e.by)} manda a ${who} a su casa` : `${who} se ha caído solo`); break;
      }
      case 'fuera': this.ui.feed(`${this.nameOf(e.p)}, eliminado`); break;
      case 'lanza': case 'launch': snd('boom', e.x); this.empuje(0.08); this.aro(e.x, e.y, 16, 150, 0xffc62e, 300, 9); this.flashImg('x_pum', e.x, e.y - 40, 0.15, 1.1, 220, { rot: Math.random() * 6 }); this.shake(7); break;
      case 'vacia': if (mine) { this.ui.toast('Sin munición', 'Coge otra arma del cielo', '#8fdcff'); input.weapon = 1; } break;
      case 'cae': case 'chupito': break;
      case 'fin': { this.ui.big(e.p ? '¡SE ACABÓ!' : 'EMPATE', 1800); const q = this.pv.get(e.p); this.finish(q?.x, q?.y); break; }
      // Duelo
      case 'round': this.ui.big(`RONDA ${e.n}`, 1500); break;
      case 'golpe': if (v && !mine) v.rig.attack(1, e.k === 'lanza'); break;
      case 'block': this.flashImg('x_luz', e.x, e.y, 0.2, 0.9, 200, { add: true, tint: 0x8fdcff }); this.burst('chispa', e.x, e.y, 5, 0x8fdcff); snd('block', e.x); break;
      case 'guard': { const p = this.posOf(e.p); this.float(p.x, p.y - 110, '¡GUARDIA ROTA!', '#8fdcff', 24); this.shake(10); snd('crash', p.x); break; }
      case 'muro': { const q = this.pv.get(e.p); if (q) q.luz = 0.1; this.flashImg('f_golpe', e.x, e.y, 0.4, 1.7, 260, { add: true }); this.aro(e.x, e.y, 20, 190, 0xffffff, 320, 12); this.burst('trozo', e.x, e.y, 14, 0xb9a58c); this.puff(e.x, e.y, 8, 0xd8c8b8); this.float(e.x + e.f * 60, e.y - 70, '¡CONTRA LA PARED!', '#ffc62e', 24); this.shake(18); this.empuje(0.1); snd('slam', e.x); break; }
      case 'acto': F.acto(this, e); break; case 'finacto': F.finActo(this, e); break; case 'falla': F.falla(this, e); break;
      case 'choque': this.flashImg('f_golpe', e.x, e.y, 0.3, 1.4, 260, { add: true }); this.aro(e.x, e.y, 10, 150, 0x8fdcff, 320, 9); this.burst('chispa', e.x, e.y, 16, 0xfff0a0); this.float(e.x, e.y - 40, '¡CHOQUE!', '#8fdcff', 24); this.shake(10); snd('parry', e.x); break;
      case 'colega': F.colega(this, e, hex(COLOR[CHARACTERS[e.c].id])); break;
      case 'combo': if (!this.X) this.ui.combo(e.p, e.n, this.last.v); else if (!this.X.enActo) this.X.ui.combo(e.n, PODERES[CHARACTERS[this.chOf(e.p)].id].c, this.last.v?.a === e.p ? 1 : -1); break;
      case 'rebota': this.puff(e.x - 30, e.y, 6, 0xd8c8b8); this.puff(e.x + 30, e.y, 6, 0xd8c8b8); this.aro(e.x, e.y, 20, 170, 0xffe9a0, 340, 12, 0.26); this.burst('trozo', e.x, e.y, 9, 0xb9a58c); this.empuje(0.07); this.shake(16); snd('slam', e.x); break;
      case 'salida': break;
      case 'tiempo': this.ui.big('¡TIEMPO!', 1400); break;
      case 'perfect': this.ui.toast('¡PERFECTO!', `${this.nameOf(e.p)} sin un rasguño`, '#ffc62e'); break;
      case 'combate': if (e.w) this.ui.big(`GANA ${this.nameOf(e.w).toUpperCase()}`, 2400); break;
      case 'abandona': this.ui.feed(`${this.nameOf(e.p)} se ha ido`); break;
      case 'hit': { this.float(e.x + (Math.random() - 0.5) * 24, e.y - 24, e.d, e.d >= 40 ? '#ffc62e' : '#ffffff', Math.min(34, 17 + e.d / 5)); this.burst('chispa', e.x, e.y, 7, 0xffe9a0); snd('hit', e.x); if (this.near(e.x)) this.shake(3); break; }
      case 'die': { const b = ENEMIES[e.k].boss, y = e.y - ENEMIES[e.k].h / 2, col = { croqueta: 0xe8ab55, croquetita: 0xe8ab55, paloma: 0x94a0b6, caja: 0xd8402c, tostadora: 0xdfe6ee, roomba: 0x4a5262 }[e.k] ?? 0xffc62e; this.burst('trozo', e.x, y, b ? 50 : 12, col); this.puff(e.x, y, b ? 26 : 7); snd('die', e.x); if (b) this.bossDown(e.x, y); break; }
      case 'boom': this.flashImg('x_pum', e.x, e.y, 0.15, e.r / 62, 340, { rot: Math.random() * 6 }); this.flashImg('x_luz', e.x, e.y, 0.5, e.r / 28, 420, { add: true, tint: 0xffb347 }); this.burst('fuego', e.x, e.y, 16); this.puff(e.x, e.y, 9, 0x6a6070); this.burst('trozo', e.x, e.y, 7, 0x8a7a78); snd('boom', e.x); if (this.near(e.x)) this.shake(e.r / 11); break;
      case 'crash': this.burst('trozo', e.x, e.y, RESTOS.has(e.k) ? 7 : 2, { cubito: 0xa8e6ff, maletin: 0x8fd18a, cartel: 0xfff6e0, tostada: 0xf2d09a, tomate: 0xff4b38, palta: 0x4faa3c }[e.k] ?? 0xffe9a0); snd('crash', e.x); break;
      case 'hurt': this.float(e.x, e.y - 20, this.mode === 'arena' ? `+${e.d} €` : `-${e.d}`, mine ? '#ff5b45' : '#ffffff', 18 + Math.min(16, e.d / 2)); if (this.versus) { snd('hit', e.x); if (e.g > 8) snd('slam', e.x); F.golpe(this, e, v, hex(this.colOf(e.p)), this.quienPega(e.p)); } snd('hurt', e.x); this.burst('chispa', e.x, e.y + 20, 6, 0xff7a6a); if (mine) { this.shake(9); this.ui.hurt(); } break;
      case 'friend': if (this.versus) break; if (mine) this.ui.toast('¡Que es de los tuyos!', 'Le has dado a un amigo', '#ff5b45'); if (Math.random() < 0.6) this.say(`p${e.q}`, ['¡Oye, que soy yo!', '¿Pero tú de qué vas?', 'Esto lo hablamos luego.'][Math.floor(Math.random() * 3)]); break;
      case 'down': snd('down', e.x); this.puff(e.x, e.y - 20, 8); break;
      case 'up': this.flashImg('x_luz', e.x, e.y - 40, 0.3, 2.4, 500, { add: true, tint: 0x9dff6a }); snd('check', e.x); break;
      case 'wipe': this.ui.toast('Ronda perdida', 'Otra desde la última terraza', '#ff7a94'); break;
      case 'chapa': this.burst('chispa', e.x, e.y, 4, 0xffd75a); snd('chapa', e.x); break;
      case 'item': {
        const c = { semilla: 0x9dff6a, burger: 0xffd27a, agua: 0x8fdcff }[e.k] ?? 0xffc62e; this.burst('chispa', e.x, e.y, 12, c); snd({ semilla: 'seed', burger: 'eat', agua: 'water' }[e.k] ?? 'drink', e.x);
        if (e.k === 'semilla') this.flashImg('x_luz', e.x, e.y, 0.3, 3.4, 600, { add: true, tint: 0x9dff6a });
        const p = this.posOf(e.p); this.float(p.x, p.y - 104, { semilla: '¡KI A TOPE!', burger: '+30 KI', agua: '-30 KI' }[e.k] ?? FX[e.fx].name.toUpperCase(), { semilla: '#b8ff8a', burger: '#ffd27a', agua: '#8fdcff' }[e.k] ?? FX[e.fx].color, 19);
        if (mine && e.fx >= 0) this.ui.toast(FX[e.fx].name, FX[e.fx].desc, FX[e.fx].color); break;
      }
      case 'weapon': if (this.versus && !mine) { snd('weapon', e.x); break; } snd('weapon', e.x); this.flashImg('x_luz', e.x, e.y, 0.3, 3, 600, { add: true, tint: 0xffe07a }); this.ui.toast(`¡${WEAPONS[e.w].name}!`, `${this.versus ? 'Munición limitada' : 'Para todo el grupo'}. ${tecla('arma')} para cambiar`, '#ffc62e'); if (mine) input.weapon = e.w; break;
      case 'check': snd('check', e.x); this.burst('chispa', e.x, e.y - 90, 16, 0xffc62e); this.float(e.x, e.y - 130, 'TERRAZA SEGURA', '#ffd98a', 18); break;
      case 'stomp': snd('bounce', e.x); this.puff(e.x, e.y, 4); if (v) v.rig.sq = -0.25; break;
      case 'parry': snd('parry', e.x); this.flashImg('x_chispa', e.x, e.y, 0.5, 3, 260, { tint: 0xfff0a0 }); this.float(e.x, e.y - 20, '¡DEVUELTO!', '#ffc62e', 20); this.shake(5); break;
      case 'slam': snd('slam', e.x); this.shake(14); this.puff(e.x - 40, e.y, 6, 0xd8c8b8); this.puff(e.x + 40, e.y, 6, 0xd8c8b8); break;
      case 'beam': sfx('beam'); this.shake(12); break;
      case 'flash': snd('flash', e.x); this.flashImg('x_luz', e.x + e.f * 90, e.y, 1, 4, 380, { add: true }); break;
      case 'bell': snd('bell', e.x); break; case 'ding': snd('ding', e.x); break; case 'coo': break;
      case 'say': this.say(`p${e.p}`, e.s); if (e.b) this.pv.get(e.p)?.rig.burla?.(); break;
      case 'esay': { const q = this.ev.get(e.e); if (q) this.say(`e${e.e}`, e.s, ENEMIES[q.k].h + 34); break; }
      case 'boss': this.bossId = e.e; this.ui.bossIntro(ENEMIES[e.k]); play('boss'); sfx('rage'); break;
      case 'rage': sfx('rage'); this.shake(14); this.say(`e${e.e}`, { promesas: '¡ELECCIONES ANTICIPADAS!', gordzilla: '¡¡GRAAAAAZIAS!!', frigotron: '¡MODO DESCONGELACIÓN!' }[e.k], ENEMIES[e.k].h + 34); break;
      case 'goal': this.ui.toast(this.room().members.length > 1 ? '¡Bar a la vista!' : '¡La penúltima!', this.room().members.length > 1 ? 'Entrad todos antes de que cierren' : '', '#ffc62e'); sfx('win'); break;
      case 'fall': break;
    }
  }
  quienPega(pid) { const V = this.last?.v, o = V && V.a !== undefined ? (V.a === pid ? V.b : V.a) : null; return o ? CHARACTERS[this.chOf(o)].id : CHARACTERS[this.chOf(pid)].id; }
  colOf(pid) { return COLOR[CHARACTERS[this.chOf(pid)].id]; }
  nameOf(pid) { return this.room().members.find(m => m.pid === pid)?.name || 'Alguien'; }
  // Remate: fogonazo, cámara encima del golpe y medio segundo largo a cámara lenta
  finish(x, y) {
    this.ui.impact(); this.shake(20); this.cameras.main.flash(140, 255, 246, 224); if (x === undefined || calm) return;
    this.fin = { x, y: y - 45, t: 0.6, z: 1 }; const v = q => { this.tweens.timeScale = q; for (const k in this.P) this.P[k].timeScale = q; };
    v(0.35); this.burst('chispa', x, y - 50, 26, 0xffe9a0); this.flashImg('x_pum', x, y - 50, 0.3, 2.6, 260); setTimeout(() => { if (!this.dead) v(1); }, 600);
  }
  E(id) { return this.versus ? estilo(id) : ESTILO[id]; } // dibujo de cada cabro: en la pelea manda pelea.js
  specFx(v, big, lv = 0) {
    if (!v) return; const c = CHARACTERS[v.ch], col = hex(this.colOf(v.id));
    if (lv > 0) { v.rig.special?.(); this.E(c.id).suelta(this, v, lv, col); this.float(v.x, v.y - 150, this.versus ? nombres(c.id).cargado : CABROS[c.id].carga.nombre, lv >= 1 ? '#ffc62e' : '#fff6e0', 22 + lv * 10); sfx('weapon'); if (lv >= 1) sfx('slam'); return; } if (!this.versus) v.rig.attack(c.spec.k === 'taladro' ? 1 : 2, c.spec.k === 'taladro'); v.rig.special?.();
    if (!(big && this.versus)) { this.flashImg('x_luz', v.x, v.y - 44, 0.4, big ? 5 : 2, big ? 600 : 320, { add: true, tint: big ? 0xffe07a : col }); this.float(v.x, v.y - 116, this.versus ? nombres(c.id)[big ? 'super' : 'especial'] : c.spec.call, big ? '#ffc62e' : '#fff6e0', big ? 34 : 23); }
    if (big) { if (!this.X || this.mode === 'arena') this.ui.hyper(c, this.colOf(v.id)); if (this.versus) F.cine(this, v, col); this.shake(16); sfx('hyper'); } else { sfx('weapon'); if (this.X) { const P = PODERES[c.id].c, X = this.X; X.destello(v.x + v.face * 26, v.y - 54, 170, P); X.onda(v.x, v.y - 48, 90, 260, 1, P); X.aura(v, P, 420, 0.9); } }
  }
  // Quien entra con la partida empezada: se cargan sus dibujos y se rehace su muñeco
  lateArt(id, pid) {
    if (!hasPoses(id) || this.textures.exists(`pose_${id}_win`) || hasAnim(this, id)) return; preload(this, [id]);
    this.load.once('complete', () => { const v = this.pv.get(pid); if (v) { v.kill(); this.pv.delete(pid); } }); if (!this.load.isLoading()) this.load.start();
  }
  bossDown(x, y) { play(null); sfx('boom'); this.shake(22); this.cameras.main.flash(260, 255, 246, 224); for (let i = 1; i < 7; i++) this.time.delayedCall(i * 170, () => { const a = x + (Math.random() - 0.5) * 180, b = y + (Math.random() - 0.5) * 160; this.flashImg('x_pum', a, b, 0.2, 1.6, 340, { rot: Math.random() * 6 }); this.burst('fuego', a, b, 10); sfx('boom'); this.shake(12); }); this.time.delayedCall(1300, () => sfx('win')); this.ui.toast('¡Jefe derrotado!', 'Esta ronda la paga él', '#ffc62e'); }
  jumpFx(v, n) { if (!v) return; if (n === 4) { v.sube = 0.45; this.aro(v.x, v.y, 12, 110, 0xffffff, 300, 9, 0.3); this.puff(v.x, v.y, 7); return; } v.rig.sq = -0.2; if (n >= 2) { v.rig.salto?.(n); this.E(CHARACTERS[v.ch].id).impulso(this, v, n, hex(this.colOf(v.id))); } else this.puff(v.x, v.y, 3); }
  fireFx(v, w, up) {
    if (!v) return; v.rig.attack(w, up);
    if (w <= 1) { sfx('swing'); if (w === 1) { const f = v.face, i = this.add.image(v.x + f * 32, v.y - (up ? 86 : 46), 'x_arco').setDepth(30).setScale(0.5 * f, 0.5).setAlpha(0.95).setRotation(up ? -1.1 * f : -0.35 * f); this.tweens.add({ targets: i, rotation: i.rotation + 0.7 * f, alpha: 0, scaleX: 0.68 * f, scaleY: 0.68, duration: 190, onComplete: () => i.destroy() }); } }
    else if (w === 3) { sfx('rocket'); this.burst('fuego', v.x - v.face * 34, v.y - 52, 7); this.flashImg('x_luz', v.x + v.face * 46, v.y - 52, 0.4, 1.3, 180, { add: true, tint: 0xffb347 }); } else sfx('throw');
  }

  // ---------- Fotograma ----------
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000); this.now += dt;
    if (!this.me || !this.last) return;
    this.acc = Math.min(0.12, this.acc + ms / 1000);
    while (this.acc >= DT) {
      this.acc -= DT; input.yo = this.me; let b = input.active && !this.ui.paused ? readButtons() : 0; const w = input.weapon;
      this.seq++; this.pend.push([this.seq, b, w]); this.outbox.push([this.seq, b, w]); if (this.pend.length > 180) this.pend.shift();
      if (this.st === 0) {
        this.prev = { x: this.me.x, y: this.me.y }; const o = stepPlayer(this.me, b, w, this.weps(this.last), this.L.solids, this.bounds(), this.M.rules), v = this.pv.get(this.pid);
        if (v) { if (o.jump) { this.jumpFx(v, o.jump); sfx(o.jump === 3 ? 'vuela' : o.jump === 2 ? 'jump2' : 'jump'); } if (o.dash) { sfx('dash'); this.puff(v.x, v.y - 20, 6); } if (o.bounce) { sfx('bounce'); v.rig.sq = -0.3; } if (o.land) { v.rig.sq = 0.16; this.puff(v.x, v.y, 3); } if (o.fire >= 0) { v.face = this.me.face; this.fireFx(v, o.fire, b & BTN.U); if (o.fire === 0 && w > 0) this.ui.noKi(); } if (o.spec) this.specFx(v, o.hyper, o.lv); }
      }
      if (this.outbox.length >= 2) { this.net.emit('in', this.outbox); this.outbox = []; }
    }
    this.off.x *= 1 - Math.min(1, dt * 12); this.off.y *= 1 - Math.min(1, dt * 12);

    if (this.fin) this.fin.t -= dt; this.clock += dt * 60 * (this.fin?.t > 0 ? 0.35 : 1); const S2 = this.snaps; let i = S2.length - 1; while (i > 0 && S2[i].n > this.clock) i--;
    const A = S2[i], B = S2[Math.min(i + 1, S2.length - 1)], k = B.n > A.n ? Phaser.Math.Clamp((this.clock - A.n) / (B.n - A.n), 0, 1.2) : 0;
    this.drawPlayers(A, B, k, dt); this.drawEnemies(A, B, k, dt); this.drawShots(A, B, k, dt); this.drawItems(A, B, k, dt); this.camera(dt); this.backdrop();
    for (const s of this.L.solids) if (s.k === 'cinta' && s.view) s.view.tilePositionX -= Math.abs(s.belt) * dt * S;
    const me = this.pv.get(this.pid); if (me) for (const c of this.L.signs) { const on = Math.abs(me.x - c.x) < 150 && Math.abs(me.y - c.y) < 200; c.txt.alpha = lerp(c.txt.alpha, on ? 1 : 0, Math.min(1, dt * 10)); }
    this.bubbles = this.bubbles.filter(b => { const v = b.ref[0] === 'p' ? this.pv.get(+b.ref.slice(1)) : this.ev.get(+b.ref.slice(1)); const p = v?.box ? { x: v.box.x, y: v.box.y } : v; if (!p || this.now > b.end) { b.c.destroy(); return false; } b.c.setPosition(p.x, p.y - b.dy); return true; });
    if ((this.hudT = (this.hudT || 0) + dt) > 0.08) { this.hudT = 0; this.ui.hud(this.last, this.me, this.pid, this.ev.get(this.bossId) && this.last.e.find(e => e.id === this.bossId)); }
  }

  drawPlayers(A, B, k, dt) {
    const seen = new Set();
    for (const b of B.p) {
      const mem = this.room().members.find(m => m.pid === b.id); if (!mem || b.s === 2) continue; seen.add(b.id);
      let v = this.pv.get(b.id);
      if (!v || v.ch !== mem.ch) {
        v?.kill(); const own = b.id === this.pid, col = this.colOf(b.id); v = { id: b.id, ch: mem.ch, rig: makeRig(this, CHARACTERS[mem.ch].id), face: 1, x: b.m[0], y: b.m[1] }; v.rig.box.setDepth(own ? 21 : 20); if (this.versus) { const id = CHARACTERS[mem.ch].id; v.rig.fists = armas.sin.has(id); v.rig.own = armas.de(id) || v.rig.own; } this.lateArt(CHARACTERS[mem.ch].id, b.id); v.sh = this.add.image(0, 0, 'x_sombra').setDepth(5).setScale(0.7, 1);
        v.tag = own ? this.add.image(0, 0, 'x_flecha').setScale(0.5).setTint(hex(col)).setDepth(46) : this.text(0, 0, mem.name, 15, col).setOrigin(0.5, 1).setDepth(46); v.arco = this.add.graphics().setDepth(45); v.kill = () => { if (v.aura) this.X?.apaga(v.aura); v.rig.box.destroy(); v.arco.destroy(); v.gst?.destroy(); v.sh.destroy(); v.pul?.destroy(); v.tag.destroy(); }; this.pv.set(b.id, v);
      }
      const own = b.id === this.pid, a = A.p.find(q => q.id === b.id) || b; let vx, vy, gr, fx, w, dash, stun, blk, chg, flt, hs;
      if (own && this.st === 0) { const m = this.me, q = this.acc / DT; v.x = lerp(this.prev.x, m.x, q) + this.off.x; v.y = lerp(this.prev.y, m.y, q) + this.off.y; v.face = m.face; ({ vx, vy } = m); gr = m.gr; fx = m.fx; w = m.w; dash = m.dash > 0; stun = m.stun > 0; blk = m.blk; ({ chg, flt, hs } = m); }
      else { const far = Math.hypot(b.m[0] - a.m[0], b.m[1] - a.m[1]) > 260; v.x = far ? b.m[0] : lerp(a.m[0], b.m[0], k); v.y = far ? b.m[1] : lerp(a.m[1], b.m[1], k); [, , vx, vy, gr, v.face] = b.m; fx = b.f; dash = b.m[9] > 0; stun = b.m[15] > 0; w = b.m[16]; blk = b.m[23]; chg = b.m[24]; flt = b.m[26]; hs = b.m[HS]; }
      if (v.res) { v.res.x *= Math.exp(-dt * 9); v.res.y *= Math.exp(-dt * 9); if (Math.hypot(v.res.x, v.res.y) < 1) v.res = null; else { v.x += v.res.x; v.y += v.res.y; } } const D2 = v.doble; if (D2) { v.x = D2.x; v.y = D2.y; v.face = D2.face; }
      const V = this.last.v, idle = V && (V.cd > 0 || V.phase === 'cd'), won = V && (V.over ? V.win === b.id : V.phase === 'ko' || V.phase === 'end' ? V.winR === b.id : false);
      const parado = hs > 0 && this.cine?.v !== v, dq = parado ? 0 : dt; v.luz = Math.max(0, (v.luz || 0) - dt); v.sube = Math.max(0, (v.sube || 0) - dt); if (!parado) v.tiembla = 0; if (v.sube > 0 && !parado && (v.esT = (v.esT || 0) - dt) < 0) { v.esT = 0.035; this.estela(v, hex(this.colOf(b.id)), 0.5, 260); }
      const dead = b.s === 1 && this.mode !== 'arena', t = this.now + b.id; const id = CHARACTERS[v.ch].id, E = this.E(id), col = hex(this.colOf(b.id)), lv = !dead && chg > CARGA_MIN ? Math.min(1, (chg - CARGA_MIN) / CABROS[id].carga.t) : -1, vuelo = !gr && flt > (v.flt || 0); v.flt = flt; if (vuelo) v.vuelo = 0.1; v.vuelo = Math.max(0, (v.vuelo || 0) - dt);
      this.vida(v, E, col, { vx, gr, lv, stun: stun && !idle, dead, hp: b.hp / b.mx, vy }, dt);
      v.rig.pose({ chg: lv, vuelo: v.vuelo > 0, vx, vy, ground: !!gr, face: v.face, weapon: w, dash, block: blk > 0, win: won && !!gr, stun: stun && !dead && !idle, dead, drunk: fx[2] > 0, dt: dq, real: dt, t }); v.rig.tint(v.luz > 0 ? 0xffffff : 0);
      if (this.versus && !dead) { const m = own && this.st === 0 ? this.me : Object.fromEntries(MOVE_KEYS.map((q, i) => [q, b.m[i]])); puesto(this, v, id, { e: b.u?.e, tr: b.u?.tr, act: m.act, vm: m.vm, vt: m.vt, tick: own ? this.last.n : this.clock }, dt); } else v.pul?.setVisible(false);
      if (this.versus && won && gr) fiesta(this, v, id, dt); else v.fiN = -1;
      v.rig.box.setDepth(this.cine?.v === v ? 22 : own ? 21 : 20).setPosition(v.x + (parado && v.tiembla && !calm ? (Math.random() - 0.5) * 11 * v.tiembla : 0), v.y + (dead ? -10 : 1)).setAlpha(dead ? 0.6 : b.i && !dash && !(hs > 0) && Math.floor(t * 14) % 2 ? 0.45 : 1).setRotation(D2 ? D2.ang : 0);
      const gy = this.groundBelow(v.x, v.y); v.sh.setPosition(v.x, gy).setAlpha(Math.max(0, 0.9 - (gy - v.y) / 300)); v.tag.setPosition(v.x, v.y - (own ? 108 + Math.sin(t * 4) * 3 : 98)).setVisible(!dead);
      if (dash && Math.random() < 0.8) { const g = this.add.image(v.x, v.y - 42, 'x_luz').setTint(hex(this.colOf(b.id))).setBlendMode(1).setScale(0.75, 0.55).setAlpha(0.5).setDepth(19); this.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() }); }
      v.fxT = (v.fxT || 0) - dt; if (v.fxT < 0 && !dead) { const on = fx.findIndex(f => f > 0); if (on >= 0) { v.fxT = 0.16; const q = fx.map((f, i) => (f > 0 ? i : -1)).filter(i => i >= 0), c = q[Math.floor(Math.random() * q.length)]; this.flashImg('x_chispa', v.x + (Math.random() - 0.5) * 40, v.y - 60 - Math.random() * 40, 0.3, 0.75, 420, { tint: hex(FX[c].color) }); } }
      v.st = b.s;
    }
    for (const [id, v] of this.pv) if (!seen.has(id)) { if (this.cine?.v === v) this.cine.fin(); v.kill(); this.pv.delete(id); }
    this.cine?.paso(dt); this.colegas = this.colegas.filter(q => q.paso(dt));
  }
  groundBelow(x, y) { let g = y + 900; for (const s of this.L.solids) if (!s.hazard && x > s.x && x < s.x + s.w && s.y >= y - 6 && s.y < g) g = s.y; return g; }

  drawEnemies(A, B, k, dt) {
    const seen = new Set(), prev = new Map(A.e.map(e => [e.id, e]));
    for (const b of B.e) { seen.add(b.id); let v = this.ev.get(b.id); if (!v) this.ev.set(b.id, v = new EnemyView(this, b)); const a = prev.get(b.id) || b; const e = { ...b, x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), h: b.h }; v.update(e, dt, this.groundBelow(e.x, e.y)); }
    for (const [id, v] of this.ev) if (!seen.has(id)) { v.destroy(); this.ev.delete(id); }
  }
  drawShots(A, B, k, dt) {
    const seen = new Set(), prev = new Map(A.s.map(e => [e.id, e]));
    for (const b of B.s) {
      seen.add(b.id); let v = this.sv.get(b.id); const a = prev.get(b.id) || b;
      if (!v) {
        if (b.k === 'rayo') { v = this.add.container(0, 0, [this.add.image(0, 0, 'x_rayo').setOrigin(0, 0.5).setBlendMode(1).setDisplaySize(b.w, b.r * 5).setAlpha(0.6), this.add.image(0, 0, 'x_rayo').setOrigin(0, 0.5).setDisplaySize(b.w, b.r * 2.6)]).setDepth(28); }
        else { v = this.add.image(b.x, b.y, `s_${b.k}`).setScale(1 / S * (b.k === 'cartel' ? 0.95 : 1) * (b.e || 1)).setDepth(hondo(b.k)); if (b.k === 'humo') v.setScale(1.05 / 1.5); if (b.k === 'calabaza') v.setScale(1.05 / S); v.k0 = v.scaleX; if (b.q) v.aim = this.add.image(b.x, 670, 'x_diana').setDepth(6).setScale(0.5, 0.2); }
        if (this.X && b.p) { const P = PODERES[CHARACTERS[this.chOf(b.p)]?.id]?.c; if (P && !b.q) { v.gl = [this.X.im('luz', b.x, b.y, P[0], 27).setScale(0.9), this.X.im('luz', b.x, b.y, P[1], 27).setScale(0.55)]; v.gc = P; } }
        this.sv.set(b.id, v);
      }
      const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k); v.setPosition(x, y); if (v.gl) { const pu = 1 + Math.sin(this.now * 30) * 0.12; v.gl[0].setPosition(x, y).setScale(0.9 * pu); v.gl[1].setPosition(x, y).setScale(0.55 * pu); if (Math.hypot(b.vx, b.vy) > 140 && (v.ge = (v.ge || 0) + 1) % 2) this.X.luz(x, y, v.gc[1], 44, 230, 0.45); }
      if (b.k === 'rayo') { v.setAlpha(0.8 + Math.random() * 0.2); if (Math.random() < 0.6) this.burst('chispa', x + Math.random() * b.w, y, 2, 0xb8ff8a); continue; }
      if (v.aim) { const gy = this.groundBelow(b.x, 640); v.aim.setPosition(b.x, gy).setAlpha(0.5 + Math.sin(this.now * 18) * 0.4); }
      if (b.q) { v.setAlpha(0.85).x += Math.sin(this.now * 50) * 2; continue; } v.setAlpha(1);
      if (b.k === 'cohete' || b.k === 'misil' || b.k === 'pelotafuego') { v.rotation = Math.atan2(b.vy, b.vx); this.P.cola.emitParticleAt(x - Math.cos(v.rotation) * 20, y - Math.sin(v.rotation) * 20, 1); }
      else if (b.k === 'brava') { v.rotation += dt * 7; this.P.cola.emitParticleAt(x, y - 14, 1); } else if (b.k === 'cartel') v.rotation = Math.sin(this.now * 10) * 0.12;
      else if (b.k === 'onda') { v.setOrigin(0.5, 0.72).setFlipX(b.vx < 0); v.scaleY = 1 / S * (1 + Math.sin(this.now * 34) * 0.16); if (Math.random() < 0.4) this.puff(x, y + 14, 1, 0xd8c8b8); } else if (LISO.has(b.k)) { if (b.vx) v.setFlipX(b.vx < 0); v.rotation = 0; if (b.k === 'humo') { v.setAlpha(0.8 + Math.sin(this.now * 2 + b.id) * 0.12).x += Math.sin(this.now * 1.3 + b.id) * 5; } }
      else if (DERECHO.has(b.k)) { v.setFlipX(b.vx < 0 && b.k !== 'nota' && b.k !== 'ventana'); v.rotation = b.k === 'llama' ? 0 : Math.sin(this.now * 12 + b.id) * 0.14; } else v.rotation += dt * (b.k === 'chancla' ? 22 : 11) * Math.sign(b.vx || 1);
    }
    for (const [id, v] of this.sv) if (!seen.has(id)) { v.aim?.destroy(); v.gl?.forEach(q => q.destroy()); v.destroy(); this.sv.delete(id); }
  }
  drawItems(A, B, k) {
    const t = this.now; for (const v of this.items) if (v.visible && Math.abs(v.x - this.cam.x) < 900) { v.y = v.y0 + Math.sin(t * 3 + v.x) * 4; if (v.k === 'chapa') v.im.scaleX = Math.cos(t * 3.4 + v.x * 0.01) / S * 0.9; }
    const seen = new Set(), prev = new Map(A.d.map(e => [e.id, e]));
    for (const b of B.d) { seen.add(b.id); let v = this.dv.get(b.id); if (!v) this.dv.set(b.id, v = this.itemView(b.k, b.x, b.y)); const a = prev.get(b.id) || b; v.setPosition(lerp(a.x, b.x, k), lerp(a.y, b.y, k)).setAlpha(b.l < 3 && Math.floor(t * 8) % 2 ? 0.35 : 1); }
    for (const [id, v] of this.dv) if (!seen.has(id)) { v.destroy(); this.dv.delete(id); }
  }

  // Todo lo que da vida al muñeco sin afectar al juego: pisadas, estelas, carga y gestos
  vida(v, E, col, o, dt) {
    const sp = Math.min(1, Math.abs(o.vx) / 310), cada = (k, s) => { v[k] = (v[k] || 0) - dt; if (v[k] > 0) return false; v[k] = s; return true; };
    if (!o.dead && o.gr && v.rig.piso && sp > 0.5) E.corre(this, v, sp, col);
    if (o.gr && o.vx * v.face < -140 && cada('tFrena', 0.12)) E.frena(this, v, col);
    if (!o.dead && (o.gr ? sp > 0.92 : Math.hypot(o.vx, o.vy) > 640) && cada('tEst', 0.055)) this.estela(v, col, 0.3);
    if (v.vuelo > 0 && cada('tVue', 0.06)) E.planea(this, v, col);
    v.arco.clear();
    if (o.lv >= 0) {
      if (!v.cg) { v.cg = true; v.full = false; if (this.near(v.x)) sfx('carga'); }
      if (cada('tCar', 0.05)) E.carga(this, v, o.lv, col);
      if (o.lv >= 1 && !v.full) { v.full = true; E.lista(this, v, col); this.gesto(v, 'furia', 0.8); if (this.near(v.x)) sfx('lista'); }
      const y = v.y + 9, w = 27; v.arco.fillStyle(0x1a1420, 0.85).fillRoundedRect(v.x - w - 3, y - 3, w * 2 + 6, 11, 5).fillStyle(o.lv >= 1 && Math.floor(this.now * 14) % 2 ? 0xffffff : col).fillRoundedRect(v.x - w, y, Math.max(5, w * 2 * o.lv), 5, 2.5);
    } else v.cg = false;
    if (this.X) { if (o.lv >= 0 && !v.aura) v.aura = this.X.aura(v, PODERES[CHARACTERS[v.ch].id].c, 0, 0.6); if (v.aura) { if (o.lv < 0) { this.X.apaga(v.aura); v.aura = null; } else v.aura.k = 0.55 + o.lv * 0.55; if (v.aura) v.aura.S.forEach((s, i) => { s.q = v.aura.k * [1.35, 1.05, 1][i] * 0.72; }); } }
    if (o.stun && !o.dead && Math.hypot(o.vx, o.vy) < 420) this.gesto(v, 'mareo', 0.15); else if (!o.gr && !o.dead && (o.vy > 760 || (this.mode === 'arena' && v.y > 740))) this.gesto(v, 'susto', 0.25); else if (this.mode !== 'arena' && !o.dead && o.hp < 0.2 && cada('tMiedo', 2.6)) this.gesto(v, 'susto', 1);
    if (v.gst) { v.gT -= dt; const q = Math.min(1, v.gT * 6), s = v.gst.k * q * (1 + Math.sin(this.now * 16) * 0.07); v.gst.setPosition(v.x + (v.gk === 'mareo' ? 0 : v.face * -26), v.y - (v.gst.cara ? 122 : 102)).setScale(s); if (v.gT <= 0) { v.gst.destroy(); v.gst = null; v.gk = null; } }
  }
  // Gesto de cómic sobre la cabeza; si hay dibujo de la cara con esa expresión, sale la cara
  gesto(v, k, s = 0.8) {
    const id = CHARACTERS[v.ch].id; if (v.rig.expresa && k !== 'mareo') { if (v.gk2 !== k || this.now > (v.gkT || 0)) { v.gk2 = k; v.gkT = this.now + s; this.ui.gesto?.(v.id, k); } return; } // ya lo lleva en la cara
    v.gT = Math.max(v.gk === k ? v.gT : 0, s); if (v.gk === k) return; v.gst?.destroy(); v.gk = k;
    const cara = `pose_${id}_${k}`, hay = this.textures.exists(cara); v.gst = this.add.image(v.x, v.y - 102, hay ? cara : `x_g_${k}`).setDepth(47); v.gst.cara = hay; v.gst.k = hay ? 58 / 768 : 0.5; this.ui.gesto?.(v.id, k);
  }
  // Copia del muñeco que se queda atrás y se desvanece
  estela(v, col, a = 0.35, ms = 230) {
    const q = v.rig.im; if (calm || !q) return; const f = v.rig.box, i = this.add.image(f.x + q.x * f.scaleX, f.y + q.y * f.scaleY, q.texture.key, q.frame.name).setOrigin(q.originX, q.originY).setScale(q.scaleX * f.scaleX, q.scaleY * f.scaleY).setRotation(q.rotation * Math.sign(f.scaleX || 1)).setTintFill(col).setAlpha(a).setDepth(18);
    this.tweens.add({ targets: i, alpha: 0, duration: ms, onComplete: () => i.destroy() }); return i;
  }
  // Anillo que crece o se cierra; chato < 1 lo tumba en el suelo
  aro(x, y, r0, r1, col, ms = 300, grosor = 6, chato = 1) {
    const c = this.add.graphics({ x, y }).setDepth(30).setScale(1, chato), t = { r: r0, a: 1 };
    this.tweens.add({ targets: t, r: r1, a: 0, duration: ms, ease: 'Cubic.out', onUpdate: () => c.clear().lineStyle(Math.max(1, grosor * t.a), col, t.a).strokeCircle(0, 0, Math.max(1, t.r)), onComplete: () => c.destroy() }); return c;
  }
  camera(dt) {
    const c = this.cameras.main, me = this.pv.get(this.pid), tall = this.scale.height > this.scale.width; let z = fitZoom(this, 600, tall ? 500 : 640), tgt = me;
    if (me?.st === 1) { const q = [...this.pv.values()].find(v => v.st === 0); if (q) tgt = q; }
    if (this.versus) { this.cameraVersus(dt, tall); return; }
    const boss = this.ev.get(this.bossId), vw = c.width / z, vh = c.height / z; let x = this.cam.x, y = this.cam.y;
    if (tgt) { x = tgt.x + (tgt.st ? 0 : tgt.face * 70); y = Math.min(tgt.y - 90, 545); if (boss && this.last.l) { x = lerp(tgt.x, boss.box.x, 0.3); y = Math.min(y, 480); } if (this.touchy && !tall) y += 60; }
    const [b0, b1] = this.last.l ? [this.L.arena.x0 - 60, this.L.arena.x1 + 60] : [0, this.L.width]; x = b1 - b0 > vw ? Phaser.Math.Clamp(x, b0 + vw / 2, b1 - vw / 2) : (b0 + b1) / 2;
    const q = 1 - Math.exp(-dt * 6); if (Math.abs(x - this.cam.x) > 900) this.cam = { x, y }; this.cam.x += (x - this.cam.x) * q; this.cam.y += (y - this.cam.y) * q * 0.8;
    this.lens(z, dt, tall);
  }
  // Encuadre de pelea: caben todos, y se acerca cuando están juntos
  cameraVersus(dt, tall) {
    const vs = [...this.pv.values()], duel = this.mode === 'duelo', c = this.cameras.main; if (!vs.length) return;
    const cl = Phaser.Math.Clamp, W = this.L.width, xs = vs.map(v => cl(v.x, -120, W + 120)), ys = vs.map(v => cl(v.y - 45, -60, 780)), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const base = fitZoom(this, duel ? 430 : 560, tall ? 400 : 560), z = cl(Math.min(c.width / (x1 - x0 + (duel ? 190 : 380)), c.height / (y1 - y0 + (duel ? 225 : 400))), Math.min(base, c.width / (W + 260)), base), q = 1 - Math.exp(-dt * 4.5);
    this.zoomNow = this.zoomNow ? lerp(this.zoomNow, z, q) : z; const vh = c.height / this.zoomNow, vw = c.width / this.zoomNow; let x = (x0 + x1) / 2; const b = duel ? this.bounds() : [-160, W + 160]; if (vw < b[1] - b[0]) x = cl(x, b[0] - 40 + vw / 2, b[1] + 40 - vw / 2); else x = (b[0] + b[1]) / 2;
    const y = Math.min((y0 + y1) / 2 - (duel ? 30 : this.touchy && !tall ? -55 : 0), 672 - vh * (duel ? 0.27 : this.touchy && !tall ? 0.08 : 0.2) + (tall ? -20 : 0)); this.cam.x = lerp(this.cam.x, x, q); this.cam.y = lerp(this.cam.y, y, q);
    const F = this.fin; if (F) { F.k = lerp(F.k || 0, F.t > -0.5 ? 1 : 0, 1 - Math.exp(-dt * (F.t > -0.5 ? 14 : 5))); if (F.t < -2) this.fin = null; const cx = this.cam.x, cy = this.cam.y; this.cam.x = lerp(cx, cl(F.x, 0, W), F.k * 0.8); this.cam.y = lerp(cy, F.y, F.k * 0.7); this.lens(this.zoomNow * (1 + F.k * 0.35), dt, tall); this.cam.x = cx; this.cam.y = cy; return; }
    const N = this.cine; if (N?.k > 0 && duel && !calm) { const k = N.k; this.camS = [lerp(this.cam.x, N.v.x + N.v.face * 40, k), lerp(this.cam.y, N.v.y - 60, k)]; this.lens(this.zoomNow * (1 + 0.35 * k), dt, tall); this.camS = null; return; }
    this.lens(this.zoomNow, dt, tall);
  }
  lens(z, dt, tall) {
    this.golpeZoom *= Math.exp(-dt * 9); z *= 1 + this.golpeZoom; const [cx, cy] = this.camS || [this.cam.x, this.cam.y];
    const c = this.cameras.main, vh = c.height / z;
    this.shakeT *= Math.exp(-dt * 8); const s = this.shakeT, drunk = this.me.fx[2] > 0 && this.st === 0 && !calm; this.dz = lerp(this.dz || 0, drunk ? 1 : 0, Math.min(1, dt * 3)); const t = this.now;
    c.setZoom(z * (1 + this.dz * (0.05 + Math.sin(t * 1.7) * 0.035))); c.setRotation(this.dz * Math.sin(t * 1.3) * 0.055);
    if (this.dz > 0.05 && !this.fxPost && this.game.renderer.type === Phaser.WEBGL) this.fxPost = c.postFX.addBarrel(1); if (this.fxPost) { this.fxPost.amount = 1 + this.dz * 0.09 * (1 + Math.sin(t * 2.4)); if (this.dz < 0.04) { c.postFX.clear(); this.fxPost = null; } }
    // En vertical se sube el encuadre para dejar sitio a los botones
    c.centerOn(cx + (Math.random() - 0.5) * s, cy + (tall ? vh * 0.12 : 0) + (Math.random() - 0.5) * s); c.preRender();
  }
}

// Fondo vivo del menú: la pandilla al completo esperando en la calle
export class MenuScene extends Phaser.Scene {
  constructor() { super('menu'); }
  preload() { preloadBg(this, 'menu'); preload(this, CHARACTERS.map(c => c.id), null, ['idle', 'win']); }
  create() {
    buildArt(this); this.backdrop = addBackdrop(this, 0, 'menu'); this.t = 0; this.pick = 0;
    this.add.tileSprite(-3000, 672, 8000, 900, 'suelo0').setOrigin(0).setTileScale(0.5); this.add.tileSprite(-3000, 671, 8000, 26, 'borde0').setOrigin(0).setTileScale(0.5);
    if (!has('backgrounds/menu.jpg')) { this.add.image(560, 674, 'm_bar').setOrigin(0.5, 1).setScale(0.62); this.add.image(600, 610, 'x_luz').setBlendMode(1).setTint(0xffb347).setScale(3).setAlpha(0.5); this.add.image(40, 675, 'm_sombrilla').setOrigin(0.5, 1).setScale(1 / S * 1.15); }
    this.rigs = CHARACTERS.map((c, i) => { const back = i % 2, x = 40 + i * 46; const r = makeRig(this, c.id, back ? 0.9 : 1.02); r.x0 = x; r.box.setPosition(x, back ? 673 : 690).setDepth(back ? 5 : 7); this.add.image(x, back ? 674 : 691, 'x_sombra').setScale(0.75, 1).setDepth(4); return r; });
    this.spot = this.add.image(0, 0, 'x_flecha').setScale(0.6).setTint(0xffc62e).setDepth(9).setVisible(false);
    this.ready?.(); this.events.emit('listo');
  }
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000), c = this.cameras.main; this.t += dt; const wide = this.scale.width > this.scale.height * 1.15, z = wide ? Math.min(this.scale.width * 0.5 / 560, this.scale.height / 480) : this.scale.width / 560; c.setZoom(z);
    const cx = 287; c.centerOn(wide ? cx - this.scale.width * 0.235 / z : cx, 672 - (c.height / z) * (wide ? 0.32 : 0.41)); c.preRender(); this.backdrop();
    this.rigs.forEach((r, i) => { const hop = (this.t * 0.55 + i * 0.37) % 3, sel = i === this.pick && this.chosen; r.pose({ vx: 0, vy: 0, ground: true, face: i > 7 ? -1 : 1, weapon: i % 3 === 0 || sel ? 1 : 0, dt, t: this.t + i, ...(hop < 0.5 || sel ? { arm2: -2.5 + Math.sin(this.t * 11) * 0.3 } : {}) }); });
    this.spot.setVisible(!!this.chosen); if (this.chosen) this.spot.setPosition(this.rigs[this.pick].x0, 560 + Math.sin(this.t * 5) * 4);
  }
}

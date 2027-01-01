// Barrilazo en pantalla: el laberinto visto desde arriba, con los cabros y los malos de cómic de siempre. Las reglas están en shared/barriles.
import { CHARACTERS } from '../../../shared/config.js';
import { ANCHO, ALTO, MECHA, FUEGO, CAIDO, RESCATA, RONDAS, LIMITE } from '../../../shared/barriles/motor.js';
import { assets } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { CALLE, KP } from '../aventura/hoja.js';
import { Marca } from './marca.js';

const Phaser = window.Phaser, TIC = 1 / 60, U = 64, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, num = c => parseInt(c.slice(1), 16), az = (a, b) => a + Math.random() * (b - a);
const X = v => v * U / 1000, MUNDO = { x: -38, y: -104, w: ANCHO * U + 76, h: ALTO * U + 134 };
// Cerveza: borde oscuro, ámbar, amarillo y espuma
const BIRRA = [0x5a2408, 0xe88c14, 0xffcd46, 0xfffaeb], POLVO = [0x3a2416, 0xb07a44, 0xe0b070];
export const ICONO = { barril: 'cosa_barril', chorro: 'jarra_cerveza', rapido: 'charles_lata', patada: 'jano_pelota', bocata: 'cosa_bocata' };
const DICE = { barril: '¡OTRO BARRIL!', chorro: '¡MÁS CHORRO!', rapido: '¡MÁS RÁPIDO!', patada: '¡PATEA BARRILES!', bocata: '¡AGUANTAS UN GOLPE!' }, TALLA = { borracho: 0.86, ladron: 0.86, barra: 0.86, bombo: 1.08 }, VUELTA = { borracho: 48.6, barra: 46.8, bombo: 42.4, ladron: 44.4 };
const TINTE = (x, y) => ((x * 7 + y * 13) % 5) / 5;

export class BarrilScene extends Phaser.Scene {
  constructor() { super('barriles'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false }); }
  preload() {
    libera(this, 'barriles', this.levelId); if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), quien = this.room().members.map(m => CHARACTERS[m.ch].id);
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !quien.some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k);
    for (const id of quien) for (let h = 0; h < ANIM[id].hojas; h++) L(`l_${id}_${h}`, `lucha/${id}-${h}.webp`);
    L('bz_malos', 'aventura/cosas7.webp'); L('bz_pared', 'lucha/bodega/pintado.webp'); L('bz_caja', 'aventura/m_caja.webp'); L('fx_luz', 'poderes/fx/luz.webp'); L('o_cosa_vino', 'poderes/obj/cosa_vino.webp'); for (const k of Object.values(ICONO)) L(`o_${k}`, `poderes/obj/${k}.webp`);
    for (const c of 'tabc') if (!this.textures.exists(`bz_expl_${c}`)) this.load.spritesheet(`bz_expl_${c}`, assets.url(`poderes/fx/expl_${c}.webp`), { frameWidth: 256, frameHeight: 256 });
  }
  create() {
    Object.assign(this, { acc: 0, now: 0, v: new Map(), m: new Map(), b: new Map(), po: new Map(), cajas: [], clave: '', cam: { z: 0, x: 0, y: 0 }, tiembla: 0, hudT: 1, aro: 0 });
    const T = this.textures.get('bz_malos'), q = T.source[0].width / 2560; this.qm = q; for (const k in CALLE) { const f = CALLE[k]; if (/^(borracho|ladron|barra|bombo)_/.test(k) && !T.has(k)) T.add(k, 0, f[0] * q, f[1] * q, f[2] * q, f[3] * q); }
    this.suelo(); this.chorro = this.add.graphics().setDepth(3); this.somb = this.add.graphics().setDepth(2); this.encima = this.add.graphics().setDepth(900);
    input.pelea = false; input.bronca = false; input.barril = true; input.solo = ['golpe']; input.yo = { hondo: 1, ki: 0, tn: 0, stun: 0 }; play([`arena_${this.levelId}`, 'arena']); this.boton(true); this.marca = new Marca(this.ui, this.pid);
    this.encuadra(); const enc = () => this.encuadra(true); this.scale.on('resize', enc);
    this.events.once('shutdown', () => { this.scale.off('resize', enc); this.boton(false); this.marca.quita(); this.dead = true; this.lista = false; this.ses = null; input.solo = null; input.barril = false; for (const M of [this.v, this.m, this.b, this.po]) M.clear(); }); window.__barril = this; this.lista = true;
  }
  // En el móvil, el único botón lleva un barril
  boton(on) { const b = document.querySelector('.tactil .b-golpe'); if (!b) return; if (on) { this.antes ??= b.innerHTML; b.innerHTML = `<img class="bz-bot" src="${assets.url('poderes/obj/cosa_barril.webp')}" alt=""><span>Barril</span>`; } else if (this.antes) { b.innerHTML = this.antes; this.antes = null; } }
  // ---------- Decorado: losas, pilares y la pared del fondo ----------
  suelo() {
    const E = 2, W = MUNDO.w * E, H = MUNDO.h * E, k = 'bz_suelo'; if (!this.textures.exists(k)) {
      const t = this.textures.createCanvas(k, W, H), g = t.context; g.scale(E, E); g.translate(-MUNDO.x, -MUNDO.y); g.fillStyle = '#1c1016'; g.fillRect(MUNDO.x, MUNDO.y, MUNDO.w, MUNDO.h);
      for (let y = 0; y < ALTO; y++) for (let x = 0; x < ANCHO; x++) { const c = (x + y) % 2 ? [112, 84, 82] : [126, 95, 88], n = TINTE(x, y) * 10; g.fillStyle = `rgb(${c.map(v => v - n).join()})`; g.fillRect(x * U, y * U, U, U); g.fillStyle = '#00000020'; g.fillRect(x * U, y * U + U - 3, U, 3); g.fillRect(x * U + U - 2, y * U, 2, U); g.fillStyle = '#ffffff10'; g.fillRect(x * U, y * U, U - 2, 2); if (TINTE(y, x) > 0.7) { g.strokeStyle = '#3a242880'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x * U + 14, y * U + 20); g.lineTo(x * U + 26, y * U + 30); g.lineTo(x * U + 24, y * U + 44); g.stroke(); } }
      const P = this.textures.get('bz_pared').getSourceImage(); g.drawImage(P, 300, 560, 1800, 1800 * 100 / MUNDO.w, MUNDO.x, MUNDO.y, MUNDO.w, 100); const s = g.createLinearGradient(0, -6, 0, 34); s.addColorStop(0, '#12080eb0'); s.addColorStop(1, '#12080e00'); g.fillStyle = s; g.fillRect(0, -4, ANCHO * U, 38);
      g.fillStyle = '#3c2630'; g.fillRect(MUNDO.x, -4, 38, ALTO * U + 34); g.fillRect(ANCHO * U, -4, 38, ALTO * U + 34); g.fillRect(MUNDO.x, ALTO * U, MUNDO.w, 30); g.fillStyle = '#543743'; for (let y = 0; y < ALTO * 2 + 1; y++) for (const x of [MUNDO.x + 3, ANCHO * U + 3]) g.fillRect(x, y * 32, 32, 27); for (let x = 0; x < ANCHO + 1; x++) g.fillRect(x * U - 30, ALTO * U + 4, 57, 22);
      for (let y = 1; y < ALTO; y += 2) for (let x = 1; x < ANCHO; x += 2) this.pilar(g, x * U, y * U); t.refresh(); }
    const P = this.textures.get('bz_pared').getSourceImage(); this.add.image(MUNDO.x + MUNDO.w / 2, MUNDO.y + MUNDO.h / 2, 'bz_pared').setScale(2600 / P.width).setTint(0x5a4656).setDepth(-1);
    this.add.image(MUNDO.x, MUNDO.y, k).setOrigin(0).setScale(1 / E).setDepth(0);
  }
  pilar(g, x, y) {
    g.fillStyle = '#00000050'; g.fillRect(x + 4, y + 10, U - 2, U - 6); const r = (a, b, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(a, b, w, h, 6); g.fill(); };
    r(x + 1, y - 12, U - 2, U + 11, '#1c1016'); r(x + 4, y + 34, U - 8, 27, '#5e4a5c'); r(x + 4, y - 9, U - 8, 46, '#94809a'); r(x + 9, y - 4, U - 18, 35, '#a895ac'); g.fillStyle = '#1c101680'; g.fillRect(x + 4, y + 47, U - 8, 2); g.fillRect(x + 24, y + 37, 2, 10); g.fillRect(x + 42, y + 49, 2, 11); g.fillStyle = '#ffffff30'; g.fillRect(x + 12, y - 2, 24, 3);
  }
  encuadra(ya) {
    const C = this.cameras.main, W = this.scale.width, H = this.scale.height, d = W / innerWidth, pie = W > H ? 0 : 0.27 * H, cab = (W > H ? innerHeight < 460 ? 34 : 54 : 96) * d, hh = H - cab - pie; let z = Math.min(W / MUNDO.w, hh / MUNDO.h); this.sigue = W < H && z < 0.62 * d; if (this.sigue) z = Math.min(hh / MUNDO.h, W / (U * 8.6)); // de pie, el laberinto entero saldría diminuto: la cámara va con tu cabro
    C.setZoom(z); this.cam.z = z; this.cy = MUNDO.y + MUNDO.h / 2 + (pie - cab) / 2 / z; C.centerOn(MUNDO.x + MUNDO.w / 2, this.cy); C.setBackgroundColor('#1c1016'); if (ya) this.cam.x = 0;
  }
  // ---------- Partida ----------
  llega(m) { this.ses.llega(m, this.pid); }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.05, ms / 1000); if (!S?.s || this.dead) return; this.now += dt; this.acc = Math.min(0.1, this.acc + dt * (S.prisa || 1));
    while (this.acc >= TIC) { this.acc -= TIC; if (this.ui.paused && this.net.local) continue; S.tic(input.active && !this.ui.paused ? (this.piloto ? this.piloto(S.s, this.pid) : readButtons()) : 0); }
    const s = S.s; this.tablero(s); this.fuego(s); this.gente(s, dt); this.malos(s, dt); this.barriles(s); this.premios(s); this.camara(s, dt); if ((this.hudT += dt) > 0.1) { this.hudT = 0; this.ui.manos.ver(); this.marca.pinta(s, this.room()?.members || []); }
  }
  camara(s, dt) {
    const C = this.cameras.main, t = this.tiembla = Math.max(0, this.tiembla - dt * 30), q = calma ? 0 : t, yo = this.v.get(this.pid); let x = MUNDO.x + MUNDO.w / 2;
    if (this.sigue && yo) { const m = this.scale.width / C.zoom / 2; x = Phaser.Math.Clamp(yo.x, MUNDO.x + m, MUNDO.x + MUNDO.w - m); this.cam.x = this.cam.x ? this.cam.x + (x - this.cam.x) * Math.min(1, dt * 7) : x; x = this.cam.x; } C.centerOn(x + az(-q, q), this.cy + az(-q, q));
  }
  tablero(s) {
    const k = s.g.join(''); if (k === this.clave) return; const A = this.clave; this.clave = k;
    for (let i = 0; i < s.g.length; i++) { const hay = s.g[i] === 2, im = this.cajas[i], x = i % ANCHO, y = Math.floor(i / ANCHO); if (hay && !im) { const vino = TINTE(x + 3, y * 2 + 1) > 0.5, o = this.cajas[i] = this.add.image(x * U + U / 2, y * U + U - 1, vino ? 'o_cosa_vino' : 'bz_caja').setOrigin(0.5, 1).setDepth(10 + y * U + U - 6); o.setScale((vino ? 64 : 60) / o.width, (vino ? 66 : 62) / o.height); if (!A || s.fase === 'intro') { o.y -= 300; o.setAlpha(0); this.tweens.add({ targets: o, y: y * U + U - 1, alpha: 1, duration: calma ? 1 : 380, delay: calma ? 0 : x * 26 + y * 20, ease: 'Bounce.out' }); } } else if (!hay && im) { im.destroy(); this.cajas[i] = null; } }
  }
  estalla(x, y, d, C = BIRRA, prof = 800) { 'tabc'.split('').forEach((c, i) => { if (C[i] === undefined) return; const e = this.add.sprite(x, y, `bz_expl_${c}`, 0).setTint(C[i]).setDepth(prof + i * 0.1).setScale(d / 256).setAngle(0); const o = { f: 0 }; this.tweens.add({ targets: o, f: 15, duration: 460, onUpdate: () => e.active && e.setFrame(Math.floor(o.f)), onComplete: () => e.destroy() }); }); }
  // El chorro: una cruz de cerveza con espuma. Lo que se pinta es justo lo que moja
  fuego(s) {
    const G = this.chorro.clear(), P = [[27, BIRRA[0]], [23, BIRRA[1]], [15, BIRRA[2]], [7, BIRRA[3]]], H = [[27, 0x3a0c14], [23, 0xd83a26], [13, 0xffa04a]];
    for (const m of [0, 1]) for (const [w, c] of m ? H : P) for (const q of s.fu) {
      if (!!q.m !== !!m) continue; const k = q.m ? Math.min(1, q.t / 9) : Math.min(1, (FUEGO - q.t + 3) / 5, q.t / 9), r = w * k, x = (q.c % ANCHO) * U + U / 2, y = Math.floor(q.c / ANCHO) * U + U / 2; G.fillStyle(c, 1);
      if (q.d < 0) G.fillCircle(x, y, r + 3 * k); else { const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][q.d], ond = Math.sin(this.now * 30 + q.c) * 2, l = q.fin ? 8 : U / 2 + 1; if (dx) G.fillRect(dx > 0 ? x - U / 2 - 1 : x - l, y - r + ond, U / 2 + 1 + l, r * 2); else G.fillRect(x - r + ond, dy > 0 ? y - U / 2 - 1 : y - l, r * 2, U / 2 + 1 + l); if (q.fin) G.fillCircle(x + dx * 6, y + dy * 6, r); }
    }
    for (const q of s.fu) { if (q.m) continue; const x = (q.c % ANCHO) * U + U / 2, y = Math.floor(q.c / ANCHO) * U + U / 2, a = this.now * 9 + q.c * 2.3; G.fillStyle(BIRRA[3], Math.min(1, q.t / 12)); for (let i = 0; i < 3; i++) G.fillCircle(x + Math.cos(a + i * 2.1) * 20, y + Math.sin(a * 1.3 + i * 2.1) * 20, 4 + i); }
    for (const e of s.en) if (e.e === 'avisa') { const on = Math.sin(e.t * 0.5) > -0.2; G.fillStyle(0xff3a20, on ? 0.5 : 0.25); const x = Math.floor(e.x / 1000), y = Math.floor(e.y / 1000); G.fillRect(x * U + 3, y * U + 3, U - 6, U - 6); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= 2; k++) { const a = x + dx * k, c = y + dy * k; if (a < 0 || c < 0 || a >= ANCHO || c >= ALTO || s.g[c * ANCHO + a]) break; G.fillRect(a * U + 3, c * U + 3, U - 6, U - 6); } }
  }
  sigueA(o, x, y, dt, k) { if (o.x === undefined || Math.hypot(x - o.x, y - o.y) > 110) { o.x = x; o.y = y; } else { const q = Math.min(1, dt * k); o.x += (x - o.x) * q; o.y += (y - o.y) * q; } }
  gente(s, dt) {
    const Z = this.somb.clear(), E = this.encima.clear(), M = this.room()?.members || []; for (const [k, v] of this.v) if (!s.a.some(f => f.pid === k)) { v.im.destroy(); v.tag.destroy(); v.esc.destroy(); this.v.delete(k); }
    for (const f of s.a) {
      let v = this.v.get(f.pid); const A = ANIM[f.c], yo = f.pid === this.pid, col = num(COLOR[f.c]); if (!this.textures.exists(`l_${f.c}_0`)) continue;
      if (!v) { const T = [...Array(A.hojas)].map((_, h) => this.textures.get(`l_${f.c}_${h}`)), q = T[0].source[0].width / A.w; for (const c in A.clips) A.clips[c].f.forEach((a, n) => T[a[8]].has(c + n) || T[a[8]].add(c + n, 0, a[0] * q, a[1] * q, a[2] * q, a[3] * q)); const m = M.find(u => u.pid === f.pid); v = { q, fa: 0, esc: this.add.image(0, 0, 'o_cosa_bocata').setVisible(false), im: this.add.image(0, 0, `l_${f.c}_0`), tag: this.add.text(0, 0, `${m && !m.bot && !yo ? m.name : yo ? 'TÚ' : CHARACTERS.find(c => c.id === f.c).name}`, { fontFamily: 'Anton', fontSize: 15, color: '#fff', stroke: '#1c1016', strokeThickness: 5, resolution: 3 }).setOrigin(0.5, 1) }; v.esc.setScale(26 / v.esc.width); this.v.set(f.pid, v); }
      const ax = v.x, ay = v.y; this.sigueA(v, X(f.x), X(f.y), dt, yo ? 32 : 18); const y = v.y + 22, paso = ax === undefined ? 0 : Math.hypot(v.x - ax, v.y - ay); v.mov = f.anda > 0 ? 6 : (v.mov || 0) - 1;
      let c = 'reposo', n = 0; const C = k => A.clips[k], tum = f.e === 'caido' || f.e === 'fuera';
      if (tum) { c = 'tirado'; n = 0; } else if (s.fase === 'gana' && (!s.vs || s.gan === f.pid) || s.fase === 'corte' && !s.vs) { c = 'baile'; n = Math.floor(this.now * 2.4 + f.i) % C(c).f.length; }
      else if (v.mov > 0) { c = 'anda'; v.fa += paso / 96; const P = C(c).ph, w = v.fa % 1; n = P ? Math.max(0, P.findLastIndex(u => u <= w)) : Math.floor(w * C(c).f.length); } else n = Math.floor(this.now / C(c).d * C(c).f.length + f.i) % C(c).f.length;
      const a = C(c).f[n], k = (f.e === 'fuera' ? 76 : 88) / A.alto / v.q; v.im.setTexture(`l_${f.c}_${a[8]}`, c + n).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(k * f.f, k).setPosition(v.x, y).setDepth(10 + y).setAlpha(f.e === 'fuera' ? Math.max(0, 1 - f.t / 50) : f.inv > 0 && f.e === 'pie' && Math.floor(this.now * 12) % 2 ? 0.45 : 1).setVisible(!(f.e === 'fuera' && f.t > 50));
      v.tag.setPosition(v.x, y - (tum ? 46 : 92)).setDepth(901).setVisible(v.im.visible && (yo ? s.fase === 'intro' || s.t < 240 : M.some(u => u.pid === f.pid && !u.bot))); if (!v.im.visible) { v.esc.setVisible(false); continue; }
      Z.fillStyle(0x120a10, 0.4).fillEllipse(v.x, y, 46, 15); if (!tum) { Z.fillStyle(col, yo ? 0.95 : 0.6).fillEllipse(v.x, y, 46, 15); }
      v.esc.setVisible(f.esc && !tum).setPosition(v.x + 24, y - 78 + Math.sin(this.now * 5) * 3).setDepth(899);
      if (f.e === 'caido') { const q = f.res / RESCATA, t = Math.max(0, 1 - f.t / CAIDO), cx = v.x, cy = y - 72; E.fillStyle(0x1c1016, 0.85).fillCircle(cx, cy, 19); E.lineStyle(6, q > 0 ? 0x6fe08a : 0xff6a4a, 1).beginPath().arc(cx, cy, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (q > 0 ? q : t)).strokePath(); E.fillStyle(0xffffff, 1).fillRect(cx - 2.5, cy - 8, 5, 16).fillRect(cx - 8, cy - 2.5, 16, 5); v.tag.setVisible(false); }
    }
  }
  malos(s, dt) {
    for (const [k, v] of this.m) if (!s.en.some(e => e.id === k)) { v.im.destroy(); this.m.delete(k); }
    for (const e of s.en) {
      let v = this.m.get(e.id); if (!v) this.m.set(e.id, v = { fa: e.id * 0.3, im: this.add.image(0, 0, 'bz_malos') }); const ax = v.x, ay = v.y; this.sigueA(v, X(e.x), X(e.y), dt, 18); if (ax !== undefined) v.fa += Math.hypot(v.x - ax, v.y - ay) / (VUELTA[e.k] * 1.7);
      const k = e.e === 'dano' ? `${e.k}_dano` : e.e === 'avisa' ? `${e.k}_avisa` : e.e === 'pega' ? `${e.k}_ataca` : `${e.k}_anda${1 + Math.floor((v.fa % 1) * 8)}`, a = CALLE[k], z = TALLA[e.k] / KP / this.qm, y = v.y + 22; v.im.setTexture('bz_malos', k).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(z * e.f, z).setPosition(v.x, y).setDepth(10 + y - 0.5).setAlpha(e.inv > 0 && Math.floor(this.now * 14) % 2 ? 0.5 : 1); // pintados mirando a la derecha
      this.somb.fillStyle(0x120a10, 0.42).fillEllipse(v.x, y, 50, 15); if (e.mx > 1) { const G = this.encima, w = 64, h = e.hp / e.mx; G.fillStyle(0x1c1016, 1).fillRoundedRect(v.x - w / 2 - 3, y - 134, w + 6, 13, 6); G.fillStyle(0xe2402b, 1).fillRoundedRect(v.x - w / 2, y - 131, Math.max(8, w * h), 7, 3); }
    }
  }
  barriles(s) {
    for (const [k, v] of this.b) if (!s.ba.some(b => b.id === k)) { v.destroy(); this.b.delete(k); }
    for (const b of s.ba) {
      let v = this.b.get(b.id); if (!v) { this.b.set(b.id, v = this.add.image(0, 0, 'o_cosa_barril').setOrigin(0.5, 0.94)); v.talla = 54 / v.width; if (b.c) { v.alto = 340; this.tweens.add({ targets: v, alto: 0, duration: 420, ease: 'Quad.in' }); } }
      const u = b.t / MECHA, r = 1 + Math.sin(this.now * (u < 0.35 ? 30 : 11)) * (u < 0.35 ? 0.1 : 0.045), x = X(b.x), y = X(b.y) + 26; if (b.d >= 0) v.setAngle(v.angle + (b.d === 1 || b.d === 3 ? -14 : 14)).setOrigin(0.5).setPosition(x, y - 26); else v.setAngle(0).setOrigin(0.5, 0.94).setPosition(x, y - (v.alto || 0)); v.setScale(v.talla * r, v.talla * (2 - r)).setDepth(10 + y - 4).setTint(u < 0.35 && Math.sin(this.now * 30) > 0 ? 0xff8a70 : 0xffffff); this.somb.fillStyle(0x120a10, 0.4).fillEllipse(x, y, 52, 15);
      if (b.d < 0) { const G = this.encima, px = x + 6, py = y - 54 - (v.alto || 0), q = 4 + Math.random() * 4; G.fillStyle(0xff8a1f, 1).fillCircle(px, py, q + 2); G.fillStyle(0xfff0a0, 1).fillCircle(px, py, q * 0.6); }
    }
  }
  premios(s) {
    const k = p => `${p.c}${p.k}`; for (const [q, v] of this.po) if (!s.po.some(p => k(p) === q)) { v.luz.destroy(); v.im.destroy(); this.po.delete(q); }
    for (const p of s.po) { const x = (p.c % ANCHO) * U + U / 2, y = Math.floor(p.c / ANCHO) * U + U / 2; let v = this.po.get(k(p)); if (!v) { const im = this.add.image(x, y, `o_${ICONO[p.k]}`).setDepth(10 + y); im.setScale(40 / Math.max(im.width, im.height)); this.po.set(k(p), v = { im, luz: this.add.image(x, y + 4, 'fx_luz').setDepth(1).setTint(0xffcd46).setScale(0.36).setBlendMode('ADD') }); } v.im.y = y - 4 + Math.sin(this.now * 4 + p.c) * 4; this.somb.fillStyle(0x120a10, 0.35).fillEllipse(x, y + 22, 28, 9); }
  }
  rotulo(x, y, t, c = '#ffe08a') { const o = this.add.text(x, y, t, { fontFamily: 'Anton', fontSize: 20, color: c, stroke: '#1c1016', strokeThickness: 6, resolution: 2 }).setOrigin(0.5).setDepth(950); o.x = Phaser.Math.Clamp(x, o.width / 2, ANCHO * U - o.width / 2); this.tweens.add({ targets: o, y: y - 34, alpha: { from: 1, to: 0 }, ease: 'Quad.in', duration: 1000, onComplete: () => o.destroy() }); }
  suceso(e) {
    if (!this.lista || this.dead) return; const cx = e.x * U + U / 2, cy = e.y * U + U / 2, px = X(e.x), py = X(e.y), yo = e.p === this.pid, s = this.ses.s;
    switch (e.t) {
      case 'ronda': this.ui.big(s.vs ? `RONDA ${e.k + 1}` : RONDAS[e.k].n.toUpperCase(), 1700); sfx('redoble', 1, 0.5); break;
      case 'ya': this.ui.big(s.vs ? '¡BARRILAZO!' : '¡A LIMPIAR!', 900); sfx('campana', 1, 0.6); break;
      case 'pone': sfx('barril', yo ? 1.15 : 1, yo ? 0.55 : 0.25); break;
      case 'rueda': sfx('arena-rodar', 1.2, 0.5); break;
      case 'boom': this.estalla(cx, cy, 130 + e.a * 8); this.tiembla = Math.min(9, this.tiembla + 4 + e.a * 0.5); sfx('boom', az(0.9, 1.15), 0.6); sfx('water', 1.3, 0.3); vibra(25, 0.4); break;
      case 'caja': this.estalla(cx, cy, 84, POLVO, 20 + cy); sfx('madera', az(0.9, 1.2), 0.35); break;
      case 'coge': if (yo) { this.rotulo(cx, cy - 60, DICE[e.k]); sfx('check', 1.1, 0.6); } else sfx('check', 1.3, 0.2); break;
      case 'roba': this.rotulo(cx, cy - 60, '¡SE LO LLEVA!', '#ff9a7a'); sfx('throw', 1.3, 0.4); break;
      case 'escudo': this.rotulo(px, py - 60, '¡DE LA QUE TE LIBRAS!', '#8fdcff'); sfx('parry', 1, 0.6); break;
      case 'cae': sfx('hurt', 1, 0.7); this.tiembla = 7; if (yo) vibra(90, 0.8); this.rotulo(px, py - 84, s.vs ? '¡FUERA!' : yo ? '¡TE HAN TUMBADO!' : '¡AYUDA!', '#ff9a7a'); break;
      case 'salva': sfx('ovacion', 1.1, 0.4); sfx('drink', 1, 0.6); this.rotulo(px, py - 84, '¡ARRIBA, COMPADRE!', '#8dff7a'); break;
      case 'vuelve': this.rotulo(px, py - 60, '¡OTRA RONDA!', '#8dff7a'); sfx('jump', 1, 0.5); break;
      case 'dano': sfx('hit', 0.9, 0.8); this.estalla(px, py - 20, 90); break;
      case 'muere': { const a = CALLE[`${e.m}_dano`], z = TALLA[e.m] / KP / this.qm, im = this.add.image(px, py + 22, 'bz_malos', `${e.m}_dano`).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(z * e.f, z).setDepth(880), d = px < ANCHO * U / 2 ? 1 : -1; this.tweens.add({ targets: im, y: py - 150, x: px + d * 90, angle: d * 220, alpha: { from: 1, to: 0 }, ease: 'Quad.out', duration: 720, onComplete: () => im.destroy() }); sfx('ko', 1.2, 0.5); break; }
      case 'avisa': sfx('block', 0.6, 0.6); break;
      case 'bombo': this.tiembla = 9; sfx('slam', 0.8, 0.9); break;
      case 'techo': if (s.t < LIMITE + 120) this.ui.big('¡LLUEVEN BARRILES!', 1100); break;
      case 'limpio': this.ui.big('¡LIMPIO!', 1200); sfx('win', 1, 0.6); break;
      case 'punto': { const m = this.room()?.members.find(q => q.pid === e.p); this.ui.big(m ? `RONDA PARA ${(m.bot || m.name === 'Cabro' ? CHARACTERS[m.ch].name : m.name).toUpperCase()}` : '¡TODOS AL SUELO!', 1700); sfx('ovacion', 1, 0.5); break; }
      case 'gana': this.ui.big(s.vs ? '¡BARRILAZO FINAL!' : '¡BODEGA LIMPIA!', 2000); sfx('ovacion', 1, 0.8); break;
      case 'pierde': this.ui.big('¡OS HAN ECHADO!', 2000); sfx('down', 1, 0.8); break;
    }
  }
}

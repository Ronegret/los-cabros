// Chapazo en pantalla: la mesa de aire vista desde arriba. Cada persona ve su portería abajo (a la izquierda si son dos y la pantalla es ancha). Las reglas están en shared/chapas.
import { CHARACTERS, BTN } from '../../../shared/config.js';
import { mesa, aLado, RM, RC, V0, VMAX, DESCANSO } from '../../../shared/chapas/motor.js';
import { assets } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { Marca } from './marca.js';

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, num = c => parseInt(c.slice(1), 16), az = (a, b) => a + Math.random() * (b - a), TINTA = '#1c1016', ALTURA = 82;
const mezcla = (c, d, k) => { const a = num(c), b = num(d), f = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };

export class ChapaScene extends Phaser.Scene {
  constructor() { super('chapas'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false }); }
  preload() {
    libera(this, 'chapas', this.levelId); if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), quien = this.room().members.map(m => CHARACTERS[m.ch].id);
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !quien.some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k);
    for (const id of quien) for (let h = 0; h < ANIM[id].hojas; h++) L(`l_${id}_${h}`, `lucha/${id}-${h}.webp`);
    L('cz_fondo', 'sala/noche.webp'); for (const c of 'tabc') if (!this.textures.exists(`cz_expl_${c}`)) this.load.spritesheet(`cz_expl_${c}`, assets.url(`poderes/fx/expl_${c}.webp`), { frameWidth: 256, frameHeight: 256 });
  }
  create() {
    Object.assign(this, { acc: 0, now: 0, v: new Map(), d: new Map(), clave: '', k: 0, tumbada: false, tiembla: 0, hudT: 1, mesa: null }); this.chapaTex();
    this.fondo = this.add.image(0, 0, 'cz_fondo').setTint(0x6a5a78).setDepth(-2); this.bajo = this.add.graphics().setDepth(2); this.brillo = this.add.graphics().setDepth(3);
    input.pelea = false; input.bronca = false; input.barril = true; input.solo = ['golpe']; input.yo = { hondo: 1, ki: 0, tn: 0, stun: 0 }; play(['fiesta', 'arena']); this.boton(true); this.marca = new Marca(this.ui, this.pid);
    const enc = () => { this.clave = ''; }; this.scale.on('resize', enc);
    this.events.once('shutdown', () => { this.scale.off('resize', enc); this.boton(false); this.marca.quita(); this.dead = true; this.lista = false; this.ses = null; input.solo = null; input.barril = false; this.v.clear(); this.d.clear(); }); window.__chapa = this; this.lista = true;
  }
  // En el móvil, el único botón es el empujón
  boton(on) { const b = document.querySelector('.tactil .b-golpe'); if (!b) return; if (on) { this.antes ??= b.innerHTML; b.innerHTML = '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M4 12h12M2 20h14M4 28h12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="20" r="10" fill="currentColor"/></svg><span>Empujón</span>'; } else if (this.antes) { b.innerHTML = this.antes; this.antes = null; } }
  // ---------- Dibujos: la chapa, los mazos y la mesa ----------
  chapaTex() {
    if (this.textures.exists('cz_chapa')) return; const t = this.textures.createCanvas('cz_chapa', 128, 128), g = t.context; g.translate(64, 64);
    const flor = (r, e, c) => { g.beginPath(); for (let i = 0; i <= 168; i++) { const a = i / 168 * Math.PI * 2, q = r + Math.cos(a * 21) * e; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); }, disco = (r, c) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); };
    flor(59, 4, TINTA); flor(53, 4, '#ffc53a'); disco(45, '#c97a10'); disco(42, '#ffe07a'); disco(36, '#d8321e'); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 27, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#fff6e2'; g.fill(); t.refresh();
  }
  mazo(c) { // un posavasos gordo del color del cabro
    const k = `cz_mazo_${c}`; if (this.textures.exists(k)) return k; const t = this.textures.createCanvas(k, 180, 196), g = t.context, C = COLOR[c], e = (y, r, f) => { g.beginPath(); g.arc(90, y, r, 0, 7); g.fillStyle = f; g.fill(); };
    e(104, 86, TINTA); e(90, 86, TINTA); e(102, 80, mezcla(C, '#000000', 0.45)); e(90, 80, C); e(90, 60, mezcla(C, '#000000', 0.22)); e(93, 57, mezcla(C, '#ffffff', 0.22)); t.refresh(); return k;
  }
  // De la mesa a la pantalla: mi portería, abajo o a la izquierda
  ve(x, y) { const [a, b] = aLado(this.M, this.k, x, y); return this.tumbada ? [-b, a] : [a, b]; }
  monta(s) {
    const n = s.l.length, yo = Math.max(0, s.l.indexOf(this.pid)), W = this.scale.width, H = this.scale.height, clave = `${s.l.join()}|${yo}|${W}x${H}`; if (n < 2 || clave === this.clave) return; const nueva = this.mesa && !this.clave.startsWith(`${s.l.join()}|`); this.clave = clave; const M = this.M = mesa(n); this.k = yo; this.tumbada = n === 2 && W > H;
    for (const v of this.v.values()) v.ya = false; this.d.forEach(v => { v.im.destroy(); }); this.d.clear();
    const V = M.V.map(p => this.ve(...p)), xs = V.map(p => p[0]), ys = V.map(p => p[1]), m = 46, B = { x: Math.min(...xs) - m, y: Math.min(...ys) - m - 22 }; B.w = Math.max(...xs) + m - B.x; B.h = Math.max(...ys) + m - B.y;
    const E = 1.5; this.mesa?.destroy(); if (this.textures.exists('cz_mesa')) this.textures.remove('cz_mesa'); const t = this.textures.createCanvas('cz_mesa', Math.ceil(B.w * E), Math.ceil(B.h * E)), g = t.context; g.scale(E, E); g.translate(-B.x, -B.y); g.lineJoin = 'round';
    const traza = (P, dy = 0) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y + dy)); g.closePath(); }, borde = (w, c, dy = 0) => { traza(V, dy); g.lineWidth = w; g.strokeStyle = c; g.stroke(); g.fillStyle = c; g.fill(); };
    borde(64, TINTA, 14); borde(56, '#5a2f1c', 11); borde(64, TINTA); borde(56, '#a05a2c'); borde(44, '#b86d38'); borde(12, TINTA);
    const col = k => COLOR[s.a.find(f => f.pid === s.l[k]).c];
    M.lados.forEach((_, k) => { const L = M.planos.find(p => p.k === k), q = (u, d) => this.ve(L.x * d - L.y * u, L.y * d + L.x * u); traza([q(-M.G, M.A - 4), q(M.G, M.A - 4), q(M.G, M.A + 25), q(-M.G, M.A + 25)]); g.fillStyle = mezcla(col(k), '#000000', 0.55); g.fill(); traza([q(-M.G, M.A - 4), q(M.G, M.A - 4), q(M.G, M.A + 9), q(-M.G, M.A + 9)]); g.fillStyle = col(k); g.fill(); }); // las porterías, del color de su cabro
    g.save(); traza(V); g.clip(); g.fillStyle = '#1b2440'; g.fillRect(B.x, B.y, B.w, B.h);
    const lejos = 1200, rayo = k => { const a = (k + 0.5) * 2 * Math.PI / n; return [-Math.sin(a) * lejos, Math.cos(a) * lejos]; }; M.lados.forEach((_, k) => { const a = k * 2 * Math.PI / n, P = [[0, 0], rayo(k - 1), [-Math.sin(a) * lejos * 2, Math.cos(a) * lejos * 2], rayo(k)].map(p => this.ve(...p)); traza(P); g.fillStyle = mezcla(col(k), '#1b2440', 0.56); g.fill(); });
    g.fillStyle = '#ffffff1c'; for (let y = Math.ceil(B.y / 34) * 34; y < B.y + B.h; y += 34) for (let x = Math.ceil(B.x / 34) * 34; x < B.x + B.w; x += 34) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } // los agujeros del aire
    g.strokeStyle = '#fff6e2a0'; g.lineWidth = 5; for (let k = 0; k < n; k++) { const [x, y] = this.ve(...rayo(k)), h = Math.hypot(x, y); g.beginPath(); g.moveTo(x / h * 70, y / h * 70); g.lineTo(x, y); g.stroke(); } g.beginPath(); g.arc(0, 0, 70, 0, 7); g.stroke(); M.lados.forEach((_, k) => { const p = M.planos.find(q => q.k === k), [x, y] = this.ve(p.x * M.A, p.y * M.A); g.beginPath(); g.arc(x, y, M.G, 0, 7); g.stroke(); }); g.restore(); t.refresh();
    this.mesa = this.add.image(B.x, B.y, 'cz_mesa').setOrigin(0).setScale(1 / E).setDepth(0); if (nueva && !calma) this.cameras.main.flash(260, 255, 246, 226);
    const C = this.cameras.main, d = W / innerWidth, ancha = W > H, pie = ancha ? 0 : 0.27 * H, cab = (ancha ? innerHeight < 460 ? 34 : 54 : 96) * d, z = Math.min(W / B.w, (H - cab - pie) / B.h); C.setZoom(z); this.cx = B.x + B.w / 2; this.cy = B.y + B.h / 2 + (pie - cab) / 2 / z; C.centerOn(this.cx, this.cy); C.setBackgroundColor(TINTA);
    this.marca.el.classList.toggle('pico', n > 2); this.fondo.setPosition(this.cx, this.cy).setScale(Math.max(W / z / this.fondo.width, H / z / this.fondo.height) * 1.05);
  }
  // ---------- Partida ----------
  llega(m) { this.corrige = true; this.ses.llega(m, this.pid); }
  botones() { const b = readButtons(); if (!this.tumbada) return b; return b & ~15 | (b & BTN.R ? BTN.U : 0) | (b & BTN.L ? BTN.D : 0) | (b & BTN.U ? BTN.L : 0) | (b & BTN.D ? BTN.R : 0); }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.05, ms / 1000); if (!S?.s || this.dead) return; this.now += dt; this.monta(S.s); if (!this.M) return; this.acc = Math.min(0.1, this.acc + dt * (S.prisa || 1));
    while (this.acc >= TIC) { this.acc -= TIC; if (this.ui.paused && this.net.local) continue; S.tic(input.active && !this.ui.paused ? (this.piloto ? this.piloto(S.s, this.pid) : this.botones()) : 0); }
    const s = S.s; this.monta(s); this.bajo.clear(); this.brillo.clear(); this.chapas(s, dt); this.gente(s, dt); this.corrige = false;
    const t = this.tiembla = Math.max(0, this.tiembla - dt * 30), q = calma ? 0 : t; this.cameras.main.centerOn(this.cx + az(-q, q), this.cy + az(-q, q)); if ((this.hudT += dt) > 0.1) { this.hudT = 0; this.ui.manos.ver(); this.marca.pinta(s, this.room()?.members || []); }
  }
  // Lo pintado sigue al motor tic a tic. Si llega una corrección del servidor, el salto se reparte en unas décimas
  pos(v, o, dt) {
    const k = this.acc / TIC, [x, y] = this.ve(o.x + o.vx * k, o.y + o.vy * k); if (!v.ya) { v.ya = true; v.ex = v.ey = 0; } else { if (this.corrige) { const a = v.x + (v.mx || 0) - x, b = v.y + (v.my || 0) - y, h = Math.hypot(a, b); if (h > 3 && h < 170) { v.ex = a; v.ey = b; } else if (h >= 170) v.ex = v.ey = 0; } const q = Math.exp(-dt * 14); v.ex *= q; v.ey *= q; }
    const ax = v.x, ay = v.y; v.x = x + v.ex; v.y = y + v.ey; if (ax !== undefined) { v.mx = v.x - ax; v.my = v.y - ay; } return v;
  }
  chapas(s, dt) {
    for (const [k, v] of this.d) if (!s.d.some(d => d.id === k)) { v.im.destroy(); this.d.delete(k); }
    for (const d of s.d) {
      let v = this.d.get(d.id); if (!v) this.d.set(d.id, v = { im: this.add.image(0, 0, 'cz_chapa').setScale(RC * 2 / 116), cola: [], g: 0 }); this.pos(v, d, dt); const u = (d.v - V0) / (VMAX - V0), G = this.brillo;
      v.cola.unshift([v.x, v.y]); v.cola.length = Math.min(v.cola.length, 5 + Math.round(u * 9)); const C = u > 0.7 ? 0xff5a2a : u > 0.35 ? 0xffb02e : 0xfff6e2; for (let i = v.cola.length - 1; i > 0; i--) G.fillStyle(C, 0.34 * (1 - i / v.cola.length)).fillCircle(v.cola[i][0], v.cola[i][1], RC * (1 - i / v.cola.length * 0.7));
      this.bajo.fillStyle(0x08202a, 0.45).fillCircle(v.x + 2, v.y + 6, RC); v.g += dt * (2 + d.v * 0.9); v.im.setPosition(v.x, v.y).setRotation(v.g).setDepth(10 + v.y + 600);
    }
  }
  gente(s, dt) {
    const M = this.room()?.members || []; for (const [k, v] of this.v) if (!s.l.includes(k)) { for (const o of [v.im, v.tag, v.mz]) o.destroy(); this.v.delete(k); }
    for (const pid of s.l) {
      const f = s.a.find(q => q.pid === pid), A = ANIM[f.c], yo = pid === this.pid; let v = this.v.get(pid); if (!this.textures.exists(`l_${f.c}_0`)) continue;
      if (!v) { const T = [...Array(A.hojas)].map((_, h) => this.textures.get(`l_${f.c}_${h}`)), q = T[0].source[0].width / A.w; for (const c in A.clips) A.clips[c].f.forEach((a, n) => T[a[8]].has(c + n) || T[a[8]].add(c + n, 0, a[0] * q, a[1] * q, a[2] * q, a[3] * q)); const m = M.find(u => u.pid === pid); v = { q, fa: 0, lado: 1, mz: this.add.image(0, 0, this.mazo(f.c)).setOrigin(0.5, 90 / 196).setScale(RM / 86), im: this.add.image(0, 0, `l_${f.c}_0`), tag: this.add.text(0, 0, m && !m.bot && !yo ? m.name : yo ? 'TÚ' : CHARACTERS.find(c => c.id === f.c).name, { fontFamily: 'Anton', fontSize: 17, color: '#fff', stroke: TINTA, strokeThickness: 5, resolution: 3 }).setOrigin(0.5, 1) }; this.v.set(pid, v); }
      this.pos(v, f, dt); const vel = Math.hypot(f.vx, f.vy), [hx] = this.ve(f.vx, f.vy); if (Math.abs(hx) > 1.2) v.lado = Math.sign(hx); else if (vel < 0.5 && Math.abs(v.x) > 60) v.lado = v.x > 0 ? -1 : 1;
      const C = k => A.clips[k]; let c = 'reposo', n; if (s.fase === 'gana' || s.fase === 'fin') { c = 'baile'; n = Math.floor(this.now * 2.4) % C(c).f.length; } else if (vel > 1) { c = 'anda'; v.fa += vel * dt * 60 / 130; const P = C(c).ph, w = v.fa % 1; n = P ? Math.max(0, P.findLastIndex(u => u <= w)) : Math.floor(w * C(c).f.length); } else n = Math.floor(this.now / C(c).d * C(c).f.length + f.i) % C(c).f.length;
      const a = C(c).f[n], k = ALTURA / A.alto / v.q, y = v.y + 8, tapa = s.d.some(d => { const q = this.d.get(d.id); return q && Math.abs(q.x - v.x) < 40 && q.y < v.y - 14 && q.y > v.y - ALTURA - 14; });
      this.bajo.fillStyle(0x08202a, 0.4).fillCircle(v.x + 3, v.y + 12, RM + 1); v.mz.setPosition(v.x, v.y).setDepth(5).setAlpha(1); if (f.cd && yo) this.brillo.fillStyle(0xfff6e2, 0.5).slice(v.x, v.y, RM + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f.cd / DESCANSO)).fillPath();
      v.im.setTexture(`l_${f.c}_${a[8]}`, c + n).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(k * v.lado, k).setPosition(v.x, y).setDepth(10 + y + 600).setAlpha(tapa ? 0.45 : 1); // si la chapa pasa por detrás, se transparenta
      v.tag.setPosition(v.x, y - ALTURA - 2).setDepth(2000).setVisible(['intro', 'cambia'].includes(s.fase) || s.fase === 'saca' && yo);
    }
  }
  estalla(x, y, d, C = [0x5a2408, 0xe88c14, 0xffcd46, 0xfffaeb]) { 'tabc'.split('').forEach((c, i) => { const e = this.add.sprite(x, y, `cz_expl_${c}`, 0).setTint(C[i]).setDepth(1800 + i * 0.1).setScale(d / 256), o = { f: 0 }; this.tweens.add({ targets: o, f: 15, duration: 420, onUpdate: () => e.active && e.setFrame(Math.floor(o.f)), onComplete: () => e.destroy() }); }); }
  nombre(pid) { const m = this.room()?.members.find(q => q.pid === pid), f = this.ses.s.a.find(q => q.pid === pid); return (m && !m.bot && m.name !== 'Cabro' ? m.name : f ? CHARACTERS.find(c => c.id === f.c).name : '').toUpperCase(); }
  suceso(e) {
    if (!this.lista || this.dead || !this.M) return; const yo = e.p === this.pid, [x, y] = e.x === undefined ? [0, 0] : this.ve(e.x, e.y), u = e.v ? (e.v - V0) / (VMAX - V0) : 0;
    switch (e.t) {
      case 'ya': this.ui.big('¡CHAPAZO!', 900); sfx('campana', 1, 0.6); break;
      case 'saca': sfx('throw', 1.2, 0.4); break;
      case 'golpe': sfx('lata', 0.9 + u * 0.7, 0.45 + u * 0.3); if (e.e || u > 0.5) this.estalla(x, y, 60 + u * 60); if (u > 0.5) this.tiembla = Math.max(this.tiembla, u * 4); if (yo) vibra(18, 0.3 + u * 0.4); break;
      case 'pared': sfx('madera', 1.5, 0.12 + u * 0.15); break;
      case 'empuja': sfx('dash', 1.1, yo ? 0.4 : 0.15); break;
      case 'otra': this.ui.big('¡OTRA CHAPA!', 1000); sfx('redoble', 1, 0.5); break;
      case 'gol': this.estalla(x, y, 230); this.tiembla = 10; sfx('boom', 1.1, 0.5); sfx('ovacion', 1.1, 0.4); if (yo) vibra(110, 0.8); this.ui.big(yo ? '¡TE LA HAN COLADO!' : e.q === this.pid ? '¡GOLAZO!' : `GOL A ${this.nombre(e.p)}`, 1100); break;
      case 'fuera': sfx('ko', 1, 0.6); this.ui.big(yo ? '¡ESTÁS FUERA!' : `¡${this.nombre(e.p)}, FUERA!`, 1500); break;
      case 'gana': sfx('ovacion', 1, 0.8); this.ui.big(yo ? '¡GANAS TÚ!' : `GANA ${this.nombre(e.p)}`, 2200); break;
    }
  }
}

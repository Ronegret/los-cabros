// Chapazo en pantalla: la mesa de aire vista desde arriba. Cada persona ve su portería abajo (a la izquierda si son dos y la pantalla es ancha). Las reglas están en shared/chapas.
import { CHARACTERS, BTN } from '../../../shared/config.js';
import { mesaDe, ladoDe, barriles, corre, aLado, RM, RC, RB, V0, VMAX, DESCANSO, alSitio, enZona } from '../../../shared/chapas/motor.js';
import { assets } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { Marca } from './marca.js';
import { puede, trae, falla } from '../tres/vista.js';
import { Mesa3D } from './mesa3d.js';

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, num = c => parseInt(c.slice(1), 16), az = (a, b) => a + Math.random() * (b - a), TINTA = '#1c1016', ALTURA = 82, E = 1.5, GANA = 1.35, EQUIPO = ['#ff7a1a', '#2f8cff'];
const mezcla = (c, d, k) => { const a = num(c), b = num(d), f = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; };

// Cada cancha: fondo, marco [claro, medio, canto], tablero y cuánto tiñe cada zona (dos cifras de opacidad: en el centro y junto a la portería)
const tablas = (a, b, junta) => (g, B, az) => { const h = 46; for (let y = B.y, f = 0; y < B.y + B.h; y += h, f++) for (let x = B.x - az(0, 200); x < B.x + B.w;) { const w = az(190, 330); g.fillStyle = az(0, 1) > 0.5 ? a : b; g.fillRect(x, y, w, h); g.strokeStyle = junta; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { const v = y + az(5, h - 5), u = x + az(4, w * 0.5); g.beginPath(); g.moveTo(u, v); g.quadraticCurveTo(u + w * 0.2, v + az(-4, 4), u + w * az(0.25, 0.45), v); g.stroke(); } g.fillStyle = '#00000060'; g.fillRect(x, y, 2, h); x += w; g.fillRect(B.x, y + h - 2, B.w, 2); g.fillStyle = '#ffffff12'; g.fillRect(B.x, y, B.w, 1.5); } };
export const TEMA = {
  mesa: { fondo: 'sala/noche.webp', tinte: 0x8a7a98, marco: ['#d68a4a', '#9a5428', '#54290f'], veta: '#5a2a1066', base: '#16203c', raya: '#fff6e2', zona: ['55', 'b0'], sello: 0.2, pinta() {} },
  bar: { fondo: 'lucha/bar/fondo.webp', tinte: 0x9a8a8a, marco: ['#3f7a5c', '#1d4a38', '#0e2a20'], veta: '#0a201888', base: '#8a552c', raya: '#ffe9b8', zona: ['14', '78'], sello: 0.2, pinta: tablas('#9a6234', '#84502a', '#4a260f70') },
  glaciar: { fondo: 'lucha/glaciar/pintado.webp', tinte: 0xa8b4c8, marco: ['#e8f8ff', '#8cc8e8', '#3c7aa8'], veta: '#ffffff90', base: '#a9dcf0', raya: '#ffffff', zona: ['28', '9a'], sello: 0.22, pinta(g, B, az) { const q = g.createRadialGradient(0, 0, 40, 0, 0, 560); q.addColorStop(0, '#e4f8ff'); q.addColorStop(1, '#78bcdc'); g.fillStyle = q; g.fillRect(B.x, B.y, B.w, B.h); g.lineWidth = 1.6; for (let i = 0; i < 70; i++) { const x = az(B.x, B.x + B.w), y = az(B.y, B.y + B.h), r = az(30, 130), a = az(0, 6); g.strokeStyle = i % 3 ? '#ffffffa0' : '#4a94bc70'; g.beginPath(); g.arc(x, y, r, a, a + az(0.3, 1)); g.stroke(); } } },
  neones: { fondo: 'sala/lugar-neones.webp', tinte: 0x8878a0, marco: ['#6a3cc0', '#341a70', '#180a3a'], veta: '#ff5ad080', base: '#0e0a24', raya: '#7af4ff', brilla: true, zona: ['18', '90'], sello: 0.16, pinta(g, B) { g.strokeStyle = '#a04aff48'; g.lineWidth = 1.5; for (let x = Math.ceil(B.x / 60) * 60; x < B.x + B.w; x += 60) { g.beginPath(); g.moveTo(x, B.y); g.lineTo(x, B.y + B.h); g.stroke(); } for (let y = Math.ceil(B.y / 60) * 60; y < B.y + B.h; y += 60) { g.beginPath(); g.moveTo(B.x, y); g.lineTo(B.x + B.w, y); g.stroke(); } } },
  isla: { fondo: 'lucha/isla/pintado.webp', tinte: 0xb0a8a0, marco: ['#e8c060', '#a8782c', '#5c3c12'], veta: '#5c3c1270', base: '#e2bd78', raya: '#fffbe8', zona: ['38', 'a8'], sello: 0, pinta(g, B, az) { for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? '#b8884866' : '#fff0c066'; g.fillRect(az(B.x, B.x + B.w), az(B.y, B.y + B.h), 3, 2); } g.strokeStyle = '#a8743850'; g.lineWidth = 3; for (let y = B.y + 20; y < B.y + B.h; y += 44) { g.beginPath(); for (let x = B.x; x < B.x + B.w; x += 20) g.lineTo(x, y + Math.sin(x * 0.02 + y) * 7); g.stroke(); } g.strokeStyle = '#e2501c90'; g.lineWidth = 4; for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; g.beginPath(); g.moveTo(Math.cos(a) * 50, Math.sin(a) * 50); for (let r = 70; r < 150; r += 22) g.lineTo(Math.cos(a + az(-0.14, 0.14)) * r, Math.sin(a + az(-0.14, 0.14)) * r); g.stroke(); } } },
};

export class ChapaScene extends Phaser.Scene {
  constructor() { super('chapas'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false, d3: puede() }); } // d3: la mesa en tres dimensiones (mesa3d.js); si el aparato no puede, la plana de aquí
  preload() {
    libera(this, 'chapas', this.levelId); if (this.d3) { for (const k of this.textures.getTextureKeys()) if (/^(l_|cz_)/.test(k)) this.textures.remove(k); return; } if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), quien = this.room().members.map(m => CHARACTERS[m.ch].id);
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !quien.some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k);
    for (const id of quien) for (let h = 0; h < ANIM[id].hojas; h++) L(`l_${id}_${h}`, `lucha/${id}-${h}.webp`);
    if (this.textures.exists('cz_fondo')) this.textures.remove('cz_fondo'); L('cz_fondo', (TEMA[this.levelId] || TEMA.mesa).fondo); L('o_cosa_barril', 'poderes/obj/cosa_barril.webp'); for (const c of 'tabc') if (!this.textures.exists(`cz_expl_${c}`)) this.load.spritesheet(`cz_expl_${c}`, assets.url(`poderes/fx/expl_${c}.webp`), { frameWidth: 256, frameHeight: 256 });
  }
  create() {
    Object.assign(this, { acc: 0, now: 0, v: new Map(), d: new Map(), clave: '', k: 0, tumbada: false, tiembla: 0, hudT: 1, mesa: null, m3: null }); this.chapaTex();
    if (!this.d3) { this.fondo = this.add.image(0, 0, 'cz_fondo').setTint((TEMA[this.levelId] || TEMA.mesa).tinte).setDepth(-2); this.metas = this.add.graphics().setDepth(1); this.cosas = []; this.bajo = this.add.graphics().setDepth(2); this.brillo = this.add.graphics().setDepth(3); }
    input.pelea = false; input.bronca = false; input.barril = true; input.solo = ['golpe']; this.dedo = null; input.arrastre = { baja: (x, y) => this.agarra(x, y), mueve: (x, y) => this.arrastra(x, y), sube: () => { this.dedo = null; } }; input.yo = { hondo: 1, ki: 0, tn: 0, stun: 0 }; play(['fiesta', 'arena']); this.boton(true); this.marca = new Marca(this.ui, this.pid);
    const enc = () => { this.clave = ''; }; this.scale.on('resize', enc);
    this.events.once('shutdown', () => { this.scale.off('resize', enc); this.boton(false); this.marca.quita(); this.m3?.quita(); this.m3 = null; this.dead = true; this.lista = false; this.ses = null; input.solo = input.arrastre = this.dedo = null; input.barril = false; this.v.clear(); this.d.clear(); }); window.__chapa = this; if (this.d3) this.abre3d(); else this.lista = true;
  }
  async abre3d() { // baja three.js y monta la sala; si algo falla, se empieza otra vez con la mesa plana
    const S = this.ses, plana = () => { if (this.dead || this.ses !== S) return; falla(); this.scene.restart({ net: this.net, pid: this.pid, level: this.levelId, ui: this.ui, room: this.room, ses: S }); };
    try { await trae(); if (this.dead || this.ses !== S) return; const m = new Mesa3D(this); this.m3 = m; m.alFallar = plana; await m.prepara(this.room().members.map(q => CHARACTERS[q.ch].id)); if (this.m3 === m) this.lista = true; } catch (e) { console.warn('Chapazo en 3D', e); plana(); }
  }
  // En el móvil, el único botón es el empujón
  boton(on) { const b = document.querySelector('.tactil .b-golpe'); if (!b) return; if (on) { this.antes ??= b.innerHTML; b.innerHTML = '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><path d="M4 12h12M2 20h14M4 28h12" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><circle cx="28" cy="20" r="10" fill="currentColor"/></svg><span>Empujón</span>'; } else if (this.antes) { b.innerHTML = this.antes; this.antes = null; } }
  // ---------- Dibujos: la chapa, los mazos y la mesa ----------
  chapaTex() {
    if (this.textures.exists('cz_chapa')) return; const t = this.textures.createCanvas('cz_chapa', 128, 128), g = t.context; g.translate(64, 64);
    const flor = (r, e, c) => { g.beginPath(); for (let i = 0; i <= 168; i++) { const a = i / 168 * Math.PI * 2, q = r + Math.cos(a * 21) * e; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); }, disco = (r, c) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); };
    flor(59, 4, TINTA); flor(53, 4, '#ffc53a'); disco(45, '#c97a10'); disco(42, '#ffe07a'); disco(36, '#d8321e'); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 27, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fillStyle = '#fff6e2'; g.fill(); const q = g.createLinearGradient(-40, -44, 30, 40); q.addColorStop(0, '#ffffffb0'); q.addColorStop(0.42, '#ffffff10'); q.addColorStop(1, '#00000048'); disco(45, q); t.refresh();
  }
  mazo(C) { // un mazo torneado del color del cabro (o del equipo)
    const k = `cz_mazo_${C}`; if (this.textures.exists(k)) return k; const t = this.textures.createCanvas(k, 180, 200), g = t.context, e = (y, r, f) => { g.beginPath(); g.arc(90, y, r, 0, 7); g.fillStyle = f; g.fill(); }, sube = (y, r, a, b) => { const q = g.createLinearGradient(90 - r * 0.7, y - r, 90 + r * 0.7, y + r); q.addColorStop(0, a); q.addColorStop(1, b); e(y, r, q); }, luz = v => mezcla(C, '#ffffff', v), osc = v => mezcla(C, '#000000', v);
    e(108, 86, TINTA); e(90, 86, TINTA); sube(106, 80, osc(0.3), osc(0.65)); sube(90, 80, luz(0.55), osc(0.3)); sube(90, 73, luz(0.12), osc(0.12)); sube(90, 58, osc(0.45), osc(0.1)); sube(92, 53, osc(0.05), luz(0.3)); g.strokeStyle = '#ffffff90'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(90, 90, 67, Math.PI * 1.08, Math.PI * 1.42); g.stroke(); t.refresh(); return k;
  }
  // De la mesa a la pantalla: mi portería, abajo o a la izquierda
  ve(x, y) { const [a, b] = aLado(this.M, this.k, x, y); return this.tumbada ? [-b, a] : [a, b]; }
  color(f) { return this.ses.s.eq ? EQUIPO[f.q] : COLOR[f.c]; }
  lado(s, k) { return s.eq ? EQUIPO[k] : COLOR[s.a.find(f => f.pid === s.l[k]).c]; }
  monta(s) {
    const M = mesaDe(s); if (!M) return; const n = M.n, yo = Math.max(0, ladoDe(s, this.pid)), W = this.scale.width, H = this.scale.height, gente = s.eq ? 'eq' : s.l.join(), clave = `${gente}|${yo}|${W}x${H}`; if (clave === this.clave) return; const nueva = (this.mesa || this.m3) && !this.clave.startsWith(`${gente}|`) && this.clave; this.clave = clave; this.M = M; this.k = yo; this.tumbada = n === 2 && W > H; if (this.m3) { for (const v of this.v.values()) v.ya = false; this.marca.el.classList.toggle('pico', n > 2); this.m3.monta(s, M, nueva); return; }
    for (const v of this.v.values()) v.ya = false; this.d.forEach(v => { v.im.destroy(); }); this.d.clear();
    const V = M.V.map(p => this.ve(...p)), xs = V.map(p => p[0]), ys = V.map(p => p[1]), m = 50, B = { x: Math.min(...xs) - m, y: Math.min(...ys) - m - 20 }; B.w = Math.max(...xs) + m - B.x; B.h = Math.max(...ys) + m + 8 - B.y;
    this.mesa?.destroy(); if (this.textures.exists('cz_mesa')) this.textures.remove('cz_mesa'); this.pintaMesa(s, M, V, B);
    this.mesa = this.add.image(B.x, B.y, 'cz_mesa').setOrigin(0).setScale(1 / E).setDepth(0); if (nueva && !calma) this.cameras.main.flash(260, 255, 246, 226);
    for (const o of this.cosas || []) o.destroy(); this.cosas = barriles(s).map(p => { const [x, y] = this.ve(...p), o = this.add.image(x, y + RB * 0.75, 'o_cosa_barril').setOrigin(0.5, 0.93).setDepth(610 + y + RB * 0.75); o.setScale(RB * 2.25 / (o.width * 0.84)); o.talla = o.scale; o.px = p; return o; });
    const C = this.cameras.main, d = W / innerWidth, ancha = W > H, pie = ancha ? 0 : 0.19 * H, cab = (ancha ? innerHeight < 460 ? 34 : 54 : 96) * d, z = Math.min(W / B.w, (H - cab - pie) / B.h); C.setZoom(z); this.cx = B.x + B.w / 2; this.cy = B.y + B.h / 2 + (pie - cab) / 2 / z; C.centerOn(this.cx, this.cy); C.setBackgroundColor(TINTA);
    this.marca.el.classList.toggle('pico', n > 2); this.fondo.setPosition(this.cx, this.cy).setScale(Math.max(W / z / this.fondo.width, H / z / this.fondo.height) * 1.05);
  }
  // La mesa entera en una sola imagen: marco con volumen, tablero de cada cancha, zonas y rayas. Las porterías van aparte porque pueden moverse
  pintaMesa(s, M, V, B) {
    const T = TEMA[s.e] || TEMA.mesa, n = M.n, t = this.textures.createCanvas('cz_mesa', Math.ceil(B.w * E), Math.ceil(B.h * E)), g = t.context; g.scale(E, E); g.translate(-B.x, -B.y); g.lineJoin = 'round'; g.lineCap = 'round';
    let sem = 7; const az = (a, b) => { sem = (sem * 16807) % 2147483647; return a + sem / 2147483647 * (b - a); }; // mismo dibujo en todas las pantallas
    const traza = (P, dy = 0) => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y + dy)); g.closePath(); }, borde = (w, c, dy = 0) => { traza(V, dy); g.lineWidth = w; g.strokeStyle = c; g.stroke(); g.fillStyle = c; g.fill(); }, baja = (a, b, x = 0) => { const q = g.createLinearGradient(x ? B.x : 0, B.y, x ? B.x + B.w : 0, B.y + B.h); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    g.save(); g.shadowColor = '#000000b0'; g.shadowBlur = 30 * E; g.shadowOffsetY = 16 * E; borde(66, TINTA, 15); g.restore(); borde(57, T.marco[2], 13); borde(66, TINTA); borde(58, baja(T.marco[0], T.marco[1])); borde(46, baja(T.marco[1], T.marco[0])); borde(40, baja(T.marco[0], T.marco[1], 1));
    g.save(); traza(V); g.lineWidth = 52; g.stroke(); g.restore(); // veta o brillo del marco
    V.forEach((p, i) => { const q = V[(i + 1) % V.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, r = Math.sign(ux * -p[1] - uy * -p[0]) || 1, nx = uy * r, ny = -ux * r, O = (d, h) => [p[0] + ux * d + nx * h, p[1] + uy * d + ny * h]; g.lineWidth = 1.6; g.strokeStyle = T.veta; for (const h of [11, 15, 19]) for (let d = az(0, 30); d < L;) { const k = az(20, 90); g.beginPath(); g.moveTo(...O(d, h)); g.lineTo(...O(Math.min(L, d + k), h)); g.stroke(); d += k + az(10, 50); } g.lineWidth = 2.4; g.strokeStyle = '#ffffff50'; g.beginPath(); g.moveTo(...O(0, 25)); g.lineTo(...O(L, 25)); g.stroke(); });
    V.forEach(([x, y]) => { const h = Math.hypot(x, y), a = x * (1 + 16 / h), b = y * (1 + 16 / h), q = g.createRadialGradient(a - 3, b - 3, 1, a, b, 8); q.addColorStop(0, '#fff8dc'); q.addColorStop(0.5, '#d8a840'); q.addColorStop(1, '#6a4210'); g.fillStyle = TINTA; g.beginPath(); g.arc(a, b, 9.5, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(a, b, 7.5, 0, 7); g.fill(); });
    borde(12, TINTA); g.save(); traza(V); g.clip(); this.pintaDentro(s, M, B, g, az);
    g.shadowColor = '#000000c0'; g.shadowBlur = 20 * E; g.shadowOffsetY = 9 * E; traza(V); g.lineWidth = 12; g.strokeStyle = TINTA; g.stroke(); g.restore(); t.refresh(); // sombra del marco sobre el tablero
  }
  // El tablero sin marco: color de cada zona, agujeros del aire, rayas y sello
  pintaDentro(s, M, B, g, az) {
    const T = TEMA[s.e] || TEMA.mesa, n = M.n, traza = P => { g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); }; g.fillStyle = T.base; g.fillRect(B.x, B.y, B.w, B.h); T.pinta(g, B, az);
    const lejos = 1200, rayo = k => { const a = (k + 0.5) * 2 * Math.PI / n; return [-Math.sin(a) * lejos, Math.cos(a) * lejos]; }; M.lados.forEach((_, k) => { const a = k * 2 * Math.PI / n, fx = -Math.sin(a), fy = Math.cos(a), P = [[0, 0], rayo(k - 1), [fx * lejos * 2, fy * lejos * 2], rayo(k)].map(p => this.ve(...p)), [ax, ay] = this.ve(fx * M.A, fy * M.A), q = g.createLinearGradient(0, 0, ax, ay), c = this.lado(s, k); traza(P); q.addColorStop(0, `${c}${T.zona[0]}`); q.addColorStop(1, `${c}${T.zona[1]}`); g.fillStyle = q; g.fill(); });
    for (let y = Math.ceil(B.y / 30) * 30; y < B.y + B.h; y += 30) for (let x = Math.ceil(B.x / 30) * 30; x < B.x + B.w; x += 30) { g.fillStyle = '#00000048'; g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); g.fillStyle = '#ffffff2c'; g.beginPath(); g.arc(x, y + 1.6, 1.7, 0, 7); g.fill(); } // los agujeros del aire
    const rayas = (w, c, br) => { g.save(); if (br) { g.shadowColor = T.raya; g.shadowBlur = 14 * E; } g.strokeStyle = c; g.lineWidth = w; for (let k = 0; k < n; k++) { const [x, y] = this.ve(...rayo(k)), h = Math.hypot(x, y); g.beginPath(); g.moveTo(x / h * 72, y / h * 72); g.lineTo(x, y); g.stroke(); } g.beginPath(); g.arc(0, 0, 72, 0, 7); g.stroke(); if (s.e !== 'neones') for (const p of M.planos) { if (p.k === undefined) continue; const [x, y] = this.ve(p.x * M.A, p.y * M.A); g.beginPath(); g.arc(x, y, M.G, 0, 7); g.stroke(); } g.restore(); }; rayas(8, '#00000038'); rayas(5, T.raya, T.brilla);
    if (s.e === 'isla') { if (!this.m3) this.volcan(g); } else { const c = this.textures.get('cz_chapa').getSourceImage(); g.globalAlpha = T.sello; g.drawImage(c, -52, -52, 104, 104); g.globalAlpha = 1; }
    if (this.m3) return; const q = g.createLinearGradient(B.x, B.y, B.x + B.w * 0.8, B.y + B.h); for (const [p, c] of [[0, '#ffffff00'], [0.28, '#ffffff00'], [0.281, '#ffffff16'], [0.4, '#ffffff16'], [0.401, '#ffffff00'], [0.44, '#ffffff00'], [0.441, '#ffffff10'], [0.47, '#ffffff10'], [0.471, '#ffffff00'], [1, '#ffffff00']]) q.addColorStop(p, c); g.fillStyle = q; g.fillRect(B.x, B.y, B.w, B.h); // el barniz
  }
  volcan(g) { const roca = (r, c, e) => { g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, q = r + ((i * 7) % 5 - 2) * e; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); }; roca(60, TINTA, 2); roca(55, '#6d4534', 2); roca(48, '#8f5c40', 2); roca(42, '#4a2a22', 1.5); const q = g.createRadialGradient(0, 0, 4, 0, 0, 37); q.addColorStop(0, '#fff3a0'); q.addColorStop(0.35, '#ffb62e'); q.addColorStop(0.75, '#f2541b'); q.addColorStop(1, '#a31d12'); roca(37, q, 1.2); }
  // Porterías: hueco oscuro con red y el larguero del color de su cabro
  porterias(s) {
    const G = this.metas.clear(), M = this.M, o = corre(s, M); for (const p of M.planos) {
      if (p.k === undefined) continue; const c = num(this.lado(s, p.k)), q = (u, d) => { const U = u + o, [x, y] = this.ve(p.x * d - p.y * U, p.y * d + p.x * U); return { x, y }; }, caja = (a, b, d, e, col, al = 1) => G.fillStyle(col, al).fillPoints([q(a, d), q(b, d), q(b, e), q(a, e)], true);
      caja(-M.G - 5, M.G + 5, M.A - 7, M.A + 30, 0x1c1016); caja(-M.G, M.G, M.A - 4, M.A + 26, 0x0d0a14); G.lineStyle(1.5, 0xffffff, 0.28); for (let u = -M.G + 13; u < M.G; u += 13) { const a = q(u, M.A + 8), b = q(u, M.A + 25); G.lineBetween(a.x, a.y, b.x, b.y); } for (const d of [14, 20]) { const a = q(-M.G, M.A + d), b = q(M.G, M.A + d); G.lineBetween(a.x, a.y, b.x, b.y); } caja(-M.G, M.G, M.A - 4, M.A + 7, c); caja(-M.G, M.G, M.A - 4, M.A - 1, 0xffffff, 0.45);
      for (const u of [-M.G, M.G]) { const a = q(u, M.A + 1); G.fillStyle(0x1c1016, 1).fillCircle(a.x, a.y, 11); G.fillStyle(c, 1).fillCircle(a.x, a.y, 8); G.fillStyle(0xffffff, 0.6).fillCircle(a.x - 2.5, a.y - 2.5, 2.6); }
    }
  }
  // ---------- Partida ----------
  llega(m) { this.corrige = true; this.ses.llega(m, this.pid); }
  // ---------- Con el dedo: el mazo se mueve lo mismo que el dedo (algo más), se ponga donde se ponga, así la mano no lo tapa ----------
  mio() { const s = this.ses?.s, k = s && this.M && s.l.includes(this.pid) ? ladoDe(s, this.pid) : -1; if (k < 0) return null; const f = s.a.find(q => q.pid === this.pid); return aLado(this.M, k, f.x, f.y); }
  agarra(x, y) { this.dedo = { x, y, t: this.mio(), clave: this.clave, e: this.pixeles() }; }
  // Píxeles de pantalla por unidad de mesa, a lo ancho y a lo alto, en mi zona
  pixeles() { const m = this.m3; if (!m?.cam || !this.M) { const z = this.cameras.main.zoom * innerWidth / this.scale.width; return [z, z]; } const [x, y] = this.tumbada ? [-this.M.A * 0.6, 0] : [0, this.M.A * 0.6], p = (a, b) => { const v = new m.T.Vector3(a / 40, 0.3, b / 40).project(m.cam); return [v.x * innerWidth / 2, v.y * innerHeight / 2]; }; return [Math.abs(p(x + 40, y)[0] - p(x - 40, y)[0]) / 80, Math.abs(p(x, y + 40)[1] - p(x, y - 40)[1]) / 80]; }
  arrastra(x, y) { const d = this.dedo; if (!d) return; const a = (x - d.x) / d.e[0] * GANA, b = (y - d.y) / d.e[1] * GANA; d.x = x; d.y = y; if (!d.t || d.clave !== this.clave) return; const [u, w] = this.tumbada ? [b, -a] : [a, b]; d.t = enZona(this.M, this.k, d.t[0] + u, d.t[1] + w); }
  botones() { const b = this.teclas() & 1023, d = this.dedo; if (!d) return b; if (!d.t || d.clave !== this.clave || this.ses.s.fase === 'intro') { d.t = this.mio(); d.clave = this.clave; d.e = this.pixeles(); } return d.t ? b & ~15 | alSitio(...d.t) : b; }
  teclas() { const b = readButtons(); if (!this.tumbada) return b; return b & ~15 | (b & BTN.R ? BTN.U : 0) | (b & BTN.L ? BTN.D : 0) | (b & BTN.U ? BTN.L : 0) | (b & BTN.D ? BTN.R : 0); }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.05, ms / 1000); if (!S?.s || this.dead) return; this.now += dt; this.monta(S.s); if (!this.M) return; this.acc = Math.min(0.1, this.acc + dt * (S.prisa || 1));
    while (this.acc >= TIC) { this.acc -= TIC; if (this.ui.paused && this.net.local) continue; S.tic(input.active && !this.ui.paused ? (this.piloto ? this.piloto(S.s, this.pid) : this.botones()) : 0); }
    const s = S.s; this.monta(s); if (this.m3) { if (this.lista) this.m3.ve(s, dt); this.corrige = false; } else { this.bajo.clear(); this.brillo.clear(); this.porterias(s); this.chapas(s, dt); this.gente(s, dt); this.corrige = false;
    const t = this.tiembla = Math.max(0, this.tiembla - dt * 30), q = calma ? 0 : t; this.cameras.main.centerOn(this.cx + az(-q, q), this.cy + az(-q, q)); } if ((this.hudT += dt) > 0.1) { this.hudT = 0; this.ui.manos.ver(); this.marca.pinta(s, this.room()?.members || []); }
  }
  // Lo pintado sigue al motor tic a tic. Si llega una corrección del servidor, el salto se reparte en unas décimas
  pos(v, o, dt) {
    const k = this.acc / TIC, [x, y] = this.ve(o.x + o.vx * k, o.y + o.vy * k); if (!v.ya) { v.ya = true; v.ex = v.ey = 0; } else { if (this.corrige) { const a = v.x + (v.mx || 0) - x, b = v.y + (v.my || 0) - y, h = Math.hypot(a, b); if (h > 3 && h < 170) { v.ex = a; v.ey = b; } else if (h >= 170) v.ex = v.ey = 0; } const q = Math.exp(-dt * 14); v.ex *= q; v.ey *= q; }
    const ax = v.x, ay = v.y; v.x = x + v.ex; v.y = y + v.ey; if (ax !== undefined) { v.mx = v.x - ax; v.my = v.y - ay; } return v;
  }
  paso(c, fa) { const C = ANIM[c].clips.anda, P = C.ph, w = fa % 1; return P ? Math.max(0, P.findLastIndex(u => u <= w)) : Math.floor(w * C.f.length); }
  quieto(c, i) { const C = ANIM[c].clips.reposo; return Math.floor(this.now / C.d * C.f.length + i) % C.f.length; }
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
      if (!v) { const T = [...Array(A.hojas)].map((_, h) => this.textures.get(`l_${f.c}_${h}`)), q = T[0].source[0].width / A.w; for (const c in A.clips) A.clips[c].f.forEach((a, n) => T[a[8]].has(c + n) || T[a[8]].add(c + n, 0, a[0] * q, a[1] * q, a[2] * q, a[3] * q)); const m = M.find(u => u.pid === pid); v = { q, fa: 0, lado: 1, mz: this.add.image(0, 0, this.mazo(this.color(f))).setOrigin(0.5, 90 / 200).setScale(RM / 86), im: this.add.image(0, 0, `l_${f.c}_0`), tag: this.add.text(0, 0, m && !m.bot && !yo ? m.name : yo ? 'TÚ' : CHARACTERS.find(c => c.id === f.c).name, { fontFamily: 'Anton', fontSize: 17, color: '#fff', stroke: TINTA, strokeThickness: 5, resolution: 3 }).setOrigin(0.5, 1) }; this.v.set(pid, v); }
      this.pos(v, f, dt); const vel = Math.hypot(f.vx, f.vy), [hx] = this.ve(f.vx, f.vy); if (Math.abs(hx) > 1.2) v.lado = Math.sign(hx); else if (vel < 0.5 && Math.abs(v.x) > 60) v.lado = v.x > 0 ? -1 : 1;
      const C = k => A.clips[k]; let c = 'reposo', n; if (s.fase === 'gana' || s.fase === 'fin') { c = 'baile'; n = Math.floor(this.now * 2.4) % C(c).f.length; } else if (vel > 1) { c = 'anda'; v.fa += vel * dt * 60 / 130; const P = C(c).ph, w = v.fa % 1; n = P ? Math.max(0, P.findLastIndex(u => u <= w)) : Math.floor(w * C(c).f.length); } else n = Math.floor(this.now / C(c).d * C(c).f.length + f.i) % C(c).f.length;
      const a = C(c).f[n], k = ALTURA / A.alto / v.q, y = v.y + 8, tapa = s.d.some(d => { const q = this.d.get(d.id); return q && Math.abs(q.x - v.x) < 40 && q.y < v.y - 14 && q.y > v.y - ALTURA - 14; });
      this.bajo.fillStyle(0x08202a, 0.4).fillCircle(v.x + 3, v.y + 12, RM + 1); v.mz.setPosition(v.x, v.y).setDepth(5).setAlpha(1); if (f.cd && yo) this.brillo.fillStyle(0xfff6e2, 0.5).slice(v.x, v.y, RM + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - f.cd / DESCANSO)).fillPath();
      v.im.setTexture(`l_${f.c}_${a[8]}`, c + n).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(k * v.lado, k).setPosition(v.x, y).setDepth(10 + y + 600).setAlpha(tapa ? 0.45 : 1); // si la chapa pasa por detrás, se transparenta
      v.tag.setPosition(v.x, y - ALTURA - 2).setDepth(2000).setVisible(['intro', 'cambia'].includes(s.fase) || s.fase === 'saca' && yo);
    }
  }
  estalla(x, y, d, C = [0x5a2408, 0xe88c14, 0xffcd46, 0xfffaeb]) { if (this.m3) { this.m3.salta(x, y, d, C); return; } 'tabc'.split('').forEach((c, i) => { const e = this.add.sprite(x, y, `cz_expl_${c}`, 0).setTint(C[i]).setDepth(1800 + i * 0.1).setScale(d / 256), o = { f: 0 }; this.tweens.add({ targets: o, f: 15, duration: 420, onUpdate: () => e.active && e.setFrame(Math.floor(o.f)), onComplete: () => e.destroy() }); }); }
  nombre(pid) { const m = this.room()?.members.find(q => q.pid === pid), f = this.ses.s.a.find(q => q.pid === pid); return (m && !m.bot && m.name !== 'Cabro' ? m.name : f ? CHARACTERS.find(c => c.id === f.c).name : '').toUpperCase(); }
  suceso(e) {
    if (!this.lista || this.dead || !this.M) return; const yo = e.p === this.pid, [x, y] = e.x === undefined ? [0, 0] : this.ve(e.x, e.y), u = e.v ? (e.v - V0) / (VMAX - V0) : 0;
    switch (e.t) {
      case 'ya': this.ui.big('¡CHAPAZO!', 900); sfx('campana', 1, 0.6); break;
      case 'saca': sfx('throw', 1.2, 0.4); break;
      case 'golpe': sfx('lata', 0.9 + u * 0.7, 0.45 + u * 0.3); if (e.e || u > 0.5) this.estalla(x, y, 60 + u * 60); if (u > 0.5) this.tiembla = Math.max(this.tiembla, u * 4); if (yo) vibra(18, 0.3 + u * 0.4); break;
      case 'barril': { sfx('barril', 1.1 + u * 0.3, 0.45); if (this.m3) { this.m3.tambor(e.x, e.y); break; } const o = this.cosas.find(c => Math.hypot(c.px[0] - e.x, c.px[1] - e.y) < 2); if (o && !calma) { this.tweens.killTweensOf(o); this.tweens.add({ targets: o, scaleX: { from: o.talla * 1.22, to: o.talla }, scaleY: { from: o.talla * 0.84, to: o.talla }, duration: 260, ease: 'Back.out' }); } break; }
      case 'volcan': sfx('boom', 1.3, 0.5); this.estalla(0, 0, 170, [0x6a1408, 0xe2401a, 0xffa02e, 0xfff0a0]); this.tiembla = 6; break;
      case 'pared': sfx('madera', 1.5, 0.12 + u * 0.15); break;
      case 'empuja': sfx('dash', 1.1, yo ? 0.4 : 0.15); break;
      case 'otra': this.ui.big('¡OTRA CHAPA!', 1000); sfx('redoble', 1, 0.5); break;
      case 'gol': this.m3?.gol(e.p, e.e); this.estalla(x, y, 230); this.tiembla = 10; sfx('boom', 1.1, 0.5); sfx('ovacion', 1.1, 0.4); if (yo) vibra(110, 0.8); this.ui.big(e.e != null ? e.e === ladoDe(this.ses.s, this.pid) ? '¡OS LA HAN COLADO!' : e.q === this.pid ? '¡GOLAZO!' : e.e ? 'GOL DE LOS NARANJAS' : 'GOL DE LOS AZULES' : yo ? '¡TE LA HAN COLADO!' : e.q === this.pid ? '¡GOLAZO!' : `GOL A ${this.nombre(e.p)}`, 1100); break;
      case 'fuera': sfx('ko', 1, 0.6); this.ui.big(yo ? '¡ESTÁS FUERA!' : `¡${this.nombre(e.p)}, FUERA!`, 1500); break;
      case 'gana': sfx('ovacion', 1, 0.8); this.ui.big(e.e != null ? e.e ? '¡GANAN LOS AZULES!' : '¡GANAN LOS NARANJAS!' : yo ? '¡GANAS TÚ!' : `GANA ${this.nombre(e.p)}`, 2200); break;
    }
  }
}

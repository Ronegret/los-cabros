// La vida de cada escenario, siempre detrás de la pelea: tres cosas que se mueven y una sola que responde a los golpes. Guía de diseño: ARENA-DETALLES.md
// Azotea: ropa tendida, ventanas y teleférico; palomas. Noria: bombillas que corren, humo de los completos y volantines; globos. Bodega: polvo en la luz y goteo; lámparas y jamones
import { assets, has } from '../assets.js';
import { hoja } from './sucesos.js';
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, az = (a, b) => a + Math.random() * (b - a), T = '#1c1018', TN = 0x1c1018, FUEGOS = ['oro', 'rojo', 'verde', 'azul'];
// Medidas sobre el fondo pintado (2400x1350). Si cambia el dibujo, hay que volver a colocarlas
const VENTANAS = [[29, 849, 40, 57], [181, 847, 19, 74], [511, 938, 20, 63], [1307, 725, 28, 24], [1369, 725, 11, 24], [1411, 725, 17, 24], [1245, 927, 48, 62], [1424, 927, 48, 60], [1582, 829, 32, 49], [1358, 1055, 36, 60]];
const CUERDAS = [[392, 684, 547, 676, ['camisa', 'pano', 'calceta']], [1484, 706, 1624, 694, ['pano', 'camisa']], [1876, 632, 2084, 676, ['camisa', 'calceta', 'pano', 'camisa']]], TELA = { camisa: [0x9fb4bc, 0xc2b2bd], pano: [0xb9a9b6, 0x7f9aa0], calceta: [0xa8a0b8, 0x9fb4bc] };
const PALOMAS = [[1290, 692], [1330, 692], [1352, 692], [1420, 692], [1700, 695], [1726, 695], [1990, 695], [212, 634], [226, 634], [2108, 672]];
const CABLE = [-60, 575, 2460, 515], cable = q => [CABLE[0] + (CABLE[2] - CABLE[0]) * q, CABLE[1] + (CABLE[3] - CABLE[1]) * q + 90 * q * (1 - q)];
const VOLANTINES = [[560, 330, 0, 420, 560], [1500, 300, 1, 1640, 620]], GLOBOS = [0x5f9296, 0xd8c8ae, 0x8a6a9c, 0xb87a52];
const COLGADOS = [[-352, 'jamon', 1], [-296, 'lampara', 1], [-240, 'jamon', 0.86], [-160, 'jamon', 0.94], [160, 'lampara', 1], [240, 'jamon', 0.9], [296, 'jamon', 1.02], [352, 'lampara', 1]], VIGA = -293;

function dibujos(G) {
  hoja(G, 'd_camisa', 96, 104, (c, p) => p('#ffffff', () => { c.moveTo(30, 6); c.lineTo(66, 6); c.lineTo(92, 32); c.lineTo(78, 48); c.lineTo(70, 40); c.lineTo(72, 98); c.lineTo(24, 98); c.lineTo(26, 40); c.lineTo(18, 48); c.lineTo(4, 32); }));
  hoja(G, 'd_pano', 104, 104, (c, p) => { p('#ffffff', () => { c.moveTo(6, 6); c.lineTo(98, 6); c.quadraticCurveTo(92, 52, 98, 96); c.quadraticCurveTo(52, 90, 6, 96); c.quadraticCurveTo(12, 52, 6, 6); }); c.lineWidth = 4; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(34, 12); c.lineTo(36, 84); c.moveTo(68, 12); c.lineTo(66, 84); c.stroke(); });
  hoja(G, 'd_calceta', 60, 80, (c, p) => p('#ffffff', () => { c.moveTo(16, 6); c.lineTo(38, 6); c.lineTo(38, 44); c.quadraticCurveTo(56, 52, 52, 66); c.quadraticCurveTo(36, 78, 18, 62); }));
  hoja(G, 'd_cabina', 120, 130, (c, p) => { c.beginPath(); c.moveTo(60, 4); c.lineTo(60, 40); c.stroke(); p('#6f8b92', () => c.roundRect(14, 38, 92, 80, 16)); c.fillStyle = '#e2c288'; for (const x of [26, 66]) { c.beginPath(); c.roundRect(x, 52, 28, 32, 5); c.fill(); c.stroke(); } c.fillStyle = '#4f6a72'; c.fillRect(18, 96, 84, 9); });
  const ala = [['d_paloma0', null], ['d_paloma1', [44, 4]], ['d_paloma2', [40, 74]]]; for (const [k, a] of ala) hoja(G, k, 96, 80, (c, p) => { p('#a49aae', () => { c.moveTo(6, 46); c.quadraticCurveTo(34, 26, 62, 30); c.quadraticCurveTo(70, 16, 82, 22); c.lineTo(92, 28); c.lineTo(82, 32); c.quadraticCurveTo(76, 58, 48, 58); c.quadraticCurveTo(26, 58, 6, 46); }); if (a) p('#c9c0d0', () => { c.moveTo(30, 40); c.quadraticCurveTo(24, (40 + a[1]) / 2, a[0] - 22, a[1]); c.quadraticCurveTo(a[0] + 12, (40 + a[1]) / 2, 60, 40); }); else { p('#857b92', () => { c.moveTo(16, 46); c.quadraticCurveTo(36, 32, 56, 40); c.quadraticCurveTo(44, 54, 16, 46); }); c.lineWidth = 4; c.beginPath(); c.moveTo(46, 58); c.lineTo(46, 72); c.moveTo(54, 57); c.lineTo(54, 72); c.stroke(); } });
  hoja(G, 'd_volantin0', 120, 120, (c, p) => { p('#cdbfae', () => { c.moveTo(60, 6); c.lineTo(114, 60); c.lineTo(60, 114); c.lineTo(6, 60); }); p('#5c8a92', () => { c.moveTo(60, 6); c.lineTo(114, 60); c.lineTo(60, 60); }); p('#5c8a92', () => { c.moveTo(60, 114); c.lineTo(6, 60); c.lineTo(60, 60); }); });
  hoja(G, 'd_volantin1', 120, 120, (c, p) => { p('#86709c', () => { c.moveTo(60, 6); c.lineTo(114, 60); c.lineTo(60, 114); c.lineTo(6, 60); }); p('#d3c4b0', () => { c.moveTo(33, 33); c.lineTo(60, 60); c.lineTo(33, 87); c.lineTo(6, 60); }); });
  hoja(G, 'd_nube', 128, 112, c => { c.fillStyle = '#ffffff'; for (const [x, y, r] of [[42, 62, 34], [78, 50, 38], [90, 76, 28], [58, 80, 26]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } });
  hoja(G, 'd_globo', 84, 190, (c, p) => { c.lineWidth = 3; c.beginPath(); c.moveTo(42, 100); c.quadraticCurveTo(28, 130, 44, 152); c.quadraticCurveTo(54, 170, 40, 186); c.stroke(); c.lineWidth = 6; p('#ffffff', () => { c.moveTo(42, 98); c.bezierCurveTo(4, 76, 0, 6, 42, 6); c.bezierCurveTo(84, 6, 80, 76, 42, 98); }); p('#ffffff', () => { c.moveTo(42, 96); c.lineTo(50, 108); c.lineTo(34, 108); }); c.globalAlpha = 0.3; c.fillStyle = '#000'; c.beginPath(); c.ellipse(56, 56, 12, 28, 0.35, 0, 7); c.fill(); });
  hoja(G, 'd_jamon', 90, 190, (c, p) => { c.lineWidth = 5; c.beginPath(); c.moveTo(45, 0); c.lineTo(45, 34); c.stroke(); c.lineWidth = 6; p('#2c2026', () => { c.moveTo(36, 28); c.lineTo(54, 28); c.lineTo(56, 46); c.lineTo(34, 46); }); p('#8d4f3c', () => { c.moveTo(36, 44); c.lineTo(54, 44); c.bezierCurveTo(58, 80, 86, 96, 82, 138); c.bezierCurveTo(80, 176, 60, 186, 46, 184); c.bezierCurveTo(16, 182, 4, 154, 12, 124); c.bezierCurveTo(18, 96, 34, 78, 36, 44); }); c.fillStyle = '#b98a5e'; c.beginPath(); c.moveTo(20, 130); c.bezierCurveTo(24, 104, 38, 92, 42, 62); c.bezierCurveTo(44, 96, 34, 116, 34, 160); c.quadraticCurveTo(18, 152, 20, 130); c.fill(); });
  hoja(G, 'd_lampara', 110, 170, (c, p) => { c.beginPath(); c.moveTo(55, 0); c.lineTo(55, 92); c.stroke(); p('#ffe2a0', () => c.arc(55, 138, 15, 0, 7)); p('#4c5a5c', () => { c.moveTo(46, 88); c.lineTo(64, 88); c.lineTo(102, 134); c.lineTo(8, 134); }); });
  hoja(G, 'd_reja', 190, 150, (c, p) => { p('#6f6672', () => c.roundRect(6, 6, 178, 138, 6)); p('#4a5478', () => c.rect(24, 24, 142, 102)); c.lineWidth = 7; for (const x of [52, 81, 110, 139]) { c.beginPath(); c.moveTo(x, 24); c.lineTo(x, 126); c.stroke(); } });
  hoja(G, 'd_rayo', 500, 640, c => { for (const [a, k] of [[0, 0.2], [24, 0.1]]) { const q = c.createLinearGradient(0, 0, 0, 640); q.addColorStop(0, `rgba(200,208,240,${k})`); q.addColorStop(1, 'rgba(200,208,240,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(402 + a, 0); c.lineTo(498 - a, 0); c.lineTo(300 - a * 2, 640); c.lineTo(a * 2, 640); c.fill(); } });
  hoja(G, 'd_chuico', 120, 150, (c, p) => { p('#3f6a55', () => { c.moveTo(48, 8); c.lineTo(72, 8); c.lineTo(72, 38); c.quadraticCurveTo(108, 54, 106, 90); c.lineTo(14, 90); c.quadraticCurveTo(12, 54, 48, 38); }); p('#8b6a44', () => { c.moveTo(12, 74); c.quadraticCurveTo(60, 90, 108, 74); c.lineTo(102, 134); c.quadraticCurveTo(60, 148, 18, 134); }); c.lineWidth = 3; c.globalAlpha = 0.6; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(12 + i * 16, 80); c.lineTo(17 + i * 14, 138); c.stroke(); } for (const y of [98, 116]) { c.beginPath(); c.moveTo(15, y - 6); c.quadraticCurveTo(60, y + 8, 105, y - 6); c.stroke(); } });
  hoja(G, 'd_porron', 130, 130, (c, p) => { p('#a9c0bd', () => { c.moveTo(44, 8); c.lineTo(62, 8); c.lineTo(66, 56); c.lineTo(120, 26); c.lineTo(124, 32); c.lineTo(84, 74); c.quadraticCurveTo(104, 118, 82, 122); c.lineTo(20, 122); c.quadraticCurveTo(2, 112, 40, 58); }); c.fillStyle = '#6d2c40'; c.beginPath(); c.moveTo(24, 92); c.lineTo(88, 92); c.quadraticCurveTo(94, 114, 80, 117); c.lineTo(24, 117); c.quadraticCurveTo(12, 112, 24, 92); c.fill(); });
}
export class Detalles {
  // fondo: el dibujo pintado, para ir pegado a él aunque la cámara lo corra o lo agrande
  constructor(g, esc, fondo) {
    Object.assign(this, { g, esc, fondo, t: 0, todo: [], vivos: [], f: 0 }); if (!fondo) return; dibujos(g); const L = this.L = g.add.container(0, 0).setDepth(-29); this.todo.push(L);
    this.pon = (k, x, y, w) => { const i = g.add.image(x - 1200, y - 675, k); i.setScale(w / i.width); L.add(i); return i; }; this[esc]?.();
    // Los fuegos del final se cargan ya empezada la pelea: así no alargan la espera
    if (esc !== 'bodega' && !calma) this.pide = g.time.delayedCall(4000, () => { for (const k of FUEGOS) if (has(`lucha/fuegos/${k}.webp`) && !g.textures.exists(`fuego_${k}`)) g.load.spritesheet(`fuego_${k}`, assets.url(`lucha/fuegos/${k}.webp`), { frameWidth: 300, frameHeight: 300 }); g.load.start(); });
  }
  mundo(o, d) { this.todo.push(o); return o.setDepth(d); }
  azotea() {
    const { g, L } = this; if (!calma) {
      this.ventanas = VENTANAS.map(([x, y, w, h], i) => { const v = g.add.graphics({ x: x - 1200, y: y - 675 }); v.fillStyle(0xe6b659).fillRect(0, 0, w, h).fillStyle(0xf4d483, 0.55).fillRect(2, h * 0.45, w - 4, h * 0.5).fillStyle(TN).fillRect(0, h * 0.4, w, 3); if (w > 22) v.fillRect(w / 2 - 1.5, 0, 3, h); L.add(v); v.on = i % 3 === 0; return v.setAlpha(v.on ? 0.9 : 0); }); this.sig = 2;
      const c = g.add.graphics(); c.lineStyle(3, TN, 0.85).beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = cable(i / 24); c[i ? 'lineTo' : 'moveTo'](x - 1200, y - 675); } c.strokePath(); L.add(c); this.cabinas = [0.12, 0.45, 0.78].map(q => { const i = this.pon('d_cabina', 0, 0, 58).setOrigin(0.5, 0.03); i.q = q; return i; });
      const cu = g.add.graphics(); L.add(cu); this.ropa = []; for (const [a, b, c2, d, R] of CUERDAS) { const en = q => [a + (c2 - a) * q, b + (d - b) * q + 44 * q * (1 - q)]; cu.lineStyle(3, TN).beginPath(); for (let i = 0; i <= 10; i++) { const [x, y] = en(i / 10); cu[i ? 'lineTo' : 'moveTo'](x - 1200, y - 675); } cu.strokePath(); R.forEach((k, i) => { const [x, y] = en((i + 0.75) / (R.length + 0.5)), r = this.pon(`d_${k}`, x, y - 2, k === 'calceta' ? 22 : 38).setOrigin(0.5, 0.04).setTint(TELA[k][i % 2]); r.e = r.scaleX; r.f = x * 0.02; this.ropa.push(r); }); }
    }
    this.palomas = PALOMAS.map(([x, y], i) => { const p = this.pon('d_paloma0', x, y + 3, 30).setOrigin(0.5, 0.9).setFlipX(i % 2 === 0); Object.assign(p, { x0: p.x, y0: p.y, e: p.scaleX, v: -1, d: i * 0.05, dir: i % 2 ? 1 : -1, r: 0.7 + i * 7 % 5 * 0.12 }); return p; });
  }
  noria() {
    const { g } = this; this.globos = []; if (calma) return;
    this.luces = Array.from({ length: 10 }, () => this.mundo(g.add.image(0, 15, 'e_luz').setTint(0xffd9a0).setBlendMode(1).setScale(0.18).setAlpha(0.7), -9.9));
    this.humo = Array.from({ length: 5 }, (_, i) => { const h = this.mundo(g.add.image(350, -96, 'd_nube').setTint(0xa695b4), -10.2); h.q = i / 5; return h; });
    const c = this.mundo(g.add.graphics(), -9.8); c.fillStyle(TN).fillRoundedRect(312, -113, 76, 18, 4).fillStyle(0x4f7278).fillRoundedRect(314.5, -110.5, 71, 13, 2.5); this.mundo(g.add.text(350, -104, 'COMPLETOS', { fontFamily: 'Anton', fontSize: 10, color: '#eadcc0', resolution: 4 }).setOrigin(0.5), -9.7);
    this.hilos = g.add.graphics(); this.L.add(this.hilos); this.volantines = VOLANTINES.map(([x, y, n, px, py]) => Object.assign(this.pon(`d_volantin${n}`, x, y, 62), { px: px - 1200, py: py - 675, x0: x - 1200, y0: y - 675, f: n * 2.6 }));
  }
  bodega() {
    const { g, L } = this; for (const [k, x, y, w] of [['chuico', 520, 508, 62], ['chuico', 596, 508, 52], ['porron', 676, 508, 64], ['chuico', 1290, 508, 58]]) this.pon(`d_${k}`, x, y, w).setOrigin(0.5, 0.95).setTint(0xa294a0);
    if (!calma) {
      this.pon('d_reja', 1010, 250, 120); L.add(g.add.image(560 - 1200, 218 - 675, 'd_rayo').setOrigin(0, 0));
      this.polvo = Array.from({ length: 20 }, () => { const p = g.add.rectangle(0, 0, 5, 5, 0xe8dfd0); L.add(p); return Object.assign(p, { u: Math.random(), q: Math.random(), r: az(0.6, 1.4), f: az(0, 6) }); });
      this.gota = g.add.ellipse(0, 0, 7, 13, 0x8c3a54).setStrokeStyle(2, TN).setVisible(false); this.roto = g.add.graphics(); L.add([this.gota, this.roto]); this.cae = 0;
    }
    this.cuelga = COLGADOS.map(([x, k, e], i) => { const j = this.mundo(g.add.image(x, VIGA, `d_${k}`).setOrigin(0.5, 0).setScale(0.36 * e).setTint(k === 'jamon' ? 0x9c8c92 : 0xe0d4cc), -9.95); Object.assign(j, { a: 0, v: 0, f: i * 1.7 }); if (k === 'lampara') j.luz = this.mundo(g.add.image(x, VIGA + 50, 'e_luz').setTint(0xffc070).setBlendMode(1).setScale(0.75).setAlpha(0.32), -9.96); return j; });
  }
  // Un golpe: k de 0 a 1, x dónde
  golpe(k, x = 0) {
    if (!this.fondo) return; const s = calma ? 0.35 : 1; for (const j of this.cuelga || []) j.v += (j.x > x ? 1 : -1) * k * s * 3 / (1 + Math.abs(j.x - x) / 200); if (this.palomas && k > 0.6 && this.palomas[0].v < 0) this.palomas.forEach(p => { p.v = 0; });
  }
  // Alguien se ha caído: se sueltan globos por ese lado
  caido(x) { if (this.esc !== 'noria' || !this.fondo || this.globos.length > 8) return; const l = Math.sign(x) || 1, n = calma ? 2 : 5; for (let i = 0; i < n; i++) { const b = this.mundo(this.g.add.image(l * az(180, 380), az(30, 110), 'd_globo').setTint(GLOBOS[i % 4]).setScale(az(0.24, 0.32)), -10.4); this.globos.push(Object.assign(b, { x0: b.x, vy: az(62, 95), f: az(0, 6) })); } }
  gana() { if (this.esc !== 'bodega' && !calma) { this.quedan = 16; this.lanza = 0.9; } }
  fuego() {
    const g = this.g, K = FUEGOS.filter(k => g.textures.exists(`fuego_${k}`)); if (!K.length || this.vivos.length > 2) return; const V = g.cameras.main.worldView, k = `fuego_${K[this.quedan % K.length]}`; if (!g.anims.exists(k)) g.anims.create({ key: k, frames: g.anims.generateFrameNumbers(k, { start: 0, end: 8 }), frameRate: 16 });
    const lado = this.quedan % 3 - 1, e = Math.min(V.width, V.height) / 300 * az(0.42, 0.66), libre = Math.max(0, V.width / 2 - 150 * e), pie = V.height > V.width, i = this.mundo(g.add.sprite(V.centerX + lado * Math.min(libre, V.width * 0.32), V.y + V.height * (pie ? az(0.27, 0.36) : az(0.18, 0.36)), k, 0), -12).setScale(e); this.vivos.push(i); i.once('animationcomplete', () => { this.vivos = this.vivos.filter(o => o !== i); this.todo = this.todo.filter(o => o !== i); i.destroy(); }).play(k);
  }
  paso(dt) {
    if (!this.fondo) return; const t = this.t += dt, { L, fondo } = this; L.setPosition(fondo.x, fondo.y).setScale(fondo.scaleX);
    if (this.quedan > 0 && (this.lanza -= dt) < 0) { this.lanza = az(0.28, 0.6); this.quedan--; this.fuego(); }
    if (this.ventanas) { if ((this.sig -= dt) < 0) { this.sig = az(3, 4); const v = this.ventanas[Math.floor(az(0, this.ventanas.length))]; v.on = !v.on; } for (const v of this.ventanas) { const a = v.on ? 0.9 : 0; if (v.alpha !== a) v.setAlpha(a > v.alpha ? Math.min(a, v.alpha + dt * 5) : Math.max(a, v.alpha - dt * 5)); } }
    for (const c of this.cabinas || []) { const q = (c.q + t * 0.008) % 1, [x, y] = cable(q); c.setPosition(x - 1200, y - 677).setRotation(Math.sin(t * 0.8 + c.q * 9) * 0.03); }
    for (const r of this.ropa || []) { const v = Math.sin(t * 1.5 + r.f) + 0.5 * Math.sin(t * 2.7 + r.f * 2); r.setRotation(v * 0.09).setScale(r.e * (1 + v * 0.04), r.e * (1 - Math.abs(v) * 0.03)); }
    for (const p of this.palomas || []) {
      if (p.v < 0) { if (!calma) p.setRotation(Math.sin(t * 0.9 + p.x0) > 0.93 ? 0.22 : 0); continue; } p.v += dt; const s = p.v - p.d, vuelve = 9 + p.d * 6, q = s < 0 ? 0 : s < 4 ? s : Math.max(0, vuelve + 2 - p.v), ida = s < 4; if (p.v > vuelve + 2) { p.v = -1; p.setTexture('d_paloma0').setPosition(p.x0, p.y0).setScale(p.e).setVisible(true); continue; }
      if (s < 0) continue; if (q > 3.4 || !ida && p.v < vuelve) { p.setVisible(false); continue; } p.setVisible(true).setTexture(Math.floor(t * 9 + p.d * 40) % 2 ? 'd_paloma1' : 'd_paloma2').setFlipX(p.dir * (ida ? 1 : -1) < 0).setRotation(0).setScale(p.e * (1 + q * 0.18)).setPosition(p.x0 + p.dir * (60 * q + 95 * q * q) * p.r, p.y0 - (190 * q + 26 * q * q) * p.r - Math.sin(q * 7) * 8);
    }
    (this.luces || []).forEach((l, i) => l.setX(-401 + 20.5 * ((i * 4 + Math.floor(t * 3.5)) % 40)));
    for (const h of this.humo || []) { h.q = (h.q + dt * 0.16) % 1; const q = h.q; h.setPosition(358 + Math.sin(q * 5 + t * 0.4) * 9 + q * 26, -112 - q * 125).setScale(0.12 + q * 0.34).setAlpha(0.42 * Math.min(1, q * 6) * (1 - q)).setRotation(q * 1.4); }
    if (this.hilos) { const c = this.hilos.clear(); for (const v of this.volantines) { const a = t * 0.7 + v.f, x = v.x0 + Math.sin(a) * 70 + Math.sin(a * 2.3) * 16, y = v.y0 + Math.cos(a * 1.4) * 34; v.setPosition(x, y).setRotation(Math.sin(a + 0.8) * 0.28); c.lineStyle(2, 0xcbbdc8, 0.4).beginPath().moveTo(x, y); for (let i = 1; i <= 8; i++) { const q = i / 8; c.lineTo(x + (v.px - x) * q, y + (v.py - y) * q + 60 * q * (1 - q)); } c.strokePath().lineStyle(4, 0x9a86a8, 0.95).beginPath().moveTo(x, y + 30); for (let i = 1; i <= 7; i++) c.lineTo(x + Math.sin(a * 5 - i * 0.9) * i * 2.4 - Math.cos(a) * i * 4, y + 30 + i * 11); c.strokePath(); } }
    if (this.globos?.length) this.globos = this.globos.filter(b => { b.y -= b.vy * dt; b.x = b.x0 + Math.sin(t * 1.3 + b.f) * 12; b.setRotation(Math.sin(t * 1.3 + b.f + 0.7) * 0.12); if (b.y > -900) return true; this.todo = this.todo.filter(o => o !== b); b.destroy(); return false; });
    for (const p of this.polvo || []) { p.q = (p.q + dt * 0.035 * p.r) % 1; const w = 96 + p.q * 204, x = 962 - p.q * 402 + w * (0.08 + p.u * 0.84) + Math.sin(t * 0.6 + p.f) * 10; p.setPosition(x - 1200, 225 + p.q * 610 - 675).setAlpha(0.6 * Math.sin(p.q * Math.PI) * (0.6 + 0.4 * Math.sin(t * 1.7 + p.f))).setRotation(t * 0.4 + p.f); }
    if (this.gota) { this.cae += dt; const q = this.cae - 1.6, x = 395 - 1200, y0 = 470 - 675, y = y0 + (q < 0 ? 0 : 900 * q * q), fondo2 = 700 - 675; this.gota.setVisible(this.cae > 0.5 && y < fondo2).setPosition(x, y).setScale(q < 0 ? Math.min(1, (this.cae - 0.5) * 0.9) : 1); const s = q - 0.505; this.roto.clear(); if (s > 0 && s < 0.35) { const k = s / 0.35; this.roto.fillStyle(0x8c3a54, 1 - k); for (const d of [-1, -0.4, 0.4, 1]) this.roto.fillCircle(x + d * 26 * k, fondo2 - 30 * k * (1.6 - Math.abs(d)) + 40 * k * k, 3.5); } if (s > 0.4) this.cae = 0; }
    for (const j of this.cuelga || []) { j.v += (-j.a * 24 - j.v * 1.3) * dt; j.a = Math.max(-0.6, Math.min(0.6, j.a + j.v * dt)); j.setRotation(j.a + (calma ? 0 : Math.sin(t * 1.1 + j.f) * 0.02)); j.luz?.setPosition(j.x - Math.sin(j.rotation) * 50, VIGA + Math.cos(j.rotation) * 50); }
  }
  fin() { this.pide?.remove(); for (const o of this.todo) o.destroy(); this.todo = []; this.fondo = null; }
}

// CABROTITI: el remate de broma al ganar el combate, la cuenta atrás en jarra de cerveza y el baile. Solo dibuja; no decide nada.
// a (gana) y b (pierde) son Vistas en modo suelto, como en los actos del súper. X es el Espectaculo.
// o: { son(nombre, tono), sacude(k), foco(v|null, zoom), anima(segundos), nombre(id) }. Todas son opcionales.
import { sombraSuave } from '../particulas.js';
import { sfx } from '../audio.js';
import { REMATES } from './nueve/index.js';
const Phaser = window.Phaser, PI = Math.PI, INK = 0x240f08, az = (a, b) => a + Math.random() * (b - a), calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PARED = 500, ORO = [0xe88c14, 0xffcd46, 0xfffaeb], TINTO = [0x7c1638, 0xb3284f, 0xff9db4];
export const COSAS = ['platano', 'cascara', 'barril', 'vino', 'sorpresa', 'botella', 'jamon', 'taburete', 'bocata', 'tabla'].map(n => 'cosa_' + n);
const PIEZAS = [...COSAS, 'cabro_barril', 'cabro_barril_boca', 'cabro_nube', 'cabro_unicornio', 'cabro_rotulo', 'jarra_atras', 'jarra_cerveza', 'jarra_espuma', 'jarra_cristal'];
// url: función que da la dirección de poderes/obj/<nombre>.webp
export const preload = (g, url) => { for (const k of PIEZAS) if (!g.textures.exists('o_' + k)) g.load.image('o_' + k, url(`poderes/obj/${k}.webp`)); };
export const TITULO = { rodrigo: 'LA ÚLTIMA RONDA', charles: 'PARTIDA BORRADA', tono: 'SIESTA ETERNA', ...Object.fromEntries(Object.entries(REMATES).map(([k, r]) => [k, r.titulo])) };
// Baile de cada uno, un gesto por tiempo: [clip, dibujo, espejo, salto]. Solo con dibujos que ya existen
const BAILE = {
  rodrigo: [['baile', 0, 0, 1], ['baile', 1, 0, 0], ['baile', 0, 1, 1], ['baile', 1, 1, 0], ['baile', 2, 0, 1], ['cubrebajo', 0, 0, 0], ['baile', 3, 0, 0], ['baile', 2, 1, 1], ['baile', 3, 1, 0]],
  charles: [['baile', 0, 0, 1], ['baile', 1, 0, 0], ['baile', 0, 1, 1], ['baile', 1, 1, 0], ['barrigazo', 1, 0, 1], ['patadagiro', 0, 0, 0], ['cubrebajo', 0, 0, 0], ['baile', 1, 0, 1]],
  otro: [['gancho', 1, 0, 1], ['cubrebajo', 0, 0, 0], ['gancho', 1, 1, 1], ['cubrebajo', 0, 1, 0]],
};

// Si la escena se corta, la siguiente espera no vuelve: salta al final y se limpia todo
const CORTE = {};
const vigila = (C, X) => new Proxy(X, { get(t, k) { const f = t[k]; if (typeof f !== 'function') return f; if (k === 't' || k === 'a' || k === 'cuenta') return (...p) => { const P = (async () => { if (C.roto()) throw CORTE; const u = p.findIndex(q => typeof q === 'function'); if (k === 'cuenta' && u >= 0) { const g = p[u]; p[u] = q => { if (!C.roto()) g(q); }; } await f.apply(t, p); if (C.roto()) throw CORTE; })(); P.catch(() => {}); return P; }; return (...p) => { const r = f.apply(t, p); if (k === 'obj') C.cosas.push(r); return r; }; }, set(t, k, v) { t[k] = v; return true; } });

export class Cabrotiti {
  roto() { return this.para || this.corta(); }
  constructor(X, o = {}) { this.corta = o.corta || (() => false); this.X = vigila(this, X); this.g = X.g; this.o = { son() {}, sacude() {}, foco() {}, anima() {}, nombre: id => id, ...o }; this.cosas = []; }
  get ui() { return this.X.ui; }
  // Un dibujo fijo del clip, sin que avance
  pose(v, c, n = 0) { const C = v.A.clips[c]; if (!C) { v.clip('reposo', 9e8); return; } n = Math.min(n, C.f.length - 1); v.suelto = true; v.orden = { c, t: (n + 0.5) / C.f.length * 1e9, d: 1e9 }; }
  guarda(i) { return i; }
  limpia() { this.para = true; this.cosas.forEach(i => i.active && i.destroy()); this.cosas = []; this.jarra?.fin(); this.dialogo?.destroy(); this.titulo?.destroy(); const b = this.b; if (b?.im.active) { b.k = this.k0; b.gris = 0; b.ang = 0; b.im.setVisible(true).clearTint(); b.som.setVisible(true); this.X.gris(false); if (this.X.ti) this.X.tinieblas(this.a, false); } this.b = null; }
  // Sombra de lo que se queda en el suelo
  suelo(x, w) { const e = sombraSuave(this.g, x, 1, w, w * 0.17).setDepth(16.6); this.cosas.push(e); return e; }
  bote(v) { v.sq = 0.16; }
  trozos(x, y, n) { for (let i = 0; i < n; i++) this.X.trozo('cosa_tabla', x + az(-20, 20), y - az(0, 30), 13); }
  moja(x, y, d, r, col = ORO) { const X = this.X, e = X.dibujo('salpica', x, y, col, 36).setScale(r / 100 * d, r / 100); e.list.forEach(s => s.setOrigin(0.42, 0.57)); e.last.once('animationcomplete', () => e.destroy()); }
  cartel(s, ms = 1100, y = 0.24, px = 7) { const u = this.ui, W = u.scale.width, H = u.scale.height, t = u.txt(W / 2, H * y, s, Math.min(H * px / 56, W * 0.11)); const cabe = W * (W > H ? 0.8 : 0.92) / t.width, k = Math.min(1, cabe); t.setScale(k * Math.max(1.12, Math.min(1.7, cabe / k))).setAngle(-3); u.tweens.add({ targets: t, scale: k, duration: 130, ease: 'Back.out' }); u.tweens.add({ targets: t, alpha: 0, delay: ms, duration: 180, onComplete: () => t.destroy() }); this.titulo = t; if (this.b && this.dicho++) this.o.gag?.(); return t; }

  // ---------- Cuenta atrás ----------
  // Rótulo y jarra que se vacía. Llamar a pon(q) en cada fotograma con lo que queda, de 1 a 0; fin() lo quita
  cuenta(arriba = '¡HAZLE UN…', abajo = '') {
    const u = this.ui, S = u.scale, q0 = { v: 1 }, im = k => u.add.image(0, 0, 'o_' + k), r = im('cabro_rotulo'), C = u.add.container(0, 0), a = im('jarra_atras'), c = im('jarra_cerveza'), e = im('jarra_espuma'), z = im('jarra_cristal'); C.add([a, c, z, e]);
    const n = u.txt(0, 0, '5', 60), t = u.txt(0, 0, arriba, 40, '#fff', '#ffe0b0').setOrigin(0, 0.5), p = u.txt(0, 0, abajo, 34, '#fff', '#ffe0b0'); let antes = 6, ido = false; const nace = u.time.now;
    const lerpR = (m, k) => m + (1 - m) * k; // entra grande, pero nunca más ancho que la pantalla
    const pon = q => { if (ido) return; q0.v = q; const W = S.width, H = S.height, alto = H > W, k = Math.min(1, (u.time.now - nace) / 170), late = 1 + Math.max(0, Math.sin(u.time.now / 95)) * 0.03, an = Math.min(W * (alto ? 0.9 : 0.46), H * (H < 450 ? 0.64 : 0.84)), y = H * (alto ? 0.27 : H < 450 ? 0.37 : 0.34);
      const dx = alto ? 0 : Math.min(0, W * 0.98 - (W / 2 + an * 0.53 + W * 0.012 + Math.min(H * 0.27, W * 0.34) * 0.9)); // si la jarra no cabe, se corre todo a la izquierda
      r.setPosition(W / 2 + dx, y).setScale(an / r.width * lerpR(Math.min(2.4, W * 0.97 / an), k) * late); t.setPosition(W / 2 + dx - an * 0.47, y - an * 0.185).setScale(an / 620).setAngle(-3); p.setPosition(W / 2, H * (alto ? 0.63 : H < 450 ? 0.83 : 0.88)).setScale(an / (alto ? 560 : 480) * late);
      const h = Math.min(H * 0.27, W * 0.34), s = h / 256 * (q < 0.35 && !calma ? 1 + Math.abs(Math.sin(u.time.now / 60)) * 0.08 : 1), mj = h * 0.44, x = alto ? W / 2 : W / 2 + an * 0.53 + W * 0.012 + mj + dx; C.setPosition(x, alto ? y + an * 0.36 : y).setScale(s * 0.85).setAlpha(k < 1 ? 0 : 1); n.setAlpha(k < 1 ? 0 : 1); // a la derecha del rótulo y sin pisarlo, midan lo que midan; sale cuando el rótulo ya ha encogido
      const T = 256 / 300; for (const i of [a, z]) i.setScale(T); c.setScale(T); const ch = c.height, corta = ch * (0.155 + 0.745 * (1 - q)); c.setCrop(0, corta, c.width, ch - corta); e.setScale(T * 0.86, T * 0.86).setPosition(-20, -128 + corta * T); C.setAngle(q < 0.35 ? Math.sin(u.time.now / 40) * 4 : 0);
      const m = Math.max(1, Math.ceil(q * 5)); if (m !== antes) { antes = m; n.setText(String(m)); n.g = 1; this.o.son('ui', 1 + (5 - m) * 0.12); } n.g = (n.g || 0) * 0.86; n.setPosition(x - h * 0.07, C.y + h * 0.04).setScale(h / 130 * (1 + n.g)); };
    this.jarra = { pon, fin: () => { if (ido) return; ido = true; this.jarra = null; const L = [r, C, n, t, p]; u.tweens.add({ targets: L, alpha: 0, duration: 140, onComplete: () => L.forEach(i => i.destroy()) }); } }; pon(1); return this.jarra;
  }
  // Se acabó el tiempo sin remate
  async tarde(a, b) { this.jarra?.fin(); this.cartel('SE TE CALENTÓ LA CERVEZA', 1500, 0.26, 6); this.o.son('down'); this.pose(b, 'tirado', 0); this.bote(b); this.X.humo(b.x, -4, 34, 0xe8d8cc); await this.X.t(1300); }

  // ---------- Remates ----------
  async remate(a, b) {
    const X = this.X; this.para = false; this.jarra?.fin(); X.colores(a.id); X.e = X.s; a.suelto = b.suelto = true; a.y = b.y = 0; a.face = Math.sign(b.x - a.x) || a.face; b.face = -a.face; this.k0 = b.k; this.a = a; this.b = b; this.dicho = 0; // el primer cartel es el título; el segundo, el chiste
    X.ui.blanco(150, 0xffffff, 0.8); this.o.son('hyper'); this.o.son('uh'); this.o.anima(9); this.cartel(TITULO[a.id] || 'CABROTITI', 1000, 0.29, 9); 
    // Contra la pared no caben el barril ni la caja: los dos se apartan un poco, tapados por el destello
    const P = b.x - Phaser.Math.Clamp(b.x, -PARED, PARED); if (P) { X.a(a, { x: a.x - P }, 150, 'Quad.out'); await X.a(b, { x: b.x - P }, 150, 'Quad.out'); }
    await (REMATES[a.id] ? REMATES[a.id].remate(this, X, a, b) : this[a.id] ? this[a.id](a, b) : this.rodrigo(a, b)); X.e = X.c; this.fin = true;
  }
  // La última ronda: gancho al techo, barril abajo, espera con la lata en la mano y el rival cae de cabeza dentro
  async rodrigo(a, b) {
    const X = this.X, o = this.o, d = a.face, x = b.x; a.clip('dash', 400); await X.a(a, { x: b.x - d * 56 }, 170, 'Quad.out'); this.pose(a, 'cubrebajo'); this.bote(a); await X.t(230);
    this.pose(a, 'gancho', 1); X.arco(b.x - d * 10, -60, -1.35 * d, 170, d); X.golpe(b.x, -84, d, 2); o.sacude(16); o.son('boom'); this.pose(b, 'vuela', 1); X.pausa(110); X.traza?.({ get x() { return b.x; }, get y() { return b.y - 50; } }, 260); X.a(b, { y: -640, ang: -d * PI * 4 }, 420, 'Quad.out'); await X.t(460); b.im.setVisible(false); b.som.setVisible(false);
    // el barril
    X.sombra(x, 2, 130, 260); await X.t(120); const boca = this.guarda(X.obj('cabro_barril_boca', x, -420, 12.9).setDepth(19)), bar = this.guarda(X.obj('cabro_barril', x, -420, 92).setDepth(21.5)); const cae = y => { bar.setPosition(x, y - 42); boca.setPosition(x, y - 81.5); };
    this.pose(a, 'aterriza', 0); X.a(a, { x: x - d * 104 }, 300); await X.cuenta(230, q => cae(-420 * (1 - q * q))); this.suelo(x, 112); X.grieta(x, 0, 190); o.sacude(12); o.son('slam'); this.moja(x, -84, 1, 60); await X.cuenta(150, q => cae(-Math.sin(q * PI) * 9)); cae(0);
    // se saca una lata y mira el techo
    this.pose(a, 'lanzalata', 0); this.bote(a); X.rotuloMundo('¿Y…?', a.x + d * 14, -124); await X.t(600); this.bote(a); X.sombra(x, -78, 60, 400); await X.t(380);
    b.x = x; b.ang = PI; b.face = d; b.im.setVisible(true); this.pose(b, 'salto', 1); o.son('vuela'); const Y1 = -127; b.y = -640; await X.a(b, { y: Y1 }, 260, 'Quad.in');
    o.son('slam'); o.son('drink', 0.7); o.sacude(18); X.estrella(x, -92, 110, ORO); for (const [dx, r, s] of [[-24, 96, -1], [24, 96, 1], [0, 130, 1]]) this.moja(x + dx, -92, s, r); X.columna(x, -70, 150, 50, 420, ORO); X.pausa(120); this.patalea(b, Y1); await X.cuenta(190, q => cae(-Math.sin(q * PI) * 14)); cae(0); await X.t(330);
    // la lata, de tapa
    this.pose(a, 'lanzalata', 1); o.son('throw'); await X.tiraLata(a, { x, y: Y1 + 34 }, 210); o.son('hit'); this.cartel('¡INVITA LA CASA!', 1000, 0.24, 7); await X.t(780);
  }
  // Las piernas fuera del barril siguen moviéndose hasta que se limpia; en el baile llevan el ritmo
  // Una sola postura y su espejo: las de brazos y piernas abiertos no caben en la boca. Lo que queda por debajo no asoma por los lados
  patalea(b, y) { const m = this.g.make.graphics({ add: false }).fillStyle(0xffffff).fillRect(b.x - 200, y - 200, 400, 200 - y - 108).fillRect(b.x - 44, -110, 88, 26).fillEllipse(b.x, -82, 92, 22); b.im.setMask(m.createGeometryMask()); const quita = this.limpia; this.limpia = () => { if (b.im.active) b.im.clearMask(true); quita.call(this); }; const e = this.g.time.addEvent({ delay: 16, loop: true, callback: () => { if (this.roto() || !b.im.active) { e.remove(); return; } const t = this.g.time.now / (this.fin ? 234 : 90); b.y = y + Math.sin(t * PI) * 2; b.ang = PI + Math.sin(t * PI) * 0.09; if (Math.floor(t) !== b.pat) { b.pat = Math.floor(t); this.pose(b, 'salto', 1); b.face = b.pat % 2 ? 1 : -1; } } }); }

  // Partida borrada: pausa, «¿borrar?», SÍ o SÍ, y el rival en pequeño acaba guardado en la caja
  async charles(a, b) {
    const X = this.X, o = this.o, d = a.face, g = this.g, u = X.ui; if (Math.abs(b.x - a.x) < 80 || Math.abs(b.x - a.x) > 170) { a.clip('dash', 400); await X.a(a, { x: b.x - d * 118 }, 190, 'Quad.out'); }
    this.pose(a, 'pausa', 0); await X.t(330); this.pose(a, 'pausa', 1); this.bote(a); o.son('ui', 0.8); X.onda(b.x, -52, 90, 240); this.titulo?.destroy(); X.gris(true); b.im.setTint(0x8a96b4); this.pose(b, 'dano', 0); b.gris = 1;
    // la ventana
    const W = u.scale.width, H = u.scale.height, alto = H > W, w = Math.min(W * 0.86, H * 0.72), h = w * 0.34, C = u.add.container(W / 2, H * (alto ? 0.3 : 0.33)), n = o.nombre(b.id).toUpperCase(), G = u.add.graphics(); G.fillStyle(INK).fillRoundedRect(-w / 2 - 6, -h / 2 - 6, w + 18, h + 18, 12).fillStyle(0xfff1cf).fillRoundedRect(-w / 2, -h / 2, w, h, 8).fillStyle(0x2c5fa8).fillRect(-w / 2, -h / 2, w, h * 0.36);
    const T = (x, y, s, px, c) => u.add.text(x, y, s, { fontFamily: 'Anton, Impact, sans-serif', fontSize: Math.round(px), color: c, padding: { x: 4, y: 4 } }).setOrigin(0.5); const op = [T(-w * 0.2, h * 0.2, 'SÍ', h * 0.27, '#240f08'), T(w * 0.2, h * 0.2, 'SÍ', h * 0.27, '#240f08')], tit = T(0, -h * 0.31, `¿BORRAR A ${n}?`.replace('A EL ', 'AL '), h * 0.22, '#fff'), m = u.add.graphics(); if (tit.width > w * 0.92) tit.setScale(w * 0.92 / tit.width);
    const marca = (i, c = 0xffc52e) => m.clear().fillStyle(INK).fillRoundedRect((i ? 0.2 : -0.2) * w - w * 0.13, h * 0.02, w * 0.26, h * 0.37, 8).fillStyle(c).fillRoundedRect((i ? 0.2 : -0.2) * w - w * 0.13 + 4, h * 0.02 + 4, w * 0.26 - 8, h * 0.37 - 8, 6); this.dialogo = C; C.add([G, m, tit, ...op]).setScale(0.2); marca(0); u.tweens.add({ targets: C, scale: 1, duration: 150, ease: 'Back.out' }); await X.t(620);
    for (let i = 1; i < 4; i++) { marca(i % 2); o.son('ui', 1 + i * 0.1); this.bote(a); await X.t(170); } marca(1, 0x8dff7a); o.son('check'); u.tweens.add({ targets: op[1], scale: 1.5, duration: 90, yoyo: true }); await X.t(170); u.tweens.add({ targets: C, scaleY: 0, duration: 110, onComplete: () => C.destroy() }); X.gris(false); b.im.clearTint(); b.gris = 0;
    // se encoge a saltos de píxel
    for (const k of [0.8, 0.6, 0.42]) { X.pixeles(b.x, -50 * k, 12, X.s); b.k = this.k0 * k; b.sq = 0.3; o.son('jump2', 1.5 - k * 0.6); o.sacude(3); await X.t(75); }
    b.face = -d; X.rotuloMundo('¡OYE!', b.x, -66); for (let i = 0; i < 2; i++) { this.pose(b, 'salto', 2); await X.a(b, { y: -22 }, 75, 'Quad.out'); await X.a(b, { y: 0 }, 75, 'Quad.in'); }
    // la caja espera; panzazo y a rebotar
    const cx = b.x + d * 118, caja = this.guarda(X.obj('cosa_sorpresa', cx, -320, 66).setDepth(19.8)); X.a(caja, { y: -30 }, 170, 'Quad.in').then(() => { this.suelo(cx, 86); X.humo(cx, -4, 34, 0xe8d8cc); o.son('slam', 1.2); o.sacude(5); }).catch(() => {}); a.clip('dash', 300); await X.a(a, { x: b.x - d * 44 }, 150);
    this.pose(a, 'barrigazo', 1); this.bote(a); X.golpe(b.x, -26, d, 1); o.sacude(12); o.son('boom', 1.2); b.ang = 0; this.pose(b, 'vuela', 2); const V = [[b.x + d * 70, -210], [b.x - d * 120, -110], [cx, -200], [cx, -50]]; let g0 = 0; for (const [vx, vy] of V) { g0 += d * 3.6; await X.a(b, { x: vx, y: vy, ang: g0 }, 130); if (vy !== -50) { X.estrella(vx, vy, 32, X.s); o.son('hit', az(1.2, 1.6)); o.sacude(4); } }
    b.im.setVisible(false); b.som.setVisible(false); const s0 = caja.scale; o.son('check', 0.8); X.pixeles(cx, -50, 16, X.s); await X.cuenta(240, q => { const k = Math.sin(q * PI * 3) * (1 - q) * 0.3; caja.setScale(s0 * (1 + k), s0 * (1 - k)).setY(-30 + s0 * k * 90); }); this.tiembla(caja, s0); this.cartel('PARTIDA GUARDADA', 1000, 0.24, 7); this.pose(a, 'victoria', 1); this.bote(a); await X.t(800);
  }
  tiembla(c, s0) { const e = this.g.time.addEvent({ delay: 16, loop: true, callback: () => { if (this.roto() || !c.active) { e.remove(); return; } const t = this.g.time.now / 468, k = Math.max(0, Math.sin(t * PI * 2)) ** 6; c.setAngle(Math.sin(this.g.time.now / 28) * 5 * k).setScale(s0 * (1 - k * 0.05), s0 * (1 + k * 0.09)); } }); }

  // Siesta eterna: calada, se hace de noche, el rival duerme en una nube y le despierta un unicornio
  async tono(a, b) {
    const X = this.X, o = this.o, d = a.face; if (Math.abs(b.x - a.x) < 110) await X.a(a, { x: b.x - d * 120 }, 200); a.clip('burla', 900); X.calada(a, 5); o.son('drink', 0.6); await X.t(560); X.tinieblas(a); this.pose(b, 'mareo', 0); await X.t(300);
    const n = this.guarda(X.obj('cabro_nube', b.x, 40, 62).setDepth(19.9).setAlpha(0)); X.a(n, { alpha: 1, y: -4 }, 220); this.pose(b, 'tirado', 0); let vive = true; const x0 = b.x, sube = X.cuenta(1700, q => { if (!vive) return; const y = -Math.min(1, q * 1.8) * 88; b.y = y - 12 + Math.sin(q * 14) * 3; b.x = x0 + Math.sin(q * 7) * 10; b.ang = Math.sin(q * 7) * 0.05; n.setPosition(b.x + 2, b.y + 14); });
    const P = [0, 1, 2].map(i => this.guarda(X.obj('tono_patito', x0, -90, 24))); X.cuenta(1700, q => P.forEach((p, i) => { const t = q * 6 + i * 2.1; p.setPosition(b.x + Math.cos(t) * 74, b.y - 26 + Math.sin(t) * 15).setDepth(Math.sin(t) > 0 ? 22 : 19).setFlipX(Math.sin(t) > 0); })); for (let i = 0; i < 4; i++) { X.rotuloMundo('Z', b.x - d * 40 + i * 6, b.y - 34, 0); o.son('ui', 0.5 + i * 0.05); await X.t(400); } await sube; vive = false;
    X.humo(n.x, n.y, 60, 0xe6e2da); n.destroy(); P.forEach(p => X.trozo('tono_patito', p.x, p.y, 24)); P.forEach(p => p.destroy()); X.sombra(b.x, 2, 170, 300); this.pose(b, 'vuela', 1); await X.a(b, { y: 0 }, 170, 'Quad.in'); this.pose(b, 'tirado', 0); b.ang = 0; const u = this.guarda(X.obj('cabro_unicornio', b.x, -560, 140).setDepth(21)); X.tinieblas(a, false); await X.a(u, { y: -66 }, 210, 'Quad.in'); o.son('boom'); o.sacude(18); X.golpe(b.x, -20, d, 3); X.grieta(b.x, 0, 260); const s = u.scale; await X.cuenta(260, q => { const k = Math.sin(q * PI * 2) * (1 - q) * 0.3; u.setScale(s * (1 + k), s * (1 - k)); }); this.cartel('DULCES SUEÑOS', 1000, 0.24, 7); await X.t(700);
  }

}

// ---------- Lo que llama la escena del duelo ----------
const nombres = { rodrigo: 'Rodd', charles: 'Charles', tono: 'Toño', migue: 'Migue', polonio: 'Polonio', vegano: 'Javivega', carreno: 'El Carreño', luis: 'Luis Alfredo', isa: 'Isa', jano: 'Jano', peter: 'Peter', sammy: 'Sammy', marcial: 'Marcial', luchin: 'Luchín' };
const pega = (g, extra = {}) => ({ son: (n, t = 1) => sfx(n, t), sacude: k => g.sacude?.(k), gag: () => g.gag?.(), anima: s => { if (g.bar) g.bar.animo = Math.max(g.bar.animo || 0, s); }, nombre: id => nombres[id] || id, ...extra });
const tactil = matchMedia('(pointer: coarse)').matches;
// «¡Hazle un CABROTITI!» y la jarra que se vacía en ms. mio: juega aquí el que gana, y se le dice qué pulsar
export function cuentaAtras(g, v, r, ms = 5500, mio = true, tecla = 'L') {
  const C = new Cabrotiti(g.X, pega(g)), J = C.cuenta(mio ? '¡HAZLE UN…' : `${nombres[v.id].toUpperCase()} PREPARA SU…`, mio && tecla ? (tactil ? 'PULSA EL BOTÓN CABROTITI' : `PULSA ${tecla} (ESPECIAL)`) : ''); let q = 1, fuera = false;
  const t0 = g.time.now, e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (g.dead) return fin(); q = 1 - (g.time.now - t0) / ms; if (q > 0) J.pon(q); } }), sin = () => document.body.classList.remove('rematando'), fin = () => { if (fuera) return; fuera = true; sin(); e.remove(); J.fin(); }; document.body.classList.add('rematando'); g.events.once('shutdown', sin); return { fin };
}
// La escena. Al acabar deja el remate puesto (piernas fuera del barril, caja que tiembla) mientras b siga suelto; se quita solo cuando b.suelto pasa a false o al cortar
export async function cabrotiti(g, a, b, extra) {
  const t0 = g.time.now, C = new Cabrotiti(g.X, pega(g, { ...extra, corta: () => g.dead || g.sinEscena })); let vivo = true; const fuera = () => { if (!vivo) return; vivo = false; e.remove(); C.para = true; g.tweens.getTweensOf([a, b]).forEach(t => t.complete()); C.limpia(); };
  const e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (g.dead || g.sinEscena || !b.suelto || !b.im.active) fuera(); } });
  try { await C.remate(a, b); window.__remMs = g.time.now - t0; } catch (x) { fuera(); if (x !== CORTE) throw x; } return { fin: fuera };
}
const B = 0.468, COL = [0xff4f7b, 0xffd21f, 0x3aa8ff, 0x46e06a];
// El baile, un gesto por tiempo. Las luces y el confeti salen solos y se quitan cuando deja de llamarse
export function baila(v, t) {
  const P = BAILE[v.id] || REMATES[v.id]?.baile || BAILE.otro, q = t / B, n = Math.floor(q), k = q % 1, [c0, m, esp, sal] = P[n % P.length], c = v.A.clips[c0] ? c0 : 'reposo', L = v.A.clips[c].f.length;
  v.pon(c, (Math.min(m, L - 1) + 0.5) / L); v.giro = esp ? -1 : 1; v.bote = sal ? Math.sin(k * PI) * 20 : 0; v.sq = (sal ? -0.12 : 0.15) * Math.exp(-k * B * 13); v.ang = calma ? 0 : Math.sin(q * PI) * 0.07;
  const f = v.fiesta?.luz.active ? v.fiesta : (v.fiesta = fiesta(v)); f.t = t; f.visto = v.g.time.now; if (f.n !== n) { f.n = n; if (!sal) v.g.X.humo(v.x + az(-20, 20), -3, 16, 0xe8d8cc); }
}
function fiesta(v) {
  const g = v.g, f = { n: -1, t: 0, visto: g.time.now, luz: g.add.graphics().setDepth(-9), papel: g.add.graphics().setDepth(37) }, F = [...Array(calma ? 0 : 46)].map((_, i) => ({ x: az(-1, 1), y: az(-1.4, 0), v: az(0.45, 0.8), g: az(0, 6), c: COL[i % 4], s: az(3, 5.5) }));
  const e = g.time.addEvent({ delay: 16, loop: true, callback: () => {
    if (g.time.now - f.visto > 250 || g.dead) { e.remove(); f.luz.destroy(); f.papel.destroy(); v.fiesta = null; return; } const q = f.t / B, V = g.cameras.main.worldView;
    f.luz.clear(); if (!calma) for (let i = 0; i < 4; i++) { const x = V.centerX + (i - 1.5) * V.width * 0.3, s = Math.sin(q * PI / 2 + i * 1.4) * 90; f.luz.fillStyle(COL[(i + f.n) % 4], 0.26).fillPoints([{ x: x - 5, y: V.y }, { x: x + 5, y: V.y }, { x: x + s + 52, y: 16 }, { x: x + s - 52, y: 16 }], true).fillEllipse(x + s, 16, 104, 20); }
    f.papel.clear(); for (const p of F) { p.y += p.v * 0.016; if (p.y > 1) p.y = -1.1; const x = V.centerX + p.x * V.width / 2 + Math.sin(f.t * 3.3 + p.g) * 8, y = V.centerY + p.y * V.height / 2, w = p.s * Math.cos(f.t * 6 + p.g), h = p.s * 0.75, L = [{ x: x - w, y: y - h }, { x: x + w, y: y - h * 0.6 }, { x: x + w, y: y + h }, { x: x - w, y: y + h * 0.6 }]; f.papel.fillStyle(p.c).fillPoints(L, true).lineStyle(1.3, INK).strokePoints(L, true); }
  } }); return f;
}

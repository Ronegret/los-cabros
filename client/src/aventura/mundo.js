// El barrio: cielo, casas, acera, plataformas y mobiliario. Se monta a partir de la etapa (shared/aventura/etapas.js) con los dibujos de arte/aventura.py.
import { assets } from '../assets.js';
import { cosa, pon, hojas } from './vistas.js';

const S = 1 / 3, ATRAS = -7; // 3 px de dibujo por unidad; la acera empieza un poco por detrás de los pies
const PIEZAS = ['suelo', 'borde', 'andamio170', 'andamio130', 'toldo', 'balcon', 'baranda', 'tejado420', 'tejado380', 'chimenea', 'farola', 'contenedor', 'valla', 'cartelon', 'lejos'];
const MARGEN = { andamio170: 6, andamio130: 6, toldo: 11, balcon: 6, tejado420: 16, tejado380: 16 };
export function preload(g, E) {
  const L = (k, f) => g.textures.exists(k) || g.load.image(k, assets.url(f)); L('av_cosas', 'aventura/cosas.webp'); L('av_cielo', 'backgrounds/azotea.jpg');
  for (const p of [...PIEZAS, ...new Set(E.casas.map(c => `casa_${c.k}`))]) L(`av_${p}`, `aventura/${p}.webp`); for (const p of ['idle', 'win']) L(`p_tono_${p}`, `characters/tono/${p}.webp`);
}
export class Mundo {
  constructor(g, E) {
    this.g = g; this.E = E; this.t = 0; hojas(g); const im = (k, x, y, d) => g.add.image(x, y, `av_${k}`).setOrigin(0, 0).setScale(S).setDepth(d);
    this.cielo = [0, 1].map(i => g.add.image(0, 0, 'av_cielo').setOrigin(0.5, 0.79).setDepth(-30).setFlipX(!!i)); this.lejos = [0, 1, 2].map(() => im('lejos', 0, ATRAS - 150 - 92, -25).setScale(S * 1.25)); this.niebla = g.add.rectangle(0, 0, 10, 10, 0x2a2c4c).setOrigin(0.5, 0).setDepth(-24);
    this.casas = E.casas.map(c => { const T = g.textures.get(`av_casa_${c.k}`).source[0], alto = c.k === 'tejas' ? 226 : c.k === 'tejas2' ? 206 : 0; return im(`casa_${c.k}`, c.x - 10 + (c.k === 'plaza' ? -383 : 0), ATRAS - (T.height - 4) * S, -20).setTint(0xc4c0d6); }); // un punto más oscuras para que resalten los que pelean
    for (const q of E.pisos) if (q.k === 'suelo') this.calle(q); else this.piso(q, im);
    // Fondo de las zanjas
    const C = E.pisos.filter(q => q.k === 'suelo'); C.slice(1).forEach((q, i) => { const a = C[i].x1, w = q.x0 - a; g.add.rectangle(a - 20, ATRAS, w + 40, 400, 0x1d1826).setOrigin(0, 0).setDepth(-7); for (let x = a + 6; x < a + w; x += 26) g.add.rectangle(x, ATRAS + 30, 12, 300, 0x2a2436).setOrigin(0, 0).setDepth(-6.9); im('borde', a - 33, ATRAS, -4); g.add.image(q.x0 + 33, ATRAS, 'av_borde').setOrigin(0, 0).setScale(-S, S).setDepth(-4); });
    for (const c of E.cosas) { const k = c.k, T = g.textures.get(`av_${k}`).source[0], y = ATRAS + (k === 'farola' ? 3 : 5); im(k, c.x, y - (T.height - 2) * S, k === 'cartelon' ? -14 : -10); }
    this.banderas = E.puntos.map(x => cosa(g, 'bandera0', x, ATRAS + 4, -9, 1.5)); this.chapas = E.chapas.map(([x, y], i) => Object.assign(cosa(g, 'chapa1', x, -y, 15), { i, bx: x, by: -y })); this.items = E.items.map((o, i) => Object.assign(cosa(g, o.k, o.x, -o.y - 6, 15, 1.25), { i, by: -o.y - 8 }));
    const J = E.zonas.find(z => z.jefe); if (J) { this.jx = J.x1 - 96; this.preso = g.add.image(this.jx, -32, 'p_tono_idle').setOrigin(0.5, 496 / 512).setScale(-0.2, 0.2).setDepth(-13); this.jaula = cosa(g, 'jaula', this.jx, -28, -12); }
  }
  calle(q) { const g = this.g, w = 400; for (let x = Math.floor(q.x0 / w) * w; x < q.x1; x += w) { const i = g.add.image(x, ATRAS, 'av_suelo').setOrigin(0, 0).setScale(S).setDepth(-5), a = Math.max(0, q.x0 - x) * 3, b = Math.min(w, q.x1 - x) * 3; i.setCrop(a, 0, b - a, 480); } g.add.rectangle(q.x0, ATRAS + 159, q.x1 - q.x0, 900, 0x4a4658).setOrigin(0, 0).setDepth(-5.1); }
  piso(q, im) { const w = q.x1 - q.x0, k = q.k === 'andamio' || q.k === 'tejado' ? q.k + w : q.k; im(k, q.x0 - (MARGEN[k] || 0), -q.y - 11, -8); if (q.k === 'balcon') im('baranda', q.x0 - 6, -q.y - 30, 24); if (q.k === 'tejado') for (const x of [0.16, 0.8]) im('chimenea', q.x0 + w * x, -q.y - 11 - 68, -8.5); }
  punto(i) { const b = this.banderas[i]; if (!b || b.on) return; b.on = 1; pon(b, 'bandera'); b.setScale(b.scaleX * 0.4, b.scaleY); this.g.tweens.add({ targets: b, scaleX: b.scaleY, duration: 420, ease: 'Back.out' }); }
  libera(x) { // sale de la jaula y cae de un salto junto a la pandilla
    const g = this.g, P = this.preso; if (!this.jaula || this.libre) return; this.libre = 1; g.tweens.add({ targets: this.jaula, y: -460, angle: 14, duration: 800, ease: 'Quad.in' });
    g.time.delayedCall(420, () => {
      if (!P.scene) return; x = Math.min(x, this.jx + 40); const x0 = P.x, k = { v: 0 }, d = 500 + Math.min(700, Math.abs(x - x0) * 1.6); P.setTexture('p_tono_win').setDepth(17).setAngle(0).setScale(-100 / 440, 100 / 440);
      g.tweens.add({ targets: k, v: 1, duration: d, onUpdate: () => { P.setPosition(x0 + (x - x0) * k.v, -32 * (1 - k.v) - Math.sin(k.v * Math.PI) * 110); }, onComplete: () => g.tweens.add({ targets: P, y: -26, duration: 260, yoyo: true, repeat: -1, ease: 'Quad.out' }) });
    });
  }
  paso(s, dt, cam) { // cam: { x, y, w, h } de lo que se ve
    this.t += dt; const { x, y, w, h } = cam, k = Math.max(w * 1.25 / 1920, h * 0.95 / 1080), W = 1920 * k, px = -((x * 0.06) % (W * 2)); this.cielo.forEach((c, i) => { let q = px + i * W; if (q < -W) q += W * 2; if (q > W) q -= W * 2; c.setScale(k).setPosition(x + q, ATRAS - 130 + (y + 60) * 0.85); });
    const D = 2400 * S * 1.25, ox = x * 0.55, n = Math.floor((x - ox - w / 2) / D); this.lejos.forEach((l, i) => l.setPosition(ox + (n + i) * D, -258 + (y + 90) * 0.35)); this.niebla.setPosition(x, -20 + (y + 90) * 0.35).setSize(w + 40, 200);
    for (const c of this.casas) c.setVisible(c.x < x + w / 2 + 20 && c.x + c.displayWidth > x - w / 2 - 20);
    for (const c of this.chapas) { const ve = !(s.cg[Math.floor(c.i / 30)] & (1 << (c.i % 30))); c.setVisible(ve); if (ve) { const f = Math.floor(this.t * 9 + c.i * 0.6) % 6, n = ['chapa1', 'chapa2', 'chapa3', 'chapa3', 'chapa2', 'chapa1'][f]; if (c.frame.name !== n) pon(c, n); c.y = c.by + Math.sin(this.t * 3 + c.i * 0.5) * 2; } }
    for (const o of this.items) { o.setVisible(!(s.ig & (1 << o.i))); o.y = o.by + Math.sin(this.t * 3 + o.i) * 3; }
    if (this.jaula && !this.libre) { const a = Math.sin(this.t * 2) * 1.2; this.jaula.setAngle(a); this.preso.setAngle(a); }
  }
}

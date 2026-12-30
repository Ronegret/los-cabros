// El bar: capas del escenario del duelo. El público bota y anima con los golpes fuertes, y los jamones se balancean. Dibujos: arte/bar.py
import { assets } from '../assets.js';
const K = 100 / 230, PIES = 1587, CAPAS = ['fondo', 'publico-1', 'publico-2', 'barra', 'jamon-a', 'jamon-b', 'jamon-c', 'primer'], calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const ANCHO = 3280 * K / 2; // media anchura en unidades del mundo
export const preload = g => { for (const c of CAPAS) if (!g.textures.exists(`bar_${c}`)) g.load.image(`bar_${c}`, assets.url(`lucha/bar/${c}.webp`)); };
const Y = y => (y - PIES) * K;
export class Bar {
  constructor(g) {
    const im = (c, y, d) => g.add.image(0, Y(y), `bar_${c}`).setOrigin(0.5, 0).setScale(K).setDepth(d); this.t = 0; this.animo = 0; this.golpe = 0;
    g.add.rectangle(0, Y(1840), 4000, 1200, 0x8b765f).setOrigin(0.5, 0).setDepth(-20); g.add.rectangle(0, Y(4), 4000, 1200, 0x3a2620).setOrigin(0.5, 1).setDepth(-20);
    this.fondo = im('fondo', 0, -19); this.quieto = im('publico-1', 1040, -15); this.fiesta = im('publico-2', 1040, -15).setVisible(false); this.barra = im('barra', 1228, -10); this.primer = im('primer', 1209, 38).setScale(K * 1.3).setY(Y(1209) + 78);
    this.jamones = [60, 460, 860, 1160, 1560, 1960, 2360, 2660, 3060].map((x, i) => { const j = g.add.image(0, Y(962), `bar_jamon-${'abc'[i % 3]}`).setOrigin(0.5, 0).setScale(K * (0.86 + (i * 37 % 10) / 50)).setDepth(-17); j.x0 = (x - 1640) * K; j.f = i * 1.7; j.v = j.a = 0; return j; }); this.luz(g);
  }
  // Luz: el fondo se enfría y se apaga con un tinte (gratis para la gráfica) y un charco de luz cálida deja a los luchadores delante
  luz(g) {
    this.fondo.setTint(0x8d86ad, 0x8d86ad, 0xe8d8d0, 0xe8d8d0); this.quieto.setTint(0x968dae); this.fiesta.setTint(0xb0a4bc); this.barra.setTint(0xb9aec4); this.primer.setTint(0x5a4c60); for (const j of this.jamones) j.setTint(0xa698b4);
    if (!g.textures.exists('bar_foco')) { const c = g.textures.createCanvas('bar_foco', 256, 64), x = c.getContext(), q = x.createRadialGradient(128, 128, 0, 128, 128, 128); x.scale(1, 0.25); for (const [p, a] of [[0, 0.5], [0.45, 0.32], [0.8, 0.1], [1, 0]]) q.addColorStop(p, `rgba(255,206,132,${a})`); x.fillStyle = q; x.fillRect(0, 0, 256, 256); c.refresh(); }
    this.foco = g.add.image(0, 26, 'bar_foco').setDepth(-9).setBlendMode('ADD').setDisplaySize(620, 150);
  }
  // Un golpe fuerte sacude los jamones y anima al público. k: 0 a 1
  sacude(k, x = 0) { this.golpe = Math.max(this.golpe, k); if (k > 0.45) this.animo = Math.max(this.animo, k * 1.4); for (const j of this.jamones) j.v += (j.x0 > x ? 1 : -1) * k * 2.6 / (1 + Math.abs(j.x0 - x) / 260); }
  paso(dt, x) {
    this.t += dt; this.animo = Math.max(0, this.animo - dt); this.fondo.x = x * 0.3; this.primer.x = -x * 0.22; this.foco.x = x; const px = x * 0.12, y = Y(1040); this.golpe *= Math.exp(-dt * 6);
    const on = this.animo > 0; this.fiesta.setVisible(on); this.quieto.setVisible(!on); const b = calma ? 0 : on ? -Math.abs(Math.sin(this.t * 11)) * 4 : Math.sin(this.t * 2.2) * 0.9; this.fiesta.setPosition(px, y + b + 3); this.quieto.setPosition(px, y + b + 2);
    for (const j of this.jamones) { j.v += (-j.a * 26 - j.v * 1.5) * dt; j.a += j.v * dt; j.setPosition(j.x0 + x * 0.22, Y(962)).setRotation(j.a + (calma ? 0 : Math.sin(this.t * 1.1 + j.f) * 0.025)); }
  }
}

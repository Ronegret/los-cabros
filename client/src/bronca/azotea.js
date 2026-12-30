// La azotea del bar: cielo quieto, ciudad que se mueve poco y el edificio con sus tablas. Dibujos: arte/azotea.py
import { assets } from '../assets.js';
export const preload = g => { for (const c of ['cielo', 'ciudad', 'azotea']) if (!g.textures.exists(`az_${c}`)) g.load.image(`az_${c}`, assets.url(`lucha/azotea/${c}.webp`)); };
export class Azotea {
  constructor(g) { this.g = g; this.cielo = g.add.image(0, 0, 'az_cielo').setDepth(-30); this.ciudad = g.add.image(0, 0, 'az_ciudad').setDepth(-25).setTint(0x8c84ad); this.casa = g.add.image(0, -330, 'az_azotea').setOrigin(0.5, 0).setScale(0.5).setDepth(-10); this.animo = 0;
    // Luz cálida de las bombillas sobre el tejado: separa la pelea del fondo
    this.luz = [[-240, 300], [0, 380], [240, 300]].map(([q, r]) => g.add.image(q, -120, 'e_luz').setTint(0xffa850).setBlendMode(1).setAlpha(0.3).setScale(r / 128, r / 190).setDepth(-11)); this.t = 0; }
  sacude() {}
  // x, y: centro de la cámara; vw, vh: lo que se ve. Cielo y ciudad cubren siempre la vista, por ancha que sea
  paso(dt, x, y, vw, vh) {
    this.t += dt; const k = Math.max(vw / 1920, vh / 1080) * 1.08; this.cielo.setPosition(x - x * 0.03, y - (y + 120) * 0.03).setScale(k);
    const q = Math.max(0.78, vw * 1.12 / 2400); this.ciudad.setPosition(x * 0.72, y * 0.6 + 130 + (q - 0.78) * 300).setScale(q);
  }
}

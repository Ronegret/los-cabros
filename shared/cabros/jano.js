import { CHARACTERS } from '../config.js';

// Punto de partido: saque de fuego que atraviesa y rebota; la carga le da velocidad, tamaño y botes
export default {
  carga: { nombre: 'Punto de partido', desc: 'Saque de fuego que atraviesa a todos y rebota', t: 0.85, freno: 0.55 },
  vuelo: { n: 3, vy: 450, vx: 150, flota: 0.4, cae: 190 },
  // En el aire se queda colgado un instante para rematar
  paso(p, lv) { if (!p.gr) { p.vy = Math.min(p.vy, -150 - 110 * lv); p.cut = 0; } },
  lanza(sim, p, btn, lv) {
    const f = p.face, up = !!(btn & 4), v = 900 + 480 * lv, r = 14 + 12 * lv, x = p.x + f * 24, y = p.y - 78;
    sim.shoot('saque', x, y, f * v * (up ? 0.7 : 1), up ? -v * 0.72 : 60, {
      own: p.id, dmg: (27 + 14 * lv + 17 * lv * lv) * CHARACTERS[p.ch].range, r, e: r / 15, g: 1300, life: 1.3 + 0.5 * lv, rebote: 3 + Math.round(2 * lv), pierce: true, hits: {},
    });
    sim.ev('cabro', { p: p.id, k: 'saque', x: Math.round(x), y: Math.round(y), lv: Math.round(lv * 100) / 100 });
  },
};

import { CHARACTERS } from '../config.js';

// Descarga de salsa: 2, 3 o 4 golpes de ritmo encadenados, cada uno en un círculo mayor. Los primeros atraen, el último lanza (y aturde a carga llena).
export default {
  carga: { nombre: 'Descarga de salsa', desc: 'Uno, dos, tres... ¡azúcar! Golpes de ritmo cada vez mayores; a tope, el último aturde', t: 0.9, freno: 0.65 },
  vuelo: { n: 3, vy: 500, vx: 135, flota: 0.45, cae: 190 },
  // En el aire se queda bailando un momento para que le entren los golpes
  paso(p) { if (!p.gr) p.vy = Math.min(p.vy, -230); },
  lanza(sim, p, btn, lv) {
    const m = CHARACTERS[p.ch].melee, n = lv >= 0.95 ? 4 : lv >= 0.4 ? 3 : 2, r0 = 92 + 22 * lv, r1 = 128 + 62 * lv;
    const golpe = i => {
      const fin = i === n - 1, r = Math.round(r0 + (r1 - r0) * i / (n - 1)), y = p.y - 44;
      if (fin) sim.area(p, p.x, y, r, (19 + 13 * lv) * m, 380 + 160 * lv, -300 - 140 * lv, lv >= 0.95 ? 0.8 : 0);
      else sim.area(p, p.x, y, r, (8 + 5 * lv) * m, -70, -60, 0);
      sim.ev('cabro', { p: p.id, k: fin ? 'azucar' : 'golpe', x: Math.round(p.x), y: Math.round(y), r, i, lv: Math.round(lv * 100) / 100 });
    };
    golpe(0);
    let cortado = false;
    for (let i = 1; i < n; i++) sim.after(i * 0.15 + (i === n - 1 ? 0.07 : 0), () => { // el último se hace esperar medio tiempo
      if (cortado || !sim.players.has(p.id) || p.st !== 0 || p.stun > 0) { cortado = true; return; }
      golpe(i);
    });
  },
};

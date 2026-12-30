import { CHARACTERS } from '../config.js';

// Los otros siete: estampida de gatos. Los pares buscan al rival por el aire (Michi abre) y los impares corren por el suelo.
export const cuantos = lv => 2 + Math.floor(5 * lv + 0.5);
export default {
  carga: { nombre: 'Los otros siete', desc: 'Silba y sale una estampida de 2 a 7 gatos', t: 1, freno: 0.45 },
  vuelo: { n: 2, vy: 500, vx: 110, flota: 0.75, cae: 150 },
  lanza(sim, p, btn, lv) {
    const c = CHARACTERS[p.ch], f = p.face, n = cuantos(lv), dmg = (32 + 49 * lv) * c.range / n, up = !!(btn & 4);
    const sale = i => {
      const o = { own: p.id, dmg, r: 17 }, k = 'isa' + i % 4;
      if (i % 2) sim.shoot(k, p.x + f * 14, p.y - 20, f * (480 + i * 14), up ? -520 : -60, { ...o, g: 1500, roll: true, life: 1.7 });
      else sim.shoot(k, p.x + f * 22, p.y - 46 - i * 5, f * 440, (up ? -430 : -110) - i * 25, { ...o, homing: 5.5, life: 2.3 });
    };
    sale(0);
    for (let i = 1; i < n; i++) sim.after(i * 0.07, () => { if (sim.players.has(p.id) && p.st === 0) sale(i); });
  },
};

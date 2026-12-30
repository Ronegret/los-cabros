import { CHARACTERS } from '../config.js';

// Cuatro bocanadas que avanzan: centro y radio de cada una, en fracción del alcance
const SOPLOS = [[0.23, 0.31], [0.36, 0.28], [0.5, 0.33], [0.63, 0.35]];
const vivo = (sim, p) => sim.players.has(p.id) && p.st === 0;
// Suelo bajo un punto, si queda cerca; en el vacío no prende nada
function suelo(sim, x, y) {
  let s = Infinity;
  for (const w of sim.level.solids) if (!w.hazard && x > w.x && x < w.x + w.w && w.y > y - 30 && w.y < s) s = w.y;
  return s < y + 130 ? s : null;
}

export default {
  carga: { nombre: '¡Dragón de barra!', desc: 'Un trago y escupe una llamarada en abanico; a tope deja el suelo ardiendo', t: 0.95, freno: 0.45 },
  vuelo: { n: 2, vy: 510, vx: 110, flota: 0.75, cae: 135 },
  // Retroceso de la llamarada; en el aire además lo sostiene un momento
  paso(p, lv) { p.vx -= p.face * (60 + 140 * lv); if (!p.gr) p.vy = Math.min(p.vy, -60 - 160 * lv); },
  lanza(sim, p, btn, lv) {
    const f = p.face, a = btn & 4 ? -0.8 : 0, L = 190 + 150 * lv, dmg = (7.6 + 8.3 * lv) * CHARACTERS[p.ch].range, lleno = lv >= 0.98;
    let roto = false; // si le pegan, se atraganta y se corta
    SOPLOS.forEach(([c, r], i) => sim.after(0.05 + i * 0.1, () => {
      if (roto || !vivo(sim, p) || p.stun > 0) { roto = true; return; }
      const x = p.x + f * Math.cos(a) * L * c, y = p.y - 56 + Math.sin(a) * L * c, fin = i === 3;
      sim.ev('cabro', { p: p.id, k: 'soplo', x: Math.round(p.x), y: Math.round(p.y), f, i, up: a ? 1 : 0, l: Math.round(L * (c + r)), r: Math.round(L * r) });
      sim.area(p, x, y, L * r, dmg, fin ? 300 + 160 * lv : 50, fin ? -240 - 100 * lv : -60);
      if (!lleno || a || !i) return;
      const gx = p.x + f * (i * 84 - 10), gy = suelo(sim, gx, p.y);
      if (gy === null) return;
      sim.shoot('ascuas', gx, gy, 0, 0, { own: p.id, dmg: 3 * CHARACTERS[p.ch].range, r: 40, e: 0.7, life: 1.25, zone: true });
      sim.ev('cabro', { p: p.id, k: 'reguero', x: Math.round(gx), y: Math.round(gy) });
    }));
  },
};

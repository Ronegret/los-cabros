import { CHARACTERS } from '../config.js';

// Licuadora humana: torbellino que atraviesa rivales, con varios golpes cortos y uno final. Se cura por rival tocado.
export const dura = lv => 0.17 + 0.2 * lv; // segundos de torbellino; el dibujo usa la misma cuenta
export const llena = lv => lv > 0.97;

export default {
  carga: { nombre: 'Licuadora humana', desc: 'Torbellino verde que atraviesa, golpea varias veces y le cura por cada rival. A tope, salpica fruta', t: 0.85, freno: 0.6 },
  vuelo: { n: 3, vy: 450, vx: 110, flota: 1.2, cae: 110 },
  paso(p, lv) { p.dash = dura(lv); p.dcd = Math.max(p.dcd, p.dash + 0.15); },
  lanza(sim, p, btn, lv) {
    const c = CHARACTERS[p.ch], T = dura(lv), n = 3; let curados = 0, roto = false;
    const vivo = () => sim.players.get(p.id) === p && p.st === 0 && p.stun <= 0;
    const golpe = (d, r, dmg, push, lift) => {
      const antes = p.stats.dmg, toca = sim.area(p, p.x + p.face * d, p.y - 44, r, dmg * c.melee, push, lift);
      // Solo cura si el golpe ha hecho daño, y como mucho por tres rivales
      const m = p.stats.dmg > antes ? Math.min(3, toca) : 0;
      if (m > curados) { sim.heal(p, (m - curados) * (4 + 5 * lv)); curados = m; sim.ev('cabro', { p: p.id, k: 'sano', x: Math.round(p.x), y: Math.round(p.y) }); }
    };
    for (let i = 0; i < n; i++) sim.after(0.03 + (T - 0.03) * i / n, () => { if (roto || !vivo()) { roto = true; return; } golpe(-10, 76 + 10 * lv, curados ? 5 + 2 * lv : (13 + 17 * lv) * (sim.pvp ? 1 + 0.4 * lv * lv : 1), sim.pvp ? 500 : 1000, -130); }); // el primer contacto es el fuerte; los demás arrastran
    sim.after(T + 0.02, () => {
      if (roto || !vivo()) return;
      golpe(12, 80 + 45 * lv, 17 + 10 * lv, 400, -380);
      sim.ev('cabro', { p: p.id, k: 'fin', lv: Math.round(lv * 100) / 100, x: Math.round(p.x), y: Math.round(p.y) });
      if (llena(lv)) for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.14 + 0.18 * i); sim.shoot(i % 2 ? 'palta' : 'tomate', p.x, p.y - 52, Math.cos(a) * 430, Math.sin(a) * 520, { own: p.id, dmg: 3 * c.range, r: 13, g: 1400, life: 1.3 }); }
    });
  },
};

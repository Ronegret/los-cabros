import { CHARACTERS, ENEMIES } from '../config.js';

// Endodoncia: embestida con un torno gigante. En horizontal, o en diagonal hacia arriba si apunta arriba.
const dura = lv => 0.16 + 0.24 * lv;

export default {
  carga: { nombre: 'Endodoncia', desc: 'Embiste con un torno gigante que arrastra y remata. Con arriba, sube en diagonal', t: 0.9, freno: 0.35 },
  vuelo: { n: 2, vy: 590, vx: 70, flota: 0.8, cae: 150 },
  paso(p, lv, btn) {
    if (btn & 4) { p.vx = p.face * (400 + 160 * lv); p.vy = -(640 + 300 * lv); p.gr = 0; p.coy = 0; p.jmp = 2; p.cut = 0; p.dash = 0; }
    else { p.dash = dura(lv); p.vy = 0; }
  },
  lanza(sim, p, btn, lv) {
    const m = CHARACTERS[p.ch].melee, up = !!(btn & 4), t = dura(lv), n = 2 + Math.round(2 * lv), f = p.face;
    const sigue = () => sim.players.has(p.id) && p.st === 0 && p.stun <= 0;
    // Arrastra: lo que ya ha mordido viaja delante de la punta hasta el remate
    const lleva = q => { q.vx = f * Math.max(200, Math.min(1100, (up ? 420 : 720) + (p.x + f * 62 - q.x) * f * 9)); };
    const muerde = () => {
      if (!sigue()) return;
      const x = p.x + f * 22, y = p.y - (up ? 66 : 44), cerca = q => Math.hypot(q.x - x, q.y - 40 - y) < 105;
      sim.area(p, x, y, 62, (5 + 2.5 * lv) * m, up ? 640 : 900, up ? -620 - 200 * lv : -90);
      for (const q of sim.foes(p)) if (q.st === 0 && q.stun > 0 && cerca(q)) lleva(q);
      for (const e of sim.enemies) if (e.kb > 0 && !ENEMIES[e.k]?.boss && cerca(e)) lleva(e);
    };
    for (let i = 0; i < n; i++) sim.after(0.02 + (t - 0.02) * i / n, muerde);
    sim.after(t + 0.03, () => {
      if (!sigue()) return;
      const x = p.x + f * 40, y = p.y - (up ? 84 : 46);
      sim.area(p, p.x + f * 26, y, 84 + 16 * lv, (20 + 35 * lv) * m, 560 + 260 * lv, -380 - 140 * lv);
      sim.ev('cabro', { p: p.id, k: 'remate', x: Math.round(x + f * 34), y: Math.round(y), lv: Math.round(lv * 100) / 100 });
    });
  },
};

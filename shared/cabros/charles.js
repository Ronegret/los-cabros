import { CHARACTERS, PHYS } from '../config.js';

// Panzazo sísmico: coge aire, salta más alto cuanto más ha cargado y cae a plomo abriendo un cráter.
const ONDA = 0.6; // carga a partir de la cual salen las dos ondas
export default {
  carga: { nombre: '¡Panzazo sísmico!', desc: 'Se infla, salta y cae abriendo un cráter. Muy cargado, manda dos ondas por el suelo', t: 1, freno: 0.4 },
  vuelo: { n: 2, vy: 500, vx: 95, flota: 1.15, cae: 112 },
  paso(p, lv) {
    const v = 620 + 330 * lv; p.vy = -v; p.gr = 0; p.coy = 0; p.buf = 0; p.jmp = 2; p.cut = 0; p.dash = 0; p.slam = 1;
    // Atraviesa las plataformas finas de encima hasta volver casi a la altura de salida: si no, se quedaría posado arriba sin caer sobre nadie
    p.drop = v / PHYS.gravity + Math.max(0, v * v / (2 * PHYS.gravity) - 45) / 1150;
  },
  lanza() {}, // todo el golpe llega al caer
  cae(sim, p, lv) {
    const m = CHARACTERS[p.ch].melee, r = 118 + 70 * lv, x = p.x, y = p.y, dentro = {};
    // Quien se come el cráter no recibe además la onda: esta es para los que se han apartado
    for (const e of sim.enemies) if (Math.abs(e.x - x) < r + 30 && Math.abs(e.y - y) < r) dentro[e.id] = 1;
    for (const q of sim.foes(p)) if (Math.abs(q.x - x) < r + 17 && Math.abs(q.y - y) < r) dentro['p' + q.id] = 1;
    sim.area(p, x, y - 20, r, (40 + 14 * lv + 22 * lv * lv) * m, 380 + 120 * lv, -520 - 100 * lv);
    if (lv >= ONDA) for (const f of [-1, 1]) sim.shoot('onda', x + f * r * 0.6, y - 19, f * (400 + 160 * lv), 0, { own: p.id, dmg: (12 + 22 * lv) * m, r: 30, e: 0.86, g: 1500, life: 0.35 + 0.3 * lv, roll: true, pierce: true, hits: { ...dentro } });
    sim.ev('slam', { x: Math.round(x), y: Math.round(y) });
    sim.ev('cabro', { p: p.id, k: 'crater', x: Math.round(x), y: Math.round(y), r: Math.round(r), lv: Math.round(lv * 100) / 100 });
  },
};

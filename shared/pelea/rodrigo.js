import { GESTO, TICK } from '../config.js';
import { R, cuerpo, luego } from './util.js';
// El capataz. Todo gira alrededor de la pesa: si la lanza, tiene que ir a por ella.
const sin = p => !!p.z.pesa;
export default {
  frase: 'Esta ronda la dirijo yo.', arma: 'Pesa rusa',
  nombres: { cargado: 'Balanceo ruso', especial: '¡Ahí va la pesa!', super: 'La petaca guardada' },
  desc: 'Balancea su pesa rusa y la lanza, pero luego tiene que ir a recogerla',
  normal: [{ d: 0.7, cd: 0.8, a: 76, k: 0.5 }, { d: 0.7, cd: 0.8, a: 78, k: 0.5 }, { d: 1.55, cd: 1.3, a: 98, k: 1.25 }],
  cpu: { esp: [90, 380], sup: [0, 120], car: [0, 130] },
  trago: { nombre: 'Cerveza', cuenta: ['cerveza', 'cervezas'], hace(sim, p) { p.ki = Math.min(100, p.ki + 35); p.z.duro = 1; }, acaba(sim, p) { p.z.duro = 0; } },
  estado: p => (sin(p) ? 1 : 0),
  golpe(sim, p) { if (p.z.duro) { p.arm = 0.4; p.z.duro = 0; } },
  pega(sim, p, q, g) { if (sin(p) && !sim.op?.pesa) g.dmg *= 0.67; },
  tic(sim, p) { const s = p.z.pesa; if (s && (s.dead || !sim.shots.includes(s))) { p.z.pesa = null; sim.cab(p, 'vuelve'); } },
  cargado(sim, p, btn, lv) {
    const f = p.face; sim.cab(p, 'balanceo', { lv: R(lv * 100) / 100 });
    luego(sim, p, 0.1, () => { sim.area(p, p.x + f * 62, p.y - 58, 62 + 12 * lv, (38 + 40 * lv) * cuerpo(p), 170, -(520 + 300 * lv)); sim.cab(p, 'sube', { lv: R(lv * 100) / 100 }); });
  },
  especial(sim, p, btn) {
    const f = p.face, m = cuerpo(p), up = !!(btn & 4);
    if (sin(p)) { sim.area(p, p.x + f * 46, p.y - 48, 54, 30 * m, 480, -260); sim.cab(p, 'puno'); return; }
    const s = p.z.pesa = sim.shoot('pesa', p.x + f * 30, p.y - 62, f * (up ? 300 : 560), up ? -780 : -260, { own: p.id, dmg: 0, g: 1500, r: 17, life: 8, fijo: true, suyo: true });
    let suelta = 0;
    s.toca = (q, _, o) => { if (s.quieto || s.dio === q.id) return; s.dio = q.id; sim.pega(o, q, 36 * m, Math.sign(s.vx) * 430, -300, { pesa: true }); s.vx *= -0.15; s.vy = -160; };
    const coge = () => { const o = sim.players.get(s.own); if (o?.st === 0 && s.t > 0.4 && Math.hypot(o.x - s.x, o.y - 30 - s.y) < 48) { s.dead = true; } };
    s.posa = (_, w) => {
      if (!suelta) { suelta = 1; sim.ev('cabro', { p: p.id, k: 'clava', x: R(s.x), y: R(s.y) }); s.dio = -1; }
      s.y = w.y - 12; s.vy = 0; s.vx *= 0.9; if (Math.abs(s.vx) > 30) return;
      s.quieto = true; s.vx = 0; const fin = sim.tick + 5 * TICK; s.tic = () => { coge(); if (sim.tick > fin) s.dead = true; };
    };
    s.tic = coge;
  },
  super(sim, p) {
    const f = p.face, m = cuerpo(p); p.arm = 1.35; sim.clava(p, 1.25); sim.cab(p, 'petaca');
    [12, 16, 18, 42].forEach((d, i) => luego(sim, p, 0.35 + i * 0.25, () => {
      const da = sim.con({ multi: true, pesa: true }, () => sim.area(p, p.x + f * 58, p.y - 50, 82, d * m, i < 3 ? 30 : 640, i < 3 ? -40 : -440));
      if (!i) for (const q of sim.foes(p)) if (da && (q.x - p.x) * f > -20 && Math.abs(q.x - p.x) < 140 && Math.abs(q.y - p.y) < 90) { q.inv = 0; sim.aturde(p, q, 0.6, 'golpe'); }
      p.arm = Math.max(p.arm, 0.3); sim.cab(p, 'rojo', { n: i });
    }));
  },
};

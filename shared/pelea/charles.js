import { TICK, DT } from '../config.js';
import { R, cuerpo, luego, frente, F } from './util.js';
// El de las tres de la mañana: va a tirones, a tope de energética o hundido en el bajón.
const arriba = (sim, p) => { sim.ritmo(p, 1.35, 5); };
export default {
  frase: 'Un trago y sigo.', arma: 'Mando',
  nombres: { cargado: '¡Machacabotones!', especial: '¡Pausa!', super: 'Modo trucos' },
  desc: 'Congela al rival con la pausa y suelta más golpes cuanto más aporrees el botón',
  normal: [{ d: 0.9, a: 84 }, { d: 0.9, a: 84 }, { d: 1.25, a: 126, cd: 1.15, k: 1.15 }],
  cpu: { esp: [40, 200], sup: [0, 260], car: [0, 110] },
  trago: { nombre: 'Energética', cuenta: ['lata', 'latas'], hace: arriba, acaba(sim, p) { if (p.z.trucos > 0) return; sim.ritmo(p, 0.6, 2); sim.cab(p, 'bajon'); } },
  estado: p => (p.z.trucos > 0 ? 1 : 0),
  tic(sim, p) { if (p.z.trucos > 0) { p.z.trucos -= DT; p.cd = Math.max(0, p.cd - DT * 0.67); if (p.z.trucos <= 0) { p.z.trucos = 0; sim.ritmo(p, 0.6, 2); sim.cab(p, 'bajon'); } } },
  pega(sim, p, q, g) { if (p.z.trucos > 0) g.dmg *= 1.25; },
  cargado(sim, p, btn, lv, mach) {
    const n = Math.max(3, Math.min(8, R(2 + lv * 3) + mach)), m = cuerpo(p); sim.clava(p, n * 0.07 + 0.06); sim.cab(p, 'machaca', { n });
    for (let i = 0; i < n; i++) luego(sim, p, 0.04 + i * 0.07, () => { const u = i === n - 1; sim.con(F, () => sim.area(p, p.x + p.face * 48, p.y - 48, 62, (u ? 20 : 8.5) * m, u ? 520 : 24, u ? -330 : -30)); });
  },
  especial(sim, p) { sim.cab(p, 'pausa'); for (const q of frente(sim, p, 220, 100)) if (sim.aturde(p, q, 0.7, 'pausa')) q.vy = Math.min(0, q.vy) * 0.2; },
  super(sim, p) {
    sim.clava(p, 0.45); p.arm = 0.6; sim.cab(p, 'trucos');
    luego(sim, p, 0.42, () => { p.z.trucos = 5; sim.ritmo(p, 1.6, 5); p.stats.drinks += 3; sim.area(p, p.x, p.y - 44, 130, 44 * cuerpo(p), 420, -320); });
  },
};

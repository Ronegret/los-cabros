import { CARGA_MIN } from '../config.js';
import { R, cuerpo, luego, frente, cerca, falla, F, G } from './util.js';
// El fisio de la fiesta: golpecitos, corriente y mucho selfi.
export default {
  frase: 'Relaja, que te crujo.', arma: 'Pistola de masaje',
  nombres: { cargado: 'Electrodos', especial: '¡Selfi!', super: 'Sesión completa' },
  desc: 'El destello de su selfi deja quieto a quien le esté mirando. De espaldas no afecta',
  normal: [...Array(4).fill({ d: 0.55, dd: 0.85, cd: 0.4, a: 86, k: 0.12, l: 0.2 }), { d: 0.95, dd: 1.2, cd: 1, a: 92, k: 1.5 }],
  cpu: { esp: [40, 300], sup: [0, 110], car: [0, 130] },
  trago: { nombre: 'Copa con embudo', cuenta: ['copa', 'copas'], hace(sim, p) { p.z.doble = 1; }, acaba(sim, p) { p.z.doble = 0; } },
  estado: p => p.z.parche || 0,
  tic(sim, p) { if (p.chg > CARGA_MIN) { if (!p.z.parche) { const q = sim.delante(p, 118); if (q) { p.z.parche = q.id; sim.cab(p, 'parche', { q: q.id }); } } } else if (p.z.parche && p.sd <= 0) p.z.parche = 0; },
  pega(sim, p, q, g) { if (p.z.doble) { g.kx *= 1.6; g.ky *= 1.3; g.fuerza = 1.5; p.z.doble = 0; } },
  cargado(sim, p, btn, lv) {
    const m = cuerpo(p), q = sim.players.get(p.z.parche), ok = q && q.st === 0 && Math.hypot(q.x - p.x, q.y - p.y) < 350; p.z.parche = 0;
    if (ok) { sim.cab(p, 'descarga', { q: q.id }); sim.pega(p, q, (46 + 40 * lv) * m, p.face * (320 + 260 * lv), -340); return; }
    sim.cab(p, 'chispazo'); sim.area(p, p.x + p.face * 50, p.y - 48, 54, (30 + 24 * lv) * m, 300, -240);
  },
  especial(sim, p) {
    sim.cab(p, 'selfi'); for (const q of sim.foes(p)) { const dx = p.x - q.x; if (Math.abs(dx) > 340 || Math.abs(q.y - p.y) > 140 || q.face !== (Math.sign(dx) || q.face)) continue; if (Math.abs(dx) < 110) sim.pega(p, q, 10, -Math.sign(dx) * 20, -10); q.inv = 0; sim.aturde(p, q, 0.6, 'selfi'); }
    p.z.mira = 1; luego(sim, p, 0.12, () => { sim.clava(p, 0.5); sim.cab(p, 'mira'); });
  },
  super(sim, p) {
    const q = cerca(sim, p, 125, 90), m = cuerpo(p); sim.cab(p, 'sesion', { q: q?.id || 0 });
    if (!q) { sim.area(p, p.x + p.face * 40, p.y - 44, 60, 26 * m, 300, -240); falla(sim, p); return; }
    let n = 0; p.arm = 1.4;
    sim.agarra(p, q, 1.28, t => { const k = Math.floor(t * 4); if (k > n) { n = k; sim.pega(p, q, 15 * m, 0, -1, G); sim.cab(p, 'tiempo', { n, q: q.id }); } return [p.x + p.face * 46, p.y - 14]; }, () => { sim.pega(p, q, 58 * m, p.face * 680, -460, G); sim.cab(p, 'foto', { q: q.id }); });
  },
};

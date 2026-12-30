import { GESTO } from '../config.js';
import { R, cuerpo, dura, cerca, falla, G } from './util.js';
// El que no derrama una gota: baila, atrae y bebe sin parar de moverse.
export default {
  frase: '¡Azúcar!', arma: 'Patada de salsa',
  nombres: { cargado: 'Vuelta y media', especial: '¡Azúcar!', super: 'Rueda de casino' },
  desc: 'Atrae al rival girando y su onda de ritmo le obliga a bailar un segundo',
  normal: [{ d: 0.8, cd: 0.8, a: 88, k: 0.7 }, { d: 0.8, cd: 0.8, a: 88, k: 0.7 }, { d: 1.3, cd: 1.05, a: 100, k: 1.2 }],
  cpu: { esp: [0, 118], sup: [0, 230], car: [0, 145] },
  trago: { nombre: 'Cerveza en marcha', cuenta: ['cerveza', 'cervezas'], anda: true, hace(sim, p) { sim.ritmo(p, 1.22, 5); } },
  pega(sim, p, q, g) { if (p.tr > 0) g.dmg *= 1.18; },
  duele(sim, p, q, g) { if (p.tr > 0 && g.dmg > GESTO.fuerte && !(p.arm > 0)) { p.tr = 0; p.vt = 0; p.vm = 1; p.z.baja = 1; sim.cab(p, 'derrama'); } },
  tic(sim, p) { if (p.z.baja && p.stun <= 0 && p.gr) { p.z.baja = 0; sim.clava(p, 0.5); } },
  cargado(sim, p, btn, lv) {
    const m = cuerpo(p); sim.cab(p, 'gira', { lv: R(lv * 100) / 100 }); p.arm = 0.3;
    dura(sim, p, 0.26, () => { for (const q of sim.foes(p)) { const dx = p.x - q.x; if (Math.abs(dx) < 175 && Math.abs(q.y - p.y) < 100 && q.inv <= 0 && q.dash <= 0 && !sim.cubre(p, q)) { q.vx = dx * 7; q.stun = Math.max(q.stun, 0.08); } } }, () => sim.area(p, p.x, p.y - 44, 88, (42 + 36 * lv) * m, 440 + 180 * lv, -380));
  },
  especial(sim, p) { sim.ev('ritmo', { x: R(p.x), y: R(p.y - 44) }); for (const q of sim.foes(p)) if (Math.hypot(q.x - p.x, q.y - p.y) < 142) { sim.pega(p, q, 15, Math.sign(q.x - p.x) * 20, -10); q.inv = 0; sim.aturde(p, q, 1, 'baile'); } },
  super(sim, p) {
    const q = cerca(sim, p, 260, 170), m = cuerpo(p); sim.cab(p, 'rueda', { q: q?.id || 0 });
    if (!q) { sim.area(p, p.x, p.y - 44, 90, 26 * m, 300, -260); falla(sim, p); return; }
    p.arm = 1.3; const x = q.x, y = q.y; let n = 0;
    sim.agarra(p, q, 1.15, t => { const k = Math.floor(t * 5); if (k > n) { n = k; sim.pega(p, q, 11 * m, 0, -1, G); } return [x, y]; }, () => { sim.pega(p, q, 60 * m, p.face * 620, -480, G); sim.ev('confeti', { x: R(q.x), y: R(q.y - 40) }); });
  },
};

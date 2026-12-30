import { GESTO, TICK } from '../config.js';
import { R, cuerpo, lejos, luego, pasa, rompe, frente, cura } from './util.js';
// El dentista de guardia: nunca se sabe qué va a sacar, ni si seguirá despierto.
export default {
  frase: 'Notarás una pequeña presión.', arma: 'Espejo y sonda',
  nombres: { cargado: 'Anestesia', especial: 'Lo que pille', super: 'Siesta' },
  desc: 'Tira lo que pilla en la consulta: dentadura que muerde, pasta que resbala o el torno',
  normal: [{ d: 0.72, cd: 0.7, a: 100, k: 0.4 }, { d: 0.72, cd: 0.7, a: 100, k: 0.4 }, { d: 1.35, cd: 1.1, a: 106, k: 1.15 }],
  cpu: { esp: [70, 420], sup: [0, 200], car: [0, 110] },
  trago: { nombre: 'Copa', cuenta: ['copa', 'copas'], n: 2, hace(sim, p) { p.z.copas = (p.z.copas || 0) + 1; if (p.z.copas > 1) { p.z.copas = 0; p.tr = 0; sim.clava(p, 2); sim.cab(p, 'ronca'); cura(sim, p, 14); } } },
  estado: p => (p.z.siesta > 0 ? 1 : 0),
  pega(sim, p, q, g) { if (p.tr > 0) g.dmg *= 1.25; },
  duele(sim, p, q, g) { if (g.dmg > GESTO.fuerte && sim.tick > (p.z.crem || 0) && !(p.arm > 0)) { p.z.crem = sim.tick + 12 * TICK; p.z.baja = 1; sim.cab(p, 'cremallera'); } },
  tic(sim, p) { if (p.z.siesta > 0) p.z.siesta--; if (p.z.baja && p.stun <= 0 && p.gr) { p.z.baja = 0; sim.clava(p, 0.5); sim.cab(p, 'sube'); } },
  cargado(sim, p, btn, lv) { sim.cab(p, 'jeringa', { lv: R(lv * 100) / 100 }); luego(sim, p, 0.08, () => { for (const q of frente(sim, p, 124, 84)) { sim.pega(p, q, (42 + 36 * lv) * cuerpo(p), p.face * (360 + 200 * lv), -240); if (q.st === 0 && q.stun > 0) { q.flojo = 3; sim.ev('aturde', { p: q.id, k: 'dormida', s: 3 }); } } }); },
  especial(sim, p, btn) {
    const f = p.face, r = sim.rng(), m = lejos(p), up = !!(btn & 4), x = p.x + f * 26, y = p.y - 50;
    if (r < 0.36) {
      const s = sim.shoot('dentadura', x, y, f * 520, up ? -620 : -200, { own: p.id, r: 14, g: 900, life: 2.2, e: 1.2 });
      s.toca = (q, _, o) => { if (s.quieto) return; s.quieto = true; s.fijo = true; s.life = 1.6; let n = 0; s.tic = () => { if (!sim.vivo(q) || !sim.vivo(o)) { s.dead = true; return; } s.x = q.x; s.y = q.y - 44; if (n++ % 24 === 0) sim.pega(o, q, 9 * m, 0, -30, { multi: true }); }; };
    } else if (r < 0.68) {
      const s = sim.shoot('pasta', x, y, f * 430, up ? -560 : -200, { own: p.id, r: 14, g: 1400, life: 5 }), da = pasa(sim, 26 * m, 260, -200); s.toca = (q, _, o) => { if (!s.quieto) da(q, s, o); };
      s.posa = (_, w) => { s.k = 'charco'; s.quieto = true; s.fijo = true; s.vx = 0; s.y = w.y; s.life = 4; s.tic = () => { const o = sim.players.get(s.own); if (o) for (const q of sim.foes(o)) if (q.gr && Math.abs(q.x - s.x) < 74 && Math.abs(q.y - s.y) < 14) { q.res = 0.35; if (Math.abs(q.vx) > 180 && sim.tick > (q.noRes || 0)) { q.noRes = sim.tick + 2 * TICK; sim.aturde(o, q, 0.45, 'resbala'); q.vx = Math.sign(q.vx || 1) * 260; } } }; };
    } else { const s = sim.shoot('torno', x, y, f * 780, up ? -460 : 0, { own: p.id, r: 14, life: 1 }); s.toca = pasa(sim, 34 * m, 340, -220); }
  },
  super(sim, p) {
    const m = cuerpo(p); p.inv = 2.05; p.z.siesta = 2 * TICK; sim.ritmo(p, 1.15, 2); sim.cab(p, 'siesta');
    for (let i = 1; i < 6; i++) sim.after(i * 0.32, () => { if (sim.vivo(p) && p.z.siesta > 0) sim.con({ multi: true }, () => sim.area(p, p.x, p.y - 44, 66, 9 * m, 90, -60)); });
    sim.after(2, () => { if (!sim.vivo(p)) return; const f = p.face; sim.cab(p, 'despierta'); sim.area(p, p.x + f * 74, p.y - 50, 104, 72 * m, 700, -400); });
  },
};

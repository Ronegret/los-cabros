import { CARGA_MIN, TICK } from '../config.js';
import { R, cuerpo, dura, pasa, rompe, F } from './util.js';
// El señor de los gatos: aguanta detrás del escudo y manda a los gatos.
function gato(sim, p, dx = 0) {
  const f = p.face, x = p.x + f * (28 + dx), y = p.y - 50, r = sim.rng(), m = cuerpo(p);
  if (r < 0.2) { sim.shoot('gatopasa', x, p.y - 18, f * 90, 0, { own: p.id, r: 16, g: 1500, life: 2.4, roll: true, fijo: true, toca() {} }); sim.ev('say', { p: p.id, s: 'Michi, por favor.' }); return; }
  if (r < 0.52) { sim.shoot('gato', x, y, f * 430, -140, { own: p.id, dmg: 32 * m, homing: 5.5, r: 18, life: 2.4 }); return; }
  if (r < 0.78) { const s = sim.shoot('gatonegro', x, y, f * 470, -120, { own: p.id, homing: 6, r: 17, life: 2.2 }); s.toca = rompe(sim, 24 * m, 200, -160, q => { if (sim.tick > (q.ciegoT || 0)) { q.ciegoT = sim.tick + 3 * TICK; sim.ev('cabro', { p: p.id, k: 'ciega', q: q.id, x: R(q.x), y: R(q.y) }); } }); return; }
  const s = sim.shoot('gatogordo', x + f * 34, y, f * 60, -120, { own: p.id, r: 26, g: 1500, life: 3.4, hp: 30, fijo: true, suyo: true }), da = pasa(sim, 26 * m, 380, -260);
  s.toca = (q, _, o) => { if (!s.quieto) da(q, s, o); };
  s.posa = (_, w) => { s.y = w.y - 24; s.vx = s.vy = 0; s.quieto = true; s.tic = () => {
    if (s.hp <= 0) { s.dead = true; sim.ev('crash', { k: s.k, x: R(s.x), y: R(s.y) }); return; }
    const o = sim.players.get(s.own); if (o) for (const q of sim.foes(o)) if (Math.abs(q.y - s.y - 24) < 56 && Math.abs(q.x - s.x) < 44) { const d = Math.sign(q.x - s.x) || 1; q.x = s.x + d * 44; if (q.vx * d < 0) q.vx = 0; }
  }; };
}
const suelta = (sim, p) => { gato(sim, p); if (p.tr > 0) sim.after(0.16, () => sim.vivo(p) && gato(sim, p, 12)); };
export default {
  frase: 'Michi dice que no.', arma: 'Gato',
  nombres: { cargado: '¡Escudazo!', especial: '¡A por él, Michi!', super: 'Los otros siete' },
  desc: 'Suelta un gato distinto cada vez y embiste con su escudo, que aguanta los golpes de frente',
  normal: [{ d: 0.9, a: 80 }, { d: 1.1, a: 94, k: 1.1 }],
  cpu: { esp: [80, 560], sup: [0, 520], car: [0, 230] },
  trago: { nombre: 'Cerveza', cuenta: ['cerveza', 'cervezas'] },
  recibe(sim, p, q, g) { if (p.chg > CARGA_MIN && !sim.op?.agarre && p.ki > 6 && (sim.op ? Math.sign(q.x - p.x) : -Math.sign(g.kx)) === p.face) { p.ki -= 6; p.inv = 0.12; sim.cab(p, 'para'); return false; } },
  mueve(p, lv) { if (lv > 0) p.dash = 0.16 + 0.16 * lv; },
  cargado(sim, p, btn, lv) {
    const f = p.face, da = {}; sim.cab(p, 'escudo', { lv: R(lv * 100) / 100 });
    dura(sim, p, 0.24 + 0.16 * lv, () => { for (const q of sim.foes(p)) if (!da[q.id] && (q.x - p.x) * f > -30 && Math.abs(q.x - p.x) < 62 && Math.abs(q.y - p.y) < 84) { da[q.id] = 1; sim.pega(p, q, (40 + 34 * lv) * cuerpo(p), f * (560 + 260 * lv), -280); } });
  },
  especial: suelta,
  super(sim, p) {
    const f = p.face, y0 = p.y, m = cuerpo(p); sim.clava(p, 1.1); sim.cab(p, 'siete');
    for (let i = 0; i < 7; i++) sim.after(0.1 + i * 0.13, () => { if (!sim.vivo(p)) return; const s = sim.shoot(['gato', 'gatonegro', 'gatopasa'][i % 3], p.x - f * 230, y0 - 24 - (i % 3) * 26, f * 660, 0, { own: p.id, r: 20, life: 1.5, libre: true, fijo: true }); s.toca = pasa(sim, 10 * m, 60, -90, F); });
    sim.after(1.05, () => { if (!sim.vivo(p)) return; const s = sim.shoot('pata', p.x - f * 260, y0 - 74, f * 1250, 0, { own: p.id, r: 74, life: 1.1, libre: true, fijo: true }); s.toca = pasa(sim, 50 * m, 620, -440); });
  },
};

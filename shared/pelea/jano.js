import { DT, TICK } from '../config.js';
import { R, lejos, luego, pasa, F } from './util.js';
// El de «ha entrado»: pelotas. La viva es de quien le dé el último golpe.
const vuelve = p => (p.z.clara > 0 ? (p.z.clara--, { boom: true, life: 2.2 }) : {});
export default {
  frase: '¡Ha entrado!', arma: 'Raqueta',
  nombres: { cargado: '¡Saque!', especial: 'Pelota viva', super: 'Punto de partido' },
  desc: 'Una pelota viva rebota por todo el escenario y cualquiera puede devolverla, cada vez más rápida',
  normal: [{ d: 0.9, a: 98, k: 0.9 }, { d: 0.9, a: 98, k: 0.9 }, { d: 1.3, a: 98, cd: 1.15, k: 1.15 }],
  cpu: { esp: [80, 600], sup: [80, 600], car: [120, 620] },
  trago: { nombre: 'Clara', cuenta: ['clara', 'claras'], hace(sim, p) { p.z.clara = 3; } },
  cargado(sim, p, btn, lv) {
    const f = p.face, v = 700 + 600 * lv, up = !!(btn & 4), e = vuelve(p), s = sim.shoot(lv > 0.9 ? 'pelotafuego' : 'pelota', p.x + f * 30, p.y - 62, f * v * (up ? 0.75 : 1), up ? -v * 0.55 : 40, { own: p.id, r: 12, g: e.boom ? 0 : 140, life: 1.7, rebote: 2, ...e });
    s.toca = pasa(sim, (40 + 34 * lv) * lejos(p), 380 + 160 * lv, -280); sim.cab(p, 'saque', { lv: R(lv * 100) / 100 });
  },
  especial(sim, p, btn) {
    for (const s of sim.shots) if (s.viva === p.id) s.dead = true;
    const f = p.face, L = sim.level, duel = sim.live === undefined, [a, b] = duel ? sim.bounds() : [30, L.width - 30], base = L.solids[0].y;
    const s = sim.shoot('pelotaviva', p.x + f * 32, p.y - 60, f * 620, btn & 4 ? -420 : -120, { own: p.id, r: 13, g: 520, life: 6, rebote: 999, fijo: true, suyo: true, viva: p.id }); s.dt = 0;
    s.tic = () => {
      if ((s.x < a && s.vx < 0) || (s.x > b && s.vx > 0)) { s.vx *= -1; s.dt = Math.max(s.dt, 0.1); } if (s.y < 30 && s.vy < 0) s.vy *= -1;
      if (!duel && s.y > base + 90) { s.vy = -980; } // el foso también la devuelve
      s.dt += DT; const o = sim.players.get(s.own); if (!o || o.st) return;
      if (s.dt > 0.7 && Math.abs(o.x - s.x) < 26 && Math.abs(o.y - 40 - s.y) < 46) { s.dt = 0; if (sim.hurt(o, 14, Math.sign(s.vx))) { s.vx *= -0.8; sim.cab(o, 'propia'); } }
    };
    s.toca = (q, _, o) => { if (sim.tick < (s.des || 0)) return; const v = Math.hypot(s.vx, s.vy); s.des = sim.tick + 0.3 * TICK; sim.pega(o, q, Math.min(46, 25 * v / 620) * lejos(o), Math.sign(s.vx) * 330, -260); s.vx *= -0.85; s.vy = -260; };
    s.raqueta = (q, up) => { const v = Math.min(1500, Math.max(620, Math.abs(s.vx)) * 1.15); s.own = q.id; s.dt = 0; s.des = 0; s.life = Math.max(s.life, 2); s.vx = q.face * v * (up ? 0.7 : 1); s.vy = up ? -520 : -90; sim.ev('parry', { p: q.id, x: R(s.x), y: R(s.y) }); };
  },
  super(sim, p) {
    const f = p.face, m = lejos(p); sim.clava(p, 1.5); p.arm = 1.5; sim.cab(p, 'maquina');
    for (let i = 0; i < 8; i++) luego(sim, p, 0.15 + i * 0.13, () => { const s = sim.shoot('pelota', p.x + f * 46, p.y - 40, f * 940, (i % 3 - 1) * 90, { own: p.id, r: 13, life: 0.9 }); s.toca = pasa(sim, 9 * m, 60, -50, F); });
    luego(sim, p, 1.4, () => { const s = sim.shoot('pelotafuego', p.x + f * 30, p.y - 48, f * 1600, 0, { own: p.id, r: 24, life: 1, libre: true, fijo: true, e: 1.6 }); s.toca = pasa(sim, 54 * m, 640, -380); sim.cab(p, 'saque', { lv: 1 }); });
  },
};

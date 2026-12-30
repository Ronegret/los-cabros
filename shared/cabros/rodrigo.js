import { CHARACTERS } from '../config.js';

// Barril gran reserva: rueda arrollando a todos; el primer golpe lo agrieta y revienta poco después.
export default {
  carga: { nombre: 'Barril gran reserva', desc: 'Un barrilón que arrolla y revienta en espuma', t: 1, freno: 0.4 },
  vuelo: { n: 2, vy: 590, vx: 150, flota: 0.45, cae: 200 },
  // Lo lanza con todo el cuerpo: retrocede un paso
  paso(p, lv, btn) { p.vx = -p.face * (70 + 150 * lv); },
  lanza(sim, p, btn, lv) {
    const m = CHARACTERS[p.ch].melee, up = !!(btn & 4), f = p.face, R = 24 + 18 * lv;
    const s = sim.shoot('granreserva', p.x + f * 34, p.y - 62, f * (400 + 60 * lv), up ? -640 : -120, {
      own: p.id, dmg: (10 + 10 * lv) * m, r: R, g: 1500, roll: true, pierce: true, hits: {}, life: 1.35, splash: 110 + 60 * lv, e: Math.round((0.75 + 0.6 * lv) * 100) / 100,
    });
    const boom = (17 + 33 * lv) * m, aviso = k => sim.ev('cabro', { p: p.id, k, x: Math.round(s.x), y: Math.round(s.y), r: Math.round(R), f: s.vx < 0 ? -1 : 1 });
    let n = 0, roto = false;
    const vigila = () => {
      if (!sim.shots.includes(s)) { aviso('espuma'); return; }
      if (!roto && Object.keys(s.hits).length) { roto = true; s.life = Math.min(s.life, 0.26); aviso('grieta'); }
      if (s.life < 0.034) s.dmg = boom; // el último tic es la explosión
      if (++n % 7 === 0 && s.vy === 0) aviso('rastro');
      sim.after(0, vigila);
    };
    sim.after(0, vigila);
  },
};

import { special } from '../specials.js';

export default {
  carga: { nombre: 'Carga', desc: 'Su especial, más fuerte', t: 0.9, freno: 0.5 },
  vuelo: { n: 2, vy: 520, vx: 120, flota: 0.6, cae: 150 },
  lanza(sim, p, btn, lv) { special(sim, p, btn, 1 + 0.8 * lv); },
};

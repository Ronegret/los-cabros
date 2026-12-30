import { CHARACTERS, DT } from '../config.js';

const PASO = 0.07; // segundos entre nota y nota
const VIRA = 13; // tics de cada media onda

// Nota que sube y baja: la «gravedad» cambia de signo en cada media onda
function onda(sim, p, k, x, y, vx, vy, v, o) {
  const s = sim.shoot(k, x, y, vx, vy - v, { own: p.id, pierce: true, hits: {}, g: 2 * v / (VIRA * DT), ...o });
  const vira = () => { if (s.dead) return; if (s.own !== p.id) { s.g = 0; return; } s.g = -s.g; sim.after(VIRA * DT, vira); }; // devuelta por un rival: sigue recta
  sim.after(VIRA * DT, vira);
}

export default {
  carga: { nombre: 'Ranchera del alma', desc: 'Ráfaga de notas que ondulan y atraviesan. A tope, remata una gigante', t: 0.95, freno: 0.55 },
  vuelo: { n: 2, vy: 500, vx: 110, flota: 1.15, cae: 115 },
  // La ranchera le echa un poco hacia atrás
  paso(p, lv) { p.vx -= p.face * 130 * lv; },
  lanza(sim, p, btn, lv) {
    const alc = CHARACTERS[p.ch].range, f = p.face, up = !!(btn & 4), llena = lv >= 1, n = llena ? 7 : 4 + Math.floor(lv * 3), peq = llena ? 6 : n;
    const dmg = (49 + 5 * lv) * alc / peq; // el total se reparte: de cerca entran todas
    for (let i = 0; i < n; i++) sim.after(i * PASO + (i === 6 ? 0.1 : 0), () => {
      if (!sim.players.has(p.id) || p.st !== 0) return;
      const fin = i === 6, x = p.x + f * (fin ? 34 : 28), y = p.y - (fin ? 56 : 46), vx = f * (up ? 410 : fin ? 520 : 580), vy = up ? -430 : 0;
      if (fin) onda(sim, p, 'ranchera', x, y, vx, vy, 150, { dmg: 20 * alc, r: 30, life: 1.3 });
      else onda(sim, p, 'nota', x, y, vx, vy, i % 2 ? -400 : 400, { dmg, r: 15, life: 0.95 + lv * 0.2, e: 0.85 + lv * 0.15 });
      sim.ev('cabro', { p: p.id, k: fin ? 'remate' : 'nota', x: Math.round(x), y: Math.round(y) });
    });
  },
};

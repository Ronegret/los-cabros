import { ENEMIES } from '../config.js';

const R = Math.round, PASO = 1 / 60;
// Distancia de un punto a una caja apoyada en (x, y)
const lejos = (s, x, y, w, h) => Math.hypot(Math.max(0, Math.abs(x - s.x) - w / 2), Math.max(0, Math.abs(y - h / 2 - s.y) - h / 2));

// El cohete no golpea de contacto: revienta en palmera al acercarse a alguien, al chocar o al acabarse la mecha
function mecha(sim, s, o) {
  const p = sim.players.get(s.own); // si alguien lo devuelve, la palmera es suya
  if (!p || s.y > 1000) { s.dead = true; return; }
  const cerca = s.t >= o.mecha || sim.enemies.some(e => !e.dead && lejos(s, e.x, e.y, ENEMIES[e.k].w, ENEMIES[e.k].h) < 32) || sim.foes(p).some(q => lejos(s, q.x, q.y, 34, 74) < 32);
  if (!s.dead && !cerca) { sim.after(PASO, () => mecha(sim, s, o)); return; }
  s.dead = true;
  sim.ev('cabro', { p: p.id, k: 'palmera', x: R(s.x), y: R(s.y), r: o.radio, c: o.c, u: o.fin ? 1 : 0 });
  // Las primeras sujetan al rival y la última lo manda lejos
  sim.area(p, s.x, s.y, o.radio, o.dmg, o.fin ? 430 : 70, o.fin ? -440 : -130);
}

export default {
  carga: { nombre: 'Fuegos artificiales', desc: 'Agita la coctelera y suelta de 2 a 5 cohetes de feria', t: 0.95, freno: 0.6 },
  vuelo: { n: 2, vy: 500, vx: 130, flota: 1.2, cae: 115 },
  lanza(sim, p, btn, lv) {
    const n = 2 + Math.floor(lv * 3 + 0.01), up = !!(btn & 4), f = p.face, base = (30 + 46 * lv) / (n + 0.6);
    for (let i = 0; i < n; i++) sim.after(i * 0.13, () => {
      if (!sim.players.has(p.id) || p.st !== 0) return;
      const fin = i === n - 1, q = fin ? 0.5 : (i % 2 ? 1 : 0) + (i > 1 ? (i % 2 ? -0.25 : 0.25) : 0); // abanico: corto, largo, corto... y el último al centro
      const x = p.x + f * 28, y = p.y - 62, hits = {};
      for (const e of sim.enemies) hits[e.id] = 1;
      for (const r of sim.players.values()) hits['p' + r.id] = 1;
      const s = sim.shoot('misil', x, y, f * (up ? 60 + q * 170 : 330 + q * 210), up ? -860 - q * 60 : -300 + q * 40, { own: p.id, g: 1100, r: 9, life: 2, dmg: 6, pierce: true, hits, e: fin ? 0.85 + 0.35 * lv : 0.8 });
      sim.ev('cabro', { p: p.id, k: 'sale', x: R(x), y: R(y), s: s.id, c: i, u: up ? 1 : 0 });
      sim.after(PASO, () => mecha(sim, s, { dmg: base * (fin ? 1.6 : 1), radio: fin ? R(88 + 42 * lv) : 74, fin, c: i, mecha: up ? 0.6 + q * 0.12 : 0.9 }));
    });
  },
};

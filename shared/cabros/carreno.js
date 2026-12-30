import { CHARACTERS, DT } from '../config.js';

// «Drop final»: de 1 a 3 ondas viajeras que crecen, atraviesan y barren proyectiles. Las primeras marcan el ritmo; la última es el drop y manda lejísimos.
const ONDAS = lv => lv < 0.34 ? 1 : lv < 0.85 ? 2 : 3;
const VEL = 680, R0 = 26;

function onda(sim, p, f, up, dmg, empuje, r1, ultima) {
  const vx = f * VEL * (up ? 0.72 : 1), vy = up ? -VEL * 0.7 : 0;
  const s = sim.shoot('drop', p.x + f * 34, p.y - 46, vx, vy, { own: p.id, dmg, r: R0, life: 0.72, pierce: true, hits: {}, e: 0.5 });
  sim.ev('cabro', { p: p.id, k: 'onda', x: Math.round(s.x), y: Math.round(s.y), f, u: ultima ? 1 : 0 });
  let dados = 0, t = 0, tic = 0;
  const vive = () => {
    if (!sim.shots.includes(s) || !sim.players.has(p.id)) return;
    t += DT;
    s.r = R0 + (r1 - R0) * Math.min(1, t / 0.5);
    // Eco: el dibujo del frente de onda, que crece con el golpe real
    if (tic++ % 4 === 0) sim.ev('cabro', { p: p.id, k: 'eco', x: Math.round(s.x), y: Math.round(s.y), r: Math.round(s.r), f, a: up ? 1 : 0, u: ultima ? 1 : 0 });
    // Empujón extra a quien acaba de tocar, sin repetir el daño
    const n = Object.keys(s.hits).length;
    if (n > dados) {
      dados = n; sim.area(p, s.x - f * 40, s.y, s.r + 50, 0, empuje, ultima ? -430 : -90);
      if (ultima) sim.ev('cabro', { p: p.id, k: 'golpe', x: Math.round(s.x + f * 20), y: Math.round(s.y) });
    }
    // Barrido: los proyectiles rivales se van con la onda (los de los compañeros no)
    for (const q of sim.shots) {
      if (q.own === p.id || q.k === 'drop' || q.beam || q.ground || q.zone || (!sim.pvp && sim.players.has(q.own))) continue;
      if (Math.hypot(q.x - s.x, q.y - s.y) > s.r + 34) continue;
      q.own = p.id; q.vx = f * Math.max(760, Math.abs(q.vx)); q.vy = up ? -420 : -60; q.homing = 0; q.life = 1.4; if (q.hits) q.hits = {};
    }
    sim.after(DT, vive);
  };
  sim.after(DT, vive);
}

export default {
  carga: { nombre: 'Drop final', desc: 'Aguanta la respiración y suelta hasta tres ondas que barren la pista', t: 1, freno: 0.35 },
  vuelo: { n: 2, vy: 590, vx: 90, flota: 0.45, cae: 200 },
  // Retroceso del berrido
  paso(p, lv) { p.vx = -p.face * (90 + 190 * lv); },
  lanza(sim, p, btn, lv) {
    const c = CHARACTERS[p.ch], n = ONDAS(lv), f = p.face, up = !!(btn & 4), total = (28 + 35 * lv) * c.range;
    const peso = [[1], [0.4, 0.6], [0.25, 0.3, 0.45]][n - 1];
    peso.forEach((w, i) => {
      const u = i === n - 1, va = () => onda(sim, p, f, up, total * w, u ? 760 + 640 * lv : 140, 44 + 14 * i + 16 * lv, u);
      if (i) sim.after(i * 0.14, () => { if (sim.players.has(p.id) && p.st === 0) va(); }); else va();
    });
  },
};

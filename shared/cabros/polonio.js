import { CHARACTERS, ENEMIES, DT } from '../config.js';

// A quién alcanza un golpe circular en x, y con radio r. Devuelve las claves que usan los proyectiles en «hits».
const dentro = (sim, p, x, y, r) => {
  const hits = {}, toca = (o, w, h) => Math.hypot(Math.max(0, Math.abs(o.x - x) - w / 2), Math.max(0, Math.abs(o.y - h / 2 - y) - h / 2)) < r;
  for (const e of sim.enemies) if (!e.dead && e.k !== 'caja' && toca(e, ENEMIES[e.k].w, ENEMIES[e.k].h)) hits[e.id] = 1;
  for (const q of sim.foes(p)) if (q.inv <= 0 && q.dash <= 0 && toca(q, 34, 74)) hits['p' + q.id] = 1;
  return hits;
};

// Un solo puñetazo: recto manda lejos, apuntando arriba es un gancho. A carga llena empuja además un remolino de aire.
function golpea(sim, p, lv, up) {
  const f = p.face, x = p.x + f * 44, y = p.y - 48, r = 46 + 10 * lv, dmg = (28 + 46 * lv) * CHARACTERS[p.ch].melee, hits = dentro(sim, p, x, y, r);
  sim.area(p, x, y, r, dmg, up ? 260 : 480 + 460 * lv, up ? -560 - 340 * lv : -260 - 140 * lv);
  if (lv >= 1) sim.shoot('aire', x + f * 30, y, f * (up ? 380 : 640), up ? -520 : 0, { own: p.id, dmg: 26, r: 26, life: 0.34, pierce: true, hits });
  sim.ev('cabro', { p: p.id, k: 'puno', x: Math.round(p.x + f * 66), y: Math.round(y), f, up: up ? 1 : 0, lv: Math.round(lv * 100) / 100, n: Object.keys(hits).length });
}

export default {
  carga: { nombre: 'Puño del Caribe', desc: 'Un paso de baile y un puñetazo tremendo. Con más carga, más lejos', t: 0.95, freno: 0.4 },
  vuelo: { n: 2, vy: 450, vx: 240, flota: 0.4, cae: 210 },
  // El paso largo: intocable mientras avanza, igual que en su especial
  paso(p, lv) { p.dash = 0.16 + 0.16 * lv; },
  lanza(sim, p, btn, lv) {
    let t = 0;
    const sigue = () => {
      if (!sim.players.has(p.id) || p.st !== 0 || p.stun > 0) return;
      t++;
      // Se planta delante del primero que pilla
      if (p.dash > 0 && Object.keys(dentro(sim, p, p.x + p.face * 34, p.y - 44, 24)).length) { p.dash = 0; p.vx = p.face * 60; }
      if (p.dash > 0 || t < 5) sim.after(DT, sigue); else golpea(sim, p, lv, !!(btn & 4));
    };
    sim.after(DT, sigue);
  },
};

import { CHARACTERS, DT } from './config.js';

// Especiales de los 12 personajes. Valen en los tres modos: golpean a enemigos y a quien diga sim.foes().
export function special(sim, p, btn, mul = 1) {
  const c = CHARACTERS[p.ch], f = p.face, y = p.y - 44, up = !!(btn & 4), o = (dmg, x) => ({ own: p.id, dmg: dmg * mul, ...x });
  switch (c.spec.k) {
    case 'barril': sim.shoot('barril', p.x + f * 30, y - 16, f * 470, up ? -620 : -160, o(38 * c.melee, { g: 1500, r: 20, splash: 98, life: 1.9, roll: true })); break;
    case 'panzazo': break; // el golpe llega al caer (slam)
    case 'nota': for (const a of [-0.28, 0, 0.28]) sim.shoot('nota', p.x + f * 26, y, Math.cos(a) * f * 560, Math.sin(a) * 560 - (up ? 260 : 0), o(13 * c.range, { r: 16, life: 1.1, pierce: true, hits: {} })); break;
    case 'bachata': p.rush = 0.36; p.rushN = 0; p.rushDmg = 11 * c.melee * mul; p.rushR = 58; break;
    case 'taladro': p.rush = 0.42; p.rushN = 0; p.rushDmg = 10 * c.melee * mul; p.rushR = 52; break;
    case 'molotov': sim.shoot('molotov', p.x + f * 20, y - 8, f * (up ? 300 : 500), up ? -760 : -300, o(24 * c.range, { g: 1400, r: 13, splash: 70, fire: true })); break;
    case 'batido':
      for (const q of sim.pvp ? [p] : sim.alive()) if (q === p || Math.hypot(q.x - p.x, q.y - p.y) < 260) { sim.heal(q, q === p ? 22 : 28); sim.ev('cura', { p: q.id }); }
      sim.area(p, p.x, y, 84, 12 * mul, 300, -240); break;
    case 'megafono': {
      const x = p.x + f * 105;
      sim.area(p, x, y, 92, 22 * mul, 760, -300); sim.ev('cono', { p: p.id, f });
      for (const s of sim.shots) if (s.own !== p.id && !s.beam && !s.ground && !s.zone && Math.hypot(s.x - x, s.y - y) < 130) { s.own = p.id; s.vx = f * Math.max(640, Math.abs(s.vx)); s.vy = -80; s.homing = 0; s.dmg *= 1.5; s.life = 2; }
      break;
    }
    case 'confeti': sim.area(p, p.x, y, 138, 30 * mul, 430, -430); sim.ev('confeti', { x: Math.round(p.x), y: Math.round(y) }); break;
    case 'gato': sim.shoot('gato', p.x + f * 28, y - 6, f * 430, -140, o(32, { homing: 5.5, r: 18, life: 2.4 })); break;
    case 'pelota': sim.shoot('pelota', p.x + f * 30, y - 12, f * 960, up ? -520 : 60, o(27 * c.range, { r: 11, g: 500, life: 2.2, rebote: 4 })); break;
    case 'azucar': sim.area(p, p.x, y, 125, 16 * mul, 160, -160, 1.3); sim.ev('ritmo', { x: Math.round(p.x), y: Math.round(y) }); break;
  }
}

// Impacto del panzazo al tocar el suelo
export function slam(sim, p) { sim.area(p, p.x, p.y - 20, 118, 40 * CHARACTERS[p.ch].melee, 380, -520); sim.ev('slam', { x: Math.round(p.x), y: Math.round(p.y) }); }

// Embestidas de varios golpes: uno cada 6 tics mientras duran
export function rush(sim, p) {
  p.rush -= DT;
  p.rushN = (p.rushN || 0) + 1;
  if (p.rushN % 6 === 1) sim.area(p, p.x + p.face * 14, p.y - 44, p.rushR, p.rushDmg, 150, CHARACTERS[p.ch].spec.k === 'taladro' ? -420 : -150);
}

// Súper: con la barra llena, W + especial. Ráfaga del propio especial con onda expansiva de salida.
export function hyper(sim, p, btn) {
  sim.area(p, p.x, p.y - 44, 110, 14, 320, -260);
  p.inv = Math.max(p.inv, 0.9);
  const k = CHARACTERS[p.ch].spec.k, one = k === 'bachata' || k === 'taladro' || k === 'panzazo';
  if (one) { special(sim, p, 0, 1.6); if (k !== 'panzazo') { p.rush += 0.3; p.rushR += 36; } else sim.after(0.7, () => sim.players.has(p.id) && p.st === 0 && sim.explode(p.x, p.y - 20, 170, 40, p.id)); return; }
  for (let i = 0; i < 4; i++) sim.after(i * 0.16, () => { if (sim.players.has(p.id) && p.st === 0) special(sim, p, i % 2 ? 4 : 0, 0.85); });
}

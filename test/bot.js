import { BTN } from '../shared/config.js';
import { ENEMIES } from '../shared/config.js';
// Bot sencillo: corre a la derecha, salta fosos y muros y pega a lo que tenga delante.
export function botInput(sim, p) {
  const L = sim.level, on = (x, y) => L.solids.some(s => !s.hazard && x >= s.x && x <= s.x + s.w && s.y >= y - 4 && s.y <= y + 190);
  let b = 0, jump = false;
  const boss = sim.enemies.find(e => ENEMIES[e.k].boss);
  if (boss) {
    const dx = boss.x - p.x, danger = sim.shots.some(s => !s.own && Math.abs(s.x - p.x) < 130) || boss.s === 'furgo' && Math.abs(dx) < 260;
    if (Math.abs(dx) > 190) b |= dx > 0 ? BTN.R : BTN.L; else if (Math.abs(dx) < 110) b |= dx > 0 ? BTN.L : BTN.R; else if (Math.sign(dx) !== p.face) b |= dx > 0 ? BTN.R : BTN.L;
    if (Math.abs(dx) < 260) b |= BTN.ATK;
    jump = danger;
  } else {
    b |= BTN.R;
    const e = sim.enemies.find(e => Math.abs(e.x - p.x) < 95 && Math.abs(e.y - p.y) < 90);
    if (e) { b |= BTN.ATK; if (e.x < p.x - 10 && sim.tick % 40 < 20) b = BTN.L | BTN.ATK; }
    const wall = L.solids.some(s => !s.one && p.x + 60 > s.x && p.x < s.x && s.y < p.y - 8 && s.y + s.h > p.y - 60);
    const spike = L.solids.some(s => s.hazard && p.x + 45 > s.x && p.x < s.x + s.w && Math.abs(s.y - p.y) < 60);
    jump = wall || spike || !on(p.x + 26, p.y) || sim.tick - (p.stuckT ??= sim.tick) > 60;
    if (Math.abs(p.x - (p.lastX ?? -99)) > 20) { p.lastX = p.x; p.stuckT = sim.tick; }
  }
  // Mantener pulsado para el salto completo
  if (p.gr ? jump && !(p.pb & BTN.JUMP) : p.vy < 0 || (p.vy > 330 && p.jmp < 2 && !on(p.x, p.y) && !(p.pb & BTN.JUMP))) b |= BTN.JUMP;
  return b;
}

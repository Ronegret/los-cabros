import { BTN, PHYS, COST, CHARACTERS, WEAPONS, DT, SPEC_CD, HYPER_KI, KI_MAX, RULES } from './config.js';

// Estado de movimiento que viaja en cada instantánea. El cliente lo carga y repite encima
// sus entradas pendientes con ESTA MISMA función: por eso aquí no puede haber azar ni reloj.
export const MOVE_KEYS = ['x', 'y', 'vx', 'vy', 'gr', 'face', 'jmp', 'coy', 'buf', 'dash', 'dcd', 'drop', 'wob', 'ki', 'cd', 'stun', 'w', 'pb', 'cut', 'one', 'belt', 'sd', 'slam', 'blk'];

const overlaps = (x, y, hw, h, s) => x + hw > s.x && x - hw < s.x + s.w && y > s.y && y - h < s.y + s.h;

// Mueve un cuerpo (x = centro, y = pies) contra la geometría del nivel.
export function moveBody(b, hw, h, solids, dropping) {
  b.hitWall = 0; b.ground = null;
  b.x += b.vx * DT;
  for (const s of solids) {
    if (s.one || s.hazard || !overlaps(b.x, b.y - 0.01, hw, h, s)) continue;
    // Escalón minúsculo: subirlo en vez de chocar
    if (b.y - s.y < 7) { b.y = s.y; continue; }
    if (b.x < s.x + s.w / 2) { b.x = s.x - hw; b.hitWall = 1; } else { b.x = s.x + s.w + hw; b.hitWall = -1; }
    b.vx = 0;
  }
  const py = b.y;
  b.y += b.vy * DT;
  for (const s of solids) {
    if (s.hazard || !overlaps(b.x, b.y, hw, h, s)) continue;
    if (s.one) {
      if (b.vy < 0 || dropping || py > s.y + 1) continue;
      b.y = s.y; b.vy = 0; b.ground = s;
    } else if (b.vy >= 0) { b.y = s.y; b.vy = 0; b.ground = s; } else { b.y = s.y + s.h + h; b.vy = 0; }
  }
  return b.ground;
}

// Un paso (1/60 s) del jugador. Devuelve lo que ha ocurrido para que el servidor dispare y el cliente anime.
export function stepPlayer(p, btn, weapon, unlocked, solids, bounds, rules = RULES.aventura) {
  const c = CHARACTERS[p.ch], out = { fire: -1, jump: 0, dash: false, bounce: false, land: false, spec: false, hyper: false, slam: false };
  const pressed = btn & ~p.pb;
  for (let i = 0; i < 4; i++) p.fx[i] = Math.max(0, p.fx[i] - DT);
  for (const k of ['cd', 'coy', 'buf', 'dcd', 'drop', 'stun', 'sd']) p[k] = Math.max(0, p[k] - DT);
  if (unlocked.includes(weapon)) p.w = weapon;
  if (p.stun > 0) btn = 0;
  if (rules.kiRegen) p.ki = Math.min(KI_MAX, p.ki + rules.kiRegen * DT);
  // Bloqueo (solo en modos con esa regla): S en el suelo
  p.blk = rules.block && (btn & BTN.D) && p.gr && p.dash <= 0 ? 1 : 0;
  if (p.blk) btn &= BTN.D | BTN.L | BTN.R;

  let dir = (btn & BTN.R ? 1 : 0) - (btn & BTN.L ? 1 : 0);
  if (dir) p.face = dir;
  if (p.blk) dir = 0;
  let max = PHYS.run * c.speed * (p.fx[1] > 0 ? 0.55 : 1), grip = p.stun > 0 ? 0.12 : 1; // aturdido: el golpe te lleva
  if (p.fx[2] > 0) {
    p.wob += DT;
    dir = Math.max(-1.2, Math.min(1.2, dir + Math.sin(p.wob * 2.3) * 0.55 + Math.sin(p.wob * 5.7) * 0.4));
    grip = 0.45;
  }

  if ((pressed & BTN.DASH) && p.dcd <= 0 && p.stun <= 0 && p.ki >= COST.dash * c.kiCost) {
    p.ki -= COST.dash * c.kiCost; p.dash = PHYS.dashTime; p.dcd = PHYS.dashCd; out.dash = true;
  }
  if (p.dash > 0) {
    p.dash -= DT; p.vx = p.face * PHYS.dashSpeed; p.vy = 0;
    if (p.dash <= 0) p.vx = p.face * max;
  } else {
    const target = dir * max;
    const rate = (p.gr ? (dir ? PHYS.accel : PHYS.friction) : PHYS.airAccel) * grip * DT;
    p.vx += Math.max(-rate, Math.min(rate, target - p.vx));
    p.vy = Math.min(PHYS.maxFall, p.vy + PHYS.gravity * DT * (btn & BTN.D && !p.gr ? 1.5 : 1));
  }

  if ((btn & BTN.D) && p.gr && p.one) { p.drop = 0.18; p.gr = 0; }
  if (pressed & BTN.JUMP) p.buf = PHYS.buffer;
  const boost = c.jump * (p.fx[0] > 0 ? 1.4 : 1);
  if (p.buf > 0 && p.stun <= 0) {
    if (p.gr || p.coy > 0) { p.vy = -PHYS.jump * boost; p.buf = 0; p.coy = 0; p.gr = 0; p.jmp = 1; p.cut = 1; p.dash = 0; out.jump = 1; }
    else if (p.jmp < 2 && p.ki >= COST.doubleJump * c.kiCost) {
      p.ki -= COST.doubleJump * c.kiCost; p.vy = -PHYS.jump2 * boost; p.buf = 0; p.jmp = 2; p.cut = 1; p.dash = 0; out.jump = 2;
    }
  }
  // Ataque especial de cada personaje; los que mueven al jugador se resuelven aquí para poder predecirlos
  if ((pressed & BTN.SPEC) && p.sd <= 0 && p.stun <= 0 && !p.blk) {
    const hyper = rules.hyper && (btn & BTN.U) && p.ki >= HYPER_KI - 0.5;
    if (hyper || p.ki >= c.spec.ki) {
      p.ki -= hyper ? HYPER_KI - 0.5 : c.spec.ki; p.ki = Math.max(0, p.ki); p.sd = SPEC_CD; p.cd = Math.max(p.cd, 0.3); out.spec = true; out.hyper = !!hyper;
      if (c.spec.k === 'bachata') p.dash = 0.34;
      else if (c.spec.k === 'taladro') { p.vy = -880; p.gr = 0; p.jmp = 2; p.cut = 0; }
      else if (c.spec.k === 'panzazo') { p.vy = -620; p.gr = 0; p.jmp = 2; p.cut = 0; p.slam = 1; }
      else if (!p.gr) p.vy = Math.min(p.vy, -140);
    }
  }
  if (p.slam && p.vy > 0) p.vy = 1150;
  if (p.cut && !(btn & BTN.JUMP) && p.vy < -260) { p.vy *= 0.5; p.cut = 0; }

  const was = p.gr;
  if (p.gr && p.belt) p.x += p.belt * DT;
  const g = moveBody(p, PHYS.w / 2, PHYS.h, solids, p.drop > 0);
  p.one = !!g?.one; p.belt = g?.belt || 0;
  if (g?.bounce && !p.slam) { p.vy = -PHYS.bounce * (p.fx[0] > 0 ? 1.15 : 1); p.gr = 0; p.jmp = 1; p.cut = 0; out.bounce = true; }
  else if (g) { p.gr = 1; p.jmp = 0; p.coy = PHYS.coyote; if (!was) out.land = true; if (p.slam) { p.slam = 0; out.slam = true; } }
  else { if (was && p.jmp === 0) p.jmp = 1; p.gr = 0; }
  if (p.x < bounds[0] + 18) { p.x = bounds[0] + 18; p.vx = Math.max(0, p.vx); }
  if (p.x > bounds[1] - 18) { p.x = bounds[1] - 18; p.vx = Math.min(0, p.vx); }

  if ((btn & BTN.ATK) && p.cd <= 0 && p.stun <= 0 && !p.blk) {
    // Sin Ki para el arma elegida, se pega con los puños
    let w = p.w;
    if (p.ki < WEAPONS[w].ki * c.kiCost) w = 0;
    p.ki -= WEAPONS[w].ki * c.kiCost; p.cd = WEAPONS[w].cd; out.fire = w;
  }
  p.pb = btn;
  return out;
}

export function newPlayer(id, ch, x, y) {
  const hp = CHARACTERS[ch].hp;
  return { id, ch, x, y, vx: 0, vy: 0, gr: 0, face: 1, jmp: 0, coy: 0, buf: 0, dash: 0, dcd: 0, drop: 0, wob: 0, ki: 100, cd: 0, stun: 0, w: 1, pb: 0, cut: 0, one: false, belt: 0, sd: 0, slam: 0, blk: 0, fx: [0, 0, 0, 0], hp, mx: hp, inv: 1.5, st: 0 };
}

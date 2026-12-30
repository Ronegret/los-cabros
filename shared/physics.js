import { BTN, PHYS, COST, CHARACTERS, WEAPONS, DT, SPEC_CD, HYPER_KI, KI_MAX, RULES, CARGA_MIN, GESTO } from './config.js';
import { CABROS } from './cabros/index.js';

// Estado de movimiento que viaja en cada instantánea. El cliente lo carga y repite encima
// sus entradas pendientes con ESTA MISMA función: por eso aquí no puede haber azar ni reloj.
export const MOVE_KEYS = ['x', 'y', 'vx', 'vy', 'gr', 'face', 'jmp', 'coy', 'buf', 'dash', 'dcd', 'drop', 'wob', 'ki', 'cd', 'stun', 'w', 'pb', 'cut', 'one', 'belt', 'sd', 'slam', 'blk', 'chg', 'imp', 'flt', 'anc', 'act', 'tn', 'rev', 'vm', 'vt', 'res', 'hs', 'mb', 'can', 'cat', 'lz', 'sb'];
// anc: segundos clavado en el sitio; act: por qué (1 trago, 2 burla, 3 otra cosa, 4 trago andando). tn: tragos que quedan.
// hs: tics de parón por un impacto; mb: botones pulsados durante el parón. can: segundos para cancelar el golpe acertado (cat 1 en especial o súper, 2 solo en súper);
// lz: segundos para subir detrás del rival lanzado; sb: especial pulsado un poco antes de tiempo.
// rev: mandos al revés; vm: multiplicador de velocidad durante vt segundos; res: suelo resbaladizo.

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
  const c = CHARACTERS[p.ch], cab = CABROS[c.id], fly = cab.vuelo, out = { lv: 0, fire: -1, jump: 0, dash: false, bounce: false, land: false, spec: false, hyper: false, slam: false, bebe: false, trago: false, mofa: false, burla: false };
  if (p.hs > 0) { p.hs--; p.mb |= btn & ~p.pb; p.pb = btn; return out; }
  const raw = btn, pel = rules.propio ? cab.pelea : null, pressed = btn & ~p.pb | p.mb, clavado = p.anc;
  p.mb = 0;
  for (let i = 0; i < 4; i++) p.fx[i] = Math.max(0, p.fx[i] - DT);
  for (const k of ['cd', 'coy', 'buf', 'dcd', 'drop', 'stun', 'sd', 'anc', 'rev', 'vt', 'res', 'can', 'lz', 'sb']) p[k] = Math.max(0, p[k] - DT);
  if (unlocked.includes(weapon)) p.w = weapon;
  if (p.vt <= 0) p.vm = 1;
  if (p.stun > 0) { btn = 0; p.anc = p.act = p.can = p.lz = 0; } // un golpe corta el trago y la burla
  if (clavado > 0 && p.anc <= 0) { if (p.act === 1 || p.act === 4) { p.tn = Math.max(0, p.tn - 1); out.trago = true; } else if (p.act === 2) out.burla = true; p.act = 0; }
  if (rules.propio && p.anc <= 0 && p.gr && p.stun <= 0 && p.dash <= 0 && p.chg <= 0) {
    if ((pressed & BTN.SPEC) && (btn & BTN.D) && p.tn > 0) { p.anc = GESTO.trago; p.act = pel?.trago?.anda ? 4 : 1; out.bebe = true; }
    else if (pressed & BTN.BURLA) { p.anc = GESTO.burla; p.act = 2; out.mofa = true; }
  }
  const quieto = p.anc > 0 && p.act !== 4;
  if (quieto) btn = 0; else if (p.anc > 0) btn &= BTN.L | BTN.R | BTN.U | BTN.JUMP;
  if (p.rev > 0) btn = (btn & ~3) | (btn & 1) << 1 | (btn & 2) >> 1;
  if (rules.kiRegen) p.ki = Math.min(KI_MAX, p.ki + rules.kiRegen * DT);
  // Bloqueo (solo en modos con esa regla): S en el suelo
  p.blk = rules.block && (btn & BTN.D) && p.gr && p.dash <= 0 ? 1 : 0;
  if (p.blk) btn &= BTN.D | BTN.L | BTN.R;

  let dir = (btn & BTN.R ? 1 : 0) - (btn & BTN.L ? 1 : 0);
  if (dir) p.face = dir;
  if (p.blk) dir = 0;
  let max = PHYS.run * c.speed * (p.fx[1] > 0 ? 0.55 : 1) * p.vm, grip = p.stun > 0 ? 0.12 : p.res > 0 ? 0.14 : 1; // aturdido: el golpe te lleva
  if (p.chg > CARGA_MIN) max *= cab.carga.freno;
  if (p.fx[2] > 0) {
    p.wob += DT;
    dir = Math.max(-1.2, Math.min(1.2, dir + Math.sin(p.wob * 2.3) * 0.55 + Math.sin(p.wob * 5.7) * 0.4));
    grip = 0.45;
  }

  const puede = !quieto, costo = lv => (lv > 0 && rules.carga ? rules.carga : c.spec.ki);
  if (puede && (pressed & BTN.DASH) && p.dcd <= 0 && p.stun <= 0 && p.ki >= COST.dash * c.kiCost) {
    p.ki -= COST.dash * c.kiCost; p.dash = PHYS.dashTime; p.dcd = PHYS.dashCd; p.chg = 0; out.dash = true; if (p.can > 0) p.cd = 0;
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
  if (puede && (pressed & BTN.JUMP)) p.buf = PHYS.buffer;
  const boost = c.jump * (p.fx[0] > 0 ? 1.4 : 1);
  // Tras lanzar al rival, golpe o salto suben detrás de él
  if (p.lz > 0 && p.gr && puede && (pressed & (BTN.JUMP | BTN.ATK))) { p.vy = -850; p.vx = p.face * 110; p.gr = 0; p.coy = 0; p.jmp = 1; p.cut = 0; p.buf = 0; p.lz = 0; p.cd = 0.1; p.can = 0; out.jump = 4; }
  if (p.buf > 0 && p.stun <= 0) {
    if (p.gr || p.coy > 0) { p.vy = -PHYS.jump * boost; p.buf = 0; p.coy = 0; p.gr = 0; p.jmp = 1; p.cut = 1; p.dash = 0; out.jump = 1; }
    else if (p.jmp < 2 && p.ki >= COST.doubleJump * c.kiCost) {
      p.ki -= COST.doubleJump * c.kiCost; p.vy = -PHYS.jump2 * boost; p.buf = 0; p.jmp = 2; p.cut = 1; p.dash = 0; out.jump = 2;
    } else if (p.jmp >= 2 && p.imp < fly.n && p.dash <= 0 && !p.slam && p.ki >= COST.impulso * c.kiCost) { // impulsos en el aire tras el doble salto
      p.ki -= COST.impulso * c.kiCost; p.imp++; p.vy = -fly.vy * (p.fx[0] > 0 ? 1.2 : 1); p.vx = Math.max(-560, Math.min(560, p.vx + dir * fly.vx)); p.buf = 0; p.cut = 0; out.jump = 3;
    }
  }
  // Especial: toque corto, el de siempre; manteniendo el botón se carga y sale al soltarlo. Un golpe o esquivar pierden la carga.
  // Lo que mueve al jugador se resuelve aquí para poder predecirlo.
  if (rules.combo && (pressed & BTN.SPEC)) p.sb = 0.16;
  if (p.stun > 0 || p.blk || p.anc > 0) p.chg = 0;
  else if (p.sb > 0 && p.can > 0) { // cancelar un golpe acertado
    if ((btn & BTN.U) && p.ki >= HYPER_KI - 0.5) { p.ki = Math.max(0, p.ki - HYPER_KI + 0.5); out.spec = out.hyper = true; }
    else if (p.cat === 1 && p.ki >= c.spec.ki) { p.ki -= c.spec.ki; out.spec = true; }
    if (out.spec) p.chg = p.sb = p.can = p.cd = 0;
  }
  else if ((pressed & BTN.SPEC) && p.sd <= 0) {
    if (rules.hyper && (btn & BTN.U) && p.ki >= HYPER_KI - 0.5) { p.chg = 0; p.ki = Math.max(0, p.ki - HYPER_KI + 0.5); out.spec = out.hyper = true; }
    else if (p.ki >= Math.min(c.spec.ki, costo(1))) p.chg = DT;
  } else if (p.chg > 0) {
    if (btn & BTN.SPEC) p.chg = Math.min(CARGA_MIN + cab.carga.t, p.chg + DT);
    else { out.lv = Math.max(0, Math.min(1, (p.chg - CARGA_MIN) / cab.carga.t)); p.chg = 0; if (p.ki >= costo(out.lv)) { p.ki -= costo(out.lv); out.spec = true; } }
  }
  if (out.spec) {
    p.sd = SPEC_CD; p.cd = Math.max(p.cd, 0.3);
    if (pel) pel.mueve?.(p, out.lv, btn, out.hyper);
    else if (out.lv > 0 && cab.paso) cab.paso(p, out.lv, btn);
    else if (c.spec.k === 'bachata') p.dash = 0.34;
    else if (c.spec.k === 'taladro') { p.vy = -880; p.gr = 0; p.jmp = 2; p.cut = 0; }
    else if (c.spec.k === 'panzazo') { p.vy = -620; p.gr = 0; p.jmp = 2; p.cut = 0; p.slam = 1; }
    else if (!p.gr) p.vy = Math.min(p.vy, -140);
  }
  // Planear: mantener el salto al caer, mientras quede vuelo
  if ((btn & BTN.JUMP) && !p.gr && !p.slam && p.jmp >= 2 && p.dash <= 0 && p.flt < fly.flota && p.vy > fly.cae) { p.vy = fly.cae; p.flt += DT; }
  if (p.slam && p.vy > 0) p.vy = 1150;
  if (p.cut && !(btn & BTN.JUMP) && p.vy < -260) { p.vy *= 0.5; p.cut = 0; }

  const was = p.gr;
  if (p.gr && p.belt) p.x += p.belt * DT;
  const g = moveBody(p, PHYS.w / 2, PHYS.h, solids, p.drop > 0);
  p.one = !!g?.one; p.belt = g?.belt || 0;
  if (g?.bounce && !p.slam) { p.vy = -PHYS.bounce * (p.fx[0] > 0 ? 1.15 : 1); p.gr = 0; p.jmp = 1; p.cut = 0; p.imp = 0; p.flt = 0; out.bounce = true; }
  else if (g) { p.gr = 1; p.jmp = 0; p.imp = 0; p.flt = 0; p.coy = PHYS.coyote; if (!was) out.land = true; if (p.slam) { p.slam = 0; out.slam = true; } }
  else { if (was && p.jmp === 0) p.jmp = 1; p.gr = 0; }
  if (p.x < bounds[0] + 18) { p.x = bounds[0] + 18; p.vx = Math.max(0, p.vx); }
  if (p.x > bounds[1] - 18) { p.x = bounds[1] - 18; p.vx = Math.min(0, p.vx); }

  if ((btn & BTN.ATK) && p.cd <= 0 && p.stun <= 0 && !p.blk && p.anc <= 0 && p.chg <= CARGA_MIN) {
    // Sin Ki para el arma elegida, se pega con los puños
    let w = p.w;
    if (p.ki < WEAPONS[w].ki * c.kiCost) w = 0;
    p.ki -= WEAPONS[w].ki * c.kiCost; p.cd = WEAPONS[w].cd; out.fire = w;
  }
  p.pb = quieto ? raw : p.rev > 0 ? raw : btn;
  return out;
}

export function newPlayer(id, ch, x, y) {
  const hp = CHARACTERS[ch].hp;
  return { id, ch, x, y, vx: 0, vy: 0, gr: 0, face: 1, jmp: 0, coy: 0, buf: 0, dash: 0, dcd: 0, drop: 0, wob: 0, ki: 100, cd: 0, stun: 0, w: 1, pb: 0, cut: 0, one: false, belt: 0, sd: 0, slam: 0, blk: 0, chg: 0, imp: 0, flt: 0, anc: 0, act: 0, tn: 0, rev: 0, vm: 1, vt: 0, res: 0, hs: 0, mb: 0, can: 0, cat: 0, lz: 0, sb: 0, fx: [0, 0, 0, 0], hp, mx: hp, inv: 1.5, st: 0 };
}

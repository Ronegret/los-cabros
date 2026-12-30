import { DT, T } from './config.js';
import { moveBody } from './physics.js';

// Los jefes van por estados con aviso previo (telegraph): el nombre del estado y su tiempo viajan al cliente para animarlos.
const SLOGANS = ['¡Bajaré los impuestos!', '¡Wifi en las playas!', '¡Puentes de cinco días!', '¡Cañas a un euro!', '¡No hay plan B!', '¡Yo no conozco a ese señor!'];

export function stepBoss(sim, e, d, n) {
  e.t += DT; e.a = (e.a || 0) + DT;
  if (!n && e.s !== 'furgo') { e.vx = 0; return; }
  const { arena } = sim.level, rage = e.hp < e.mx / 2, dx = n ? n.p.x - e.x : 0;
  if (rage && !e.rage) { e.rage = true; sim.ev('rage', { e: e.id, k: e.k }); }
  const go = s => { e.s = s; e.t = 0; e.n = 0; };
  const say = s => sim.ev('esay', { e: e.id, s });
  const lim = () => { e.x = Math.max(arena.x0 + d.w / 2 + 6, Math.min(arena.x1 - d.w / 2 - 6, e.x)); };
  const body = () => { e.vy = Math.min(900, e.vy + 1900 * DT); const g = moveBody(e, d.w / 2, d.h, sim.level.solids.filter(s => !s.one)); lim(); return g; };
  const waves = (v = 420, dmg = 15) => { sim.ev('slam', { x: Math.round(e.x), y: Math.round(e.y) }); for (const s of [-1, 1]) sim.shoot('onda', e.x + s * d.w / 2, e.y - 18, s * v, 0, { ground: true, r: 20, dmg, life: 3 }); };
  // Elige ataque sin repetir el anterior
  const choose = list => { const o = list.filter(k => k !== e.last); e.last = sim.pick(o); go(e.last); };
  if (e.s === 'intro') { e.f = -1; body(); if (e.t > 2.6) { e.shield = false; go('pensar'); } return; }

  if (e.k === 'promesas') {
    if (e.s === 'pensar') {
      e.f = Math.sign(dx) || 1; e.vx = e.f * (Math.abs(dx) > 200 ? 110 : 0); body();
      if (e.t > (rage ? 0.7 : 1.25)) { e.vx = 0; choose(rage ? ['maletin', 'carteles', 'salto', 'asesores'] : ['maletin', 'carteles', 'salto']); }
    } else if (e.s === 'maletin') {
      body(); e.f = Math.sign(dx) || 1;
      const max = rage ? 5 : 3;
      if (e.n < max && e.t > 0.5 + e.n * 0.38) { e.n++; const tt = 0.95; sim.shoot('maletin', e.x + e.f * 40, e.y - 100, Math.max(-640, Math.min(640, (dx + n.p.vx * 0.3) / tt)), (n.p.y - 40 - e.y + 100) / tt - 0.5 * 1200 * tt, { g: 1200, dmg: 14, r: 17 }); }
      if (e.t > 0.9 + max * 0.38) go('pensar');
    } else if (e.s === 'carteles') {
      body();
      if (!e.n) { e.n = 1; say(sim.pick(SLOGANS)); }
      if (e.t > 0.6 && e.n === 1) {
        e.n = 2; const c = rage ? 9 : 6, w = arena.x1 - arena.x0;
        for (let i = 0; i < c; i++) sim.shoot('cartel', i === 0 ? n.p.x : arena.x0 + 40 + (w - 80) * ((i + sim.rng() * 0.8) / c), 3.2 * T, 0, 60, { wait: 0.8 + i * 0.13, g: 900, r: 24, dmg: 15, life: 5 });
      }
      if (e.t > (rage ? 1.9 : 2.4)) go('pensar');
    } else if (e.s === 'salto') {
      if (e.t > 0.45 && !e.n) { e.n = 1; e.vy = -900; e.vx = Math.max(-560, Math.min(560, dx / 0.95)); }
      const g = body();
      if (e.n && g && e.t > 0.6) { e.vx = 0; waves(rage ? 520 : 400); go('pensar'); }
    } else if (e.s === 'asesores') {
      body();
      if (e.t > 0.5 && !e.n) { e.n = 1; say('¡Que venga mi equipo!'); if (sim.enemies.length < 7) for (const s of [-1, 1]) sim.spawn(sim.pick(['croqueta', 'patinete']), s < 0 ? arena.x0 + 60 : arena.x1 - 60, arena.y - 200, { f: -s }); }
      if (e.t > 1.2) go('pensar');
    }
  } else if (e.k === 'gordzilla') {
    if (e.s === 'pensar') {
      e.f = Math.sign(dx) || 1; e.vx = Math.abs(dx) > 150 ? e.f * (rage ? 105 : 70) : 0; body();
      if (Math.abs(dx) < 190 && e.t > 0.5 && e.last !== 'cola') { e.vx = 0; e.last = 'cola'; go('cola'); }
      else if (e.t > (rage ? 0.8 : 1.4)) { e.vx = 0; choose(['rayo', 'pisoton', 'meteoros']); if (e.s === 'rayo') e.lv = n.p.y < arena.y - 60 ? 1 : 0; }
    } else if (e.s === 'rayo') { // lv 0 barre el suelo, lv 1 barre las plataformas
      body();
      if (e.t > 1.05 && !e.n) {
        e.n = 1; const x = e.x + e.f * 60, y = e.lv ? arena.y - 175 : arena.y - 40, w = e.f > 0 ? arena.x1 - x : x - arena.x0;
        sim.shoot('rayo', e.f > 0 ? x : arena.x0, y, e.f, 0, { beam: true, w, r: 26, dmg: 24, life: rage ? 1.3 : 1, ox: e.x }); sim.ev('beam', {});
        if (rage) e.next = 1 - e.lv;
      }
      if (e.t > 2.5) { if (rage && e.next !== undefined) { e.lv = e.next; e.next = undefined; go('rayo'); e.n = 0; rageOnce(e); } else go('pensar'); }
    } else if (e.s === 'pisoton') {
      body();
      const max = rage ? 3 : 2;
      if (e.n < max && e.t > 0.7 + e.n * 0.75) { e.n++; waves(380 + e.n * 50, 16); }
      if (e.t > 0.9 + max * 0.75) go('pensar');
    } else if (e.s === 'meteoros') {
      body();
      if (!e.n) { e.n = 1; say('¡BRAAAAVAS!'); }
      if (e.t > 0.7 && e.n === 1) { e.n = 2; const c = rage ? 10 : 7, w = arena.x1 - arena.x0; for (let i = 0; i < c; i++) sim.shoot('brava', i < 2 ? n.p.x + i * 120 : arena.x0 + 30 + sim.rng() * (w - 60), 3 * T, sim.rand(-40, 40), 120, { wait: 0.5 + i * 0.22, g: 700, r: 20, dmg: 15, life: 6, splash: 60 }); }
      if (e.t > 2.8) go('pensar');
    } else if (e.s === 'cola') {
      body();
      if (e.t > 0.5 && !e.n) { e.n = 1; sim.ev('slam', { x: Math.round(e.x), y: Math.round(e.y) }); for (const p of sim.alive()) if (Math.abs(p.x - e.x) < 260 && p.y > e.y - 95) sim.hurt(p, 20, Math.sign(p.x - e.x) || 1); }
      if (e.t > 1.1) go('pensar');
    }
  } else if (e.k === 'frigotron') {
    if (e.s === 'pensar') {
      e.f = Math.sign(dx) || 1; e.vx = Math.abs(dx) > 260 ? e.f * 95 : 0; body();
      if (e.t > (rage ? 0.7 : 1.15)) { e.vx = 0; choose(rage ? ['cubitos', 'misiles', 'transformar', 'golpe', 'refuerzos'] : ['cubitos', 'misiles', 'transformar', 'golpe']); }
    } else if (e.s === 'cubitos') {
      body(); const max = rage ? 3 : 2;
      if (e.n < max && e.t > 0.6 + e.n * 0.6) { e.n++; const a = Math.atan2(n.p.y - 40 - (e.y - 110), n.p.x - e.x); for (let i = -2; i <= 2; i++) sim.shoot('cubito', e.x + e.f * 50, e.y - 110, Math.cos(a + i * 0.2) * 430, Math.sin(a + i * 0.2) * 430, { dmg: 11, r: 12, slow: 1.6, life: 3 }); }
      if (e.t > 0.9 + max * 0.6) go('pensar');
    } else if (e.s === 'misiles') {
      body(); const max = rage ? 4 : 3;
      if (e.n < max && e.t > 0.5 + e.n * 0.35) { e.n++; sim.shoot('misil', e.x + (e.n % 2 ? 40 : -40), e.y - 185, (e.n % 2 ? 1 : -1) * 150, -300, { homing: 2.6, dmg: 17, r: 14, life: 5, splash: 62 }); }
      if (e.t > 1.4 + max * 0.35) go('pensar');
    } else if (e.s === 'golpe') {
      if (e.t > 0.4 && !e.n) { e.n = 1; e.vy = -960; e.vx = Math.max(-520, Math.min(520, dx)); }
      const g = body(); if (e.n && g && e.t > 0.6) { e.vx = 0; waves(rage ? 560 : 460, 17); go('pensar'); }
    } else if (e.s === 'transformar') { body(); if (!e.n) { e.n = 1; say('¡Me transformo en... FURGONETA DE REPARTO!'); } if (e.t > 1) { e.f = Math.sign(dx) || 1; go('furgo'); } }
    else if (e.s === 'furgo') {
      e.vx = e.f * (rage ? 720 : 600); const x = e.x; body();
      if (Math.abs(e.x - x) < 2) { e.f *= -1; e.n++; sim.ev('slam', { x: Math.round(e.x), y: Math.round(e.y) }); }
      if (e.n >= (rage ? 4 : 3)) { e.vx = 0; go('pensar'); e.t = -0.8; }
    } else if (e.s === 'refuerzos') { body(); if (e.t > 0.5 && !e.n) { e.n = 1; say('¡Electrodomésticos, a mí!'); if (sim.enemies.length < 6) for (const s of [-1, 1]) sim.spawn(sim.pick(['roomba', 'tostadora']), s < 0 ? arena.x0 + 60 : arena.x1 - 60, arena.y - 200, { f: -s }); } if (e.t > 1.2) go('pensar'); }
  }
}
// El segundo rayo de la fase furiosa sale con menos aviso
function rageOnce(e) { e.t = 0.35; e.rageDone = !e.rageDone; if (!e.rageDone) { e.s = 'pensar'; e.t = 0; } }

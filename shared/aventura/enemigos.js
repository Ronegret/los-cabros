// Enemigos de la aventura. Todos avisan antes de pegar (estado «avisa»): d daño, sale empujón hacia arriba, alc alcance del golpe.
// Alturas y medidas en px; velocidades en px por tic (60 por segundo).
export const ENEMIGOS = {
  barril: { nombre: 'Barril', vida: 1, an: 20, al: 50, peso: 9, quieto: 1, suelta: ['burger', 'chapas', 'cerveza', 'chapas'] },
  croqueta: { nombre: 'Croqueta zombi', vida: 130, an: 20, al: 48, peso: 1, vel: 1.55, d: 70, avisa: 27, ataca: 18, recoge: 34, chapas: 2 },
  paloma: { nombre: 'Paloma kamikaze', vida: 62, an: 20, al: 34, peso: 0.8, vel: 2.3, vuela: 1, d: 75, avisa: 30, ataca: 46, recoge: 40, chapas: 2 },
  patinete: { nombre: 'Patinete loco', vida: 170, an: 24, al: 82, peso: 1.25, vel: 2.1, d: 115, avisa: 44, ataca: 66, recoge: 62, chapas: 3 },
  jamon: { nombre: 'Jamón de bellota', vida: 520, an: 32, al: 104, peso: 1.6, vel: 0.95, d: 150, avisa: 46, ataca: 44, recoge: 66, dura: 170, chapas: 6, grande: 1 },
  promesas: { nombre: 'DON PROMESAS', sub: 'Candidato a todo, culpable de nada', vida: 3300, an: 28, al: 142, peso: 2.4, vel: 2, d: 120, dura: 420, jefe: 1, grande: 1, chapas: 0 },
};
export const LEMAS = ['¡Bajaré los impuestos!', '¡Wifi en las playas!', '¡Puentes de cinco días!', '¡Cañas a un euro!', '¡Yo no conozco a ese señor!'];
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign;

// M: herramientas del motor { azar, pasa, tira, cerca, suelo, ev }
export function piensa(s, e, M) {
  const D = ENEMIGOS[e.k]; if (D.quieto) return; let p = s.a.find(q => q.pid === e.o && q.hp > 0 && q.e !== 'ko'); if (!p || (e.e === 'anda' && s.n % 60 === e.id % 60)) { p = M.cerca(s, e.x); e.o = p ? p.pid : 0; }
  if (!p) { e.vx = 0; if (!['anda', 'entra'].includes(e.e)) M.pasa(e, 'anda'); return; }
  if (D.jefe) { jefe(s, e, p, D, M); return; }
  const dx = p.x - e.x, ad = Math.abs(dx), dy = p.y - e.y, d = sg(dx) || 1, libre = () => s.en.filter(q => q !== e && q.o === e.o && (q.e === 'avisa' || q.e === 'ataca')).length < 2 && !['tirado', 'levanta', 'ko', 'vuela'].includes(p.e);
  if (D.vuela) {
    if (e.e === 'anda') { e.f = d; const Z = M.zona(s), lejos = 9000 + e.id % 3 * 2600; let tx = p.x + (e.id % 2 ? lejos : -lejos); if (Z && (tx < Z.x0 * 100 || tx > Z.x1 * 100)) tx = 2 * p.x - tx; /* contra la pared, entra por el otro lado */ const ty = p.y + 12500 + e.id % 4 * 900; e.vx = ent((e.vx * 11 + Math.max(-c2(D.vel), Math.min(c2(D.vel), ent((tx - e.x) / 14)))) / 12); e.vy = Math.max(-260, Math.min(260, ent((ty - e.y) / 18))); if (e.t > 70 && Math.abs(tx - e.x) < 7000 && libre()) { M.pasa(e, 'avisa'); e.u = e.n++ % 2; } }
    else if (e.e === 'avisa') { e.f = d; e.vx = ent(e.vx * 0.85); e.vy = 60; if (e.t >= D.avisa) { if (e.u) { M.tira(s, e, 'regalo', 0, 1000, 0, 0); M.pasa(e, 'recoge'); } else { M.pasa(e, 'ataca'); const t = 24; e.vx = Math.max(-900, Math.min(900, ent(dx / t))); e.vy = Math.max(-900, ent((dy + 3400) / t)); } M.ev({ t: 'grita', e: e.id, k: e.k }); } }
    else if (e.e === 'ataca') { if (e.t > 26) e.vy += 50; if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else if (e.e === 'recoge') { e.vx = ent(e.vx * 0.9); e.vy = Math.min(260, e.vy + 30); if (e.t >= D.recoge) M.pasa(e, 'anda'); }
    else M.pasa(e, 'anda'); return;
  }
  switch (e.e) {
    case 'entra': e.vx = c2(D.vel * 1.5) * e.f; if (e.t > 40) M.pasa(e, 'anda'); break;
    case 'anda': {
      e.f = d; const lejos = e.k === 'patinete' ? 19000 : 5200 + e.id % 4 * 900 + (e.k === 'jamon' ? 1200 : 0); let v = ad > lejos + 1200 ? d : ad < lejos - 2600 ? -d : 0; if (e.k === 'patinete' && ad > 34000) v = d;
      if (v && e.gr && !M.suelo(s, e.x + v * 2600, e.y)) v = 0; e.vx = c2(D.vel * (v === d ? 1 : 0.7)) * v; // no se tiran a las zanjas
      if (e.t > 26 + e.id % 5 * 9 && Math.abs(dy) < 6000 && e.gr && libre()) { if (e.k === 'patinete' ? ad > 9000 && ad < 36000 : ad < lejos + 2200) { M.pasa(e, 'avisa'); e.vx = 0; M.ev({ t: 'avisa', e: e.id, k: e.k }); } } break;
    }
    case 'avisa': e.vx = e.k === 'patinete' ? -40 * e.f : 0; if (e.t < D.avisa - 10) e.f = d; if (e.t >= D.avisa) { M.pasa(e, 'ataca'); e.n = 0; if (e.k === 'croqueta') { e.vx = 560 * e.f; e.vy = 430; e.gr = 0; } if (e.k === 'jamon') { e.vx = Math.max(-520, Math.min(520, ent(dx / 30))); e.vy = 900; e.gr = 0; } M.ev({ t: 'grita', e: e.id, k: e.k }); } break;
    case 'ataca':
      if (e.k === 'patinete') { e.vx = 860 * e.f; if (e.t >= D.ataca || (e.gr && !M.suelo(s, e.x + e.f * 2400, e.y))) { e.vx = 200 * e.f; M.pasa(e, 'recoge'); } }
      else if (e.k === 'jamon') { if (e.gr && e.t > 4) { e.vx = 0; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 3200, 1400, q * 430, 0); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); M.pasa(e, 'recoge'); } }
      else if (e.t >= D.ataca && e.gr) M.pasa(e, 'recoge'); break;
    case 'recoge': e.vx = ent(e.vx * 0.86); if (e.t >= D.recoge) M.pasa(e, 'anda'); break;
    default: M.pasa(e, 'anda');
  }
}

// Don Promesas. Con la guardia alta aguanta los golpes; tras cada promesa grande se queda sin aliento y ahí duele
function jefe(s, e, p, D, M) {
  const Z = M.zona(s), dx = p.x - e.x, ad = Math.abs(dx), d = sg(dx) || 1, rabia = e.hp < e.mx / 2, va = k => { M.pasa(e, k); e.n = 0; M.ev({ t: 'jefe', e: e.id, k }); };
  if (!e.u && e.hp < e.mx * 0.66 && e.e === 'anda') { e.u = 1; va('asesores'); } else if (e.u === 1 && e.hp < e.mx * 0.33 && e.e === 'anda') { e.u = 2; va('asesores'); }
  switch (e.e) {
    case 'entra': e.vx = 0; e.f = -1; e.inv = 2; if (e.t > 130) { M.pasa(e, 'anda'); } break;
    case 'anda': e.f = d; e.vx = ad > 15000 ? c2(D.vel) * d : ad < 7000 ? -c2(D.vel * 0.8) * d : 0; if (e.t > (rabia ? 34 : 62)) { const L = rabia ? ['papeles', 'embiste', 'carteles', 'grito'] : ['papeles', 'embiste', 'grito', 'carteles']; let k = L[M.azar(s, 4)]; if (k === e.ul) k = L[(L.indexOf(k) + 1) % 4]; e.ul = k; e.vx = 0; va(k); } break;
    case 'papeles': { e.vx = 0; const N = rabia ? 5 : 3; if (e.t > 30 && (e.t - 31) % 17 === 0 && e.n < N) { e.f = d; const t = 44; M.tira(s, e, 'papel', e.f * 3400, 9800, Math.max(-900, Math.min(900, ent((dx - e.f * 3400) / t))), ent((p.y + 4000 - e.y - 9800) / t + 17 * t / 2)); e.n++; } if (e.t > 48 + N * 17) M.pasa(e, 'cansado'), e.st = 40; break; }
    case 'embiste': if (e.t < 40) { e.f = d; e.vx = -60 * e.f; } else { e.vx = (rabia ? 1060 : 900) * e.f; const tope = e.f > 0 ? e.x > (Z.x1 - 50) * 100 : e.x < (Z.x0 + 50) * 100; if (tope) { e.vx = 0; M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); if (rabia && !e.n) { e.n = 1; e.f = -e.f; e.t = 22; } else { M.pasa(e, 'cansado'); e.st = 110; } } } break;
    case 'carteles': e.vx = 0; if (e.t === 36) { const N = rabia ? 8 : 5, a = (Z.x1 - Z.x0) / N; for (let i = 0; i < N; i++) { const x = i ? Z.x0 + a * (i + 0.2 + M.azar(s, 60) / 100) : p.x / 100; M.tira(s, e, 'cartel', ent(x * 100) - e.x, 34000 - e.y, 0, 0, 34 + i * 9); } } if (e.t > 120) { M.pasa(e, 'cansado'); e.st = 70; } break;
    case 'grito': e.vx = 0; e.f = d; if (e.t >= 42 && (e.t - 42) % 34 === 0 && e.n < (rabia ? 3 : 2)) { e.n++; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 3400, 1400, q * (rabia ? 560 : 470), 0); M.ev({ t: 'megafono', x: e.x, y: e.y + 9000 }); } if (e.t > (rabia ? 140 : 106)) { M.pasa(e, 'cansado'); e.st = 80; } break;
    case 'asesores': e.vx = 0; e.inv = 2; if (e.t === 50) { const l = e.u === 1 ? ['croqueta', 'croqueta'] : ['croqueta', 'patinete']; for (let i = 0; i < l.length + Math.max(0, s.a.length - 2); i++) M.nace(s, l[i % 2], i % 2 ? Z.x1 + 40 : Z.x0 - 40, 0, i % 2 ? -1 : 1); } if (e.t > 84) M.pasa(e, 'anda'); break;
    case 'cansado': e.vx = 0; if (e.t >= e.st) { M.pasa(e, 'anda'); e.st = 0; e.gu = D.dura; } break;
    default: M.pasa(e, 'anda');
  }
}

// Enemigos de la aventura. Todos avisan antes de pegar (estado «avisa»): d daño, sale empujón hacia arriba, alc alcance del golpe.
// Alturas y medidas en px; velocidades en px por tic (60 por segundo).
import { aliento, nivel } from './dificultad.js';
import { NUEVOS as DOS, FICHAS, FRASES, prisa } from './costa-feria.js';
import { NUEVOS as TRES, FICHAS as F3, FRASES as L3 } from './metro-torre.js';
import { NUEVOS as CALLE, FICHAS as F4, FRASES as L4, HONDO, pideCoche, DE_CALLE, jefeCalle } from './calle.js';
import { NUEVOS as BANDA, FICHAS as F5, FRASES as L5 } from './banda.js';
const NUEVOS = { ...DOS, ...TRES, ...CALLE, ...BANDA };

export const ENEMIGOS = {
  barril: { nombre: 'Barril', vida: 1, an: 20, al: 50, peso: 9, quieto: 1, suelta: ['burger', 'chapas', 'cerveza', 'chapas'] },
  megafono: { nombre: 'Megáfono', vida: 620, an: 26, al: 48, peso: 9, quieto: 1, poste: 1, suelta: ['burger', 'chapas', 'cerveza', 'chapas'] },
  croqueta: { nombre: 'Croqueta zombi', vida: 130, an: 20, al: 48, peso: 1, vel: 1.55, d: 70, avisa: 27, ataca: 18, recoge: 34, chapas: 2, salta: 1 },
  paloma: { nombre: 'Paloma kamikaze', vida: 62, an: 20, al: 34, peso: 0.8, vel: 2.3, vuela: 1, d: 75, avisa: 30, ataca: 46, recoge: 40, chapas: 2 },
  patinete: { nombre: 'Patinete loco', vida: 170, an: 24, al: 82, peso: 1.25, vel: 2.1, d: 115, avisa: 44, ataca: 66, recoge: 62, chapas: 3 },
  jamon: { nombre: 'Jamón de bellota', vida: 520, an: 32, al: 104, peso: 1.6, vel: 0.95, d: 150, avisa: 46, ataca: 44, recoge: 66, dura: 170, chapas: 6, grande: 1 },
  // El polígono
  rata: { nombre: 'Rata mecánica', vida: 105, an: 18, al: 52, peso: 0.9, vel: 2, d: 0, avisa: 34, ataca: 16, recoge: 46, chapas: 2 },
  bombona: { nombre: 'Bombona con prisa', vida: 60, an: 18, al: 54, peso: 1, vel: 1.9, d: 150, avisa: 62, ataca: 2, recoge: 2, chapas: 2, revienta: 7800 },
  portero: { nombre: 'Portero de after', vida: 430, an: 26, al: 112, peso: 1.7, vel: 1.05, d: 135, avisa: 34, ataca: 24, recoge: 70, dura: 210, guardia: 1, chapas: 6, grande: 1 },
  promesas: { nombre: 'DON PROMESAS', sub: 'Candidato a todo, culpable de nada', vida: 3300, an: 28, al: 142, peso: 2.4, vel: 2, d: 120, dura: 420, jefe: 1, grande: 1, chapas: 0, pega: [['embiste', 40, 999]], ko: '¡DIMITE!' },
  frigotron: { nombre: 'FRIGOTRÓN', sub: 'Consumo G, mala leche A+++', vida: 3700, an: 36, al: 150, peso: 3, vel: 1.5, d: 130, dura: 460, jefe: 1, grande: 1, chapas: 0, pega: [['punetazo', 34, 48], ['salton', 56, 999]], ko: '¡DESENCHUFADO!' },
  ...FICHAS, ...F3, ...F4, ...F5,
};
export const LEMAS = { ...FRASES, ...L3, ...L4, ...L5, frigotron: ['¡Cierra la puerta!', '¡Se rompe la cadena de frío!', '¡Caduca hoy!', '¡Consumir preferentemente!', '¿Garantía? ¡Ja!'], promesas: ['¡Bajaré los impuestos!', '¡Wifi en las playas!', '¡Puentes de cinco días!', '¡Cañas a un euro!', '¡Yo no conozco a ese señor!'] };
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign;

// M: herramientas del motor { azar, pasa, tira, cerca, suelo, ev }
export function piensa(s, e, M) {
  const D = ENEMIGOS[e.k], N = nivel(s), aviso = ent(D.avisa * N.aviso); if (D.quieto) return; let p = s.a.find(q => q.pid === e.o && q.hp > 0 && q.e !== 'ko'); if (!p || (e.e === 'anda' && s.n % 60 === e.id % 60)) { p = M.cerca(s, e.x); e.o = p ? p.pid : 0; }
  if (!p) { e.vx = 0; if (!['anda', 'entra'].includes(e.e)) M.pasa(e, 'anda'); return; }
  if (M.hondo() && !D.calle && !D.jefe && e.e === 'anda' && Math.abs(p.ho - e.ho) > 1700) e.t = Math.min(e.t, 24); // en la calle ancha, primero a tu línea y luego el golpe
  if (D.jefe && N.aviso > 1 && e.t > 5 && e.t < 25 && s.n % 4 === 0 && !['anda', 'entra', 'cansado', 'mareo'].includes(e.e)) e.t--; // en fácil, los jefes tardan más en soltar el golpe
  if (D.jefe && DE_CALLE.has(e.e)) { jefeCalle(s, e, p, M); return; } // los que usan la calle entera
  if (NUEVOS[e.k]) { NUEVOS[e.k](s, e, p, D, M, N, aviso); return; }
  if (D.jefe) { (e.k === 'frigotron' ? frigotron : promesas)(s, e, p, D, M, N); return; }
  const dx = p.x - e.x, ad = Math.abs(dx), dy = p.y - e.y, d = sg(dx) || 1, libre = () => s.en.filter(q => q !== e && q.o === e.o && (q.e === 'avisa' || q.e === 'ataca')).length < N.juntos && !['tirado', 'levanta', 'ko', 'vuela'].includes(p.e);
  if (D.vuela) {
    if (e.e === 'anda') { e.f = d; const Z = M.zona(s), lejos = 9000 + e.id % 3 * 2600; let tx = p.x + (e.id % 2 ? lejos : -lejos); if (Z && (tx < Z.x0 * 100 || tx > Z.x1 * 100)) tx = 2 * p.x - tx; /* contra la pared, entra por el otro lado */ const ty = p.y + 12500 + e.id % 4 * 900; e.vx = ent((e.vx * 11 + Math.max(-c2(D.vel), Math.min(c2(D.vel), ent((tx - e.x) / 14)))) / 12); e.vy = Math.max(-260, Math.min(260, ent((ty - e.y) / 18))); if (e.t > 70 && Math.abs(tx - e.x) < 7000 && libre()) { M.pasa(e, 'avisa'); e.u = e.n++ % 2; } }
    else if (e.e === 'avisa') { e.f = d; e.vx = ent(e.vx * 0.85); e.vy = 60; if (e.t >= aviso) { if (e.u) { M.tira(s, e, 'regalo', 0, 1000, 0, 0); M.pasa(e, 'recoge'); } else { M.pasa(e, 'ataca'); const t = 24; e.vx = Math.max(-900, Math.min(900, ent(dx / t))); e.vy = Math.max(-900, ent((dy + 3400) / t)); } M.ev({ t: 'grita', e: e.id, k: e.k }); } }
    else if (e.e === 'ataca') { if (e.t > 26) e.vy += 50; if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else if (e.e === 'recoge') { e.vx = ent(e.vx * 0.9); e.vy = Math.min(260, e.vy + 30); if (e.t >= D.recoge) M.pasa(e, 'anda'); }
    else M.pasa(e, 'anda'); return;
  }
  switch (e.e) {
    case 'entra': e.vx = c2(D.vel * 1.5) * e.f; if (e.t > 40) M.pasa(e, 'anda'); break;
    case 'anda': {
      if (e.k === 'portero' && d !== e.f && e.u < 42) { e.u++; e.vx = 0; break; } e.u = 0; // le cuesta darse la vuelta: es el momento de pegarle
      e.f = d; const lejos = e.k === 'patinete' ? 19000 : e.k === 'rata' ? 17500 : e.k === 'bombona' ? 1500 : 5200 + e.id % 4 * 900 + (e.k === 'jamon' ? 1200 : 0); let v = ad > lejos + 1200 ? d : ad < lejos - 2600 ? -d : 0; if (e.k === 'patinete' && ad > 34000) v = d;
      if (v && e.gr && !M.suelo(s, e.x + v * 2600, e.y)) v = 0; e.vx = c2(D.vel * (v === d || e.k === 'rata' ? 1 : 0.7)) * v; // no se tiran a las zanjas
      if (e.t > 26 + e.id % 5 * 9 && Math.abs(dy) < 6000 && e.gr && libre()) { if (e.k === 'patinete' ? ad > 9000 && ad < 36000 : e.k === 'rata' ? ad > 7000 && ad < 30000 : e.k === 'bombona' ? ad < 7600 : ad < lejos + 2200) { M.pasa(e, 'avisa'); e.vx = 0; M.ev({ t: 'avisa', e: e.id, k: e.k }); } } break;
    }
    case 'avisa': e.vx = e.k === 'patinete' ? -40 * e.f : e.k === 'bombona' ? 70 * d : 0; if (e.t < aviso - 10 && e.k !== 'portero') e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; if (D.salta) { e.vx = 560 * e.f; e.vy = e.k === 'gamba' ? 560 : 430; e.gr = 0; } if (e.k === 'portero') e.vx = 760 * e.f; if (e.k === 'rata') { const t = 40; M.tira(s, e, 'llave', e.f * 2000, 4600, Math.max(-900, Math.min(900, ent((dx - e.f * 2000) / t))), ent((p.y + 4200 - e.y - 4600) / t + 17 * t / 2)); } if (e.k === 'bombona') { M.boom(s, e, 0); return; } if (e.k === 'jamon') { e.vx = Math.max(-520, Math.min(520, ent(dx / 30))); e.vy = 900; e.gr = 0; } M.ev({ t: 'grita', e: e.id, k: e.k }); } break;
    case 'ataca':
      if (e.k === 'patinete') { e.vx = 860 * e.f; if (e.t >= D.ataca || (e.gr && !M.suelo(s, e.x + e.f * 2400, e.y))) { e.vx = 200 * e.f; M.pasa(e, 'recoge'); } }
      else if (e.k === 'jamon') { if (e.gr && e.t > 4) { e.vx = 0; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 3200, 1400, q * 430, 0); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); M.pasa(e, 'recoge'); } }
      else if (e.k === 'portero') { e.vx = ent(e.vx * 0.9); if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
      else if (e.t >= D.ataca && e.gr) M.pasa(e, 'recoge'); break;
    case 'recoge': e.vx = ent(e.vx * 0.86); if (e.t >= D.recoge) M.pasa(e, 'anda'); break;
    default: M.pasa(e, 'anda');
  }
}

// Don Promesas. Con la guardia alta aguanta los golpes; tras cada promesa grande se queda sin aliento y ahí duele
function promesas(s, e, p, D, M, N) {
  const Z = M.zona(s), dx = p.x - e.x, ad = Math.abs(dx), d = sg(dx) || 1, rabia = e.hp < e.mx / 2, va = k => { M.pasa(e, k); e.n = 0; M.ev({ t: 'jefe', e: e.id, k }); };
  if (!e.u && e.hp < e.mx * 0.66 && e.e === 'anda') { e.u = 1; va('asesores'); } else if (e.u === 1 && e.hp < e.mx * 0.33 && e.e === 'anda') { e.u = 2; va('asesores'); }
  switch (e.e) {
    case 'entra': e.vx = 0; e.f = -1; e.inv = 2; if (e.t > 130) { M.pasa(e, 'anda'); } break;
    case 'anda': e.f = d; e.vx = ad > 15000 ? c2(D.vel) * d : ad < 7000 ? -c2(D.vel * 0.8) * d : 0; if (e.t > (rabia ? 34 : 62) - prisa(s)) { const L = rabia ? ['papeles', 'embiste', 'carteles', 'grito'] : ['papeles', 'embiste', 'grito', 'carteles']; if (M.hondo()) L.push('chofer'); let k = L[M.azar(s, L.length)]; if (k === e.ul) k = L[(L.indexOf(k) + 1) % L.length]; e.ul = k; e.vx = 0; va(k); } break;
    case 'papeles': { e.vx = 0; const N = rabia ? 5 : 3; if (e.t > 30 && (e.t - 31) % 17 === 0 && e.n < N) { e.f = d; const t = 44; M.tira(s, e, 'papel', e.f * 3400, 9800, Math.max(-900, Math.min(900, ent((dx - e.f * 3400) / t))), ent((p.y + 4000 - e.y - 9800) / t + 17 * t / 2)); e.n++; } if (e.t > 48 + N * 17) M.pasa(e, 'cansado'), e.st = 40; break; }
    case 'embiste': if (e.t < 40) { e.f = d; e.vx = -60 * e.f; } else { e.vx = (rabia ? 1060 : 900) * e.f; const tope = e.f > 0 ? e.x > (Z.x1 - 50) * 100 : e.x < (Z.x0 + 50) * 100; if (tope) { e.vx = 0; M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); if (rabia && !e.n) { e.n = 1; e.f = -e.f; e.t = 14; } else { M.pasa(e, 'cansado'); e.st = 110; } } } break;
    case 'carteles': e.vx = 0; if (e.t === 36) { const N = rabia ? 8 : 5, a = (Z.x1 - Z.x0) / N; for (let i = 0; i < N; i++) { const x = i ? Z.x0 + a * (i + 0.2 + M.azar(s, 60) / 100) : p.x / 100; M.tira(s, e, 'cartel', ent(x * 100) - e.x, 34000 - e.y, 0, 0, 34 + i * 9); } } if (e.t > 120) { M.pasa(e, 'cansado'); e.st = 70; } break;
    // En la calle ancha tiene coche oficial: pasa por la línea de cada uno, una vez detrás de otra
    case 'chofer': { e.vx = 0; e.f = d; const N = rabia ? 4 : 3, G = s.a.filter(M.vivo); if (e.t >= 30 && (e.t - 30) % 42 === 0 && e.n < N && G.length) { const q = G[e.n % G.length]; pideCoche(s, e, M, q.x, e.n % 2 && G.length < 2 ? (q.ho + HONDO / 2) % HONDO : q.ho, e.n % 2 ? 1 : -1); e.n++; } if (e.t > 40 + N * 42) { M.pasa(e, 'cansado'); e.st = 80; } break; }
    case 'grito': e.vx = 0; e.f = d; if (e.t >= 42 && (e.t - 42) % 34 === 0 && e.n < (rabia ? 3 : 2)) { e.n++; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 3400, 1400, q * (rabia ? 560 : 470), 0); M.ev({ t: 'megafono', x: e.x, y: e.y + 9000 }); } if (e.t > (rabia ? 140 : 106)) { M.pasa(e, 'cansado'); e.st = 80; } break;
    case 'asesores': e.vx = 0; e.inv = 2; if (e.t === 50) { const l = M.hondo() ? (e.u === 1 ? ['barra', 'barra'] : ['barra', 'ladron', 'rico']) : e.u === 1 ? ['croqueta', 'croqueta'] : ['croqueta', 'patinete']; for (let i = 0; i < l.length + Math.max(0, s.a.length - 2); i++) M.nace(s, l[i % l.length], i % 2 ? Z.x1 + 40 : Z.x0 - 40, 0, i % 2 ? -1 : 1); } if (e.t > 84) M.pasa(e, 'anda'); break;
    case 'cansado': e.vx = 0; if (e.t >= e.st * aliento(s)) { M.pasa(e, 'anda'); e.st = 0; e.gu = D.dura; } break;
    default: M.pasa(e, 'anda');
  }
}

// Frigotrón: cubitos por alto, pescado a la altura de la cara (agáchate), aliento helado por delante y un salto que hace temblar el suelo
function frigotron(s, e, p, D, M, N) {
  const Z = M.zona(s), dx = p.x - e.x, ad = Math.abs(dx), d = sg(dx) || 1, rabia = e.hp < e.mx / 2, va = k => { M.pasa(e, k); e.n = 0; M.ev({ t: 'jefe', e: e.id, k }); }, cansa = n => { M.pasa(e, 'cansado'); e.st = n; e.vx = 0; };
  if (e.e === 'anda' && (!e.u && e.hp < e.mx * 0.66 || e.u === 1 && e.hp < e.mx * 0.33)) { e.u++; va('pedido'); }
  switch (e.e) {
    case 'entra': e.vx = 0; e.f = -1; e.inv = 2; if (e.t > 130) M.pasa(e, 'anda'); break;
    case 'anda': e.f = d; e.vx = ad > 14000 ? c2(D.vel) * d : ad < 6000 ? -c2(D.vel * 0.7) * d : 0; if (e.t > (rabia ? 32 : 58) - prisa(s)) { const L = ad < 9500 ? ['punetazo', 'helada', 'pez', 'salton', 'cubitos'] : ['pez', 'cubitos', 'salton', 'helada']; if (M.hondo()) L.push('abanico', 'abanico'); let k = L[M.azar(s, L.length)]; if (k === e.ul) k = L[(L.indexOf(k) + 1) % L.length]; e.ul = k; e.vx = 0; va(k); } break;
    case 'cubitos': { e.vx = 0; const n = rabia ? 6 : 4; if (e.t > 30 && (e.t - 31) % 13 === 0 && e.n < n) { e.f = d; const t = 46; M.tira(s, e, 'cubito', e.f * 5000, 10800, Math.max(-900, Math.min(900, ent((dx - e.f * 5000) / t) + (e.n - n / 2) * 55)), ent((p.y + 4000 - e.y - 10800) / t + 17 * t / 2)); e.n++; } if (e.t > 48 + n * 13) cansa(46); break; }
    case 'pez': e.vx = 0; if (e.t < 40) e.f = d; if (e.t >= 44 && (e.t - 44) % 30 === 0 && e.n < (rabia ? 3 : 2)) { M.tira(s, e, 'pez', e.f * 5000, 8600, e.f * (rabia ? 900 : 760), 0); e.n++; } if (e.t > (rabia ? 140 : 108)) cansa(60); break;
    case 'punetazo': if (e.t < 30) { e.f = d; e.vx = -50 * e.f; } else e.vx = e.t < 46 ? 560 * e.f : ent(e.vx * 0.8); if (e.t > 62) { if (rabia && !e.n) { M.pasa(e, 'punetazo'); e.n = 1; e.t = 6; } else cansa(64); } break;
    case 'salton': if (e.t < 40) { e.vx = 0; e.f = d; } else if (e.t === 40) { e.gr = 0; e.vy = 1350; e.vx = Math.max(-700, Math.min(700, ent(dx / 46))); } else if (e.gr) { e.vx = 0; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 4200, 1400, q * (rabia ? 580 : 480), 0); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); if (rabia && e.n < 1) { M.pasa(e, 'salton'); e.n = 1; e.t = 10; } else cansa(92); } e.x = Math.max(Z.x0 * 100 + 4000, Math.min(Z.x1 * 100 - 4000, e.x)); break;
    case 'helada': e.vx = 0; if (e.t < 36) e.f = d; if (e.t >= 42 && e.t < 100 && e.t % 6 === 0) M.helada(s, e, 21500); if (e.t > 112) cansa(86); break;
    case 'pedido': e.vx = 0; e.inv = 2; if (e.t === 50) { const l = e.u === 1 ? ['rata', 'bombona'] : ['bombona', 'rata', 'bombona']; for (let i = 0; i < l.length + Math.max(0, s.a.length - 2); i++) M.nace(s, l[i % l.length], i % 2 ? Z.x1 + 40 : Z.x0 - 40, 0, i % 2 ? -1 : 1); } if (e.t > 84) M.pasa(e, 'anda'); break;
    case 'cansado': e.vx = 0; if (e.t >= e.st * aliento(s)) { M.pasa(e, 'anda'); e.st = 0; e.gu = D.dura; } break;
    default: M.pasa(e, 'anda');
  }
}

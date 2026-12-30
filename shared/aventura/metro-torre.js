// Enemigos y jefes de la quinta y la sexta etapa: el metro y la torre. Mismas medidas y mismos estados que en enemigos.js.
import { anda, cansa, cerco, grita, jefe, llama } from './costa-feria.js';
import { tren } from './decorado.js';
import { etapa } from './etapas.js';

export const FICHAS = {
  // El metro. caja: hasta dónde llega el golpe
  maleta: { nombre: 'Maleta sin dueño', vida: 105, an: 21, al: 46, peso: 0.9, vel: 2.2, d: 65, avisa: 26, ataca: 96, recoge: 44, chapas: 2, flojo: 1, caja: [-14, 28, 0, 42] },
  senora: { nombre: 'Señora del asiento', vida: 175, an: 21, al: 76, peso: 1.1, vel: 1.6, d: 85, avisa: 30, ataca: 90, recoge: 50, chapas: 3, caja: [-18, 44, 4, 70], pega: [['ataca', 6, 99], ['bolsazo', 5, 14]] },
  musico: { nombre: 'Músico de vagón', vida: 150, an: 20, al: 82, peso: 1, vel: 1.6, d: 0, avisa: 34, ataca: 150, recoge: 60, chapas: 4 },
  mochila: { nombre: 'Mochilero', vida: 500, an: 30, al: 100, peso: 1.7, vel: 1.15, d: 120, avisa: 40, ataca: 64, recoge: 84, dura: 200, guardia: 1, espalda: 1, chapas: 6, grande: 1, caja: [-52, 52, 8, 86] },
  revisor: { nombre: 'EL REVISOR', sub: 'Su billete. Y el de su madre', vida: 4700, an: 30, al: 156, peso: 3, vel: 1.8, d: 125, dura: 500, jefe: 1, grande: 1, chapas: 0, caja: [-22, 74, -4, 116], pega: [['pica', 34, 54], ['cuelga', 44, 999]], ko: '¡FIN DE TRAYECTO!' },
};
export const FRASES = {
  revisor: ['¡Billete, por favor!', '¡Eso es de otra zona!', '¡Son cien euros!', '¡Próxima estación: el suelo!', '¡Dejen salir antes de entrar!'],
};
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign, lim = (v, a, b) => (v < a ? a : v > b ? b : v);

export const NUEVOS = {
  // Pasa rodando, da media vuelta y vuelve a pasar: se salta
  maleta(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 13000, 26000, 3000)) return; const d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { e.vx = -30 * e.f; if (e.t < aviso - 8) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t < 40) e.vx = 720 * e.f; else if (e.t < 54) e.vx = ent(e.vx * 0.8); else { if (e.t === 54) e.f = d; e.vx = 720 * e.f; } if (e.gr && !M.suelo(s, e.x + e.f * 2600, e.y)) e.vx = 0; if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Ha visto un asiento y es el tuyo: salta encima y, al caer, bolsazo
  senora(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 15000, 23000)) return; const dx = p.x - e.x, d = sg(dx) || 1;
    if (e.e === 'avisa') { e.vx = 0; e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.gr = 0; e.vy = 1000; e.vx = lim(ent(dx / 35), -680, 680); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.gr && e.t > 3) { e.vx = 0; e.f = d; M.pasa(e, 'bolsazo'); M.ev({ t: 'planta', x: e.x, y: e.y, g: 1 }); } }
    else if (e.e === 'bolsazo') { e.vx = e.t < 10 ? 320 * e.f : 0; if (e.t > 24) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Se queda lejos y toca: cura a los suyos y suelta notas que persiguen despacio. Es el primero al que hay que callar
  musico(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 21000, 42000)) return; e.f = sg(p.x - e.x) || 1; e.vx = 0;
    if (e.e === 'avisa') { if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; } }
    else if (e.e === 'ataca') {
      if (e.t % 50 === 10) { let n = 0; for (const q of s.en) if (q !== e && q.hp > 0 && q.hp < q.mx && Math.abs(q.x - e.x) < 34000 && !M.zona(s)?.jefe) { q.hp = Math.min(q.mx, q.hp + 45); n++; } M.ev({ t: 'acorde', e: e.id, x: e.x, y: e.y + 5200, k: ++e.n, n }); const t = 80; M.tira(s, e, 'nota', e.f * 2600, 5400, lim(ent((p.x - e.x - e.f * 2600) / t), -360, 360), lim(ent((p.y + 4400 - e.y - 5400) / t), -160, 160)); }
      if (e.t >= D.ataca) M.pasa(e, 'recoge');
    } else M.pasa(e, 'anda');
  },
  // La mochila para los golpes por la espalda. Se gira sin mirar y barre a los dos lados; luego le puede el peso
  mochila(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 5400, 9000)) return; const d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 10) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = 300 * e.f; if (!M.suelo(s, e.x + e.f * 3000, e.y)) e.vx = 0; if (e.t >= D.ataca) { e.vx = 0; M.pasa(e, 'recoge'); } }
    else M.pasa(e, 'anda');
  },

  // El Revisor: multas altas y bajas, picotazo con la taladradora, silbato y un viaje colgado de la barra (agáchate). Cuando viene el tren se sube a la barra, salvo que lo pilles cansado: entonces el tren se lo lleva por delante
  revisor(s, e, p, D, M, N) {
    const Z = M.zona(s), dx = p.x - e.x, d = sg(dx) || 1, rabia = e.hp < e.mx / 2, i = Z ? etapa(s.et).pisos.findIndex(q => q.k === 'tren' && q.mv.a === Z.x0) : -1, T = i >= 0 ? tren(s, etapa(s.et).pisos[i]) : null;
    if (T && e.e === 'anda' && (T.t > T.sale - 50 && T.t < T.sale || T.on)) { M.pasa(e, 'esquiva'); e.vx = 0; M.ev({ t: 'jefe', e: e.id, k: 'esquiva' }); }
    if (jefe(s, e, p, D, M, N, 'plantilla', ad => (ad < 11000 ? ['pica', 'multas', 'silbato', 'cuelga'] : ['multas', 'cuelga', 'pica', 'silbato']))) return;
    const alza = y => { e.gr = 0; e.vy = 56; e.y += ent((y - e.y) / 5); };
    switch (e.e) {
      case 'multas': { e.vx = 0; const n = rabia ? 6 : 4; if (e.t < 32) e.f = d; if (e.t >= 34 && (e.t - 34) % 20 === 0 && e.n < n) { M.tira(s, e, 'multa', e.f * 4600, (e.n + e.u) % 2 ? 2300 : 8200, (rabia ? 760 : 640) * e.f, 0); e.n++; M.ev({ t: 'scratch', e: e.id, x: e.x, y: e.y + 6000, k: e.n }); } if (e.t > 60 + n * 20) cansa(e, M, 72); break; }
      case 'pica': if (e.t < 32) { e.f = d; e.vx = -50 * e.f; } else if (e.t < 48) e.vx = 1050 * e.f; else e.vx = ent(e.vx * 0.8); if (e.t === 38) M.ev({ t: 'clac', e: e.id, x: e.x + e.f * 6000, y: e.y + 6000 }); if (e.t > 62) { if (rabia && e.n < 1) { M.pasa(e, 'pica'); e.n = 1; e.t = 16; } else cansa(e, M, 86); } cerco(e, Z); break;
      case 'silbato': { e.vx = 0; e.f = d; const n = rabia ? 3 : 2; if (e.t >= 42 && (e.t - 42) % 40 === 0 && e.n < n) { e.n++; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 3400, 1400, q * (rabia ? 580 : 480), 0); M.ev({ t: 'pita', e: e.id, x: e.x, y: e.y + 11000, k: e.n }); } if (e.t > 50 + n * 40) cansa(e, M, 78); break; }
      case 'cuelga': if (e.t < 30) { e.vx = 0; e.f = d; } else if (e.t < 44) { e.vx = 0; alza(8300); } else { e.gr = 0; e.vy = 56; e.y = 8300; e.vx = (rabia ? 820 : 690) * e.f; if (e.f > 0 ? e.x > (Z.x1 - 60) * 100 : e.x < (Z.x0 + 60) * 100) { if (rabia && !e.n) { e.n = 1; e.f = -e.f; } else { e.vy = 0; cansa(e, M, 90); } } } cerco(e, Z); break;
      case 'esquiva': e.inv = 3; e.vx = 0; if (T && (T.on || T.t > T.sale - 60) && e.t < 260) alza(21000); else if (e.gr) { for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 4200, 1400, q * 480, 0); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); cansa(e, M, 64); } break;
      case 'plantilla': llama(s, e, M, e.u === 1 ? ['maleta', 'senora'] : ['mochila', 'maleta', 'musico']); break;
      default: M.pasa(e, 'anda');
    }
  },
};

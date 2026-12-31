// Enemigos y jefes de la tercera y la cuarta etapa: el paseo marítimo y la feria. Mismas medidas y mismos estados que en enemigos.js.
import { aliento } from './dificultad.js';
import { calambre, LUZ } from './decorado.js';

export const FICHAS = {
  // El paseo
  gamba: { nombre: 'Gamba con prisa', vida: 95, an: 17, al: 46, peso: 0.85, vel: 2.1, d: 60, avisa: 24, ataca: 22, recoge: 38, chapas: 2, salta: 1 },
  cangrejo: { nombre: 'Cangrejo guiri', vida: 190, an: 25, al: 50, peso: 1.2, vel: 1.7, d: 95, avisa: 26, ataca: 60, recoge: 62, chapas: 3 },
  pulpo: { nombre: 'Pulpo camarero', vida: 210, an: 24, al: 80, peso: 1.2, vel: 0.9, d: 0, avisa: 36, ataca: 40, recoge: 66, chapas: 3 },
  medusa: { nombre: 'Medusa con mala leche', vida: 95, an: 22, al: 46, peso: 0.8, vel: 1.25, vuela: 1, d: 75, avisa: 34, ataca: 84, recoge: 74, chapas: 2, chispa: 1, flojo: 1 },
  sandia: { nombre: 'Sandía rodante', vida: 540, an: 31, al: 78, peso: 1.7, vel: 1, d: 130, avisa: 46, ataca: 230, recoge: 60, dura: 190, chapas: 6, grande: 1 },
  gordzilla: { nombre: 'GORDZILLA', sub: 'Vino a destruir la ciudad, se quedó por las tapas', vida: 4100, an: 34, al: 156, peso: 3, vel: 1.5, d: 130, dura: 480, jefe: 1, grande: 1, chapas: 0, pega: [['mordisco', 0, 14], ['pisoton', 56, 999]], ko: '¡LA CUENTA!' },
  // La feria
  peluche: { nombre: 'Peluche de tómbola', vida: 165, an: 22, al: 66, peso: 1.1, vel: 1.6, d: 75, avisa: 26, ataca: 40, recoge: 40, chapas: 2, flojo: 1, pega: [['ataca', 0, 10], ['ataca', 22, 34]] },
  churro: { nombre: 'Churro chulo', vida: 140, an: 15, al: 82, peso: 0.9, vel: 1.9, d: 0, avisa: 34, ataca: 18, recoge: 78, chapas: 3 },
  altavoz: { nombre: 'Altavoz pesado', vida: 260, an: 25, al: 74, peso: 1.5, vel: 1.25, d: 80, avisa: 42, ataca: 78, recoge: 64, chapas: 3, radio: 9600 },
  forzudo: { nombre: 'Forzudo del mazo', vida: 600, an: 30, al: 116, peso: 1.8, vel: 1.05, d: 140, avisa: 40, ataca: 104, recoge: 96, dura: 230, chapas: 7, grande: 1, pega: [['ataca', 0, 8], ['ataca', 40, 48], ['ataca', 80, 90]] },
  batidora: { nombre: 'DJ BATIDORA', sub: 'Pincha, corta y tritura', vida: 4600, an: 34, al: 158, peso: 3, vel: 1.6, d: 125, dura: 500, jefe: 1, grande: 1, chapas: 0, pega: [['licua', 44, 999]], ko: '¡SE FUE LA LUZ!' },
};
export const FRASES = {
  gordzilla: ['¡Otra de bravas!', '¿Esto lleva alioli?', '¡Ponme lo de siempre!', '¡Y una de calamares!', '¡Invita la ciudad!'],
  batidora: ['¡Manos arriba!', '¡Esta la conocéis!', '¡No se admiten peticiones!', '¡Subidón!', '¡Una más y cerramos!'],
};
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const SUELO = ['tirado', 'levanta', 'ko', 'vuela'];
export const libre = (s, e, p, N) => s.en.filter(q => q !== e && q.o === e.o && ['avisa', 'ataca', 'bajo', 'sale'].includes(q.e)).length < N.juntos && !SUELO.includes(p.e);
// Lo que comparten los de a pie: acercarse hasta su distancia, avisar y recuperarse. Devuelve verdadero si ya está todo dicho en este tic
export function anda(s, e, p, D, M, N, lejos, alcance, cerca = 0) {
  const dx = p.x - e.x, ad = Math.abs(dx), d = sg(dx) || 1;
  if (e.e === 'entra') { e.vx = c2(D.vel * 1.5) * e.f; if (e.t > 40) M.pasa(e, 'anda'); return true; }
  if (e.e === 'recoge') { e.vx = ent(e.vx * 0.86); if (e.t >= D.recoge) M.pasa(e, 'anda'); return true; }
  if (e.e !== 'anda') return false;
  e.f = d; let v = ad > lejos + 1200 ? d : ad < lejos - 2600 ? -d : 0; if (v && e.gr && !M.suelo(s, e.x + v * 2600, e.y)) v = 0; e.vx = c2(D.vel * (v === d ? 1 : 0.7)) * v;
  if (e.t > 26 + e.id % 5 * 9 && Math.abs(p.y - e.y) < 6000 && e.gr && ad < alcance && ad > cerca && libre(s, e, p, N)) { M.pasa(e, 'avisa'); e.vx = 0; e.n = 0; M.ev({ t: 'avisa', e: e.id, k: e.k }); } return true;
}
export const grita = (e, M) => M.ev({ t: 'grita', e: e.id, k: e.k });
export const cerco = (e, Z) => { if (Z) e.x = lim(e.x, Z.x0 * 100 + 4000, Z.x1 * 100 - 4000); };

// ---------- Jefes: lo que comparten ----------
export const prisa = s => Math.min(22, 7 * (s.a.length - 1)); // entre muchos se lo piensa menos
export function jefe(s, e, p, D, M, N, refuerzo, elige) {
  const dx = p.x - e.x, ad = Math.abs(dx), d = sg(dx) || 1, rabia = e.hp < e.mx / 2, va = k => { M.pasa(e, k); e.n = 0; e.vx = 0; M.ev({ t: 'jefe', e: e.id, k }); };
  if (e.e === 'anda' && (!e.u && e.hp < e.mx * 0.66 || e.u === 1 && e.hp < e.mx * 0.33)) { e.u++; va(refuerzo); return true; }
  switch (e.e) {
    case 'entra': e.vx = 0; e.f = -1; e.inv = 2; if (e.t > 130) M.pasa(e, 'anda'); return true;
    case 'anda': e.f = d; e.vx = ad > 14000 ? c2(D.vel) * d : ad < 6500 ? -c2(D.vel * 0.7) * d : 0; if (e.t > (rabia ? 32 : 58) - prisa(s)) { const L = elige(ad, rabia); let k = L[M.azar(s, L.length)]; if (k === e.ul) k = L[(L.indexOf(k) + 1) % L.length]; e.ul = k; va(k); } return true;
    case 'cansado': e.vx = 0; if (e.t >= e.st * aliento(s)) { M.pasa(e, 'anda'); e.st = 0; e.gu = D.dura; } return true;
    default: return false;
  }
}
export const llama = (s, e, M, L) => { const Z = M.zona(s); e.vx = 0; e.inv = 2; if (e.t === 50) for (let i = 0; i < L.length + Math.max(0, s.a.length - 2); i++) M.nace(s, L[i % L.length], i % 2 ? Z.x1 + 40 : Z.x0 - 40, 0, i % 2 ? -1 : 1); if (e.t > 84) M.pasa(e, 'anda'); };
export const cansa = (e, M, n) => { M.pasa(e, 'cansado'); e.st = n; e.vx = 0; };

export const NUEVOS = {
  // Se entierra, persigue por debajo de la arena y sale justo donde estabas
  cangrejo(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 14000, 24000)) return; const dx = p.x - e.x, d = sg(dx) || 1;
    if (e.e === 'avisa') { e.vx = 0; if (e.t >= aviso) { M.pasa(e, 'bajo'); grita(e, M); } }
    else if (e.e === 'bajo') { e.inv = 3; e.f = d; e.vx = Math.abs(dx) > 600 ? 330 * d : 0; if (!M.suelo(s, e.x + d * 2600, e.y)) e.vx = 0; if (e.t > 26 && Math.abs(dx) < 1500 || e.t > 96) { M.pasa(e, 'sale'); e.vx = 0; } }
    else if (e.e === 'sale') { e.inv = 3; e.vx = 0; if (e.t >= ent(24 * N.aviso)) { M.pasa(e, 'ataca'); e.gr = 0; e.vy = 960; M.ev({ t: 'surge', x: e.x, y: e.y, k: e.id }); } }
    else if (e.e === 'ataca') { if (e.gr && e.t > 3) { e.vx = 0; M.pasa(e, 'recoge'); } }
    else M.pasa(e, 'anda');
  },
  // Tres platos en abanico; se devuelven de un golpe
  pulpo(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 18500, 32000, 6000)) return; const d = sg(p.x - e.x) || 1; e.vx = 0;
    if (e.e === 'avisa') { e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; } }
    else if (e.e === 'ataca') { if (e.t % 13 === 1 && e.n < 3) { M.tira(s, e, 'plato', e.f * 2600, 5200, 560 * e.f, [70, 10, 150][e.n]); e.n++; grita(e, M); } if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Flota hacia ti y se enciende. Encendida no se toca; apagada, un golpe y fuera
  medusa(s, e, p, D, M, N, aviso) {
    const dx = p.x - e.x, ty = p.y + 1800, hacia = k => { e.vx = ent((e.vx * 9 + lim(ent(dx / 12), -c2(D.vel * k), c2(D.vel * k))) / 10); e.vy = lim(ent((ty - e.y + Math.sin((s.n + e.id * 40) / 22) * 1400) / 14), -170, 170); }; e.f = sg(dx) || 1;
    switch (e.e) {
      case 'anda': hacia(1); if (e.t > 40 && Math.abs(dx) < 9000 && Math.abs(ty - e.y) < 6000 && libre(s, e, p, N)) { M.pasa(e, 'avisa'); M.ev({ t: 'avisa', e: e.id, k: e.k }); } break;
      case 'avisa': e.vx = ent(e.vx * 0.85); e.vy = 40; if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } break;
      case 'ataca': hacia(0.8); if (e.t >= D.ataca) M.pasa(e, 'recoge'); break;
      case 'recoge': e.vx = ent(e.vx * 0.9); e.vy = ent((p.y + 1400 - e.y) / 20); if (e.t >= D.recoge) M.pasa(e, 'anda'); break;
      default: M.pasa(e, 'anda');
    }
  },
  // Rueda de lado a lado rebotando en las paredes; al parar queda mareada
  sandia(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 16000, 34000)) return; const Z = M.zona(s), d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { if (e.t < aviso - 10) e.f = d; e.vx = -30 * e.f; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; grita(e, M); } }
    else if (e.e === 'ataca') {
      e.vx = 740 * e.f; const borde = Z && e.z ? (e.f > 0 ? e.x > (Z.x1 - 34) * 100 : e.x < (Z.x0 + 34) * 100) : e.gr && !M.suelo(s, e.x + e.f * 3000, e.y);
      if (borde) { e.n++; e.f = -e.f; e.vx = 0; M.ev({ t: 'planta', x: e.x, y: e.y, g: 1 }); } if (borde && e.n >= 2 || e.t >= (Z && e.z ? D.ataca : 90)) { M.pasa(e, 'mareo'); e.st = 100; e.vx = 0; }
    } else M.pasa(e, 'anda');
  },
  // Dos zarpazos seguidos
  peluche(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 5200 + e.id % 4 * 900, 7800)) return; const d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 8) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.vx = 420 * e.f; grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = ent(e.vx * 0.88); if (e.t === 20) { e.f = d; e.vx = 460 * e.f; } if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Lanza un lazo que va y vuelve
  churro(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 17000, 30000, 5000)) return; const d = sg(p.x - e.x) || 1; e.vx = 0;
    if (e.e === 'avisa') { e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); M.tira(s, e, 'lazo', e.f * 2200, e.id % 2 ? 6200 : 2600, 700 * e.f, 0); s.pr.at(-1).m = e.f; grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Se planta y suelta tres golpes de sonido a su alrededor: salta cada uno o aléjate
  altavoz(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 4800, 9000)) return; e.vx = 0;
    if (e.e === 'avisa') { if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; } }
    else if (e.e === 'ataca') { if (e.t % 26 === 1 && e.n < 3) { e.n++; M.ev({ t: 'bum', e: e.id, x: e.x, y: e.y + 3600, k: e.n }); for (const q of s.a) if (M.vivo(q) && q.inv <= 0 && q.e !== 'tirado' && Math.abs(q.x - e.x) < D.radio && q.y - e.y < 3800 && q.y - e.y > -2000 && M.junto(q, e, 5200)) M.recibe(s, q, { d: D.d, sale: e.n === 3 }, sg(q.x - e.x) || 1, q.x, q.y + 4500); } if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Tres mazazos avanzando, cada uno con su onda; luego no puede ni con el mazo
  forzudo(s, e, p, D, M, N, aviso) {
    if (anda(s, e, p, D, M, N, 7000, 10500)) return; const d = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 10) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); e.n = 0; grita(e, M); } }
    else if (e.e === 'ataca') {
      const q = e.t % 40; e.vx = q > 16 && q < 34 ? 260 * e.f : ent(e.vx * 0.6); if (e.vx && !M.suelo(s, e.x + e.f * 3000, e.y)) e.vx = 0; if (q === 20) e.f = d;
      if (q === 4 && e.n < 3) { e.n++; M.tira(s, e, 'onda', e.f * 6800, 1400, e.f * (e.n === 3 ? 620 : 440), 0); M.ev({ t: 'planta', x: e.x + e.f * 6000, y: e.y, g: 1 }); } if (e.t >= D.ataca) { e.vx = 0; M.pasa(e, 'recoge'); }
    } else M.pasa(e, 'anda');
  },

  // Gordzilla: alioli que se queda en el suelo, coletazo por abajo (salta), pisotón y una aspiración que se traga lo que pille. Si le tiras algo mientras aspira, se atraganta
  gordzilla(s, e, p, D, M, N) {
    if (jefe(s, e, p, D, M, N, 'ronda', (ad, r) => [...(ad < 10500 ? ['coletazo', 'aspira', 'pisoton', 'alioli'] : r ? ['aspira', 'alioli', 'pisoton'] : ['alioli', 'aspira', 'pisoton']), ...(M.hondo() ? ['carriles', 'carriles'] : [])])) return;
    const Z = M.zona(s), dx = p.x - e.x, d = sg(dx) || 1, rabia = e.hp < e.mx / 2;
    switch (e.e) {
      case 'alioli': { e.vx = 0; const n = rabia ? 5 : 3; if (e.t > 34 && (e.t - 35) % 18 === 0 && e.n < n) { e.f = d; const t = 48, x = e.f * 5600, y = 11400; M.tira(s, e, 'alioli', x, y, lim(ent((dx - x) / t) + (e.n - (n >> 1)) * 70, -900, 900), ent((p.y + 2000 - e.y - y) / t + 17 * t / 2)); e.n++; } if (e.t > 52 + n * 18) cansa(e, M, 60); break; }
      case 'coletazo': // la cola barre a los dos lados, a ras de suelo
        e.vx = 0; if (e.t < 34) e.f = d; if (e.t === 44 || rabia && e.t === 78) { M.ev({ t: 'coletazo', e: e.id, x: e.x, y: e.y, f: e.f, k: e.t }); for (const q of s.a) if (M.vivo(q) && q.inv <= 0 && q.e !== 'tirado' && Math.abs(q.x - e.x) < 17500 && q.y - e.y < 3400 && M.junto(q, e, 5200)) M.recibe(s, q, { d: 115, sale: 1, recio: 1 }, sg(q.x - e.x) || 1, q.x, q.y + 2000); } if (e.t > (rabia ? 104 : 70)) cansa(e, M, 74); break;
      case 'aspira': {
        e.vx = 0; if (e.t < 36) { e.f = d; break; } if (e.t > (rabia ? 170 : 146)) { cansa(e, M, 90); break; }
        const boca = e.x + e.f * 5200; for (const q of s.a) { const a = (q.x - e.x) * e.f; if (!M.vivo(q) || a < 0 || a > 42000 || !M.junto(q, e, 5000) || SUELO.includes(q.e) || q.e === 'rueda') continue; q.x -= e.f * Math.min(q.gr ? 255 : 300, Math.max(0, (q.x - boca) * e.f)); q.ho += lim(e.ho - q.ho, -60, 60); if (q.inv <= 0 && Math.abs(q.x - boca) < 2600 && q.y - e.y < 9000) { M.pasa(e, 'mordisco'); e.vx = 0; return; } } break;
      }
      case 'mordisco': e.vx = ent(e.vx * 0.8); if (e.t > 30) cansa(e, M, 50); break;
      case 'pisoton': if (e.t < 40) { e.vx = 0; e.f = d; } else if (e.t === 40) { e.gr = 0; e.vy = 1280; e.vx = lim(ent(dx / 44), -680, 680); } else if (e.gr) { e.vx = 0; for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 4200, 1400, q * (rabia ? 600 : 490), 0); M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); if (rabia && e.n < 1) { M.pasa(e, 'pisoton'); e.n = 1; e.t = 10; } else cansa(e, M, 90); } cerco(e, Z); break;
      case 'ronda': llama(s, e, M, e.u === 1 ? ['gamba', 'cangrejo'] : ['pulpo', 'gamba', 'gamba']); break;
      default: M.pasa(e, 'anda');
    }
  },
  // DJ Batidora: discos que van y vuelven, graves que entran por los dos lados, la pista encendida y el modo turbo, que lo deja mareado
  batidora(s, e, p, D, M, N) {
    if (jefe(s, e, p, D, M, N, 'publico', ad => [...(ad < 10000 ? ['licua', 'graves', 'pista', 'discos'] : ['discos', 'pista', 'graves', 'licua']), ...(M.hondo() ? ['corro', 'corro'] : [])])) return;
    const Z = M.zona(s), dx = p.x - e.x, d = sg(dx) || 1, rabia = e.hp < e.mx / 2;
    switch (e.e) {
      case 'discos': { e.vx = 0; const n = rabia ? 4 : 3; if (e.t < 34) e.f = d; if (e.t >= 36 && (e.t - 36) % 34 === 0 && e.n < n) { M.tira(s, e, 'disco', e.f * 5000, (e.n + e.u) % 2 ? 2200 : 8400, (rabia ? 860 : 760) * e.f, 0); s.pr.at(-1).m = e.f; e.n++; M.ev({ t: 'scratch', e: e.id, x: e.x, y: e.y + 9000, k: e.n }); } if (e.t > 80 + n * 34) cansa(e, M, 72); break; }
      case 'graves': { e.vx = 0; e.f = d; const n = rabia ? 4 : 3; if (e.t >= 44 && (e.t - 44) % 46 === 0 && e.n < n) { e.n++; for (const q of [-1, 1]) M.tira(s, e, 'onda', (q > 0 ? Z.x0 * 100 + 1500 : Z.x1 * 100 - 1500) - e.x, 1400 - e.y, q * (rabia ? 560 : 470), 0).ho = M.hondo() ? lim(p.ho + q * 1500, 0, M.hondo()) : 0; M.ev({ t: 'bum', e: e.id, x: e.x, y: e.y + 6000, k: e.n }); } if (e.t > 60 + n * 46) cansa(e, M, 76); break; }
      case 'pista': { e.vx = 0; e.f = d; if (e.t < 40) break; const t = e.t - 40, w = (Z.x1 - Z.x0) / 7; calambre(s, t, Z.x0, 7, w, 0, M, 95); if (t >= LUZ.turno * (rabia ? 4 : 3)) cansa(e, M, 70); break; }
      case 'licua': if (e.t < 44) { e.f = d; e.vx = -40 * e.f; } else {
        e.vx = (rabia ? 880 : 740) * e.f; const tope = e.f > 0 ? e.x > (Z.x1 - 50) * 100 : e.x < (Z.x0 + 50) * 100; if (tope) { M.ev({ t: 'planta', x: e.x, y: e.y, g: 2 }); e.f = -e.f; e.vx = 0; if (++e.n >= (rabia ? 4 : 2)) { cansa(e, M, 130); break; } } cerco(e, Z);
      } break;
      case 'publico': llama(s, e, M, e.u === 1 ? ['peluche', 'churro'] : ['altavoz', 'peluche', 'churro']); break;
      default: M.pasa(e, 'anda');
    }
  },
};

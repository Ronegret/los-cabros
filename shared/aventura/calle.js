// La calle con profundidad, «yo contra el barrio»: se anda también hacia el fondo y hacia la pantalla. Aquí están sus malos, lo que cae de los balcones y cómo juega la máquina.
// ho, en centésimas de px: 0 es la pared de las casas y HONDO el borde de abajo. Los golpes solo entran si se está más o menos en la misma línea.
import { ayudaAncha } from './momentos.js';
import { BTN } from '../config.js';
import { alza, baldosa, LUZ } from './decorado.js';
import { etapa } from './etapas.js';

import { HONDO } from './hondo.js'; export { HONDO };
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const SUELO = ['tirado', 'levanta', 'ko', 'vuela'];

export const FICHAS = {
  borracho: { nombre: 'Borracho de jarra', calle: 1, vida: 190, an: 20, al: 88, peso: 1.1, vel: 1.15, d: 70, avisa: 34, ataca: 18, recoge: 56, chapas: 3, flojo: 1, caja: [4, 56, 20, 74], pega: [['vomita', 4, 22]] },
  barra: { nombre: 'Hincha de la barra', calle: 1, vida: 165, an: 19, al: 90, peso: 1, vel: 1.95, d: 65, avisa: 24, ataca: 20, recoge: 38, chapas: 2, flojo: 1, caja: [-4, 62, 16, 88], pega: [['ataca', 2, 12]] },
  bombo: { nombre: 'El del bombo', calle: 1, vida: 500, an: 30, al: 108, peso: 1.7, vel: 1.05, d: 110, avisa: 46, ataca: 46, recoge: 80, dura: 190, chapas: 7, grande: 1, radio: 13000 },
  ladron: { nombre: 'Mano larga', calle: 1, vida: 120, an: 18, al: 84, peso: 0.9, vel: 2.7, d: 30, avisa: 18, ataca: 18, recoge: 44, chapas: 2, flojo: 1, roba: 1, caja: [0, 46, 10, 74], pega: [['ataca', 1, 14]] },
  rico: { nombre: 'El del descapotable', calle: 1, vida: 150, an: 18, al: 94, peso: 1, vel: 1.7, d: 0, avisa: 44, ataca: 30, recoge: 96, chapas: 8 },
};
export const FRASES = { rico: ['¿Sabes cuánto cuesta?', '¡Papá me compra otro!', '¡Aparta, peatón!', '¡Es de renting!'], abuelos: ['¡Que hay gente durmiendo!', '¡A la cama!', '¡Os vais a enterar!', '¡Llamo a la policía!'] };
// an y al: el tamaño del coche; wh: lo ancho que es en profundidad; moja: el redondel del cubo; frio: lo que se tarda en secarse
export const TIROS_CALLE = {
  jarra: { r: 12, d: 65, g: 15, flojo: 1 }, vomito: { r: 20, d: 40, g: 0, vida: 260, suelo: 1, flojo: 1, queda: 1, wh: 1500 },
  coche: { r: 30, an: 88, al: 50, d: 170, g: 0, vida: 118, suelo: 1, queda: 1, wh: 2300, coche: 1 },
  // Lo que cruza en cada sitio: carretilla, ola, coche de choque, tren y monedón
  toro: { r: 30, an: 62, al: 72, d: 135, g: 0, vida: 205, vel: 880, suelo: 1, queda: 1, wh: 2200, coche: 1 },
  ola: { r: 30, an: 100, al: 40, d: 75, g: 0, vida: 190, vel: 980, suelo: 1, queda: 1, wh: 3000, coche: 1, fijo: 11000 },
  auto: { r: 30, an: 50, al: 48, d: 95, g: 0, vida: 145, vel: 1300, suelo: 1, queda: 1, wh: 2000, coche: 1 },
  convoy: { r: 30, an: 205, al: 104, d: 185, g: 0, vida: 116, vel: 2000, suelo: 1, queda: 1, wh: 2500, coche: 1 },
  expreso: { r: 30, an: 205, al: 104, d: 150, g: 0, vida: 116, vel: 2000, suelo: 1, queda: 1, wh: 2500, coche: 1, fijo: 11000 },
  monedaza: { r: 30, an: 42, al: 84, d: 120, g: 0, vida: 170, vel: 1080, suelo: 1, queda: 1, wh: 1700, coche: 1 },
  // Los lugares nuevos: carro de fruta, torre de sonido y bola de nieve
  carro: { r: 30, an: 74, al: 80, d: 125, g: 0, vida: 200, vel: 900, suelo: 1, queda: 1, wh: 2200, coche: 1 },
  bafle: { r: 30, an: 54, al: 110, d: 105, g: 0, vida: 240, vel: 760, suelo: 1, queda: 1, wh: 2400, coche: 1 },
  bolanieve: { r: 30, an: 54, al: 104, d: 125, g: 0, vida: 170, vel: 1080, suelo: 1, queda: 1, wh: 2100, coche: 1 },
  balonazo: { r: 30, an: 62, al: 125, d: 115, g: 0, vida: 180, vel: 1000, suelo: 1, queda: 1, wh: 2300, coche: 1 },
  contenedor: { r: 30, an: 86, al: 80, d: 135, g: 0, vida: 240, vel: 760, suelo: 1, queda: 1, wh: 2400, coche: 1 },
  cabina: { r: 30, an: 84, al: 110, d: 130, g: 0, vida: 190, vel: 940, suelo: 1, queda: 1, wh: 2300, coche: 1 },
  rodillo: { r: 26, an: 24, al: 44, d: 85, g: 0, vida: 190, vel: 400, suelo: 1, queda: 1, wh: 2000, coche: 1, rueda: 1 }, // el barril que baja la escalera del cerro
  balon: { r: 14, d: 0, g: 0, flojo: 1 }, maceta: { r: 18, d: 60, g: 46, flojo: 1 }, // balon: el de meter goles, lo mueve momentos.js
  agua: { r: 14, d: 45, g: 40, moja: 4000, frio: 110 }, lejia: { r: 14, d: 85, g: 40, moja: 3800, deja: 'charcolejia' }, charcolejia: { r: 24, d: 45, g: 0, vida: 240, suelo: 1, flojo: 1, queda: 1, wh: 1600 },
};
export const COCHE = { avisa: 74, lejos: 88000, vel: 1500 }, AZOTEA = { alto: 21400, espera: 40, vuela: 36 };

const OCUPA = new Set(['avisa', 'ataca', 'nausea', 'vomita', 'carga', 'fuerte', 'gira', 'swing', 'cuelga']);
const libre = (s, e, p, N) => s.en.filter(q => q !== e && q.o === e.o && OCUPA.has(q.e)).length < N.juntos && !SUELO.includes(p.e);
// Ir hacia un punto de la calle, sin correr más en diagonal. Devuelve lo que falta
export function ve(e, x, h, v) { const dx = x - e.x, dh = h - e.ho, L = Math.hypot(dx, dh * 1.4) || 1, k = Math.min(1, L / (v * 6)); e.vx = ent(dx / L * v * k); e.vh = ent(dh * 1.4 / L * v * 0.75 * k); return L; }
// Lo común de los de a pie: rodear a su presa por los dos lados, esperar turno un poco lejos y ponerse en su línea para pegar
export function ronda(s, e, p, D, M, N, lejos, margen = 1400, turno = true) {
  if (e.e === 'entra') { const Z = M.zona(s), dentro = !Z || e.x > (Z.x0 + 30) * 100 && e.x < (Z.x1 - 30) * 100; e.vx = dentro ? 0 : c2(D.vel * 1.4) * e.f; e.vh = e.ho < 2600 ? 130 : 0; if (e.t > 16 && dentro && e.ho >= 2400 || e.t > 160) M.pasa(e, 'anda'); return true; }
  if (e.e === 'recoge') { e.vx = ent(e.vx * 0.86); e.vh = 0; if (e.t >= D.recoge) M.pasa(e, 'anda'); return true; }
  if (e.e !== 'anda') return false;
  const L = s.en.filter(q => q.o === e.o && q.hp > 0 && ['anda', 'avisa', 'ataca'].includes(q.e)).sort((a, b) => a.id - b.id), i = L.indexOf(e), lado = L.length > 1 ? (i % 2 ? 1 : -1) : sg(e.x - p.x) || 1, toca = turno && libre(s, e, p, N) && e.t > 24 + e.id % 5 * 9, Z = M.zona(s);
  let tx = p.x + lado * (toca ? lejos * 0.8 : lejos + 5200 + (i >> 1) * 2600); if (Z && (tx < (Z.x0 + 24) * 100 || tx > (Z.x1 - 24) * 100)) tx = 2 * p.x - tx;
  const th = lim(toca ? p.ho : p.ho + ((e.id * 7 % 5) - 2) * 1700, 300, HONDO - 300); ve(e, tx, th, c2(D.vel * (toca ? 1.1 : 0.8))); if (Math.abs(p.x - e.x) > 900) e.f = sg(p.x - e.x);
  if (toca && Math.abs(p.x - e.x) < lejos && Math.abs(p.ho - e.ho) < margen && Math.abs(p.y - e.y) < 7000) { M.pasa(e, 'avisa'); e.vx = e.vh = 0; e.n = 0; M.ev({ t: 'avisa', e: e.id, k: e.k }); }
  return true;
}
export const grita = (e, M) => M.ev({ t: 'grita', e: e.id, k: e.k });
export function pideCoche(s, e, M, x, ho, lado, w = COCHE.avisa, k = 'coche') { const T = TIROS_CALLE[k], q = M.tira(s, e, k, 0, 0, -(T.vel || COCHE.vel) * lado, 0, w); if (T.fijo) ho = T.fijo; q.x = x + lado * COCHE.lejos; q.y = 3000; const A = (etapa(s.et).altos || []).find(a => a.x1 * 100 > x - 120000 && a.x0 * 100 < x + 120000); q.ho = lim(ho, A ? A.hh * 100 + (T.wh || 2000) + 400 : 2600, HONDO); q.vh = 0; q.m = s.id % 3; M.ev({ t: 'claxon', k, x, y: 0, ho: q.ho, f: lado }); return q; }

export const NUEVOS = {
  // De lejos tira la jarra; de cerca se marea y vomita: deja un charco que quema el orgullo
  borracho(s, e, p, D, M, N, aviso) {
    if (e.e === 'anda') e.u = e.id % 3 === 0 ? 1 : e.ul ? 1 : 0; // ul: ya ha tirado una y ahora le toca de cerca
    if (ronda(s, e, p, D, M, N, e.u ? 5200 : 20000, e.u ? 1500 : 1100)) { if (e.e === 'anda') e.vh += ent(Math.sin((s.n + e.id * 40) / 17) * 60); if (e.e === 'avisa' && e.u) M.pasa(e, 'nausea'); return; }
    const d = sg(p.x - e.x) || 1; e.vx = e.vh = 0;
    if (e.e === 'avisa') { if (e.t < aviso - 8) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); const t = 30, q = M.tira(s, e, 'jarra', e.f * 2600, 7200, lim(ent((p.x - e.x - e.f * 2600) / t), -900, 900), ent((4400 - 7200) / t + 15 * t / 2)); q.vh = lim(ent((p.ho - e.ho) / t), -60, 60); e.ul = 1; grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else if (e.e === 'nausea') { e.f = d; if (e.t >= aviso) { M.pasa(e, 'vomita'); grita(e, M); } }
    else if (e.e === 'vomita') { if (e.t === 12) { const q = M.tira(s, e, 'vomito', e.f * 4600, 2000, 0, 0); q.vh = 0; e.ul = 0; } if (e.t > 34) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // En grupo y con el palo de la bandera: carrerita y palazo
  barra(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 7400)) return; const d = sg(p.x - e.x) || 1; e.vh = 0;
    if (e.e === 'avisa') { e.vx = -40 * e.f; if (e.t < aviso - 6) e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = e.t < 9 ? 460 * e.f : ent(e.vx * 0.8); if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Tres bombazos: el suelo tiembla en redondo y se esquiva saltando
  bombo(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 8600, 4200)) return; e.vx = e.vh = 0;
    if (e.e === 'avisa') { e.f = sg(p.x - e.x) || 1; if (e.t >= aviso) M.pasa(e, 'ataca'); }
    else if (e.e === 'ataca') { if (e.t === 4 || e.t === 34) { M.ev({ t: 'bum', e: e.id, x: e.x, y: e.y + 1200, k: e.t }); for (const q of s.a) if (M.vivo(q) && q.inv <= 0 && q.e !== 'tirado' && q.y < 2200 && ((q.x - e.x) / D.radio) ** 2 + ((q.ho - e.ho) / (D.radio * 0.5)) ** 2 < 1) M.recibe(s, q, { d: D.d, sale: 1 }, sg(q.x - e.x) || 1, q.x, q.y + 4000); } if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Te quita lo que lleves en la mano, o unas chapas, y sale corriendo. Un golpe y lo suelta todo
  ladron(s, e, p, D, M, N, aviso) {
    if (e.e === 'huye') { const Z = M.zona(s); if (e.t === 1) { const xs = s.a.filter(M.vivo).map(q => q.x), m = xs.reduce((a, b) => a + b, 0) / (xs.length || 1); e.n = e.x < m ? -1 : 1; e.u = e.ho > HONDO / 2 ? -1 : 1; } e.f = e.n; e.vx = e.t < 14 ? 0 : c2(D.vel * 1.32) * e.n; e.vh = e.t < 14 ? 0 : ent(Math.sin(e.t / 13) * 150); if (e.t > 40 && (Z ? e.x < Z.x0 * 100 - 9000 || e.x > Z.x1 * 100 + 9000 : s.a.every(q => Math.abs(q.x - e.x) > 72000))) { e.q = 9; M.ev({ t: 'escapa', e: e.id, x: e.x, y: 0, n: e.bo, k: e.bk || 0 }); } return; }
    const rico = s.a.filter(q => M.vivo(q) && q.ob).sort((a, b) => Math.abs(a.x - e.x) - Math.abs(b.x - e.x))[0]; if (rico && e.e === 'anda') { e.o = rico.pid; p = rico; }
    if (ronda(s, e, p, D, M, N, 6400)) return; const d = sg(p.x - e.x) || 1; e.vh = 0;
    if (e.e === 'avisa') { e.vx = 0; e.f = d; if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = e.t < 14 ? 560 * e.f : ent(e.vx * 0.8); if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // No se mancha las manos: enseña la llave y el coche pasa por tu línea
  rico(s, e, p, D, M, N, aviso) {
    if (e.e === 'anda' && Math.abs(p.x - e.x) < 11000) { const Z = M.zona(s); let l = sg(e.x - p.x) || 1; if (Z && (l < 0 ? e.x < (Z.x0 + 60) * 100 : e.x > (Z.x1 - 60) * 100)) l = -l; ve(e, e.x + l * 12000, p.ho > HONDO / 2 ? 1500 : HONDO - 1500, c2(D.vel * 1.15)); e.f = sg(e.vx) || 1; if (e.t < 170) return; }
    if (ronda(s, e, p, D, M, N, 30000, 20000, !s.pr.some(q => q.k === 'coche'))) return; e.vx = e.vh = 0; e.f = sg(p.x - e.x) || 1;
    if (e.e === 'avisa') { if (e.t === 12) pideCoche(s, e, M, p.x, p.ho, e.f > 0 ? -1 : 1); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t >= D.ataca) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
};

// Ataques de jefe que usan la calle entera. carriles: dos franjas de tres, y hay que verse en la libre; abanico: pescado abierto en profundidad; corro: notas en redondo
export const FRANJAS = [2600, 7200, 11800], CARRIL = { gordzilla: 'ola', dolorosa: 'monedaza' };
const RED = [[1000, 0], [924, 383], [707, 707], [383, 924], [0, 1000], [-383, 924], [-707, 707], [-924, 383], [-1000, 0], [-924, -383], [-707, -707], [-383, -924], [0, -1000], [383, -924], [707, -707], [924, -383]];
export const DE_CALLE = new Set(['carriles', 'abanico', 'corro']);
export function jefeCalle(s, e, p, M) {
  const d = sg(p.x - e.x) || 1, n = e.hp < e.mx / 2 ? 3 : 2, cansa = k => { M.pasa(e, 'cansado'); e.st = k; }; e.vx = e.vh = 0;
  if (e.e === 'carriles') {
    e.f = d; if (e.t >= 30 && (e.t - 30) % 118 === 0 && e.n < n) { const k = CARRIL[e.k], T = TIROS_CALLE[k], lado = e.n % 2 ? 1 : -1, li = (e.q + 1 + M.azar(s, 2)) % 3; e.q = li; let y = 0; FRANJAS.forEach((h, i) => { if (i === li) return; const q = M.tira(s, e, k, 0, 0, -T.vel * lado, 0, COCHE.avisa); q.x = p.x + lado * COCHE.lejos; q.y = 3000; q.ho = h; q.vh = 0; if (!y++) M.ev({ t: 'claxon', k, x: q.x, y: 0, ho: h, f: lado }); }); e.n++; }
    if (e.t > 70 + n * 118) { e.q = 0; cansa(100); }
  } else if (e.e === 'abanico') {
    if (e.t < 38) e.f = d; if (e.t >= 42 && (e.t - 42) % 44 === 0 && e.n < n) { const t = lim(ent(Math.abs(p.x - e.x) / 700), 12, 60), m = lim(ent((p.ho - e.ho) / t), -150, 150); for (let i = 0; i < 4; i++) M.tira(s, e, 'pez', e.f * 5000, 7600, e.f * 700, 0).vh = m + (i * 2 - 3 + (e.n % 2 ? 1 : 0)) * 95; e.n++; M.ev({ t: 'scratch', e: e.id, x: e.x, y: e.y + 8000, k: e.n }); }
    if (e.t > 60 + n * 44) cansa(84);
  } else {
    if (e.t >= 44 && (e.t - 44) % 40 === 0 && e.n < n + 1) { for (let i = e.n % 2; i < 16; i += 2) { const [a, b] = RED[i]; M.tira(s, e, 'nota', ent(a * 3), 5200, ent(a * 0.46), 0).vh = ent(b * 0.28); } e.n++; M.ev({ t: 'scratch', e: e.id, x: e.x, y: e.y + 9000, k: e.n }); }
    if (e.t > 60 + (n + 1) * 40) cansa(92);
  }
}

// Los abuelos del balcón: si te paras debajo, te cae un cubo. El redondel del suelo dice dónde
export function azoteas(s, E, M) {
  (E.abuelos || []).forEach((q, i) => { if ((s.rj + q.fase) % q.per) return; const X = q.x * 100, L = s.a.filter(p => M.vivo(p) && Math.abs(p.x - X) < 26000).sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X)); if (!L.length) return;
    const p = L[s.rj % L.length], T = AZOTEA.vuela, g = TIROS_CALLE[q.k].g, r = M.tira(s, { x: X, y: AZOTEA.alto, ho: 0, o: 0 }, q.k, 0, 0, ent((p.x + p.vx * 14 - X) / T), ent(-AZOTEA.alto / T + g * (T + 1) / 2)); r.m = i + 1; r.w = AZOTEA.espera; r.vh = ent(p.ho / T); M.ev({ t: 'abuelo', x: X, y: AZOTEA.alto, ho: 0, k: i, n: s.rj % 4 }); });
}
// Lo que cruza cada cierto tiempo en los sitios marcados. Los que tienen carril fijo van siempre por él; los demás, por la línea de alguien
export function cruces(s, E, M) {
  // Barriles escaleras abajo: solo mientras haya pelea y nadie haya llegado al mirador
  for (const q of E.ruedan || []) { const Z = M.zona(s); if ((s.rj + 60) % q.per || !Z || Z.x0 > q.x || Z.x1 < q.x || !s.en.some(e => e.hp > 0) || s.a.some(p => M.vivo(p) && p.gr && p.y >= q.alto * 100 - 600 && Math.abs(p.x - q.x * 100) < 26000)) continue; const p = M.tira(s, { x: q.x * 100, y: alza(E, q.x * 100, 2700, s.rj), ho: 2700, o: 0 }, 'rodillo', 0, 2600, -TIROS_CALLE.rodillo.vel, 0, 46); p.vh = 0; M.ev({ t: 'rodillo', x: q.x * 100, y: p.y, ho: 2700 }); }
  (E.cruces || []).forEach((q, i) => { if ((s.rj + q.fase) % q.per) return; const X = q.x * 100, L = s.a.filter(p => M.vivo(p) && Math.abs(p.x - X) < q.radio * 100); if (!L.length || s.pr.some(p => p.k === q.k && p.w > 0)) return; const p = L[(s.rj + i) % L.length]; pideCoche(s, { x: X, y: 0, ho: 0, o: 0 }, M, p.x, p.ho, (ent(s.rj / q.per) + i) % 2 ? 1 : -1, undefined, q.k); });
}
// Dónde va a caer un cubo
export const caera = p => { const t = AZOTEA.vuela - p.t; return { x: p.x + p.vx * t, ho: p.ho + p.vh * t, u: p.w > 0 ? 0 : p.t / AZOTEA.vuela }; };

// ---------- La máquina en la calle ancha ----------
// Ataques que siguen una línea: con cambiar de línea basta. Los que van en redondo se saltan o se dejan lejos
const LINEA = { embiste: 26000, licua: 26000, helada: 23000, aspira: 42000, lengua: 48000, pez: 40000, multas: 40000, discos: 40000, pica: 16000, cajonazo: 16000, punetazo: 12000 }, CARGA = { patinete: 16000, sandia: 16000, maleta: 13000, datafono: 19000, corbata: 9000, portero: 9000, moneda: 9000, barra: 7000, maton: 8000, cadena: 13500, jefa: 24000, guardaespaldas: 18000, esquiador: 30000, pituca: 9000 };
function apuro(s, f, m, M, b, huye, va, pulsa) {
  const { vivo, az } = M; if (f.e === 'golpe') return null; const fuera = h => b | (huye(h) > 0 ? BTN.D : BTN.U), salta = () => { if (f.gr) { if (s.n % 5 < 3) b |= BTN.JUMP; } else b |= BTN.JUMP; return b; };
  const cuenta = s.en.find(q => q.e === 'escote' && q.t > 8); if (cuenta) { const i = s.a.indexOf(f); return lleva(b, cuenta.st + ((i % 3) - 1) * 2200 - f.x, cuenta.ho + ((i % 2) * 2 - 1) * 1400 - f.ho, f); }
  if (!f.gr && f.y > 500) return null;
  for (const q of s.en) {
    if (q.hp <= 0) continue; const dx = f.x - q.x, ad = Math.abs(dx), dh = Math.abs(f.ho - q.ho), dl = dx * q.f > 0;
    if (LINEA[q.e] && q.t > 14 && dl && ad < LINEA[q.e] && dh < (q.e === 'helada' || q.e === 'aspira' ? 5600 : 3000)) return fuera(q.ho);
    if (CARGA[q.k] && (q.e === 'avisa' && q.t > 14 || q.e === 'ataca') && dl && ad < CARGA[q.k] && dh < 2600 && (q.id + f.pid) % 4) return fuera(q.ho);
    if (q.k === 'altavoz' && (q.e === 'avisa' && q.t > 32 || q.e === 'ataca' && q.t < 60 && (q.t % 26 > 14 || q.t < 2)) && ad < 10500 && dh < 5600) return salta();
    if (q.e === 'coletazo' && (q.t > 36 && q.t < 46 || q.t > 70 && q.t < 80) && ad < 18500 && dh < 5600) return salta();
    if (q.k === 'bombona' && q.e === 'avisa' && ad < 9500 && dh < 5400) { const o = lleva(b, sg(dx || 1) * 9000, 0, f); return o; }
    if ((q.e === 'sale' || q.e === 'bajo' && q.t > 20) && ad < 4600 && dh < 2800) return fuera(q.ho);
    if (q.k === 'dron' && (q.e === 'avisa' && q.t > 26 || q.e === 'ataca') && ad < 3800 && dh < 3000) return fuera(q.ho);
    if (q.k === 'medusa' && q.e === 'ataca' && ad < 6500 && dh < 2800) return fuera(q.ho);
  }
  const t = s.pr.find(p => !p.p && ['onda', 'plato', 'lazo', 'disco', 'multa', 'tarjeta', 'pez', 'bengala', 'bola', 'corcho'].includes(p.k) && Math.abs(p.x - f.x) < 12000 && sg(f.x - p.x) === sg(p.vx) && Math.abs(p.ho - f.ho) < 2700); if (t) return t.k === 'onda' && Math.abs(t.x - f.x) < 5000 ? salta() : fuera(t.ho);
  const cae = s.pr.find(p => (p.k === 'cartel' || p.k === 'monedon' || p.k === 'maceta') && Math.abs(p.x - f.x) < 4200 && Math.abs(p.ho - f.ho) < 2800 && p.w < 30); if (cae) return fuera(cae.ho);
  const J = s.en.find(q => q.e === 'pista' && q.t > 40), Z = M.zona(s); if (J && Z) { const w = (Z.x1 - Z.x0) / 7, u = (f.x / 100 - Z.x0) / w, i = Math.floor(u), v = baldosa(J.t - 40, i); if (v) { b |= (u - i > 0.5 && i < 6) || i <= 0 ? BTN.R : BTN.L; if ((J.t - 40) % LUZ.turno > LUZ.pega - 12) return salta(); return b; } }
  return null;
}
const lleva = (b, dx, dh, f) => { if (Math.abs(dx) > 1500) b |= dx > 0 ? BTN.R : BTN.L; if (Math.abs(dh) > 900) b |= dh > 0 ? BTN.D : BTN.U; if (Math.abs(dx) > 24000 && f.e !== 'corre') b |= BTN.DASH; return b; };
// Con tarimas: si el canto corta el paso hacia donde va, salta
export function piensaCalle(s, f, m, solo, M) {
  const b = piensa(s, f, m, solo, M), E = etapa(s.et); if (!E.altos || !b) return b; if (!f.gr && f.y < 9000 && f.vy > 0 && b & (BTN.U | BTN.L | BTN.R)) return b | BTN.JUMP;
  return f.gr && b & BTN.U && f.e !== 'golpe' && alza(E, f.x, f.ho - 400, s.rj) > f.y + 1200 ? (s.n % 5 < 3 ? b | BTN.JUMP : b) : b;
}
function piensa(s, f, m, solo, M) {
  let b = 0; const { BICHOS, vivo, zona, az } = M, Z = zona(s), pulsa = k => { if (s.n % 5 < 3) b |= k; }, va = (dx, dh, mx = 700, mh = 500) => { if (Math.abs(dx) > mx) b |= dx > 0 ? BTN.R : BTN.L; if (Math.abs(dh) > mh) b |= dh > 0 ? BTN.D : BTN.U; };
  const otros = s.a.filter(p => p !== f && vivo(p)), gente = otros.filter(p => (m.gente || [s.a[0].pid]).includes(p.pid)), guia = solo ? null : (gente.length ? gente : otros)[0], caido = s.a.find(p => p !== f && p.e === 'ko' && p.vi > 0);
  const huye = h => (h > HONDO / 2 ? h - f.ho > 0 || f.ho > HONDO - 1200 ? -1 : 1 : f.ho - h >= 0 || f.ho < 1200 ? 1 : -1);
  // Peligros: el coche de mi línea, el cubo que me va a caer, el bombazo y los charcos
  const car = s.pr.find(p => TIROS_CALLE[p.k]?.coche && p.w < 44 && Math.abs(p.ho - f.ho) < TIROS_CALLE[p.k].wh + 1100 && (p.w > 0 || (f.x - p.x) * sg(p.vx) > -6000)); if (car && f.gr) { const L = s.pr.filter(p => p.k === car.k && Math.abs(p.t - car.t) < 2 && Math.abs(p.w - car.w) < 2); if (L.length > 1) { const h = FRANJAS.find(h => L.every(p => Math.abs(p.ho - h) > 2000)); if (h !== undefined) { va(0, h - f.ho); return b; } } b |= huye(car.ho) > 0 ? BTN.D : BTN.U; if (car.w < 14 && s.n % 9 < 2) b |= BTN.DASH; return b; }
  if (f.so) return s.n % 8 < 4 ? BTN.ATK : 0; // lo tienen agarrado: a machacar
  const cubo = s.pr.map(p => (p.k === 'agua' || p.k === 'lejia') ? caera(p) : p.k === 'mecha' && p).find(q => q && Math.abs(q.x - f.x) < 5200 && Math.abs(q.ho - f.ho) < 3200); if (cubo && f.gr) { va((f.x - cubo.x || 1) * 99, 0); return b; }
  const bum = s.en.find(e => e.k === 'bombo' && e.hp > 0 && (e.e === 'avisa' && e.t > 38 || e.e === 'ataca' && (e.t < 5 || e.t > 24 && e.t < 36)) && Math.abs(e.x - f.x) < 14000); if (bum) { if (f.gr) pulsa(BTN.JUMP); else b |= BTN.JUMP; return b; }
  const mal = apuro(s, f, m, M, b, huye, va, pulsa); if (mal !== null) return mal;
  const mancha = s.pr.find(p => (p.k === 'vomito' || p.k === 'charcolejia' || p.k === 'charco' || p.k === 'espuma') && Math.abs(p.x - f.x) < 4600 && Math.abs(p.ho - f.ho) < 2200);
  const L = s.en.filter(e => e.hp > 0 && !BICHOS[e.k].quieto && Math.abs(e.x - f.x) < (e.z ? 90000 : 34000)).map(e => ({ e, n: Math.abs(e.x - f.x) + Math.abs(e.ho - f.ho) * 1.4 + (e.k === 'ladron' && e.e === 'huye' ? -9000 : 0) + otros.filter(q => Math.abs(q.x - e.x) < 7000).length * 3500 })).sort((p, q) => p.n - q.n), e = L[0]?.e;
  // El momento de la etapa: quien tiene sitio en él va, y los demás lo cubren
  const A = Z?.reto && s.ze < 0 && !(caido && !e) ? ayudaAncha(s, Z, f) : null; if (A && (A.ya || !e || L[0].n > 9000)) {
    const dx = A.x - f.x, dh = A.ho - f.ho; if (A.empuja && Math.abs(dh) < 1500 && Math.abs(dx) < 3500) { va(0, dh); return b | BTN.R; }
    if (A.pega && Math.abs(dx) < 5400 && Math.abs(dh) < 1500) { if (sg(dx) !== f.f) b |= dx > 0 ? BTN.R : BTN.L; else pulsa(BTN.ATK); return b; }
    if (A.coge && Math.abs(dx) < 2600 && Math.abs(dh) < 1700) { pulsa(BTN.ATK); return b; }
    if (Math.abs(dx) > 1600 || Math.abs(dh) > 900) { va(dx, dh); return b; } if (A.baila && (!e || L[0].n > 9000)) { if (s.n % 40 < 3) b |= BTN.BURLA; return b; } if (!e || L[0].n > 7000) return b;
  }
  if (caido && (!e || L[0].n > 9000)) { va(caido.x - f.x, caido.ho - f.ho, 2000, 1500); return b; }
  if (e) {
    const dx = e.x - f.x, ad = Math.abs(dx), dh = e.ho - f.ho;
    if (f.ki >= 10000 && ad < 20000 && f.gr && (L.length > 2 || BICHOS[e.k].grande)) { if (sg(dx) !== f.f) b |= dx > 0 ? BTN.R : BTN.L; else if (s.n % 12 < 3) b |= BTN.U | BTN.SPEC; return b; }
    // Quien se tapa de frente: se le rodea por arriba o por abajo y se le pega por detrás
    const D = BICHOS[e.k], tapa = D.guardia && ['anda', 'avisa'].includes(e.e) && sg(f.x - e.x) === (D.espalda ? -e.f : e.f) && ad < 9000, pasa = tapa && (s.n + f.pid * 50) % 240 < 150; if (pasa) { const lado = -sg(f.x - e.x) || 1; va(e.x + lado * 5200 - f.x, Math.abs(f.x - e.x) < 4200 ? huye(e.ho) * 3000 - (f.ho - e.ho) : 0, 700, 500); if (Math.abs(dh) < 2600) return b; }
    if (mancha && ad > 5000) { b |= huye(mancha.ho) > 0 ? BTN.D : BTN.U; }
    if (e.e === 'avisa' && BICHOS[e.k].grande && ad < 8000 && az(m) < 0.2) { va(0, huye(e.ho) * 9000); b |= BTN.DASH; return b; }
    if (!pasa && (ad > 5400 || Math.abs(dh) > 1500)) va(ad > 5400 ? dx : 0, dh, 700, 900); else if (sg(dx) !== f.f && ad > 300) b |= dx > 0 ? BTN.R : BTN.L;
    if (ad < 6600 && Math.abs(dh) < 2400) { if (s.n % 60 === 0) m.k = Math.floor(az(m) * 5); pulsa(m.k === 1 ? BTN.PATADA : m.k === 2 && f.ki > 4000 ? BTN.SPEC : BTN.ATK); } else if (ad > 26000 && f.e !== 'corre' && s.n % 40 < 3) b |= BTN.DASH;
    return b;
  }
  const meta = guia ? guia.x - guia.f * (6000 + s.a.indexOf(f) * 2600) : 1e9, h = guia ? lim(guia.ho + ((s.a.indexOf(f) % 3) - 1) * 3000, 800, HONDO - 800) : 6600; va(meta - f.x, h - f.ho, guia ? 3000 : 700, 1200); if (mancha && guia === null) b = (b & ~(BTN.U | BTN.D)) | (huye(mancha.ho) > 0 ? BTN.D : BTN.U); if (guia && Math.abs(meta - f.x) > 24000 && f.e !== 'corre' && s.n % 40 < 3) b |= BTN.DASH;
  return b;
}

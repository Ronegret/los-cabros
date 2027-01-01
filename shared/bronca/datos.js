// Datos de la arena: escenario, fuerza de los golpes y lo que cambia respecto al duelo. Los golpes salen de shared/lucha/golpes.js:
// un cabro que tenga allí los suyos entra aquí solo. Distancias en px; el motor las pasa a centésimas.
import { LISTOS as CABROS } from '../lucha/golpes.js';
import { CHARACTERS } from '../config.js';
import { COSAS as DUELO } from '../cosas.js';
import { MUNDOS } from './mundos.js';

// El tejado es macizo hasta abajo (hay pared a los lados) y las tablas se atraviesan desde abajo.
export const ESCENARIOS = {
  azotea: { id: 'azotea', name: 'La azotea del bar', x: 470, tablas: [[-330, -150, 112], [150, 330, 112], [-95, 95, 216]], fuera: { x: 930, arriba: 640, abajo: -400 }, salen: [-300, 300, -120, 120, 0], nacen: [-200, 200, -80, 80, 0] },
  // Las cabinas de la noria son tablas que dan vueltas; cada poco la noria se acelera
  noria: { id: 'noria', name: 'La noria de la feria', x: 410, tablas: [], noria: { y: 268, r: 168, n: 4, w: 58, va: 5, corre: 17, cada: 1500, dura: 300 }, fuera: { x: 890, arriba: 700, abajo: -400 }, salen: [-300, 300, -120, 120, 0], nacen: [-200, 200, -80, 80, 0] },
  // Por el suelo bajan barriles rodando: se saltan o se devuelven de un golpe
  bodega: { id: 'bodega', name: 'La bodega del vino', x: 520, tablas: [[-420, -230, 118], [230, 420, 118], [-130, 130, 168]], barriles: { cada: 560, avisa: 90, x: 500, y: 175 }, fuera: { x: 980, arriba: 640, abajo: -400 }, salen: [-320, 320, -130, 130, 0], nacen: [-200, 200, -80, 80, 0] },
};
// El mirador del cerro: dos cabinas de funicular, una a cada lado, tiradas por el mismo cable. Mientras una sube la otra baja, y abajo quedan fuera del borde: quien sale despedido puede caer encima y volver.
// Aún sin pintar: no sale en las listas (Object.keys, Object.values), así que la sala no lo ofrece. Al pintarlo, pasarlo arriba con los demás y quitar EN_OBRAS
const LISTOS = ['obra', 'templo', 'isla', 'santiago', 'club', 'neon', 'glaciar']; // ya con su fondo bueno: salen en la sala. La luna espera: 30 de 248 caídas sin que nadie empuje (en las demás, menos de 9)
export const EN_OBRAS = ['mirador', ...Object.keys(MUNDOS).filter(id => !LISTOS.includes(id))];
for (const id in MUNDOS) Object.defineProperty(ESCENARIOS, id, { enumerable: LISTOS.includes(id), value: MUNDOS[id] });
Object.defineProperty(ESCENARIOS, 'mirador', { enumerable: false, value: { id: 'mirador', name: 'El mirador del cerro', x: 420, tablas: [[-85, 85, 232]], funi: { x0: 590, y0: -60, x1: 188, y1: 178, w: 60, va: 300, para: 130 }, fuera: { x: 950, arriba: 660, abajo: -420 }, salen: [-300, 300, -120, 120, 0], nacen: [-200, 200, -80, 80, 0] } });
// Seno de 0 a 90 grados en 16 pasos: con una tabla, todos los navegadores calculan lo mismo. Una vuelta son 6400
const SEN = [0, 980, 1951, 2903, 3827, 4714, 5556, 6344, 7071, 7730, 8315, 8819, 9239, 9569, 9808, 9952, 10000], cuarto = a => { const i = Math.trunc(a / 100); return i > 15 ? 10000 : SEN[i] + Math.trunc((SEN[i + 1] - SEN[i]) * (a - i * 100) / 100); };
export const seno = a => { a = ((a % 6400) + 6400) % 6400; const q = Math.trunc(a / 1600), r = a - q * 1600, v = q & 1 ? cuarto(1600 - r) : cuarto(r); return q > 1 ? -v : v; };
// El funicular: cuánto ha subido la cabina de la izquierda, de 0 a 10000. Una vuelta es subir, parar, bajar y parar; arranca y frena suave
export const vuelta = C => 2 * (C.va + C.para);
const sube = (C, t) => { const m = C.va + C.para, u = t % m, q = u >= C.va ? 10000 : Math.trunc((10000 - seno(1600 + Math.trunc(u * 3200 / C.va))) / 2); return t % (2 * m) < m ? q : 10000 - q; };
// Tablas en centésimas [izquierda, derecha, alto] con la noria en el giro dado
const FIJAS = Object.fromEntries([...Object.values(ESCENARIOS), ESCENARIOS.mirador, ...Object.values(MUNDOS)].map(e => [e.id, e.tablas.map(t => t.map(v => v * 100))])), VISTAS = new Map();
// Los nueve cubos según s.gn: un bit por cubo roto y el décimo (OTRA) dice qué colocación toca. Uno roto es una tabla que no se puede pisar
export const OTRA = 512, bloques = gn => ({ sitio: MUNDOS.cubos.bloques[gn & OTRA ? 1 : 0], roto: i => !!(gn >> i & 1) });
export function tablasEn(esc, giro) {
  if (esc === 'cubos') { const k = `c${giro}`; let L = VISTAS.get(k); if (!L) { const B = bloques(giro), w = MUNDOS.cubos.ancho * 100; VISTAS.set(k, L = B.sitio.map(([x, y], i) => (B.roto(i) ? [0, -1, -9999999] : [x * 100 - w, x * 100 + w, y * 100]))); } return L; }
  const N = ESCENARIOS[esc].noria, C = ESCENARIOS[esc].funi, V = ESCENARIOS[esc].moviles; if (!N && !C && !V) return FIJAS[esc]; const k = `${esc}${giro}`; let L = VISTAS.get(k); if (L) return L; if (VISTAS.size > 1400) VISTAS.clear();
  if (V) { VISTAS.set(k, L = [...FIJAS[esc], ...V.map(m => { const q = sube(m, giro + m.fase), en = (a, b) => a * 100 + Math.trunc((b - a) * q / 100), x = m.x0 === undefined ? m.x * 100 : en(m.x0, m.x1); return [x - m.w * 100, x + m.w * 100, m.y0 === undefined ? m.y * 100 : en(m.y0, m.y1)]; })]); return L; }
  if (C) { const q = sube(C, giro), en = (l, q) => { const x = l * (C.x0 * 100 - Math.trunc((C.x0 - C.x1) * q / 100)), y = C.y0 * 100 + Math.trunc((C.y1 - C.y0) * q / 100); return [x - C.w * 100, x + C.w * 100, y]; }; VISTAS.set(k, L = [...FIJAS[esc], en(-1, q), en(1, 10000 - q)]); return L; }
  L = Array.from({ length: N.n }, (_, i) => { const a = giro + i * 6400 / N.n, x = Math.trunc(seno(a + 1600) * N.r / 100), y = N.y * 100 + Math.trunc(seno(a) * N.r / 100); return [x - N.w * 100, x + N.w * 100, y]; }); VISTAS.set(k, L); return L;
}

export const VIDAS = 3, TIEMPO = 240 * 60;
// Salida despedido: base + aumento por cada euro de cuenta, en px por tic, según el peso del golpe (0 a 3)
export const FUERZA = [[4.6, 0.016], [6.2, 0.047], [7.6, 0.092], [8.8, 0.118]];
export const EURO = 1.15; // euros que suma cada 10 puntos de daño del duelo

// Mientras un cabro no tenga dibujos propios pelea con el cuerpo de otro, en silueta y con sus propios objetos
const PRESTA = { migue: 'rodrigo', polonio: 'charles', tono: 'rodrigo', vegano: 'charles', carreno: 'rodrigo', luis: 'charles', isa: 'rodrigo', jano: 'rodrigo', peter: 'charles', sammy: 'charles', marcial: 'rodrigo', luchin: 'charles' };
export const cuerpoDe = c => (CABROS[c] ? c : PRESTA[c] || 'rodrigo');
export const provisional = c => !CABROS[c];

const uni = h => { let x = h.em || 0, y = h.vy ?? h.vyg ?? x * 0.5; if (y < 0) x *= 0.45; const l = Math.sqrt(x * x + y * y) || 1; return [x / l, y / l]; };
const vuelan = g => (g.tiro ? g.tiro.varios || [g.tiro] : []), pon = g => { for (const h of [...g.gs, ...vuelan(g)]) h.u = uni(h); return g; };
// Proyectil de un golpe; quien saca uno al azar guarda cuál en p.v
export const tiroDe = p => { const T = LUCHADOR[p.c].golpes[p.m].tiro; return T.varios ? T.varios[p.v] : T; };
// Con cuatro peleando, unos rinden más y otros menos que en el duelo: daño y peso retocados, medidos en 240 peleas de la máquina
const RETOQUE = { charles: { d: 1.07 }, rodrigo: { d: 1.03 }, carreno: { d: 1.12, peso: 1.02 }, isa: { d: 0.92 }, polonio: { d: 0.76, peso: 1 }, tono: { d: 1.28, peso: 1.04 }, migue: { d: 1.2, peso: 1.05 }, vegano: { d: 1.18, peso: 1 }, luis: { d: 1.1, peso: 1 }, jano: { d: 1.1, peso: 0.99 }, peter: { d: 1.04 }, sammy: { d: 1.24, peso: 1.03 }, marcial: { d: 1.05 }, luchin: { d: 1.15 } };
function golpes(c) {
  const G = {}; for (const [k, g] of Object.entries(CABROS[c].golpes)) G[k] = { ...g, k, gs: g.gs.map(h => ({ ...h })), tiro: g.tiro && { ...g.tiro, ...(g.tiro.varios && { varios: g.tiro.varios.map(t => ({ ...t })) }) } };
  // Más ágil que el duelo: con tanta gente, los parones del golpe y la recogida se acortan
  for (const g of Object.values(G)) { if (g.k !== 'trago' && g.k !== 'super') g.r = Math.max(5, Math.round(g.r * 0.7)); for (const h of [...g.gs, ...vuelan(g)]) h.p = Math.max(2, Math.round((h.p || 0) * 0.6)); }
  // Golpe cargado: se mantiene en el tic `para` mientras sigan apretados los botones
  Object.assign(G.cab, { i: G.cab.i + 5, mov: [[7, 3], [12, 0]], para: 6 }); G.cab.gs[0].t += 5; G.pies.para = 5; G.mano2.para = 7; for (const k of ['cab', 'pies', 'mano2']) for (const h of G[k].gs) h.peso = 3;
  // El especial hacia arriba es la vuelta al tejado: sube siempre, en el suelo y en el aire
  Object.assign(G.eb, { sube: 15.4, fin: undefined, mov: undefined });
  G.arroja = { k: 'arroja', i: 6, a: 2, r: 9, or: 5, clip: 'dosmanos', gs: [], suelto: 1 }; // tirar lo que se lleva, en el suelo o en el aire
  if (RETOQUE[c]) for (const g of Object.values(G)) for (const h of [...g.gs, ...vuelan(g)]) if (h.d) h.d = Math.round(h.d * RETOQUE[c].d);
  for (const k in G) pon(G[k]); return G;
}
const BASE = Object.fromEntries(Object.keys(CABROS).map(c => [c, golpes(c)]));
export const LUCHADOR = Object.fromEntries(CHARACTERS.map(q => {
  const k = cuerpoDe(q.id), C = CABROS[k], propio = k === q.id, v = propio ? 1 : q.speed, p = propio ? RETOQUE[q.id]?.peso || C.peso : Math.round(Math.pow(q.hp / 110, 0.4) * 100) / 100;
  return [q.id, { ...C, id: q.id, cuerpo: k, anda: C.anda * v, corre: C.corre * v * 0.8, salto: C.salto * 1.12 * (propio ? 1 : q.jump), peso: p, golpes: BASE[k] }];
}));
// Lo que cae del cielo y lo a menudo que sale. Las bebidas y el bocata se toman al pasar; el resto se recoge con Golpe y se tira.
// Los objetos son los mismos del duelo (shared/cosas.js): usa = su `que`, y sus golpes con las cuentas de la arena
const COMIDA = { jarra: { sale: 13, baja: 300 }, chupito: { sale: 11 }, petaca: { sale: 8 } };
export const COSAS = { ...COMIDA, ...Object.fromEntries(Object.entries(DUELO).map(([k, o]) => [k, o.que === 'cura' ? { sale: 8, baja: 200 } : { ...o.golpe, sale: o.peso * 5, usa: o.que, r: o.r, vx: o.vx, vy: o.vy, gr: o.gr, d: Math.round(o.golpe.d * 1.4), aguanta: o.aguanta || 3, r2: o.que === 'revienta' ? (k === 'botella' ? 44 : 78) : 0, u: uni(o.golpe) }])) };

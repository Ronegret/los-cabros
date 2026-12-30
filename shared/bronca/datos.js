// Datos de la arena: escenario, fuerza de los golpes y lo que cambia respecto al duelo. Los golpes salen de shared/lucha/golpes.js:
// un cabro que tenga allí los suyos entra aquí solo. Distancias en px; el motor las pasa a centésimas.
import { LISTOS as CABROS } from '../lucha/golpes.js';
import { CHARACTERS } from '../config.js';
import { COSAS as DUELO } from '../cosas.js';

// El tejado es macizo hasta abajo (hay pared a los lados) y las tablas se atraviesan desde abajo.
export const ESCENARIOS = {
  azotea: { id: 'azotea', name: 'La azotea del bar', x: 470, tablas: [[-330, -150, 112], [150, 330, 112], [-95, 95, 216]], fuera: { x: 930, arriba: 640, abajo: -400 }, salen: [-300, 300, -120, 120, 0], nacen: [-200, 200, -80, 80, 0] },
};

export const VIDAS = 3, TIEMPO = 240 * 60;
// Salida despedido: base + aumento por cada euro de cuenta, en px por tic, según el peso del golpe (0 a 3)
export const FUERZA = [[4.6, 0.016], [6.2, 0.047], [7.6, 0.092], [8.8, 0.118]];
export const EURO = 1.15; // euros que suma cada 10 puntos de daño del duelo

// Mientras un cabro no tenga dibujos propios pelea con el cuerpo de otro, en silueta y con sus propios objetos
const PRESTA = { migue: 'rodrigo', polonio: 'charles', tono: 'rodrigo', vegano: 'charles', carreno: 'rodrigo', luis: 'charles', isa: 'rodrigo', jano: 'rodrigo', peter: 'charles', sammy: 'charles' };
export const cuerpoDe = c => (CABROS[c] ? c : PRESTA[c] || 'rodrigo');
export const provisional = c => !CABROS[c];

const uni = h => { let x = h.em || 0, y = h.vy ?? h.vyg ?? x * 0.5; if (y < 0) x *= 0.45; const l = Math.sqrt(x * x + y * y) || 1; return [x / l, y / l]; };
const pon = g => { for (const h of [...g.gs, ...(g.tiro ? [g.tiro] : [])]) h.u = uni(h); return g; };
function golpes(c) {
  const G = {}; for (const [k, g] of Object.entries(CABROS[c].golpes)) G[k] = { ...g, k, gs: g.gs.map(h => ({ ...h })), tiro: g.tiro && { ...g.tiro } };
  // Más ágil que el duelo: con tanta gente, los parones del golpe y la recogida se acortan
  for (const g of Object.values(G)) { if (g.k !== 'trago' && g.k !== 'super') g.r = Math.max(5, Math.round(g.r * 0.7)); for (const h of [...g.gs, ...(g.tiro ? [g.tiro] : [])]) h.p = Math.max(2, Math.round(h.p * 0.6)); }
  // Golpe cargado: se mantiene en el tic `para` mientras sigan apretados los botones
  Object.assign(G.cab, { i: G.cab.i + 5, mov: [[7, 3], [12, 0]], para: 6 }); G.cab.gs[0].t += 5; G.pies.para = 5; G.mano2.para = 7; for (const k of ['cab', 'pies', 'mano2']) for (const h of G[k].gs) h.peso = 3;
  // El especial hacia arriba es la vuelta al tejado: sube siempre, en el suelo y en el aire
  Object.assign(G.eb, { sube: 15.4, fin: undefined, mov: undefined });
  G.arroja = { k: 'arroja', i: 6, a: 2, r: 9, or: 5, clip: 'dosmanos', gs: [], suelto: 1 }; // tirar lo que se lleva, en el suelo o en el aire
  for (const k in G) pon(G[k]); return G;
}
const BASE = Object.fromEntries(Object.keys(CABROS).map(c => [c, golpes(c)]));
export const LUCHADOR = Object.fromEntries(CHARACTERS.map(q => {
  const k = cuerpoDe(q.id), C = CABROS[k], propio = k === q.id, v = propio ? 1 : q.speed, p = propio ? C.peso : Math.round(Math.pow(q.hp / 110, 0.4) * 100) / 100;
  return [q.id, { ...C, id: q.id, cuerpo: k, anda: C.anda * v, corre: C.corre * v * 0.8, salto: C.salto * 1.12 * (propio ? 1 : q.jump), peso: p, golpes: BASE[k] }];
}));
// Lo que cae del cielo y lo a menudo que sale. Las bebidas y el bocata se toman al pasar; el resto se recoge con Golpe y se tira.
// Los objetos son los mismos del duelo (shared/cosas.js): usa = su `que`, y sus golpes con las cuentas de la arena
const COMIDA = { jarra: { sale: 13, baja: 300 }, chupito: { sale: 11 }, petaca: { sale: 8 } };
export const COSAS = { ...COMIDA, ...Object.fromEntries(Object.entries(DUELO).map(([k, o]) => [k, o.que === 'cura' ? { sale: 8, baja: 200 } : { ...o.golpe, sale: o.peso * 5, usa: o.que, r: o.r, vx: o.vx, vy: o.vy, gr: o.gr, d: Math.round(o.golpe.d * 1.4), aguanta: o.aguanta || 3, r2: o.que === 'revienta' ? (k === 'botella' ? 44 : 78) : 0, u: uni(o.golpe) }])) };

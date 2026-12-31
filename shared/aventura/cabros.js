// Los cabros en la aventura: mismos golpes que en el duelo, con lo que cambia al pelear contra muchos a la vez.
import { CHARACTERS } from '../config.js';
import { LISTOS as DUELO } from '../lucha/golpes.js'; // solo los que ya tienen sus dibujos

export const COSTE = { e: 1400, ea: 2000, eb: 2000, eA: 1800 }; // Ki de cada especial (el máximo es 10000)
const golpes = [6, 12, 18, 24, 30, 36, 42].map(t => ({ t, a: 3, caja: [-70, 340, -20, 150], d: 46, p: 3, at: 30, em: 1.2, vy: 2.6, peso: 1 }));
const SUPER = { i: 6, a: 46, r: 26, or: 6, clip: 'suelta', inv: [0, 78], gs: [...golpes, { t: 50, a: 4, caja: [-90, 350, -20, 170], d: 300, p: 12, at: 40, em: 9, vy: 10.5, peso: 3 }] };
// Hay enemigos que llegan por la cintura: de pie, todos los golpes bajan hasta ahí (en el duelo pasarían por encima)
const bajos = G => Object.fromEntries(Object.entries(G).map(([k, g]) => [k, !g || g.aire || !g.gs ? g : { ...g, gs: g.gs.map(h => ({ ...h, caja: [h.caja[0], h.caja[1] + 6, Math.min(h.caja[2], 14), h.caja[3]] })) }]));
const mio = C => ({ ...C, golpes: { ...bajos(C.golpes), super: SUPER } });
// Lo que en el duelo depende de tener un solo rival, aquí se cuenta de otra manera
const EN_GRUPO = {
  // Su vida del duelo se ajusta contra un solo rival; aquí se queda como estaba
  rodrigo: C => ({ ...C, vida: 1000 }),
  // El saque sale en un momento fijo y con la fuerza de medio cargar; atraviesa a la fila, como la bola del remate
  jano: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, ea: { ...G.ea, carga: undefined, saca: undefined, tiro: { ...G.ea.tiro, en: 13, vx: 15, pasa: 1, d: 50 } } } }; },
  // El selfi deja tontos a todos los que salen en la foto; los electrodos, si agarran, sueltan la descarga a los de alrededor
  carreno: C => ({ ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...C.golpes, e: { ...C.golpes.e, gs: C.golpes.e.gs.map(h => ({ ...h, ef: { para: 96 } })) }, ea: { ...C.golpes.ea, sigue: 'chispa' }, chispa: { ...C.golpes.chispa, gs: C.golpes.chispa.gs.map(h => ({ ...h, caja: [-60, 190, -10, 150] })) } } }),
  // El patito va más bajo y tumba más; desde el aire vacía la caja. La calada pega y deja una nube: quien entra va lento y tose (nube() en motor.js)
  tono: C => { const G = C.golpes, A = G.eA.tiro.varios[0]; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro.varios[0], en: G.e.tiro.en, y: 52, vy: 2.6, d: 84, r: 18 } }, eA: { ...G.eA, tiro: { ...A, en: G.eA.tiro.en, x: G.eA.tiro.x, y: 40, vx: 3.4, d: 110, r: 26 } } } }; },
  // Tres notas y una onda de tacón que atraviesan a la fila entera. A compás pega más (golpe() y da() en motor.js); con el tequila, siempre a compás
  migue: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro, k: 'notas', en: 9, mas: [17, 25], y: 44, r: 19, d: 30 } }, ea: { ...G.ea, tiro: { ...G.ea.tiro, k: 'zapa', en: 11, pasa: 1, gr: 0, d: 50 } } } }; },
  // Invita a la ronda: el chupito lo prueban también los compañeros que tenga cerca (ronda() en motor.js). Su contra aguanta más tiempo puesta y barre a los dos lados
  luis: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, ea: { ...G.ea, para: [2, 32] }, vuelta: { ...G.vuelta, gs: G.vuelta.gs.map(h => ({ ...h, caja: [-80, 112, 4, 120] })) } } }; },
  // De los tres gatos, aquí siempre sale el negro: deja aturdido. Va más bajo, que hay enemigos pequeños
  isa: C => { const T = C.golpes.e.tiro, n = T.varios.find(v => v.k === 'negro'); return { ...C, golpes: { ...C.golpes, e: { ...C.golpes.e, tiro: { ...n, en: T.en, y: 46, vy: 2, d: 62, ef: { para: 60 } } } } }; },
};

// El motor de la aventura lanza un solo proyectil cada vez: de los que eligen al azar, se queda el primero.
// Los que en el duelo salen con `saca` (Polonio, Sammy, Jano) aquí salen en esos mismos momentos; `mas` es la lista de los que siguen al primero
const uno = C => ({ ...C, golpes: Object.fromEntries(Object.entries(C.golpes).map(([k, g]) => {
  if (!g?.tiro) return [k, g]; let T = g.tiro.varios ? { ...g.tiro, ...g.tiro.varios[0], varios: undefined } : { ...g.tiro };
  if (T.en < 0 && g.saca) T = { ...T, en: g.saca[0], mas: g.saca.slice(1) }; else if (!Array.isArray(T.mas)) T.mas = undefined;
  return [k, { ...g, tiro: T }];
})) });

// Los que aún no tienen sus golpes pelean con los de Rodrigo sin la pesa y se ven con su dibujo de siempre
const prestado = c => {
  const R = DUELO.rodrigo, G = R.golpes, { lata, ...resto } = G;
  return mio({ ...R, provisional: 1, vida: Math.round(c.hp * 9), anda: R.anda * c.speed, corre: R.corre * c.speed, salto: R.salto * Math.min(1.05, c.jump), golpes: { ...resto, e: G.sin, ea: G.hombro && { ...G.hombro, or: 5, ch: 1 }, eb: { ...G.lanza, or: 5 }, eA: { ...G.k2, or: 5 } } });
};
export const CABROS = Object.fromEntries(CHARACTERS.map(c => [c.id, DUELO[c.id] ? mio(uno((EN_GRUPO[c.id] || (C => C))(DUELO[c.id]))) : prestado(c)]));
export const INICIALES = ['rodrigo', 'charles', 'migue', 'polonio', 'vegano']; // hacen falta cinco para que quepa el grupo entero

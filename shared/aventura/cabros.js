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
  // El selfi deja tontos a todos los que salen en la foto; los electrodos, si agarran, sueltan la descarga a los de alrededor
  carreno: C => ({ ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...C.golpes, e: { ...C.golpes.e, gs: C.golpes.e.gs.map(h => ({ ...h, ef: { para: 96 } })) }, ea: { ...C.golpes.ea, sigue: 'chispa' }, chispa: { ...C.golpes.chispa, gs: C.golpes.chispa.gs.map(h => ({ ...h, caja: [-60, 190, -10, 150] })) } } }),
  // El patito va más bajo y tumba más; desde el aire vacía la caja. La calada pega y deja una nube: quien entra va lento y tose (nube() en motor.js)
  tono: C => { const G = C.golpes, A = G.eA.tiro.varios[0]; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro.varios[0], en: G.e.tiro.en, y: 52, vy: 2.6, d: 84, r: 18 } }, eA: { ...G.eA, tiro: { ...A, en: G.eA.tiro.en, x: G.eA.tiro.x, y: 40, vx: 3.4, d: 110, r: 26 } } } }; },
  // Tres notas y una onda de tacón que atraviesan a la fila entera. A compás pega más (golpe() y da() en motor.js); con el tequila, siempre a compás
  migue: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro, k: 'notas', en: 9, mas: [17, 25], y: 44, r: 19, d: 30 } }, ea: { ...G.ea, tiro: { ...G.ea.tiro, k: 'zapa', en: 11, pasa: 1, gr: 0, d: 50 } } } }; },
  // Invita a la ronda: el chupito lo prueban también los compañeros que tenga cerca (ronda() en motor.js). Su contra aguanta más tiempo puesta y barre a los dos lados
  luis: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, ea: { ...G.ea, para: [2, 32] }, vuelta: { ...G.vuelta, gs: G.vuelta.gs.map(h => ({ ...h, caja: [-80, 112, 4, 120] })) } } }; },
  // La lechuga va y vuelve atravesando a todos (vuelta() en motor.js) y el batido lo prueban también los compañeros que tenga cerca. La berenjena se carga y crece
  vegano: C => { const G = C.golpes; return { ...C, vida: 960, trago: { ...C.trago, reparte: 8 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro, y: 46, ida: 30, d: 48 } } } }; },
  // El azúcar hace bailar a la fila entera, la vuelta y media junta a todos los de alrededor antes de barrerlos y la cerveza contagia el paso a los compañeros
  sammy: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, contagia: 240 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro, en: 12, pasa: 1, vida: 70 } }, ea: { ...G.ea, gs: G.ea.gs.map(h => ({ ...h, caja: [-80, 84, 4, 106] })) } } }; },
  // La pelota rebota de un malo a otro, y cualquier cabro que le pegue la reaviva (peloteo() en motor.js). El saque se carga y atraviesa la fila; con la clara, además vuelve
  jano: C => { const G = C.golpes, S = { ...G.ea.tiro, en: 13, mas: undefined, brio: G.ea.tiro.mas, y: 62, pasa: 1, bota: 1 }; return { ...C, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro, y: 50, rebota: 4, d: 42, vida: 240 } }, ea: { ...G.ea, tiro: S }, eaV: { ...G.ea, tiro: { ...S, ida: 42 } }, eA: { ...G.eA, tiro: { ...G.eA.tiro, en: 8, bota: 1, pasa: 1 } } } }; },
  // La pasta deja un charco en el que resbala todo el que pase (charco() en motor.js), la anestesia duerme a los de delante y lleva dos copas, que le hacen pegar más
  peter: C => { const G = C.golpes, P = G.e.tiro.varios.find(v => v.k === 'pasta'); return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, e: { ...G.e, tiro: { ...P, en: G.e.tiro.en, unta: 260, vida: 90 } }, ea: { ...G.ea, gs: G.ea.gs.map(h => ({ ...h, caja: [0, 104, 14, 84], ef: { para: 130, tipo: 3 } })) } } }; },
  // Abre tres ventanas en abanico y a quien le salta una se queda colgado. El paso de salsa coge a los de delante y los lanza hacia atrás contra los suyos
  polonio: C => { const G = C.golpes; return { ...C, trago: { ...C.trago, duro: 1 }, golpes: { ...G, e: { ...G.e, tiro: { ...G.e.tiro, en: 12, mas: [22, 32], y: 46, abre: [0, -90, 90], ef: { para: 64, tipo: 4 } } } } }; },
  // De los tres gatos, aquí siempre sale el negro: deja aturdido. Va más bajo, que hay enemigos pequeños
  isa: C => { const T = C.golpes.e.tiro, n = T.varios.find(v => v.k === 'negro'); return { ...C, golpes: { ...C.golpes, e: { ...C.golpes.e, tiro: { ...n, en: T.en, y: 46, vy: 2, d: 62, ef: { para: 60 } } } } }; },
};

// El motor de la aventura lanza un solo proyectil por golpe: de los que eligen al azar, se queda el primero
const uno = C => ({ ...C, golpes: Object.fromEntries(Object.entries(C.golpes).map(([k, g]) => [k, g.tiro?.varios ? { ...g, tiro: { ...g.tiro, ...g.tiro.varios[0], varios: undefined } } : g])) });

// Los que aún no tienen sus golpes pelean con los de Rodrigo sin la pesa y se ven con su dibujo de siempre
const prestado = c => {
  const R = DUELO.rodrigo, G = R.golpes, { lata, ...resto } = G;
  return mio({ ...R, provisional: 1, vida: Math.round(c.hp * 9), anda: R.anda * c.speed, corre: R.corre * c.speed, salto: R.salto * Math.min(1.05, c.jump), golpes: { ...resto, e: G.sin, ea: G.hombro && { ...G.hombro, or: 5, ch: 1 }, eb: { ...G.lanza, or: 5 }, eA: { ...G.k2, or: 5 } } });
};
export const CABROS = Object.fromEntries(CHARACTERS.map(c => [c.id, DUELO[c.id] ? mio(uno((EN_GRUPO[c.id] || (C => C))(DUELO[c.id]))) : prestado(c)]));
export const INICIALES = ['rodrigo', 'charles', 'migue', 'polonio', 'vegano', 'marcial', 'luchin']; // hacen falta cinco para que quepa el grupo entero; Marcial y Luchín no tienen etapa que los libere

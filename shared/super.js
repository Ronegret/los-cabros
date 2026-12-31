// Súper de cine del duelo. Fases: foto fija con retrato, comprobar si acierta y, si acierta, el acto de cada cabro.
// ms: instante de cada golpe dentro del acto y, al final, el del remate. Salen de medir los actos de client/src/espectaculo.js: si cambia uno, cambia aquí.
export const ACTOS = {
  rodrigo: [650, 815, 975, 1230, 2060], charles: [530, 675, 820, 965, 1110, 1255, 1400, 1545, 2370], migue: [625, 855, 1085, 1315, 1775],
  polonio: [260, 365, 470, 575, 680, 785, 890, 1020, 1150, 1280, 1770], tono: [660, 765, 870, 975, 1080, 1185, 1290, 1395, 1820],
  vegano: [430, 545, 660, 775, 890, 1150, 1390, 2150], carreno: [560, 680, 800, 920, 1110, 1330, 1450, 1570, 2330], luis: [470, 590, 710, 830, 950, 1170, 1390, 2150],
  isa: [420, 540, 660, 780, 900, 1020, 1140, 2050], jano: [62, 196, 330, 464, 598, 732, 866, 1338], peter: [620, 725, 830, 935, 1040, 1145, 1250, 1355, 1650],
  sammy: [330, 490, 650, 810, 970, 1130, 1290, 1450, 1720, 2250],
};
// CABROTITI: lo que dura en ms la escena del remate de cada cabro (client/src/lucha/cabrotiti.js)
export const CABROTITI = Object.fromEntries(Object.keys(ACTOS).map(k => [k, 5200]));
export const SUPER = {
  foto: 86, // tics de carga y retrato
  margen: 5, // tics que quedan para cubrirse al volver el tiempo
  alcance: 350, alto: 150, // hasta dónde llega por delante
  dano: 150, remate: 0.5, // daño total y parte que hace el último golpe
  cubierto: 0.35, ki: 40, // parte del daño si se cubre y Ki que le cuesta
  fallo: 0.55, // segundos vendido si no acierta
};

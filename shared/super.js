// Súper de cine del duelo. Fases: foto fija con retrato, comprobar si acierta y, si acierta, el acto de cada cabro.
// ms: instante de cada golpe dentro del acto y, al final, el del remate. Salen de medir los actos de client/src/espectaculo.js: si cambia uno, cambia aquí.
export const ACTOS = {
  rodrigo: [650, 815, 975, 1230, 2060], charles: [530, 675, 820, 965, 1110, 1255, 1400, 1545, 2370], migue: [420, 580, 740, 960, 1090, 1220, 1480, 1660, 2240],
  polonio: [320, 420, 520, 620, 720, 820, 1080, 1210, 1390, 1580, 2230], tono: [560, 710, 860, 1010, 1160, 1310, 1500, 1660, 2260],
  vegano: [430, 545, 660, 775, 890, 1150, 1390, 2150], carreno: [560, 680, 800, 920, 1110, 1330, 1450, 1570, 2330], luis: [470, 570, 670, 770, 870, 1060, 1180, 1370, 2170],
  isa: [400, 485, 570, 655, 740, 825, 910, 1110, 1290, 1480, 2210], jano: [500, 660, 820, 980, 1140, 1300, 1530, 2170], peter: [760, 930, 1030, 1130, 1320, 1400, 1480, 1650, 1830, 2350],
  sammy: [330, 490, 650, 810, 970, 1130, 1290, 1450, 1720, 2250],
  marcial: [420, 560, 700, 840, 980, 1300, 2150], luchin: [480, 620, 760, 900, 1040, 1330, 2150],
};
// CABROTITI: lo que dura en ms la escena del remate de cada cabro (client/src/lucha/cabrotiti.js)
// Medido en el juego (window.__remMs) más unos 650 ms para ver cómo queda: si sobra, el final se hace largo; si falta, la escena se corta
export const CABROTITI = { rodrigo: 5000, charles: 5100, tono: 4950, migue: 4250, vegano: 4750, carreno: 4850, luis: 4600, isa: 4800, sammy: 5350, jano: 5500, polonio: 4450, peter: 6250, marcial: 5500, luchin: 5250 };
export const SUPER = {
  foto: 86, // tics de carga y retrato
  margen: 5, // tics que quedan para cubrirse al volver el tiempo
  alcance: 350, alto: 150, // hasta dónde llega por delante
  dano: 150, remate: 0.5, // daño total y parte que hace el último golpe
  cubierto: 0.35, ki: 40, // parte del daño si se cubre y Ki que le cuesta
  fallo: 0.55, // segundos vendido si no acierta
};

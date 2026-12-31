// Arenas del mundo y de otros mundos: solo medidas. Cada una cambia cómo se juega, no solo el fondo. Lo que pasa en ellas: sucesos-mundos.js. Dibujo provisional: client/src/bronca/mundos.js
// g: gravedad en tanto por ciento. hielo: el suelo resbala. mece: el suelo se inclina. rompe: cuánto aguanta cada bloque pisado y cuánto tarda en volver; bloques: [colocación A, colocación B]
const salen = [-300, 300, -120, 120, 0], nacen = [-200, 200, -80, 80, 0];
const sitio = (id, name, lados, dura) => ({ id, name, x: 420, laminas: 1, tablas: [[-85, 85, 232], ...lados], fuera: { x: 930, arriba: 640, abajo: -400 }, salen, nacen, dura });
export const MUNDOS = {
  // Tokio de noche: el tejado de un tren a toda velocidad. Llega un túnel: abajo no da, en el aire o en alto sí
  tren: { id: 'tren', name: 'El tren bala', x: 500, tablas: [[-380, -200, 116], [200, 380, 116], [-80, 80, 210]], fuera: { x: 960, arriba: 640, abajo: -400 }, salen, nacen, dura: 190 },
  // La Luna: se salta el doble. A ratos se va la gravedad del todo
  luna: { id: 'luna', name: 'La base lunar', x: 450, tablas: [[-370, -190, 160], [190, 370, 160], [-90, 90, 310]], g: 58, fuera: { x: 980, arriba: 820, abajo: -420 }, salen, nacen, dura: 260 },
  // Un mundo hecho de cubos: los de arriba se deshacen al pisarlos, y a ratos cambian todos de sitio
  cubos: { id: 'cubos', name: 'El mundo de cubos', x: 430, tablas: [], bloques: [[[-340, 100], [-200, 180], [-62, 260], [62, 260], [200, 180], [340, 100]], [[-300, 190], [-176, 190], [-62, 100], [62, 100], [176, 190], [300, 190]]], ancho: 62, rompe: { aguanta: 70, vuelve: 260 }, fuera: { x: 930, arriba: 660, abajo: -400 }, salen, nacen, dura: 20 },
  // Un galeón pirata que se mece. Algo enorme pega primero en media cubierta y luego en la otra
  galeon: { id: 'galeon', name: 'El galeón maldito', x: 480, tablas: [[-400, -250, 124], [250, 400, 124], [-115, 115, 214]], mece: { vuelta: 520, tira: 130 }, fuera: { x: 960, arriba: 640, abajo: -400 }, salen, nacen, dura: 200 },
  // Patagonia: hielo que resbala y una ventisca que se lleva a quien no se agarre
  glaciar: { id: 'glaciar', name: 'El glaciar del sur', x: 500, tablas: [[-330, -170, 110], [90, 270, 165]], hielo: 1, fuera: { x: 980, arriba: 640, abajo: -400 }, salen, nacen, dura: 220 },
  // Las seis de aquí abajo usan las láminas de diseño (laminas): suelo de 420 a cada lado y el tejado del centro. Lo demás lo pone client/src/bronca/lugares.js
  // Playa y club: cuando sube el bajo, el suelo bota y lanza hacia arriba a quien lo pise
  club: sitio('club', 'Club La Ola', [[-340, -210, 122], [210, 340, 122]], 262),
  // Terrazas de Santiago: una piñata cruza de lado a lado. Cinco golpes y suelta de todo
  santiago: sitio('santiago', 'Patio Buena Vista', [[-400, -270, 150], [270, 400, 150]], 430),
  // Rocas del volcán, que además dejan fuego en el suelo un rato
  isla: sitio('isla', 'La isla del volcán', [[-390, -250, 132], [250, 390, 132]], 390),
  // Cortocircuito: dos tercios del suelo dan calambre y uno no
  neon: sitio('neon', 'Callejón de neón', [[-370, -240, 112], [240, 370, 176]], 250),
  // Una viga colgada va y viene; a ratos, la grúa enciende el imán
  obra: { ...sitio('obra', 'La obra en las alturas', [], 190), viga: { vuelta: 720, r: 260, w: 78, y: 120 } },
  // Dos losas que suben y bajan; a ratos el suelo se vuelve arena movediza
  templo: { ...sitio('templo', 'El templo de arena', [], 260), losas: { vuelta: 560, x: 285, w: 68, y: 120, r: 62 } },
};

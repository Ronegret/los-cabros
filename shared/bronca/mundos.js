// Arenas del mundo y de otros mundos: solo medidas. Cada una cambia cómo se juega, no solo el fondo. Lo que pasa en ellas: sucesos-mundos.js. Dibujo provisional: client/src/bronca/mundos.js
// g: gravedad en tanto por ciento. hielo: el suelo resbala. mece: el suelo se inclina. rompe: cuánto aguanta cada bloque pisado y cuánto tarda en volver; bloques: [colocación A, colocación B]
const salen = [-300, 300, -120, 120, 0], nacen = [-200, 200, -80, 80, 0];
const grande = (id, name, x, tablas, moviles, dura, { x: lejos = 1080, ...mas } = {}) => ({ id, name, x, laminas: 1, grande: 1, tablas, moviles, ciclo: 1200, fuera: { x: lejos, arriba: 960, abajo: -420 }, salen: [-400, 400, -200, 280, -60].map(v => Math.trunc(v * Math.min(1, x / 540))), nacen: [-300, 300, -180, 180, -60].map(v => Math.trunc(v * Math.min(1, x / 540))), dura, ...mas });
export const MUNDOS = {
  // Tokio de noche: dos vagones de un tren a toda velocidad, con el hueco del enganche en medio. Llega un túnel: abajo no da, en el aire o en alto sí
  tren: { id: 'tren', name: 'El tren bala', x: 520, foso: 50, grande: 1, ciclo: 1200, tablas: [[-470, -190, 116], [190, 470, 116], [-85, 85, 210]], moviles: [{ y: 312, x0: -330, x1: 330, w: 66, va: 520, para: 80, fase: 0 }], fuera: { x: 980, arriba: 740, abajo: -400 }, salen: [-300, 300, -140, 140, 420], nacen, dura: 190 },
  // La Luna: un islote y dos rocas sueltas, con cápsulas que flotan. Se salta el doble. A ratos se va la gravedad del todo
  luna: { id: 'luna', name: 'La base lunar', x: 270, grande: 1, ciclo: 1200, tablas: [[-520, -360, 90], [360, 520, 90], [-95, 95, 200]], moviles: [{ x: 235, y0: 150, y1: 420, w: 58, va: 240, para: 60, fase: 0 }, { x: -235, y0: 150, y1: 420, w: 58, va: 240, para: 60, fase: 300 }, { y: 520, x0: -260, x1: 260, w: 84, va: 520, para: 80, fase: 0 }], g: 58, fuera: { x: 1040, arriba: 960, abajo: -420 }, salen: [-220, 220, -80, 80, 0], nacen: [-200, 200, -80, 80, 0], dura: 260 },
  // Un mundo hecho de cubos, ahora pirámide y luego dos torres: los de arriba se deshacen al pisarlos, y a ratos cambian todos de sitio
  cubos: { id: 'cubos', name: 'El mundo de cubos', x: 430, tablas: [], grande: 1, bloques: [[[-560, 190], [-372, 100], [-248, 190], [-124, 280], [0, 370], [124, 280], [248, 190], [372, 100], [560, 190]], [[-310, 110], [-310, 220], [-310, 330], [-62, 170], [0, 400], [62, 170], [310, 330], [310, 220], [310, 110]]], ancho: 62, rompe: { aguanta: 70, vuelve: 260 }, fuera: { x: 1040, arriba: 820, abajo: -400 }, salen, nacen, dura: 20 },
  // Un galeón pirata que se mece. Algo enorme pega primero en media cubierta y luego en la otra
  galeon: { id: 'galeon', name: 'El galeón maldito', x: 480, grande: 1, ciclo: 1200, tablas: [[-400, -250, 124], [250, 400, 124], [-115, 115, 200], [-62, 62, 302]], moviles: [{ x: 575, y0: -90, y1: 170, w: 60, va: 220, para: 80, fase: 0 }, { x: -575, y0: -90, y1: 170, w: 60, va: 220, para: 80, fase: 300 }], mece: { vuelta: 520, tira: 130 }, fuera: { x: 960, arriba: 640, abajo: -400 }, salen, nacen, dura: 200 },
  // Patagonia: una montaña de hielo a un lado y témpanos al otro; resbala y una ventisca que se lleva a quien no se agarre
  glaciar: { id: 'glaciar', name: 'El glaciar del sur', x: 500, grande: 1, ciclo: 1200, tablas: [[20, 500, 105], [150, 490, 210], [290, 470, 315], [-400, -250, 110]], moviles: [{ y: 215, x0: -330, x1: -20, w: 62, va: 220, para: 80, fase: 0 }, { x: -585, y0: -70, y1: 220, w: 58, va: 220, para: 80, fase: 150 }], hielo: 1, fuera: { x: 1040, arriba: 740, abajo: -400 }, salen, nacen, dura: 220 },
  // Las seis de aquí abajo son grandes y cada una tiene su propia silueta; el fondo es de diseño (laminas) y la estructura la dibuja client/src/bronca/plantas.js con estas mismas medidas.
  // moviles: lo que se desplaza, con parada en cada extremo; todos caben enteros en ciclo. De y0 a y1 sube y baja; de x0 a x1 va de lado.
  // va: tics de viaje, para: tics de parada, fase: con cuánto adelanto empieza. firmes: las primeras tablas son suelo, no se bajan con abajo. foso: el suelo tiene un hueco en medio
  // El valle: dos gradas en escalera, una frente a otra, y la cabina del centro que sube. Cuando sube el bajo, la pista lanza hacia arriba a quien la pise
  club: grande('club', 'Club La Ola', 540, [[-540, -300, 115], [300, 540, 115], [-540, -420, 230], [420, 540, 230]],
    [{ x: 0, y0: 22, y1: 330, w: 92, va: 200, para: 100, fase: 0 }, { y: 345, x0: -350, x1: -190, w: 62, va: 200, para: 100, fase: 0 }, { y: 345, x0: 350, x1: 190, w: 62, va: 200, para: 100, fase: 0 }], 262),
  // La torre: una base estrecha y un piso encima de otro, con dos balcones que suben por fuera. Una piñata cruza de lado a lado: cinco golpes y suelta de todo
  santiago: grande('santiago', 'Patio Buena Vista', 330, [[-215, 215, 120], [-160, 160, 240], [-215, 215, 360], [-90, 90, 480]],
    [{ x: 405, y0: -70, y1: 360, w: 58, va: 240, para: 60, fase: 0 }, { x: -405, y0: -70, y1: 360, w: 58, va: 240, para: 60, fase: 300 }], 430, { x: 960 }),
  // Tres islas separadas por agua, con troncos que suben y bajan entre ellas. Rocas del volcán, que además dejan fuego un rato
  isla: grande('isla', 'La isla del volcán', 240, [[-640, -390, 0], [390, 640, 0], [-590, -450, 130], [450, 590, 130], [-105, 105, 150]],
    [{ x: 315, y0: -60, y1: 130, w: 46, va: 200, para: 100, fase: 0 }, { x: -315, y0: -60, y1: 130, w: 46, va: 200, para: 100, fase: 300 }, { y: 290, x0: -330, x1: 330, w: 78, va: 520, para: 80, fase: 0 }], 390, { x: 1130, firmes: 2, salen: [-180, 180, -500, 500, 0], nacen: [-180, 180, -500, 500, 0] }),
  // Dos torres con el callejón en medio: un letrero hace de puente, otro sube por el hueco. Cortocircuito: se electrifica una torre y luego la otra
  neon: grande('neon', 'Callejón de neón', 550, [[-550, -340, 130], [340, 550, 130], [-460, -230, 260], [230, 460, 260]],
    [{ y: 130, x0: -160, x1: 160, w: 76, va: 220, para: 80, fase: 0 }, { x: 0, y0: 250, y1: 430, w: 80, va: 200, para: 100, fase: 0 }], 250, { foso: 120, salen: [-400, 400, -230, 230, 480], nacen: [-300, 300, -200, 200, -430] }),
  // Un edificio en obras con cuatro alturas, tres montacargas y dos vigas que se desplazan. A ratos, un imán enorme
  obra: grande('obra', 'La obra en las alturas', 500, [[-480, -120, 150], [240, 460, 150], [-500, -280, 300], [120, 480, 300], [-295, -75, 450]],
    [{ x: 45, y0: 14, y1: 450, w: 68, va: 220, para: 80, fase: 0 }, { x: 580, y0: -80, y1: 300, w: 68, va: 220, para: 80, fase: 0 }, { x: -580, y0: -80, y1: 300, w: 68, va: 220, para: 80, fase: 300 }, { y: 450, x0: 210, x1: 450, w: 120, va: 240, para: 60, fase: 150 }, { y: 600, x0: -230, x1: 200, w: 75, va: 500, para: 100, fase: 0 }], 190),
  // La montaña: una pirámide por la que se sube escalón a escalón, y dos losas que suben por los lados. A ratos el suelo se vuelve arena movediza
  templo: grande('templo', 'El templo de arena', 560, [[-430, 430, 105], [-315, 315, 210], [-200, 200, 315], [-85, 85, 420]],
    [{ x: 500, y0: 16, y1: 315, w: 50, va: 220, para: 80, fase: 0 }, { x: -500, y0: 16, y1: 315, w: 50, va: 220, para: 80, fase: 300 }], 260),
};

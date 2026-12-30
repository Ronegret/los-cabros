// Lo que cambia de una etapa a otra en pantalla: decorado, colores y textos. El recorrido está en shared/aventura/etapas.js.
export const MUNDOS = {
  barrio: { cielo: 'backgrounds/azotea.jpg', lejos: 'lejos', suelo: 'suelo', borde: 'borde', calle: 0x4a4658, fondo: '#1d1f38', niebla: 0x2a2c4c, foso: [0x1d1826, 0x2a2436], casas: 0xc4c0d6, barril: 'barril', celda: 'jaula', y: -28 },
  poligono: { cielo: 'aventura/cielo2.webp', lejos: 'lejos2', suelo: 'suelo2', borde: 'borde2', calle: 0x343346, fondo: '#141433', niebla: 0x6b3f68, foso: [0x14131f, 0x201f30], casas: 0xb4b6d4, barril: 'bidon', celda: 'hielo', y: 2 },
};
// Dónde va cada mueble: [altura sobre la acera, profundidad]
export const MUEBLE = { farola: 3, foco: 3 };

// Lo que cambia de una etapa a otra en pantalla: decorado, colores y textos. El recorrido está en shared/aventura/etapas.js.
export const MUNDOS = {
  barrio: { cielo: 'backgrounds/azotea.jpg', lejos: 'lejos', suelo: 'suelo', borde: 'borde', frente: 'frente1', calle: 0x4a4658, fondo: '#1d1f38', niebla: 0x2a2c4c, foso: [0x1d1826, 0x2a2436], casas: 0xffffff, luz: 0xffb060, barril: 'barril', celda: 'jaula', y: -28 },
  ancha: { cielo: 'backgrounds/azotea.jpg', hoja: ['cosas7', 'cosas8'], lejos: 'lejos', suelo: 'suelo7', borde: 'borde', calle: 0x35313f, fondo: '#1d1f38', niebla: 0x2a2c4c, foso: [0x1d1826, 0x2a2436], casas: 0xe4e0f0, luz: 0xffb060, barril: 'barril', celda: 'jaula', y: -28 },
  poligono: { cielo: 'aventura/cielo2.webp', lejos: 'lejos2', suelo: 'suelo2', borde: 'borde2', frente: 'frente2', calle: 0x343346, fondo: '#141433', niebla: 0x6b3f68, foso: [0x14131f, 0x201f30], casas: 0xffffff, luz: 0xff9a5a, barril: 'bidon', celda: 'hielo', y: 2 },
  paseo: { cielo: 'aventura/cielo3.webp', hoja: 'cosas3', lejos: 'lejos3', suelo: 'suelo3', borde: 'borde3', frente: 'frente3', calle: 0xe6c98e, fondo: '#3fa0d8', niebla: 0x2788b4, foso: [0x2f8fb8, 0x2f8fb8], agua: 1, casas: 0xffffff, luz: 0xffe0a0, barril: 'nevera', celda: 'red', y: -26 },
  feria: { cielo: 'aventura/cielo4.webp', hoja: 'cosas4', lejos: 'lejos4', suelo: 'suelo4', borde: 'borde4', frente: 'frente4', calle: 0x3a2f4c, fondo: '#1a1238', niebla: 0x4a2f6a, foso: [0x171026, 0x251a3a], casas: 0xffffff, luz: 0xff7ac8, barril: 'regalos', celda: 'jaula', y: -28 },
  torre: { cielo: 'aventura/cielo6.webp', hoja: 'cosas6', lejos: 'lejos6', suelo: 'suelo6', borde: 'borde6', frente: 'frente6', calle: 0x4a2c34, fondo: '#0e1236', niebla: 0x3a2a68, foso: [0x141430, 0x232350], casas: 0xffffff, luz: 0xffd890, barril: 'archivador', celda: 'cajafuerte', y: -4 },
  metro: { cielo: 'aventura/cielo5.webp', hoja: 'cosas5', lejos: 'lejos5', suelo: 'suelo5', borde: 'borde5', frente: 'frente5', calle: 0x3c4458, fondo: '#10162a', niebla: 0x2a3450, foso: [0x0e1220, 0x1c2438], casas: 0xffffff, luz: 0xbfe0ff, barril: 'papelera', celda: 'torno', y: -8 },
};
// Dónde va cada mueble: [altura sobre la acera, profundidad]
export const MUEBLE = { farola: 3, foco: 3 };

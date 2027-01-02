// Datos de la lucha: qué hace cada golpe, fotograma a fotograma (60 por segundo). Números propios; aquí se equilibra el juego.
// Golpe: i tics de preparación, a activos, r de recuperación. or: orden en la cadena (solo se cancela en algo mayor).
// Impacto (caja [x0,x1,y0,y1] en px desde los pies, hacia delante y hacia arriba):
//   d daño, p parón, at aturdimiento, cu tics cubierto, em empuje px/tic, vy salida hacia arriba, g desgaste de guardia, ch 1 = araña cubierto,
//   bajo: entra al que se cubre de pie; alto: entra al que se cubre agachado; pared/suelo rebote, tumba deja en el suelo, echa: quien pega acaba tumbado, peso 0..3 para el dibujo y el sonido.
// De un golpe con varios impactos: gs [{ t, a, ... }] con t desde el inicio.
const G = (i, a, r, caja, o = {}) => { const { clip, or, mov, inv, arm, aire, tiro, cae, fin, lanza, echa, carga, crece, saca, para, escudo, atrae, bebe, pasea, ...h } = o; if (lanza) h.lanza = 1; return { i, a, r, or: or ?? 1, clip, mov, inv, arm, aire, tiro, cae, fin, lanza, echa, carga, crece, saca, para, escudo, atrae, bebe, pasea, gs: o.gs ? o.gs.map(q => ({ ...h, ...q, gs: undefined })) : caja ? [{ t: i, a, caja, ...h }] : [] }; };

// Pies, golpes bajos, corriendo y con todo el cuerpo: los tienen todos. i tics más de preparación, d daño (100 = normal), l alcance en px
const cuerpo = ({ i = 0, d = 100, l = 0 }, propio = {}) => { const D = v => Math.round(v * d / 100), B = (a, b, c, e) => [a, b + l, c, e]; return {
  b1: G(4 + i, 3, 8, B(8, 54, 20, 50), { clip: 'punobajo', or: 1.1, d: D(30), p: 7, at: 17, cu: 11, em: 2.4, g: 5, peso: 0 }),
  p1: G(5 + i, 3, 10, B(8, 64, 34, 72), { clip: 'patada', or: 1.4, d: D(38), p: 7, at: 19, cu: 12, em: 2.8, g: 6, peso: 0 }),
  b2: G(5 + i, 3, 10, B(8, 62, 0, 30), { clip: 'patadabaja', or: 1.5, d: D(34), p: 7, at: 19, cu: 12, em: 2.4, g: 6, bajo: 1, peso: 0 }),
  p2: G(8 + i, 4, 14, B(6, 72, 28, 68), { clip: 'patadafrontal', or: 2.4, d: D(56), p: 10, at: 23, cu: 15, em: 4.6, g: 10, peso: 1, mov: [[3, 3.4], [9, 0]] }),
  p3: G(12 + i, 4, 20, B(0, 70, 50, 126), { clip: 'patadagiro', or: 3.4, d: D(82), p: 13, at: 28, cu: 18, em: 7, vy: 7.4, pared: 1, g: 15, peso: 2, mov: [[4, 3], [13, 0]] }),
  hombro: G(6 + i, 8, 18, B(0, 48, 16, 92), { clip: 'hombro', or: 3, d: D(70), p: 12, at: 28, cu: 17, em: 9, vy: 4.6, pared: 1, g: 14, peso: 2, mov: [[0, 7], [14, 1.5], [18, 0]] }),
  desliza: G(5 + i, 15, 17, B(0, 62, 0, 34), { clip: 'deslizada', or: 3, d: D(54), p: 9, at: 26, cu: 13, em: 3, vy: 4.4, tumba: 1, bajo: 1, g: 8, peso: 1, mov: [[0, 8.4], [14, 5], [21, 1], [26, 0]] }),
  k1: G(5 + i, 5, 11, B(4, 62, 14, 72), { clip: 'aire2', aire: 1, or: 1.5, d: D(42), p: 8, at: 26, cu: 13, em: 2.4, vy: 4, g: 6, peso: 1 }),
  k2: G(6 + i, 30, 13, null, { clip: 'picado', aire: 1, or: 2.5, alto: 1, cae: { vx: 6, vy: -11.5, en: 6 }, g: 10, gs: [{ t: 6 + i, a: 30, caja: B(-4, 44, -10, 44), d: D(58), p: 10, at: 26, cu: 14, em: 4, vy: -10, suelo: 1, peso: 2 }] }),
  // Golpes sello, con puño y patada a la vez: cabeza (corto y rápido), dos pies (lejos, y acabas en el suelo) y dos manos (lento, revienta la guardia)
  cab: G(3 + i, 3, 16, B(0, 40, 44, 98), { clip: 'cabezazo', or: 2.8, d: D(56), p: 12, at: 33, cu: 12, em: 1.6, g: 10, peso: 2, mov: [[1, 3], [6, 0]] }),
  pies: G(9 + i, 9, 26, B(0, 78, 22, 78), { clip: 'dospies', or: 3.6, fin: 1, echa: 1, d: D(94), p: 14, at: 30, cu: 18, em: 11.5, vy: 5.4, pared: 1, tumba: 1, g: 20, peso: 3, mov: [[6, 7.4, 5.6]] }),
  mano2: G(17 + i, 4, 21, B(0, 66, 0, 112), { clip: 'dosmanos', or: 3.7, d: D(92), p: 14, at: 32, cu: 22, em: 3.4, vy: -12, suelo: 1, tumba: 1, alto: 1, g: 60, peso: 3, mov: [[8, 3], [18, 0]] }),
  ...propio }; };

// Juguetes de Toño. bota: rebotes; rueda: sigue por el suelo; trampa: se queda y salta al pisarla (max en juego)
const PATITO = { k: 'patito', x: 30, y: 74, vx: 6, vy: 4.6, gr: 0.42, r: 16, bota: 4, d: 60, p: 9, at: 28, cu: 16, em: 4, vyg: 3.6, g: 9, vida: 130, peso: 1 };
const COCHE = { k: 'coche', x: 34, y: 34, vx: 9, vy: 0, gr: 0.6, r: 13, rueda: 1, bajo: 1, d: 60, p: 9, at: 28, cu: 15, em: 2.6, vyg: 5.4, g: 9, vida: 90, peso: 1 };
const BLOQUES = { k: 'bloques', x: 30, y: 66, vx: 4.4, vy: 3, gr: 0.5, r: 14, trampa: 1, max: 2, d: 60, p: 9, at: 26, cu: 14, em: 1.6, vyg: 6.4, g: 8, vida: 360, peso: 1 };

import { nueve } from './nueve.js';
export const VIDA = 1000;
export const CABROS = {
  rodrigo: {
    vida: 970, anda: 3.5, atras: 2.8, corre: 8.4, salto: 11.6, avance: 4.1, peso: 1, ancho: 23, alto: 92,
    trago: { nombre: 'Cerveza', ki: 35, rojo: 1, duro: 1 },
    golpes: {
      ...cuerpo({}),
      g1: G(4, 3, 8, [8, 58, 52, 84], { clip: 'jab', d: 34, p: 7, at: 17, cu: 11, em: 3, g: 5, peso: 0 }),
      g2: G(6, 4, 11, [6, 60, 28, 72], { clip: 'gancho', or: 2, d: 50, p: 9, at: 21, cu: 14, em: 3.4, g: 8, peso: 1, mov: [[2, 3.4], [7, 0]] }),
      g3: G(9, 4, 20, [0, 84, 14, 108], { clip: 'pesazo', or: 3, d: 84, p: 13, at: 26, cu: 18, em: 9, vy: 5.2, pared: 1, g: 16, peso: 2, mov: [[4, 4], [11, 0]] }),
      abajo: G(6, 4, 17, [4, 74, 0, 28], { clip: 'barrido', or: 2.5, bajo: 1, d: 52, p: 9, at: 24, cu: 14, em: 2.4, vy: 3.6, tumba: 1, g: 9, peso: 1 }),
      lanza: G(7, 5, 23, [2, 58, 30, 132], { clip: 'lanza', or: 4, d: 66, p: 13, at: 60, cu: 17, em: 1.1, vy: 15.2, lanza: 1, g: 14, peso: 2 }),
      a1: G(4, 4, 9, [6, 56, 38, 84], { clip: 'airepuno', aire: 1, d: 32, p: 7, at: 24, cu: 11, em: 2.2, vy: 3.6, g: 4, peso: 0 }),
      a2: G(5, 5, 11, [4, 62, 16, 72], { clip: 'aire1', aire: 1, or: 2, d: 44, p: 9, at: 26, cu: 13, em: 2.4, vy: 4.2, g: 7, peso: 1 }),
      a3: G(7, 5, 18, [2, 70, 4, 104], { clip: 'aire3', aire: 1, or: 3, alto: 1, d: 70, p: 13, at: 34, cu: 16, em: 5, vy: -13, suelo: 1, g: 12, peso: 2 }),
      agarre: G(4, 3, 20, [0, 42, 20, 90], { clip: 'agarre', or: 1, agarre: 1, d: 120, p: 12, em: 8.5, vy: 8, tumba: 1, peso: 2 }),
      // Especiales: la pesa manda. Si la lanza, pelea a puños hasta recogerla.
      e: G(11, 1, 21, null, { clip: 'lanzapesa', or: 5, tiro: { k: 'pesa', en: 11, x: 34, y: 66, vx: 9.4, vy: 4.6, gr: 0.4, r: 15, d: 72, p: 10, at: 28, cu: 18, em: 6, vyg: 4, g: 14, ch: 1, vida: 240, queda: 1, peso: 2 } }),
      sin: G(8, 5, 18, [4, 70, 24, 88], { clip: 'directo', or: 5, d: 78, p: 12, at: 28, cu: 17, em: 8, vy: 4, ch: 1, g: 14, peso: 2, mov: [[3, 8], [11, 1.5], [14, 0]] }),
      lata: G(7, 1, 15, null, { clip: 'lanzalata', or: 5, tiro: { k: 'lata', en: 7, x: 30, y: 74, vx: 12.6, vy: 1.6, gr: 0.22, r: 11, d: 34, p: 6, at: 20, cu: 12, em: 3.4, g: 5, vida: 90, peso: 1 } }),
      ea: G(8, 14, 20, null, { clip: 'balanceo', or: 5, ch: 1, peso: 1, g: 9, mov: [[3, 6.6], [18, 2], [24, 0]], gs: [
        { t: 8, a: 3, caja: [0, 72, 0, 70], d: 36, p: 7, at: 24, cu: 12, em: 4.6, peso: 1 }, { t: 16, a: 5, caja: [0, 80, 20, 124], d: 66, p: 13, at: 40, cu: 16, em: 8.5, vy: 9.4, pared: 1, peso: 3 }] }),
      eb: G(6, 8, 26, null, { clip: 'arranque', or: 5, ch: 1, inv: [0, 9], g: 14, gs: [{ t: 6, a: 8, caja: [-14, 56, 20, 146], d: 92, p: 13, at: 44, cu: 18, em: 3.4, vy: 12.4, peso: 3 }] }),
      eA: G(8, 30, 16, null, { clip: 'plomo', or: 5, aire: 1, cae: { vx: 4.4, vy: -13.5, en: 8 }, ch: 1, g: 12, gs: [{ t: 8, a: 30, caja: [-10, 54, -14, 70], d: 78, p: 13, at: 36, cu: 18, em: 4.5, vy: -14, suelo: 1, peso: 3 }] }),
    },
  },
  charles: {
    vida: 1080, anda: 2.8, atras: 2.3, corre: 7.2, salto: 10.9, avance: 3.4, peso: 1.12, ancho: 27, alto: 92,
    trago: { nombre: 'Energética', ki: 25, rojo: 1, rap: 300, baja: 100 },
    golpes: {
      ...cuerpo({ i: 1, d: 114, l: 4 }, { hombro: G(8, 9, 20, [0, 54, 10, 92], { clip: 'hombro', or: 3, arm: [1, 16], d: 86, p: 13, at: 30, cu: 19, em: 10.5, vy: 5, pared: 1, g: 18, peso: 3, mov: [[0, 6.4], [17, 1.5], [21, 0]] }) }),
      g1: G(5, 3, 9, [8, 64, 48, 82], { clip: 'jab', d: 40, p: 8, at: 18, cu: 11, em: 3.2, g: 6, peso: 0 }),
      g2: G(8, 4, 12, [6, 66, 34, 84], { clip: 'gancho', or: 2, d: 60, p: 10, at: 22, cu: 15, em: 3.6, g: 9, peso: 1, mov: [[3, 3], [9, 0]] }),
      g3: G(12, 5, 21, [0, 76, 14, 84], { clip: 'barrigazo', or: 3, d: 100, p: 14, at: 28, cu: 19, em: 10.5, vy: 4.8, pared: 1, g: 20, peso: 2, mov: [[6, 6.4], [15, 0]] }),
      abajo: G(8, 4, 19, [4, 80, 0, 28], { clip: 'barrido', or: 2.5, bajo: 1, d: 60, p: 10, at: 25, cu: 15, em: 2.4, vy: 3.6, tumba: 1, g: 10, peso: 1 }),
      lanza: G(8, 5, 25, [0, 60, 28, 128], { clip: 'lanza', or: 4, d: 74, p: 14, at: 60, cu: 18, em: 1.1, vy: 14.8, lanza: 1, g: 15, peso: 2 }),
      a1: G(5, 4, 9, [6, 60, 34, 82], { clip: 'airepuno', aire: 1, d: 38, p: 8, at: 25, cu: 12, em: 2.2, vy: 3.6, g: 5, peso: 0 }),
      a2: G(6, 5, 12, [2, 64, 10, 70], { clip: 'aire1', aire: 1, or: 2, d: 50, p: 9, at: 27, cu: 14, em: 2.4, vy: 4.2, g: 8, peso: 1 }),
      a3: G(8, 6, 18, [0, 66, -2, 100], { clip: 'aire3', aire: 1, or: 3, alto: 1, d: 80, p: 14, at: 35, cu: 17, em: 5, vy: -13, suelo: 1, g: 13, peso: 2 }),
      agarre: G(5, 3, 21, [0, 46, 20, 90], { clip: 'agarre', or: 1, agarre: 1, d: 140, p: 13, em: 7.5, vy: 8.5, tumba: 1, peso: 2 }),
      e: G(13, 1, 23, null, { clip: 'pausa', or: 5, tiro: { k: 'pausa', en: 13, x: 36, y: 56, vx: 5.6, vy: 0, gr: 0, r: 17, d: 34, p: 8, at: 46, cu: 18, em: 1.2, g: 12, ch: 1, vida: 62, peso: 1 } }),
      ea: G(7, 26, 21, null, { clip: 'machaca', or: 5, ch: 1, g: 5, mov: [[3, 4.6], [30, 1], [34, 0]], gs: [
        ...[7, 11, 15, 19, 23].map(t => ({ t, a: 2, caja: [0, 74, 24, 88], d: 16, p: 5, at: 20, cu: 10, em: 2.6, peso: 0 })), { t: 29, a: 4, caja: [0, 80, 20, 92], d: 48, p: 13, at: 34, cu: 16, em: 9, vy: 6.4, pared: 1, peso: 3 }] }),
      eb: G(14, 26, 22, null, { clip: 'panzazo', or: 5, ch: 1, arm: [4, 30], fin: 1, g: 20, mov: [[5, 5.4, 10.4]], gs: [{ t: 14, a: 26, caja: [-18, 44, -6, 58], d: 104, p: 14, at: 40, cu: 20, em: 5, vy: 8.2, peso: 3 }] }),
      eA: G(9, 34, 18, null, { clip: 'panzaire', or: 5, aire: 1, cae: { vx: 2.4, vy: -14.5, en: 9 }, ch: 1, g: 14, gs: [{ t: 9, a: 34, caja: [-22, 46, -14, 56], d: 90, p: 14, at: 38, cu: 19, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
    },
  },
  // El tranquilo: pega lento y largo, y llena el sitio de humo y juguetes. El humo frena a quien lo pisa; los bloques también le duelen a él
  tono: {
    vida: 1040, anda: 3.2, atras: 2.9, corre: 7.6, salto: 11.2, avance: 3.7, peso: 0.96, ancho: 22, alto: 92,
    trago: { nombre: 'Botellín', ki: 30, rojo: 1, doble: 300 },
    golpes: {
      ...cuerpo({ i: 1, d: 116, l: 3 }),
      g1: G(5, 3, 9, [8, 64, 48, 86], { clip: 'guantazo', d: 42, p: 8, at: 20, cu: 12, em: 2.8, g: 5, peso: 0 }),
      g2: G(8, 4, 12, [6, 64, 30, 88], { clip: 'gancho', or: 2, d: 62, p: 10, at: 24, cu: 15, em: 3.2, g: 9, peso: 1, mov: [[3, 3.2], [9, 0]] }),
      g3: G(12, 4, 20, [0, 82, 30, 92], { clip: 'directo', or: 3, d: 100, p: 13, at: 27, cu: 18, em: 9.4, vy: 5, pared: 1, g: 17, peso: 2, mov: [[5, 4], [14, 0]] }),
      abajo: G(8, 4, 18, [4, 80, 0, 28], { clip: 'barrido', or: 2.5, bajo: 1, d: 54, p: 9, at: 25, cu: 15, em: 2.4, vy: 3.6, tumba: 1, g: 9, peso: 1 }),
      lanza: G(8, 5, 24, [2, 58, 30, 134], { clip: 'lanza', or: 4, d: 68, p: 13, at: 60, cu: 17, em: 1.1, vy: 15.2, lanza: 1, g: 14, peso: 2 }),
      a1: G(5, 4, 9, [6, 62, 36, 84], { clip: 'airepuno', aire: 1, d: 34, p: 7, at: 25, cu: 11, em: 2.2, vy: 3.6, g: 4, peso: 0 }),
      a2: G(6, 5, 12, [4, 62, 14, 72], { clip: 'aire1', aire: 1, or: 2, d: 46, p: 9, at: 27, cu: 14, em: 2.4, vy: 4.2, g: 7, peso: 1 }),
      a3: G(8, 5, 18, [2, 66, 2, 104], { clip: 'aire3', aire: 1, or: 3, alto: 1, d: 72, p: 13, at: 34, cu: 16, em: 5, vy: -13, suelo: 1, g: 12, peso: 2 }),
      agarre: G(5, 3, 21, [0, 46, 20, 90], { clip: 'agarre', or: 1, agarre: 1, d: 124, p: 12, em: 8, vy: 8, tumba: 1, peso: 2 }),
      // Especiales: un juguete al azar, la calada (golpea y deja el humo), escapar envuelto en humo y vaciar la caja de bloques desde el aire
      e: G(9, 1, 15, null, { clip: 'juguete', or: 5, tiro: { en: 9, varios: [PATITO, COCHE, BLOQUES] } }),
      ea: G(8, 7, 18, [4, 100, 20, 104], { clip: 'soplahumo', or: 5, ch: 1, d: 74, p: 11, at: 34, cu: 17, em: 5, vy: 4.6, g: 14, peso: 2, tiro: { k: 'humo', en: 9, x: 76, y: 0, vx: 0, vy: 0, gr: 0, r: 100, zona: 1, vida: 170 } }),
      eb: G(4, 6, 20, [-10, 62, 20, 128], { clip: 'soplahumo', or: 5, ch: 1, inv: [0, 14], d: 48, p: 10, at: 28, cu: 14, em: 5, vy: 7, g: 9, peso: 1, mov: [[5, -7.4, 5]], fin: 1 }),
      eA: G(8, 1, 16, null, { clip: 'juguete', or: 5, aire: 1, tiro: { en: 8, x: 6, varios: [{ ...BLOQUES, vx: 1.6, vy: -4 }] } }),
    },
  },
};
Object.assign(CABROS, nueve(G, cuerpo));
// Comunes a todos
const COMUN = {
  trago: G(0, 0, 38, null, { clip: 'trago', or: 9 }), burla: G(0, 0, 66, null, { clip: 'burla', or: 9 }),
  coge: G(6, 1, 8, null, { clip: 'agachado', or: 9 }), tira: G(9, 2, 15, null, { clip: 'dosmanos', or: 9 }), tiraA: G(7, 2, 14, null, { clip: 'aire3', aire: 1, or: 9 }),
  super: G(6, 8, 34, [0, 330, 0, 140], { clip: 'suelta', or: 6, inv: [0, 14], super: 1, d: 0, p: 6, at: 30, cu: 26, em: 6, ch: 1, g: 30, peso: 3 }),
  contra: G(5, 5, 24, [-6, 74, 6, 110], { clip: 'directo', or: 8, inv: [0, 14], d: 50, p: 13, at: 30, cu: 14, em: 11, vy: 6, tumba: 1, g: 0, peso: 2 }),
};
for (const c of Object.values(CABROS)) c.golpes = { ...COMUN, ...c.golpes };
// Los que ya se pueden elegir. Los provisionales solo salen con PROV=1 (servidor) o window.__PROV__ (navegador)
// Reparto medido para que los catorce ganen parecido: [vida, fuerza en tanto por ciento]. Se comprueba con scripts/equilibrio.mjs; un cabro nuevo entra con [1000, 100]
const REPARTO = {
  rodrigo: [985, 94], charles: [1000, 97], tono: [990, 95], migue: [985, 96], polonio: [985, 93], vegano: [935, 95], carreno: [1060, 104],
  luis: [990, 101], isa: [1010, 101], jano: [1040, 103], peter: [1030, 99], sammy: [1030, 103], marcial: [1030, 106], luchin: [1015, 102],
};
for (const [k, c] of Object.entries(CABROS)) [c.vida, c.fuerza] = REPARTO[k] || [1000, 100];
// Lo que pega de media con toda su lista de golpes, para la ficha
const suma = g => { const t = g?.tiro, T = t ? t.varios || [t] : []; return (g?.gs || []).reduce((q, h) => q + (h.d || 0), 0) + T.reduce((q, v) => q + (v.d || 0), 0) / (T.length || 1) * (g?.saca?.length || 1); };
export const pegada = c => { const L = ['g1', 'g2', 'g3', 'p2', 'p3', 'lanza', 'agarre', 'pies', 'mano2', 'e', 'ea', 'eb', 'eA'].map(k => suma(c.golpes[k])).filter(Boolean); return L.reduce((a, b) => a + b, 0) / L.length * c.fuerza / 100; };
export const LISTOS = Object.fromEntries(Object.entries(CABROS).filter(([, c]) => !c.prov || globalThis.__PROV__ || globalThis.process?.env?.PROV));
export const tiroDe = p => { const T = CABROS[p.c].golpes[p.m].tiro; return T.varios ? T.varios[p.v] : T; };
// Parte del daño de la ficha que quita cada golpe del duelo, en tanto por ciento: cuanto más bajo, más dura la pelea. Uno contra uno, equipos de dos y equipos de tres (con más vida que tumbar, pegan algo más)
export const IMPACTO = [60, 78, 88];
export const ACTO_DANO = 330; // daño del acto del súper: la mitad repartida y la otra mitad en el remate

// Datos de la lucha: qué hace cada golpe, fotograma a fotograma (60 por segundo). Números propios; aquí se equilibra el juego.
// Golpe: i tics de preparación, a activos, r de recuperación. or: orden en la cadena (solo se cancela en algo mayor).
// Impacto (caja [x0,x1,y0,y1] en px desde los pies, hacia delante y hacia arriba):
//   d daño, p parón, at aturdimiento, cu tics cubierto, em empuje px/tic, vy salida hacia arriba, g desgaste de guardia, ch 1 = araña cubierto,
//   pared/suelo rebote, tumba deja en el suelo, peso 0..3 para el dibujo y el sonido.
// De un golpe con varios impactos: gs [{ t, a, ... }] con t desde el inicio.
const G = (i, a, r, caja, o = {}) => { const { clip, or, mov, inv, arm, aire, tiro, cae, fin, lanza, ...h } = o; if (lanza) h.lanza = 1; return { i, a, r, or: or ?? 1, clip, mov, inv, arm, aire, tiro, cae, fin, lanza, gs: o.gs ? o.gs.map(q => ({ ...h, ...q, gs: undefined })) : caja ? [{ t: i, a, caja, ...h }] : [] }; };

export const VIDA = 1000;
export const CABROS = {
  rodrigo: {
    vida: 1000, anda: 3.5, atras: 2.8, corre: 8.4, salto: 11.6, avance: 4.1, peso: 1, ancho: 17, alto: 92,
    trago: { nombre: 'Cerveza', ki: 35, rojo: 1, duro: 1 },
    golpes: {
      g1: G(4, 3, 8, [8, 58, 52, 84], { clip: 'jab', d: 34, p: 7, at: 17, cu: 11, em: 3, g: 5, peso: 0 }),
      g2: G(6, 4, 11, [6, 60, 28, 72], { clip: 'gancho', or: 2, d: 50, p: 9, at: 21, cu: 14, em: 3.4, g: 8, peso: 1, mov: [[2, 3.4], [7, 0]] }),
      g3: G(9, 4, 20, [0, 84, 14, 108], { clip: 'pesazo', or: 3, d: 84, p: 13, at: 26, cu: 18, em: 9, vy: 5.2, pared: 1, g: 16, peso: 2, mov: [[4, 4], [11, 0]] }),
      abajo: G(6, 4, 17, [4, 74, 0, 28], { clip: 'barrido', or: 2.5, d: 52, p: 9, at: 24, cu: 14, em: 2.4, vy: 3.6, tumba: 1, g: 9, peso: 1 }),
      lanza: G(7, 5, 23, [2, 58, 30, 132], { clip: 'lanza', or: 4, d: 66, p: 13, at: 60, cu: 17, em: 1.1, vy: 15.2, lanza: 1, g: 14, peso: 2 }),
      a1: G(4, 4, 9, [6, 56, 38, 84], { clip: 'aire1', aire: 1, d: 32, p: 7, at: 24, cu: 11, em: 2.2, vy: 3.6, g: 4, peso: 0 }),
      a2: G(5, 5, 11, [4, 62, 16, 72], { clip: 'aire2', aire: 1, or: 2, d: 44, p: 9, at: 26, cu: 13, em: 2.4, vy: 4.2, g: 7, peso: 1 }),
      a3: G(7, 5, 18, [2, 70, 4, 104], { clip: 'aire3', aire: 1, or: 3, d: 70, p: 13, at: 34, cu: 16, em: 5, vy: -13, suelo: 1, g: 12, peso: 2 }),
      agarre: G(4, 3, 20, [0, 42, 20, 90], { clip: 'agarre', or: 1, agarre: 1, d: 120, p: 12, em: 8.5, vy: 8, tumba: 1, peso: 2 }),
      // Especiales: la pesa manda. Si la lanza, pelea a puños hasta recogerla.
      e: G(11, 1, 21, null, { clip: 'lanzapesa', or: 5, tiro: { k: 'pesa', en: 11, x: 34, y: 66, vx: 9.4, vy: 4.6, gr: 0.4, r: 15, d: 72, p: 10, at: 28, cu: 18, em: 6, vyg: 4, g: 14, ch: 1, vida: 240, queda: 1, peso: 2 } }),
      sin: G(8, 5, 18, [4, 70, 24, 88], { clip: 'directo', or: 5, d: 78, p: 12, at: 28, cu: 17, em: 8, vy: 4, ch: 1, g: 14, peso: 2, mov: [[3, 8], [11, 1.5], [14, 0]] }),
      ea: G(8, 14, 20, null, { clip: 'balanceo', or: 5, ch: 1, peso: 1, g: 9, mov: [[3, 6.6], [18, 2], [24, 0]], gs: [
        { t: 8, a: 3, caja: [0, 72, 0, 70], d: 36, p: 7, at: 24, cu: 12, em: 4.6, peso: 1 }, { t: 16, a: 5, caja: [0, 80, 20, 124], d: 66, p: 13, at: 40, cu: 16, em: 8.5, vy: 9.4, pared: 1, peso: 3 }] }),
      eb: G(6, 8, 26, null, { clip: 'arranque', or: 5, ch: 1, inv: [0, 9], g: 14, gs: [{ t: 6, a: 8, caja: [-14, 56, 20, 146], d: 92, p: 13, at: 44, cu: 18, em: 3.4, vy: 12.4, peso: 3 }] }),
      eA: G(8, 30, 16, null, { clip: 'plomo', or: 5, aire: 1, cae: { vx: 4.4, vy: -13.5, en: 8 }, ch: 1, g: 12, gs: [{ t: 8, a: 30, caja: [-10, 54, -14, 70], d: 78, p: 13, at: 36, cu: 18, em: 4.5, vy: -14, suelo: 1, peso: 3 }] }),
    },
  },
  charles: {
    vida: 1100, anda: 2.8, atras: 2.3, corre: 7.2, salto: 10.9, avance: 3.4, peso: 1.12, ancho: 21, alto: 92,
    trago: { nombre: 'Energética', ki: 25, rojo: 1, rap: 300, baja: 100 },
    golpes: {
      g1: G(5, 3, 9, [8, 64, 48, 82], { clip: 'jab', d: 40, p: 8, at: 18, cu: 11, em: 3.2, g: 6, peso: 0 }),
      g2: G(8, 4, 12, [6, 66, 34, 84], { clip: 'gancho', or: 2, d: 60, p: 10, at: 22, cu: 15, em: 3.6, g: 9, peso: 1, mov: [[3, 3], [9, 0]] }),
      g3: G(12, 5, 21, [0, 76, 14, 84], { clip: 'barrigazo', or: 3, d: 100, p: 14, at: 28, cu: 19, em: 10.5, vy: 4.8, pared: 1, g: 20, peso: 2, mov: [[6, 6.4], [15, 0]] }),
      abajo: G(8, 4, 19, [4, 80, 0, 28], { clip: 'barrido', or: 2.5, d: 60, p: 10, at: 25, cu: 15, em: 2.4, vy: 3.6, tumba: 1, g: 10, peso: 1 }),
      lanza: G(8, 5, 25, [0, 60, 28, 128], { clip: 'lanza', or: 4, d: 74, p: 14, at: 60, cu: 18, em: 1.1, vy: 14.8, lanza: 1, g: 15, peso: 2 }),
      a1: G(5, 4, 9, [6, 60, 34, 82], { clip: 'aire1', aire: 1, d: 38, p: 8, at: 25, cu: 12, em: 2.2, vy: 3.6, g: 5, peso: 0 }),
      a2: G(6, 5, 12, [2, 64, 10, 70], { clip: 'aire2', aire: 1, or: 2, d: 50, p: 9, at: 27, cu: 14, em: 2.4, vy: 4.2, g: 8, peso: 1 }),
      a3: G(8, 6, 18, [0, 66, -2, 100], { clip: 'aire3', aire: 1, or: 3, d: 80, p: 14, at: 35, cu: 17, em: 5, vy: -13, suelo: 1, g: 13, peso: 2 }),
      agarre: G(5, 3, 21, [0, 46, 20, 90], { clip: 'agarre', or: 1, agarre: 1, d: 140, p: 13, em: 7.5, vy: 8.5, tumba: 1, peso: 2 }),
      e: G(13, 1, 20, null, { clip: 'pausa', or: 5, tiro: { k: 'pausa', en: 13, x: 36, y: 56, vx: 5.6, vy: 0, gr: 0, r: 17, d: 40, p: 8, at: 54, cu: 20, em: 0.6, g: 12, ch: 1, vida: 62, peso: 1 } }),
      ea: G(7, 26, 18, null, { clip: 'machaca', or: 5, ch: 1, g: 5, mov: [[3, 4.6], [30, 1], [34, 0]], gs: [
        ...[7, 11, 15, 19, 23].map(t => ({ t, a: 2, caja: [0, 74, 24, 88], d: 19, p: 5, at: 20, cu: 10, em: 2.6, peso: 0 })), { t: 29, a: 4, caja: [0, 80, 20, 92], d: 56, p: 13, at: 34, cu: 16, em: 9, vy: 6.4, pared: 1, peso: 3 }] }),
      eb: G(14, 26, 22, null, { clip: 'panzazo', or: 5, ch: 1, arm: [4, 30], fin: 1, g: 20, mov: [[5, 5.4, 10.4]], gs: [{ t: 14, a: 26, caja: [-18, 44, -6, 58], d: 104, p: 14, at: 40, cu: 20, em: 5, vy: 8.2, peso: 3 }] }),
      eA: G(9, 34, 18, null, { clip: 'panzazo', or: 5, aire: 1, cae: { vx: 2.4, vy: -14.5, en: 9 }, ch: 1, g: 14, gs: [{ t: 9, a: 34, caja: [-22, 46, -14, 56], d: 90, p: 14, at: 38, cu: 19, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
    },
  },
};
// Comunes a todos
const COMUN = {
  trago: G(0, 0, 38, null, { clip: 'trago', or: 9 }), burla: G(0, 0, 66, null, { clip: 'burla', or: 9 }),
  super: G(6, 8, 34, [0, 330, 0, 140], { clip: 'suelta', or: 6, inv: [0, 14], super: 1, d: 0, p: 6, at: 30, cu: 26, em: 6, ch: 1, g: 30, peso: 3 }),
  contra: G(5, 5, 24, [-6, 74, 6, 110], { clip: 'directo', or: 8, inv: [0, 14], d: 50, p: 13, at: 30, cu: 14, em: 11, vy: 6, tumba: 1, g: 0, peso: 2 }),
};
for (const c of Object.values(CABROS)) c.golpes = { ...COMUN, ...c.golpes };
export const ACTO_DANO = 330; // daño del acto del súper: la mitad repartida y la otra mitad en el remate

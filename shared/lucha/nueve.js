// Los nueve que faltaban: datos de sus golpes. Los comunes salen de cuerpo() (golpes.js) y de manos(); lo que solo hace uno está en propios.js.
// Van con prov: 1 hasta tener sus dibujos. Campos propios de un golpe:
//   carga { en, max }: se queda preparado en el tic en mientras se mantiene Especial, hasta max tics. crece: alcance de más con la carga entera
//   saca [tics]: suelta su proyectil en esos tics. para [de, a]: contraataque. escudo: aguanta de frente mientras carga
//   ef: lo que le pasa al que recibe (ver despues() en propios.js)
export const NUEVE = ['migue', 'polonio', 'vegano', 'carreno', 'luis', 'isa', 'jano', 'peter', 'sammy', 'marcial', 'luchin'];
export function nueve(G, cuerpo) {
  // Puños, golpe bajo, lanzamiento, aire y agarre con las medidas de cada uno: i tics de más, d daño (100 = normal), l alcance en px
  const manos = ({ i = 0, d = 100, l = 0, ag = 0 }, propio = {}) => { const D = v => Math.round(v * d / 100), B = (a, b, c, e) => [a, b + l, c, e]; return {
    g1: G(4 + i, 3, 8, B(8, 58, 50, 84), { clip: 'jab', d: D(34), p: 7, at: 17, cu: 11, em: 3, g: 5, peso: 0 }),
    g2: G(6 + i, 4, 11, B(6, 60, 28, 74), { clip: 'gancho', or: 2, d: D(50), p: 9, at: 21, cu: 14, em: 3.4, g: 8, peso: 1, mov: [[2, 3.4], [7, 0]] }),
    g3: G(9 + i, 4, 20, B(0, 78, 20, 100), { clip: 'directo', or: 3, d: D(84), p: 13, at: 26, cu: 18, em: 9, vy: 5, pared: 1, g: 16, peso: 2, mov: [[4, 4], [11, 0]] }),
    abajo: G(6 + i, 4, 17, B(4, 74, 0, 28), { clip: 'barrido', or: 2.5, bajo: 1, d: D(52), p: 9, at: 24, cu: 14, em: 2.4, vy: 3.6, tumba: 1, g: 9, peso: 1 }),
    lanza: G(7 + i, 5, 23, B(2, 58, 30, 132), { clip: 'lanza', or: 4, d: D(66), p: 13, at: 60, cu: 17, em: 1.1, vy: 15.2, lanza: 1, g: 14, peso: 2 }),
    a1: G(4 + i, 4, 9, B(6, 56, 38, 84), { clip: 'airepuno', aire: 1, d: D(32), p: 7, at: 24, cu: 11, em: 2.2, vy: 3.6, g: 4, peso: 0 }),
    a2: G(5 + i, 5, 11, B(4, 62, 16, 72), { clip: 'aire1', aire: 1, or: 2, d: D(44), p: 9, at: 26, cu: 13, em: 2.4, vy: 4.2, g: 7, peso: 1 }),
    a3: G(7 + i, 5, 18, B(2, 70, 4, 104), { clip: 'aire3', aire: 1, or: 3, alto: 1, d: D(70), p: 13, at: 34, cu: 16, em: 5, vy: -13, suelo: 1, g: 12, peso: 2 }),
    agarre: G(4 + i, 3, 20, [0, 42 + ag, 20, 90], { clip: 'agarre', or: 1, agarre: 1, d: D(120), p: 12, em: 8.5, vy: 8, tumba: 1, peso: 2 }),
    ...propio }; };
  // Varios toques seguidos de un mismo golpe
  const toques = (ts, caja, o, fin) => [...ts.map(t => ({ t, a: 2, caja, ...o })), fin];

  return {
    // Ritmo: a compás pega más (medio segundo por tiempo, en propios.js)
    migue: {
      vida: 1000, anda: 3.6, atras: 2.8, corre: 8.4, salto: 11.4, avance: 4, peso: 1, ancho: 23, alto: 92,
      trago: { nombre: 'Tequila', ki: 30, compas: 300 },
      golpes: {
        ...cuerpo({ d: 93 }), ...manos({ d: 92 }, {
          g2: G(5, 10, 10, null, { clip: 'rasca', or: 2, g: 3, peso: 0, mov: [[2, 3], [8, 0]], gs: toques([5, 9], [6, 62, 40, 86], { d: 17, p: 5, at: 20, cu: 12, em: 1.6, peso: 0 }, { t: 13, a: 2, caja: [6, 66, 40, 86], d: 24, p: 8, at: 22, cu: 14, em: 3.4, g: 6, peso: 1 }) }),
          g3: G(9, 4, 20, [0, 82, 30, 110], { clip: 'guirazo', or: 3, d: 84, p: 13, at: 27, cu: 18, em: 9, vy: 5, pared: 1, g: 16, peso: 2, mov: [[4, 4], [11, 0]] }),
        }),
        // Tres notas que lo atraviesan todo; zapateado con onda por el suelo; vuelta de capa; doble taconazo desde el aire
        e: G(9, 17, 17, null, { clip: 'rasguea', or: 5, saca: [9, 17, 25], tiro: { k: 'nota', en: -1, x: 34, y: 58, vx: 8.6, vy: 0, gr: 0, r: 13, pasa: 1, ch: 1, d: 24, p: 6, at: 22, cu: 12, em: 3, g: 4, vida: 60, peso: 1 } }),
        ea: G(10, 4, 19, [0, 50, 0, 60], { clip: 'zapateado', or: 5, ch: 1, bajo: 1, d: 50, p: 9, at: 28, cu: 15, em: 3, vy: 6.2, g: 10, peso: 2, mov: [[2, 3.4], [9, 0]], saca: [11], tiro: { k: 'onda', en: -1, x: 44, y: 14, vx: 8.6, vy: 0, gr: 0.6, r: 13, rueda: 1, bajo: 1, ch: 1, d: 44, p: 8, at: 26, cu: 14, em: 2.4, vyg: 6.6, g: 8, vida: 30, peso: 1 } }),
        eb: G(5, 9, 23, null, { clip: 'vueltacapa', or: 5, ch: 1, inv: [0, 9], g: 9, gs: [{ t: 5, a: 3, caja: [-46, 56, 20, 116], d: 34, p: 8, at: 30, cu: 14, em: 1.2, vy: 7.4, peso: 1 }, { t: 10, a: 4, caja: [-46, 60, 30, 136], d: 48, p: 12, at: 40, cu: 16, em: 4.4, vy: 10, peso: 2 }] }),
        eA: G(7, 30, 14, null, { clip: 'taconazo', or: 5, aire: 1, cae: { vx: 3.6, vy: -13.5, en: 7 }, ch: 1, g: 12, gs: [{ t: 7, a: 30, caja: [-14, 48, -14, 60], d: 76, p: 13, at: 36, cu: 18, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
      },
    },
    // Agarrador grande: lento, largo y pesado. El sabotaje deja los mandos al revés
    polonio: {
      vida: 1040, anda: 3, atras: 2.4, corre: 7.4, salto: 10.9, avance: 3.6, peso: 1.12, ancho: 26, alto: 96,
      trago: { nombre: 'Cubata', ki: 30, rojo: 1, largo: 1 },
      golpes: {
        ...cuerpo({ i: 1, d: 102, l: 8 }), ...manos({ i: 1, d: 100, l: 10, ag: 14 }, {
          g2: G(7, 4, 12, [0, 58, 24, 70], { clip: 'caderazo', or: 2, d: 56, p: 10, at: 23, cu: 15, em: 2.6, g: 11, peso: 1, mov: [[2, 4.4], [9, 0]] }),
        }),
        e: G(12, 1, 32, null, { clip: 'teclea', or: 5, saca: [12, 22, 32], tiro: { k: 'ventana', en: -1, x: 40, y: 54, vx: 5.3, vy: 0, gr: 0, r: 17, ch: 1, d: 26, p: 7, at: 22, cu: 13, em: 2, g: 7, vida: 110, peso: 1, ef: { reves: 60 } } }),
        ea: G(9, 4, 26, [0, 80, 10, 100], { clip: 'salsa', or: 5, agarre: 1, cambia: 1, d: 136, p: 14, em: 7.5, vy: 8.6, tumba: 1, peso: 3, mov: [[2, 2.4], [9, 0]] }),
        eaL: G(9, 5, 26, [0, 160, 10, 100], { clip: 'salsa', or: 5, agarre: 1, cambia: 1, d: 136, p: 14, em: 7.5, vy: 8.6, tumba: 1, peso: 3, mov: [[2, 5], [9, 0]] }),
        eb: G(5, 6, 25, [-16, 62, 20, 140], { clip: 'lanza', or: 5, ch: 1, inv: [0, 8], d: 88, p: 13, at: 44, cu: 18, em: 3.6, vy: 11.6, g: 14, peso: 3 }),
        eA: G(9, 32, 17, null, { clip: 'portatilazo', or: 5, aire: 1, cae: { vx: 2.8, vy: -14, en: 9 }, ch: 1, g: 13, gs: [{ t: 9, a: 32, caja: [-12, 58, -14, 66], d: 86, p: 14, at: 38, cu: 19, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
      },
    },
    // El más rápido y el que más lejos sale volando
    vegano: {
      vida: 880, anda: 4.3, atras: 3.5, corre: 9.8, salto: 12.3, avance: 4.9, peso: 0.9, vuela: 115, ancho: 21, alto: 90,
      trago: { nombre: 'Batido verde', ki: 20, cura: 15 },
      golpes: {
        ...cuerpo({ i: -1, d: 82 }), ...manos({ i: -1, d: 82 }, {
          g3: G(6, 15, 15, null, { clip: 'apio', or: 3, g: 3, mov: [[2, 4.6], [18, 0]], gs: toques([6, 10, 14], [4, 66, 30, 92], { d: 14, p: 4, at: 20, cu: 11, em: 2.2, peso: 0 }, { t: 18, a: 3, caja: [4, 72, 24, 96], d: 38, p: 11, at: 26, cu: 16, em: 8.6, vy: 4.8, pared: 1, g: 9, peso: 2 }) }),
        }),
        e: G(8, 1, 16, null, { clip: 'lanzalechuga', or: 5, tiro: { k: 'lechuga', en: 8, propio: 1, x: 32, y: 56, vx: 11, vy: 0, gr: 0, r: 15, ida: 27, d: 40, p: 7, at: 24, cu: 13, em: 3, g: 7, vida: 110, peso: 1 } }),
        ea: G(11, 5, 21, [0, 62, 16, 104], { clip: 'berenjenazo', or: 5, ch: 1, carga: { en: 7, max: 42 }, crece: 60, d: 70, p: 13, at: 32, cu: 18, em: 8, vy: 5.6, pared: 1, g: 16, peso: 3, mov: [[8, 6], [16, 0]] }),
        eb: G(5, 9, 18, [-6, 58, 20, 110], { clip: 'conejo', or: 5, ch: 1, inv: [0, 10], d: 60, p: 11, at: 36, cu: 15, em: 4.6, vy: 9.6, g: 10, peso: 2, fin: 1, mov: [[4, -3.4, 8.4]] }),
        eA: G(6, 30, 13, null, { clip: 'zanahoria', or: 5, aire: 1, cae: { vx: 9.4, vy: -9.4, en: 6 }, ch: 1, g: 10, gs: [{ t: 6, a: 30, caja: [0, 54, 0, 54], d: 66, p: 11, at: 34, cu: 16, em: 6, vy: 5, peso: 2 }] }),
      },
    },
    // Muchos toques y descargas. El selfi para al que no se cubre, pero después se queda mirando la foto
    carreno: {
      vida: 1150, anda: 3.6, atras: 2.9, corre: 8.6, salto: 11.5, avance: 4.1, peso: 1, ancho: 23, alto: 92,
      trago: { nombre: 'Copa con embudo', ki: 35, rojo: 1, empuja: 1 },
      golpes: {
        ...cuerpo({ d: 116 }), ...manos({ d: 118 }, {
          g1: G(4, 7, 8, null, { clip: 'pistola', g: 2, peso: 0, gs: [{ t: 4, a: 2, caja: [8, 58, 44, 82], d: 20, p: 4, at: 16, cu: 11, em: 1.2 }, { t: 9, a: 2, caja: [8, 60, 44, 82], d: 22, p: 6, at: 18, cu: 11, em: 2.6 }] }),
          g2: G(5, 12, 10, null, { clip: 'pistola', or: 2, g: 3, peso: 0, mov: [[1, 3], [14, 0]], gs: toques([5, 9, 13], [6, 62, 36, 80], { d: 14, p: 4, at: 19, cu: 12, em: 1.2, peso: 0 }, { t: 15, a: 2, caja: [6, 66, 36, 80], d: 18, p: 7, at: 21, cu: 14, em: 3.4, peso: 1 }) }),
        }),
        e: G(13, 3, 26, [6, 250, 0, 140], { clip: 'selfi', or: 5, d: 30, p: 5, at: 20, cu: 20, em: 0.6, g: 12, peso: 0, ef: { para: 40, tipo: 2 } }),
        ea: G(8, 4, 20, [0, 72, 24, 90], { clip: 'electrodos', or: 5, ch: 1, d: 36, p: 9, at: 34, cu: 15, em: 2.4, g: 8, peso: 1, mov: [[2, 6.6], [10, 0]], ef: { parche: 240 } }),
        chispa: G(6, 5, 19, [-10, 350, -10, 200], { clip: 'descarga', or: 6, ch: 1, d: 72, p: 13, at: 36, cu: 18, em: 6, vy: 7.4, g: 14, peso: 3, ef: { suelta: 1 } }),
        eb: G(6, 6, 24, [-12, 60, 20, 136], { clip: 'crujido', or: 5, ch: 1, inv: [0, 9], d: 84, p: 13, at: 42, cu: 17, em: 2.4, vy: 12, g: 13, peso: 3 }),
        eA: G(8, 30, 15, null, { clip: 'aire3', or: 5, aire: 1, cae: { vx: 4, vy: -13.5, en: 8 }, ch: 1, g: 12, gs: [{ t: 8, a: 30, caja: [-10, 52, -14, 66], d: 76, p: 13, at: 36, cu: 18, em: 4.4, vy: -14, suelo: 1, peso: 3 }] }),
      },
    },
    // Contraataque y suerte: cada chupito le da algo; con tres va en zigzag
    luis: {
      vida: 950, anda: 3.6, atras: 3.1, corre: 8.6, salto: 11.8, avance: 4.2, peso: 0.95, ancho: 22, alto: 92,
      trago: { nombre: 'Chupito', ki: 18, chupito: 1 }, tragos: 3,
      golpes: {
        ...cuerpo({ d: 106, l: 6 }), ...manos({ d: 106, l: 4 }, {
          g1: G(4, 3, 8, [8, 60, 52, 90], { clip: 'bofetada', d: 32, p: 7, at: 17, cu: 11, em: 2.6, g: 5, peso: 0 }),
          g2: G(6, 4, 11, [8, 74, 34, 80], { clip: 'patadafrontal', or: 2, d: 50, p: 9, at: 22, cu: 14, em: 3.8, g: 8, peso: 1, mov: [[2, 2.6], [7, 0]] }),
        }),
        e: G(16, 1, 17, null, { clip: 'chupito', or: 5, bebe: 16 }),
        ea: G(3, 0, 34, null, { clip: 'pose', or: 5, para: [3, 24] }),
        vuelta: G(5, 5, 20, [-10, 84, 10, 110], { clip: 'bofetada', or: 6, ch: 1, inv: [0, 14], d: 108, p: 15, at: 34, cu: 18, em: 9.6, vy: 6, pared: 1, g: 20, peso: 3, mov: [[1, 7], [9, 0]] }),
        eb: G(5, 8, 20, [-8, 66, 40, 134], { clip: 'patadagiro', or: 5, ch: 1, inv: [0, 9], d: 78, p: 12, at: 40, cu: 17, em: 4, vy: 10.6, g: 12, peso: 2 }),
        eA: G(6, 30, 13, null, { clip: 'picado', or: 5, aire: 1, cae: { vx: 7.6, vy: -11, en: 6 }, ch: 1, g: 11, gs: [{ t: 6, a: 30, caja: [-4, 50, -10, 50], d: 68, p: 12, at: 34, cu: 17, em: 5, vy: 4.6, peso: 2 }] }),
      },
    },
    // Defensa y ayudantes: lento, con escudo, y los gatos hacen lo que quieren
    isa: {
      vida: 1000, anda: 3.1, atras: 2.6, corre: 7.8, salto: 11, avance: 3.7, peso: 1.1, ancho: 25, alto: 92,
      trago: { nombre: 'Cerveza', ki: 30, rojo: 1, doble: 300 },
      golpes: {
        ...cuerpo({ d: 98, l: 3 }), ...manos({ d: 98, l: 3 }, {
          g2: G(7, 4, 12, [4, 68, 30, 84], { clip: 'zarpazo', or: 2, d: 56, p: 10, at: 23, cu: 15, em: 3, g: 9, peso: 1, mov: [[3, 3], [8, 0]] }),
          g3: G(11, 5, 21, [0, 74, 10, 88], { clip: 'escudazo', or: 3, d: 92, p: 14, at: 28, cu: 19, em: 9.6, vy: 4.8, pared: 1, g: 22, peso: 2, mov: [[5, 5], [14, 0]] }),
        }),
        e: G(10, 1, 18, null, { clip: 'sueltagato', or: 5, tiro: { en: 10, varios: [
          { k: 'naranja', propio: 1, x: 30, y: 16, vx: 5.6, vy: 0, gr: 0.5, r: 14, d: 44, p: 8, at: 26, cu: 14, em: 2.4, vyg: 4.6, g: 8, vida: 170, peso: 1 },
          { k: 'negro', propio: 1, x: 30, y: 60, vx: 8, vy: 4.4, gr: 0.34, r: 14, d: 26, p: 7, at: 28, cu: 13, em: 1, g: 6, vida: 80, peso: 1, ef: { ciega: 60 } },
          { k: 'gordo', propio: 1, x: 40, y: 20, vx: 3.4, vy: 0, gr: 0.6, r: 20, max: 1, muro: 3, d: 0, vida: 200, peso: 1 }] } }),
        ea: G(12, 9, 21, [0, 60, 0, 96], { clip: 'escudazo', or: 5, ch: 1, carga: { en: 6, max: 50 }, escudo: 1, d: 74, p: 14, at: 30, cu: 20, em: 9.4, vy: 5.4, pared: 1, g: 24, peso: 3, mov: [[8, 8], [20, 0]] }),
        eb: G(6, 6, 25, [-10, 58, 20, 138], { clip: 'zarpazoalto', or: 5, ch: 1, inv: [0, 8], d: 86, p: 13, at: 42, cu: 18, em: 3, vy: 11.6, g: 14, peso: 3 }),
        eA: G(9, 32, 18, null, { clip: 'panzazo', or: 5, aire: 1, cae: { vx: 2.4, vy: -14, en: 9 }, ch: 1, g: 14, gs: [{ t: 9, a: 32, caja: [-20, 46, -14, 58], d: 84, p: 14, at: 38, cu: 19, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
      },
    },
    // Distancia: el saque cargado y la pelota viva, que devuelve cualquiera y también le puede dar a él
    jano: {
      vida: 1040, anda: 4, atras: 3.5, corre: 8.9, salto: 11.8, avance: 4.3, peso: 0.95, ancho: 22, alto: 92,
      trago: { nombre: 'Clara', ki: 30, vuelven: 3 },
      golpes: {
        ...cuerpo({ d: 102 }), ...manos({ d: 102, l: 14, ag: -4 }, {
          g1: G(5, 3, 9, [10, 76, 44, 88], { clip: 'derecha', d: 34, p: 7, at: 18, cu: 11, em: 3, g: 5, peso: 0 }),
          g2: G(6, 4, 12, [8, 78, 36, 90], { clip: 'reves', or: 2, d: 48, p: 9, at: 22, cu: 14, em: 3.6, g: 8, peso: 1, mov: [[2, 2.6], [7, 0]] }),
          g3: G(10, 4, 20, [0, 82, 20, 126], { clip: 'remate', or: 3, alto: 1, d: 82, p: 13, at: 27, cu: 18, em: 8.4, vy: 5, pared: 1, g: 16, peso: 2, mov: [[4, 3], [11, 0]] }),
        }),
        e: G(10, 1, 17, null, { clip: 'derecha', or: 5, tiro: { k: 'pelota', en: 10, propio: 1, pasa: 1, x: 40, y: 58, vx: 7.6, vy: 3, gr: 0.24, r: 11, d: 52, p: 8, at: 24, cu: 13, em: 3.4, g: 7, vida: 360, peso: 1 } }),
        ea: G(13, 1, 22, null, { clip: 'saque', or: 5, carga: { en: 9, max: 45 }, saca: [13], tiro: { k: 'saque', en: -1, propio: 1, x: 38, y: 78, vx: 11.7, mas: 10, vy: -0.6, gr: 0, r: 11, ch: 1, d: 58, p: 10, at: 28, cu: 16, em: 6, vyg: 3.4, g: 12, vida: 90, peso: 2 } }),
        eb: G(5, 6, 22, [-10, 62, 30, 142], { clip: 'globo', or: 5, ch: 1, inv: [0, 9], d: 74, p: 12, at: 42, cu: 17, em: 2.6, vy: 11.8, g: 12, peso: 2 }),
        eA: G(7, 6, 18, [0, 78, -26, 104], { clip: 'remateaire', or: 5, aire: 1, ch: 1, alto: 1, d: 76, p: 13, at: 36, cu: 18, em: 6, vy: -14, suelo: 1, g: 12, peso: 3, saca: [8], tiro: { k: 'saque', en: -1, propio: 1, x: 30, y: 60, vx: 9, vy: -9, gr: 0, r: 11, ch: 1, d: 30, p: 7, at: 24, cu: 13, em: 3, g: 6, vida: 60, peso: 1 } }),
      },
    },
    // Borracho imprevisible. Un golpe fuerte le baja la cremallera; la segunda copa le duerme
    peter: {
      vida: 1110, anda: 3.4, atras: 2.8, corre: 8, salto: 11.2, avance: 3.9, peso: 1, ancho: 23, alto: 92, torpe: 'cremallera',
      trago: { nombre: 'Copa', ki: 25, rojo: 1, fuerza: 300 }, tragos: 2,
      golpes: {
        ...cuerpo({ d: 108 }), ...manos({ d: 108, l: 2 }, {
          g1: G(5, 3, 8, [10, 72, 46, 78], { clip: 'pincha', d: 34, p: 7, at: 18, cu: 11, em: 2.6, g: 5, peso: 0 }),
          g2: G(6, 10, 12, null, { clip: 'pincha', or: 2, g: 5, peso: 1, mov: [[2, 3], [12, 0]], gs: [{ t: 6, a: 3, caja: [8, 70, 40, 78], d: 24, p: 6, at: 20, cu: 12, em: 2, peso: 0 }, { t: 13, a: 3, caja: [8, 76, 34, 78], d: 30, p: 9, at: 22, cu: 14, em: 3.4 }] }),
        }),
        e: G(10, 1, 17, null, { clip: 'lanzaconsulta', or: 5, tiro: { en: 10, varios: [
          { k: 'dentadura', propio: 1, x: 32, y: 66, vx: 7.6, vy: 3.4, gr: 0.34, r: 14, bota: 3, d: 22, p: 6, at: 22, cu: 13, em: 1.4, g: 6, vida: 130, peso: 1, muerde: 4 },
          { k: 'pasta', propio: 1, x: 36, y: 60, vx: 5.6, vy: 3, gr: 0.5, r: 12, max: 1, charco: 260, d: 34, p: 8, at: 26, cu: 10, em: 2, vyg: 6.4, g: 4, vida: 70, peso: 1 },
          { k: 'torno', x: 34, y: 58, vx: 11.4, vy: 0, gr: 0, r: 13, ch: 1, d: 62, p: 9, at: 26, cu: 15, em: 4.6, g: 9, vida: 80, peso: 1 }] } }),
        ea: G(12, 5, 22, [0, 98, 34, 84], { clip: 'anestesia', or: 5, ch: 1, d: 68, p: 12, at: 32, cu: 17, em: 3.6, g: 12, peso: 2, mov: [[4, 4.6], [14, 0]], ef: { flojo: 180 } }),
        eb: G(9, 6, 22, [-6, 62, 10, 122], { clip: 'tropiezo', or: 5, ch: 1, inv: [0, 12], d: 80, p: 13, at: 40, cu: 17, em: 4.4, vy: 10, g: 13, peso: 3, mov: [[1, -5], [6, 7], [14, 0]] }),
        eA: G(9, 34, 20, null, { clip: 'siesta', or: 5, aire: 1, cae: { vx: 1.6, vy: -14.5, en: 9 }, ch: 1, g: 13, gs: [{ t: 9, a: 34, caja: [-30, 40, -14, 50], d: 86, p: 14, at: 38, cu: 18, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
        cremallera: G(0, 0, 30, null, { clip: 'cremallera', or: 9 }),
      },
    },
    // Baile y movilidad: atrae, hace bailar y bebe andando. Un golpe fuerte le tira la cerveza
    sammy: {
      vida: 1040, anda: 4, atras: 3.4, corre: 9.2, salto: 12, avance: 4.6, peso: 0.94, ancho: 22, alto: 92, torpe: 'derrama',
      trago: { nombre: 'Cerveza en marcha', ki: 25, rojo: 1, rap: 300 },
      golpes: {
        ...cuerpo({ d: 104 }), ...manos({ d: 104 }, {
          g1: G(4, 3, 8, [8, 62, 20, 62], { clip: 'pasito', d: 32, p: 7, at: 17, cu: 11, em: 2.6, g: 5, peso: 0, mov: [[1, 2.4], [6, 0]] }),
          g2: G(6, 4, 10, [6, 66, 30, 80], { clip: 'patada', or: 2, d: 46, p: 9, at: 21, cu: 14, em: 3, g: 8, peso: 1, mov: [[1, 3.6], [7, 0]] }),
          g3: G(9, 4, 18, [-10, 78, 40, 116], { clip: 'patadagiro', or: 3, d: 80, p: 13, at: 26, cu: 18, em: 8.8, vy: 5, pared: 1, g: 15, peso: 2, mov: [[3, 4.4], [10, 0]] }),
        }),
        e: G(12, 2, 20, null, { clip: 'azucar', or: 5, saca: [12], tiro: { k: 'azucar', en: -1, x: 36, y: 22, vx: 6.4, vy: 0, gr: 0, r: 20, ch: 1, d: 24, p: 7, at: 22, cu: 16, em: 0.6, g: 10, vida: 60, peso: 1, ef: { para: 60, tipo: 1 } } }),
        ea: G(16, 5, 20, [-20, 74, 10, 104], { clip: 'vueltaymedia', or: 5, ch: 1, atrae: 15000, d: 80, p: 13, at: 32, cu: 18, em: 6.4, vy: 6.6, g: 14, peso: 2 }),
        eb: G(5, 9, 20, null, { clip: 'girosalsa', or: 5, ch: 1, inv: [0, 9], g: 7, gs: [{ t: 5, a: 3, caja: [-40, 54, 10, 100], d: 30, p: 7, at: 30, cu: 13, em: 0.8, vy: 7, peso: 1 }, { t: 10, a: 4, caja: [-40, 58, 30, 138], d: 48, p: 12, at: 40, cu: 16, em: 3.4, vy: 10.4, peso: 2 }] }),
        eA: G(6, 30, 12, null, { clip: 'picado', or: 5, aire: 1, cae: { vx: 8.4, vy: -10.5, en: 6 }, ch: 1, g: 11, gs: [{ t: 6, a: 30, caja: [-6, 50, -10, 52], d: 66, p: 12, at: 34, cu: 17, em: 4.4, vy: 5, peso: 2 }] }),
        trago: G(0, 0, 30, null, { clip: 'trago', or: 9, pasea: 1 }),
        derrama: G(0, 0, 30, null, { clip: 'derrama', or: 9 }),
      },
    },
    // Boxeador: puños rápidos y cortos. La cámara deja posando a quien pilla; en el aire, plancha de lucha libre. Con poca vida llora (vista.js)
    marcial: {
      vida: 990, anda: 3.9, atras: 3.2, corre: 8.6, salto: 11.4, avance: 4.4, peso: 1, ancho: 23, alto: 92,
      trago: { nombre: 'Trago del rincón', ki: 25, rojo: 1, fuerza: 300 },
      golpes: {
        ...cuerpo({ d: 97 }), ...manos({ d: 97 }, {
          g1: G(4, 3, 8, [8, 60, 50, 84], { clip: 'jab', d: 31, p: 7, at: 17, cu: 11, em: 2.6, g: 5, peso: 0, mov: [[1, 2.6], [6, 0]] }),
        }),
        e: G(9, 1, 16, null, { clip: 'lanzalata', or: 5, tiro: { k: 'billetera', en: 9, x: 34, y: 62, vx: 9.4, vy: 1.6, gr: 0.16, r: 13, d: 40, p: 8, at: 24, cu: 14, em: 3.4, g: 7, vida: 90, peso: 1 } }),
        ea: G(15, 1, 20, null, { clip: 'camara', or: 5, tiro: { k: 'camara', en: 15, x: 36, y: 58, vx: 7.4, vy: 1.4, gr: 0.14, r: 15, ch: 1, d: 30, p: 8, at: 24, cu: 16, em: 0.8, g: 9, vida: 80, peso: 1, ef: { para: 70, tipo: 2 } } }),
        eb: G(5, 7, 24, [0, 58, 24, 138], { clip: 'lanza', or: 5, ch: 1, inv: [0, 9], d: 82, p: 14, at: 42, cu: 17, em: 2.6, vy: 11.6, g: 14, peso: 3, mov: [[3, 4.6], [10, 0]] }),
        eA: G(8, 32, 18, null, { clip: 'plancha', or: 5, aire: 1, cae: { vx: 5, vy: -12.6, en: 8 }, ch: 1, g: 13, gs: [{ t: 8, a: 32, caja: [-40, 50, -12, 46], d: 82, p: 14, at: 38, cu: 18, em: 4, vy: -14, suelo: 1, peso: 3 }] }),
      },
    },
    // Ligero y de lejos: micrófonos rectos y, al azar, un juguete de su hijo que salta, rueda o cae a plomo
    luchin: {
      vida: 1000, anda: 4, atras: 3.4, corre: 9.2, salto: 12, avance: 4.5, peso: 0.95, ancho: 22, alto: 92,
      trago: { nombre: 'Ramune', ki: 30, rojo: 1, doble: 300 },
      golpes: {
        ...cuerpo({ d: 98 }), ...manos({ d: 98 }),
        e: G(10, 1, 16, null, { clip: 'lanzalata', or: 5, tiro: { k: 'micro', en: 10, x: 34, y: 62, vx: 10.4, vy: 0, gr: 0, r: 13, d: 46, p: 8, at: 24, cu: 14, em: 3.6, g: 7, vida: 70, peso: 1 } }),
        ea: G(10, 1, 18, null, { clip: 'lanzalata', or: 5, tiro: { en: 10, varios: [
          { k: 'robot', x: 34, y: 60, vx: 8.2, vy: 2.4, gr: 0.3, r: 15, ch: 1, d: 64, p: 10, at: 26, cu: 15, em: 4.4, g: 9, vida: 90, peso: 2 },
          { k: 'dino', x: 32, y: 60, vx: 6.8, vy: 3.6, gr: 0.34, r: 14, bota: 3, d: 54, p: 9, at: 24, cu: 14, em: 3, vyg: 5, g: 7, vida: 120, peso: 1 },
          { k: 'oso', x: 34, y: 62, vx: 6.2, vy: 3, gr: 0.22, r: 17, d: 40, p: 8, at: 26, cu: 14, em: 1.6, vyg: 7, g: 6, vida: 90, peso: 1 }] } }),
        eb: G(6, 8, 22, [-20, 84, 10, 130], { clip: 'podcast', or: 5, ch: 1, inv: [0, 10], d: 72, p: 13, at: 38, cu: 17, em: 5.4, vy: 9.4, g: 13, peso: 2 }),
        eA: G(6, 30, 13, null, { clip: 'volador', or: 5, aire: 1, cae: { vx: 8.6, vy: -9.8, en: 6 }, ch: 1, g: 11, gs: [{ t: 6, a: 30, caja: [-4, 54, -8, 50], d: 68, p: 12, at: 34, cu: 17, em: 4.6, vy: 5, peso: 2 }] }),
      },
    },
  };
}

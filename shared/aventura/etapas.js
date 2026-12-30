// Etapas de la aventura. Medidas en px desde el principio de la calle; las alturas van hacia arriba y la acera está en 0.
// Pisos: 'suelo' es la calle (los huecos son zanjas); los demás se atraviesan saltando desde abajo y se dejan con abajo + salto.
class Obra {
  constructor(id, nombre, frase, largo) { Object.assign(this, { id, nombre, frase, largo, pisos: [], enemigos: [], items: [], chapas: [], puntos: [], zonas: [], carteles: [], casas: [], cosas: [], salida: 160 }); }
  calle(...t) { for (const [a, b] of t) this.pisos.push({ k: 'suelo', x0: a, x1: b, y: 0 }); return this; }
  piso(k, x, w, y) { this.pisos.push({ k, x0: x, x1: x + w, y }); return this; }
  e(k, ...xs) { for (const x of xs) this.enemigos.push(Array.isArray(x) ? { k, x: x[0], y: x[1] } : { k, x, y: 0 }); return this; }
  i(k, x, y = 0) { this.items.push({ k, x, y }); return this; }
  ch(x, y, n = 5, paso = 34, arco = 0) { for (let i = 0; i < n; i++) this.chapas.push([x + i * paso, Math.round(y + (n > 1 ? Math.sin(i / (n - 1) * 3.14159) : 0) * arco)]); return this; }
  punto(...xs) { this.puntos.push(...xs); return this; }
  zona(x0, x1, ...olas) { this.zonas.push({ x0, x1, olas }); return this; }
  jefe(k, x0, x1) { this.zonas.push({ x0, x1, jefe: k, olas: [[[k, 0.78]]] }); return this; }
  cartel(x, t) { this.carteles.push({ x, t }); return this; }
  casa(...l) { this.casas.push(...l.map(([k, x]) => ({ k, x }))); return this; }
  cosa(k, ...xs) { for (const x of xs) this.cosas.push({ k, x }); return this; }
}

// Oleadas: [enemigo, por dónde entra]. 0 izquierda, 1 derecha, entre medias cae del cielo
export const ETAPAS = [
  new Obra('barrio', 'La penúltima', 'Don Promesas se ha llevado a Toño para su mitin. Hay que cruzar el barrio.', 7450)
    .calle([-400, 1960], [2090, 2330], [2500, 3620], [3760, 4700], [4860, 8000])
    // La calle del bar: aprender a moverse y a pegar
    .cartel(330, 'mover').ch(480, 40, 5).e('croqueta', 760, 980).cartel(860, 'golpe').e('barril', 1080).i('burger', 1150)
    .zona(1200, 1840, [['croqueta', 1], ['croqueta', 1], ['croqueta', 0]], [['patinete', 1], ['croqueta', 0], ['croqueta', 0.3]])
    // Obras: zanjas, toldos y balcones
    .cartel(1880, 'salto').ch(1955, 96, 5, 34, 40).piso('andamio', 2130, 170, 92).ch(2160, 132, 4).e('paloma', [2250, 210]).piso('andamio', 2350, 130, 150).i('semilla', 2415, 150).ch(2335, 60, 5, 38, 50)
    .punto(2560).e('croqueta', 2720, 2790).e('barril', 2660, 2860).cartel(2620, 'poder').i('cerveza', 2900)
    .zona(2940, 3580, [['paloma', 0.3], ['paloma', 0.8], ['croqueta', 1]], [['jamon', 1], ['croqueta', 0]])
    // Azoteas: por arriba hay premio; por abajo, patinetes
    .ch(3625, 90, 5, 34, 40).piso('toldo', 3800, 150, 74).piso('balcon', 3980, 150, 150).piso('tejado', 4150, 420, 226).ch(4190, 262, 10).i('chupito', 4530, 226).e('croqueta', [4300, 226], [4420, 226]).e('paloma', [4360, 330])
    .e('patinete', 4350, 4600).e('barril', 4060, 4110).piso('andamio', 4715, 130, 128).ch(4720, 166, 4).piso('tejado', 4890, 380, 206).i('burger', 5220, 206).e('paloma', [5080, 320]).ch(4930, 242, 8)
    .e('croqueta', 5000, 5120).e('patinete', 5260).i('agua', 5180).punto(5400).i('cerveza', 5450)
    .zona(5500, 6200, [['patinete', 1], ['patinete', 0], ['paloma', 0.5]], [['jamon', 1], ['jamon', 0]], [['croqueta', 1], ['croqueta', 0], ['croqueta', 0.4], ['paloma', 0.7], ['patinete', 1]])
    // Plaza del mitin
    .punto(6330).i('semilla', 6400).i('burger', 6470).cartel(6390, 'super').jefe('promesas', 6620, 7330)
    .casa(['portal', 40], ['bar', 520], ['azul', 1000], ['carnes', 1470], ['obra', 2110], ['portal', 2700], ['kebab', 3180], ['azul', 3790], ['tejas', 4150], ['tejas2', 4890], ['carnes', 5420], ['bar', 5900], ['portal', 6330], ['plaza', 6980])
    .cosa('farola', 250, 880, 1420, 2620, 3120, 3560, 4640, 5380, 5860, 6260).cosa('contenedor', 700, 3420, 5320).cosa('valla', 1900, 2530, 4880).cosa('cartelon', 1130, 2980, 5760, 6530),
];
ETAPAS[0].libera = 'tono';
export const etapa = id => ETAPAS.find(e => e.id === id);

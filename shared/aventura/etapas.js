// Etapas de la aventura. Medidas en px desde el principio de la calle; las alturas van hacia arriba y la acera está en 0.
// Pisos: 'suelo' es la calle (los huecos son zanjas); los demás se atraviesan saltando desde abajo y se dejan con abajo + salto.
class Obra {
  constructor(id, nombre, frase, largo) { Object.assign(this, { id, nombre, frase, largo, pisos: [], prensas: [], enemigos: [], items: [], chapas: [], puntos: [], zonas: [], carteles: [], tirables: [], casas: [], cosas: [], salida: 160 }); }
  calle(...t) { for (const [a, b] of t) this.pisos.push({ k: 'suelo', x0: a, x1: b, y: 0 }); return this; }
  piso(k, x, w, y) { this.pisos.push({ k, x0: x, x1: x + w, y }); return this; }
  cinta(x, w, y, v) { this.pisos.push({ k: 'cinta', x0: x, x1: x + w, y, v }); return this; } // v: lo que arrastra, en centésimas de px por tic
  prensa(...l) { for (const [x, y, fase] of l) this.prensas.push({ x, y, fase }); return this; }
  e(k, ...xs) { for (const x of xs) this.enemigos.push(Array.isArray(x) ? { k, x: x[0], y: x[1] } : { k, x, y: 0 }); return this; }
  tira(...l) { for (const [k, x, y = 0] of l) this.tirables.push({ k, x, y }); return this; } // objetos que se cogen y se tiran
  i(k, x, y = 0) { this.items.push({ k, x, y }); return this; }
  ch(x, y, n = 5, paso = 34, arco = 0) { for (let i = 0; i < n; i++) this.chapas.push([x + i * paso, Math.round(y + (n > 1 ? Math.sin(i / (n - 1) * 3.14159) : 0) * arco)]); return this; }
  punto(...xs) { this.puntos.push(...xs); return this; }
  zona(x0, x1, ...olas) { this.zonas.push({ x0, x1, olas }); return this; }
  jefe(k, x0, x1) { this.zonas.push({ x0, x1, jefe: k, olas: [[[k, 0.78]]] }); return this; }
  cartel(x, t) { this.carteles.push({ x, t }); return this; }
  casa(...l) { this.casas.push(...l.map(([k, x]) => ({ k, x }))); return this; }
  es(o) { return Object.assign(this, o); }
  cosa(k, ...xs) { for (const x of xs) this.cosas.push({ k, x }); return this; }
}

// Oleadas: [enemigo, por dónde entra]. 0 izquierda, 1 derecha, entre medias cae del cielo
export const ETAPAS = [
  new Obra('barrio', 'La penúltima', 'Don Promesas se ha llevado a Toño para su mitin. Hay que cruzar el barrio.', 7450)
    .calle([-400, 1960], [2090, 2330], [2500, 3620], [3760, 4700], [4860, 8000])
    .tira(['taburete', 640], ['barril', 1330], ['botella', 1620], ['platano', 2610], ['vino', 3060], ['jamon', 3440], ['barril', 3900], ['taburete', 4320, 226], ['botella', 4560], ['sorpresa', 5060, 206], ['vino', 5560], ['barril', 5800], ['bocata', 6300], ['taburete', 6560])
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
    .es({ mundo: 'barrio', musica: 'w0', libera: 'tono', fin: '¡Barrio recuperado!', limpia: '¡CALLE LIMPIA!', hoyo: '¡A LA ZANJA!' })
    .cosa('farola', 250, 880, 1420, 2620, 3120, 3560, 4640, 5380, 5860, 6260).cosa('contenedor', 700, 3420, 5320).cosa('valla', 1900, 2530, 4880).cosa('cartelon', 1130, 2980, 5760, 6530),
  new Obra('poligono', 'Cadena de frío', 'Frigotrón tiene a El Carreño en el congelador. Al polígono, y de noche.', 7620)
    .es({ mundo: 'poligono', musica: 'w2', libera: 'carreno', fin: '¡Polígono cerrado!', limpia: '¡VÍA LIBRE!', hoyo: '¡AL FOSO!' })
    .tira(['taburete', 560], ['botella', 880], ['barril', 1240], ['vino', 1700], ['barril', 1880, 92], ['platano', 2180], ['jamon', 2540], ['barril', 3080], ['taburete', 3420], ['sorpresa', 4430], ['vino', 4900, 126], ['botella', 5360], ['bocata', 5520], ['barril', 5760], ['taburete', 6100], ['jamon', 6600])
    .calle([-400, 1560], [1700, 2620], [2880, 3760], [4330, 8300])
    // La entrada del polígono: ratas que tiran llaves y la primera bombona, con público
    .ch(420, 40, 5).e('rata', 720).e('barril', 620).e('rata', 1010).e('bombona', 940).cartel(760, 'bombona').i('burger', 860)
    .zona(1000, 1540, [['rata', 1], ['bombona', 0], ['rata', 0]], [['bombona', 1], ['rata', 1], ['patinete', 0], ['bombona', 0.5]])
    // Contenedores: por arriba, chapas; por abajo, el portero
    .ch(1590, 90, 4, 32, 40).piso('caja', 1760, 240, 92).ch(1800, 132, 5).piso('caja', 2012, 240, 184).ch(2040, 224, 6).i('chupito', 2216, 184).e('paloma', [2120, 320])
    .cartel(2230, 'portero').e('portero', 2380).e('barril', 1790, 2520).punto(2560)
    // Foso con una cinta que va al revés
    .cinta(2610, 280, 62, -70).ch(2650, 100, 6)
    .zona(2930, 3620, [['portero', 1], ['rata', 0], ['rata', 0.3]], [['bombona', 0.5], ['bombona', 1], ['patinete', 0], ['paloma', 0.7]])
    // La nave: cintas y prensas sobre el foso grande
    .punto(3690).cartel(3700, 'prensa').cinta(3750, 280, 56, 60).cinta(4060, 280, 104, -60).prensa([3890, 56, 0], [4200, 104, 110]).ch(3800, 94, 6).ch(4110, 142, 6)
    .e('barril', 4400).i('cerveza', 4440).piso('camion', 4680, 330, 126).ch(4710, 164, 8).i('semilla', 4960, 126).e('rata', [4760, 126], [4900, 126]).prensa([4560, 0, 40], [5110, 0, 0], [5230, 0, 60]).e('bombona', 4840).e('patinete', 5200).e('portero', 5400)
    .i('agua', 5330).punto(5480).i('burger', 5540)
    .zona(5580, 6280, [['rata', 1], ['rata', 0], ['bombona', 0.5]], [['portero', 1], ['portero', 0]], [['patinete', 1], ['rata', 0], ['bombona', 1], ['paloma', 0.4], ['bombona', 0]])
    // La cámara frigorífica
    .punto(6380).i('semilla', 6440).i('burger', 6510).cartel(6420, 'frio').jefe('frigotron', 6660, 7400)
    .casa(['nave', 30], ['after', 560], ['contenedores', 1060], ['taller', 1720], ['nave', 2300], ['desguace', 2880], ['fabrica', 3560], ['fabrica', 4170], ['muelle', 4790], ['taller', 5400], ['after', 5960], ['camara', 7030], ['nave', 7430])
    .cosa('foco', 260, 1000, 1500, 2250, 2960, 3660, 4400, 5520, 6330).cosa('bidones', 540, 2460, 3400, 5700).cosa('verja', 1470, 2590, 6440).cosa('pale', 1300, 3140, 5340, 6150),
];
export const etapa = id => ETAPAS.find(e => e.id === id);

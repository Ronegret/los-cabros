// Etapas de la aventura. Medidas en px desde el principio de la calle; las alturas van hacia arriba y la acera está en 0.
// Pisos: 'suelo' es la calle (los huecos son zanjas); los demás se atraviesan saltando desde abajo y se dejan con abajo + salto.
import { HONDO } from './calle.js';

class Obra {
  constructor(id, nombre, frase, largo) { Object.assign(this, { id, nombre, frase, largo, pisos: [], prensas: [], chorros: [], luces: [], vigas: [], laseres: [], enemigos: [], items: [], chapas: [], puntos: [], zonas: [], carteles: [], tirables: [], casas: [], cosas: [], salida: 160 }); }
  calle(...t) { for (const [a, b] of t) this.pisos.push({ k: 'suelo', x0: a, x1: b, y: 0 }); return this; }
  piso(k, x, w, y) { this.pisos.push({ k, x0: x, x1: x + w, y }); return this; }
  cinta(x, w, y, v) { this.pisos.push({ k: 'cinta', x0: x, x1: x + w, y, v }); return this; } // v: lo que arrastra, en centésimas de px por tic
  // Pisos que se mueven: ax y ay, lo que se apartan de su sitio; per, tics que tarda la vuelta. Con las dos a la vez, dan vueltas como una noria
  mueve(k, x, w, y, ax, ay, per, fase = 0) { this.pisos.push({ k, x0: x, x1: x + w, y, mv: { ax, ay, per, fase } }); return this; }
  // Un tren que cruza de a a b cada cierto tiempo; dir -1, hacia la izquierda
  tren(a, b, { largo = 420, per = 600, fase = 0, dir = 1 } = {}) { const L = b - a + largo, x0 = dir > 0 ? a - largo : b; this.pisos.push({ k: 'tren', x0, x1: x0 + largo, y: 92, mv: { lx: L * dir, ly: 0, per, fase, sale: per - Math.ceil(L / 14), a, b } }); return this; }
  // Vagones abiertos que cruzan un foso, uno detrás de otro
  vagon(a, b, n, vel = 3.2, w = 300) { const per = Math.round((b - a + w) / vel); for (let i = 0; i < n; i++) this.pisos.push({ k: 'vagon', x0: a - w, x1: a, y: 14, mv: { lx: b - a + w, ly: 0, per, fase: Math.round(per * i / n), a, b } }); return this; }
  mecanica(x, y, lx, ly, n = 6, per = 260) { for (let i = 0; i < n; i++) this.pisos.push({ k: 'peldano', x0: x, x1: x + 46, y, mv: { lx, ly, per, fase: Math.round(per * i / n) } }); return this; }
  viga(...l) { for (const [x, y = 86] of l) this.vigas.push({ x, y }); return this; }
  laser(...l) { for (const [x, fase = 0] of l) this.laseres.push({ x, fase }); return this; } // cortinas de láser que se encienden y se apagan
  chorro(...l) { for (const [x, y, alto, fase] of l) this.chorros.push({ x, y, alto, fase }); return this; }
  luz(x, n, w = 90, y = 0) { this.luces.push({ x, n, w, y }); return this; } // pista de baile: n baldosas que se encienden por turnos
  prensa(...l) { for (const [x, y, fase] of l) this.prensas.push({ x, y, fase }); return this; }
  e(k, ...xs) { for (const x of xs) this.enemigos.push(Array.isArray(x) ? { k, x: x[0], y: x[1] } : { k, x, y: 0 }); return this; }
  tira(...l) { for (const [k, x, y = 0] of l) this.tirables.push({ k, x, y }); return this; } // objetos que se cogen y se tiran
  i(k, x, y = 0) { this.items.push({ k, x, y }); return this; }
  ch(x, y, n = 5, paso = 34, arco = 0) { for (let i = 0; i < n; i++) this.chapas.push([x + i * paso, Math.round(y + (n > 1 ? Math.sin(i / (n - 1) * 3.14159) : 0) * arco)]); return this; }
  punto(...xs) { this.puntos.push(...xs); return this; }
  zona(x0, x1, ...olas) { this.zonas.push({ x0, x1, olas }); return this; }
  reto(k, o = {}) { this.zonas.at(-1).reto = { k, ...o }; return this; } // la última emboscada lleva encargo: retos.js
  secreto(k, c, x, y, o) { this.sec = { k, c, x, y, o }; return this; } // un cabro escondido, con su juego: secretos.js
  tapas(...l) { this.oros = l.map(([k, x, y, alto]) => ({ k, x, y, alto })); return this; } // las tres chapas doradas: momentos.js
  final(x0, x1, ...olas) { this.zonas.push({ x0, x1, olas, fin: 1 }); return this; } // etapa sin jefe: al limpiar la última emboscada, ganáis
  jefe(k, x0, x1) { this.zonas.push({ x0, x1, jefe: k, olas: [[[k, 0.78]]] }); return this; }
  // Calle con profundidad (calle.js): la segunda medida de lo que se pone en ella es lo cerca que está de la pantalla
  ancha() { this.hondo = HONDO; this.abuelos = []; return this; }
  cruza(k, x, per = 480, fase = 0, radio = 420) { (this.cruces ??= []).push({ k, x, per, fase, radio }); return this; } // carretillas, olas, trenes… de lado a lado
  abuelo(k, x, per = 330, fase = 0) { this.abuelos.push({ k, x, per, fase }); return this; }
  cartel(x, t) { this.carteles.push({ x, t }); return this; }
  casa(...l) { this.casas.push(...l.map(([k, x]) => ({ k, x }))); return this; }
  es(o) { return Object.assign(this, o); }
  cosa(k, ...xs) { for (const x of xs) this.cosas.push({ k, x }); return this; }
}

// Oleadas: [enemigo, por dónde entra]. 0 izquierda, 1 derecha, entre medias cae del cielo
export const ETAPAS = [
  new Obra('barrio', 'La penúltima', 'Don Promesas se ha llevado a Toño para su mitin. Hay que cruzar el barrio.', 7450)
    .calle([-400, 1960], [2090, 2330], [2500, 3620], [3760, 4700], [4860, 8000])
    .tira(['taburete', 640], ['barril', 1330], ['botella', 1620], ['platano', 2610], ['vino', 3060], ['jamon', 3440], ['barril', 3900], ['taburete', 4050, 150], ['botella', 4560], ['sorpresa', 5060, 206], ['vino', 5560], ['barril', 5800], ['bocata', 6300], ['taburete', 6560])
    // La calle del bar: aprender a moverse y a pegar
    .cartel(330, 'mover').ch(480, 40, 5).e('croqueta', 760, 980).cartel(860, 'golpe').e('barril', 1080).i('burger', 1150)
    .zona(1200, 1840, [['croqueta', 1], ['croqueta', 1], ['croqueta', 0]], [['patinete', 1], ['croqueta', 0], ['croqueta', 0.3]])
    // Obras: zanjas, toldos y balcones
    .cartel(1880, 'salto').ch(1955, 96, 5, 34, 40).piso('andamio', 2130, 170, 92).ch(2160, 132, 4).e('paloma', [2250, 210]).piso('andamio', 2350, 130, 150).i('semilla', 2415, 150).ch(2335, 60, 5, 38, 50)
    .punto(2560).e('croqueta', 2720, 2790).e('barril', 2660, 2860).cartel(2620, 'poder').i('cerveza', 2900)
    .zona(2940, 3580, [['paloma', 0.3], ['paloma', 0.8], ['croqueta', 1]], [['jamon', 1], ['croqueta', 0]])
    .cartel(3500, 'aupa').ch(3460, 368, 4)
    // Azoteas: por arriba hay premio; por abajo, patinetes
    .ch(3625, 90, 5, 34, 40).piso('toldo', 3800, 150, 74).piso('balcon', 3980, 150, 150).piso('tejado', 4150, 420, 226).ch(4190, 262, 10).secreto('campanas', 'migue', 4215, 226, [4320, 4410, 4500]).cartel(3780, 'campanas').i('chupito', 4180, 226).e('croqueta', [4300, 226], [4420, 226]).e('paloma', [4360, 330])
    .e('patinete', 4350, 4600).e('barril', 4060, 4110).piso('andamio', 4555, 130, 128).ch(4560, 166, 4).piso('tejado', 4890, 380, 206).i('burger', 5220, 206).e('paloma', [5080, 320]).ch(4930, 242, 8)
    .e('croqueta', 5000, 5120).e('patinete', 5260).i('agua', 5180).punto(5400).i('cerveza', 5450)
    .zona(5500, 6200, [['patinete', 1], ['patinete', 0], ['paloma', 0.5]], [['jamon', 1], ['jamon', 0]], [['croqueta', 1], ['croqueta', 0], ['croqueta', 0.4], ['paloma', 0.7], ['patinete', 1]]).reto('megafonos', { xs: [[5600, 0], [5845, 92], [6100, 0]] }).cartel(5430, 'megafonos').piso('andamio', 5760, 170, 92)
    // Plaza del mitin
    .punto(6330).i('semilla', 6400).i('burger', 6470).cartel(6390, 'super').jefe('promesas', 6620, 7330)
    .casa(['portal', 40], ['bar', 520], ['azul', 1000], ['carnes', 1470], ['obra', 2110], ['portal', 2700], ['kebab', 3180], ['azul', 3790], ['tejas', 4150], ['tejas2', 4890], ['carnes', 5420], ['bar', 5900], ['portal', 6330], ['plaza', 6980])
    .es({ mundo: 'barrio', musica: 'w0', libera: 'tono', fin: '¡Barrio recuperado!', limpia: '¡CALLE LIMPIA!', hoyo: '¡A LA ZANJA!' })
    .cosa('farola', 250, 880, 1420, 2620, 3120, 3560, 4640, 5380, 5860, 6260).cosa('contenedor', 700, 3420, 5320).cosa('valla', 1900, 2530, 4880).cosa('cartelon', 1130, 2980, 5760, 6530),
  new Obra('poligono', 'Cadena de frío', 'Frigotrón tiene a El Carreño en el congelador. Al polígono, y de noche.', 7620)
    .es({ mundo: 'poligono', musica: 'w2', libera: 'carreno', fin: '¡Polígono cerrado!', limpia: '¡VÍA LIBRE!', hoyo: '¡AL FOSO!' })
    .tira(['taburete', 560], ['botella', 880], ['barril', 1240], ['vino', 1700], ['barril', 1880, 92], ['platano', 2180], ['jamon', 2540], ['barril', 3080], ['taburete', 3420], ['sorpresa', 4350], ['vino', 4900, 126], ['botella', 5360], ['bocata', 5410], ['barril', 5760], ['taburete', 6100], ['jamon', 6340])
    .calle([-400, 1560], [1700, 2620], [2880, 3760], [4330, 8300])
    // La entrada del polígono: ratas que tiran llaves y la primera bombona, con público
    .ch(420, 40, 5).e('rata', 720).e('barril', 620).e('rata', 1010).e('bombona', 940).cartel(760, 'bombona').i('burger', 860)
    .zona(1000, 1540, [['rata', 1], ['bombona', 0], ['rata', 0]], [['bombona', 1], ['rata', 1], ['patinete', 0], ['bombona', 0.5]])
    // Contenedores: por arriba, chapas; por abajo, el portero
    .ch(1590, 90, 4, 32, 40).piso('caja', 1760, 240, 92).ch(1800, 132, 5).piso('caja', 2012, 240, 184).ch(2040, 224, 6).i('chupito', 2216, 184).e('paloma', [2120, 320])
    .cartel(2230, 'portero').e('portero', 2380).e('barril', 1790, 2520).punto(2560).ch(2400, 368, 4)
    // Foso con una cinta que va al revés
    .cinta(2610, 280, 62, -70).ch(2650, 100, 6)
    .zona(2930, 3620, [['portero', 1], ['rata', 0], ['rata', 0.3]], [['bombona', 0.5], ['bombona', 1], ['patinete', 0], ['paloma', 0.7]])
    // La nave: cintas y prensas sobre el foso grande
    .punto(3690).cartel(3700, 'prensa').cinta(3750, 280, 56, 60).cinta(4060, 280, 104, -60).prensa([3890, 56, 0], [4200, 104, 110]).ch(3800, 94, 6).ch(4110, 142, 6)
    .e('barril', 4400).i('cerveza', 4500).piso('camion', 4680, 330, 126).ch(4710, 164, 8).i('semilla', 4960, 126).e('rata', [4760, 126], [4900, 126]).prensa([4560, 0, 40], [5110, 0, 0], [5230, 0, 60]).e('bombona', 4840).e('patinete', 5200).e('portero', 5400)
    .i('agua', 5330).punto(5480).i('burger', 5540)
    .zona(5580, 6280, [['rata', 1], ['rata', 0], ['bombona', 0.5]], [['portero', 1], ['portero', 0]], [['patinete', 1], ['rata', 0], ['bombona', 1], ['paloma', 0.4], ['bombona', 0]]).reto('camion', { x: 6175 }).cartel(5500, 'camion').piso('camion', 6010, 330, 126)
    // La cámara frigorífica
    .punto(6380).i('semilla', 6440).i('burger', 6510).secreto('lechugas', 'vegano', 6590, 0, [[1630, 220], [2130, 380], [2750, 260], [4200, 150], [4850, 320]]).cartel(1620, 'lechugas').cartel(6420, 'frio').jefe('frigotron', 6660, 7400)
    .casa(['nave', 30], ['after', 560], ['contenedores', 1060], ['taller', 1720], ['nave', 2300], ['desguace', 2880], ['fabrica', 3560], ['fabrica', 4170], ['muelle', 4790], ['taller', 5400], ['after', 5960], ['camara', 7030], ['nave', 7430])
    .cosa('foco', 260, 1000, 1500, 2250, 2960, 3660, 4400, 5520, 6330).cosa('bidones', 540, 2460, 3400, 5700).cosa('verja', 1470, 2590, 6440).cosa('pale', 1300, 3140, 5340, 6150),
  new Obra('paseo', 'Marea de tapas', 'Gordzilla salió del mar, probó las bravas y no se va. Tiene a Jano de camarero.', 7730)
    .es({ mundo: 'paseo', musica: 'w1', libera: 'jano', fin: '¡Playa libre!', limpia: '¡MAREA BAJA!', hoyo: '¡AL AGUA!' })
    .tira(['taburete', 880], ['barril', 1130], ['botella', 1420], ['sorpresa', 2300, 226], ['vino', 2420], ['barril', 3200], ['jamon', 3560], ['platano', 4500], ['taburete', 4900], ['barril', 5420], ['botella', 5700], ['bocata', 6120], ['barril', 6420], ['taburete', 6640])
    .calle([-400, 1720], [1860, 2560], [3060, 3800], [4420, 5000], [5160, 8600])
    // El paseo: gambas, la primera sombrilla y el cangrejo que se entierra
    .ch(400, 40, 4).piso('sombrilla', 560, 130, 64).ch(700, 262, 9).piso('pergola', 680, 380, 226).i('semilla', 1030, 226).e('gamba', 720, 900).e('barril', 620, 1060).cartel(960, 'cangrejo').e('cangrejo', 1140)
    .zona(1180, 1700, [['gamba', 1], ['gamba', 0], ['gamba', 1]], [['cangrejo', 1], ['gamba', 0], ['paloma', 0.4]])
    // El chorro del paseo sube a la pérgola
    .ch(1735, 90, 4, 32, 40).cartel(1960, 'chorro').chorro([2070, 0, 250, 0]).ch(2070, 90, 4, 0).piso('pergola', 2120, 380, 226).ch(2150, 262, 9).i('chupito', 2460, 226).cartel(2260, 'medusa').e('pulpo', 2300).e('medusa', [2440, 40]).i('burger', 1980).punto(2500)
    // La barca
    .cartel(2530, 'barca').mueve('barca', 2735, 150, 12, 140, 0, 420).ch(2720, 130, 6, 36, 20)
    .zona(3080, 3780, [['pulpo', 1], ['gamba', 0], ['gamba', 0.3]], [['sandia', 1], ['medusa', 0.4], ['gamba', 0]])
    // Tres barcas seguidas
    .mueve('barca', 3870, 150, 12, 26, 0, 300).mueve('boya', 4075, 90, 60, 0, 44, 200).mueve('barca', 4215, 150, 12, 26, 0, 300, 150).ch(3880, 80, 4).ch(4090, 160, 3, 30).ch(4230, 80, 4).punto(4470)
    .e('gamba', 4640, 4760).e('cangrejo', 4860).chorro([4560, 0, 250, 90]).piso('pergola', 4610, 380, 226).ch(4640, 262, 9).secreto('siesta', 'peter', 4800, 226).cartel(4500, 'siesta').i('cerveza', 4950, 226).i('agua', 4700).e('barril', 4820)
    .ch(5015, 90, 4, 34, 40).piso('sombrilla', 5190, 130, 64).e('medusa', [5260, 50]).punto(5270).i('burger', 5240)
    .zona(5320, 6000, [['cangrejo', 0], ['cangrejo', 1], ['gamba', 0.5]], [['sandia', 1], ['pulpo', 0]], [['gamba', 0], ['gamba', 1], ['medusa', 0.3], ['medusa', 0.7], ['cangrejo', 1]]).reto('marea').cartel(5290, 'marea').piso('sombrilla', 5390, 130, 64).piso('sombrilla', 5595, 130, 64).piso('sombrilla', 5800, 130, 64)
    .e('sandia', 6320).e('pulpo', 6560).e('barril', 6200, 6240).ch(6280, 368, 4).ch(6100, 40, 6).i('cerveza', 6460)
    // La terraza de Gordzilla
    .punto(6720).i('semilla', 6780).i('burger', 6840).cartel(6760, 'gordzilla').jefe('gordzilla', 6960, 7690)
    .casa(['hotel', 20], ['heladeria', 540], ['casetas', 1000], ['chiringuito', 1890], ['socorro', 2400], ['lonja', 3090], ['casetas', 4440], ['heladeria', 5180], ['hotel', 5640], ['chiringuito', 6180], ['terraza', 7325])
    .cosa('palmera', 260, 1480, 2350, 3640, 4930, 5560, 6640).cosa('tablas', 480, 1960, 5900).cosa('hamaca', 1330, 3250, 6060).cosa('ducha', 960, 3480, 5185),
  new Obra('feria', 'Hasta que cierren', 'DJ Batidora no deja parar a Sammy: tres días bailando. Hay que cortar la música.', 8000)
    .es({ mundo: 'feria', musica: 'arena', libera: 'sammy', fin: '¡Feria cerrada!', limpia: '¡PISTA LIBRE!', hoyo: '¡AL FOSO!' })
    .tira(['taburete', 440], ['platano', 1060], ['barril', 1300], ['botella', 1560], ['sorpresa', 2190, 226], ['barril', 2420], ['vino', 3420], ['taburete', 3700], ['jamon', 4240], ['barril', 4760], ['botella', 5700], ['barril', 6040], ['bocata', 6380], ['taburete', 6980])
    .calle([-400, 1760], [1920, 2560], [3225, 3980], [4130, 4900], [5500, 8900])
    // La entrada y la primera pista de baile
    .ch(330, 40, 4).cartel(500, 'pista').luz(580, 5).ch(600, 70, 9, 50).e('barril', 1080, 1240).e('peluche', 1120, 1260).i('burger', 1040)
    .zona(1160, 1740, [['peluche', 1], ['peluche', 0]], [['churro', 1], ['peluche', 0], ['paloma', 0.4]])
    .ch(1775, 90, 4, 34, 40).cartel(1990, 'altavoz').piso('tramp', 2010, 120, 34).piso('carpa', 2130, 380, 226).ch(2160, 262, 9).secreto('pasos', 'polonio', 2320, 226).cartel(1990 + 60, 'pasos').i('chupito', 2470, 226).e('altavoz', 2280).e('churro', 2440).punto(2510)
    // La noria
    .cartel(2530, 'noria').mueve('gondola', 2850, 120, 112, 225, 80, 540, 0).mueve('gondola', 2850, 120, 112, 225, 80, 540, 180).mueve('gondola', 2850, 120, 112, 225, 80, 540, 360).ch(2720, 150, 10, 40, 60)
    .zona(3280, 3960, [['peluche', 1], ['peluche', 0], ['churro', 1]], [['forzudo', 1], ['paloma', 0.4], ['peluche', 0]])
    .ch(3995, 90, 4, 34, 40).punto(4170).i('agua', 4190).luz(4260, 5).e('altavoz', 4560).e('bombona', 4680).e('patinete', 4820).i('cerveza', 4860).e('barril', 4720)
    // Las sillas que suben y bajan
    .mueve('gondola', 4975, 120, 84, 0, 60, 220).mueve('gondola', 5160, 120, 90, 44, 0, 260).mueve('gondola', 5350, 110, 84, 0, 60, 220, 110).ch(4990, 190, 4, 30).ch(5170, 160, 4, 30).ch(5360, 190, 4, 30).punto(5560).i('burger', 5540)
    .zona(5620, 6320, [['altavoz', 1], ['peluche', 0], ['peluche', 0.5]], [['forzudo', 0], ['churro', 1]], [['peluche', 0], ['peluche', 1], ['churro', 0.3], ['paloma', 0.7], ['altavoz', 1]]).reto('baile').cartel(5590, 'concurso')
    .luz(6440, 5).ch(6460, 70, 9, 48).e('churro', 7000).e('peluche', 6960).e('barril', 6920).ch(6880, 368, 4)
    // El escenario
    .punto(7040).i('semilla', 7090).i('burger', 7140).cartel(7060, 'batidora').jefe('batidora', 7220, 7950)
    .casa(['taquilla', 20], ['tombola', 520], ['churreria', 1090], ['tiro', 1950], ['noria', 2590], ['tombola', 3290], ['bruja', 4150], ['taquilla', 5530], ['churreria', 6000], ['tiro', 6530], ['escenario', 7585])
    .cosa('poste', 260, 1040, 1700, 1940, 3270, 3930, 4870, 5520, 6380, 7120).cosa('globos', 430, 2520, 4160, 6420).cosa('caballito', 1420, 3620, 5880).cosa('vallaf', 1500, 4700, 7030),
  new Obra('metro', 'El último metro', 'A Luis lo han pillado sin billete, y encima invitaba a chupitos. El Revisor lo tiene en cocheras.', 8130)
    .es({ mundo: 'metro', musica: 'duelo', libera: 'luis', fin: '¡Fin de trayecto!', limpia: '¡VÍA LIBRE!', hoyo: '¡A LA VÍA!' })
    .tira(['taburete', 520], ['botella', 860], ['barril', 1260], ['platano', 1560], ['vino', 2120], ['sorpresa', 2420, 206], ['barril', 3560], ['jamon', 3900], ['taburete', 4040], ['botella', 5340], ['barril', 5480], ['vino', 5900], ['bocata', 6440], ['taburete', 7120])
    .calle([-400, 1720], [1860, 4160], [5240, 8700])
    // El vestíbulo: maletas sueltas y la señora que quiere sentarse
    .ch(400, 40, 5).cartel(620, 'maleta').e('maleta', 780, 1000).e('barril', 900).i('burger', 980).e('senora', 1120)
    .zona(1180, 1700, [['maleta', 1], ['maleta', 0], ['senora', 1]], [['musico', 1], ['maleta', 0], ['maleta', 0.5]])
    // Escaleras mecánicas: por arriba hay premio
    .ch(1735, 90, 4, 32, 40).cartel(1930, 'mecanica').mecanica(2010, 14, 250, 192).piso('pasarela', 2246, 380, 206).ch(2280, 242, 9).i('chupito', 2590, 206).e('paloma', [2430, 330]).cartel(2360, 'musico').e('musico', 2520).e('maleta', 2400).e('barril', 2160, 2200).punto(2640)
    // La primera vía
    .cartel(2720, 'tren').tren(2800, 3460, { per: 520 }).ch(2830, 132, 12, 50).e('maleta', 3010, 3140).e('senora', 3260).i('agua', 3500)
    .zona(3520, 4140, [['mochila', 1], ['maleta', 0], ['maleta', 0.4]], [['musico', 1], ['senora', 0], ['patinete', 1], ['maleta', 0.6]])
    // De vagón en vagón
    .punto(4060).cartel(4080, 'vagon').vagon(4160, 5240, 3).viga([4500], [4760], [5010]).ch(4240, 40, 7, 36).ch(4560, 40, 5, 36).ch(4830, 40, 5, 36).ch(5070, 40, 4, 36).e('paloma', [4700, 330])
    .punto(5300).i('burger', 5330).i('cerveza', 5420)
    .zona(5560, 6420, [['maleta', 1], ['senora', 1], ['maleta', 0]], [['mochila', 1], ['musico', 1]], [['maleta', 1], ['maleta', 1], ['senora', 0], ['bombona', 1]]).reto('empuja', { a: 5700, b: 6200 }).cartel(5490, 'empuja')
    // La segunda vía, con gente en medio
    .cartel(6480, 'aupa').ch(6470, 368, 4).tren(6620, 7100, { per: 430, fase: 200 }).ch(6640, 132, 9, 50).e('mochila', 6820).e('maleta', 6720, 6960).e('senora', 7040).i('cerveza', 7110)
    // Cocheras
    .punto(7160).i('semilla', 7210).i('burger', 7260).cartel(7180, 'revisor').jefe('revisor', 7330, 8080).tren(7330, 8080, { per: 900, fase: 500, dir: -1 })
    .casa(['boca', 20], ['tornos', 560], ['maquinas', 1080], ['quiosco', 1560], ['plano', 2060], ['anden', 2640], ['parado', 3140], ['quiosco', 3780], ['tunel', 4180], ['tunel', 4700], ['maquinas', 5300], ['anden', 5760], ['tornos', 6260], ['parado', 6720], ['cocheras', 7700])
    .cosa('relojp', 300, 1500, 2680, 4020, 5500, 7150).cosa('banco', 460, 1330, 3540, 5380, 6060).cosa('vending', 700, 2060, 3940, 6500).cosa('conos', 1640, 4060, 6560),
  new Obra('torre', 'La cuenta, por favor', 'Isa se quedó a pagar la ronda de todos. Está en la última planta del banco, y La Dolorosa no perdona ni el pan.', 8130)
    .es({ mundo: 'torre', musica: 'select', libera: 'isa', fin: '¡Cuenta saldada!', limpia: '¡PLANTA LIBRE!', hoyo: '¡AL PATIO!' })
    .tira(['botella', 480], ['taburete', 840], ['barril', 1240], ['vino', 1520], ['sorpresa', 2330, 150], ['barril', 2900], ['jamon', 3180], ['taburete', 4380], ['barril', 5330], ['botella', 5760], ['platano', 6160], ['barril', 6460], ['bocata', 6900], ['taburete', 7130])
    .calle([-400, 1700], [1850, 3350], [4270, 8700])
    // El vestíbulo: calderilla y el primer recibo
    .ch(400, 40, 5).cartel(560, 'moneda').e('moneda', 760, 980).e('barril', 880).i('burger', 1010).cartel(1000, 'datafono').e('datafono', 1130)
    .zona(1180, 1680, [['moneda', 1], ['moneda', 0], ['datafono', 1]], [['dron', 0.5], ['moneda', 0], ['datafono', 1]])
    // La cámara acorazada: láseres y la primera hucha
    .ch(1715, 90, 4, 32, 40).cartel(1900, 'laser').laser([2060, 0]).ch(2080, 40, 4).laser([2250, 80], [2440, 160]).piso('lingotes', 2280, 150, 150).ch(2295, 190, 4, 38).cartel(2380, 'hucha').e('hucha', 2590).e('barril', 2160, 2700).i('chupito', 2360, 150).punto(2690)
    .zona(2760, 3330, [['corbata', 1], ['moneda', 0], ['moneda', 0.4]], [['datafono', 1], ['dron', 0.4], ['moneda', 0], ['datafono', 0]]).cartel(2730, 'corbata')
    // El hueco de los ascensores
    .cartel(3300, 'ascensor').mueve('ascensor', 3400, 120, 70, 0, 56, 260).mueve('ascensor', 3590, 120, 110, 0, 86, 300, 150).mueve('ascensor', 3780, 120, 120, 0, 96, 280, 40).mueve('ascensor', 3970, 120, 90, 0, 66, 240, 120).mueve('ascensor', 4140, 110, 50, 0, 44, 220, 60).ch(3420, 200, 3, 36).ch(3610, 250, 3, 36).ch(3800, 270, 3, 36).ch(3990, 220, 3, 36).e('dron', [3860, 330])
    .punto(4300).i('burger', 4330).i('cerveza', 4460)
    // El montacargas
    .cartel(4400, 'peso').zona(4500, 5200, [['moneda', 0.3], ['datafono', 0.7], ['moneda', 0.5]], [['hucha', 0.6], ['moneda', 0.35], ['corbata', 0.5]], [['datafono', 0.3], ['dron', 0.6], ['moneda', 0.7]]).reto('peso')
    // Las oficinas: mesas altas, láseres y asesores
    .ch(5250, 40, 5).piso('altillo', 5420, 380, 150).ch(5450, 190, 9).i('semilla', 5760, 150).e('dron', [5600, 330]).e('datafono', 5500).e('corbata', 5700).laser([5880, 0], [6040, 120]).e('moneda', 5960, 6000).i('agua', 6070).punto(6100)
    .zona(6160, 6880, [['hucha', 1], ['moneda', 0], ['moneda', 1]], [['corbata', 0], ['dron', 0.3], ['dron', 0.7], ['moneda', 1]], [['datafono', 1], ['datafono', 0], ['moneda', 0.5], ['corbata', 1]]).laser([6520, 40])
    .cartel(6930, 'aupa').ch(6910, 368, 4).e('barril', 7060)
    // El ático
    .punto(7160).i('semilla', 7210).i('burger', 7260).cartel(7180, 'dolorosa').jefe('dolorosa', 7330, 8080)
    .casa(['banco', 20], ['hall', 560], ['cajeros', 1080], ['boveda', 1590], ['boveda', 2010], ['cajeros', 2440], ['hall', 2920], ['hueco', 3360], ['hueco', 3840], ['montacargas', 4470], ['oficina', 5250], ['reunion', 5790], ['cafe', 6250], ['oficina', 6760], ['atico', 7700])
    .cosa('ficus', 300, 1100, 1640, 2700, 5230, 6120, 7130).cosa('catenaria', 460, 1360, 3060, 6700).cosa('fotocopia', 5380, 6340).cosa('fuente', 2820, 5860, 6980),
];
// Etapas de calle ancha, aparte de las seis del mapa mientras se prueban. de: a qué etapa sustituyen
export const ANCHAS = [
  new Obra('calle', 'La penúltima, a lo ancho', 'Todo el barrio contra vosotros. Don Promesas tiene a Toño.', 6560).ancha()
    .calle([-1600, 8400])
    .tira(['taburete', 560, 96], ['barril', 1500, 20], ['botella', 1780, 70], ['platano', 2230, 100], ['vino', 2480, 40], ['taburete', 3000, 24], ['jamon', 3520, 60], ['barril', 3900, 110], ['botella', 4180, 30], ['sorpresa', 4340, 80], ['vino', 4900, 20], ['taburete', 5480, 100], ['bocata', 5400, 50])
    // La calle de los bares: subir, bajar y pegar en la misma línea
    .cartel(300, 'ancha').ch(420, 30, 4).ch(560, 104, 4).e('borracho', [760, 66]).e('barril', [900, 10], [930, 16]).i('burger', 960, 14).cartel(820, 'linea').cartel(1830, 'doradas')
    .zona(1040, 1780, [['borracho', 1], ['barra', 0]], [['barra', 1], ['barra', 0], ['borracho', 0.55]])
    // Los balcones y el primer ladrón
    .abuelo('agua', 2597, 300, 40).ch(1960, 60, 8, 40).cartel(2340, 'balcon').abuelo('agua', 2871, 420, 190).cartel(1960, 'aupa2').e('ladron', [2180, 90]).i('cerveza', 2300, 110).punto(2540).e('barril', [2620, 8], [2660, 12])
    .zona(2760, 3500, [['ladron', 1], ['petardos', 0], ['barra', 1]], [['rico', 1], ['borracho', 0], ['cogotero', 0.5]]).reto('megas', { xs: [[2890, 2000], [3130, 11200], [3380, 5200]] }).abuelo('lejia', 3158, 420, 100).cartel(2800, 'megas').tapas(['aire', 2130, 60, 190], ['barril', 4300, 10], ['reto', 3130, 66])
    // La avenida: coches, bombo y más balcones
    .cartel(3580, 'coches').e('rico', [3960, 40]).ch(3640, 100, 6).ch(3900, 24, 6).abuelo('agua', 3432, 320, 0).e('barra', [3880, 90], [3980, 110]).i('chupito', 4060, 16).abuelo('lejia', 4758, 380, 210).cartel(4080, 'ladron').cartel(4230, 'duo').e('borracho', [4260, 70]).e('barril', [4300, 10]).punto(4420).i('burger', 4460, 60)
    .zona(4560, 5320, [['maton', 1], ['barra', 0], ['barra', 0.3]], [['bombo', 1], ['cadena', 0], ['ladron', 0.6]], [['rico', 0], ['guardaespaldas', 1], ['petardos', 0], ['heredero', 1]]).abuelo('agua', 5032, 400, 60)
    .punto(5500).i('semilla', 5560, 40).i('burger', 5600, 90).cartel(5500, 'super').jefe('promesas', 5700, 6440)
    .casa(['portal', 40], ['bar', 520], ['azul', 1000], ['carnes', 1470], ['portal', 2010], ['kebab', 2480], ['azul', 3090], ['carnes', 3560], ['bar', 4110], ['portal', 4590], ['azul', 4900], ['kebab', 5370], ['plaza', 6090], ['bar', 6900])
    .es({ mundo: 'ancha', de: 'barrio', musica: 'w0', libera: 'tono', fin: '¡Barrio recuperado!', limpia: '¡CALLE LIMPIA!', hoyo: '¡A LA ZANJA!' })
    .cosa('farola', 250, 880, 1420, 2440, 3290, 3540, 4540, 5340, 5700).cosa('contenedor', 700, 2560, 5420).cosa('cartelon', 5540),
  // El polígono: carretillas sueltas entre las naves
  new Obra('poligono2', 'El polígono, a lo ancho', 'Turno de noche y carretillas sin conductor. Frigotrón tiene a El Carreño en la cámara.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['barril', 540, 100], ['taburete', 1000, 20], ['botella', 1560, 80], ['barril', 2150, 30], ['vino', 2620, 110], ['sorpresa', 3260, 70], ['barril', 3700, 20], ['taburete', 4080, 100], ['botella', 4700, 40], ['jamon', 4980, 90], ['barril', 5520, 24], ['vino', 5600, 104])
    .ch(400, 30, 5).ch(560, 100, 4).e('rata', [780, 40], [860, 96]).e('barril', [940, 12]).i('burger', 960, 70).cartel(620, 'toro').cartel(1080, 'doradas').cruza('toro', 900, 420, 300)
    .zona(1080, 1820, [['rata', 1], ['rata', 0], ['barra', 1]], [['bombona', 1], ['bombona', 0], ['rata', 1]])
    .cartel(1880, 'bombona').ch(1960, 60, 8, 40).e('bombona', [2180, 80]).e('barra', [2260, 30], [2320, 100]).cruza('toro', 2240, 360, 60).i('cerveza', 2380, 110).punto(2480).e('barril', [2540, 10], [2580, 14])
    .zona(2660, 3420, [['portero', 1], ['rata', 0]], [['cadena', 1], ['maton', 0], ['bombona', 1]], [['portero', 0], ['ladron', 1], ['rata', 1]]).reto('carga', { x: 3060 }).cartel(2700, 'carga').cartel(4420, 'portero').tapas(['aire', 4140, 60, 190], ['barril', 940, 12], ['reto', 3060, 80])
    .ch(3500, 24, 6).ch(3520, 108, 6).e('ladron', [3760, 70]).e('patinete', [3900, 30]).cruza('toro', 3800, 300, 0).e('rata', [4060, 100], [4120, 20]).i('chupito', 4000, 16).e('barril', [4260, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['patinete', 1], ['patinete', 0], ['rata', 1]], [['portero', 1], ['bombona', 0], ['bombona', 1]], [['jefa', 1], ['cogotero', 0], ['portero', 1], ['rata', 0], ['bombona', 1]]).cruza('toro', 4870, 520, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).cartel(5420, 'frigotron2').jefe('frigotron', 5700, 6440)
    .casa(['nave', 30], ['after', 560], ['contenedores', 1060], ['taller', 1720], ['nave', 2300], ['desguace', 2880], ['fabrica', 3560], ['after', 4170], ['muelle', 4700], ['taller', 5310], ['camara', 6090], ['nave', 6900])
    .es({ mundo: 'poligono2', de: 'poligono', musica: 'w2', libera: 'carreno', fin: '¡Polígono despejado!', limpia: '¡NAVE LIMPIA!', hoyo: '¡A LA ZANJA!' })
    .cosa('foco', 260, 1000, 1660, 2260, 2840, 3500, 4640, 5250).cosa('bidones', 540, 3460, 4120).cosa('pale', 1300, 3140, 5000),
  // El paseo marítimo: medio en la acera, medio en la orilla, y las olas barren la parte de abajo
  new Obra('paseo2', 'El paseo, a lo ancho', 'Sube la marea y bajan los guiris. Gordzilla se ha comido la carta y tiene a Jano.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['taburete', 520, 90], ['botella', 940, 20], ['platano', 1500, 70], ['barril', 2040, 100], ['vino', 2560, 30], ['sorpresa', 3180, 60], ['taburete', 3660, 104], ['barril', 4120, 20], ['botella', 4640, 80], ['jamon', 5040, 40], ['barril', 5500, 20], ['botella', 5560, 60], ['taburete', 5620, 100])
    .ch(420, 40, 5).ch(560, 112, 5).e('gamba', [760, 60], [840, 100]).e('barril', [920, 12]).i('burger', 980, 20).cartel(560, 'ola').cartel(1080, 'doradas').cruza('ola', 860, 380, 200)
    .zona(1080, 1820, [['gamba', 1], ['gamba', 0], ['borracho', 1]], [['cangrejo', 1], ['gamba', 0], ['gamba', 1]]).cruza('ola', 1450, 460, 100)
    .cartel(1880, 'cangrejo').ch(1960, 60, 8, 40).e('cangrejo', [2160, 60]).e('medusa', [2300, 90]).abuelo('agua', 2323, 320, 40).i('cerveza', 2380, 20).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['pulpo', 1], ['cangrejo', 0], ['gamba', 1]], [['medusa', 1], ['medusa', 0], ['capitan', 1]], [['sandia', 1], ['gamba', 0], ['gamba', 1]]).reto('orilla').cartel(2700, 'orilla').cartel(2280, 'medusa').tapas(['aire', 3700, 40, 190], ['barril', 2590, 14], ['reto', 3040, 30])
    .ch(3500, 24, 6).ch(3520, 112, 6).e('ladron', [3780, 40]).cruza('ola', 3840, 330, 0).e('pulpo', [4000, 30]).e('gamba', [3900, 96], [3980, 110]).i('chupito', 4060, 110).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 50)
    .zona(4480, 5260, [['cangrejo', 1], ['cangrejo', 0], ['pulpo', 1]], [['sandia', 0], ['pituca', 1], ['gamba', 1]], [['pulpo', 1], ['pulpo', 0], ['medusa', 1], ['gamba', 0], ['cangrejo', 1]]).cruza('ola', 4870, 420, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 20).cartel(5420, 'gordzilla').jefe('gordzilla', 5700, 6440)
    .casa(['hotel', 20], ['heladeria', 540], ['casetas', 1000], ['chiringuito', 1890], ['socorro', 2400], ['lonja', 3090], ['casetas', 3680], ['chiringuito', 4570], ['heladeria', 5080], ['terraza', 6060], ['hotel', 6900])
    .es({ mundo: 'paseo2', de: 'paseo', musica: 'w1', libera: 'jano', fin: '¡Paseo despejado!', limpia: '¡PLAYA LIMPIA!', hoyo: '¡AL AGUA!' })
    .cosa('palmera', 267, 1325, 2427, 3485, 4587, 5645).cosa('tablas', 802, 1882).cosa('hamaca', 1600, 3760).cosa('ducha', 2982, 5142),
  // La feria: coches de choque que se han salido de la pista
  new Obra('feria2', 'La feria, a lo ancho', 'Los coches de choque andan sueltos. DJ Batidora tiene a Sammy en el escenario.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['taburete', 520, 30], ['botella', 960, 100], ['barril', 1540, 20], ['platano', 2080, 60], ['vino', 2600, 104], ['sorpresa', 3200, 40], ['barril', 3680, 90], ['bocata', 4140, 20], ['taburete', 4700, 100], ['botella', 5020, 40], ['barril', 5520, 20], ['vino', 5600, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('peluche', [780, 50], [860, 100]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'auto').cartel(1080, 'doradas').cruza('auto', 880, 340, 200)
    .zona(1080, 1820, [['peluche', 1], ['peluche', 0], ['churro', 1]], [['petardos', 1], ['peluche', 0], ['churro', 0], ['peluche', 1]])
    .cartel(1880, 'altavoz').ch(1960, 60, 8, 40).e('altavoz', [2200, 66]).cruza('auto', 2260, 260, 60).e('churro', [2380, 30]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['altavoz', 1], ['peluche', 0], ['peluche', 1]], [['forzudo', 1], ['churro', 0]], [['forzudo', 0], ['barra', 0], ['bombo', 1]]).reto('tablero').cartel(2700, 'tablero').tapas(['aire', 1950, 60, 190], ['barril', 4240, 10], ['reto', 3040, 66])
    .ch(3500, 24, 6).ch(3520, 108, 6).e('ladron', [3760, 70]).cruza('auto', 3820, 230, 0).e('peluche', [3940, 24], [4020, 104]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['churro', 1], ['churro', 0], ['altavoz', 1]], [['jefa', 1], ['peluche', 0], ['peluche', 1]], [['bombo', 1], ['altavoz', 0], ['ladron', 1], ['peluche', 0], ['churro', 1]]).cruza('auto', 4870, 380, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).cartel(5420, 'batidora2').jefe('batidora', 5700, 6440)
    .casa(['taquilla', 20], ['tombola', 520], ['churreria', 1090], ['tiro', 1650], ['noria', 2250], ['tombola', 2950], ['bruja', 3560], ['churreria', 4420], ['tiro', 4980], ['escenario', 6020], ['taquilla', 6900])
    .es({ mundo: 'feria2', de: 'feria', musica: 'arena', libera: 'sammy', fin: '¡Se acabó la fiesta!', limpia: '¡FERIA LIMPIA!', hoyo: '¡AL FOSO!' })
    .cosa('poste', 265, 1345, 2425, 3505, 4585, 5665).cosa('globos', 1885, 4045).cosa('caballito', 2945),
  // El metro: el andén arriba y la vía abajo, con el tren pasando por en medio de la pelea
  new Obra('metro2', 'El metro, a lo ancho', 'Andén arriba y vía abajo. El Revisor le ha puesto a Luis una multa que no se acaba.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['botella', 540, 30], ['barril', 980, 20], ['taburete', 1540, 60], ['vino', 2060, 30], ['platano', 2620, 60], ['sorpresa', 3240, 20], ['barril', 3640, 60], ['botella', 4140, 20], ['taburete', 4660, 60], ['jamon', 5020, 30], ['barril', 5520, 20], ['botella', 5600, 66])
    .ch(420, 40, 5).ch(560, 110, 6).e('maleta', [800, 40], [880, 70]).e('barril', [940, 12]).i('burger', 980, 20).cartel(560, 'convoy').cartel(1080, 'doradas').cruza('expreso', 900, 420, 260)
    .zona(1080, 1820, [['maleta', 1], ['maleta', 0], ['cogotero', 1]], [['senora', 1], ['maleta', 0], ['maleta', 1]]).cruza('expreso', 1450, 540, 100)
    .cartel(1880, 'musico').ch(1960, 60, 8, 40).e('musico', [2320, 40]).e('senora', [2200, 70]).e('barra', [2240, 24]).cruza('expreso', 2240, 400, 60).i('cerveza', 2400, 16).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['senora', 1], ['senora', 0], ['musico', 1]], [['mochila', 1], ['maleta', 0], ['ladron', 1]], [['cadena', 1], ['maton', 0], ['petardos', 1]]).reto('remolca', { a: 2720, b: 3190 }).cartel(2700, 'remolca').tapas(['aire', 3700, 40, 190], ['barril', 940, 12], ['reto', 3040, 40])
    .ch(3500, 24, 6).ch(3520, 112, 8).e('ladron', [3780, 40]).cruza('expreso', 3820, 300, 0).e('maleta', [3920, 30], [4000, 60]).i('chupito', 4060, 112).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 40)
    .zona(4480, 5260, [['mochila', 1], ['maleta', 0], ['maleta', 1]], [['musico', 1], ['senora', 0], ['pituca', 1], ['ladron', 0]], [['mochila', 0], ['mochila', 1], ['musico', 1], ['maleta', 0]]).cruza('expreso', 4870, 480, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 60).cartel(5420, 'revisor2').jefe('revisor', 5700, 6440).cruza('expreso', 6070, 620, 100, 500)
    .casa(['boca', 20], ['tornos', 560], ['maquinas', 1080], ['quiosco', 1560], ['plano', 2060], ['anden', 2640], ['parado', 3140], ['quiosco', 3780], ['tunel', 4180], ['maquinas', 4700], ['anden', 5160], ['cocheras', 6060], ['tornos', 6900])
    .es({ mundo: 'metro2', de: 'metro', musica: 'duelo', libera: 'luis', fin: '¡Línea recuperada!', limpia: '¡ANDÉN LIBRE!', hoyo: '¡A LA VÍA!' })
    .cosa('relojp', 812, 2972, 5132).cosa('conos', 277, 1875, 4035),
  // La torre: mármol, moqueta y monedas de dos metros rodando por el pasillo
  new Obra('torre2', 'La torre, a lo ancho', 'Toda la planta noble para vosotros. La Dolorosa le está cobrando a Isa hasta el aire.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['taburete', 520, 90], ['botella', 960, 20], ['vino', 1540, 70], ['barril', 2060, 100], ['taburete', 2600, 30], ['sorpresa', 3200, 60], ['jamon', 3680, 100], ['botella', 4120, 20], ['barril', 4680, 80], ['vino', 5040, 40], ['barril', 5500, 20], ['taburete', 5560, 60], ['botella', 5620, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('moneda', [780, 50], [860, 100]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'monedaza').cartel(1080, 'doradas').cruza('monedaza', 880, 380, 200)
    .zona(1080, 1820, [['moneda', 1], ['moneda', 0], ['datafono', 1]], [['heredero', 1], ['moneda', 0], ['moneda', 1]])
    .cartel(1880, 'corbata').ch(1960, 60, 8, 40).e('datafono', [2240, 60]).cruza('monedaza', 2260, 320, 60).e('dron', [2360, 40]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['corbata', 1], ['datafono', 0]], [['pituca', 1], ['guardaespaldas', 1], ['dron', 0]], [['hucha', 1], ['moneda', 0], ['moneda', 1]]).reto('placas').cartel(2700, 'placas').cartel(4420, 'hucha').tapas(['aire', 4180, 60, 190], ['barril', 2590, 14], ['reto', 3040, 66])
    .ch(3500, 24, 6).ch(3520, 108, 6).e('ladron', [3780, 70]).cruza('monedaza', 3820, 280, 0).e('moneda', [3940, 24], [4020, 104]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['datafono', 1], ['datafono', 0], ['esquiador', 1]], [['hucha', 0], ['corbata', 1], ['moneda', 1]], [['corbata', 1], ['guardaespaldas', 0], ['rico', 1], ['dron', 0], ['capitan', 1]]).cruza('monedaza', 4870, 460, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).cartel(5420, 'dolorosa2').jefe('dolorosa', 5700, 6440)
    .casa(['banco', 20], ['hall', 560], ['cajeros', 1080], ['boveda', 1590], ['cajeros', 2010], ['hall', 2490], ['oficina', 2960], ['reunion', 3500], ['cafe', 3960], ['oficina', 4470], ['boveda', 5010], ['atico', 6060], ['hall', 6900])
    .es({ mundo: 'torre2', de: 'torre', musica: 'select', libera: 'isa', fin: '¡Cuenta saldada!', limpia: '¡PLANTA LIMPIA!', hoyo: '¡AL HUECO!' })
    .cosa('ficus', 271, 1869, 2949, 4029, 5649).cosa('catenaria', 1070, 3230, 5390).cosa('fuente', 1358, 3518),
];
// Lugares nuevos, sin jefe ni preso: se acaban con una pelea grande. tras: detrás de qué calle van
const LUGARES = [
  // El mercado: puestos de fruta, carros cuesta abajo y un puesto que defender
  new Obra('mercado2', 'El mercado, a lo ancho', 'Han venido a llevarse la caja y la fruta. De aquí no sale ni un tomate.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['platano', 520, 90], ['botella', 940, 20], ['platano', 1540, 60], ['barril', 2080, 100], ['jamon', 2580, 30], ['sorpresa', 3180, 60], ['platano', 3660, 104], ['vino', 4120, 20], ['jamon', 4680, 80], ['barril', 5040, 30], ['platano', 5480, 100], ['botella', 5620, 40])
    .ch(420, 40, 5).ch(560, 104, 4).e('ladron', [780, 60]).e('borracho', [880, 96]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'carro').cartel(1080, 'doradas').cruza('carro', 880, 400, 200)
    .zona(1080, 1820, [['ladron', 1], ['barra', 0], ['cogotero', 1]], [['maton', 1], ['senora', 0], ['ladron', 1]])
    .ch(1960, 60, 8, 40).cruza('carro', 2260, 320, 60).e('senora', [2240, 60]).e('petardos', [2380, 30]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['ladron', 1], ['ladron', 0]], [['cogotero', 1], ['barra', 0]], [['cadena', 1], ['ladron', 0]]).reto('puesto', { x: 3195 }).cartel(2700, 'puesto').tapas(['aire', 1950, 60, 190], ['barril', 4240, 10], ['reto', 3040, 80])
    .ch(3500, 24, 6).ch(3520, 108, 6).cruza('carro', 3820, 280, 0).e('barra', [3780, 70]).e('petardos', [3960, 24]).e('rico', [4060, 90]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['cogotero', 1], ['petardos', 0], ['ladron', 1]], [['jefa', 1], ['barra', 0], ['maton', 1]]).cruza('carro', 4870, 440, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).final(5700, 6440, [['maton', 1], ['cadena', 0], ['ladron', 1]], [['cadena', 1], ['maton', 0], ['petardos', 1], ['cogotero', 0]], [['maton', 1], ['cadena', 0], ['maton', 0], ['cadena', 1]])
    .es({ mundo: 'mercado2', tras: 'calle', musica: 'w0', fin: '¡Mercado a salvo!', limpia: '¡PASILLO LIMPIO!', hoyo: '¡A LA ZANJA!' })
    .cosa('m_cajas', 260, 1000, 1890, 2560, 3560, 4420, 5300, 5660).cosa('m_hielo', 700, 2300, 4000, 5420),
  // La discoteca: torres de sonido sobre ruedas y altavoces que desenchufar
  new Obra('disco2', 'La discoteca, a lo ancho', 'Lista cerrada, copas a veinte y los pijos en el reservado. Hoy se apaga la música.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['botella', 520, 90], ['taburete', 960, 20], ['botella', 1540, 70], ['vino', 2060, 100], ['taburete', 2600, 30], ['sorpresa', 3200, 60], ['botella', 3680, 100], ['barril', 4120, 20], ['taburete', 4680, 80], ['botella', 5040, 40], ['barril', 5500, 20], ['botella', 5620, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('borracho', [780, 50], [880, 100]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'bafle').cartel(1080, 'doradas').cruza('bafle', 880, 360, 200)
    .zona(1080, 1820, [['portero', 1], ['borracho', 0], ['pituca', 1]], [['heredero', 1], ['borracho', 0], ['portero', 1]])
    .ch(1960, 60, 8, 40).cruza('bafle', 2260, 300, 60).e('altavoz', [2240, 60]).e('borracho', [2380, 30]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['portero', 1], ['borracho', 0]], [['pituca', 1], ['guardaespaldas', 0]], [['heredero', 1], ['borracho', 0]]).reto('altavoces').cartel(2700, 'altavoces').tapas(['aire', 4180, 60, 190], ['barril', 2590, 14], ['reto', 3040, 66])
    .ch(3500, 24, 6).ch(3520, 108, 6).cruza('bafle', 3820, 260, 0).e('ladron', [3780, 70]).e('pituca', [3960, 40]).e('altavoz', [4060, 100]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['guardaespaldas', 1], ['borracho', 0], ['pituca', 1]], [['portero', 1], ['rico', 0], ['heredero', 1]]).cruza('bafle', 4870, 420, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).final(5700, 6440, [['pituca', 1], ['portero', 0], ['borracho', 1]], [['heredero', 1], ['guardaespaldas', 0], ['borracho', 1]], [['pituca', 1], ['heredero', 0], ['guardaespaldas', 1], ['portero', 0]])
    .es({ mundo: 'disco2', tras: 'feria2', musica: 'arena', fin: '¡Se acabó la noche!', limpia: '¡PISTA LIBRE!', hoyo: '¡AL FOSO!' })
    .cosa('m_cordon', 300, 1960, 3520, 5380).cosa('m_mesa', 720, 1000, 2440, 4180, 5600),
  // La nieve: el suelo resbala y bajan bolas por la pista. hielo: al andar cuesta arrancar y pararse
  new Obra('nieve2', 'La nieve, a lo ancho', 'Pista negra, suelo helado y gente que no paga el forfait. Agarraos.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['taburete', 520, 90], ['barril', 960, 20], ['botella', 1540, 70], ['barril', 2060, 100], ['vino', 2600, 30], ['sorpresa', 3200, 60], ['barril', 3680, 100], ['jamon', 4120, 20], ['taburete', 4680, 80], ['vino', 5040, 40], ['barril', 5500, 20], ['taburete', 5620, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('esquiador', [820, 60]).e('borracho', [900, 100]).e('barril', [940, 12]).i('burger', 980, 100).cartel(300, 'hielo').cartel(620, 'bolanieve').cartel(1080, 'doradas').cruza('bolanieve', 880, 400, 200)
    .zona(1080, 1820, [['esquiador', 1], ['borracho', 0]], [['heredero', 1], ['esquiador', 0], ['borracho', 1]])
    .ch(1960, 60, 8, 40).cruza('bolanieve', 2260, 320, 60).e('rico', [2360, 40]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['borracho', 1], ['esquiador', 0]], [['guardaespaldas', 1], ['borracho', 0]]).reto('avalancha').cartel(2700, 'avalancha').tapas(['aire', 1950, 60, 190], ['barril', 4240, 10], ['reto', 3040, 66])
    .ch(3500, 24, 6).ch(3520, 108, 6).cruza('bolanieve', 3820, 280, 0).e('ladron', [3780, 70]).e('esquiador', [4000, 40]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['pituca', 1], ['esquiador', 0], ['borracho', 1]], [['guardaespaldas', 1], ['esquiador', 0], ['heredero', 1]]).cruza('bolanieve', 4870, 440, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).final(5700, 6440, [['esquiador', 1], ['borracho', 0], ['esquiador', 0]], [['guardaespaldas', 1], ['esquiador', 0], ['pituca', 1]], [['esquiador', 1], ['esquiador', 0], ['heredero', 1], ['guardaespaldas', 0]])
    .es({ mundo: 'nieve2', tras: 'metro2', musica: 'w1', hielo: 1, fin: '¡Pista cerrada!', limpia: '¡PISTA LIMPIA!', hoyo: '¡A LA GRIETA!' })
    .cosa('m_valla', 260, 1920, 3500, 5340).cosa('m_troncos', 720, 2500, 4400).cosa('m_trineo', 1020, 3640, 5560),
  // El estadio: un balón gigante suelto y cinco goles que meter entre la barra brava
  new Obra('estadio2', 'El estadio, a lo ancho', 'La barra ha saltado al campo. Aquí se gana a goles y a golpes.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['botella', 520, 90], ['taburete', 960, 20], ['barril', 1540, 70], ['botella', 2060, 100], ['platano', 2600, 30], ['sorpresa', 3640, 60], ['barril', 4120, 20], ['botella', 4680, 80], ['taburete', 5040, 40], ['bocata', 5500, 20], ['barril', 5620, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('barra', [800, 60], [880, 100]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'balonazo').cartel(1080, 'doradas').cruza('balonazo', 880, 380, 200)
    .zona(1080, 1820, [['barra', 1], ['barra', 0], ['petardos', 1]], [['bombo', 1], ['barra', 0]])
    .ch(1960, 60, 8, 40).cruza('balonazo', 2260, 290, 60).e('barra', [2240, 60]).e('ladron', [2380, 30]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['barra', 1], ['barra', 0]], [['maton', 1], ['barra', 0]]).reto('gol', { x: 3040 }).cartel(2700, 'gol').tapas(['aire', 1950, 60, 190], ['barril', 4240, 10], ['reto', 3040, 80])
    .ch(3500, 24, 6).ch(3520, 108, 6).cruza('balonazo', 3820, 260, 0).e('petardos', [3780, 70]).e('barra', [3960, 30], [4060, 96]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['bombo', 1], ['barra', 0], ['barra', 1]], [['jefa', 1], ['petardos', 0], ['barra', 1]]).cruza('balonazo', 4870, 420, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).final(5700, 6440, [['barra', 1], ['barra', 0], ['petardos', 1]], [['jefa', 1], ['maton', 0], ['barra', 1]], [['bombo', 1], ['bombo', 0], ['barra', 1], ['petardos', 0]])
    .es({ mundo: 'estadio2', tras: 'mercado2', musica: 'arena', fin: '¡Pitido final!', limpia: '¡CAMPO LIMPIO!', hoyo: '¡AL FOSO!' })
    .cosa('m_conos', 260, 1960, 3560, 5360).cosa('m_banquillo', 700, 2340, 4060, 5600),
  // El puerto: contenedores colgados de la grúa y cajas con mecha que hay que tirar al agua
  new Obra('puerto2', 'El puerto, a lo ancho', 'Contrabando de petardos en el muelle. El Capitán vigila desde el yate.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['barril', 520, 90], ['botella', 960, 20], ['vino', 1540, 70], ['barril', 2060, 100], ['vino', 2600, 30], ['sorpresa', 3640, 60], ['jamon', 4120, 20], ['barril', 4680, 80], ['vino', 5040, 40], ['botella', 5500, 20], ['barril', 5620, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('ladron', [800, 60]).e('maton', [900, 96]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'contenedor').cartel(1080, 'doradas').cruza('contenedor', 880, 420, 200)
    .zona(1080, 1820, [['cadena', 1], ['ladron', 0], ['borracho', 1]], [['guardaespaldas', 1], ['ladron', 0], ['cadena', 1]])
    .ch(1960, 60, 8, 40).cruza('contenedor', 2260, 330, 60).e('petardos', [2240, 60]).e('borracho', [2380, 30]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['ladron', 1], ['borracho', 0]], [['cadena', 1], ['ladron', 0]]).reto('agua').cartel(2700, 'agua').tapas(['aire', 4180, 60, 190], ['barril', 2590, 14], ['reto', 3040, 80])
    .ch(3500, 24, 6).ch(3520, 108, 6).cruza('contenedor', 3820, 300, 0).e('heredero', [3780, 70]).e('ladron', [3960, 30]).e('borracho', [4060, 96]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['guardaespaldas', 1], ['petardos', 0], ['maton', 1]], [['capitan', 1], ['cadena', 0], ['ladron', 1]]).cruza('contenedor', 4870, 460, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).final(5700, 6440, [['maton', 1], ['cadena', 0], ['petardos', 1]], [['guardaespaldas', 1], ['guardaespaldas', 0], ['ladron', 1]], [['capitan', 1], ['maton', 0], ['cadena', 1], ['guardaespaldas', 0]])
    .es({ mundo: 'puerto2', tras: 'poligono2', musica: 'w2', fin: '¡Muelle despejado!', limpia: '¡MUELLE LIMPIO!', hoyo: '¡AL AGUA!' })
    .cosa('m_bidones', 260, 1020, 1960, 3560, 4420, 5360).cosa('m_cuerda', 640, 2300, 4040, 5620),
  // El cerro: el funicular baja sin freno por la calle y otro que hay que subir a golpe de manivela
  new Obra('cerro2', 'El cerro, a lo ancho', 'Casas de colores, cuestas y vecinos que riegan las macetas por la ventana, con maceta.', 6640).ancha()
    .calle([-1600, 8400])
    .tira(['platano', 520, 90], ['vino', 960, 20], ['taburete', 1540, 70], ['botella', 2060, 100], ['barril', 2600, 30], ['sorpresa', 3640, 60], ['vino', 4120, 20], ['platano', 4680, 80], ['jamon', 5040, 40], ['taburete', 5500, 20], ['botella', 5620, 100])
    .ch(420, 40, 5).ch(560, 104, 4).e('cogotero', [800, 60]).e('senora', [900, 96]).e('barril', [940, 12]).i('burger', 980, 100).cartel(600, 'cabina').cartel(1080, 'doradas').cruza('cabina', 880, 400, 200)
    .zona(1080, 1820, [['cogotero', 1], ['senora', 0], ['ladron', 1]], [['cadena', 1], ['cogotero', 0], ['senora', 1]])
    .ch(1960, 60, 8, 40).cruza('cabina', 2260, 310, 60).e('ladron', [2240, 60]).e('cogotero', [2380, 30]).i('cerveza', 2400, 110).punto(2480).e('barril', [2540, 10], [2590, 14])
    .zona(2660, 3420, [['cogotero', 1], ['ladron', 0]], [['senora', 1], ['cogotero', 0]], [['cadena', 1], ['ladron', 0]]).reto('manivela', { x: 3040 }).cartel(2700, 'manivela').tapas(['aire', 1950, 60, 190], ['barril', 4240, 10], ['reto', 3040, 80])
    .ch(3500, 24, 6).ch(3520, 108, 6).cruza('cabina', 3820, 280, 0).e('senora', [3780, 70]).e('petardos', [3960, 30]).e('cogotero', [4060, 96]).i('chupito', 4060, 16).e('barril', [4240, 10]).punto(4360).i('burger', 4400, 60)
    .zona(4480, 5260, [['cogotero', 1], ['cadena', 0], ['ladron', 1]], [['maton', 1], ['senora', 0], ['cogotero', 1]]).cruza('cabina', 4870, 440, 200)
    .punto(5420).i('semilla', 5480, 40).i('burger', 5540, 90).final(5700, 6440, [['cogotero', 1], ['cogotero', 0], ['ladron', 1]], [['cadena', 1], ['maton', 0], ['petardos', 1]], [['maton', 1], ['cogotero', 0], ['cadena', 0], ['cogotero', 1]])
    .es({ mundo: 'cerro2', tras: 'paseo2', musica: 'w1', fin: '¡Cerro conquistado!', limpia: '¡CUESTA LIMPIA!', hoyo: '¡CUESTA ABAJO!' })
    .cosa('m_macetas', 260, 1000, 1960, 3560, 4420, 5360).cosa('m_banco', 640, 2300, 4040).cosa('m_catalejo', 780, 2480, 4200, 5600),
];
for (const E of LUGARES) ANCHAS.splice(ANCHAS.findIndex(q => q.id === E.tras) + 1, 0, E);
export const etapa = id => ETAPAS.find(e => e.id === id) || ANCHAS.find(e => e.id === id);

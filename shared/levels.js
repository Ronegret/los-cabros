import { T } from './config.js';

// Constructor de niveles. Todas las coordenadas van en casillas de 48 px; el suelo normal está en la fila 14.
// Regla de diseño: el camino principal se supera con salto simple (escalones <= 2 casillas, fosos <= 3),
// porque el doble salto cuesta Ki y nadie debe quedarse atascado por no tener.
const FLOOR = 14, DEEP = 40;

class Builder {
  constructor(id, world, name, intro) {
    Object.assign(this, { id, world, name, intro, solids: [], items: [], enemies: [], checkpoints: [], signs: [], arena: null, goal: null, spawn: { x: 3 * T, y: FLOOR * T } });
  }
  rect(k, x, y, w, h, extra) { this.solids.push({ k, x: x * T, y: y * T, w: w * T, h: h * T, ...extra }); return this; }
  g(x0, x1, y = FLOOR) { return this.rect('suelo', x0, y, x1 - x0, DEEP - y); }
  p(x, y, w) { return this.rect('plat', x, y, w, 0.4, { one: true }); }
  b(x, y, w, h) { return this.rect('bloque', x, y, w, h); }
  toldo(x, y, w = 2) { return this.rect('toldo', x, y, w, 0.5, { one: true, bounce: true }); }
  belt(x0, x1, y, dir) { return this.rect('cinta', x0, y, x1 - x0, 0.5, { belt: dir * 130 }); }
  spikes(x0, x1, y = FLOOR) { return this.rect('pinchos', x0, y - 0.45, x1 - x0, 0.45, { hazard: true }); }
  e(k, ...at) { for (const a of at) { const [x, y] = Array.isArray(a) ? a : [a, FLOOR]; this.enemies.push({ k, x: x * T, y: y * T }); } return this; }
  i(k, x, y = FLOOR - 1) { this.items.push({ k, x: (x + 0.5) * T, y: (y + 0.5) * T }); return this; }
  co(x, y, n = 5, arc = 0) {
    for (let i = 0; i < n; i++) this.i('chapa', x + i, y - (arc ? Math.sin((i / (n - 1)) * Math.PI) * arc : 0));
    return this;
  }
  cp(x, y = FLOOR) { this.checkpoints.push({ x: x * T, y: y * T }); return this; }
  sign(x, text, y = FLOOR) { this.signs.push({ x: x * T, y: y * T, text }); return this; }
  boss(k, x0, x1) { this.arena = { k, x0: x0 * T, x1: x1 * T, y: FLOOR * T }; this.width = (x1 + 2) * T; return this; }
  end(x) { this.goal = { x: x * T, y: FLOOR * T }; this.width = (x + 8) * T; return this; }
}

const N = (id, world, name, intro, fn) => { const b = new Builder(id, world, name, intro); fn(b); return b; };

export const WORLDS = [
  { id: 0, name: 'Barrio Resaca', sub: 'Donde siempre cae la penúltima' },
  { id: 1, name: 'Ciudad Kaiju', sub: 'Reformas integrales a pisotones' },
  { id: 2, name: 'Polígono Chatarra', sub: 'Garantía caducada' },
];

export const LEVELS = [
  N('1-1', 0, 'La penúltima', 'Os habéis dejado la cartera en el último bar. Está al final de la calle.', b => b
    .g(0, 26).sign(6, 'Corre y salta. El doble salto y el esquive gastan Ki.').co(9, 12, 5)
    .e('caja', 14).p(16, 12, 4).co(16, 11, 4).e('croqueta', 20).i('burger', 23)
    .g(28, 48).co(25, 12, 5, 2).sign(29, '¿Botellas gratis? Coge las armas: son para todo el grupo.').i('w2', 32)
    .e('croqueta', 36, 40).p(35, 12, 3).p(39, 10, 4).i('cerveza', 40, 9).co(39, 9, 1)
    .b(45, 12, 3, 2).e('caja', 43)
    .g(51, 70).cp(52).co(48, 11, 3).e('paloma', [58, 9], [63, 8]).e('croqueta', 62)
    .toldo(66, 13).p(64, 7, 6).co(64, 6, 6).i('semilla', 67, 5.4)
    .g(73, 80, 13).e('croqueta', [77, 13]).g(80, 88, 12).i('chupito', 84, 11).sign(82, 'El alcohol te cambia al azar. El agua te lo quita... y te roba Ki.', 12)
    .i('agua', 87, 11).g(91, 112).cp(92).e('patinete', 104).e('croqueta', 100).p(95, 12, 3).p(99, 10, 3).i('burger', 100, 9)
    .p(113, 12.5, 2).co(112, 11, 4, 1).g(116, 140).e('caja', 119, 120, [120, 13]).e('paloma', [124, 8], [128, 9]).e('patinete', 134).e('croqueta', 126)
    .p(121, 12, 4).p(126, 10, 4).co(126, 9, 4).end(137)),

  N('1-2', 0, 'Terrazas de guerra', 'Los toldos rebotan. Los vecinos, también.', b => b
    .g(0, 18).i('burger', 8).e('croqueta', 13, 16).toldo(17, 13).p(20, 10, 4).co(20, 9, 4)
    .g(21, 34).e('patinete', 32).e('caja', 25, 26).i('w3', 29).sign(23, 'BAZUCA. ¿Quién la ha dejado aquí? Da igual.')
    .p(35, 12, 2).p(38, 10.5, 2).p(41, 12, 2).co(35, 10, 8).g(44, 62).cp(45).e('paloma', [50, 8], [54, 9], [58, 7]).e('croqueta', 52, 57)
    .p(48, 12, 3).p(52, 10, 3).p(56, 8, 3).i('semilla', 57, 7).i('cerveza', 53, 9)
    .spikes(60, 62).g(62, 66, 13).g(66, 70, 12).g(70, 74, 11).e('croqueta', [71, 11]).i('agua', 73, 10)
    .g(77, 92, 12).e('jubilado', [84, 12], [90, 12]).p(80, 10, 3).i('burger', 81, 9).cp(78, 12)
    .g(95, 116).e('patinete', 105, 112).e('caja', 98, 99, [99, 13], 108).toldo(100, 13).p(99, 7, 8).co(99, 6, 8).i('chupito', 103, 12.8)
    .p(117, 12, 2).p(120, 12, 2).co(117, 10.6, 5).g(123, 150).cp(124).e('jubilado', 133).e('croqueta', 129, 137, 140).e('paloma', [131, 8], [142, 8])
    .p(128, 12, 3).p(132, 10, 4).i('burger', 134, 9).end(147)),

  N('1-3', 0, 'Mitin sorpresa', 'Un señor con traje promete arreglarlo todo. Está claro que hay que pegarle.', b => b
    .g(0, 48).sign(5, 'HOY MITIN. Bocadillo gratis (promesa electoral, no vinculante).').i('burger', 8).i('burger', 11).e('croqueta', 13).e('patinete', 18)
    .i('semilla', 16, 11).p(15, 12, 3).cp(20).i('cerveza', 20)
    .p(27, 11.8, 4).p(41, 11.8, 4).p(34, 9.8, 4).boss('promesas', 23, 47)),

  N('2-1', 1, 'Obras y milagros', 'Algo enorme ha pasado por aquí. Y no ha recogido.', b => b
    .g(0, 20).e('jubilado', 12).e('influencer', 17).i('burger', 7).co(8, 12, 4).p(10, 12, 3)
    .g(22, 30, 13).g(30, 36, 11).e('jubilado', [34, 11]).i('w4', 32, 10).sign(31, 'La Chancla: vuelve sola. Como los remordimientos.', 11)
    .g(39, 58).cp(40).e('patinete', 50, 55).e('influencer', 46).spikes(52, 53).p(43, 12, 3).p(47, 10, 3).p(51, 8.5, 3).i('semilla', 52, 7.5).co(47, 9, 3)
    .p(59, 12.4, 2).p(62, 11, 2).p(65, 12.4, 2).co(59, 10, 8, 1).g(68, 88).cp(69).i('chupito', 71)
    .b(74, 12, 2, 2).b(78, 12, 2, 2).e('jubilado', [79, 12]).e('influencer', 84).e('paloma', [76, 7], [82, 7]).toldo(87, 13)
    .p(88, 8, 5).co(88, 7, 5).i('burger', 90, 7).g(91, 110).e('caja', 95, 96, 97, [96, 13]).e('patinete', 104).e('jubilado', 107).i('agua', 100)
    .p(98, 12, 3).p(102, 10, 3).g(113, 122, 13).cp(114, 13).e('influencer', [119, 13]).i('burger', 117, 12)
    .g(125, 152).e('croqueta', 130, 132, 134).e('patinete', 142).e('paloma', [136, 8], [140, 8]).e('influencer', 145).p(129, 12, 4).p(134, 10, 3).i('cerveza', 135, 9).end(149)),

  N('2-2', 1, 'Zona cero estrellas', 'El hotel tenía malas reseñas incluso antes de quedarse sin tejado.', b => b
    .g(0, 14).i('burger', 6).e('influencer', 11).p(15, 12.3, 4).p(19.5, 11, 4).co(16, 11, 3)
    .g(24, 40, 10).e('jubilado', [30, 10], [37, 10]).e('paloma', [33, 5]).cp(25, 10).i('chupito', 34, 9)
    .g(43, 50, 12).spikes(46, 48, 12).i('semilla', 47, 8).p(45, 9.8, 4).g(50, 70).e('patinete', 60, 66).e('croqueta', 56, 58)
    .p(54, 12, 3).p(58, 10, 3).p(62, 8, 4).co(62, 7, 4).i('burger', 63, 6.8).g(73, 78).cp(74)
    .p(79, 12, 2).p(82, 12, 2).p(85, 12, 2).e('paloma', [81, 7], [85, 7]).co(79, 10.6, 8)
    .g(88, 108).e('influencer', 95, 102).e('jubilado', 99).b(92, 12, 2, 2).b(94, 10, 2, 4).toldo(91, 13, 1).i('cerveza', 95, 9).e('caja', 104, 105, [105, 13])
    .g(111, 118, 13).g(118, 124, 11).e('jubilado', [122, 11]).i('agua', 116, 12).cp(119, 11).g(127, 156).e('patinete', 135, 144).e('influencer', 140).e('croqueta', 132, 138)
    .e('paloma', [142, 8], [146, 7]).p(131, 12, 3).p(135, 10, 3).p(139, 8.4, 3).i('burger', 140, 7.4).co(135, 9, 3).end(153)),

  N('2-3', 1, 'Se quedó por las tapas', 'Mide setenta metros y no deja propina.', b => b
    .g(0, 51).i('burger', 7).i('burger', 9).e('jubilado', 13).e('influencer', 17).i('semilla', 15, 11).p(14, 12, 3).cp(20).i('chupito', 20)
    .sign(5, 'Si le brillan las púas: mira a qué altura apunta y quítate de ahí.')
    .p(26, 11.9, 6).p(42, 11.9, 6).p(34, 10, 6).boss('gordzilla', 23, 50)),

  N('3-1', 2, 'Cadena de montaje', 'Los electrodomésticos se han sindicado. A su manera.', b => b
    .g(0, 16).e('roomba', 10).i('burger', 6).sign(4, 'Las aspiradoras no se pisan. Bate o distancia.')
    .g(16, 30, 14.5).belt(16, 30, 14, 1).e('tostadora', 26).co(18, 12, 5).p(19, 12, 4)
    .g(33, 50).cp(34).e('roomba', 40, 46).e('tostadora', 48).p(37, 12, 3).p(41, 10, 4).i('cerveza', 42, 9).i('burger', 48, 9).p(46, 10, 4)
    .g(53, 68, 13.5).belt(53, 68, 13, -1).e('croqueta', [60, 13]).e('patinete', [66, 13]).co(56, 11, 6)
    .p(69, 12, 2).p(72, 10.5, 2).p(75, 12, 2).i('semilla', 73, 9.5).g(78, 96).cp(79).spikes(85, 87).p(84, 11.8, 4).e('tostadora', 82).e('roomba', 91).e('paloma', [88, 7], [92, 7])
    .i('chupito', 94).g(99, 104, 12).g(104, 110, 10).e('jubilado', [108, 10]).i('agua', 106, 9).toldo(111, 13).g(110, 128).cp(114).p(112, 7, 6).co(112, 6, 6)
    .e('roomba', 119, 124).e('tostadora', 126).p(118, 12, 3).i('burger', 119, 11).p(129, 12.4, 2).g(132, 158).e('patinete', 141, 148).e('tostadora', 137).e('roomba', 145)
    .e('caja', 134, 135, [135, 13]).p(138, 12, 3).p(142, 10, 4).i('burger', 143, 9).end(155)),

  N('3-2', 2, 'Punto limpio', 'Reduce, reutiliza, revienta.', b => b
    .g(0, 12).i('burger', 5).e('tostadora', 10).p(13, 12, 2).p(16, 11, 2).p(19, 12, 2).co(13, 10, 8, 1)
    .g(22, 40).e('roomba', 28, 34).e('influencer', 37).b(30, 12, 2, 2).b(35, 11.8, 1, 2.2).i('cerveza', 31, 11).cp(23)
    .g(43, 56, 14.5).belt(43, 56, 14, 1).spikes(56, 57.5).g(56, 74).p(55, 11.8, 4).e('tostadora', 50, 63).e('jubilado', 68).e('paloma', [60, 7], [66, 7]).i('semilla', 57, 9.5)
    .p(61, 12, 3).p(65, 10, 4).co(65, 9, 4).g(77, 84, 13).cp(78, 13).g(84, 90, 11).e('jubilado', [88, 11]).i('chupito', 86, 10)
    .p(91, 10.5, 2).p(94, 10.5, 2).p(97, 11.5, 2).e('paloma', [95, 6], [99, 6]).co(91, 9, 8).g(100, 122).cp(101).e('roomba', 107, 113).e('patinete', 118).e('tostadora', 110)
    .toldo(104, 13).p(103, 7.5, 7).i('burger', 106, 6.5).co(103, 6.5, 3).i('agua', 116)
    .g(125, 134, 13.5).belt(125, 134, 13, -1).e('tostadora', [131, 13]).g(137, 164).cp(138).i('burger', 140).e('roomba', 145, 152).e('influencer', 149).e('jubilado', 156).e('patinete', 158)
    .p(143, 12, 3).p(147, 10, 3).p(151, 12, 3).i('burger', 148, 9).end(161)),

  N('3-3', 2, 'Clase energética F', 'Lleva años guardando rencor y un táper sin etiquetar.', b => b
    .g(0, 50).i('burger', 7).i('burger', 9).e('tostadora', 12).e('roomba', 16).i('semilla', 15, 11).p(14, 12, 3).cp(20).i('cerveza', 20)
    .sign(5, 'Si se vuelve furgoneta, sube a una plataforma. Sus misiles se devuelven con el bate.')
    .p(26, 11.8, 4).p(42, 11.8, 4).p(34, 10, 4).boss('frigotron', 23, 49)),
];
export const levelIndex = id => LEVELS.findIndex(l => l.id === id);

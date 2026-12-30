// Animación y efectos por defecto. Cada personaje sobrescribe lo que quiera en su archivo; el contrato está en shared/cabros/GUIA.md
const CLARO = 0xfff6e0;
export default {
  pose: {
    inclina: 0.17, // cuánto se echa hacia delante al correr a tope
    bote: 7, // altura del rebote de cada zancada, en px
    vaiven: 0.05, // cabeceo de zancada
    ritmo: 1, // zancadas por segundo (multiplicador)
    salto: 'mortal', // doble salto: 'mortal' | 'tornillo' | 'estira'
    vuela: 0.3, // inclinación al volar hacia un lado
    aleteo: 0.05, // balanceo al planear
    carga: 'special', // pose mientras carga si no hay dibujo «charge»
    temblor: 1.6, // vibración con la carga llena, en px
    extra: null, // (o, rig) => ({ rot, y, sx, sy }) para añadir algo propio
  },
  // Cada pisada corriendo. sp: 0..1
  corre(g, v, sp, col) { g.puff(v.x - v.face * 14, v.y - 2, sp > 0.95 ? 2 : 1, 0xe8dccb); },
  // Cambio brusco de dirección
  frena(g, v) { g.puff(v.x + v.face * 16, v.y - 2, 4, 0xe8dccb); },
  // Doble salto (n = 2) e impulsos de vuelo (n = 3)
  impulso(g, v, n, col) { g.aro(v.x, v.y - 4, 8, n === 3 ? 46 : 34, col, 260, 5, 0.35); g.puff(v.x, v.y, 4); },
  // Planeando: se llama cada 0,06 s
  planea(g, v, col) { g.flashImg('x_luz', v.x - v.face * 8, v.y - 8, 0.22, 0.05, 300, { add: true, tint: col }); },
  // Cargando: se llama cada 0,05 s con lv de 0 a 1
  carga(g, v, lv, col) {
    const a = Math.random() * 6.3, r = 46 + lv * 26, i = g.flashImg('x_luz', v.x + Math.cos(a) * r, v.y - 44 + Math.sin(a) * r, 0.16 + lv * 0.12, 0.04, 240, { add: true, tint: col });
    g.tweens.add({ targets: i, x: v.x, y: v.y - 44, duration: 230 });
  },
  // Una vez al llegar a la carga máxima
  lista(g, v, col) { g.aro(v.x, v.y - 44, 70, 20, CLARO, 220, 6); g.flashImg('x_luz', v.x, v.y - 44, 0.5, 1.8, 300, { add: true, tint: col }); },
  // Al soltar el poder cargado
  suelta(g, v, lv, col) { g.aro(v.x, v.y - 44, 20, 70 + lv * 70, col, 320, 10); g.flashImg('x_pum', v.x + v.face * 30, v.y - 46, 0.2, 0.7 + lv * 0.7, 240); g.shake(5 + lv * 9); },
  // Sucesos propios lanzados por la simulación con sim.ev('cabro', { p, k, x, y, ... })
  suceso(g, v, e, col) {},
  // Dibujos propios: arte(T) con T(clave, ancho, alto, p => ...), igual que en client/src/art.js
  arte(T) {},
};

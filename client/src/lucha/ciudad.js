// Barcelona y Santiago detrás de la pelea. Como mucho tres cosas se mueven por escenario; con un golpe fuerte salta lo de la barra y se van las gaviotas o los globos, o hay gol en la tele.
// Dibujos: scripts/ciudad.mjs. Medidas del fondo: 3280 de ancho, 1640 es el centro. Un solo dibujo por lugar, para no dar trabajo a la gráfica
import { assets } from '../assets.js';
import { PIEZAS } from './ciudad-piezas.js';
const K = 100 / 230, PIES = 1587, TAPA = 1338, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, X = x => (x - 1640) * K, Y = y => (y - PIES) * K, az = (a, b) => a + Math.random() * (b - a);
// barra: lo que se apoya en ella [pieza, x]. fijo: lo colgado en el fondo [pieza, x, y de arriba, escala]. humo: vapor sobre un completo recién hecho
const SITIO = {
  bar: { tono: 0xcec4d6, mesa: 0xb4a8bc, barra: [['chuico', 560], ['porron', 1036], ['chuico', 1296], ['terremoto', 1386], ['completo', 1596], ['terremoto', 1838], ['terremoto', 1908], ['bravas', 2256], ['porron', 2520], ['completo', 2800]], fijo: [['pizarra', 1050, 984, 1], ['esfera', 2150, 1010, 1]], humo: [1596, 2800], tele: [1890, 966], reloj: [2150, 1056] },
  playa: { tono: 0xe4d4d8, barra: [['empanadas', 640], ['huesillo', 1090], ['empanadas', 1344], ['terremoto', 1804], ['huesillo', 1884], ['empanadas', 2180], ['porron', 2620]], fijo: [['poste', 1610, 1040, 1]], humo: [], barco: [1470, 1790], volantin: [[1130, 930, 1000]], aves: [[1290, 1022, 0], [2090, 1006, 0], [1560, TAPA, 1], [2430, TAPA, 1]] },
  feria: { tono: 0xd4c8e4, barra: [['churros', 520], ['completo', 1014], ['churros', 1224], ['terremoto', 1496], ['terremoto', 1566], ['completo', 2100], ['churros', 2360], ['completo', 2700]], fijo: [], humo: [1014, 2100], rotulos: [['empanadas', 200], ['sopaipillas', 625], ['completos', 1125], ['terremotos', 1625], ['empanadas', 2115], ['churros', 2615], ['sopaipillas', 3070]], volantin: [[1366, 900, 1180], [1886, 860, 1700]], globos: [1322, 1758, 2470] },
  club: { de: 'playanoche', tono: 0xe0d8f0, mesa: 0xe0d8f0, barra: [['terremoto', 560], ['terremoto', 630], ['copa', 1090], ['hielera', 1250], ['copa', 1804], ['hielera', 2220], ['copa', 2620]], fijo: [], humo: [], focos: [[1200, 0xff5fa8, 1], [1500, 0x5fd8ff, 0], [1880, 0xa77bff, 0], [2180, 0xffd45c, -1]] },
  santiago: { de: 'feria', tono: 0xd4c8d8, barra: [['terremoto', 420], ['terremoto', 490], ['completo', 700], ['empanadas', 1180], ['terremoto', 1450], ['terremoto', 1900], ['completo', 2140], ['empanadas', 2700]], fijo: [], humo: [700, 2140], volantin: [[1366, 640, 1180], [1986, 600, 1800]], globos: [1322, 2300] },
  playanoche: { tono: 0xe0d8f0, mesa: 0xe0d8f0, barra: [['hielera', 620], ['copa', 1050], ['copa', 1110], ['hielera', 1340], ['terremoto', 1830], ['copa', 1890], ['hielera', 2260], ['copa', 2640]], fijo: [], humo: [], barco: [1130, 1000], cable: [[2260, 905], [2420, 860], [2700, 778], [2990, 850], [3280, 872]], focos: [[1150, 0xff5fa8, 1], [1510, 0xffd45c, 0], [1770, 0xa77bff, 0], [2130, 0x5fd8ff, -1]] },
  terraza: { tono: 0xe4d8e4, mesa: 0xd8ccd8, barra: [['empanadas', 600], ['terremoto', 1000], ['terremoto', 1070], ['huesillo', 1330], ['completo', 1500], ['terremoto', 1850], ['empanadas', 2130], ['chuico', 2420]], fijo: [], humo: [1500], cable: [[700, 969], [1180, 1040], [1480, 1110]], volantin: [[1230, 800, 1120], [1840, 760, 1700], [2560, 830, 2700]] },
  neones: { tono: 0xe0d8f0, mesa: 0xd8d0e8, barra: [['ramen', 560], ['sake', 1000], ['sushi', 1240], ['ramen', 1500], ['sushi', 1960], ['sake', 2130], ['ramen', 2380], ['sushi', 2700]], fijo: [], humo: [560, 1500, 2380], saluda: [1096, 1790, 2560] },
  isla: { tono: 0xe4dce0, mesa: 0xd4ccd0, barra: [['coco', 580], ['frutas', 1000], ['copa', 1240], ['coco', 1420], ['frutas', 1870], ['copa', 2010], ['coco', 2210], ['frutas', 2640]], fijo: [], humo: [], barco: [1640, 1790, 'velero', 1152], volcan: [1400, 912], aves: [[1240, TAPA, 1], [2330, TAPA, 1]] },
  rio: { tono: 0xe8e4e8, mesa: 0xd4d0d8, barra: [['coco', 580], ['copa', 1010], ['coco', 1240], ['frutas', 1420], ['coco', 1850], ['copa', 1930], ['frutas', 2200], ['coco', 2620]], fijo: [], humo: [], cable: [[1130, 1008], [1430, 1034], [1730, 1002], [1910, 926], [2110, 808]], volantin: [[1300, 830, 1180]], aves: [[1086, 896, 0], [2180, 896, 0], [1640, TAPA, 1]] },
};
// `de`: el lugar que presta la hoja de piezas
const hoja = id => SITIO[id].de || id;
const FUEGOS = ['oro', 'azul', 'verde'], conFuegos = id => id !== 'bar';
export const quita = (g, id) => { for (const o in SITIO) if (o !== hoja(id) && g.textures.exists(`${o}_ciudad`)) g.textures.remove(`${o}_ciudad`); if (!conFuegos(id)) for (const c of FUEGOS) if (g.textures.exists(`fuego_${c}`)) g.textures.remove(`fuego_${c}`); };
export const preload = (g, id) => { quita(g, id); const h = hoja(id); if (!g.textures.exists(`${h}_ciudad`)) g.load.image(`${h}_ciudad`, assets.url(`lucha/${h}/ciudad.webp`)); if (conFuegos(id)) for (const c of FUEGOS) if (!g.textures.exists(`fuego_${c}`)) g.load.spritesheet(`fuego_${c}`, assets.url(`lucha/fuegos/fuego-${c}.webp`), { frameWidth: 276, frameHeight: 276 }); };
export class Ciudad {
  constructor(g, id) {
    const k = this.k = `${hoja(id)}_ciudad`, L = this.L = SITIO[id]; this.g = g; this.id = id; this.t = 0; this.v = this.y = 0; this.gol = 0; this.cielo = []; this.cola = [];
    const T = this.hay = g.textures.exists(k) && g.textures.get(k); if (!T) return; for (const [n, q] of Object.entries(PIEZAS[hoja(id)])) if (!T.has(n)) T.add(n, 0, ...q);
    const im = (n, x, y, d, oy = 0, s = 1) => { const i = g.add.image(X(x), Y(y), k, n).setOrigin(0.5, oy).setScale(K * s).setDepth(d).setTint(L.tono); i.x0 = i.x; i.y0 = i.y; return i; };
    this.fondo = L.fijo.map(([n, x, y, s]) => im(n, x, y, n === 'poste' ? -15.5 : -18.6, 0, s)); const f = (...a) => { const i = im(...a); this.fondo.push(i); return i; };
    this.barra = L.barra.map(([n, x], i) => { const o = im(n, x, TAPA, -9.95, 1); if (L.mesa) o.setTint(L.mesa); o.f = i; return o; });
    this.humos = calma ? [] : L.humo.map((x, i) => { const o = im('vapor', x, TAPA - 56, -9.96, 1, 0.9); o.f = i * 0.5; return o; });
    if (L.tele) this.tele = f('tele0', ...L.tele, -18.5);
    if (L.reloj) this.agujas = ['hora', 'minuto'].map(n => { const o = f(n, ...L.reloj, -18.4); return o.setOrigin(0.5, (o.height / 2 + 6) / o.height); });
    if (L.barco) this.barco = im(L.barco[2] || 'barco', L.barco[0], L.barco[3] || 1136, -18.5, 1, 0.8);
    this.rotulos = (L.rotulos || []).map(([n, x]) => { const o = f(n + 0, x, 922, -16.9); o.n = n; return o; });
    this.volantines = (L.volantin || []).map(([x, y, xh], i) => { const hilo = g.add.rectangle(0, 0, 1, 0.7, 0x2a1418, 0.55).setOrigin(0, 0.5).setDepth(-18.45), o = im('volantin', x, y, -18.4, 0.5, 0.8); o.hilo = hilo; o.f = i * 2.1; o.xh = X(xh); return o; });
    this.aves = (L.aves || []).map(([x, y, b], i) => { const o = im('gaviota0', x, y + 4, b ? -9.94 : -18.3, 1, 0.9); o.b = b; o.f = i; o.setFlipX(i % 2 === 1); return o; });
    if (L.cable) this.cabina = im('cabina', ...L.cable[0], -18.4, 0, 0.9);
    if (L.volcan) { this.lumbre = im('lumbre', L.volcan[0], L.volcan[1] - 20, -18.6, 0.5, 1.3).setBlendMode('ADD'); this.rocas = Array.from({ length: 6 }, () => im('roca', ...L.volcan, -18.5, 0.5, 1).setVisible(false)); this.erupta = 4; }
    this.focos = (L.focos || []).map(([x, col, l], i) => { const o = im('haz', x, 916, -18.3, 0, 1).setTint(col).setBlendMode('ADD').setAlpha(0.3).setRotation(l * -0.3); o.l = l; o.f = i * 1.7; return o; });
    this.gatos = (L.saluda || []).map((x, i) => { const o = im('gato0', x, TAPA, -9.95, 1).setTint(L.mesa); o.f = i * 0.7; return o; });
    this.globos = (L.globos || []).flatMap(x => [[-30, 14, 1], [30, 8, 2], [0, 0, 0]].map(([dx, dy, n]) => { const o = im('globo' + n, x + dx, TAPA + dy, -9.97, 1); o.f = x + n * 2; return o; })); if (calma) for (const o of this.volantines) o.hilo.setVisible(false);
  }
  sacude(k, x) {
    if (!this.hay) return; this.v = Math.max(this.v, k * 95); if (k < 0.45) return; if (k >= 0.8) { this.gol = 1.8; this.escupe(6); } if (this.focos.length) this.luces = k; if (calma) return;
    for (const o of this.aves) if (!o.va && Math.abs(o.x - x) < 420) { o.va = 1e-6; o.vx = (o.x > x ? 1 : -1) * az(120, 190); o.vy = -az(70, 120); o.setFlipX(o.vx < 0); }
    if (k >= 0.8) this.globos.forEach((o, i) => { if (!o.va && i % 3 === (this.suelta || 0)) { o.va = 1e-6; o.vx = az(-14, 14); o.vy = -az(46, 66); } }); if (k >= 0.8) this.suelta = ((this.suelta || 0) + 1) % 3;
  }
  // El volcán suelta piedras: dos de vez en cuando y seis con un golpe fuerte
  escupe(n) { if (!this.rocas) return; this.arde = Math.max(this.arde || 0, n / 6); if (calma) return; for (const o of this.rocas) if (n > 0 && !o.visible) { n--; o.va = 0; o.dx = 0; o.dy = 0; o.vx = az(-52, 52); o.vy = -az(95, 165); o.setVisible(true).setAlpha(1).setScale(K * az(0.7, 1.3)); } }
  // Al ganar, en la playa y en la feria: nueve cohetes, tres a la vez como mucho, detrás del público y dentro de lo que ve la cámara, que al ganar se acerca
  fuegos() { if (!this.hay || calma || !conFuegos(this.id)) return; this.cola = Array.from({ length: 9 }, (_, i) => ({ t: 0.15 + i * 0.3, c: FUEGOS[i % 3], x: [-0.3, 0.32, 0.02][i % 3] + az(-0.08, 0.08), y: az(0.2, 0.32), s: az(0.34, 0.6) })); }
  paso(dt, x) {
    if (!this.hay) return; const t = this.t += dt, g = this.g, px = x * 0.3;
    if (this.v || this.y) { this.y += this.v * dt; this.v -= 620 * dt; if (this.y <= 0) { this.y = 0; this.v = this.v < -46 ? -this.v * 0.34 : 0; } for (const o of this.barra) { const a = this.y * (0.6 + (o.f * 37 % 10) / 16); o.y = o.y0 - a; o.rotation = (o.f % 2 ? 1 : -1) * a * 0.012; } }
    for (const o of this.fondo) o.x = o.x0 + px;
    if (this.tele) { this.gol = Math.max(0, this.gol - dt); const n = this.gol && Math.floor(this.gol * 7) % 4 ? 4 : calma ? 0 : Math.floor(t * 3) % 4; if (n !== this.nt) this.tele.setFrame(`tele${this.nt = n}`); }
    if (this.agujas && !(this.th > t)) { this.th = t + 5; const d = new Date(), m = d.getMinutes(); this.agujas[0].rotation = (d.getHours() % 12 + m / 60) * Math.PI / 6; this.agujas[1].rotation = m * Math.PI / 30; }
    for (const o of this.humos) { const u = (t * 0.45 + o.f) % 1; o.y = o.y0 - u * 14; o.setAlpha(Math.sin(u * Math.PI) * 0.6).setFlipX(Math.floor(t * 0.45 + o.f) % 2 === 1); }
    if (this.barco) { const [a, b] = this.L.barco, u = t * 0.1; this.barco.setPosition(X((a + b) / 2 - Math.cos(u) * (b - a) / 2) + px, this.barco.y0 + (calma ? 0 : Math.sin(t * 1.3) * 0.7)).setFlipX(Math.sin(u) < 0); }
    // La cabina va y viene por su cable; los focos barren y dan un fogonazo con los golpes fuertes; los gatos de la suerte saludan
    if (this.cabina) { const C = this.L.cable, u = calma ? C.length / 2 - 0.5 : (0.5 - Math.cos(t * 0.09 + 1.2) / 2) * (C.length - 1), i = Math.min(C.length - 2, Math.floor(u)), v = u - i; this.cabina.setPosition(X(C[i][0] + (C[i + 1][0] - C[i][0]) * v) + px, Y(C[i][1] + (C[i + 1][1] - C[i][1]) * v)).setRotation(calma ? 0 : Math.sin(t * 1.4) * 0.05); }
    if (this.rocas) { const [vx, vy] = this.L.volcan; this.arde = Math.max(0, (this.arde || 0) - dt * 1.2); if (t > this.erupta) { this.erupta = t + 7; this.escupe(2); } this.lumbre.setPosition(X(vx) + px, this.lumbre.y0).setAlpha(0.42 + this.arde * 0.55 + (calma ? 0 : Math.sin(t * 2.1) * 0.12));
      for (const o of this.rocas) if (o.visible) { o.va += dt; o.vy += 190 * dt; o.dx += o.vx * dt; o.dy += o.vy * dt; o.setPosition(X(vx) + px + o.dx, Y(vy) + o.dy).setRotation(o.va * 5).setAlpha(Math.min(1, (1.7 - o.va) * 3)); if (o.va > 1.7) o.setVisible(false); } }
    if (this.luces) this.luces = Math.max(0, this.luces - dt * 1.8);
    for (const o of this.focos) { o.x = o.x0 + px; o.setAlpha(0.3 + (calma ? 0 : (this.luces || 0) * 0.45)); if (!calma) o.setRotation(o.l * -0.3 + Math.sin(t * 0.8 + o.f) * 0.32); }
    for (const o of this.gatos) { const n = calma ? 0 : Math.floor(t * 1.8 + o.f) % 2; if (n !== o.n) o.setFrame('gato' + (o.n = n)); }
    const nb = calma ? 0 : Math.floor(t * 2.5) % 2; if (nb !== this.nb) { this.nb = nb; for (const o of this.rotulos) o.setFrame(o.n + nb); }
    for (const o of this.volantines) { const q = calma ? 0 : t, X1 = o.xh + px, Y1 = Y({ feria: 1000, terraza: 1120 }[this.id] || 1240); o.setPosition(o.x0 + px + Math.sin(q * 0.7 + o.f) * 13 + Math.sin(q * 1.9 + o.f) * 3, o.y0 + Math.sin(q * 1.1 + o.f) * 7).setRotation(Math.sin(q * 1.6 + o.f) * 0.22); const dx = X1 - o.x, dy = Y1 - o.y; o.hilo.setPosition(o.x, o.y).setScale(Math.hypot(dx, dy), 1).setRotation(Math.atan2(dy, dx)); }
    for (const o of this.aves) { const b = o.b ? 0 : px; if (!o.va) { o.x = o.x0 + b; if (!calma && !(o.mira > t)) { if (o.mira) o.setFlipX(!o.flipX); o.mira = t + 3 + (o.f * 1.7 + t) % 4; } continue; }
      o.va += dt; if (o.va < 2.6) { o.x += o.vx * dt; o.y += o.vy * dt; } else if (o.va > 6) { const u = Math.min(1, (o.va - 6) / 1.4), v = 1 - u, l = o.f % 2 ? 1 : -1; o.setFlipX(l > 0).setPosition(o.x0 + b + l * 300 * v, o.y0 - 170 * v * v); if (u === 1) { o.va = 0; o.setFrame('gaviota0'); o.y = o.y0; continue; } } o.setVisible(o.va < 2.6 || o.va > 6); const n = 'gaviota' + (1 + Math.floor(o.va * 9) % 2); if (o.frame.name !== n) o.setFrame(n); }
    for (const o of this.globos) { if (!o.va) { o.rotation = calma ? 0 : Math.sin(t * 0.9 + o.f) * 0.05; if (o.nace) { o.nace = Math.max(0, o.nace - dt * 2); o.setScale(K * (1 - o.nace)); } continue; } o.va += dt; o.x += (o.vx + Math.sin(t * 2 + o.f) * 9) * dt; o.y += o.vy * dt; if (o.va > 9) { o.va = 0; o.nace = 1; o.setPosition(o.x0, o.y0).setScale(0); } }
    if (this.cola.length || this.cielo.length) { const w = g.cameras.main.worldView; this.cola = this.cola.filter(q => { if ((q.t -= dt) > 0) return true; if (this.cielo.length > 2) { q.t = 0.1; return true; } const i = g.add.image(w.centerX + q.x * w.width, w.y + q.y * w.height, `fuego_${q.c}`, 0).setScale(q.s).setDepth(-15.2); i.t = 0; this.cielo.push(i); return false; });
      this.cielo = this.cielo.filter(i => { i.t += dt; const n = Math.floor(i.t * 16); if (n > 8) { i.destroy(); return false; } i.setFrame(n); return true; }); }
  }
}

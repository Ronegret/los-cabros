// Lo que pasa en cada escenario mientras se pelea, en pantalla: cubos de las vecinas, coche de choque sin frenos y riada de vino. Reglas: shared/bronca/sucesos.js
import { ESCENARIOS } from '../../../shared/bronca/datos.js';
import { AVISA, COCHE, CUBOS, coche, riada } from '../../../shared/bronca/sucesos.js';
import { sfx } from '../audio.js';
import { input, vibra } from '../input.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, AGUA = [0x3a9ade, 0xa8def8, 0xffffff], TINTO = [0x7a1230, 0xc43058, 0xffc8d4], T = '#240f08', ROTULOS = [['¡REMOJÓN!', '#9fdcff'], ['¡ATROPELLO!', '#ff8a6a'], ['¡A BOTAR!', '#ffe08a'], ['¡AGUANTA!', '#8fdcff']];
const GRITO = { azotea: '¡AGUA VA!', bodega: '¡REVIENTA LA CUBA!' };
export const hoja = (G, k, w, h, f) => { if (G.textures.exists(k)) return; const t = G.textures.createCanvas(k, w, h), c = t.getContext(); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = T; f(c, (col, q) => { c.beginPath(); q(); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); }); t.refresh(); };
// El cubo de la vecina baja atado a una cuerda que llega hasta fuera de la pantalla. El chorro sale estrecho y cae con la punta redonda: ni arriba ni abajo se ve un corte
export function aguas(G) {
  hoja(G, 'o_cubo', 200, 190, (c, pinta) => {
    pinta('#4f93c8', () => { c.moveTo(34, 52); c.lineTo(166, 52); c.lineTo(148, 172); c.lineTo(52, 172); }); c.fillStyle = '#7fbce6'; c.fillRect(56, 66, 16, 92); pinta('#bfe9ff', () => c.ellipse(100, 52, 66, 17, 0, 0, 7)); c.beginPath(); c.moveTo(46, 122); c.lineTo(154, 122); c.stroke();
  });
  for (const [k, a, b, d] of [['o_chorro', '#5ab4ea', '#a8def8', '#ffffff'], ['o_vino', '#8e1a3c', '#c43058', '#ff9ab4']]) hoja(G, k, 200, 256, (c, pinta) => { pinta(a, () => { c.moveTo(62, 4); c.quadraticCurveTo(20, 20, 18, 56); for (let y = 80; y <= 200; y += 30) c.lineTo((y - 80) / 30 % 2 ? 18 : 8, y); c.quadraticCurveTo(30, 250, 64, 232); c.quadraticCurveTo(100, 268, 138, 232); c.quadraticCurveTo(172, 250, 192, 200); for (let y = 170; y >= 80; y -= 30) c.lineTo((y - 80) / 30 % 2 ? 182 : 192, y); c.quadraticCurveTo(182, 20, 138, 4); }); c.fillStyle = b; for (const [x, w, p, q] of [[44, 20, 46, 214], [92, 10, 14, 236], [136, 26, 46, 214]]) { c.beginPath(); c.roundRect(x, p, w, q - p, 5); c.fill(); } c.fillStyle = d; for (const [x, p, q] of [[52, 60, 150], [148, 110, 205]]) { c.beginPath(); c.roundRect(x, p, 7, q - p, 3); c.fill(); } });
}
// Hasta dónde llega por arriba la franja de las cuentas, en unidades del escenario (0 en ordenador: allí van abajo). o: quien pregunta, con su reloj t
export function techo(o, V) {
  if (o.t - (o.mira ?? -9) > 1) { o.mira = o.t; const b = Math.max(0, ...[...o.g.ui.hudEl.querySelectorAll('.cuentas .cuenta')].map(q => q.getBoundingClientRect().bottom)); o.franja = b < innerHeight * 0.5 ? b / innerHeight : 0; }
  return V.y + o.franja * V.height;
}
export class Sucesos {
  constructor(g, esc) {
    Object.assign(this, { g, esc, t: 0, hay: false }); for (const [s, c] of ROTULOS) g.letrero(s, c); const im = (k, d, s) => g.add.image(0, 0, k).setDepth(d).setScale(s).setVisible(false), L = this.todo = [];
    hoja(g, 'o_ojo', 120, 110, (c, pinta) => { pinta('#ffd23a', () => { c.moveTo(60, 8); c.lineTo(112, 100); c.lineTo(8, 100); }); c.fillStyle = T; c.beginPath(); c.roundRect(54, 38, 12, 32, 5); c.fill(); c.beginPath(); c.arc(60, 84, 7, 0, 7); c.fill(); }); L.push(this.ojo = im('o_ojo', 35, 0.5));
    if (esc === 'azotea') { aguas(g); const W = CUBOS.w / 50; this.cubos = Array.from({ length: CUBOS.n }, () => { const q = { roja: g.add.rectangle(0, 0, W, 10, 0xff3a1e).setOrigin(0.5, 0).setDepth(-7).setVisible(false), pie: g.add.rectangle(0, 1, W, 11, 0xff3a1e).setStrokeStyle(3, 0x240f08).setDepth(16.7).setVisible(false), agua: im('o_chorro', 24, 1).setOrigin(0.5, 0), cuerda: g.add.rectangle(0, 0, 7, 10, 0xd9b27c).setStrokeStyle(3, 0x240f08).setOrigin(0.5, 1).setDepth(24.9).setVisible(false), cubo: im('o_cubo', 25, 0.56) }; L.push(...Object.values(q)); return q; }); }
    if (esc === 'noria') {
      for (const n of [0, 1]) hoja(g, `o_choque${n}`, 320, 260, (c, pinta) => { // mira a la derecha
        pinta('#8a8f9c', () => c.roundRect(48, 6, 9, 150, 3)); c.strokeStyle = n ? '#fff6a0' : '#ffd23a'; c.lineWidth = 5; c.beginPath(); for (const [x, y] of n ? [[38, 18], [22, 6], [28, 24], [10, 26]] : [[66, 14], [82, 4], [78, 22], [96, 20]]) c.lineTo(x, y); c.stroke(); c.strokeStyle = T; c.lineWidth = 6;
        pinta('#3a1c14', () => c.roundRect(76, 92, 60, 84, 16)); pinta('#ffc43a', () => c.roundRect(84, 100, 44, 40, 10)); // el asiento, vacío
        pinta('#d8331f', () => { c.moveTo(26, 214); c.lineTo(26, 150); c.quadraticCurveTo(30, 130, 56, 130); c.lineTo(84, 130); c.quadraticCurveTo(96, 168, 140, 168); c.lineTo(172, 134); c.quadraticCurveTo(262, 126, 290, 180); c.lineTo(294, 214); }); pinta('#ff6a4a', () => { c.moveTo(186, 146); c.quadraticCurveTo(244, 142, 268, 172); c.lineTo(180, 172); });
        c.lineWidth = 9; c.beginPath(); c.moveTo(166, 138); c.lineTo(148, 112); c.stroke(); c.beginPath(); c.ellipse(144, 108, 8, 24, -0.5, 0, 7); c.stroke(); c.lineWidth = 6;
        pinta('#fff6d8', () => c.ellipse(272, 178, 13, 15, 0, 0, 7)); pinta('#fff0d8', () => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 10 : 24; c.lineTo(112 + Math.cos(a) * r, 190 + Math.sin(a) * r); } });
        pinta('#2c2430', () => c.roundRect(10, 208, 302, 36, 18)); c.fillStyle = '#6a5c74'; c.beginPath(); c.roundRect(28, 214, 262, 8, 4); c.fill();
      }); L.push(this.coche = im('o_choque0', 20.9, 0.48).setOrigin(0.5, 244 / 260));
    }
    if (esc === 'bodega') {
      aguas(g); hoja(g, 'o_ola', 256, 64, c => { const ola = (y, a, col, raya) => { c.beginPath(); c.moveTo(-8, 80); c.lineTo(-8, y); for (let x = -8; x <= 264; x += 4) c.lineTo(x, y + Math.sin(x / 256 * Math.PI * 8) * a); c.lineTo(264, 80); c.fillStyle = col; c.fill(); if (raya) c.stroke(); }; ola(17, 7, '#8e1a3c', 1); ola(34, 5, '#b02850'); c.fillStyle = '#ff9ab4'; for (const x of [24, 88, 152, 216]) { c.beginPath(); c.roundRect(x, 19, 24, 5, 3); c.fill(); } });
      hoja(g, 'o_cresta', 120, 110, (c, pinta) => { pinta('#8e1a3c', () => { c.moveTo(4, 104); c.lineTo(4, 62); c.quadraticCurveTo(30, 10, 78, 14); c.quadraticCurveTo(108, 18, 110, 46); c.quadraticCurveTo(88, 34, 76, 54); c.quadraticCurveTo(76, 88, 114, 104); }); c.fillStyle = '#ff9ab4'; c.beginPath(); c.ellipse(66, 28, 22, 6, 0.05, 0, 7); c.fill(); });
      L.push(this.chorro = im('o_vino', 16.4, 1).setOrigin(0.5, 0), this.ola = g.add.tileSprite(0, 0, 100, 64, 'o_ola').setOrigin(0, 1).setDepth(21.2).setVisible(false), this.cresta = im('o_cresta', 21.25, 0.5).setOrigin(0.5, 1));
    }
  }
  fin() { for (const o of this.todo) o.destroy(); }
  paso(s, k, dt) {
    this.t += dt; const V = s.fase === 'lucha' && s.vv; if (!V) { if (this.hay) { this.hay = false; for (const o of this.todo) o.setVisible(false); } return; } this.hay = true;
    const g = this.g, W = g.cameras.main.worldView, X = ESCENARIOS[s.esc].x, n = V.t - AVISA + (s.pausa ? 0 : k), tic = !calma && Math.sin(this.t * 16);
    if (this.cubos) {
      const alto = Math.max(techo(this, W) + 6, W.y + W.height * 0.12, -500); this.cubos.forEach((q, i) => {
        const m = V.t - i * CUBOS.cada - AVISA, va = m > -AVISA && m < CUBOS.cae + 6, cae = va && m >= 0, x = V[`x${i}`] / 100, c = Math.min(1, (m + AVISA) / 60), p = cae ? Math.min(1, m / 7) : 0;
        q.roja.setVisible(va && !cae).setPosition(x, W.y - 10).setSize(q.roja.width, Math.max(10, 10 - W.y)).setAlpha(0.14 + 0.2 * c + 0.07 * tic); q.pie.setVisible(va); q.pie.x = x; q.cubo.setVisible(va).setPosition(x, alto + 58 - Math.max(0, -m - AVISA + 28) * 5).setAngle(cae ? 168 : calma ? 0 : Math.sin(this.t * 22 + i) * 5 * c);
        q.agua.setVisible(cae).setPosition(x, alto + 56).setScale(CUBOS.w / 50 / 200, Math.max(0.05, (-alto - 56) * p / 256)); q.cuerda.setVisible(va).setPosition(x, q.cubo.y).setSize(7, Math.max(10, q.cubo.y - W.y + 40)).setOrigin(0.5, 1);
      });
    }
    if (this.coche) {
      const [x0, y0] = coche(s), x = x0 + (s.pausa ? 0 : V.d * COCHE.v * k); this.coche.setVisible(n > -2 && y0 > -60000).setTexture(`o_choque${Math.floor(this.t * 16) % 2}`).setFlipX(V.d < 0).setPosition(x / 100, -y0 / 100).setAngle(y0 > 0 ? -V.d * 8 : y0 < 0 ? V.d * Math.min(50, -y0 / 260) : calma ? 0 : Math.sin(this.t * 40) * 1.2);
      if (y0 === 0 && !calma && (this.humea = (this.humea || 0) - dt) <= 0) { this.humea = 0.09; g.X.humo(x / 100 - V.d * 60, -6, 15, 0xe8d8cc); }
    }
    if (this.ola) {
      const R = riada(s), dentro = n >= 0 && n < 210, boca = -V.d * (X - 20), crece = Math.min(1, Math.max(0, n) / 8); this.chorro.setVisible(dentro).setPosition(boca, -178).setScale(0.34 + 0.03 * tic, 178 / 256 * crece); this.ola.setVisible(!!R); this.cresta.setVisible(!!R && (V.d > 0 ? R[1] : -R[0]) < X * 100 - 100);
      if (R) { const a = R[0] / 100, b = R[1] / 100, h = 0.5; this.ola.setPosition(a, 3).setSize((b - a) / h, 64).setScale(h); if (!calma) this.ola.tilePositionX -= V.d * dt * 420; this.cresta.setPosition(V.d > 0 ? b + 12 : a - 12, 3).setFlipX(V.d < 0); }
    }
    // El triángulo de aviso, en el lado por el que viene; si ese borde no se ve, pegado al de la pantalla
    const av = !this.cubos && n < 0; this.ojo.setVisible(av && (calma || Math.floor(this.t * 7) % 3 !== 2)); if (av) { const e = 0.5 * Math.max(1, g.leer || 1), m = 40 * e / 0.5; this.ojo.setScale(e).setPosition(Math.max(W.x + m, Math.min(W.right - m, -V.d * (X - 16))), Math.min(this.ola ? -196 : -96, input.control === 'tactil' && W.width > W.height ? W.y + W.height * 0.45 : 0)); } // en el móvil, por encima de los botones
  }
  // true si el suceso era de aquí
  suceso(e, x, y, yo) {
    const g = this.g, X = g.X, mio = e.p === yo;
    switch (e.t) {
      case 'suceso': g.ui.big(e.k === 'noria' ? `¡COCHE POR LA ${e.n < 0 ? 'DERECHA' : 'IZQUIERDA'}!` : GRITO[e.k], 1000); sfx(e.k === 'azotea' ? 'resbala' : e.k === 'noria' ? 'arena-sirena' : 'madera', e.k === 'bodega' ? 0.6 : 1.2, 0.6); return true;
      case 'cubo': sfx('resbala', 1.3, 0.25); return true;
      case 'chorro': sfx('water', 0.9, 0.6); g.sacude(3); g.time.delayedCall(110, () => { if (g.dead || g.aparte) return; X.salpica(x, -14, e.n % 2 ? 1 : -1, 70, AGUA); X.humo(x - 36, -4, 24, 0xc8ecff); X.humo(x + 36, -4, 24, 0xc8ecff); }); return true;
      case 'mojado': g.rotulo(x, y - 50, e.c ? '¡AGUANTA!' : '¡REMOJÓN!', e.c ? '#8fdcff' : '#9fdcff'); X.salpica(x, y, 1, 50, AGUA); if (mio) vibra(60, 0.6); return true;
      case 'coche': sfx('arena-motor', 1.5, 0.6); sfx('campana', 1.4, 0.4); return true;
      case 'atropello': X.golpe(x, y, e.n, 2); g.rotulo(x, y - 60, e.c ? '¡AGUANTA!' : '¡ATROPELLO!', e.c ? '#8fdcff' : '#ff8a6a'); sfx('crash', 1, mio ? 0.8 : 0.5); g.sacude(6); if (mio) vibra(100, 0.8); return true;
      case 'bote': X.onda(x, y, 60, 220, 0.6, [0xffd23a, 0xfff6d8, 0xffffff]); g.rotulo(x, y - 110, '¡A BOTAR!', '#ffe08a'); sfx('bounce', 1.1, 0.7); if (mio) vibra(40, 0.5); return true;
      case 'riada': X.salpica(x, -20, e.n, 90, TINTO); sfx('crash', 0.7, 0.6); sfx('water', 0.7, 0.8); g.sacude(6); return true;
      case 'empapa': X.salpica(x, -10, 1, 34, TINTO); if (mio) { sfx('water', 1.2, 0.4); vibra(30, 0.4); } return true;
      default: return false;
    }
  }
}

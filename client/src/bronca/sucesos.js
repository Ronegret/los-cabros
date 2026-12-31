// Lo que pasa en cada escenario mientras se pelea, en pantalla: cubos de las vecinas, coche de choque sin frenos y riada de vino. Reglas: shared/bronca/sucesos.js
import { ESCENARIOS } from '../../../shared/bronca/datos.js';
import { AVISA, COCHE, CUBOS, TEMBLOR, coche, riada } from '../../../shared/bronca/sucesos.js';
import { chorro, rompe } from '../agua.js';
import { sfx } from '../audio.js';
import { input, vibra } from '../input.js';
import { Vino } from './vino.js';
import { Mundo, ROTULOS_MUNDO } from './mundos.js';
import { Lugar, ROTULOS_LUGAR } from './lugares.js';
import { MUNDOS } from '../../../shared/bronca/mundos.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, T = '#240f08', ROTULOS = [['¡REMOJÓN!', '#9fdcff'], ['¡ATROPELLO!', '#ff8a6a'], ['¡A BOTAR!', '#ffe08a'], ['¡AGUANTA!', '#8fdcff'], ['¡SACUDÓN!', '#ffc46a']];
const GRITO = { azotea: '¡AGUA VA!', bodega: '¡REVIENTA LA CUBA!', mirador: '¡TEMBLOR!' };
export const hoja = (G, k, w, h, f) => { if (G.textures.exists(k)) return; const t = G.textures.createCanvas(k, w, h), c = t.getContext(); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = T; f(c, (col, q) => { c.beginPath(); q(); c.closePath(); c.fillStyle = col; c.fill(); c.stroke(); }); t.refresh(); };
// El cubo de la vecina baja atado a una cuerda que llega hasta fuera de la pantalla. El agua es la misma que en la aventura (agua.js)
// Lo que cae del cubo: se estira al coger velocidad y al llegar abajo es una masa con su cola, no una columna de lado a lado. p: de 0 a 1 cae; de ahí a 2, la cola se mete en el salpicón
export const cayendo = (i, x, y0, p, ancho, t) => { const q = Math.min(1, p), sale = Math.max(0, p - 1), cae = -y0 * q * (0.4 + 0.6 * q), largo = Math.max(24, Math.min(cae + 10, 120 + 170 * q)) * (1 - sale); if (largo < 12) return i.setVisible(false); chorro(i.setAlpha(0.86).setPosition(x, y0 + cae), 'agua', t, largo, ancho * (0.62 + 0.2 * q)); };
export function aguas(G) {
  hoja(G, 'o_cubo', 200, 190, (c, pinta) => {
    pinta('#4f93c8', () => { c.moveTo(34, 52); c.lineTo(166, 52); c.lineTo(148, 172); c.lineTo(52, 172); }); c.fillStyle = '#7fbce6'; c.fillRect(56, 66, 16, 92); pinta('#bfe9ff', () => c.ellipse(100, 52, 66, 17, 0, 0, 7)); c.beginPath(); c.moveTo(46, 122); c.lineTo(154, 122); c.stroke();
  });
}
// Hasta dónde llega por arriba la franja de las cuentas, en unidades del escenario (0 en ordenador: allí van abajo). o: quien pregunta, con su reloj t
export function techo(o, V) {
  if (o.t - (o.mira ?? -9) > 1) { o.mira = o.t; const b = Math.max(0, ...[...o.g.ui.hudEl.querySelectorAll('.cuentas .cuenta')].map(q => q.getBoundingClientRect().bottom)); o.franja = b < innerHeight * 0.5 ? b / innerHeight : 0; }
  return V.y + o.franja * V.height;
}
export class Sucesos {
  constructor(g, esc) {
    Object.assign(this, { g, esc, t: 0, hay: false }); for (const [s, c] of ROTULOS) g.letrero(s, c); const im = (k, d, s) => g.add.image(0, 0, k).setDepth(d).setScale(s).setVisible(false), L = this.todo = []; if (MUNDOS[esc]) { const L = MUNDOS[esc].laminas; for (const [s, c] of L ? ROTULOS_LUGAR : ROTULOS_MUNDO) g.letrero(s, c); this.mundo = new (L ? Lugar : Mundo)(g, esc); return; }
    hoja(g, 'o_ojo', 120, 110, (c, pinta) => { pinta('#ffd23a', () => { c.moveTo(60, 8); c.lineTo(112, 100); c.lineTo(8, 100); }); c.fillStyle = T; c.beginPath(); c.roundRect(54, 38, 12, 32, 5); c.fill(); c.beginPath(); c.arc(60, 84, 7, 0, 7); c.fill(); }); L.push(this.ojo = im('o_ojo', 35, 0.5));
    if (esc === 'azotea') { aguas(g); const W = CUBOS.w / 50; this.cubos = Array.from({ length: CUBOS.n }, () => { const q = { roja: g.add.rectangle(0, 0, W, 10, 0xff3a1e).setOrigin(0.5, 0).setDepth(-7).setVisible(false), pie: g.add.rectangle(0, 1, W, 11, 0xff3a1e).setStrokeStyle(3, 0x240f08).setDepth(16.7).setVisible(false), agua: im('av_agua', 24, 1), cuerda: g.add.rectangle(0, 0, 7, 10, 0xd9b27c).setStrokeStyle(3, 0x240f08).setOrigin(0.5, 1).setDepth(24.9).setVisible(false), cubo: im('o_cubo', 25, 0.56) }; L.push(...Object.values(q)); return q; }); }
    // El suelo se va poniendo rojo desde los dos bordes: cuando se junta en el centro, sacudón
    if (esc === 'mirador') { this.franja2 = [-1, 1].map(l => Object.assign(g.add.rectangle(l * ESCENARIOS.mirador.x, 1, 10, 13, 0xff3a1e).setStrokeStyle(3, 0x240f08).setOrigin(l < 0 ? 0 : 1, 0).setDepth(16.7).setVisible(false), { l })); L.push(...this.franja2); }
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
      // El caño por el que sale, colgado de la viga: el chorro no puede nacer del aire
      hoja(g, 'o_cano', 140, 120, (c, pinta) => { pinta('#5b2f1c', () => c.roundRect(8, 4, 124, 22, 5)); pinta('#c98a2a', () => { c.moveTo(38, 26); c.lineTo(102, 26); c.lineTo(102, 66); c.lineTo(116, 108); c.lineTo(24, 108); c.lineTo(38, 66); }); c.fillStyle = '#ffd98a'; c.fillRect(48, 32, 9, 68); pinta('#a86a1c', () => c.roundRect(18, 88, 104, 24, 7)); });
      L.push(this.cano = im('o_cano', 21.3, 0.62).setOrigin(0.5, 0)); this.vino = new Vino(g, { delante: 21.2, detras: 16.8 }); this.vino.topes = [-ESCENARIOS.bodega.x, ESCENARIOS.bodega.x];
    }
  }
  esconde() { this.mundo?.esconde(); for (const o of this.todo) o.setVisible(false); this.vino?.limpia(); }
  fin() { this.mundo?.fin(); for (const o of this.todo) o.destroy(); this.vino?.fin(); }
  paso(s, k, dt) {
    if (this.mundo) return this.mundo.paso(s, k, dt); this.t += dt; const V = s.fase === 'lucha' && s.vv; if (!V) { if (this.hay) { this.hay = false; this.esconde(); } return; } this.hay = true;
    const g = this.g, W = g.cameras.main.worldView, X = ESCENARIOS[s.esc].x, n = V.t - AVISA + (s.pausa ? 0 : k), tic = !calma && Math.sin(this.t * 16);
    if (this.cubos) {
      const alto = Math.max(techo(this, W) + 6, W.y + W.height * 0.12, -500); this.cubos.forEach((q, i) => {
        const m = V.t - i * CUBOS.cada - AVISA, va = m > -AVISA && m < CUBOS.cae + 6, cae = va && m >= 0, x = V[`x${i}`] / 100, c = Math.min(1, (m + AVISA) / 60), p = cae ? m / 7 : 0;
        q.roja.setVisible(va && !cae).setPosition(x, W.y - 10).setSize(q.roja.width, Math.max(10, 10 - W.y)).setAlpha(0.14 + 0.2 * c + 0.07 * tic); q.pie.setVisible(va); q.pie.x = x; q.cubo.setVisible(va).setPosition(x, alto + 58 - Math.max(0, -m - AVISA + 28) * 5).setAngle(cae ? 168 : calma ? 0 : Math.sin(this.t * 22 + i) * 5 * c);
        if (q.agua.setVisible(cae).visible) cayendo(q.agua, x, alto + 56, p, CUBOS.w / 50, this.t); q.cuerda.setVisible(va).setPosition(x, q.cubo.y).setSize(7, Math.max(10, q.cubo.y - W.y + 40)).setOrigin(0.5, 1);
      });
    }
    if (this.franja2) {
      const i = Math.max(0, Math.ceil(n / TEMBLOR.cada)), falta = i * TEMBLOR.cada - n, p = Math.max(0, 1 - falta / (i ? TEMBLOR.cada : AVISA)); for (const r of this.franja2) r.setVisible(i < TEMBLOR.n && p > 0.02).setSize(Math.max(1, X * p), 13).setOrigin(r.l < 0 ? 0 : 1, 0).setFillStyle(falta < 13 ? 0xffe08a : 0xff3a1e, 0.95);
      if (i < TEMBLOR.n && falta < 33 && this.manda !== s.vv.o * 9 + i) { this.manda = s.vv.o * 9 + i; g.ui.big('¡SALTA!', 520); sfx('ui', 1.3, 0.5); } // justo cuando hay que hacerlo: antes, quien obedece ya ha caído al suelo
      if (!calma && falta < 26 && i < TEMBLOR.n) g.sacude(1.5);
    }
    if (this.coche) {
      const [x0, y0] = coche(s), x = x0 + (s.pausa ? 0 : V.d * COCHE.v * k); this.coche.setVisible(n > -2 && y0 > -60000).setTexture(`o_choque${Math.floor(this.t * 16) % 2}`).setFlipX(V.d < 0).setPosition(x / 100, -y0 / 100).setAngle(y0 > 0 ? -V.d * 8 : y0 < 0 ? V.d * Math.min(50, -y0 / 260) : calma ? 0 : Math.sin(this.t * 40) * 1.2);
      if (y0 === 0 && !calma && (this.humea = (this.humea || 0) - dt) <= 0) { this.humea = 0.09; g.X.humo(x / 100 - V.d * 60, -6, 15, 0xe8d8cc); }
    }
    if (this.vino) {
      const R = riada(s), d = V.d; const boca = -d * (X - 34), sale = n >= 0 && n < 210; this.cano.setVisible(n < 226).setPosition(boca + (n < 0 && !calma ? Math.sin(this.t * 50) * 2 : 0), -292); if (sale) this.vino.cortina(boca, -228, 0, 60, Math.min(1, n / 8)); if (R) this.vino.rio(R[0] / 100, R[1] / 100, 3, 30, d); this.vino.paso(dt);
    }
    // El triángulo de aviso, en el lado por el que viene; si ese borde no se ve, pegado al de la pantalla
    const av = !this.cubos && !this.franja2 && n < 0; this.ojo.setVisible(av && (calma || Math.floor(this.t * 7) % 3 !== 2)); if (av) { const e = 0.5 * Math.max(1, g.leer || 1), m = 40 * e / 0.5; this.ojo.setScale(e).setPosition(Math.max(W.x + m, Math.min(W.right - m, -V.d * (X - 16))), Math.min(this.vino ? -196 : -96, input.control === 'tactil' && W.width > W.height ? W.y + W.height * 0.45 : 0)); } // en el móvil, por encima de los botones
  }
  // true si el suceso era de aquí
  suceso(e, x, y, yo) {
    if (this.mundo) return this.mundo.suceso(e, x, y, yo); const g = this.g, X = g.X, mio = e.p === yo;
    switch (e.t) {
      case 'suceso': g.ui.big(e.k === 'noria' ? `¡COCHE POR LA ${e.n < 0 ? 'DERECHA' : 'IZQUIERDA'}!` : GRITO[e.k], 1000); sfx(e.k === 'azotea' ? 'resbala' : e.k === 'noria' ? 'arena-sirena' : e.k === 'mirador' ? 'arena-cascotes' : 'madera', e.k === 'bodega' ? 0.6 : 1.2, 0.6); return true;
      case 'cubo': sfx('resbala', 1.3, 0.25); return true;
      case 'chorro': sfx('water', 0.9, 0.6); g.sacude(3); g.time.delayedCall(110, () => { if (g.dead || g.aparte) return; rompe(g, x, 0, 'agua', 24).setAlpha(0.9); X.pixeles(x, -30, 16, [0x5ab4ea, 0xa8def8, 0xffffff]); }); return true;
      case 'mojado': g.rotulo(x, y - 60 - 62 * (g.leer || 1), e.c ? '¡AGUANTA!' : '¡REMOJÓN!', e.c ? '#8fdcff' : '#9fdcff'); X.pixeles(x, y - 6, 14, [0x5ab4ea, 0xa8def8, 0xffffff]); if (mio) vibra(60, 0.6); return true;
      case 'coche': sfx('arena-motor', 1.5, 0.6); sfx('campana', 1.4, 0.4); return true;
      case 'atropello': X.golpe(x, y, e.n, 2); g.rotulo(x, y - 60, e.c ? '¡AGUANTA!' : '¡ATROPELLO!', e.c ? '#8fdcff' : '#ff8a6a'); sfx('crash', 1, mio ? 0.8 : 0.5); g.sacude(6); if (mio) vibra(100, 0.8); return true;
      case 'bote': X.onda(x, y, 60, 220, 0.6, [0xffd23a, 0xfff6d8, 0xffffff]); g.rotulo(x, y - 110, '¡A BOTAR!', '#ffe08a'); sfx('bounce', 1.1, 0.7); if (mio) vibra(40, 0.5); return true;
      case 'tiembla': sfx('boom', 0.55, 0.8); sfx('arena-cascotes', 0.8, 0.5); g.sacude(9); vibra(70, 0.7); if (!calma) for (let i = -4; i <= 4; i++) X.humo(i * 95, -5, 17, 0xe0cdb0); return true;
      case 'sacudon': g.rotulo(x, y - 60, e.c ? '¡AGUANTA!' : '¡SACUDÓN!', e.c ? '#8fdcff' : '#ffc46a'); if (mio) vibra(100, 0.8); return true;
      case 'funi': sfx('campana', 1.5, 0.16); return true;
      case 'carga': sfx('madera', 1.2, 0.2); return true;
      case 'riada': this.vino.rompe(x + e.n * 78, 0, 74); sfx('crash', 0.7, 0.6); sfx('water', 0.7, 0.8); g.sacude(6); return true;
      case 'empapa': this.vino.golpe(x, y - 24, 26); if (mio) { sfx('water', 1.2, 0.4); vibra(30, 0.4); } return true;
      default: return false;
    }
  }
}

// Lo que se ve de los nueve: sus proyectiles, avisos y marcas de estado. Las reglas están en shared/lucha/propios.js.
// Todo se crea una vez al montar la pelea y luego se enseña o se esconde: crear cosas al golpear da tirones.
import { NUEVE } from '../../../../shared/lucha/nueve.js';
import { COMPAS, enCompas } from '../../../../shared/lucha/propios.js';
import { CABROS } from '../../../../shared/lucha/golpes.js';
import { PODERES } from '../../espectaculo.js';
import { sfx } from '../../audio.js';
import migue from './migue.js';
import polonio from './polonio.js';
import vegano from './vegano.js';
import carreno from './carreno.js';
import luis from './luis.js';
import isa from './isa.js';
import jano from './jano.js';
import peter from './peter.js';
import sammy from './sammy.js';
import marcial from './marcial.js';
import luchin from './luchin.js';
export const REMATES = { migue, polonio, vegano, carreno, luis, isa, jano, peter, sammy, marcial, luchin };

// [textura, alto en px]
export const TIROS = { nota: ['migue_notas', 34], onda: ['migue_onda', 30], ventana: ['polonio_ventanas', 38], lechuga: ['vegano_lechuga', 32], naranja: ['isa_gato_naranja', 38], negro: ['isa_gato_negro', 36], gordo: ['isa_gato_gordo', 46], pelota: ['jano_pelota', 24], saque: ['jano_pelota', 24], dentadura: ['peter_dentadura', 32], pasta: ['peter_pasta', 32], torno: ['peter_torno', 26], azucar: ['sammy_onda', 48], billetera: ['marcial_billetera', 25], camara: ['marcial_camara', 34], micro: ['luchin_micro', 32], robot: ['luchin_robot', 38], dino: ['luchin_dino', 36], oso: ['luchin_oso', 38] };
export const FRASES = { migue: ['Güiro, tacón y compás', '#c65a12'], polonio: ['Salsa, agarres y errores', '#a87800'], vegano: ['Rápido como una lechuga', '#2447D8'], carreno: ['Masaje, corriente y selfi', '#7d2ab0'], luis: ['Pose, pañuelo y chupitos', '#c2392c'], isa: ['Escudo y gatos con opinión', '#b83a73'], jano: ['Saque, revés y pelota viva', '#54790a'], peter: ['Anestesia, torno y siesta', '#157f97'], sammy: ['Salsa sin derramar una gota', '#b0161f'], marcial: ['Guantes, cartera vacía y flash', '#c81e3a'], luchin: ['Micrófono, anime y juguetes', '#6b3fd4'] };
export const TRAGOS = { migue: '¡SIEMPRE A COMPÁS!', polonio: '¡BRAZOS LARGOS!', vegano: '¡MÁS VIDA!', carreno: '¡EMPUJÓN DOBLE!', isa: '¡GATOS DOBLES!', jano: '¡TRES QUE VUELVEN!', peter: '¡PEGA MÁS!', sammy: '¡SIN DERRAMAR!', marcial: '¡PEGA MÁS!', luchin: '¡JUGUETES DOBLES!' };
// Rótulos de cada uno: la escena los prepara al empezar, para no crear textos en plena pelea
export const AVISA = {
  luis: [...['¡PEGA MÁS!', '¡CORRE MÁS!', '¡SALTA MÁS!'].map(k => [k, '#ffb27a']), ['¿TÚ SABES QUIÉN SOY YO?', '#ffe08a']], polonio: [['¡ERROR DE MANDOS!', '#8dff7a']], sammy: [['¡AZÚCAR!', '#ffb13a'], ['¡MI CERVEZA!', '#ffcd46']], marcial: [['¡SONRÍE!', '#f0c8ff']],
  peter: [['¡CARA DORMIDA!', '#8fdcff'], ['Z Z Z', '#dfeaff'], ['¡LA CREMALLERA!', '#8fdcff']], isa: [['¡MIAU!', '#ff9ec6'], ['PASA DE TI', '#ffd6e6']], carreno: [['¡SONRÍE!', '#f0c8ff']]
};
const LUZ = [0x1c4bff, 0x8fdcff, 0xffffff], VERDE = [0x1f9a3a, 0x8dff7a, 0xffffff], CHUPITO = ['', '¡PEGA MÁS!', '¡CORRE MÁS!', '¡SALTA MÁS!'];
const SIN_GIRO = new Set(['onda', 'ventana', 'naranja', 'negro', 'gordo', 'azucar', 'torno', 'nota']);

export class Extras {
  constructor(g) {
    this.g = g; const im = (k, h, d) => { const i = g.X.obj(k, 0, 0, h).setDepth(d).setVisible(false); i.h0 = i.scale; return i; }, hay = g.ses.s.a.map(f => f.c), V = c => hay.includes(c);
    this.on = hay.some(c => NUEVE.includes(c)); if (!this.on) return;
    this.m = g.v.map(v => ({ v, arriba: { reves: V('polonio') && im('polonio_reves', 26, 36), baila: V('sammy') && im('migue_notas', 26, 36), flojo: V('peter') && im('peter_jeringa', 24, 36) }, parche: V('carreno') && im('carreno_electrodos', 30, 22), gato: V('isa') && im('isa_gato_negro', 34, 22), copas: v.id === 'luis' ? [0, 1, 2].map(() => im('luis_chupito', 15, 36)) : [] }));
    this.pulso = g.v.map(v => (v.id === 'migue' ? g.add.ellipse(0, 2, 70, 14).setStrokeStyle(3, 0xffcd46).setDepth(16.8) : null));
    if (V('isa') && g.ses.lado >= 0 && hay[1 - g.ses.lado] === 'isa') { this.velo = g.X.ui.add.graphics().setVisible(false); this.zarpa = [0, 1].map(k => g.X.ui.add.image(0, 0, 'o_isa_zarpa').setOrigin(0.5, 1).setFlipX(!!k).setVisible(false)); }
  }
  // Cada fotograma: marcas de estado de los dos
  paso(s) {
    if (!this.on) return; const t = this.g.now, fuera = !!s.acto;
    this.m.forEach((M, i) => {
      const f = s.a[i], v = M.v, vis = !fuera && !v.suelto, A = M.arriba, cual = !vis ? '' : f.rv > 0 ? 'reves' : f.e === 'mareo' && f.mt === 1 ? 'baila' : f.fl > 0 ? 'flojo' : '';
      for (const k in A) if (A[k]) { A[k].setVisible(k === cual); if (k === cual) A[k].setPosition(v.x, v.y - 118 + Math.sin(t * 7) * 3).setAngle(k === 'reves' ? t * 260 % 360 : Math.sin(t * 9) * 12); }
      if (M.parche) M.parche.setVisible(vis && f.par > 0 && (f.par > 60 || f.par % 10 < 6)).setPosition(v.x, v.y - 58);
      if (M.gato) M.gato.setVisible(vis && f.cie > 0).setPosition(v.x + v.face * 6, v.y - 84 + Math.sin(t * 30) * 1.5).setFlipX(v.face > 0);
      const n = f.c1 + f.c2 + f.c3; M.copas.forEach((c, k) => c.setVisible(vis && k < n && (f.ct > 90 || f.ct % 12 < 7)).setPosition(v.x + (k - (n - 1) / 2) * 14, v.y - 112));
      const p = this.pulso[i]; if (p) { const q = s.n % COMPAS / COMPAS, bien = f.tq > 0 || enCompas(s.n); p.setVisible(vis && f.y === 0 && s.fase === 'lucha').setPosition(v.x, 2).setScale(bien ? 1.12 : 0.62 + q * 0.45).setStrokeStyle(bien ? 4 : 2, bien ? 0xffcd46 : 0xffffff, bien ? 1 : 0.35); }
    });
    if (this.velo) { const f = s.a[this.g.ses.lado], ve = f?.cie > 0 && !fuera, S = this.g.X.ui.scale; if (ve !== this.velo.visible) { this.velo.setVisible(ve); this.zarpa.forEach(z => z.setVisible(ve)); if (ve) { const W = S.width, H = S.height; this.velo.clear().fillStyle(0x0c0610, 0.13); for (let i = 0; i < 9; i++) { const u = W * (0.06 + i * 0.012), t = H * (0.12 + i * 0.016), h = H * (0.86 - i * 0.012) - t; this.velo.fillRect(0, 0, W, t).fillRect(0, t + h, W, H - t - h).fillRect(0, t, u, h).fillRect(W - u, t, u, h); } // en capas: el borde se funde, sin corte
 const alto = H > W * 1.1; this.zarpa.forEach((z, k) => z.setPosition(k ? W * 0.9 : W * 0.1, H * (alto ? 0.46 : 0.75)).setScale(Math.min(H / 600, W / 800))); } } }
  }
  // Coloca un proyectil propio después de que la escena lo haya puesto donde toca
  tiro(p, o, s) {
    const T = TIROS[p.k]; if (!T) return; const i = o.i, d = Math.sign(p.vx) || o.d || 1, y0 = -T[1] / 2 + 1, esc = T[1] / i.height; if (SIN_GIRO.has(p.k)) i.setRotation(0).setFlipX(p.k === 'naranja' || p.k === 'negro' || p.k === 'gordo' || p.k === 'torno' || p.k === 'azucar' ? d < 0 : false);
    switch (p.k) {
      case 'onda': i.setY(y0); i.setScale(esc * (1 + Math.sin(s.n * 0.9) * 0.08), esc); break;
      case 'nota': i.setY(-p.y / 100 + Math.sin(s.n * 0.35 + p.id) * 7).setRotation(Math.sin(s.n * 0.2 + p.id) * 0.2); break;
      case 'naranja': case 'negro': if (p.u === 9) i.setY(y0 - Math.abs(Math.sin(s.n * 0.12)) * 2); else i.setRotation(p.y > 1800 ? -d * 0.25 : Math.sin(s.n * 0.7) * 0.1); break;
      case 'gordo': i.setY(p.q ? y0 : y0 - 6).setScale(esc * (1 + Math.sin(s.n * 0.06) * 0.04), esc * (p.q ? 1 - Math.sin(s.n * 0.06) * 0.04 : 1)).setVisible(p.t < 140 || p.t % 12 < 7); break;
      case 'azucar': i.setY(-26).setScale(esc * (0.8 + Math.min(0.4, p.t / 60)) * (1 + Math.sin(s.n * 0.8) * 0.07)); break;
      case 'dentadura': if (p.q === 2) i.setRotation(Math.sin(s.n * 0.9) * 0.3).setY(-p.y / 100); break;
      case 'pasta': if (p.q === 4) { if (!o.charco) { o.charco = 1; i.setTexture('o_peter_charco'); } i.setRotation(0).setScale(104 / i.width).setPosition(p.x / 100, 1).setDepth(16.6).setVisible(p.t < 200 || p.t % 12 < 7); } break;
      default:
    }
  }
  // Se ha ido: qué deja
  adios(o) { const X = this.g.X; if (['naranja', 'negro', 'gordo'].includes(o.k)) X.humo(o.i.x, o.i.y, 22, 0xe8d8cc); else if (['dentadura', 'torno', 'billetera', 'camara', 'micro', 'robot', 'dino', 'oso'].includes(o.k)) X.trozo(TIROS[o.k][0], o.i.x, o.i.y, 24); else if (o.k === 'ventana') X.pixeles(o.i.x, o.i.y, 6, PODERES.polonio.c); }
  // true si el suceso era de aquí
  suceso(e, v, x, y) {
    const g = this.g, X = g.X, di = (s, c, q = v) => g.rotulo(q.x, q.y - 118, s, c);
    switch (e.t) {
      case 'cargado': X.destello(v.x, v.y - 60, 120, PODERES[v.id].c); sfx('check', 1.4, 0.5); return true;
      case 'chupito': di(CHUPITO[e.k], '#ffb27a'); X.destello(v.x, v.y - 80, 90, PODERES.luis.c); sfx('drink'); return true;
      case 'esquiva': X.gris(false); di('¿TÚ SABES QUIÉN SOY YO?', '#ffe08a'); X.onda(x, y, 80, 240, 1, LUZ); sfx('parry'); return true;
      case 'escudo': X.onda(x, y, 46, 200, 1, [0x222222, 0xffffff, 0xffffff]); sfx('block', 0.7); return true;
      case 'reves': di('¡ERROR DE MANDOS!', '#8dff7a'); X.pixeles(v.x, v.y - 60, 8, PODERES.polonio.s); sfx('flash', 0.7, 0.6); return true;
      case 'flojo': di('¡CARA DORMIDA!', '#8fdcff'); return true;
      case 'parche': sfx('weapon', 1.3, 0.5); return true;
      case 'ciega': di('¡MIAU!', '#ff9ec6'); sfx('hit', 1.6, 0.5); return true;
      case 'parado': di(e.k === 1 ? '¡AZÚCAR!' : '¡SONRÍE!', e.k === 1 ? '#ffb13a' : '#f0c8ff'); if (e.k === 2) { X.destello(v.x, v.y - 60, 170, PODERES.carreno.c); } sfx('flash', 1.1, 0.6); return true;
      case 'siesta': di('Z Z Z', '#dfeaff'); sfx('down', 0.8, 0.5); return true;
      case 'pasota': g.rotulo(x, y - 40, 'PASA DE TI', '#ffd6e6'); return true;
      case 'miau': X.estrella(x, y, 40, PODERES.isa.c); sfx('bounce', 0.8, 0.6); return true;
      case 'muerde': X.estrella(x, y, 34, PODERES.peter.c); v.luz = 0.05; sfx('hit', 1.5, 0.5); return true;
      case 'charco': X.humo(x, -4, 26, 0xd8fff0); sfx('bounce', 0.7, 0.5); return true;
      case 'golpe': this.golpe(e, v); return false;
      default: return false;
    }
  }
  golpe(e, v) {
    const g = this.g, X = g.X, f = v.face; if (!CABROS[v.id].prov && !NUEVE.includes(v.id)) return;
    if (e.k === 'chispa') { const r = g.v[1 - v.i]; for (let i = 0; i < 2; i++) X.rayo(v.x + f * 26, v.y - 60, r.x, r.y - 40 - i * 24, 4, PODERES.carreno.s); sfx('beam', 1.3, 0.6); }
    else if (v.id === 'carreno' && e.k === 'e') g.time.delayedCall(230, () => { if (!g.dead) X.haz(v.x + f * 30, v.y - 74, f, 230, 90, 130, [0xc060ff, 0xffffff, 0xffffff]); });
    else if (e.k === 'cremallera') g.rotulo(v.x, v.y - 118, '¡LA CREMALLERA!', '#8fdcff'); else if (e.k === 'derrama') g.rotulo(v.x, v.y - 118, '¡MI CERVEZA!', '#ffcd46');
    if (v.id === 'vegano' && e.k === 'ea') X.arco(v.x + f * 30, v.y - 60, -0.4 * f, 90, f, VERDE);
  }
}

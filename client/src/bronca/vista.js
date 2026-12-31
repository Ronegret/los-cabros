// Un cabro de la arena en pantalla: como la Vista del duelo, con alturas, borde, caída y baile. Los que aún no tienen dibujos salen en silueta de su color.
import { LUCHADOR, provisional } from '../../../shared/bronca/datos.js';
import { ANIM } from '../lucha/anim.js';
import { Vista } from '../lucha/vista.js';
import { mueve } from '../lucha/movimiento.js';
import { COLOR } from '../comun.js';

const lim = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k, num = c => parseInt(c.slice(1), 16);
const cuerpo = c => LUCHADOR[c].cuerpo, oscuro = (c, k) => ((c >> 16 & 255) * k << 16) | ((c >> 8 & 255) * k << 8) | (c & 255) * k;
// Baile del que gana: [clip, fotograma, mira al revés]. Un paso por golpe de música. Los nuevos se añaden aquí
const BAILE = {
  rodrigo: [['baile', 0], ['baile', 1], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2], ['agachado', 0], ['baile', 3], ['baile', 2, 1]],
  charles: [['baile', 0], ['baile', 1], ['baile', 0, 1], ['baile', 1, 1], ['barrigazo', 1], ['patadagiro', 0], ['agachado', 0], ['baile', 1]],
  carreno: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['baile', 0, 1], ['baile', 1, 1], ['selfi', 1], ['agachado', 0]],
  isa: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['zarpazoalto', 1], ['agachado', 1], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2, 1], ['baile', 3, 1]],
  tono: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['soplahumo', 3], ['agachado', 0], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2, 1], ['baile', 3, 1]],
  migue: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['zapateado', 0], ['zapateado', 1], ['zapateado', 2], ['zapateado', 1], ['baile', 0, 1], ['baile', 1, 1], ['vueltacapa', 1], ['taconazo', 1]],
  luis: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['pose', 1], ['pose', 2], ['baile', 0, 1], ['baile', 1, 1], ['chupito', 1], ['agachado', 0]],
  vegano: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['zanahoria', 1], ['agachado', 0], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2, 1], ['baile', 3, 1]],
  sammy: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['pasito', 0], ['pasito', 1], ['girosalsa', 0], ['girosalsa', 1], ['girosalsa', 2], ['baile', 0, 1], ['baile', 1, 1], ['azucar', 1]],
  jano: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['remate', 1], ['saque', 1], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2, 1], ['baile', 3, 1]],
  polonio: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['caderazo', 1], ['salsa', 1], ['salsa', 2], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2, 1], ['baile', 3, 1]],
  peter: [['baile', 0], ['baile', 1], ['baile', 2], ['baile', 3], ['cremallera', 1], ['agachado', 0], ['baile', 0, 1], ['baile', 1, 1], ['baile', 2, 1], ['baile', 3, 1]],
}, PASO = 60 / 138, ENTRA = 50; // un paso de baile dura un golpe de música; tics que tarda cada uno en llegar a su sitio


export class VistaBronca extends Vista {
  constructor(g, i, c, ropa = 0) {
    super(g, i, cuerpo(c)); this.ropa = ropa; if (ropa) this.im.setPipeline('ropa').setTint(ropa); this.cu = this.id; this.id = c; this.prov = provisional(c); this.col = num(COLOR[c]); this.sil = this.prov ? oscuro(this.col, 0.62) : 0; this.som.setScale(1); this.gira = 0; this.face = 1;
    const negro = c === 'tono'; if (this.prov || negro) this.borde = [[-1.6, 0], [1.6, 0], [0, -1.8], [0, 1.2]].map(([x, y]) => Object.assign(g.add.image(0, 0, this.im.texture.key, 'reposo0').setTintFill(negro && !this.prov ? 0xc4d2e2 : 0x1c0d10).setDepth(19.9 + i * 0.1), { x0: x, y0: y }));
    this.pre = g.add.image(0, 0, this.im.texture.key, 'reposo0').setVisible(false); if (ropa) this.pre.setPipeline('ropa').setTint(ropa); this.mez = 0; this.vuelta = 0;
    this.K = this.A.clips.aire3.f[0]; this.manos = -this.K[7] * 100 / this.A.alto; // alto de las manos al colgarse
  }
  foto(c, n) { const C = this.A.clips[c], k = c + (n = Math.min(n, C.f.length - 1)); if (this.fot === k) return; if (this.fot && this.pre && !(this.liso && C.f.length > 7 && this.fot.startsWith(c))) { this.pre.setTexture(this.im.texture.key, this.im.frame.name).setOrigin(this.im.originX, this.im.originY); this.mez = 1; } this.fot = k; const a = C.f[n], t = `l_${this.cu}_${a[8]}`, x = a[4] / a[2], y = a[5] / a[3]; this.br = this.cu === 'tono' ? (a.length > 9 ? [a[9] * this.q, a[10] * this.q] : 0) : undefined; this.pa = c === 'lleva' || c === 'llevanda' || c === 'tira' && !n ? [a[6] * this.q, a[7] * this.q] : null; this.im.setTexture(t, k).setOrigin(x, y); this.borde?.forEach(b => b.setTexture(t, k).setOrigin(x, y)); }
  ve(on) { this.mez = 0; this.pre.setVisible(false); this.im.setVisible(on); this.som.setVisible(on); this.borde?.forEach(b => b.setVisible(on)); this.tag?.setVisible(on); }

  // Con cinco y mala conexión las correcciones son grandes: se deslizan hasta 420 px y solo a partir de ahí el muñeco salta de golpe
  toma(f, corrige) {
    if (!corrige) { super.toma(f); return; } const x = f.x / 100, y = -f.y / 100, dx = this.b.x - x, dy = this.b.y - y; this.off.x += dx; this.off.y += dy; this.a.x -= dx; this.a.y -= dy; this.b.x = x; this.b.y = y;
    if (this.fuera || Math.hypot(this.off.x, this.off.y) > 420) this.off.x = this.off.y = 0;
  }

  // suelo: alto del suelo que tiene debajo, o null si debajo hay vacío
  dibuja(s, f, suelo, k, dt) {
    // Lo que corrige el online se reparte: cuanto más lejos, más deprisa, pero nunca a más de 1.800 px por segundo
    const l = Math.hypot(this.off.x, this.off.y), m = l > 0.1 ? Math.min(1 - Math.exp(-dt * 11), dt * 1800 / l) : 1, x0 = this.x; this.t += dt; this.off.x -= this.off.x * m; this.off.y -= this.off.y * m; const fuera = !this.suelto && (f.e === 'ko' || f.e === 'fuera'); if (fuera !== this.fuera) { this.fuera = fuera; this.ve(!fuera); } if (fuera) return;
    if (!this.suelto) { this.x = lerp(this.a.x, this.b.x, k) + this.off.x; this.y = lerp(this.a.y, this.b.y, k) + this.off.y; if (this.face !== f.f) { this.face = f.f; this.vuelta = 1; }
      if (s.fase === 'intro' && s.ft < ENTRA) this.x -= f.f * (1 - (s.ft + k) / ENTRA) * Math.min(105, (this.A.clips.anda.z || 90) * 1.05); } // cada uno llega andando a su sitio
    this.sq *= Math.exp(-dt * 13); const o = this.orden; let dx = 0, dy = 0, ang = this.ang, cara = this.face; this.dy = 0; this.cambia = 0;
    if (o) { o.t += dt; const C = this.A.clips[o.c]; if (!C.l && o.t > o.d + 0.12) this.orden = null; else this.pon(o.c, C.l ? o.t / C.d : o.t / o.d); }
    if (!this.orden) this.estado(s, f, null, Math.abs(this.x - x0));
    if (this.cambia) cara = -cara; dy += this.dy;
    // Quien sale muy fuerte va dando vueltas sobre la barriga
    const v = Math.hypot(f.vx, f.vy); if (f.e === 'vuela' && !this.suelto && f.hs <= 0 && v > 1150) this.gira += dt * Math.min(16, v / 110) * (f.vx < 0 ? -1 : 1); else this.gira = f.e === 'vuela' && f.hs <= 0 ? this.gira * Math.exp(-dt * 7) : 0;
    if (this.gira) { ang += this.gira; dx += Math.sin(this.gira) * 48; dy += Math.cos(this.gira) * 48 - 48; }
    // Movimiento por encima de los dibujos (el mismo que en el duelo): coge impulso, se estira al pegar, se dobla al recibir y respira
    const M = mueve(this, f, f.e === 'golpe' ? LUCHADOR[f.c].golpes[f.m] : null, this.face, dt); this.vuelta *= Math.exp(-dt * 20); const sq = this.sq, gx = 1 - this.vuelta * 0.4; ang += M.a; dx += M.x; dy += M.y; this.fre = (this.fre || 0) + ((this.frena || 0) - (this.fre || 0)) * (1 - Math.exp(-dt * 26)); if (this.fre > 0.01) ang -= 0.2 * this.fre * cara;
    const T = f.hs > 0 && ['dano', 'vuela', 'guarda'].includes(f.e) && !this.suelto ? (Math.floor(this.t * 60) % 2 ? 1 : -1) * Math.min(4.5, 1 + f.hs * 0.25) : f.ca > 4 && f.e === 'golpe' ? Math.sin(this.t * 90) * Math.min(1.8, f.ca / 28) : 0, K = this.k;
    this.im.setPosition(this.x + T + dx, this.y + dy).setScale(K * cara * (1 + sq) * gx * M.sx, K * (1 - sq) * M.sy).setRotation(ang);
    const luz = this.luz > 0 || (f.ca > 8 && f.e === 'golpe' && Math.floor(this.t * 14) % 2), c = luz ? 0xffffff : this.prov ? this.sil : f.rap > 0 && Math.floor(this.t * 12) % 2 ? 0xc8e4ff : f.fue > 0 && Math.floor(this.t * 8) % 2 ? 0xffc9a0 : 0xffffff, modo = luz || this.prov ? 1 : 0; if (this.luz > 0) this.luz -= dt;
    if (this.tin !== c || this.modo !== modo) { this.tin = c; this.modo = modo; this.im.clearTint(); if (modo) this.im.setTintFill(c); else if (this.ropa) this.im.setTint(this.ropa); else if (c !== 0xffffff) this.im.setTint(c); }
    const al = this.apagado ? 0 : f.inv > 14 && ['salto', 'quieto', 'anda', 'corre', 'baja'].includes(f.e) && Math.floor(this.t * 14) % 2 ? 0.55 : 1; this.im.setAlpha(al);
    this.borde?.forEach(b => b.setDepth(this.im.depth - 0.005).setPosition(this.im.x + b.x0, this.im.y + b.y0).setScale(this.im.scaleX, this.im.scaleY).setRotation(ang).setAlpha(al));
    // El dibujo anterior se deshace debajo del nuevo: el paso de uno a otro no da saltos
    if (this.mez > 0) { this.mez -= dt / 0.085; const p = this.pre; if (this.mez <= 0) p.setVisible(false); else { p.setVisible(true).setPosition(this.im.x, this.im.y).setScale(this.im.scaleX, this.im.scaleY).setRotation(ang).setDepth(this.im.depth - 0.004).setAlpha(al * this.mez * 0.85); if (modo) p.setTintFill(c); else if (this.ropa) p.setTint(this.ropa); else p.clearTint(); } }
    if (suelo === null || this.apagado || f.e === 'cuelga' || f.e === 'trepa') this.som.setAlpha(0); else { const h = Math.min(1, Math.max(0, -this.y - suelo) / 260); this.som.setPosition(this.x, 1 - suelo).setScale((f.e === 'tirado' ? 1.5 : 1) * (1 - h * 0.5), 1 - h * 0.5).setAlpha(1 - h * 0.6); }
    if (this.tag) this.tag.setPosition(this.x, this.y - 112 - (f.lo ? this.carga || 0 : 0));
  }
  estado(s, f, r, d) {
    const D = this.A.clips;
    if (s.fase === 'intro' && f.e === 'quieto') { const t = s.ft - ENTRA; if (t < 0) { this.paso += Math.min(d, 12) / (D.anda.z || 90); this.pon('anda', this.paso); } else if (t < 42) this.pon('burla', t / 42); else this.pon('cubre', 1); return; }
    // Entre golpe y golpe, o al caer corriendo, el motor pasa un tic por la guardia: se aguanta el último dibujo para que no parpadee
    if (f.e === 'quieto' && f.t < 2 && this.fot && ['golpe', 'aterriza', 'rueda'].includes(this.ea)) return; this.ea = f.e;
    if (f.lo && this.encima && D.lleva && (f.e === 'quieto' || f.e === 'salto')) { this.foto('lleva', 0); return; } // barriles y cajas, por encima de la cabeza
    // Los pies van con el suelo: el paso avanza lo que avanza el cabro. Si aún resbala hacia el otro lado, o acaba de soltar, clava los talones
    const v = f.vx * f.f, sp = Math.abs(f.vx); this.frena = 0; if (f.e !== 'anda' && f.e !== 'corre') this.andaba = '';
    if ((f.e === 'anda' || f.e === 'corre') && v < -110 || f.e === 'quieto' && sp > 130 && s.fase === 'lucha') { this.frena = Math.min(1, sp / 520); this.cambia = v < 0 ? 1 : 0; this.pon(D.frenazo ? 'frenazo' : 'atras', 0); this.ex = 'quieto'; this.andaba = ''; return; }
    switch (f.e) {
      case 'anda': case 'corre': { // cargando con algo grande, manos en alto (llevanda), a cuatro ciclos por segundo como mucho
        const c = f.lo && this.encima && D.llevanda ? 'llevanda' : f.e === 'corre' || sp > 400 || f.t < 10 ? 'dash' : 'anda'; if (this.andaba !== c && D[c].ph) this.paso = c === 'anda' ? 0.1 : D[c].ph[1]; // arranca con el pie ya apoyado, no en mitad de la zancada
        this.andaba = c;
        this.paso += c === 'llevanda' ? -d / Math.max(D.llevanda.z, sp * 0.144) : d / (D[c].z || (c === 'dash' ? 118 : 74)); this.pon(c, this.paso); this.ex = 'quieto'; break; }
      case 'cubre': if (f.b & 8) this.pon('cubrebajo', 0); else this.pon('cubre', 1); break;
      case 'guarda': if (f.b & 8) this.pon('cubrebajo', 0); else this.pon('cubregolpe', f.hs > 0 ? 0 : 0.4 + 0.6 * f.t / Math.max(1, f.st)); break;
      case 'golpe': { const g = LUCHADOR[f.c].golpes[f.m]; if (f.m === 'super' && s.pausa > 0) { this.pon('carga', this.t / D.carga.d * 1.6); break; } this.fase(f.sin && g.clip === 'pesazo' ? 'directo' : f.m === 'tira' && D.tira ? 'tira' : g.clip, f.t, Math.max(1, g.i), Math.max(1, g.a), g.r, f.g > 0 && !g.echa); break; }
      case 'cuelga': this.foto('aire3', 0); this.dy = this.y > 40 ? this.manos - 94 : 0; break;
      case 'trepa': if (f.t < 7) { this.foto('aire3', 0); this.dy = (this.manos - 94) * (1 - f.t / 7); } else this.foto('agachado', 0); break;
      case 'baja': this.pon('cubre', 1); break;
      case 'preso': this.pon('dano', 0.4); break;
      case 'quieto': if (s.hecho && s.n - f.ja < 34) { this.jalea(f.jk, (s.n - f.ja) / 34); break; } super.estado(s, f, { e: '', x: 1e9 }, d); break;
      case 'victoria': this.baila(f.t / 60 + this.i * 0.01); break;
      default: super.estado(s, f, { e: '', x: 1e9 }, d);
    }
  }
  viene() { return false; }
  // Los que miran: abuchean con el brazo en alto, saltan pidiendo otra o bailan
  jalea(k, q) { if (k === 3) { this.baila(q * PASO * 2 + this.i * PASO); return; } if (k === 1) { this.pon(this.A.clips.tira ? 'tira' : 'burla', Math.min(0.99, q * 1.6)); return; } this.foto('victoria', 1); this.dy = -Math.abs(Math.sin(q * Math.PI * 2)) * 24; }
  // Baile del ganador: un paso por golpe, con bote y achate
  baila(t) {
    const B = BAILE[this.cu], n = Math.floor(t / PASO), q = t / PASO - n, [c, k, r] = B ? B[n % B.length] : [n % 2 ? 'victoria' : 'carga', 0, n % 4 > 1]; if (!this.A.clips[c]) { this.pon('victoria', t); return; }
    this.foto(c, k); this.cambia = r ? 1 : 0; this.dy = c === 'agachado' ? 0 : -Math.sin(Math.min(1, q * 1.5) * Math.PI) * 13; this.sq = q < 0.2 ? 0.1 * (1 - q * 5) : 0;
  }
}

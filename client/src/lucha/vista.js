// Un luchador en pantalla: convierte el estado del motor en el fotograma que toca. No guarda reglas.
import { CABROS } from '../../../shared/lucha/golpes.js';
import { meta } from '../../../shared/lucha/motor.js';
import { baila } from './cabrotiti.js';
import { ANIM } from './anim.js';
import { mueve } from './movimiento.js';

const lim = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k;
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
// El dibujo del ciclo más cercano a la fase q: no van a intervalos iguales, sino según dónde pisa el pie
const cerca = (P, q) => { let m = 0, d = 9; for (let i = 0; i < P.length; i++) { const e = Math.abs(P[i] % 1 - q), r = Math.min(e, 1 - e); if (r < d) { d = r; m = i; } } return m; };
const SUELTO = { anda: 1, golpe: 1, dano: 1, vuela: 1, tirado: 1, levanta: 1, mareo: 1, preso: 1, agarra: 1 }; // con algo en la mano, lo demás se hace con los brazos en alto
const SIGUE = { golpe: 1, aterriza: 1, rueda: 1 };
const QUIETOS = new Set(['baile', 'derrama', 'victoria']); // clips que dan vueltas, pero en las escenas se piden por postura y ahí se quedan
export class Vista {
  constructor(g, i, id) {
    this.g = g; this.i = i; this.id = id; const A = this.A = ANIM[id], T = [...Array(A.hojas)].map((_, h) => g.textures.get(`l_${id}_${h}`)), q = this.q = T[0].source[0].width / A.w;
    for (const c in A.clips) A.clips[c].f.forEach((f, n) => T[f[8]].has(c + n) || T[f[8]].add(c + n, 0, f[0] * q, f[1] * q, f[2] * q, f[3] * q));
    this.k = 100 / A.alto / q; this.q = q; this.som = g.add.ellipse(0, 0, 64, 13, 0x120a10, 0.42).setDepth(16.5); this.im = g.add.image(0, 0, `l_${id}_${A.clips.reposo.f[0][8]}`, 'reposo0').setDepth(20 + i * 0.1);
    this.a = { x: 0, y: 0 }; this.b = { x: 0, y: 0 }; this.off = { x: 0, y: 0 }; this.x = this.y = 0; this.face = i ? -1 : 1; this.paso = 0; this.t = i * 0.4; this.luz = 0; this.sq = 0; this.ang = 0; this.bajo = false; this.orden = null; this.giro = 1; this.bote = 0; this.fijo = 0;
  }
  // Fotograma n del clip c
  foto(c, n) { const k = c + n; if (this.fot === k) return; if (this.fot && !(this.liso && this.A.clips[c].f.length > 7 && this.fot.startsWith(c))) this.rastro(); this.fot = k; const a = this.A.clips[c].f[n]; this.br = this.id === 'tono' ? (a.length > 9 ? [a[9] * this.q, a[10] * this.q] : 0) : undefined; this.pa = c === 'lleva' || c === 'llevanda' || c === 'tira' && !n ? [a[6] * this.q, a[7] * this.q] : null; this.cen = this.pa && this.A.clips[c].cen; this.im.setTexture(`l_${this.id}_${a[8]}`, k).setOrigin(a[4] / a[2], a[5] / a[3]); }
  // El dibujo anterior se apaga en tres o cuatro fotogramas detrás del nuevo: el ojo une los dos y no se ve el salto
  rastro() {
    const i = this.im; if (this.suelto || calma) return; if (!this.ant) { this.ant = this.g.add.image(0, 0, i.texture.key, i.frame.name).setVisible(false); i.once('destroy', () => this.ant.destroy()); }
    this.ant.setTexture(i.texture.key, i.frame.name).setOrigin(i.originX, i.originY).setPosition(i.x, i.y).setScale(i.scaleX, i.scaleY).setRotation(i.rotation).setDepth(i.depth - 0.05).setAlpha(this.va = 0.5).setVisible(true);
  }
  pon(c, q) { const C = this.A.clips[c], n = C.f.length; this.liso = C.l; this.foto(c, C.ph ? cerca(C.ph, ((q % 1) + 1) % 1) : C.l ? Math.floor((((q % 1) + 1) % 1) * n) : lim(Math.floor(q * n), 0, n - 1)); }
  // Clips de golpe: tienen contados los fotogramas de preparar, dar y recoger, y cada tramo dura lo que diga el motor
  // Un golpe por tramos: coger impulso, dar y recoger. Al recoger, el dibujo del golpe aguanta un momento (se nota el peso) y, con sitio, se acaba ya en guardia
  fase(c, t, i, a, r, suelo) {
    const C = this.A.clips[c]; if (!C.p) { this.pon(c, t / (i + a + r)); return; } const [p, d, z] = C.p;
    if (t < i) { this.foto(c, Math.min(p - 1, Math.floor(t / i * p))); return; } t -= i; if (t < a) { this.foto(c, p + Math.min(d - 1, Math.floor(t / a * d))); return; } t -= a;
    const queda = Math.min(5, Math.floor(r * 0.22)), alto = suelo && r > 13 ? Math.round(r * 0.18) : 0; if (t < queda) this.foto(c, p + d - 1); else if (t >= r - alto) this.foto('reposo', 0); else this.foto(c, p + d + Math.min(z - 1, Math.floor((t - queda) / Math.max(1, r - queda - alto) * z)));
  }
  // El espectáculo del súper manda sobre el motor mientras dura
  clip(c, ms) { if (c && !this.suelto) return; this.orden = c && this.A.clips[c] ? { c, t: 0, d: ms ? ms / 1000 : this.A.clips[c].d } : null; }
  tumba(on) { this.ang = on ? -1.3 * this.face : 0; }
  // Lo que ha dicho el motor en este tic. corrige: el rebobinado ha movido el muñeco y se disimula deslizándolo
  toma(f, corrige) {
    const x = f.x / 100, y = -f.y / 100;
    if (corrige) { const dx = this.b.x - x, dy = this.b.y - y; this.off.x += dx; this.off.y += dy; this.a.x -= dx; this.a.y -= dy; if (Math.hypot(this.off.x, this.off.y) > 380) this.off.x = this.off.y = 0; } else { this.a.x = this.b.x; this.a.y = this.b.y; }
    this.b.x = x; this.b.y = y;
  }
  salta(f) { this.a.x = this.b.x = f.x / 100; this.a.y = this.b.y = -f.y / 100; this.off.x = this.off.y = this.fijo = 0; }

  dibuja(s, f, r, k, dt) {
    // Lo que corrige el online se reparte: cuanto más lejos, más deprisa, pero nunca a más de 1.800 px por segundo
    const l = Math.hypot(this.off.x, this.off.y), m = l > 0.1 ? Math.min(1 - Math.exp(-dt * 13), dt * 1800 / l) : 1, x0 = this.x; this.t += dt; this.off.x -= this.off.x * m; this.off.y -= this.off.y * m;
    if (!this.suelto) { this.x = lerp(this.a.x, this.b.x, k) + this.off.x + this.fijo; this.y = Math.min(0, lerp(this.a.y, this.b.y, k) + this.off.y); this.face = f.f; }
    this.sq *= Math.exp(-dt * 13); this.giro = 1; this.bote = 0; if (this.tb && f.e !== 'victoria') { this.tb = 0; this.ang = 0; } const o = this.orden;
    if (o) { o.t += dt; const C = this.A.clips[o.c]; if (!C.l && o.t > o.d + 0.12) this.orden = null; else this.pon(o.c, C.l && !(o.d > 900 && QUIETOS.has(o.c)) ? o.t / C.d : o.t / o.d); }
    if (!this.orden) { if (f.e === 'victoria' && f.vic >= meta(s)) baila(this, this.tb = (this.tb || 0) + dt); else this.estado(s, f, r, Math.abs(this.x - x0)); }
    // Temblor del que recibe mientras dura el parón
    const T = f.hs > 0 && ['dano', 'vuela', 'guarda'].includes(f.e) && !this.suelto ? (Math.floor(this.t * 60) % 2 ? 1 : -1) * Math.min(3.2, 1 + f.hs * 0.22) : 0, K = this.k;
    const M = mueve(this, f, f.e === 'golpe' ? CABROS[f.c]?.golpes?.[f.m] : null, this.face, dt);
    this.im.setPosition(this.x + T + M.x, this.y - this.bote + M.y).setScale(K * this.face * this.giro * (1 + this.sq) * M.sx, K * (1 - this.sq) * M.sy).setRotation(this.ang + M.a);
    if (this.luz > 0) { this.luz -= dt; this.im.setTintFill(0xffffff); this.tin = 1; } else { const c = f.rap > 0 && Math.floor(this.t * 12) % 2 ? 0xc8e4ff : this.frio && this.gemelo ? 0xb4c4ff : 0xffffff; if (this.tin !== c) { this.tin = c; this.im.clearTint(); if (c !== 0xffffff) this.im.setTint(c); } }
    if (this.va > 0) { this.va -= dt * 7.5; if (this.va > 0 && !this.suelto) this.ant.setAlpha(this.va); else { this.va = 0; this.ant.setVisible(false); } }
    const h = Math.min(1, -this.y / 260); this.som.setPosition(this.x, 1).setScale((f.e === 'tirado' ? 1.5 : 1) * (1 - h * 0.5), 1 - h * 0.5).setAlpha(1 - h * 0.6);
  }
  // Va por el reloj de la vista, que también corre en la arena y en la aventura. Un dibujo suelto encima de la guardia: el frenazo al dejar de correr, el empujón del ¡QUITA!
  gesto(c, s) { if (this.A.clips[c]) { this.gc = c; this.gd = s; this.gt = this.t + s; } }
  // De pie, andar y subir los brazos no se alternan más deprisa de lo que ve el ojo: cada postura aguanta un mínimo. Los golpes no esperan nunca
  suave(q) { if (q !== this.bl && this.bl && this.t - this.bt < 0.09 && this.t >= this.bt) return this.bl; if (q !== this.bl) { this.bl = q; this.bt = this.t; } return q; }
  estado(s, f, r, d) {
    const D = this.A.clips; if (f.e !== 'quieto' && f.e !== 'anda') this.bl = null;
    if (s.fase === 'intro' && s.ronda === 1 && f.e === 'quieto' && s.ft < 104) { this.pon('burla', s.ft / 104); return; }
    if (f.e === 'quieto' && (this.ex === 'corre' || this.ex === 'dash')) this.gesto('frenazo', 0.13); this.ez = this.ex; this.ex = f.e;
    if (f.e === 'quieto' && f.t < 2 && this.fot && SIGUE[this.ez]) { this.ex = this.ez; return; } // entre dos golpes seguidos no se cuela un dibujo de guardia
    if (this.gt > this.t && f.e === 'quieto') { this.pon(this.gc, 1 - (this.gt - this.t) / this.gd); return; } this.gt = 0;
    if (f.ob && D.lleva && !SUELTO[f.e]) { this.foto('lleva', 0); return; }
    switch (f.e) {
      case 'anda': { // hacia atrás, el mismo andar al revés: el pie que apoya no resbala. Cargando con algo, con las manos en alto (llevanda)
        const at = f.vx * f.f < 0, D2 = f.ob && D.llevanda ? D.llevanda : D.anda, ob = D2 !== D.anda, rv = ob && !D2.ad; /* el ciclo cosido va hacia atrás; el dibujado, no */ if (this.ez !== 'anda' && D.anda.ph) this.paso = rv ? 0 : at ? 0.45 : 0.1; this.paso += (at === rv ? d : -d) / (D2.z || 74);
        this.libre(ob ? 'llevanda' : this.suave(at && this.alerta(s, f, r) ? 'cubre' : 'anda')); break; }
      case 'cubre': if (this.viene(s, f, r)) this.pon('cubrebajo', 0); else this.pon('agachado', f.t / 5); break;
      case 'corre': case 'dash': if (this.ez !== 'corre' && this.ez !== 'dash') this.paso = D.dash.ph ? D.dash.ph[2] - 0.02 : 0; /* arranca empujando con el pie de detrás */ this.paso += d / (D.dash.z || 118); this.pon('dash', this.paso); break;
      case 'rueda': this.pon('rueda', f.t / 28); break;
      case 'atras': this.pon('atras', f.t / 18); break;
      case 'salto': if (f.sa && f.t < 20) this.pon('doble', f.t / 20); else if (f.da && f.t < 11) this.pon('impulso', f.t / 11); else this.pon('salto', 0.5 - f.vy / 2700); break;
      case 'aterriza': this.pon('aterriza', f.t / Math.max(4, f.st)); break;
      case 'golpe': { const g = CABROS[f.c].golpes[f.m]; if (f.m === 'super' && s.pausa > 0) { this.pon('carga', this.t / D.carga.d * 1.6); break; } this.fase(f.sin && g.clip === 'pesazo' ? 'directo' : f.m === 'tira' && D.tira ? 'tira' : g.clip, f.t, Math.max(1, g.i), Math.max(1, g.a), g.r, f.y === 0 && !g.echa); break; }
      case 'dano': this.pon(this.bajo ? 'danobajo' : D[this.donde] ? this.donde : 'dano', f.hs > 0 ? 0.2 : 0.3 + 0.7 * f.t / Math.max(1, f.st)); break;
      case 'mareo': this.pon('mareo', this.t / D.mareo.d); break;
      case 'guarda': if (f.b & 8 && f.y === 0) this.pon('cubrebajo', 0); else this.pon('cubregolpe', f.hs > 0 ? 0 : 0.4 + 0.6 * f.t / Math.max(1, f.st)); break;
      case 'preso': this.pon('dano', 0.4); break;
      case 'vuela': this.pon('vuela', f.hs > 0 ? 0.05 : 0.5 - f.vy / 2600); break;
      case 'tirado': this.pon('tirado', f.t / 8); break;
      case 'levanta': if (f.t < 3) this.pon('tirado', 1); else this.pon('levanta', f.t / 13); break;
      case 'victoria': this.pon('victoria', this.t / D.victoria.d); break;
      case 'quieto': this.libre(this.suave(this.alerta(s, f, r) ? 'cubre' : 'reposo')); break;
      default: this.pon('reposo', this.t / D.reposo.d);
    }
  }
  libre(q) { if (q === 'cubre') this.pon('cubre', 1); else this.pon(q, q === 'anda' || q === 'llevanda' ? this.paso : this.t / this.A.clips.reposo.d); }
  // Si viene un golpe y se está yendo hacia atrás, sube los brazos antes de que llegue
  alerta(s, f, r) { return !!(f.b & (f.f > 0 ? 1 : 2)) && this.viene(s, f, r); }
  viene(s, f, r) { return (r.e === 'golpe' && !['trago', 'burla'].includes(r.m) && Math.abs(r.x - f.x) < 14000) || s.pr.some(p => p.p !== f.i && p.on && Math.abs(p.x - f.x) < 14000) || s.cs.some(p => p.e === 3 && p.p !== f.i && Math.abs(p.x - f.x) < 14000); }
}

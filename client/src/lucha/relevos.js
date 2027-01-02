// Parejas en pantalla: qué dibujo le toca a cada uno, el que se va, el que entra a ayudar y los aros del suelo.
// Se mira el estado y no los sucesos: así acierta también al rebobinar o al reconectar.
import { Vista } from './vista.js';

const ARO = [0xffc02e, 0x5ac8ff];
// Con el mismo cabro en los dos lados hay que saber quién es quién de un vistazo: el mío en dorado y el rival en azul
export class Aros {
  constructor(g) { this.g = g; const yo = Math.max(0, g.ses.lado); this.A = [0, 1].map(i => g.add.ellipse(0, 2, 70, 15).setStrokeStyle(4, ARO[i === yo ? 0 : 1], 0.9).setDepth(16.6)); }
  dibuja(s) { const g = this.g; this.A.forEach((a, i) => { const v = g.v[i], q = Math.min(1, -v.y / 260); a.setVisible(!s.acto && !g.escena).setPosition(v.x, 2).setScale(1 - q * 0.4); }); }
}
export class Relevos {
  constructor(g, s) {
    this.g = g; this.sale = []; this.ay = [null, null];
    this.todos = s.a.map((f, i) => { const o = { [f.c]: g.v[i] }, E = s.eq[i]; for (const c of [E.c, E.z?.c]) if (c && !o[c]) o[c] = new Vista(g, i, c); for (const v of Object.values(o)) { v.frio = i === 1; v.gemelo = 1; this.ve(v, v === g.v[i]); } return o; });
  }
  ve(v, si) { v.im.setVisible(si); v.som.setVisible(si); if (!si) { v.va = 0; v.ant?.setVisible(false); v.luz = 0; } v.fuera = !si; }
  libre(v) { this.sale = this.sale.filter(o => o.v !== v); v.im.setAlpha(1); this.ve(v, true); v.orden = null; v.ang = 0; v.suelto = false; }
  // Tras cada tic o rebobinado
  toma(s, corrige) {
    const g = this.g; s.a.forEach((f, i) => {
      const a = g.v[i]; if (a.id !== f.c) { const v = this.todos[i][f.c]; if (this.ay[i] === v) this.ay[i] = null; const cae = s.eq[i].hp <= 0; this.libre(v); v.salta(f); v.t = 0; g.v[i] = v; if (g.extra?.m?.[i]) g.extra.m[i].v = v; this.sale.push({ v: a, t: 0, cae, f: { ...f, ...(cae ? { e: 'tirado', t: 60, vx: 0, vy: 0, y: 0 } : { e: 'salto', t: 30, vx: -f.f * 900, vy: 900, y: 100 }), x: a.x * 100, c: a.id, hs: 0, sa: 0, da: 0, rap: 0 } }); if (cae) a.salta(this.sale.at(-1).f); }
      const A = s.ay[i], v = this.ay[i]; if (A && !v) { const n = this.ay[i] = this.todos[i][A.c]; this.libre(n); n.salta(A); } else if (A) { if (corrige) v.toma(A, true); else v.toma(A); } else if (v) { this.ay[i] = null; this.ve(v, false); }
    });
  }
  dibuja(s, k, dt) {
    const g = this.g; this.ay.forEach((v, i) => { const A = s.ay[i]; if (v && A) v.dibuja(s, A, s.a[1 - i], k, dt); });
    for (const o of this.sale) { // el que se va salta hacia atrás; el que ha caído se queda un momento y se apaga
      o.t += dt; const f = o.f, n = dt * 60; if (!o.cae) { f.x += f.vx * n; f.y = Math.max(0, f.y + f.vy * n); f.vy -= 56 * n; } f.t += n; o.v.a.x = o.v.b.x = f.x / 100; o.v.a.y = o.v.b.y = -f.y / 100;
      o.v.dibuja(s, f, s.a[1 - o.v.i], 1, dt); const q = o.cae ? 1 - (o.t - 0.5) / 0.5 : 1 - (o.t - 0.32) / 0.12; o.v.im.setAlpha(Math.max(0, Math.min(1, q))); if (q <= 0) { o.fin = 1; this.ve(o.v, false); o.v.im.setAlpha(1); }
    }
    this.sale = this.sale.filter(o => !o.fin);
  }
}

// Lo que se ve de Toño y los nueve en la arena: lo del duelo (lucha/nueve/index.js) con alturas y con más de dos. Las reglas, en shared/bronca/propios.js
import { Extras, TIROS } from '../lucha/nueve/index.js';
import { COMPAS, enCompas } from '../../../shared/bronca/propios.js';
import { tiroDe, provisional } from '../../../shared/bronca/datos.js';
import { PODERES } from '../espectaculo.js';
import { sfx } from '../audio.js';
// Los que el duelo coloca siempre en el suelo del bar: aquí suben a la tabla en la que estén
const PIE = { onda: 13, gordo: 20, azucar: 22, naranja: 14, negro: 14, pasta: 12 }, NUBE = [[-66, -44, 88, 18], [2, -66, 104, 18], [66, -42, 92, 18], [-32, -18, 58, 22], [46, -16, 54, 22]];
export class ExtrasBronca extends Extras {
  constructor(g) {
    super(g); this.nubes = new Map(); this.tose = new Set(); if (!this.on) return; this.pulso.forEach((p, i) => { if (p && provisional(g.v[i].id)) { p.destroy(); this.pulso[i] = null; } });
    const yo = g.ses.lado, isa = yo >= 0 && g.v.some((v, i) => i !== yo && v.id === 'isa' && !provisional('isa')); if (isa && !this.velo) { this.velo = g.X.ui.add.graphics().setVisible(false); this.zarpa = [0, 1].map(k => g.X.ui.add.image(0, 0, 'o_isa_zarpa').setOrigin(0.5, 1).setFlipX(!!k).setVisible(false)); }
  }
  paso(s, dt = 0) {
    super.paso(s); this.humo(s, dt); if (!this.on) return;
    this.pulso.forEach((p, i) => { if (!p) return; const f = s.a[i], v = this.m[i].v, bien = f.tq > 0 || enCompas(s.n), q = s.n % COMPAS / COMPAS; p.setVisible(!this.g.aparte && f.g > 0 && !v.suelto && s.fase === 'lucha' && !s.acto).setPosition(v.x, v.y + 2).setScale(bien ? 1.12 : 0.62 + q * 0.45); });
  }
  tiro(p, o, s) { super.tiro(p, o, s); const r = PIE[p.k]; if (r && !(['naranja', 'negro'].includes(p.k) && p.u !== 9) && !(p.k === 'pasta' && p.q !== 4)) o.i.y -= p.y / 100 - r; }
  suceso(e, v, x, y) { if (e.t === 'charco') { this.g.X.humo(x, y - 4, 26, 0xd8fff0); sfx('bounce', 0.7, 0.5); return true; } return super.suceso(e, v, x, y); }
  golpe(e, v) {
    if (provisional(v.id)) return; if (e.k !== 'chispa') { super.golpe(e, v); return; }
    const s = this.g.ses.s; s.a.forEach((r, i) => { if (r.par > 0 && r.pd === v.i) for (let j = 0; j < 2; j++) this.g.X.rayo(v.x + v.face * 26, v.y - 60, this.g.v[i].x, this.g.v[i].y - 40 - j * 24, 4, PODERES.carreno.s); }); sfx('beam', 1.3, 0.6);
  }
  // El humo de Toño: bolas de cómic donde lo ha soltado. Con más de dos la arena no se queda a oscuras
  humo(s, dt) {
    const X = this.g.X, t = this.g.now, hay = new Set(); for (const p of s.pr) {
      if (p.k !== 'humo') continue; hay.add(p.id); let N = this.nubes.get(p.id); if (!N) this.nubes.set(p.id, N = { k: 0, B: NUBE.map(([x, y, r, d], i) => ({ c: X.obj('tono_humo', 0, 0, 10).setDepth(d).setFlipX(!!(i % 2)), x, y, r, i })) });
      N.k = Math.min(1, N.k + dt * 5); const q = N.k * Math.min(1, (tiroDe(p).vida - p.t) / 24); for (const b of N.B) b.c.setPosition(p.x / 100 + b.x * (0.4 + 0.6 * N.k) + Math.sin(t * 1.3 + b.i * 2) * 5, -p.y / 100 + b.y + Math.sin(t * 1.7 + b.i) * 4).setScale(Math.max(0.01, b.r / 220 * q)).setAlpha(b.c.depth > 20 ? 0.6 : 0.92).setVisible(!this.g.aparte);
      if (!this.g.aparte) s.a.forEach((f, i) => { const k = `${p.id}|${i}`; if (i !== p.p && !this.tose.has(k) && p.t > 10 && Math.abs(f.x - p.x) < 10500 && f.y - p.y > -3000 && f.y - p.y < 13000) { this.tose.add(k); this.g.rotulo(this.g.v[i].x, this.g.v[i].y - 112, '¡COF, COF!', '#dfe5e4'); } });
    }
    for (const [id, N] of this.nubes) if (!hay.has(id)) { N.B.forEach(b => b.c.destroy()); this.nubes.delete(id); }
  }
}
export { TIROS };

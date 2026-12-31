// Las arenas con láminas de diseño: sus tablas de los lados, lo que se mueve y los avisos. Reglas: shared/bronca/sucesos-mundos.js
import { MUNDOS } from '../../../shared/bronca/mundos.js';
import { AVISA } from '../../../shared/bronca/sucesos.js';
import { ARENA, BAJO, CHISPA, IMAN, PINATA, ROCAS, pinata } from '../../../shared/bronca/sucesos-mundos.js';
import { tablasEn } from '../../../shared/bronca/datos.js';
import { sfx } from '../audio.js';
import { vibra } from '../input.js';
import { lienzo } from './mirador.js';
import { Plantas, dibujaPlantas } from './plantas.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, ROJO = 0xff3a1e, BORDE = 0x240f08;
const bola = (c, col, a, b, r, l = 6) => { c.fillStyle = col; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); if (l) { c.lineWidth = l; c.stroke(); } };
// Cada tabla, a doble tamaño: lo que se pisa está en y=20
const TABLA = {
  club: (c, p, r, w) => { c.fillStyle = '#ff6a7a'; c.beginPath(); c.ellipse(w / 2, 34, w / 2 - 4, 16, 0, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); r('#fff0d0', 40, 29, w - 80, 9, 0); r('#7a4a2f', 30, 48, 14, 212, 5); r('#7a4a2f', w - 44, 48, 14, 212, 5); },
  santiago: (c, p, r, w) => { r('#d8a860', 4, 20, w - 8, 24, 6); r('#e2574a', 12, 44, w - 24, 70, 6); r('#ffd98a', 40, 56, w / 2 - 60, 46, 5); r('#ffd98a', w / 2 + 20, 56, w / 2 - 60, 46, 5); for (let i = 0; i < 7; i++) p(['#ffd23a', '#fff6e0', '#3fc0b0'][i % 3], [[12 + i * (w - 24) / 7, 114], [12 + (i + 1) * (w - 24) / 7, 114], [12 + (i + 0.5) * (w - 24) / 7, 146]], 4); },
  isla: (c, p, r, w) => { r('#7a4a2f', 24, 44, 18, 236, 5); r('#7a4a2f', w - 42, 44, 18, 236, 5); r('#a8723f', 4, 20, w - 8, 28, 6); for (let i = 1; i < 6; i++) r('#8a5a30', i * w / 6 - 3, 22, 6, 24, 0); for (let i = 0; i < 9; i++) p('#4fae4a', [[8 + i * (w - 16) / 9, 46], [8 + (i + 1) * (w - 16) / 9, 46], [8 + (i + 0.5) * (w - 16) / 9, 74 + i % 3 * 8]], 4); },
  neon: (c, p, r, w) => { r('#2a2048', 4, 20, w - 8, 92, 7); r('#ff4fc0', 14, 24, w - 28, 8, 0); c.strokeStyle = '#38e0ff'; c.lineWidth = 6; c.strokeRect(24, 48, w - 48, 48); c.strokeStyle = '#ffe14f'; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(56 + i * (w - 112) / 4, 58); c.lineTo(44 + i * (w - 112) / 4, 72); c.lineTo(66 + i * (w - 112) / 4, 72); c.lineTo(54 + i * (w - 112) / 4, 88); } c.stroke(); c.strokeStyle = '#1c1018'; },
  obra: (c, p, r, w) => { r('#d8433a', 4, 20, w - 8, 14, 5); r('#a82f2a', 14, 34, w - 28, 16, 5); r('#d8433a', 4, 50, w - 8, 14, 5); for (let i = 0; i < 6; i++) bola(c, '#ffb0a0', 34 + i * (w - 68) / 5, 42, 4, 0); },
  templo: (c, p, r, w) => { p('#d9a860', [[4, 20], [w - 4, 20], [w - 26, 84], [26, 84]], 7); r('#f0cf90', 4, 20, w - 8, 16, 5); bola(c, '#3f9ab0', w / 2, 58, 13, 5); for (const q of [0.25, 0.75]) r('#a87838', w * q - 22, 52, 44, 9, 0); },
};
const GRITO = { club: '¡SUBE EL BAJO!', santiago: '¡PIÑATA! ¡DALE!', isla: '¡LLUEVEN ROCAS!', neon: '¡CORTOCIRCUITO!', obra: '¡IMÁN! ¡CÚBRETE!', templo: '¡ARENAS MOVEDIZAS!' };
export const ROTULOS_LUGAR = [['¡QUEMA!', '#ff9a4a'], ['¡CALAMBRE!', '#8ff0ff'], ['¡TRAGADO!', '#ffd98a'], ['¡BIEN DADO!', '#ffe08a'], ['¡AGUANTA!', '#8fdcff']];
export function dibujaLugar(G, esc) {
  const M = MUNDOS[esc]; if (M.grande) dibujaPlantas(G, esc); else tablasEn(esc, 0).slice(1).forEach(([a, b], i) => lienzo(G, `lu_${esc}${i}`, (b - a) / 50, 300, (c, p, r) => TABLA[esc](c, p, r, (b - a) / 50)));
  if (esc === 'santiago') lienzo(G, 'lu_pinata', 260, 260, (c, p, r) => { const E = Array.from({ length: 14 }, (_, i) => [130 + Math.cos(i * Math.PI / 7 - Math.PI / 2) * (i % 2 ? 62 : 118), 134 + Math.sin(i * Math.PI / 7 - Math.PI / 2) * (i % 2 ? 62 : 118)]); p('#ff5a8a', E, 8); bola(c, '#ffd23a', 130, 134, 58, 7); bola(c, '#3fc8c0', 130, 134, 34, 6); bola(c, '#fff6e0', 130, 134, 13, 5); });
  if (esc === 'isla') { lienzo(G, 'lu_roca', 150, 150, (c, p) => { p('#4a3038', [[40, 14], [104, 10], [138, 58], [126, 116], [72, 140], [20, 112], [10, 56]], 8); c.strokeStyle = '#ff8a2a'; c.lineWidth = 9; for (const L of [[[52, 30], [70, 62], [48, 92]], [[70, 62], [108, 70], [104, 104]]]) { c.beginPath(); L.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.stroke(); } c.strokeStyle = '#1c1018'; }); for (const n of [0, 1]) lienzo(G, `lu_fuego${n}`, 200, 150, (c, p) => { for (const [col, e] of [['#ff5a1e', 1], ['#ffc43a', 0.62]]) { c.fillStyle = col; c.beginPath(); c.moveTo(100 - 88 * e, 146); for (let i = 0; i < 5; i++) { const x0 = 100 + (-88 + i * 35.2) * e, h = (60 + (i * 3 + n * 2) % 5 * 17) * e; c.quadraticCurveTo(x0 + 2, 146 - h * 0.7, x0 + 17 * e, 146 - h); c.quadraticCurveTo(x0 + 34 * e, 146 - h * 0.6, x0 + 35.2 * e, 146); } c.closePath(); c.fill(); if (e === 1) { c.lineWidth = 7; c.stroke(); } } }); }
  if (esc === 'obra') lienzo(G, 'lu_iman', 260, 220, (c, p, r) => { r('#5a6070', 118, 0, 24, 60, 6); c.lineWidth = 62; c.strokeStyle = '#1c1018'; c.beginPath(); c.arc(130, 128, 66, Math.PI, 0); c.lineTo(196, 196); c.moveTo(64, 128); c.lineTo(64, 196); c.stroke(); c.lineWidth = 48; c.strokeStyle = '#e23b2e'; c.beginPath(); c.arc(130, 128, 66, Math.PI, 0); c.lineTo(196, 160); c.moveTo(64, 128); c.lineTo(64, 160); c.stroke(); c.strokeStyle = '#1c1018'; r('#e8eef4', 40, 158, 48, 40, 6); r('#e8eef4', 172, 158, 48, 40, 6); });
}
export class Lugar {
  constructor(g, esc) {
    Object.assign(this, { g, esc, t: 0, giro: 0, pulso: 0 }); const L = this.todo = [], M = this.M = MUNDOS[esc], R = (d, col, a = 1) => { const r = g.add.rectangle(0, 0, 10, 10, col, a).setDepth(d); L.push(r); return r; }, I = (k, d, s = 1) => { const i = g.add.image(0, 0, k).setDepth(d).setScale(s); L.push(i); return i; }; this.avisos = []; this.R = R;
    if (M.grande) this.plantas = new Plantas(g, esc); this.tablas = M.grande ? [] : tablasEn(esc, 0).slice(1).map((_, i) => I(`lu_${esc}${i}`, -9, 0.5).setOrigin(0.5, 20 / 300));
    if (esc === 'club') { this.barras = Array.from({ length: 21 }, (_, i) => Object.assign(R(-8.5, [0xff5ac8, 0x38e0ff, 0xffd23a][i % 3], 0.85).setOrigin(0.5, 1), { u: (i - 10) * 40 })); this.raya = R(16.7, 0xffd23a).setStrokeStyle(3, BORDE); this.avisos = [...this.barras, this.raya]; }
    if (esc === 'santiago') { this.cuerda = R(20.7, 0xf0dfba).setStrokeStyle(2, BORDE).setOrigin(0.5, 1); this.luz = I('e_luz', 20.75, 1.5).setTint(0xffd23a).setBlendMode(1).setAlpha(0.5); this.pi = I('lu_pinata', 20.8, 0.42); this.avisos = [this.cuerda, this.luz, this.pi]; }
    if (esc === 'isla') { this.rocas = Array.from({ length: ROCAS.n }, () => { const q = { pie: R(16.7, ROJO).setStrokeStyle(3, BORDE), luz: I('e_luz', 20.4, 0.9).setTint(0xff6a1e).setBlendMode(1), fuego: I('lu_fuego0', 20.5, 0.42).setOrigin(0.5, 146 / 150), roca: I('lu_roca', 25, 0.6) }; this.avisos.push(...Object.values(q)); return q; }); }
    if (esc === 'neon') { this.zonas = (M.foso ? [0, 2] : [0, 1, 2]).map(i => { const w = M.foso ? M.x - M.foso : M.x * 2 / 3, u = M.foso ? (i - 1) * (M.x + M.foso) / 2 : (i - 1) * w, q = { s: R(16.7, ROJO).setStrokeStyle(3, BORDE).setPosition(u, 7).setSize(w - 6, 13), h: R(16.6, 0x38e0ff, 0.2).setPosition(u, -60).setSize(w - 6, 120), r: Array.from({ length: 3 }, () => R(21.6, 0xd8fbff)), i }; this.avisos.push(q.s, q.h, ...q.r); return q; }); }
    if (esc === 'obra') { this.im = I('lu_iman', 21.8, 0.55).setOrigin(0.5, 0.9); this.cab = R(21.7, 0x2c2430).setOrigin(0.5, 1); this.haz = I('e_luz', 16.5, 3.2).setTint(0x7ab8ff).setBlendMode(1); this.ondas = [0, 1, 2].map(() => { const e = g.add.ellipse(0, 0, 100, 40).setStrokeStyle(4, 0x9fd8ff).setDepth(21.6); L.push(e); return e; }); this.avisos = [this.im, this.cab, this.haz, ...this.ondas]; }
    if (esc === 'templo') { this.arena = R(20.95, 0xb8742e).setStrokeStyle(4, 0x5a3410).setOrigin(0.5, 0); this.hoyos = [0, 1, 2, 3, 4].map(() => { const e = g.add.ellipse(0, 4, 90, 18, 0xb07a34).setStrokeStyle(4, 0x7a5020).setDepth(21); L.push(e); return e; }); this.avisos = [this.arena, ...this.hoyos]; }
    this.esconde();
  }
  esconde() { for (const o of this.avisos) o.setVisible(false); }
  fin() { this.plantas?.fin(); for (const o of this.todo) o.destroy(); }
  paso(s, k, dt) {
    const g = this.g, W = g.cameras.main.worldView, V = s.fase === 'lucha' && s.vv, n = V ? V.t - AVISA + (s.pausa ? 0 : k) : -999, X = this.M.x, t = this.t += dt, late = calma ? 1 : 0.75 + 0.25 * Math.sin(t * 16), A = tablasEn(this.esc, s.ga), Z = tablasEn(this.esc, s.gn), q = s.pausa ? 1 : k;
    this.tablas.forEach((o, i) => { const a = A[i + 1], z = Z[i + 1]; o.setPosition((a[0] + a[1] + (z[0] - a[0]) * 2 * q) / 200, -(a[2] + (z[2] - a[2]) * q) / 100); });
    this.plantas?.paso(s, k, dt);
    if (!V) return this.esconde(); this.pulso *= Math.exp(-dt * 7);
    if (this.barras) {
      const i = Math.max(0, Math.ceil(n / BAJO.cada)), falta = i * BAJO.cada - n, on = i < BAJO.n, p = on ? Math.max(0, 1 - falta / (i ? BAJO.cada : AVISA)) : 0; for (const b of this.barras) b.setVisible(on || this.pulso > 0.05).setPosition(b.u, 0).setSize(24, 6 + 34 * p * (calma ? 1 : 0.6 + 0.4 * Math.sin(t * 13 + b.u)) + this.pulso * 120); this.raya.setVisible(on).setPosition(0, 7).setSize(X * 2 * p, 13).setFillStyle(falta < 12 ? 0xffffff : 0xffd23a);
    } else if (this.pi) {
      const [x0, y0] = pinata(s), v = n < 0 ? Math.max(0, 1 + n / 50) : 1, x = x0 / 100, y = -y0 / 100 - (1 - v) * 420, on = V.x1 < PINATA.aguanta && n > -50; for (const o of [this.pi, this.luz, this.cuerda]) o.setVisible(on); this.pi.setPosition(x, y).setAngle(calma ? 0 : Math.sin(t * 5) * 9 + this.pulso * 30 * Math.sin(t * 40)).setScale(0.42 * (1 + this.pulso * 0.25)); this.luz.setPosition(x, y); this.cuerda.setPosition(x, y - 40).setSize(5, Math.max(10, y - W.y + 60));
    } else if (this.rocas) {
      this.rocas.forEach((r, i) => { const m = V.t + (s.pausa ? 0 : k) - ROCAS.sale - i * ROCAS.cada, x = (V[`r${i}`] ?? 0) / 100, c = m - ROCAS.cae, av = m >= 0 && c < 0, arde = c >= 0 && c < ROCAS.arde, w = ROCAS.w / 50; r.pie.setVisible(av).setPosition(x, 5).setSize(w * Math.min(1, 0.35 + m / ROCAS.cae * 0.65), 11).setAlpha(late); r.roca.setVisible(av).setPosition(x + c * 1.6, -30 + c * 15).setRotation(t * 7); r.fuego.setVisible(arde).setPosition(x, 3).setTexture(`lu_fuego${calma ? 0 : Math.floor(t * 9) % 2}`).setScale(0.42 * Math.min(1, (ROCAS.arde - c) / 20)); r.luz.setVisible(av || arde).setPosition(av ? r.roca.x : x, av ? r.roca.y : -14).setAlpha(0.6); if (av && !calma && c > -30 && (r.h = (r.h || 0) - dt) <= 0) { r.h = 0.05; g.X.humo(r.roca.x, r.roca.y, 12, 0x6a5048); } });
    } else if (this.zonas) {
      const i = Math.max(0, Math.ceil(n / CHISPA.cada)), falta = i * CHISPA.cada - n, on = i < CHISPA.n, bien = V[`x${Math.min(i, 2)}`], ult = V[`x${Math.max(0, i - 1)}`], da = n >= 0 && CHISPA.cada - falta < 14; this.zonas.forEach(z => { const j = z.i; z.s.setVisible(on || da).setFillStyle(da ? (j === ult ? 0x4fe08a : 0xd8fbff) : j === bien ? 0x4fe08a : falta < 14 ? 0xffe08a : ROJO, da || j === bien ? 1 : late); z.h.setVisible(on || da).setFillStyle(da && j !== ult ? 0xd8fbff : j === (da ? ult : bien) ? 0x4fe08a : ROJO, da && j !== ult ? 0.5 : j === (da ? ult : bien) ? 0.2 : 0.1); z.r.forEach((r, u) => r.setVisible(da && j !== ult).setPosition(z.s.x + (u - 1) * 80 + (calma ? 0 : Math.sin(t * 70 + u * 2) * 26), -50).setSize(6, 104).setAngle(calma ? 0 : Math.sin(t * 90 + u) * 24)); });
    } else if (this.im) {
      const x = V.d * IMAN.x / 100, y = -IMAN.y / 100 - Math.max(0, -n - 60) * 14, on = n >= 0 && n < IMAN.dura; this.im.setVisible(true).setPosition(x + (on && !calma ? Math.sin(t * 60) * 2 : 0), y - (n > IMAN.dura ? (n - IMAN.dura) * 30 : 0)); this.cab.setVisible(true).setPosition(x, this.im.y - 100).setSize(7, Math.max(10, this.im.y - 100 - W.y + 60)); this.haz.setVisible(on || n < 0).setPosition(x, y + 60).setAlpha(on ? 0.45 : 0.2 * late); this.ondas.forEach((o, i) => { const u = (t * (calma ? 0.2 : 1.6) + i / 3) % 1; o.setVisible(on).setPosition(x, y + 20 + (1 - u) * 190).setScale(0.5 + (1 - u) * 1.7).setAlpha(u); });
    } else {
      const on = n >= 0 && n < ARENA.dura, sube = n < 0 ? Math.max(0, 1 + n / 60) : Math.min(1, Math.max(0, (ARENA.dura - n) / 12)); this.arena.setVisible(sube > 0).setPosition(0, 4 - 9 * sube).setSize(X * 2 - 8, 12 + 9 * sube).setAlpha(0.95); this.hoyos.forEach((o, i) => { const f = s.a[i], h = on && f ? V[`h${i}`] || 0 : 0; o.setVisible(h > 8).setPosition((f?.x || 0) / 100, 2).setScale(0.5 + h / ARENA.traga * 0.8).setFillStyle(h > 50 ? 0xe2502a : 0xb07a34); const v = g.v[i]; if (v && h > 0 && f.g === 1) v.im.y += h / ARENA.traga * 24; });
    }
  }
  suceso(e, x, y, yo) {
    const g = this.g, X = g.X, mio = e.p === yo, da = (s, c) => { X.golpe(x, y, e.n, 1); g.rotulo(x, y - 60, e.c ? '¡AGUANTA!' : s, e.c ? '#8fdcff' : c); if (mio) vibra(90, 0.7); };
    switch (e.t) {
      case 'suceso': g.ui.big(GRITO[this.esc], 1100); sfx({ club: 'campana', santiago: 'ovacion', isla: 'arena-cascotes', neon: 'arena-sirena', obra: 'arena-motor', templo: 'arena-cascotes' }[this.esc], { isla: 0.7, templo: 0.5 }[this.esc] || 1.1, 0.6); return true;
      case 'bajo': this.pulso = 1; sfx('boom', 0.5, 0.8); g.sacude(5); if (!calma) for (const l of [-1, 1]) X.onda(l * 200, 0, 60, 260, 0.5, [0xff5ac8, 0x38e0ff, 0xffffff]); return true;
      case 'alzado': sfx('bounce', 1.1, 0.4); if (mio) vibra(40, 0.5); return true;
      case 'toque': this.pulso = 1; sfx('madera', 1.4, 0.6); X.pixeles(x, y, 12, [0xff5a8a, 0xffd23a, 0x3fc8c0]); return true;
      case 'pinata': sfx('ovacion', 1.1, 0.6); sfx('crash', 1.3, 0.4); X.pixeles(x, y, 40, [0xff5a8a, 0xffd23a, 0x3fc8c0, 0xffffff]); g.rotulo(x, y - 40, '¡BIEN DADO!', '#ffe08a'); return true;
      case 'roca': sfx('arena-vacio', 1.3, 0.25); return true;
      case 'cae': sfx('boom', 0.9, 0.6); g.sacude(5); X.pixeles(x, -10, 18, [0xff5a1e, 0xffc43a, 0x4a3038]); return true;
      case 'quema': da('¡QUEMA!', '#ff9a4a'); sfx('crash', 0.8, 0.4); return true;
      case 'calambre': sfx('lata', 0.6, 0.6); sfx('metal', 1.6, 0.5); g.sacude(4); return true;
      case 'chispazo': da('¡CALAMBRE!', '#8ff0ff'); return true;
      case 'iman': sfx('arena-motor', 0.6, 0.8); g.sacude(3); return true;
      case 'tragado': da('¡TRAGADO!', '#ffd98a'); X.humo(x, 0, 24, 0xe0b060); sfx('blando', 0.6, 0.7); return true;
      default: return false;
    }
  }
}

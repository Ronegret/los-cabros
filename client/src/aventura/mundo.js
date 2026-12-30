// El barrio: cielo, casas, acera, plataformas y mobiliario. Se monta a partir de la etapa (shared/aventura/etapas.js) con los dibujos de arte/aventura.py.
import { assets } from '../assets.js';
import { prensa, zona } from '../../../shared/aventura/motor.js';
import { ahora, baldosa, chorro, LUZ, REBOTA, tren } from '../../../shared/aventura/decorado.js';
import { BAILE, MAREA, doradas, marea } from '../../../shared/aventura/retos.js';
import { cosa, pon, hojas } from './vistas.js';
import { MUNDOS } from './mundos.js';

const S = 1 / 3, ATRAS = -7; // 3 px de dibujo por unidad; la acera empieza un poco por detrás de los pies
const MARGEN = { andamio170: 6, andamio130: 6, toldo: 11, balcon: 6, tejado420: 16, tejado380: 16, caja1: 6.7, caja2: 6.7, cinta: 10, camion: 6.7, sombrilla: 6.7, pergola: 6.7, barca: 6.7, boya: 6.7, tramp: 6.7, carpa: 6.7, gondola: 6.7, pasarela: 6.7 };
const ANCHO = { barca: 150, boya: 90, gondola: 120, tren: 420, vagon: 300, peldano: 46 }; // lo que mide el dibujo de lo que se mueve
const dibujo = q => q.k + (['andamio', 'tejado'].includes(q.k) ? q.x1 - q.x0 : q.k === 'caja' ? 1 + (Math.round(q.x0 / 10) & 1) : '');
export function piezas(E) { const M = MUNDOS[E.mundo], P = E.pisos.filter(q => q.k !== 'suelo'); return [...new Set([M.suelo, M.borde, M.lejos, ...(M.frente ? [M.frente] : []), ...P.map(dibujo), ...P.flatMap(q => ({ balcon: ['baranda'], tejado: ['chimenea'] })[q.k] || []), ...(E.prensas.length ? ['guia'] : []), ...(E.vigas.length ? ['viga'] : []), ...(P.some(q => q.mv?.b) ? ['portal5'] : []), ...(P.some(q => q.k === 'peldano') ? ['mecanica'] : []), ...E.cosas.map(c => c.k), ...E.casas.map(c => `casa_${c.k}`)])]; }
export function preload(g, E) {
  const L = (k, f) => g.textures.exists(k) || g.load.image(k, assets.url(f)); L('av_cosas', 'aventura/cosas.webp'); const H = MUNDOS[E.mundo].hoja; if (H) L(`av_${H}`, `aventura/${H}.webp`); L(`av_cielo_${E.mundo}`, MUNDOS[E.mundo].cielo);
  for (const p of piezas(E)) L(`av_${p}`, `aventura/${p}.webp`); for (const p of ['idle', 'win']) L(`p_${E.libera}_${p}`, `characters/${E.libera}/${p}.webp`);
}
export class Mundo {
  constructor(g, E) {
    this.g = g; this.E = E; this.t = 0; const M = this.M = MUNDOS[E.mundo]; g.barril = M.barril; hojas(g); const im = (k, x, y, d) => g.add.image(x, y, `av_${k}`).setOrigin(0, 0).setScale(S).setDepth(d);
    this.cielo = [0, 1].map(i => g.add.image(0, 0, `av_cielo_${E.mundo}`).setOrigin(0.5, 0.79).setDepth(-30).setFlipX(!!i)); this.lejos = [0, 1, 2].map(() => im(M.lejos, 0, ATRAS - 150 - 92, -25).setScale(S * 1.25)); this.niebla = g.add.rectangle(0, 0, 10, 10, M.niebla).setOrigin(0.5, 0).setDepth(-24);
    this.frente = M.frente ? [0, 1, 2].map(() => im(M.frente, 0, 0, 29).setScale(S * 1.3)) : []; // siluetas por delante de la calzada, nunca por encima de los pies
    this.casas = E.casas.map(c => { const T = g.textures.get(`av_casa_${c.k}`).source[0], alto = c.k === 'tejas' ? 226 : c.k === 'tejas2' ? 206 : 0; return im(`casa_${c.k}`, c.x - 10 + (['plaza', 'camara', 'terraza', 'escenario', 'cocheras'].includes(c.k) ? -383 : 0), ATRAS - (T.height - 4) * S, -20).setTint(M.casas); }); // un punto más oscuras para que resalten los que pelean
    this.muelles = []; for (const q of E.pisos) if (q.k === 'suelo') this.calle(q); else if (!q.mv) this.piso(q, im);
    this.moviles = E.pisos.flatMap((q, i) => (q.mv ? [{ i, q, im: im(q.k, 0, 0, -6).setScale((q.x1 - q.x0) / ANCHO[q.k] * S, S).setFlipX(q.mv.lx < 0), palo: q.k === 'gondola' && q.mv.ax < 100 ? g.add.rectangle(0, 0, 13, 500, 0x6a5a9a).setOrigin(0.5, 0).setStrokeStyle(2.4, 0x1c0d10).setDepth(-6.1) : null }] : [])); if (this.moviles.some(m => m.q.mv.ax > 100)) { this.B = g.add.graphics().setDepth(-6.2); const q = this.moviles.find(m => m.q.mv.ax > 100).q, cx = (q.x0 + q.x1) / 2, cy = 24 - q.y; g.add.rectangle(cx, cy, 26, 420, 0x5a34a0).setOrigin(0.5, 0).setStrokeStyle(3, 0x1c0d10).setDepth(-6.3); g.add.circle(cx, cy, 21, 0xd81c7a).setStrokeStyle(3, 0x1c0d10).setDepth(-6.15); g.add.circle(cx, cy, 9, 0xffcd46).setStrokeStyle(2.4, 0x1c0d10).setDepth(-6.14); }
    // Fondo de las zanjas
    const C = E.pisos.filter(q => q.k === 'suelo'); C.slice(1).forEach((q, i) => { const a = C[i].x1, w = q.x0 - a; g.add.rectangle(a - 20, ATRAS, w + 40, 400, M.foso[0]).setOrigin(0, 0).setDepth(-7); if (M.agua) { const n = Math.ceil((w + 40) / 110), t = (w + 40) / n; g.add.rectangle(a - 20, 44, w + 40, 380, 0x2f9ccc).setOrigin(0, 0).setDepth(-4.55); for (let j = 0; j < n; j++) (this.olas ??= []).push(Object.assign(cosa(g, 'ola1', a - 20 + t * (j + 0.5), 22, -4.5), { by: 22, j }).setScale(t / 124 / 5, 1 / 5)); } else for (let x = a + 6; x < a + w; x += 26) g.add.rectangle(x, ATRAS + 30, 12, 300, M.foso[1]).setOrigin(0, 0).setDepth(-6.9); im(M.borde, a - 33, ATRAS, -4); g.add.image(q.x0 + 33, ATRAS, `av_${M.borde}`).setOrigin(0, 0).setScale(-S, S).setDepth(-4); });
    for (const c of E.cosas) { const k = c.k, T = g.textures.get(`av_${k}`).source[0], y = ATRAS + (k === 'farola' || k === 'foco' ? 3 : 5); im(k, c.x, y - (T.height - 2) * S, k === 'cartelon' ? -14 : -10); }
    this.banderas = E.puntos.map(x => cosa(g, 'bandera0', x, ATRAS + 4, -9, 1.5)); this.chapas = E.chapas.map(([x, y], i) => Object.assign(cosa(g, 'chapa1', x, -y, 15), { i, bx: x, by: -y })); this.items = E.items.map((o, i) => Object.assign(cosa(g, o.k, o.x, -o.y - 6, 15, 1.25), { i, by: -o.y - 8 }));
    const J = E.zonas.find(z => z.jefe); if (J) { this.jx = J.x1 - 96; this.preso = g.add.image(this.jx, -32, `p_${E.libera}_idle`).setOrigin(0.5, 496 / 512).setScale(-0.2, 0.2).setDepth(-13); this.jaula = cosa(g, M.celda, this.jx, M.y, -12); this.py = M.y - 4; this.preso.y = this.py; }
    // Cintas: flechas que corren sobre la banda. Prensas: guía fija, vástago y cabeza que baja
    this.cintas = E.pisos.filter(q => q.v).map(q => ({ q, f: Array.from({ length: Math.floor((q.x1 - q.x0) / 35) }, () => cosa(g, 'flecha', 0, -q.y + 9, -7.5, 1.1).setFlipX(q.v < 0)) }));
    this.prensas = E.prensas.map(q => ({ q, g: im('guia', q.x - 55, -q.y - 318, -9), v: g.add.rectangle(q.x, -q.y - 318, 15, 10, 0xb9c4cf).setOrigin(0.5, 0).setStrokeStyle(2.4, 0x1c0d10).setDepth(22), c: cosa(g, 'prensa', q.x, 0, 22.1) })); 
    // Chorros que levantan, y pistas de baile hechas de baldosas
    this.chorros = E.chorros.map(q => ({ q, r: cosa(g, 'rejilla', q.x, -q.y + 1, -2.9), a: cosa(g, 'chorro1', q.x, -q.y, 15.5).setVisible(false) })); this.pistas = E.luces.map(q => this.baldosas(q)); if (this.prensas.length) this.G = g.add.graphics().setDepth(16.5);
    for (const q of E.vigas) im('viga', q.x - 21.7, -q.y - 992 * S, 15.6);
    const X = E.pisos.filter(q => q.mv?.b), V = new Map(X.map(q => [q.mv.a, q])); this.vias = [...V.values()].map(q => { const { a, b } = q.mv, P = [a, b].map(x => { im('portal5', x - 55, ATRAS - 553 * S, -5.5); return g.add.circle(x, -156, 9, 0x3a2028).setStrokeStyle(3, 0x1c0d10).setDepth(-5.4); }); return { q, P, s: q.k === 'tren' && g.add.rectangle(a, -1, b - a, 9, 0xffcd46).setOrigin(0, 0).setDepth(-4.9).setAlpha(0) }; });
    { const q = E.pisos.find(q => q.k === 'peldano'); if (q) im('mecanica', q.x0 - 17, -q.y - 880 * S, -8.2); }
    if (E.mundo === 'metro') { const z = E.zonas.find(q => q.jefe); g.add.rectangle(z.x0 - 30, -236, z.x1 - z.x0 + 60, 6, 0x9aa4b8).setOrigin(0, 0.5).setStrokeStyle(2.4, 0x1c0d10).setDepth(-9); } // la barra de la que se cuelga el Revisor
    this.montaReto();
    this.luz = g.add.image(0, ATRAS + 44, 'e_luz').setTint(M.luz).setBlendMode('ADD').setAlpha(0.3).setDepth(-3); // luz cálida en la acera, bajo los que pelean
  }
  calle(q) { const g = this.g, w = 400; for (let x = Math.floor(q.x0 / w) * w; x < q.x1; x += w) { const i = g.add.image(x, ATRAS, `av_${this.M.suelo}`).setOrigin(0, 0).setScale(S).setDepth(-5), a = Math.max(0, q.x0 - x) * 3, b = Math.min(w, q.x1 - x) * 3; i.setCrop(a, 0, b - a, 480); } g.add.rectangle(q.x0, ATRAS + 159, q.x1 - q.x0, 900, this.M.calle).setOrigin(0, 0).setDepth(-5.1); }
  piso(q, im) { const w = q.x1 - q.x0, k = dibujo(q); if (q.k === 'caja' && q.y > 100) im('caja1', q.x0 - 6.7, -q.y + 82, -8.1).setTint(0xb8b8cc); const pz = im(k, q.x0 - (MARGEN[k] || 0), -q.y - 11, -8); if (REBOTA.has(q.k)) this.muelles.push({ ...q, im: pz, y0: pz.y }); pz.setTint(q.k === 'caja' || q.k === 'camion' ? 0xc8c8d8 : 0xffffff); if (q.k === 'balcon') im('baranda', q.x0 - 6, -q.y - 30, 24); if (q.k === 'tejado') for (const x of [0.16, 0.8]) im('chimenea', q.x0 + w * x, -q.y - 11 - 68, -8.5); }
  baldosas(q) { const g = this.g; return { q, L: Array.from({ length: q.n }, (_, i) => { const x = q.x + (i + 0.5) * q.w, c = [0xff3a9a, 0x2ad8ff, 0xffcd46, 0x8dff7a][i % 4]; return { c, s: g.add.rectangle(x, -q.y + 5, q.w - 5, 17, c).setStrokeStyle(2.4, 0x1c0d10).setDepth(-2.5), l: g.add.rectangle(x, -q.y + 4, q.w - 9, 74, c).setOrigin(0.5, 1).setBlendMode('ADD').setDepth(22.5).setAlpha(0) }; }) }; }
  baila(P, t) { P.L.forEach((o, i) => { const e = t < 0 ? 0 : baldosa(t, i), q = ((t % LUZ.turno) + LUZ.turno) % LUZ.turno, p = Math.floor(t / 5) % 2; o.s.setFillStyle(e === 2 ? 0xffffff : e === 1 && p ? 0xffffff : o.c, e ? 1 : 0.34); o.l.setAlpha(e === 2 ? 0.62 * (1 - (q - LUZ.pega) / 22) : e === 1 ? 0.1 + 0.16 * p : 0).setScale(1, e === 2 ? 1 : 0.4); }); }
  // Lo que se ve de cada encargo: baldosas doradas, agua que sube o el camión que se llena
  montaReto() {
    const g = this.g, z = this.E.zonas.find(q => q.reto), k = z?.reto.k; if (!k) return; const R = this.R = { z, k }, w = z.x1 - z.x0;
    if (k === 'baile') { const a = w / BAILE.n; R.L = Array.from({ length: BAILE.n }, (_, i) => { const x = z.x0 + (i + 0.5) * a; return { s: g.add.rectangle(x, 5, a - 6, 17, 0x3a2f6a).setStrokeStyle(2.4, 0x1c0d10).setDepth(-2.4), l: g.add.rectangle(x, 4, a - 10, 120, 0xffcd46).setOrigin(0.5, 1).setBlendMode('ADD').setDepth(15.2), f: cosa(g, 'flecha', x, -130, 23, 1.6).setAngle(90) }; }); }
    if (k === 'marea') { R.n = Math.ceil((w + 240) / 110); R.a = g.add.rectangle(z.x0 - 120, 60, w + 240, 520, 0x2f9ccc, 0.86).setOrigin(0, 0).setDepth(23); R.o = Array.from({ length: R.n }, (_, i) => cosa(g, 'ola1', z.x0 - 65 + i * 110, 60, 23.1).setScale(112 / 124 / 5, 1 / 5)); R.t = g.add.rectangle(z.x0, -MAREA.alto, w, 3, 0x8fdcff).setOrigin(0, 0.5).setDepth(23.2); }
    if (k === 'empuja') { R.v = cosa(g, 'averiado', z.reto.a, 0, 14.2); R.f = cosa(g, 'flecha', z.reto.a, -70, 23, 2); R.m = g.add.rectangle(z.reto.b + 170, 0, 5, 150, 0x8dff7a).setOrigin(0.5, 1).setDepth(-3).setAlpha(0.7); }
    if (k === 'camion') { R.f = cosa(g, 'flecha', z.reto.x, -190, 23, 2.4).setAngle(90); R.c = []; }
  }
  pintaReto(s) {
    const R = this.R; if (!R) return; const on = s.zo >= 0 && this.E.zonas[s.zo] === R.z && s.ze < 0, t = this.t;
    if (R.k === 'baile') { const D = on ? doradas(s) : null, u = D ? D.q / BAILE.compas : 0; R.L.forEach((o, i) => { const si = D?.L.includes(i); o.s.setVisible(on).setFillStyle(si ? (u > 0.72 && Math.floor(t * 14) % 2 ? 0xffffff : 0xffcd46) : 0x3a2f6a); o.l.setVisible(!!si); if (si) o.l.setAlpha(0.16 + 0.34 * u).setScale(1, 0.35 + 0.65 * u); o.f.setVisible(!!si).setY(-128 + Math.sin(t * 8) * 5); }); }
    else if (R.k === 'marea') { const m = on ? marea(s) : { h: 0 }, y = 34 - m.h * (MAREA.alto + 34), ve = m.h > 0.01; R.a.setVisible(ve).setY(y + 6); R.o.forEach((o, i) => o.setVisible(ve).setPosition(R.z.x0 - 65 + i * 110 + Math.sin(t * 2 + i) * 8, y + Math.sin(t * 5 + i * 0.9) * 3)); R.t.setVisible(!!m.avisa && Math.floor(t * 9) % 2 === 0); }
    else if (R.k === 'empuja') { if (on) R.x = R.z.reto.a + s.rq / 100; else if (s.zh & (1 << this.E.zonas.indexOf(R.z))) R.x = R.z.reto.b; const x = R.x ?? R.z.reto.a, d = x - (R.v0 ?? x); R.v0 = x; R.v.setPosition(x, Math.abs(d) > 0.05 ? Math.sin(t * 40) * 0.8 : 0); R.f.setVisible(on).setPosition(x - 34 + Math.sin(t * 7) * 6, -60); R.m.setVisible(on); }
    else if (R.k === 'camion') { R.f.setVisible(on).setY(-196 + Math.sin(t * 7) * 6); const n = on ? s.rt : R.c.length; while (R.c.length > n) R.c.pop().destroy(); while (R.c.length < n) { const i = R.c.length, f = i < 7 ? 0 : 1; R.c.push(this.g.X.obj(i % 3 === 1 ? 'cosa_vino' : 'cosa_barril', R.z.reto.x - 110 + (f ? i - 7 : i) * 36 + f * 18, -126 - 22 - f * 40, 44).setDepth(-7.9)); } }
  }
  bota(x, y) { const m = this.muelles.find(q => x > q.x0 - 20 && x < q.x1 + 20 && Math.abs(y + q.y) < 40); if (!m) return; this.g.tweens.killTweensOf(m.im); m.im.setScale(S).setY(m.y0); this.g.tweens.add({ targets: m.im, scaleY: S * 0.8, y: m.y0 + 9, duration: 70, yoyo: true, ease: 'Quad.out' }); }
  punto(i) { const b = this.banderas[i]; if (!b || b.on) return; b.on = 1; pon(b, 'bandera'); b.setScale(b.scaleX * 0.4, b.scaleY); this.g.tweens.add({ targets: b, scaleX: b.scaleY, duration: 420, ease: 'Back.out' }); }
  libera(x) { // sale de la jaula y cae de un salto junto a la pandilla
    const g = this.g, P = this.preso; if (!this.jaula || this.libre) return; this.libre = 1; if (this.M.celda === 'hielo') { g.tweens.add({ targets: this.jaula, x: this.jx + 3, duration: 40, yoyo: true, repeat: 4, onComplete: () => { this.jaula.setVisible(false); g.rompe('esquirla', this.jx, -60, 22); g.X.explota(this.jx, -60, 70, [0x7fc0de, 0xdff5ff, 0xffffff]); } }); } else g.tweens.add({ targets: this.jaula, y: -460, angle: 14, duration: 800, ease: 'Quad.in' });
    g.time.delayedCall(420, () => {
      if (!P.scene) return; x = Math.min(x, this.jx + 40); const x0 = P.x, k = { v: 0 }, d = 500 + Math.min(700, Math.abs(x - x0) * 1.6); P.setTexture(`p_${this.E.libera}_win`).setDepth(17).setAngle(0).setScale(-100 / 440, 100 / 440);
      g.tweens.add({ targets: k, v: 1, duration: d, onUpdate: () => { P.setPosition(x0 + (x - x0) * k.v, this.py * (1 - k.v) - Math.sin(k.v * Math.PI) * 110); }, onComplete: () => g.tweens.add({ targets: P, y: -26, duration: 260, yoyo: true, repeat: -1, ease: 'Quad.out' }) });
    });
  }
  paso(s, dt, cam) { // cam: { x, y, w, h } de lo que se ve
    this.t += dt; const { x, y, w, h } = cam, k = Math.max(w * 1.25 / 1920, h * 0.95 / 1080), W = 1920 * k, px = -((x * 0.06) % (W * 2)); this.cielo.forEach((c, i) => { let q = px + i * W; if (q < -W) q += W * 2; if (q > W) q -= W * 2; c.setScale(k).setPosition(x + q, ATRAS - 130 + (y + 60) * 0.85); });
    const D = 2400 * S * 1.25, ox = x * 0.55, n = Math.floor((x - ox - w / 2) / D); this.lejos.forEach((l, i) => l.setPosition(ox + (n + i) * D, -258 + (y + 90) * 0.35)); this.niebla.setPosition(x, -27 + (y + 90) * 0.35).setSize(w + 40, 200);
    if (this.frente.length) { const F = 2400 * S * 1.3, o = -x * 0.35, m = Math.floor((x - o - w / 2) / F); this.frente.forEach((l, i) => l.setPosition(o + (m + i) * F, Math.min(40, Math.max(-6, y + h / 2 - 62)))); }
    this.luz.setPosition(x, ATRAS + 44).setDisplaySize(w * 0.95, 170);
    for (const c of this.casas) c.setVisible(c.x < x + w / 2 + 20 && c.x + c.displayWidth > x - w / 2 - 20);
    for (const c of this.chapas) { const ve = !(s.cg[Math.floor(c.i / 30)] & (1 << (c.i % 30))); c.setVisible(ve); if (ve) { const f = Math.floor(this.t * 9 + c.i * 0.6) % 6, n = ['chapa1', 'chapa2', 'chapa3', 'chapa3', 'chapa2', 'chapa1'][f]; if (c.frame.name !== n) pon(c, n); c.y = c.by + Math.sin(this.t * 3 + c.i * 0.5) * 2; } }
    for (const o of this.items) { o.setVisible(!(s.ig & (1 << o.i))); o.y = o.by + Math.sin(this.t * 3 + o.i) * 3; }
    this.pintaReto(s); this.maquinas(s, x, w); if (this.M.celda !== 'hielo' && !this.libre) { const a = Math.sin(this.t * 2) * 1.2; this.jaula.setAngle(a); this.preso.setAngle(a); }
  }
  maquinas(s, x, w) {
    if (this.moviles.length) { const A = ahora(s, s.rj - 1), Z = ahora(s, s.rj), k = s.pausa ? 1 : this.k ?? 1, v = (a, b) => a + (b - a) * k; this.B?.clear();
      for (const { i, q, im, palo } of this.moviles) { const L = q.mv.lx !== undefined, a = A[i], z = Z[i]; if (L) { const ve = !a.fuera && !z.fuera && Math.abs(z.ox - a.ox) < 60; im.setVisible(ve); if (!ve) continue; } const X = L ? v(a.ox, z.ox) : v(a.x0, z.x0), Y = -v(A[i].y, Z[i].y), an = q.x1 - q.x0; im.setPosition(X - 6.7 * an / ANCHO[q.k], Y - 11); palo?.setPosition(X + an / 2, Y + 40); if (q.mv.b) { const c = Math.max(0, (q.mv.a - X + 6.7) / S), d = Math.min(im.width, (q.mv.b - X + 6.7) / S); im.setCrop(c, 0, Math.max(0, d - c), im.height); } else if (L) im.setAlpha(Math.min(1, z.t / 14, (q.mv.per - z.t) / 14));
        if (this.B && q.mv.ax > 100) { const cx = (q.x0 + q.x1) / 2, cy = -q.y + 24; for (const [g, c] of [[13, 0x1c0d10], [8, 0xff7a4a]]) this.B.lineStyle(g, c).lineBetween(cx, cy, X + an / 2, Y + 26); } } }
    for (const { q, P, s: r } of this.vias) { if (!r) continue; const T = tren(s, q), p = Math.floor(this.t * 7) % 2; r.setAlpha(T.avisa ? (p ? 0.75 : 0.3) : T.on ? 0.4 : 0).setFillStyle(T.avisa ? 0xff3a2a : 0xffcd46); P.forEach((o, i) => o.setFillStyle(T.avisa || T.on ? (p === i ? 0xff3a2a : 0x5a1a18) : 0x2fd07a)); }
    if (this.olas) for (const o of this.olas) o.y = o.by + Math.sin(this.t * 1.8 + o.j * 0.9) * 2.4;
    for (const { q, a } of this.chorros) { const c = chorro(s, q), k = c.on ? c.k : c.avisa ? 0.1 + 0.05 * Math.sin(this.t * 40) : 0; a.setVisible(k > 0.02 && Math.abs(q.x - x) < w / 2 + 60); if (a.visible) { pon(a, Math.floor(this.t * 14) % 2 ? 'chorro1' : 'chorro2'); a.setY(-q.y - q.alto * k).setScale(1 / 5 * (c.on ? 1 : 0.7), k * (q.alto + 4) / 246 / 5); } }
    for (const P of this.pistas) if (P.q.x < x + w / 2 && P.q.x + P.q.n * P.q.w > x - w / 2) this.baila(P, s.rj);
    const J = this.M.hoja === 'cosas4' && s.en.find(e => e.e === 'pista'); if (J || this.pj) { const z = J && zona(s); if (z) this.pj ??= this.baldosas({ x: z.x0, n: 7, w: (z.x1 - z.x0) / 7, y: 0 }); if (this.pj) { for (const o of this.pj.L) { o.s.setVisible(!!J); o.l.setVisible(!!J); } if (J) this.baila(this.pj, J.t - 40); } }
    for (const { q, f } of this.cintas) { const L = q.x1 - q.x0, a = s.n * q.v / 100; f.forEach((i, n) => i.setX(q.x0 + 6 + ((((n * L / f.length + a) % L) + L) % L) * (L - 12) / L)); }
    if (this.G) this.G.clear(); for (const { q, g, v, c } of this.prensas) {
      const ve = Math.abs(q.x - x) < w / 2 + 90; for (const i of [g, v, c]) i.setVisible(ve); if (!ve) continue; const { ab, avisa, t } = prensa(s, q), T = avisa ? Math.sin(t * 1.9) * 2 : 0, y = -q.y - ab * 150 + (avisa ? 6 : 0);
      c.setPosition(q.x + T, y); v.setPosition(q.x + T, -q.y - 318).setSize(15, Math.max(4, y - 50 + q.y + 318)); const on = avisa && Math.floor(t / 5) % 2; // sombra roja donde va a caer
      this.G.fillStyle(avisa ? 0xe02a2a : 0x120a10, avisa ? (on ? 0.6 : 0.32) : 0.22).fillEllipse(q.x, -q.y - 1, 92 * (1 - ab * 0.25), 11); if (avisa) this.G.lineStyle(2.2, 0xffcd46, on ? 1 : 0.5).strokeEllipse(q.x, -q.y - 1, 92, 12);
    }
  }
}

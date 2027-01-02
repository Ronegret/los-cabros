// Lo que se ve de los momentos propios de las etapas a lo ancho y de sus chapas doradas. Las reglas, en shared/aventura/momentos.js.
import { sombraSuave } from '../particulas.js';
import { TABLERO, encendidas, casilla, orilla, marea, MAREA, REMOLQUE, PLACAS, placas, vistas, metemano, CABLE, BAFLES, balon, ORILLA, MANIVELA } from '../../../shared/aventura/momentos.js';
import { cosa, capa } from './vistas.js';

const SUELO = 16.1, ORO = 0xffcd46, TINTA = 0x1c0d10, VERDE = 0x8dff7a;
// Pinta el momento de la zona R.z. on: está en marcha; t, segundos
export const MOMENTO = {
  megas: { monta() {}, pinta() {} },
  carga: {
    monta(g, R) { const x = R.z.reto.x; R.i = g.add.image(x - 172, -7 - 412 / 3 + 6, 'av_camion').setOrigin(0, 0).setScale(1 / 3).setDepth(-7); R.s = g.add.rectangle(x, 21, 190, 40, ORO, 0.28).setStrokeStyle(3, ORO).setDepth(SUELO); R.f = cosa(g, 'flecha', x, -30, 23, 2.2).setAngle(90); R.c = []; },
    pinta(g, R, s, on, t) { R.s.setVisible(on).setAlpha(0.75 + 0.25 * Math.sin(t * 6)); R.f.setVisible(on).setY(-34 + Math.sin(t * 7) * 6); const n = on ? s.rt : R.c.length; while (R.c.length > n) R.c.pop().destroy(); while (R.c.length < n) { const i = R.c.length, f = i < 7 ? 0 : 1; R.c.push(g.X.obj(i % 3 === 1 ? 'cosa_vino' : 'cosa_barril', R.z.reto.x - 110 + (f ? i - 7 : i) * 36 + f * 18, -7 - 126 - 6 - f * 40, 44).setDepth(-6.9)); } },
  },
  orilla: {
    monta(g, R, HO) { const { x0, x1 } = R.z, w = x1 - x0 + 700; R.HO = HO; R.x = x0 - 350; R.a = g.add.rectangle(R.x, 0, w, 1600, 0x2f9ccc, 0.72).setOrigin(0, 0).setDepth(23); R.e = [0, 1].map(i => g.add.rectangle(R.x, 0, w, i ? 3 : 7, i ? 0xffffff : 0xbfeaff, i ? 1 : 0.7).setOrigin(0, 0.5).setDepth(23.1)); R.o = Array.from({ length: Math.ceil(w / 110) }, (_, i) => cosa(g, 'ola1', R.x + 55 + i * 110, 0, 23.1).setScale(110.4 / 128 / 5, 1 / 7).setAlpha(0.85)); R.t = g.add.rectangle(x0 - 20, MAREA.seco / 100, x1 - x0 + 40, 4, 0xffffff).setOrigin(0, 0.5).setDepth(SUELO + 0.1); R.m = g.add.rectangle(x0 - 20, MAREA.seco / 100, x1 - x0 + 40, HO / 100 - MAREA.seco / 100 + 40, 0x2f9ccc).setOrigin(0, 0).setDepth(SUELO); },
    pinta(g, R, s, on, t) { const m = on ? marea(s) : { h: 0 }, y = orilla(m.h, R.HO) / 100 + Math.sin(t * 3) * 2, ve = m.h > 0.01, p = !!m.avisa; R.a.setVisible(ve).setY(y); R.e.forEach((o, i) => o.setVisible(ve).setY(y + i * 9)); R.o.forEach((o, i) => o.setVisible(ve).setPosition(R.x + 55 + i * 110 + Math.sin(t * 2) * 8, y + 22 + Math.sin(t * 5 + i) * 2)); R.t.setVisible(p); R.m.setVisible(p).setAlpha(p ? 0.16 + 0.14 * (Math.floor(t * 7) % 2) : 0); },
  },
  tablero: {
    monta(g, R, HO) { R.L = Array.from({ length: TABLERO.nx * TABLERO.ny }, (_, i) => { const q = casilla(R.z, i, HO), x = q.x / 100, y = q.ho / 100; return { s: g.add.rectangle(x, y, q.w / 100 - 8, q.h / 100 - 8, 0x3a2f6a, 0.55).setStrokeStyle(3, TINTA).setDepth(SUELO), l: g.add.rectangle(x, y, q.w / 100 - 16, q.h / 100 - 14, 0xffffff, 0).setStrokeStyle(4, 0xfff6c8).setDepth(SUELO + 0.05), f: cosa(g, 'flecha', x, 0, capa(q.ho), 1.5).setAngle(90), y }; }); },
    pinta(g, R, s, on, t) { const D = on ? encendidas(s) : null, u = D ? D.q / TABLERO.compas : 0; R.L.forEach((o, i) => { const si = !!D?.L.includes(i); o.s.setVisible(on).setFillStyle(si ? (u > 0.75 && Math.floor(t * 14) % 2 ? 0xffffff : ORO) : (i + Math.floor(i / 6)) % 2 ? 0x3a2f6a : 0x5a34a0, si ? 0.85 : 0.5); o.l.setVisible(si).setScale(1 - u, 1 - u); o.f.setVisible(si).setY(o.y - 118 + Math.sin(t * 8) * 5); }); },
  },
  remolca: {
    monta(g, R) { const a = R.z.reto.a, h = REMOLQUE.ho; R.v = cosa(g, 'averiado', a, h / 100 + 14, capa(h) + 0.02); R.f = cosa(g, 'flecha', a, 0, 23, 2); R.m = g.add.rectangle(R.z.reto.b + 170, 84, 6, 62, VERDE).setOrigin(0.5, 0).setDepth(SUELO).setAlpha(0.8); },
    pinta(g, R, s, on, t, hecho) { if (on) R.x = R.z.reto.a + s.rq / 100; else if (hecho) R.x = R.z.reto.b; const x = R.x ?? R.z.reto.a, d = x - (R.v0 ?? x); R.v0 = x; R.v.setPosition(x, REMOLQUE.ho / 100 + 14 + (Math.abs(d) > 0.05 ? Math.sin(t * 40) * 0.8 : 0)); R.f.setVisible(on).setPosition(x - 40 + Math.sin(t * 7) * 6, REMOLQUE.ho / 100 - 60); R.m.setVisible(on); },
  },
  avalancha: { monta() {}, pinta() {} },
  puesto: { // las cajas de fruta del puesto: si alguien mete mano, tiemblan y la flecha se enciende
    monta(g, R) { const x = R.z.reto.x; R.f = cosa(g, 'flecha', x, 0, 23, 2.2).setAngle(90); R.c = [-52, 52].map(d => g.add.image(x + d, 6, 'av_m_cajas').setOrigin(0.5, 1).setScale(0.45).setDepth(-9)); },
    pinta(g, R, s, on, t) { const roban = on && metemano(s, R.z).length > 0; R.f.setVisible(on).setY(-128 + Math.sin(t * (roban ? 16 : 6)) * 6).setTint(roban ? 0xff8a6a : 0xffffff); R.c.forEach((o, i) => o.setAngle(roban ? Math.sin(t * 34 + i * 2) * 2.5 : 0)); },
  },
  gol: { // la portería, pegada a la pared, y el balón, que rueda y da botecitos al chutar
    monta(g, R) { const x = R.z.reto.x; R.i = g.add.image(x, 8, 'av_m_porteria').setOrigin(0.5, 1).setScale(0.52).setDepth(-9); R.f = cosa(g, 'flecha', x, 0, 23, 2).setAngle(90); R.o = sombraSuave(g, 0, 0, 34, 10).setDepth(SUELO + 0.2); R.b = g.add.image(0, 0, 'av_m_pelota').setScale(0.56); R.m = cosa(g, 'flecha', 0, 0, 23, 1.3).setAngle(90); },
    pinta(g, R, s, on, t) { const B = on && balon(s); R.f.setVisible(on).setY(-152 + Math.sin(t * 7) * 6); for (const k of ['o', 'b', 'm']) R[k].setVisible(!!B); if (!B) { R.x = undefined; return; } const X = B.x / 100, Y = B.ho / 100; if (R.x === undefined || Math.abs(R.x - X) > 90) { R.x = X; R.y = Y; } const d = X - R.x; R.x += d * 0.6; R.y += (Y - R.y) * 0.6; const alto = B.vy > 0 ? Math.abs(Math.sin(t * 13)) * 16 : 0; R.o.setPosition(R.x, R.y); R.b.setPosition(R.x, R.y - 17 - alto).setDepth(capa(B.ho) + 0.03); R.b.rotation += d * 0.6 / 17; R.m.setPosition(R.x, R.y - 58 + Math.sin(t * 7) * 4); },
  },
  agua: { // las flechas señalan el borde del muelle
    monta(g, R) { R.s = g.add.rectangle(R.z.x0, 0, R.z.x1 - R.z.x0, ORILLA / 100, 0x2ad8ff).setOrigin(0, 0).setDepth(SUELO); R.f = [0.15, 0.38, 0.62, 0.85].map(u => cosa(g, 'flecha', R.z.x0 + (R.z.x1 - R.z.x0) * u, 0, SUELO + 0.1, 1.8).setAngle(-90)); },
    pinta(g, R, s, on, t) { const lleva = on && s.a.some(p => p.ob && s.cs.some(c => c.id === p.ob && c.k === 'caja')); R.s.setVisible(on).setAlpha(lleva ? 0.3 + 0.12 * Math.sin(t * 8) : 0.14); R.f.forEach((f, i) => f.setVisible(on).setY(14 - ((t * 26 + i * 3) % 14)).setAlpha(lleva ? 1 : 0.6)); },
  },
  manivela: { // la cabina sube por la vía pintada del cerro; la manivela gira con cada golpe
    monta(g, R) { const x = R.z.reto.x; R.v = g.add.image(x, 0, 'av_m_cabina').setOrigin(0.5, 1).setDepth(-19); R.p = g.add.rectangle(x, 6, 20, 56, 0x59647c).setOrigin(0.5, 1).setStrokeStyle(3, TINTA).setDepth(-8.8); R.r = g.add.circle(x, -44, 21, 0xc8323c).setStrokeStyle(4, TINTA).setDepth(-8.7); R.g = g.add.container(x, -44, [g.add.rectangle(0, 0, 40, 8, ORO).setStrokeStyle(3, TINTA), g.add.circle(19, 0, 8, ORO).setStrokeStyle(3, TINTA)]).setDepth(-8.6); R.f = cosa(g, 'flecha', x, 0, 23, 2).setAngle(90); R.a = 0; },
    pinta(g, R, s, on, t, hecho) { const u = hecho ? 1 : on ? s.rq / 1000 : 0; R.u = R.u === undefined ? u : R.u + (u - R.u) * 0.12; const e = 0.36 - 0.2 * R.u; R.v.setScale(e).setY(-14 - 206 * R.u + (Math.abs(u - R.u) > 0.002 ? Math.sin(t * 40) * 0.8 : 0)); R.g.setRotation(R.u * 40); const baja = on && metemano(s, R.z).length > 0; R.f.setVisible(on).setY(-96 + Math.sin(t * (baja ? 16 : 7)) * 6).setTint(baja ? 0xff8a6a : 0xffffff); },
  },
  altavoces: { // solo suena uno: vibra y lleva la flecha. Los apagados se quedan oscuros
    monta(g, R) { R.L = BAFLES.map(([u, ho]) => { const x = R.z.x0 + (R.z.x1 - R.z.x0) * u, y = ho / 100; return { x, y, l: g.add.image(x, y - 66, 'e_luz').setBlendMode('ADD').setDepth(capa(ho) - 0.06), c: [-96, -34].map(q => g.add.image(x, y + q, 'e_luz').setBlendMode('ADD').setDepth(capa(ho) - 0.04)), i: g.add.image(x, y - 4, 'av_m_altavoz').setOrigin(0.5, 1).setScale(0.45).setDepth(capa(ho) - 0.05) }; }); R.f = cosa(g, 'flecha', 0, 0, 23, 3.2).setAngle(90); R.b = g.add.rectangle(0, 0, 84, 12, TINTA).setDepth(23); R.q = g.add.rectangle(0, 0, 80, 8, VERDE).setOrigin(0, 0.5).setDepth(23.1); },
    pinta(g, R, s, on, t, hecho) { const a = on ? s.rt % BAFLES.length : -1; R.L.forEach((o, i) => { const suena = i === a, off = hecho || on && i < s.rt, late = Math.abs(Math.sin(t * 12)); /* luz detrás de cada uno para que no se pierdan en lo oscuro; al que suena se le encienden los conos */ o.l.setVisible(!off).setTint(suena ? 0x2ad8ff : 0xb070ff).setAlpha(suena ? 1 : 0.75).setDisplaySize(suena ? 230 + late * 40 : 170, suena ? 260 + late * 40 : 210); o.c.forEach(c => c.setVisible(suena).setTint(0x8df0ff).setAlpha(0.7 + late * 0.3).setDisplaySize(54 + late * 14, 54 + late * 14)); o.i.setTint(off ? 0x6a6478 : 0xffffff).setScale(0.45 * (suena ? 1 + Math.abs(Math.sin(t * 12)) * 0.05 : 1), 0.45 * (suena ? 1 + Math.abs(Math.sin(t * 12 + 1)) * 0.05 : 1)); }); const o = R.L[a], u = on ? s.rq / CABLE.tira : 0; R.f.setVisible(!!o); R.b.setVisible(!!o && u > 0); R.q.setVisible(!!o && u > 0); if (!o) return; R.f.setPosition(o.x, o.y - 158 + Math.sin(t * 7) * 5); R.b.setPosition(o.x, o.y - 134); R.q.setPosition(o.x - 40, o.y - 134).setScale(Math.max(0.01, u), 1); },
  },
  placas: {
    monta(g, R) { R.L = [0, 1, 2].map(() => ({ b: g.add.rectangle(0, 0, PLACAS.x / 50, PLACAS.ho / 50, 0x59647c, 0.9).setStrokeStyle(4, TINTA).setDepth(SUELO), c: g.add.rectangle(0, 0, PLACAS.x / 50 - 14, PLACAS.ho / 50 - 12, ORO).setDepth(SUELO + 0.05), f: cosa(g, 'flecha', 0, 0, 23, 1.6).setAngle(90) })); },
    pinta(g, R, s, on, t) { const P = on ? placas(s, R.z) : [], u = on ? s.rq / PLACAS.aguanta : 0; R.L.forEach((o, i) => { const p = P[i]; for (const k of ['b', 'c', 'f']) o[k].setVisible(!!p); if (!p) return; const x = p.x / 100, y = p.ho / 100; o.b.setPosition(x, y).setStrokeStyle(4, p.on ? VERDE : TINTA); o.c.setPosition(x, y).setFillStyle(p.on ? VERDE : ORO, p.on ? 0.55 : 0.5 + 0.2 * Math.sin(t * 6)).setScale(p.on ? 0.25 + 0.75 * u : 1, 1); o.f.setPosition(x, y - 118 + Math.sin(t * 8) * 5).setVisible(!p.on); }); },
  },
};
// La chapa dorada, dibujada una sola vez: el borde rizado, el disco y una estrella
function sello(g) {
  if (g.textures.exists('av_dorada')) return; const T = g.textures.createCanvas('av_dorada', 132, 132), c = T.getContext(), forma = (n, f) => { c.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 - Math.PI / 2, r = f(i, a); c.lineTo(66 + Math.cos(a) * r, 66 + Math.sin(a) * r); } c.closePath(); };
  c.lineJoin = 'round'; c.strokeStyle = '#1c0d10'; forma(180, (i, a) => 54 + Math.sin(a * 18) * 5); c.lineWidth = 12; c.stroke(); const d = c.createRadialGradient(48, 42, 6, 66, 66, 62); d.addColorStop(0, '#fffbe0'); d.addColorStop(0.45, '#ffcd46'); d.addColorStop(1, '#d9820f'); c.fillStyle = d; c.fill();
  c.beginPath(); c.arc(66, 66, 40, 0, 7); c.lineWidth = 4; c.strokeStyle = '#a8590a'; c.stroke(); forma(10, i => (i % 2 ? 13 : 30)); c.lineWidth = 7; c.strokeStyle = '#a8590a'; c.stroke(); c.fillStyle = '#fff6c8'; c.fill(); T.refresh();
}
// Las doradas: el doble que una moneda, sin girar y con un halo blanco que late, para que no parezcan otra moneda. La que está dentro de algo suelta un destello de vez en cuando
export class Doradas {
  constructor(g, E) { sello(g); this.g = g; this.E = E; this.L = E.oros.map(q => ({ q, h: g.add.image(q.x, 0, 'e_luz').setBlendMode('ADD').setScale(0.9).setAlpha(0.7).setDepth(capa(q.y * 100) + 0.04), o: sombraSuave(g, q.x, q.y, 34, 9).setDepth(SUELO), i: g.add.image(q.x, 0, 'av_dorada').setScale(0.42).setDepth(capa(q.y * 100) + 0.05), t: 0 })); }
  paso(s, dt, t, x, w) {
    vistas(s, this.E).forEach((q, i) => { const o = this.L[i], ve = q.ve, y = q.y - (q.alto || 34) + Math.sin(t * 3 + i) * 3; for (const k of ['h', 'o', 'i']) o[k].setVisible(ve); if (ve) { const u = Math.sin(t * 5) * 0.5 + 0.5; o.i.setY(y).setScale(0.42 + u * 0.03); o.h.setY(y).setScale(0.8 + u * 0.35).setAlpha(0.55 + u * 0.4); return; }
      if (q.k === 'barril' && !(s.oro & 1 << i) && Math.abs(q.x - x) < w / 2 && (o.t -= dt) < 0) { o.t = 1.7; this.g.X.destello(q.x + 8, q.y - 44, 70, [0xe07a0c, ORO, 0xfff6c8]); this.g.X.estrella(q.x + 8, q.y - 44, 26, [0xe07a0c, ORO, 0xffffff]); } });
  }
}

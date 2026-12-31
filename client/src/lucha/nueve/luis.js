// CABROTITI y baile de luis: bofetón con pañuelo, plancha gigante, rival colgado en una percha y dos chupitos: el suyo y el del otro
const PI = Math.PI, lim = (v, m) => Math.max(-m, Math.min(m, v)), COL = [0xff5a4a, 0xffd0b8, 0xffffff];
const bucle = (C, f) => { const e = C.g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto()) e.remove(); else f(C.g.time.now / 1000); } }); return () => e.remove(); };
export default {
  titulo: 'RAYA PERFECTA', objetos: ['luis_panuelo', 'luis_plancha', 'luis_percha', 'luis_pinza', 'luis_cuerda'],
  // Reverencia, paso atrás, puntapié sin arrugarse y brindis
  baile: [['reposo', 1, 0, 0], ['cabezazo', 1, 0, 0], ['reposo', 1, 1, 0], ['cabezazo', 1, 1, 0], ['patadafrontal', 0, 0, 1], ['patadafrontal', 1, 0, 0], ['trago', 1, 0, 0], ['trago', 2, 0, 1]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, x = lim(b.x, 500), oculto = (k, h, z) => X.obj(k, x, -900, h).setDepth(z).setVisible(false);
    const pan = oculto('luis_panuelo', 40, 21.8).setFlipX(d < 0).setOrigin(d > 0 ? 0.12 : 0.88, 0.1), pla = oculto('luis_plancha', 70, 21.6).setFlipX(d < 0), per = oculto('luis_percha', 60, 19.9), cue = oculto('luis_cuerda', 420, 19.8).setDisplaySize(9, 420), pin = [-1, 1].map(() => oculto('luis_pinza', 21, 21.7)), copa = [0, 1].map(() => oculto('luis_chupito', 24, 22));
    // El rival es un papel: ancho y alto por separado
    const P = { sx: 1, sy: 1 }; bucle(C, () => { b.k = C.k0 * (P.sx + P.sy) / 2; b.sq = (P.sx - P.sy) / (P.sx + P.sy) * Math.exp(13 * Math.min(0.05, C.g.game.loop.delta / 1000)); });
    // Dos bofetadas con el pañuelo
    a.clip('dash', 300); await X.a(a, { x: x - d * 66 }, 160, 'Quad.out'); pan.setVisible(true);
    for (let i = 0; i < 2; i++) { const s = i ? -1 : 1; C.pose(a, 'directo', 0); pan.setPosition(a.x - d * 14, -52).setAngle(-60 * d); await X.t(90); C.pose(a, 'directo', 1); C.bote(a); X.a(pan, { x: a.x + d * 56, y: -64, angle: s * 30 * d }, 60); X.arco(x - d * 12, -74, 0, 110, s * d, COL); X.estrella(x, -78, 60, COL); X.rotuloMundo('¡PLAS!', x + s * d * 26, -112 - i * 14); b.face = s * d; C.pose(b, 'dano', 0); o.son('hit', 1.5 + i * 0.2); o.sacude(7); await X.t(130); }
    pan.setVisible(false); b.face = -d; C.pose(b, 'vuela', 1); await X.a(b, { y: -34 }, 90, 'Quad.out'); await X.a(b, { y: 0 }, 90, 'Quad.in'); C.pose(b, 'tirado', 0); o.son('down'); X.humo(x, -4, 30, 0xe8d8cc);
    // La plancha
    C.pose(a, 'burla', 1); C.bote(a); X.rotuloMundo('¡QUÉ ARRUGAS!', a.x, -122); X.a(a, { x: x - d * 146 }, 260); X.sombra(x - d * 82, 2, 120, 330); await X.t(270); const p0 = x - d * 92, p1 = x + d * 92; pla.setVisible(true).setPosition(p0, -420); await X.a(pla, { y: -34 }, 150, 'Quad.in'); o.son('slam'); o.sacude(12); X.grieta(p0, 0, 150, COL); C.pose(a, 'hombro', 1); await X.t(70);
    for (const [i, x1, sy, ms] of [[0, p1, 0.36, 400], [1, p0, 0.14, 330]]) { const x0 = pla.x, s0 = P.sy; let n = -1; o.son('dash', 0.7 + i * 0.2); await X.cuenta(ms, q => { pla.setPosition(x0 + (x1 - x0) * q, -34 - (1 - q) * (i ? 5 : 12) * Math.sin(q * PI)); P.sy = s0 + (sy - s0) * q; P.sx = 1 + (1 - P.sy) * 0.22; const m = Math.floor(q * 5); if (m !== n) { n = m; X.humo(pla.x - (x1 > x0 ? 40 : -40), -16, 26, 0xffffff); o.sacude(3); } }); }
    X.rotuloMundo('¡PSSSSS!', x, -60); for (const k of [-34, 0, 34]) X.humo(x + k, -10, 34, 0xffffff); o.son('jump2', 0.6); X.a(pla, { y: -520 }, 220, 'Quad.in');
    // Percha: sube tieso como un papel y se queda girando
    C.pose(a, 'burla', 2); const pies = -34, cuelga = (y, k) => { per.setPosition(x, y - 93).setScale(60 / per.height * k, 60 / per.height); cue.setPosition(x + 3 * k, y - 118 - 210); pin.forEach((p, i) => p.setPosition(x + (i ? 1 : -1) * 27 * k, y - 76)); }; cuelga(-430, 1); per.setVisible(true); cue.setVisible(true); await X.cuenta(190, q => cuelga(-430 + (430 - 4) * q, 1)); o.son('check', 0.8); C.pose(b, 'mareo', 0); b.som.setVisible(false); pin.forEach(p => p.setVisible(true)); P.sx = 1; P.sy = 0.14; await X.cuenta(230, q => { const k = Math.sin(q * PI / 2); P.sy = 0.14 + 0.92 * k; P.sx = 0.86; b.y = pies * k; cuelga(b.y, 1); });
    const t0 = C.g.time.now / 1000; bucle(C, t => { const k = Math.abs(Math.cos((t - t0) * 2.3)) * 0.86 + 0.08; P.sx = k; P.sy = 1.04; b.y = pies + Math.sin((t - t0) * 5) * 2; cuelga(b.y, k); }); X.destello(x, -58, 150, COL); X.rotuloMundo('¡CLIN!', x + d * 46, -70); o.son('check', 1.4);
    // Brinda, se bebe el suyo y también el del rival
    a.face = d; const boca = [a.x + d * 17, -76]; C.pose(a, 'trago', 1); copa[0].setPosition(a.x + d * 36, -96).setVisible(true); copa[1].setPosition(a.x + d * 66, -13).setVisible(true); X.rotuloMundo('¡SALUD!', a.x, -128); C.cartel('PLANCHADO Y COLGADO', 1250, 0.24, 7); await X.t(260);
    for (let i = 0; i < 2; i++) { if (i) { X.rotuloMundo('Y EL TUYO', a.x, -128); await X.a(copa[1], { x: a.x + d * 34, y: -90 }, 150, 'Quad.out'); } C.pose(a, 'trago', 2); await X.a(copa[i], { x: boca[0], y: boca[1], angle: -d * 100 }, 120); o.son('drink', 1 + i * 0.2); C.bote(a); await X.t(150); copa[i].setVisible(false); X.trozo('luis_chupito', copa[i].x, copa[i].y, 22); }
    C.pose(a, 'victoria', 1); C.bote(a); await X.t(330);
  },
};

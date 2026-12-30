// CABROTITI y baile de Peter. La revisión: sillón, jeringa, tirón de muela, pegatina de valiente y a dormir a mitad del saludo
const PI = Math.PI, INK = 0x240f08, lim = (v, m) => Math.max(-m, Math.min(m, v));
export default {
  titulo: 'LA REVISIÓN', objetos: ['peter_sillon', 'peter_pegatina'],
  // Se va durmiendo de pie, da la cabezada, se cae y se levanta saludando como si nada
  baile: [['mareo', 0, 0, 0], ['mareo', 0, 1, 0], ['cabezazo', 1, 0, 0], ['cabezazo', 0, 0, 1], ['cabezazo', 1, 1, 0], ['tirado', 0, 0, 0], ['levanta', 1, 0, 0], ['lanza', 1, 0, 1]],
  async remate(C, X, a, b) {
    const o = C.o, g = C.g, d = a.face, cx = lim(a.x + d * 104, 540), ax = cx - d * 104, nada = () => {};
    const sil = X.obj('peter_sillon', cx + d * 460, -41, 86).setDepth(19).setFlipX(d > 0), jer = X.obj('peter_jeringa', ax, -66, 58).setDepth(22).setFlipX(d < 0).setVisible(false), mue = X.obj('peter_muela', cx, -90, 74).setDepth(23).setVisible(false), peg = X.obj('peter_pegatina', ax, -70, 34).setDepth(22.5).setVisible(false), hilo = g.add.graphics().setDepth(21.5); C.cosas.push(hilo); const j0 = jer.scale, m0 = mue.scale, p0 = peg.scale;
    // Rival y sillón se mueven juntos: inclinación y salto
    const S = { an: 0, y: 0, dx: 0 }, junta = () => { sil.setRotation(S.an).setPosition(cx + S.dx, -41 + S.y); b.ang = S.an; b.x = cx + d * 9 + S.dx + Math.sin(S.an) * 25; b.y = -24 + S.y; peg.enPecho && peg.setPosition(b.x + d * 2 + Math.sin(S.an) * 40, b.y - 44).setRotation(S.an - 0.15); };
    // El sillón entra y lo recoge
    C.pose(a, 'directo', 0); X.a(a, { x: ax }, 200); C.pose(b, 'cubre'); X.a(sil, { x: cx }, 260, 'Quad.out').catch(nada); o.son('dash'); await X.t(150); C.pose(b, 'dospies', 0); await X.a(b, { x: cx + d * 9, y: -70 }, 90, 'Quad.out'); await X.a(b, { y: -24 }, 90, 'Quad.in'); C.bote(b); X.humo(cx + d * 30, -3, 24, 0xe8d8cc); o.son('slam', 1.3);
    for (let i = 0; i < 2; i++) { o.son('ui', 0.7 + i * 0.3); await X.cuenta(95, q => { S.y = -Math.sin(q * PI) * 9; junta(); }); }
    // La jeringa: enorme, para nada
    C.pose(a, 'directo', 1); C.bote(a); jer.setVisible(true).setPosition(ax + d * 12, -52).setScale(j0 * 0.2); C.titulo?.destroy(); X.rotuloMundo('UNA PEQUEÑA PRESIÓN…', ax + d * 50, -122); o.son('flash', 0.8); await X.a(jer, { scale: j0 }, 170, 'Back.out'); await X.cuenta(420, q => { S.dx = Math.sin(q * 90) * 2.2; junta(); jer.setX(ax + d * (12 - q * 22)); }); S.dx = 0; junta();
    await X.a(jer, { x: ax + d * 27 }, 110, 'Quad.in'); X.estrella(cx - d * 8, -52, 46); X.rotuloMundo('PIC', cx, -112); o.son('ui', 1.7); C.bote(b); await X.t(240); X.a(jer, { scale: 0, angle: -d * 200 }, 130).then(() => jer.setVisible(false)).catch(nada);
    // El hilo y los tirones
    C.pose(a, 'dosmanos', 1); a.x = ax + d * 10; o.son('weapon', 1.2); const tira = f => { a.ang = -d * f * 0.012; const x0 = a.x + d * 36, y0 = -44, x1 = b.x - d * 14, y1 = b.y - 60; hilo.clear(); for (const [w, c] of [[8, INK], [3.6, 0xffffff]]) hilo.lineStyle(w, c).lineBetween(x0, y0, x1, y1); };
    for (const f of [12, 20]) { o.son('swing', 0.8); await X.cuenta(190, q => { const k = Math.sin(q * PI); a.x = ax + d * 10 - d * f * k; S.an = -d * 0.012 * f * k; S.dx = -d * k * 3; junta(); tira(f * k); }); C.bote(b); }
    o.son('carga', 1.4); await X.cuenta(420, q => { a.x = ax + d * (10 - q * 34); S.an = -d * q * 0.26; S.dx = -d * q * 6 + Math.sin(q * 70) * 1.6; junta(); tira(26 * q); });
    // ¡Fuera! Sale una muela más grande que su cabeza
    hilo.clear(); const xm = cx - d * 12, ym = -92; X.golpe(xm, ym, -d, 2); X.pixeles(xm, ym, 14, [0xffffff, 0x50dcff]); o.son('boom', 1.3); o.sacude(15); mue.setVisible(true).setPosition(xm, ym); a.ang = 0; C.pose(a, 'levanta', 1); a.x = ax - d * 22; C.bote(a); C.pose(b, 'dospies', 0); C.bote(b);
    X.cuenta(420, q => { S.an = d * 0.2 * Math.sin(q * PI * 3) * (1 - q); S.dx = 0; junta(); }).catch(nada); const xf = ax + d * 34; await X.cuenta(400, q => mue.setPosition(xm + (xf - xm) * q, ym + (-37 - ym) * q - Math.sin(q * PI) * 84).setAngle(-d * 720 * q)); mue.setAngle(0); X.humo(xf, -3, 28, 0xffffff); X.rotuloMundo('¡HOLA!', xf, -90); o.son('bounce', 1.2);
    await X.cuenta(170, q => mue.setScale(m0 * (1 + Math.sin(q * PI) * 0.2), m0 * (1 - Math.sin(q * PI) * 0.2)).setY(-37 + Math.sin(q * PI) * 7));
    // Pegatina de valiente
    C.pose(a, 'directo', 1); a.x = ax; C.bote(a); peg.setVisible(true).setPosition(ax + d * 40, -74).setScale(p0 * 2.2); o.son('throw'); await X.a(peg, { x: b.x + d * 2, y: b.y - 44, scale: p0, angle: d * 360 }, 170, 'Quad.in'); peg.enPecho = true; junta(); C.bote(b); X.estrella(peg.x, peg.y, 70, [0xe88c14, 0xffcd46, 0xfffaeb]); o.son('check'); C.cartel('¡QUÉ VALIENTE!', 1150, 0.24, 7);
    this.mece(C, S, junta);
    // Saluda; la muela corre a taparle la cremallera y él ya está dormido
    C.pose(a, 'lanza', 1); C.bote(a); X.a(mue, { x: ax + d * 7, y: -31, scale: m0 * 0.72 }, 170, 'Back.out').then(() => this.tapa(C, mue, m0 * 0.72)).catch(nada); await X.cuenta(420, q => { a.ang = Math.sin(q * PI * 4) * 0.09; }); a.ang = 0;
    C.pose(a, 'mareo', 0); o.son('down', 0.8); for (let i = 0; i < 3; i++) { X.rotuloMundo('Z', ax - d * (10 + i * 14), -106 - i * 10); await X.a(a, { ang: d * (i % 2 ? 0.05 : 0.16) }, 190, 'Sine.inOut'); }
  },
  // El sillón se queda meciendo al valiente
  mece(C, S, junta) { const g = C.g, t0 = g.time.now, e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto()) { e.remove(); return; } S.an = Math.sin((g.time.now - t0) / 468 * PI) * 0.06; junta(); } }); },
  tapa(C, m, k) { const g = C.g, e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto() || !m.active) { e.remove(); return; } const q = Math.abs(Math.sin(g.time.now / 468 * PI)); m.setY(-28 - q * 5).setScale(k * (1.04 - q * 0.06), k * (0.96 + q * 0.06)); } }); },
};

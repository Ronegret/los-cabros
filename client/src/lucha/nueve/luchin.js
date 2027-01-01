// CABROTITI y baile de Luchín: abre el programa, le llueven los juguetes de su hijo y cierra con un micrófono gigante
const lim = (v, m) => Math.max(-m, Math.min(m, v)), COL = [0x3a1a9a, 0x9a6bff, 0xf0e6ff], nada = () => {};
export default {
  titulo: 'ÚLTIMO EPISODIO', objetos: [],
  baile: [['baile', 0, 0, 0], ['baile', 1, 0, 1], ['baile', 2, 0, 0], ['baile', 3, 0, 1], ['burla', 1, 0, 0], ['burla', 2, 0, 1], ['burla', 3, 0, 0], ['baile', 0, 1, 0], ['baile', 1, 1, 1], ['victoria', 1, 0, 0], ['victoria', 2, 0, 1], ['burla', 4, 0, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, x = lim(b.x, 460), J = ['robot', 'dino', 'oso', 'dino', 'robot', 'oso'].map((k, i) => X.obj('luchin_' + k, x + (i - 2.5) * 26, -520, 46).setDepth(i % 2 ? 22 : 19).setVisible(false)), mic = X.obj('luchin_micro', x, -640, 210).setDepth(21.6).setVisible(false);
    C.pose(a, 'podcast', 0); await X.a(a, { x: x - d * 120 }, 160, 'Quad.out'); X.rotuloMundo('¡BIENVENIDOS AL PROGRAMA!', a.x, -128); await X.t(520);
    for (let i = 0; i < 3; i++) { C.pose(a, 'podcast', 1 + i % 2); C.bote(a); X.onda(x - d * 40, -60, 80 + i * 40, 260); C.pose(b, i % 2 ? 'mareo' : 'dano', 0); o.son('uh', 0.9 + i * 0.15); o.sacude(5); await X.t(190); }
    C.pose(a, 'burla', 2); C.pose(b, 'mareo', 1); X.rotuloMundo('¡PERDÓN, HIJO!', a.x, -128); J.forEach((c, i) => C.g.time.delayedCall(i * 110, () => { if (!c.active) return; c.setVisible(true); X.a(c, { y: i % 2 ? -16 : -70, angle: (i % 2 ? 1 : -1) * 40 }, 260, 'Quad.in').then(() => { X.estrella(c.x, c.y, 44, COL); C.pose(b, i % 2 ? 'danobajo' : 'dano', 0); o.son('bounce', 0.9 + i * 0.1); o.sacude(5); return X.a(c, { x: c.x + (i - 2.5) * 30, y: -16 }, 200, 'Quad.in'); }).catch(nada); })); await X.t(1120);
    C.pose(a, 'podcast', 2); X.rotuloMundo('¡Y CORTAMOS!', a.x, -128); X.sombra(x, 2, 190, 330); await X.t(280); mic.setVisible(true).setAngle(d * 12); await X.a(mic, { y: -100 }, 170, 'Quad.in'); C.pose(b, 'tirado', 0); X.grieta(x, 0, 320, COL); X.golpe(x, -20, d, 3); o.son('boom'); o.sacude(18); await X.t(240);
    C.pose(a, 'victoria', 1); C.bote(a); C.cartel('DALE A LIKE Y SUSCRÍBETE', 1100, 0.24, 6); await X.t(1000);
  },
};

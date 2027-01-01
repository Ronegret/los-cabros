// CABROTITI y baile de Marcial: combinación de boxeo, foto con flash, lluvia de carteras vacías y plancha de lucha libre
const lim = (v, m) => Math.max(-m, Math.min(m, v)), COL = [0xb01028, 0xff5a4a, 0xffe8d0], nada = () => {};
export default {
  titulo: 'NI UN EURO', objetos: [],
  baile: [['baile', 0, 0, 0], ['baile', 1, 0, 1], ['baile', 2, 0, 0], ['baile', 3, 0, 1], ['burla', 1, 0, 0], ['burla', 2, 0, 0], ['burla', 3, 0, 1], ['baile', 0, 1, 0], ['baile', 1, 1, 1], ['victoria', 1, 0, 0], ['victoria', 2, 0, 1], ['burla', 4, 0, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, x = lim(b.x, 460), car = [0, 1, 2, 3, 4, 5, 6].map(i => X.obj('marcial_billetera', x + (i - 3) * 34, -520, 25).setDepth(i % 2 ? 22 : 19).setVisible(false));
    a.clip('dash', 300); await X.a(a, { x: x - d * 56 }, 160, 'Quad.out');
    for (let i = 0; i < 6; i++) { C.pose(a, i % 2 ? 'gancho' : 'jab', 1); C.bote(a); X.estrella(x + d * (i % 3) * 8, -60 - (i % 2) * 24, 56, COL); C.pose(b, i % 2 ? 'dano' : 'danobajo', 0); o.son('hit', 1 + i * 0.1); o.sacude(5); await X.t(95); }
    C.pose(b, 'mareo', 0); C.pose(a, 'camara', 0); await X.a(a, { x: x - d * 128 }, 170, 'Quad.out'); X.rotuloMundo('¡SONRÍE!', x, -128); await X.t(330); C.pose(a, 'camara', 1); C.bote(a); X.blanco(160); X.destello(x, -60, 300, COL); o.son('flash'); C.pose(b, 'dano', 0); b.im.setTint(0x9aa0b4); await X.t(420); b.im.clearTint();
    C.pose(a, 'burla', 2); C.pose(b, 'mareo', 1); X.rotuloMundo('¡PAGA TÚ!', a.x, -128); car.forEach((c, i) => C.g.time.delayedCall(i * 70, () => { if (!c.active) return; c.setVisible(true); X.a(c, { y: -10 - (i % 3) * 5, angle: (i % 2 ? 1 : -1) * (160 + i * 20) }, 300, 'Quad.in').then(() => { X.humo(c.x, -4, 18, 0xe8d8cc); o.son('block', 1.2); }).catch(nada); })); await X.t(860);
    C.pose(a, 'salto', 1); o.son('jump2'); await X.a(a, { x, y: -230 }, 260, 'Quad.out'); C.pose(a, 'plancha', 1); X.sombra(x, 2, 180, 260); await X.t(190); await X.a(a, { y: -18 }, 120, 'Quad.in'); C.pose(b, 'tirado', 0); X.grieta(x, 0, 320, COL); X.golpe(x, -20, d, 3); o.son('boom'); o.sacude(18); await X.t(220);
    await X.a(a, { x: x - d * 96, y: 0 }, 200, 'Quad.out'); C.pose(a, 'victoria', 1); C.bote(a); C.cartel('LA CUENTA, PARA TI', 1100, 0.24, 7); await X.t(900);
  },
};

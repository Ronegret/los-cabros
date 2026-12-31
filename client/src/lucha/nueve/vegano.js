// CABROTITI y baile de El Vegano: planta al rival en una maceta, lo riega y le sale un girasol en la cabeza
const PI = Math.PI;
export default {
  titulo: 'A LA MACETA', objetos: ['vegano_maceta', 'vegano_tierra', 'vegano_regadera', 'vegano_flor'],
  // Brincos de conejo, siempre en el aire, y dedo arriba para explicarte la dieta
  baile: [['baile', 0, 0, 1], ['baile', 1, 0, 0], ['baile', 2, 0, 1], ['baile', 3, 0, 0], ['baile', 0, 1, 1], ['baile', 1, 1, 0], ['baile', 2, 1, 1], ['baile', 3, 1, 0], ['trago', 1, 0, 0], ['trago', 2, 0, 0], ['trago', 3, 0, 1], ['burla', 2, 0, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, g = X.g, x = Math.max(-420, Math.min(420, b.x)), AGUA = [0x2f7fe0, 0x7cc8ff, 0xffffff], TIERRA = [0x5b3216, 0x8a5428, 0xc99a62], V = X.s;
    const M = X.obj('vegano_maceta', x, -400, 74).setDepth(21.5), T = X.obj('vegano_tierra', x, -400, 22).setDepth(19), R = X.obj('vegano_regadera', x, -60, 46).setDepth(23).setFlipX(d < 0).setVisible(false), F = X.obj('vegano_flor', x, -90, 78).setOrigin(0.5, 0.98).setDepth(21.2).setVisible(false), f0 = F.scale, gotas = [...Array(12)].map(() => { const c = g.add.circle(0, 0, 3, 0x7cc8ff).setStrokeStyle(1.6, 0x240f08).setDepth(22.5).setVisible(false); C.cosas.push(c); return c; });
    const pon = (y, k = 0) => { M.setPosition(x, y - 36); T.setPosition(x, y - 61 + k); };
    // patada de conejo hacia arriba
    b.x = x; a.clip('dash', 300); await X.a(a, { x: x - d * 58 }, 150, 'Quad.out'); C.pose(a, 'conejo', 0); C.bote(a); await X.t(170); C.pose(a, 'conejo', 1); C.bote(a); X.arco(x - d * 10, -60, -1.3 * d, 150, d); X.golpe(x, -70, d, 2); o.son('boom'); o.sacude(14); C.pose(b, 'vuela', 1); X.pausa(90); X.a(b, { y: -620, ang: d * PI * 4 }, 420, 'Quad.out').catch(() => {}); await X.t(300);
    // cae la maceta; él la mide con el pie
    X.sombra(x, 2, 120, 200); C.pose(a, 'aterriza', 0); X.a(a, { x: x - d * 104 }, 200).catch(() => {}); await X.t(130); b.im.setVisible(false); b.som.setVisible(false); await X.cuenta(190, q => pon(-400 * (1 - q * q))); o.son('slam'); o.sacude(9); X.humo(x - 34, -4, 26, 0xe8d8cc); X.humo(x + 34, -4, 26, 0xe8d8cc); await X.cuenta(130, q => pon(-Math.sin(q * PI) * 8)); pon(0); X.sombra(x, -58, 56, 260); await X.t(200);
    // plantado hasta el cuello, de pie y muy derecho
    const Y = -13; b.k = C.k0 * 0.9; b.ang = 0; b.x = x; b.face = -d; b.y = -560; C.pose(b, 'reposo', 0); b.im.setVisible(true).setDepth(20); o.son('vuela'); await X.a(b, { y: Y }, 200, 'Quad.in'); b.im.setDepth(20); b.sq = 0.3; o.son('slam', 0.9); o.sacude(14); for (const s of [-1, 1]) C.moja(x + s * 18, -68, s, 62, TIERRA); X.pausa(80); C.pose(b, 'dano', 1); await X.cuenta(170, q => pon(-Math.sin(q * PI) * 6)); pon(0); await X.t(130);
    // lo riega
    R.setVisible(true).setPosition(a.x + d * 34, -50); C.pose(a, 'gancho', 0); o.son('ui', 1.3); X.a(a, { x: x - d * 88 }, 200).catch(() => {}); await X.t(90); C.pose(a, 'gancho', 1); C.bote(a); await X.cuenta(170, q => { R.setPosition(a.x + d * 36, -80 - q * 44).setAngle(d * 38 * q); }); o.son('drink', 1.3); C.pose(b, 'cubre', 0); let s = 0;
    await X.cuenta(640, q => { gotas.forEach((c, i) => { const u = (q * 3 + i / 12) % 1; c.setVisible(true).setPosition(R.x + d * (26 + u * 26) + (i % 3 - 1) * 7, R.y + 12 + u * u * 26); }); const n = Math.floor(q * 4); if (n !== s) { s = n; o.son('drink', 1.3 + n * 0.12); b.sq = 0.1; X.onda(x, -98, 26, 160, 0.4, AGUA); } R.setAngle(d * (38 + Math.sin(q * 30) * 4)); }); gotas.forEach(c => c.setVisible(false)); X.a(R, { x: x - d * 72, y: -22, angle: 0 }, 200, 'Quad.in').then(() => X.a(R, { alpha: 0 }, 160)).catch(() => {}); /* al ganar ya la lleva dibujada en la mano */ X.a(a, { x: x - d * 122 }, 220, 'Quad.out').catch(() => {});
    // brota la flor
    C.pose(b, 'dano', 1); C.pose(a, 'victoria', 2); const cab = () => b.y - 83; F.setVisible(true).setPosition(x, cab()).setScale(f0 * 0.05); o.son('jump2', 0.8); await X.cuenta(300, q => { F.setPosition(x, cab()).setScale(f0 * (0.1 + q * 0.3), f0 * q * 0.55); M.setAngle(Math.sin(q * 40) * 1.5); }); M.setAngle(0); o.son('check', 1.2); X.estrella(x, -136, 64, V); X.pixeles(x, -130, 16, [0xffd21f, 0x7ed63c, 0xffffff]); C.cartel('¡100 % ECOLÓGICO!', 1100, 0.155, 6); C.pose(a, 'victoria', 3); C.bote(a);
    await X.cuenta(230, q => F.setPosition(x, cab()).setScale(f0 * (1 + Math.sin(q * PI * 2) * 0.22 * (1 - q)) * (0.4 + 0.6 * Math.min(1, q * 2)))); this.sigue(C, X, b, F, f0, x, Y); await X.t(620);
  },
  // El girasol se mece y él, plantado, se mece con él
  sigue(C, X, b, F, f0, x, Y) {
    const g = X.g, t0 = g.time.now, e = g.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (C.roto() || !F.active || !b.im.active) { e.remove(); return; } const t = (g.time.now - t0) / 468, s = Math.sin(t * PI), n = Math.floor(t / 2); b.y = Y; b.ang = s * 0.05; b.x = x; if (n !== b.pat) { b.pat = n; C.pose(b, n % 2 ? 'reposo' : 'dano', n % 2 ? 0 : 1); } const q = Math.abs(Math.sin(t * PI)); F.setPosition(x + s * 4.4, Y - 83).setAngle(s * 11).setScale(f0 * (1 + q * 0.04), f0 * (1 - q * 0.04));
    } });
  },
};

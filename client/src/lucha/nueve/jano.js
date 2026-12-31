// CABROTITI y baile de Jano. Punto, set y partido: tres saques, el rival hecho pelota, un raquetazo y a esperar encima de la cinta de la red
const PI = Math.PI, lim = (v, m) => Math.max(-m, Math.min(m, v)), CAL = [0xb9c4d0, 0xffffff, 0xffffff];
export default {
  titulo: 'PUNTO, SET Y PARTIDO', objetos: ['jano_red'],
  // Guitarra con la raqueta, saltos en cuclillas, la raqueta girando en el dedo y de rodillas
  baile: [['baile', 0, 0, 0], ['baile', 1, 0, 1], ['baile', 0, 1, 0], ['baile', 1, 1, 1], ['baile', 2, 0, 1], ['baile', 2, 1, 1], ['baile', 3, 0, 0], ['victoria', 0, 0, 1]],
  async remate(C, X, a, b) {
    const o = C.o, g = C.g, d = a.face, nx = lim(a.x + d * 92, 500), ax = nx - d * 92, bx = nx + d * 96, by = -45;
    const linea = g.add.rectangle(bx, 5, 120, 6, 0xffffff).setStrokeStyle(2, 0x240f08).setDepth(16.4).setScale(0, 1), red = X.obj('jano_red', nx, 80, 64).setDepth(20.6), raq = X.obj('jano_raqueta', ax, -40, 64).setOrigin(0.5, 0.92).setDepth(21).setVisible(false), pel = X.obj('jano_pelota', ax, -70, 20).setDepth(22).setVisible(false), fue = X.obj('jano_pelota_fuego', ax, -70, 40).setDepth(22).setFlipX(d < 0).setVisible(false); C.cosas.push(linea); red.scaleX *= 0.68; const r0 = raq.scale;
    // La raqueta ya va dibujada en su mano; la suelta solo sale cuando la tira al público
    let gi = 0; const alza = () => C.pose(a, gi % 2 ? 'dosmanos' : 'derecha', 0), da = () => { C.pose(a, gi++ % 2 ? 'dosmanos' : 'derecha', 1); C.bote(a); o.son('swing'); X.arco(a.x + d * 34, -72, 0.5 * d, 96, d); };
    // El rival hecho una pelota: se coloca por el centro del cuerpo
    const bola = (x, y, an) => { b.ang = an; b.x = x - 28 * Math.sin(an); b.y = y + 28 * Math.cos(an); }, va = (x0, y0, x1, y1, ms, alto, v, f = q => q) => X.cuenta(ms, q => { const p = f(q); bola(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p - Math.sin(p * PI) * alto, v * q); });
    a.clip('dash', 300); C.pose(b, 'cubre'); X.a(a, { x: ax }, 170); X.a(b, { x: bx }, 170); X.a(linea, { scaleX: 1 }, 200); o.son('bounce', 0.8); await X.a(red, { y: -30 }, 190, 'Back.out'); X.humo(nx, -3, 24, 0xe8d8cc);
    // Quince y treinta
    C.pose(a, 'saque', 0); pel.setVisible(true).setPosition(ax + d * 26, -104); await X.a(pel, { y: -150 }, 130, 'Quad.out'); alza(); await X.a(pel, { y: -112 }, 80, 'Quad.in');
    for (const [tanto, y, c] of [['QUINCE', -74, 'dano'], ['TREINTA', by, 'danobajo']]) {
      da(); X.traza(pel, 130); await X.a(pel, { x: bx - d * 14, y }, 120); X.estrella(bx - d * 14, y, 66); o.son('hit', y === by ? 1.3 : 1.1); o.sacude(5); C.pose(b, c, 0); C.bote(b); X.rotuloMundo(tanto, bx, -112); alza();
      const x0 = pel.x; await X.cuenta(250, q => pel.setPosition(x0 + (ax + d * 26 - x0) * q, y + (-112 - y) * q - Math.sin(q * PI) * 46));
    }
    // Cuarenta, con la pelota ardiendo: se lo lleva y vuelve rodando por el aire
    pel.setVisible(false); fue.setVisible(true).setPosition(ax + d * 40, -84); C.pose(a, 'saque', 2); C.bote(a); o.son('swing', 0.8); X.arco(a.x + d * 34, -84, 0.4 * d, 130, d); await X.a(fue, { x: bx - d * 20, y: by }, 90); fue.setVisible(false); X.golpe(bx, by, d, 2); X.rotuloMundo('CUARENTA', bx, -112); o.son('boom'); o.sacude(14); C.pose(b, 'doble', 2); C.pose(a, 'globo', 0);
    await va(bx, by, bx + d * 170, -120, 170, 20, d * 7); X.estrella(bx + d * 196, -120, 70, CAL); o.son('bounce'); o.sacude(5);
    await va(bx + d * 170, -120, ax + d * 58, -84, 260, 40, -d * 8); C.pose(a, 'globo', 1); C.bote(a); X.arco(ax + d * 40, -96, -1.1 * d, 170, d); X.golpe(ax + d * 58, -90, d, 2); o.son('boom', 1.1); o.sacude(16);
    X.traza({ get x() { return b.x; }, get y() { return b.y - 28; } }, 240); await va(ax + d * 58, -90, nx, -520, 260, 0, d * 9, q => 1 - (1 - q) ** 2); C.pose(a, 'globo', 2); X.sombra(nx, 2, 90, 330); await X.t(130);
    // Cae en la cinta y se lo piensa
    const Y = -90; await va(nx, -520, nx, Y, 200, 0, d * PI * 2, q => q * q); o.son('bounce', 0.7); X.rotuloMundo('¿Y…?', ax + d * 6, -96); const s = red.scaleY, cae = q => red.setScale(red.scaleX, s * (1 - q)).setY(-30 + 32 * q);
    await X.cuenta(920, q => { const w = Math.sin(q * PI * 3.5) * (0.35 + q * 0.75) * -d, k = Math.max(0, 1 - q * 5); bola(nx + w * 13, Y - Math.abs(Math.sin(q * PI * 10)) * 16 * k + Math.abs(w) * 2, w * 0.75); cae(Math.sin(q * PI * 10) ** 2 * 0.12 * k); }); cae(0);
    const x0 = nx + d * 14; await va(x0, Y, bx, -22, 200, 26, d * 1.6); b.ang = 0; b.x = bx; b.y = 0; C.pose(b, 'tirado'); C.bote(b); X.grieta(bx, 0, 150, CAL); X.humo(bx - 34, -4, 26); X.humo(bx + 34, -4, 26); o.son('slam'); o.sacude(12);
    // Lo canta, tira la raqueta al público y la pelota se queda botando encima
    C.pose(a, 'victoria', 2); C.bote(a); this.sigue(C, b, pel, bx); C.cartel('¡HA ENTRADO!', 1000, 0.24, 8); o.son('win', 1.1); await X.t(420); C.pose(a, 'victoria', 3); C.bote(a); raq.setVisible(true).setPosition(ax - d * 26, -86); X.a(raq, { x: ax - d * 130, y: -380, angle: -d * 900, scale: r0 * 0.5 }, 620, 'Quad.out').then(() => raq.setVisible(false)).catch(() => {}); await X.t(640);
  },
  // Un bote por tiempo de la música, hasta que se limpia
  sigue(C, b, pel, x) { const g = C.g, t0 = g.time.now; let n = -1; pel.setVisible(true).setPosition(x, -260); const e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto() || !pel.active) { e.remove(); return; } const t = (g.time.now - t0) / 468 - 0.4, k = Math.floor(t); if (t < 0) { pel.setY(-260 + 224 * ((t + 0.4) / 0.4) ** 2); return; } if (k !== n) { n = k; b.sq = 0.14; if (k < 4) C.o.son('bounce', 1.5, 0.4); } pel.setPosition(x, -36 - Math.sin((t % 1) * PI) * 52).setAngle(t * 120); } }); },
};

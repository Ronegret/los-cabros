// CABROTITI y baile de Sammy. Lanza la jarra al techo, baila con el rival hecho un trapo y la caza antes de que caiga una gota
const PI = Math.PI, lim = (v, m) => Math.max(-m, Math.min(m, v)), ORO = [0xe88c14, 0xffcd46, 0xfffaeb];
export default {
  titulo: 'EL ÚLTIMO BAILE', objetos: ['sammy_bola'],
  // Paso, paso, vuelta y parada en seco
  baile: [['baile', 0, 0, 0], ['baile', 1, 0, 1], ['baile', 2, 0, 0], ['baile', 3, 0, 1], ['baile', 0, 1, 0], ['baile', 1, 1, 1], ['girosalsa', 0, 1, 0], ['vueltaymedia', 1, 0, 0], ['victoria', 0, 0, 0], ['burla', 0, 0, 1], ['victoria', 1, 0, 0], ['victoria', 2, 0, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, x0 = lim(a.x, 500), cx = x0 + d * 46, nada = () => {};
    const jar = X.obj('sammy_jarra', a.x + d * 26, -92, 36).setDepth(22).setVisible(false), bol = X.obj('sammy_bola', cx, -330, 54).setDepth(15), mar = X.obj('sammy_maracas', cx, -90, 46).setDepth(23).setVisible(false), N = [0, 1, 2, 3, 4, 5].map(() => X.obj('migue_notas', cx, -60, 28).setDepth(24).setVisible(false)), j0 = jar.scale, b0 = bol.scale;
    const nota = i => { const n = N[i % N.length], s = i % 2 ? 1 : -1; n.setVisible(true).setAlpha(1).setPosition(cx + s * 40, -70); X.a(n, { x: cx + s * 96, y: -140, alpha: 0, angle: s * 30 }, 420, 'Quad.out').catch(nada); };
    this.gira(C, bol, b0);
    // La jarra, al techo. Todo lo demás pasa mientras está arriba
    C.pose(a, 'baile', 1); C.pose(b, 'cubre'); await X.t(230); jar.setPosition(a.x + d * 38, -124).setVisible(true); C.pose(a, 'lleva', 0); C.bote(a); o.son('throw'); X.rotuloMundo('¡AHORA VUELVO!', a.x - d * 96, -60); X.a(jar, { y: -620, angle: d * 720 }, 330, 'Quad.out').catch(nada); X.a(bol, { y: -176 }, 420, 'Back.out').catch(nada); await X.t(260);
    a.clip('dash', 200); await X.a(a, { x: b.x - d * 40 }, 100); X.a(b, { x: cx + d * 34 }, 90).catch(nada); await X.a(a, { x: cx - d * 34 }, 90);
    // Salsa: dan vueltas uno alrededor del otro y en cada tiempo le suena una maraca en la cabeza
    const PA = [['lanzalata', 0], ['tira', 1], ['lanzalata', 1], ['lleva', 0]], PB = [['dano', 0], ['salto', 2], ['danobajo', 0], ['vuela', 0]]; let n = -1; a.im.setDepth(20.3);
    await X.cuenta(1150, q => { const w = q * PI * 4, c = Math.cos(w), k = Math.floor(q * 7.99); a.x = cx - d * c * 36; b.x = cx + d * c * 36; a.face = (Math.sign(b.x - a.x) || 1); b.face = -a.face; const s = Math.abs(Math.sin(q * PI * 8)); a.y = -s * 9; b.y = -(1 - s) * 13; b.ang = Math.sin(q * PI * 8) * 0.34; a.ang = Math.sin(q * PI * 8) * -0.1;
      if (k !== n) { n = k; C.pose(a, ...PA[k % 4]); C.pose(b, ...PB[k % 4]); C.bote(a); C.bote(b); nota(k); o.son('ui', k % 2 ? 1.5 : 0.9); if (k % 2) { mar.setVisible(true).setPosition(b.x, b.y - 108).setAngle(k % 4 === 1 ? 30 : -30); X.estrella(b.x, b.y - 88, 46); o.son('hit', 1.5); o.sacude(4); } } mar.setPosition(b.x, b.y - 108 + s * 12); });
    mar.setVisible(false); a.x = cx - d * 30; a.y = 0; a.ang = 0; a.face = d; b.face = -d;
    // Peonza en un dedo
    C.pose(a, 'lleva', 0); C.bote(a); C.pose(b, 'doble', 2); o.son('dash', 1.3); const px = a.x + d * 38, bola = (x, y, an) => { b.ang = an; b.x = x - 28 * Math.sin(an); b.y = y + 28 * Math.cos(an); }; const bx0 = cx + d * 36;
    await X.cuenta(130, q => bola(bx0 + (px - bx0) * q, -40 - 96 * q, d * q * 3)); for (const k of [0, 2]) X.a(N[k], { alpha: 0 }, 60).catch(nada); X.onda(px, -136, 60, 260); await X.cuenta(430, q => { bola(px + Math.sin(q * 20) * 3, -136, d * (3 + q * 22)); if (Math.floor(q * 6) !== n) { n = Math.floor(q * 6); o.son('swing', 1 + n * 0.12); X.onda(px, -136, 46, 200, 0.35); } });
    // La caída de salsa: todo se para
    a.x = cx - d * 26; C.pose(a, 'lanzalata', 2); C.bote(a); C.pose(b, 'dano', 0); b.x = cx + d * 4; b.y = -6; b.ang = d * 0.2; await X.a(b, { ang: d * 0.98 }, 120, 'Quad.out'); X.gris(true); X.destello(cx + d * 10, -70, 170, ORO); o.son('check', 0.8); X.rotuloMundo('¡AZÚCAR!', cx, -116); await X.t(400); X.gris(false);
    // Lo suelta y vuelve la jarra
    X.sombra(cx + d * 40, 2, 70, 260); await X.a(b, { ang: d * 1.35, y: 0 }, 70, 'Quad.in'); const fx = cx + d * 40; C.pose(b, 'tirado'); b.ang = 0; b.x = fx; b.y = 0; C.bote(b); X.humo(fx - 30, -3, 24, 0xe8d8cc); X.humo(fx + 30, -3, 24, 0xe8d8cc); o.son('slam', 1.2); o.sacude(8); C.pose(a, 'derrama', 1);
    const YJ = -46; jar.setPosition(fx, -420).setAngle(0); await X.a(jar, { y: YJ }, 230, 'Quad.in'); C.bote(b); o.son('bounce', 0.7); o.sacude(5); X.onda(fx, -30, 60, 260, 0.4, ORO); await X.cuenta(260, q => { const k = Math.sin(q * PI * 3) * (1 - q); jar.setAngle(k * 16).setScale(j0 * (1 + k * 0.14), j0 * (1 - k * 0.14)); }); jar.setAngle(0).setScale(j0);
    C.cartel('¡NI UNA GOTA!', 1250, 0.24, 7); o.son('win', 1.1);
    // Un sorbo y la deja donde estaba: de mesa
    const bx = a.x + d * 24; await X.a(jar, { x: bx, y: -78, angle: -d * 48 }, 130, 'Quad.out'); jar.setVisible(false); C.pose(a, 'victoria', 1); C.bote(a); o.son('drink'); await X.t(330); jar.setVisible(true).setPosition(a.x + d * 40, -70); C.pose(a, 'lanzalata', 1); await X.a(jar, { x: fx, y: YJ, angle: 0 }, 130); C.bote(b); o.son('ui', 0.8); this.respira(C, b, jar, YJ, j0); C.pose(a, 'lleva', 0); C.bote(a); await X.t(320);
  },
  gira(C, i, k) { const g = C.g, e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto() || !i.active) { e.remove(); return; } i.setScale(k * (1 + Math.sin(g.time.now / 234 * PI) * 0.03), k).setAngle(Math.sin(g.time.now / 468 * PI) * 7); } }); },
  // El rival respira y la jarra sube y baja con la barriga
  respira(C, b, j, y, k) { const g = C.g, e = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto() || !j.active) { e.remove(); return; } const s = Math.sin(g.time.now / 468 * PI); b.sq = -s * 0.05; j.setY(y - s * 2.5).setAngle(s * 3).setScale(k); } }); },
};

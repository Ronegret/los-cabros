// CABROTITI y baile de Polonio: borra al rival, se atasca en el 99 %, lo arregla con un caderazo y el rival acaba a cuadros en la papelera
const PI = Math.PI, INK = 0x240f08;
export default {
  titulo: 'ELIMINAR RIVAL', objetos: [],
  // Salsa de verdad: dedo al techo, cadera, media vuelta y a teclear al compás
  baile: [['baile', 0, 0, 1], ['baile', 1, 0, 0], ['baile', 0, 1, 1], ['baile', 1, 1, 0], ['baile', 2, 0, 1], ['salsa', 0, 0, 0], ['salsa', 1, 0, 1], ['salsa', 2, 0, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, g = X.g, x = Math.max(-330, Math.min(330, b.x)), px = x - d * 62, ax = x - d * 104, cx = x + d * 128, V = X.s, n = o.nombre(b.id).toUpperCase();
    const P = X.obj('polonio_portatil', px, -64, 44).setDepth(22).setFlipX(d > 0).setVisible(false), W = [0, 1, 2].map(() => X.obj('polonio_ventanas', x, -90, 34).setDepth(23).setVisible(false)), R = X.obj('polonio_reves', x, -150, 26).setDepth(23).setVisible(false), pap = X.obj('polonio_papelera', cx, -360, 76).setDepth(21.6), k0 = pap.scale;
    const B = g.add.container(x, -150).setDepth(36).setVisible(false), G = g.add.graphics(), T = g.add.text(0, -9, `BORRANDO A ${n}`, { fontFamily: 'Anton, Impact, sans-serif', fontSize: 15, color: '#fff', resolution: 3, padding: { x: 3, y: 3 } }).setOrigin(0.5), Q = g.add.text(0, 12, '0 %', { fontFamily: 'Anton, Impact, sans-serif', fontSize: 15, color: '#240f08', resolution: 3, padding: { x: 3, y: 3 } }).setOrigin(0.5); B.add([G, T, Q]); C.cosas.push(B);
    const w = Math.max(150, T.width + 22), barra = (q, col = 0xffc21a) => { G.clear().fillStyle(INK).fillRoundedRect(-w / 2 - 4, -26, w + 8, 56, 8).fillStyle(0x2c6fd0).fillRoundedRect(-w / 2, -22, w, 48, 5).fillStyle(0xfff4df).fillRect(-w / 2 + 7, 3, w - 14, 18).fillStyle(col).fillRect(-w / 2 + 7, 3, (w - 14) * q, 18); Q.setText(Math.round(q * 100) + ' %'); }; barra(0);
    // teclea y la barra sube... hasta el 99 %
    b.x = x; a.clip('dash', 300); C.pose(b, 'reposo', 0); await X.a(a, { x: ax }, 170, 'Quad.out'); C.pose(a, 'teclea', 0); for (let i = 0; i < 3; i++) { P.setAngle(i % 2 ? 4 : -4); C.bote(a); o.son('ui', 0.8 + i * 0.08); await X.t(110); } C.titulo?.destroy(); B.setVisible(true).setScale(0.3); X.a(B, { scale: 1 }, 130, 'Back.out').catch(() => {}); let m = -1; const teclea = q => { barra(0.99 * q); const u = Math.floor(q * 7); if (u !== m) { m = u; o.son('ui', 1 + u * 0.09); C.pose(a, 'teclea', u % 2); C.bote(a); P.setAngle(u % 2 ? 4 : -4); X.pixeles(px, -78, 2, V); C.pose(b, u % 2 ? 'dano' : 'cubre', 0); } }; await X.cuenta(620, teclea); P.setAngle(0);
    R.setVisible(true).setPosition(x + w / 2 + 6, -176); C.pose(b, 'gancho', 1); C.bote(b); o.son('down', 1.2); X.rotuloMundo('¡JA, JA!', x + d * 46, -96); X.a(R, { angle: 540 }, 620).catch(() => {}); C.pose(a, 'burla', 2); await X.t(430);
    // las piezas del rival, listas antes del golpe
    const L = []; { const c = b.im, f = c.frame, nx = 6, ny = 8, tw = f.width / nx, th = f.height / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const t = g.add.image(c.x, c.y, c.texture.key, f.name).setOrigin(c.originX, c.originY).setScale(c.scaleX, c.scaleY).setCrop(i * tw, j * th, tw + 0.6, th + 0.6).setDepth(20.5).setVisible(false); C.cosas.push(t); L.push({ t, x: c.x, y: c.y, o: ((i * 7 + j * 5) % 11) / 11 * 0.25 + j / ny * 0.5 }); } }
    // sin mirar: media vuelta y caderazo al portátil
    a.face = -d; P.setVisible(true); C.pose(a, 'salsa', 1); await X.t(150); C.pose(a, 'patadagiro', 0); await X.a(a, { x: ax + d * 24 }, 80, 'Quad.in'); o.son('hit'); o.son('check', 0.9); o.sacude(10); X.estrella(px, -62, 70, V); R.setVisible(false); barra(1, 0x3dff7a); C.bote(b); X.a(a, { x: ax - d * 14 }, 200, 'Quad.out').catch(() => {}); X.a(P, { x: px - d * 14, y: -13, angle: -d * 360 }, 300, 'Quad.in').catch(() => {});
    // se deshace a cuadros y los cuadros vuelan a la papelera
    b.im.setVisible(false); b.som.setVisible(false); L.forEach(p => p.t.setVisible(true)); X.a(pap, { y: -38 }, 190, 'Quad.in').then(() => { o.son('slam', 1.2); X.humo(cx, -4, 28, 0xe8d8cc); }).catch(() => {}); await X.t(110); const dx = cx - x; let z = -1;
    await X.cuenta(780, q => { for (const p of L) { const u = Math.max(0, Math.min(1, (q - p.o) / 0.25)); if (u >= 1) { p.t.setVisible(false); continue; } p.t.setPosition(p.x + dx * u, p.y - Math.sin(u * PI) * 74 + u * 10); } const c = Math.floor(q * 9); if (c !== z) { z = c; o.son('ui', 1.8 - c * 0.1); if (c > 2) { pap.setScale(k0 * 1.06, k0 * 0.94); } } else pap.setScale(k0); }); L.forEach(p => p.t.destroy()); pap.setScale(k0); X.a(B, { alpha: 0 }, 160).catch(() => {});
    // y asoma, arrugado y con avisos
    b.x = cx; b.y = 0; b.k = C.k0 * 0.3; b.face = -d; b.ang = 0; await X.t(90); b.im.setVisible(true).setDepth(21); C.pose(b, 'salto', 0); b.y = -30; o.son('jump2', 1.2); X.pixeles(cx, -74, 16, V); X.a(b, { y: -22, k: C.k0 * 0.84 }, 150, 'Back.out').catch(() => {}); C.cartel('EN MI MÁQUINA FUNCIONA', 1050, 0.24, 7);
    a.face = d; C.pose(a, 'salsa', 0); this.sigue(C, X, b, pap, W, R, cx, k0, d); a.face = -d; for (let i = 0; i < 4; i++) { C.pose(a, 'salsa', [1, 2, 0, 1][i]); a.face = i % 2 ? d : -d; C.bote(a); await X.a(a, { x: a.x - d * 9 }, 195, 'Quad.out'); } a.face = d;
  },
  // Dentro de la papelera protesta mientras le saltan errores y da vueltas la rueda de cargando
  sigue(C, X, b, pap, W, R, x, k0, d) {
    const g = X.g, t0 = g.time.now, OF = [[-54, -108], [52, -96], [-6, -134]]; R.setVisible(true).setAngle(0); const e = g.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (C.roto() || !pap.active || !b.im.active) { e.remove(); return; } const ms = g.time.now - t0, t = ms / 468, h = Math.max(0, Math.sin(t * PI * 2)) ** 4; pap.setAngle(Math.sin(t * PI) * 3).setScale(k0 * (1 + h * 0.05), k0 * (1 - h * 0.05));
      const n = Math.floor(t); if (ms > 160) { b.x = x; b.y = -22 - h * 5; b.ang = Math.sin(t * PI) * 0.09; if (n !== b.pat) { b.pat = n; C.pose(b, n % 2 ? 'cubre' : 'salto', 0); } }
      R.setPosition(x + d * 4, -134).setAngle(ms * 0.3 % 360); R.setVisible(ms % 2808 < 1400); W.forEach((w, i) => { const c = (ms - i * 234) % 1404, u = Math.min(1, c / 110), v = ms > i * 234 && c > 0 && c < 1000; w.setVisible(v).setPosition(x + OF[i][0], OF[i][1]).setScale(34 / w.height * (0.4 + 0.6 * u) * (1 + 0.18 * Math.sin(u * PI))); if (i === 2) w.setVisible(v && !R.visible); });
    } });
  },
};

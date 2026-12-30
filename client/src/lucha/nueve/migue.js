// CABROTITI y baile de Migue: tira el sombrero, zapatea alrededor del rival y el sombrero cae y se lo traga hasta las rodillas. Las piernas ya no paran
const PI = Math.PI;
export default {
  titulo: 'QUÍTATE EL SOMBRERO', objetos: ['migue_guiro', 'migue_raspador'],
  // Zapateado: tacón, tacón, vuelta de capa y brazo arriba
  baile: [['patada', 0, 0, 1], ['aterriza', 0, 0, 0], ['patada', 0, 1, 1], ['aterriza', 0, 1, 0], ['patadagiro', 0, 0, 0], ['patadagiro', 3, 0, 1], ['patadabaja', 1, 0, 0], ['gancho', 1, 1, 1]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, g = X.g, x = Math.max(-430, Math.min(430, b.x)), S = X.obj('migue_sombrero', a.x, -106, 40).setDepth(22), s0 = S.scale, gu = X.obj('migue_guiro', a.x, -60, 26).setDepth(23).setVisible(false), ra = X.obj('migue_raspador', a.x, -60, 9).setDepth(23.1).setVisible(false), N = [0, 1, 2].map(i => X.obj('migue_notas', x, -60, 32).setTint([0xffffff, 0xffe9a0, 0xffc8d8][i]).setVisible(false));
    let rasca = false; const p0 = a.im.depth; const toca = g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto() || !gu.active) { toca.remove(); a.im.setDepth(p0); return; } gu.setVisible(rasca).setFlipX(a.face < 0).setPosition(a.x + a.face * 26, a.y - 58); ra.setVisible(rasca).setFlipX(a.face < 0).setPosition(a.x + a.face * (24 + Math.sin(g.time.now / 34) * 11), a.y - 70); } });
    // saluda y lo lanza
    b.x = x; C.pose(b, 'reposo', 0); C.pose(a, 'agachado', 0); a.clip('dash', 300); X.a(S, { x: x - d * 92 }, 180); await X.a(a, { x: x - d * 92 }, 180, 'Quad.out'); C.pose(a, 'gancho', 1); C.bote(a); o.son('throw'); X.a(S, { y: -640, angle: d * 1080 }, 520, 'Quad.out').catch(() => {}); await X.t(260); C.pose(b, 'gancho', 0); X.rotuloMundo('¿EH?', x, -122); await X.t(170);
    // cuatro taconazos dándole la vuelta: cada uno le hace saltar
    rasca = true; let lado = -d; const COL = X.s;
    for (let i = 0; i < 4; i++) {
      C.pose(a, 'patada', 0); if (i) { const x0 = a.x, x1 = x - lado * 84, atras = i % 2; lado = -lado; a.im.setDepth(atras ? 18.8 : 23.5); await X.cuenta(170, q => { a.x = x0 + (x1 - x0) * q; a.y = -Math.sin(q * PI) * 26; }); a.y = 0; a.face = Math.sign(x - a.x); } else await X.t(110);
      C.pose(a, 'aterriza', 0); C.bote(a); o.son('slam', 1.1 + i * 0.12); o.son('check', 0.7 + i * 0.12); o.sacude(6 + i * 2); X.onda(a.x + a.face * 20, -3, 120, 260, 0.28, COL); X.humo(a.x + a.face * 24, -4, 20, 0xe8d8cc); X.humo(a.x - a.face * 20, -4, 16, 0xe8d8cc);
      C.pose(b, i % 2 ? 'salto' : 'dano', i % 2 ? 2 : 0); b.face = i % 2 ? d : -d; X.a(b, { y: -26 - i * 5 }, 90, 'Quad.out').then(() => X.a(b, { y: 0 }, 90, 'Quad.in')).catch(() => {}); if (i === 2) X.sombra(x, 2, 190, 640); await X.t(190);
    }
    a.im.setDepth(p0); b.y = 0; C.pose(b, 'cubrebajo', 0); X.a(a, { x: x - d * 122 }, 150).catch(() => {}); a.face = d; await X.t(120);
    // el sombrero vuelve, y ha crecido
    const H = 86, k1 = H / S.height, Y = -84; S.setPosition(x, -620).setScale(k1).setAngle(0).setDepth(22); o.son('vuela'); await X.a(S, { y: Y }, 210, 'Quad.in'); o.son('boom'); o.son('slam'); o.sacude(18); X.estrella(x, -96, 84, COL); X.onda(x, -4, 170, 340, 0.3, COL); X.pausa(110); C.pose(b, 'salto', 1); b.sq = 0.3;
    N.forEach(n => n.setVisible(true)); this.sigue(C, X, b, S, N, x, Y, k1, d); C.pose(a, 'cubre', 0); C.bote(a); C.cartel('¡AJÚA!', 1150, 0.24, 10); await X.t(560); for (let i = 0; i < 2; i++) { C.bote(a); o.son('check', 1.2 + i * 0.2); await X.t(230); } rasca = false; gu.setVisible(false); ra.setVisible(false);
  },
  // Debajo del sombrero las piernas siguen zapateando, y tres notas le dan vueltas
  sigue(C, X, b, S, N, x, Y, k, d) {
    const g = X.g, t0 = g.time.now, e = g.time.addEvent({ delay: 16, loop: true, callback: () => {
      if (C.roto() || !S.active || !b.im.active) { e.remove(); return; } const t = (g.time.now - t0) / 234, n = Math.floor(t), q = t % 1, h = Math.sin(q * PI) * 7, amor = Math.exp(-t * 0.9) * Math.sin(t * 9) * 0.16;
      if (n !== b.pat) { b.pat = n; C.pose(b, n % 2 ? 'patada' : 'aterriza', 0); b.face = n % 4 < 2 ? -d : d; } b.x = x; b.y = -h; S.setPosition(x + Math.sin(t * PI / 2) * 3, Y - h * 0.8).setAngle(Math.sin(t * PI / 2) * 6).setScale(k * (1 + amor), k * (1 - amor));
      N.forEach((m, i) => { const w = t * 0.55 + i * 2.1; m.setPosition(x + Math.cos(w) * 84, -98 + Math.sin(w) * 14 - Math.abs(Math.sin(t * PI / 2 + i)) * 8).setDepth(Math.sin(w) > 0 ? 24 : 18).setAngle(Math.sin(t * 2 + i) * 14); });
    } });
  },
};

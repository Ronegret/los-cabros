// CABROTITI y baile de isa: escudazo, y los gatos deciden que el rival es un sofá. El gordo se le sienta en la cara
const PI = Math.PI, lim = (v, m) => Math.max(-m, Math.min(m, v)), COL = [0xe02080, 0xff9ec6, 0xffffff];
const bucle = (C, f) => { const e = C.g.time.addEvent({ delay: 16, loop: true, callback: () => { if (C.roto()) e.remove(); else f(C.g.time.now / 1000); } }); return () => e.remove(); };
export default {
  titulo: 'SOFÁ PARA GATOS', objetos: ['isa_escudo', 'isa_gato_ovillo', 'isa_gato_pan', 'isa_gato_culo', 'isa_cola'],
  // Su baile, zarpazos de gato de la suerte y se agacha a acariciar a Michi
  baile: [['baile', 0, 0, 0], ['baile', 1, 0, 0], ['baile', 2, 0, 0], ['baile', 3, 0, 0], ['zarpazoalto', 1, 0, 1], ['agachado', 1, 0, 0], ['baile', 0, 1, 0], ['baile', 1, 1, 0], ['baile', 2, 1, 0], ['baile', 3, 1, 0], ['zarpazoalto', 1, 1, 1], ['victoria', 1, 1, 0]],
  async remate(C, X, a, b) {
    const o = C.o, d = a.face, x = lim(b.x + d * 34, 530), oculto = (k, h, z) => X.obj(k, x, -900, h).setDepth(z).setVisible(false);
    const esc = oculto('isa_escudo', 50, 21.9), nar = oculto('isa_gato_naranja', 46, 22).setFlipX(d < 0), neg = oculto('isa_gato_negro', 50, 22).setFlipX(d > 0), gor = oculto('isa_gato_gordo', 58, 22).setFlipX(d > 0), ovi = oculto('isa_gato_ovillo', 36, 21.4).setFlipX(d > 0), pan = oculto('isa_gato_pan', 50, 21.3).setFlipX(d < 0), culo = oculto('isa_gato_culo', 66, 21.6), cola = oculto('isa_cola', 50, 21.7).setOrigin(0.62, 0.92);
    const salta = (i, x0, y0, x1, y1, h, ms) => { i.setPosition(x0, y0).setVisible(true); return X.cuenta(ms, q => i.setPosition(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - Math.sin(q * PI) * h)); };
    const posa = (sale, queda, px, y) => { sale.setVisible(false); queda.setPosition(px, y).setVisible(true); const s = queda.scale; X.cuenta(200, q => { const k = Math.sin(q * PI * 2) * (1 - q) * 0.3; queda.setScale(s * (1 + k), s * (1 - k)); }); b.sq = 0.3; };
    // Escudazo y al suelo
    a.clip('dash', 300); esc.setVisible(true); await X.cuenta(190, q => { a.x += (b.x - d * 52 - a.x) * q; esc.setPosition(a.x + d * 30, -50); }); C.pose(a, 'hombro', 1); esc.setPosition(a.x + d * 38, -52); X.golpe(b.x, -56, d, 2, COL); o.son('block', 0.7); o.son('boom', 1.2); o.sacude(14); X.pausa(90);
    C.pose(b, 'vuela', 1); X.a(b, { x }, 330); await X.a(b, { y: -80 }, 165, 'Quad.out'); await X.a(b, { y: 0 }, 165, 'Quad.in'); C.pose(b, 'tirado', 0); o.son('down'); o.sacude(6); X.humo(x, -4, 32, 0xe8d8cc);
    // Levanta el escudo y los llama
    C.pose(a, 'lanza', 1); C.bote(a); const xa = x - d * 122; X.a(a, { x: xa }, 130, 'Quad.out'); X.a(esc, { x: xa + d * 6, y: -136 }, 130, 'Back.out'); X.destello(xa, -136, 130, COL); X.rotuloMundo('¡MICHI!', xa - d * 62, -84); o.son('check', 0.8); await X.t(260);
    // El naranja, a la barriga; el negro, a las piernas
    o.son('dash', 1.3); const x0 = x - d * 330; nar.setPosition(x0, -23).setVisible(true); let k = 0; await X.cuenta(300, q => { nar.setPosition(x0 + d * 190 * q, -23 - Math.abs(Math.sin(q * PI * 3)) * 10); if (q * 3 > k) { k++; X.humo(nar.x - d * 24, -4, 14, 0xe8d8cc); } });
    await salta(nar, nar.x, -23, x, -42, 62, 200); posa(nar, ovi, x + d * 2, -40); o.son('bounce', 0.9); X.rotuloMundo('¡UF!', x + d * 40, -60);
    await salta(neg, x + d * 270, -110, x - d * 40, -46, 60, 330); posa(neg, pan, x - d * 42, -44); o.son('bounce', 1.1); X.rotuloMundo('¡OTRO NO!', x + d * 46, -64); o.sacude(4);
    // El gordo llega andando, se lo piensa y se sienta en la cara
    const g0 = x + d * 250, g1 = x + d * 104; gor.setVisible(true); await X.cuenta(620, q => gor.setPosition(g0 + (g1 - g0) * q, -28 - Math.abs(Math.sin(q * PI * 4)) * 5).setAngle(Math.sin(q * PI * 4) * 4)); X.rotuloMundo('…', g1, -72); await X.t(330);
    await salta(gor, g1, -28, x + d * 42, -40, 84, 230); posa(gor, culo, x + d * 42, -33); cola.setVisible(true).setPosition(x + d * 42, -14); o.son('slam', 0.8); o.sacude(15); X.grieta(x + d * 42, 0, 170, COL); X.humo(x + d * 74, -8, 30, 0xe8d8cc); X.humo(x + d * 14, -8, 30, 0xe8d8cc); const s1 = ovi.scale; await X.t(210);
    // Se queda así: la cola barre, el naranja ronca y el rival intenta moverse
    const c0 = culo.scale; let z = 0; let suelo = 0; bucle(C, t => { if (!a.suelto && suelo < 1) { suelo = Math.min(1, suelo + 0.06); esc.setDepth(18).setPosition(xa - d * 40 * suelo, -136 + 112 * suelo * suelo).setAngle(-d * 200 * suelo); } cola.setAngle(Math.sin(t * 5) * 26); ovi.setScale(s1 * (1 + Math.sin(t * 3) * 0.03), s1 * (1 - Math.sin(t * 3) * 0.05)); culo.setScale(c0 * (1 + Math.sin(t * 2.4) * 0.02), c0 * (1 - Math.sin(t * 2.4) * 0.03)); b.sq = Math.max(0, Math.sin(t * 5)) ** 8 * 0.16; if (t - z > 0.9) { z = t; X.rotuloMundo('Z', ovi.x, -66); } });
    C.pose(a, 'lanza', 1); C.bote(a); C.cartel('MICHI DICE QUE NO', 1000, 0.24, 7); await X.t(900);
  },
};

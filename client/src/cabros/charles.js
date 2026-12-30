import { INK } from '../pen.js';

// Charles es un globo muy pesado: todo se lee en la barriga (se infla, rebota y se aplasta).
const POLVO = 0xd8c3a0, CREMA = 0xfff6e0, TIERRA = 0xa8794e;
const forma = (ancho, alto, x) => ({ sx: ancho / (2 - alto), sy: alto, ...x }); // el muñeco ya ensancha al encoger: aquí se piden medidas finales
const azar = (a, b) => a + Math.random() * (b - a);

function extra(o, rig) {
  const s = rig.panza ||= { aire: 0, plomo: 0, golpe: 9, cayendo: false }, plomo = !o.ground && o.vy > 1000; // solo el panzazo cae tan deprisa
  s.golpe += o.dt;
  if (s.cayendo && o.ground) s.golpe = 0;
  s.cayendo = plomo;
  s.aire += ((o.vuelo ? 1 : 0) - s.aire) * Math.min(1, o.dt * 10);
  s.plomo = plomo ? Math.min(1, s.plomo + o.dt * 14) : 0;
  if (o.stun || o.win) return null;
  if (o.chg >= 0) { // coge aire a bocanadas, echándose hacia atrás
    const l = o.chg, b = Math.sin(o.t * (9 + l * 10)) * (0.025 + l * 0.025);
    return forma(1.02 + l * 0.42 + b, 1.03 + l * 0.17 - b * 0.6, { rot: -0.1 * l });
  }
  if (s.plomo) return forma(1 + 0.4 * s.plomo, 1 - 0.1 * s.plomo, { rot: 0.4 * s.plomo }); // cae de barriga, hecho una bola
  if (s.golpe < 0.14) return forma(1.55, 0.6, { rot: 0.16 }); // espachurrado contra el suelo
  if (s.golpe < 0.65) { // recupera la forma temblando como un flan
    const t = s.golpe - 0.14, q = Math.exp(-t * 6) * Math.cos(t * 18);
    return forma(1 + 0.42 * q, 1 - 0.32 * q);
  }
  if (!o.ground) {
    if (rig.spec < 0.45 && o.vy < -120) return forma(0.86, 1.2, { rot: -0.08 }); // despegue
    if (rig.giro < 0.42 && !o.vuelo) { const q = Math.exp(-rig.giro * 5) * Math.cos(rig.giro * 17); return forma(1 + 0.34 * q, 1 - 0.24 * q); } // rebota en el aire con la barriga
    const a = s.aire, b = Math.sin(o.t * 5) * 0.035;
    return forma(1 + a * (0.44 + b), 1 + a * (0.12 - b), { rot: Math.sin(o.t * 2.6) * 0.13 * a, y: Math.sin(o.t * 3.2) * 4 * a });
  }
  const sp = Math.min(1, Math.abs(o.vx) / 285);
  if (sp > 0.1) { const b = Math.sin(rig.ph * 2 - 0.9) * sp; return forma(1.03 + b * 0.1, 1 - b * 0.09, { rot: Math.sin(rig.ph) * 0.085 * sp }); } // se bambolea y la barriga llega tarde
  return null;
}

export default {
  pose: { inclina: 0.1, bote: 5, vaiven: 0.015, ritmo: 0.78, salto: 'panza', vuela: 0.16, aleteo: 0, temblor: 2.2, extra },
  corre(g, v, sp) {
    g.puff(v.x - v.face * 16, v.y - 2, 2, POLVO);
    if (sp > 0.6) g.aro(v.x + v.face * 6, v.y - 1, 12, 46, POLVO, 240, 6, 0.24);
  },
  frena(g, v) { v.rig.sq = 0.14; g.puff(v.x + v.face * 22, v.y - 2, 6, POLVO); g.burst('trozo', v.x + v.face * 24, v.y - 4, 4, TIERRA); },
  impulso(g, v, n) {
    const y = v.y - 14;
    g.aro(v.x, y, 26, n === 3 ? 66 : 52, CREMA, 260, 8, 0.3); g.aro(v.x, y + 14, 14, 38, CREMA, 320, 4, 0.3);
    for (const f of [-1, 1]) { const i = g.flashImg('x_charles_soplo', v.x + f * 24, y + 8, 0.3, 0.5, 280, { flip: f > 0 }); g.tweens.add({ targets: i, x: v.x + f * 58, duration: 280, ease: 'Cubic.out' }); }
  },
  planea(g, v) { // se le va escapando el aire
    if (Math.random() > 0.45) return;
    const x = v.x + azar(-22, 22), i = g.flashImg('x_charles_soplo', x, v.y + 2, 0.34, 0.2, 380, { rot: -Math.PI / 2, a: 0.8 });
    g.tweens.add({ targets: i, y: v.y + 34, duration: 380 });
  },
  carga(g, v, lv) { // aspira por la boca
    if (Math.random() < 0.7) {
      const bx = v.x + v.face * 20, by = v.y - 66, d = azar(75, 105 + lv * 40), a = azar(-0.75, 0.75);
      const i = g.flashImg('x_charles_soplo', bx + v.face * Math.cos(a) * d, by + Math.sin(a) * d, 0.27 + lv * 0.1, 0.1, 260, { flip: v.face < 0, rot: a * v.face });
      g.tweens.add({ targets: i, x: bx, y: by, duration: 250, ease: 'Quad.in' });
    }
    if (lv > 0.6 && Math.random() < 0.3) g.burst('trozo', v.x + azar(-44, 44), v.y - 3, 1, TIERRA);
  },
  lista(g, v) { g.aro(v.x, v.y - 44, 92, 44, CREMA, 220, 8); g.aro(v.x, v.y - 1, 20, 80, POLVO, 300, 6, 0.24); g.puff(v.x - 30, v.y - 2, 3, POLVO); g.puff(v.x + 30, v.y - 2, 3, POLVO); },
  suelta(g, v, lv, col) {
    g.aro(v.x, v.y - 2, 16, 60 + lv * 50, CREMA, 280, 9, 0.26); g.puff(v.x - 22, v.y - 2, 4, POLVO); g.puff(v.x + 22, v.y - 2, 4, POLVO); g.shake(3 + lv * 4);
    for (let i = 1; i <= 5 + Math.round(lv * 6); i++) g.time.delayedCall(i * 65, () => { if (v.rig?.im?.active && (i < 3 || v.rig.panza?.golpe > 0.65)) g.estela(v, col, 0.34, 190); });
  },
  suceso(g, v, e) {
    if (e.k !== 'crater') return;
    const { x, y, r, lv } = e; if (v.rig.panza) v.rig.panza.golpe = 0;
    g.flashImg('x_charles_grieta', x, y + 3, r / 400, r / 290, 600).setDepth(17); // 250 px de textura a escala 1 casi ocupan el radio real del golpe
    g.flashImg('x_pum', x, y - 10, 0.4, 0.8 + lv * 0.5, 190).setDepth(17);
    g.aro(x, y - 2, 30, r, CREMA, 300, 12, 0.26); if (lv >= 0.6) g.aro(x, y - 2, 10, r * 0.75, 0xffc62e, 380, 8, 0.26);
    const n = lv > 0.6 ? 6 : 4;
    for (let i = 0; i < n; i++) { // cascotes que saltan y caen
      const f = i % 2 ? 1 : -1, d = r * (0.4 + 0.6 * i / n), h = 22 + lv * 34 + azar(0, 22), t = 190 + lv * 60, l = g.add.image(x + f * d * 0.5, y, 'x_charles_losa').setDepth(19).setScale(azar(0.2, 0.36)).setFlipX(f > 0);
      g.tweens.add({ targets: l, x: x + f * d * 1.1, rotation: f * azar(1.5, 4), duration: t * 2, onComplete: () => l.destroy() });
      g.tweens.add({ targets: l, y: y - h, duration: t, ease: 'Quad.out', yoyo: true });
    }
    if (lv > 0.6) g.shake(12 + lv * 8);
  },
  arte(T) {
    T('x_charles_soplo', 70, 30, p => p.l('M6 20 H48 Q62 19 60 10 Q56 3 49 8 M18 11 H36 M22 27 H40', INK, 7).l('M6 20 H48 Q62 19 60 10 Q56 3 49 8 M18 11 H36 M22 27 H40', '#fff6e0', 3.6));
    T('x_charles_losa', 40, 32, p => p.d('M4 12 L16 3 L34 7 L37 20 L24 29 L8 25Z', '#8a5f3c', 3).d('M4 12 L16 3 L34 7 L22 15Z', '#d8b483', 2.4));
    T('x_charles_grieta', 250, 28, p => p
      .l('M80 12 L56 8 L40 3 M80 12 L44 14 L22 11 L4 13 M92 18 L66 21 L52 26 M168 12 L196 8 L208 3 M168 12 L206 14 L226 11 L246 13 M158 18 L184 21 L200 26', INK, 4)
      .d('M72 12 L92 6 L124 4 L160 6 L178 12 L156 19 L122 21 L90 18Z', '#8a5f3c', 3).d('M86 12.500 L124 8 L164 12.500 L122 18Z', '#2e1d1a', 0));
  },
};

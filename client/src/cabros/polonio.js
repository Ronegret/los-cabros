// Polonio: bachata y un puño enorme. Todo en él lleva compás: tres pasos y golpe de cadera.
const FUEGO = 0xff8a3d, ORO = 0xffd84a, CREMA = 0xfff6e0, POLVO = 0xe8dccb;
const PUNO = 'x_polonio_puno', fin = 9;
const suave = k => 1 - (1 - k) ** 3;

// El puño va pegado al muñeco, así lo sigue sin saltos y se destruye con él. Tamaños en escala de la textura (0.5 = natural).
function puno(rig, x, y, s, rot, luz, detras) {
  if (!rig.puno) {
    const sc = rig.im.scene; if (!s || !sc.textures.exists(PUNO)) return;
    rig.brillo = sc.add.image(0, 0, 'x_luz').setTint(FUEGO).setBlendMode(1); rig.puno = sc.add.image(0, 0, PUNO); rig.box.add([rig.brillo, rig.puno]);
  }
  if (detras !== rig.detras) { rig.detras = detras; if (detras) { rig.box.sendToBack(rig.puno); rig.box.sendToBack(rig.brillo); } else { rig.box.bringToTop(rig.brillo); rig.box.bringToTop(rig.puno); } }
  rig.puno.setVisible(s > 0).setPosition(x, y).setScale(s).setRotation(rot);
  rig.brillo.setVisible(s > 0 && luz > 0).setPosition(x, y).setScale(s * 2.3).setAlpha(luz);
}

function extra(o, rig) {
  rig.tPaso = (rig.tPaso ?? fin) + o.dt; rig.tGolpe = (rig.tGolpe ?? fin) + o.dt; rig.tFreno = (rig.tFreno ?? fin) + o.dt;
  const lv = rig.lvPuno || 0, sp = Math.min(1, Math.abs(o.vx) / 310);
  if (o.stun || o.dead || o.win) { rig.tPaso = rig.tGolpe = fin; puno(rig, 0, 0, 0, 0, 0); return null; }
  // Puñetazo: el puño sale disparado, se queda un instante y se recoge
  if (rig.tGolpe < 0.3) {
    const k = rig.tGolpe / 0.3, va = suave(Math.min(1, k * 4)), vuelve = Math.max(0, (k - 0.55) / 0.45), up = rig.arriba;
    puno(rig, up ? 30 + va * 12 : 34 + va * 34 - vuelve * 22, up ? -60 - va * 46 : -64, (0.26 + lv * 0.2) * (1 - vuelve * 0.85), up ? -1.1 : 0, 0.8 * (1 - k), false);
    return { rot: (up ? -0.16 : 0.12) * (1 - k), sx: 1 + 0.1 * (1 - va), sy: 1 - 0.05 * (1 - k) };
  }
  // Paso largo: una vuelta entera con el puño por detrás
  if (rig.tPaso < 0.42) {
    const c = Math.cos(Math.min(1, rig.tPaso / 0.2) * Math.PI * 2);
    puno(rig, -34 * c, -58, 0.2 + lv * 0.18, -0.5, 0.6, c > 0);
    return { rot: -0.24, sx: Math.abs(c) < 0.2 ? 0.2 : c };
  }
  // Carga: brazo atrás, peso en la pierna de atrás y la cadera sin perder el compás
  if (o.chg >= 0) {
    const l = o.chg, late = Math.sin(o.t * (9 + l * 9));
    puno(rig, -34 - l * 14, -62 + late * 1.5, 0.16 + l * 0.27 + late * 0.01 * (1 + l), -0.5 - l * 0.25, 0.25 + l * 0.5 + late * 0.12, true);
    return { rot: -0.05 - l * 0.12 + Math.sin(o.t * 6) * 0.035 * (1 - l), y: 0, sx: 1 + l * 0.05 };
  }
  puno(rig, 0, 0, 0, 0, 0);
  if (!o.ground) return o.vuelo ? { rot: Math.sin(o.t * 7) * 0.05, sx: Math.abs(Math.cos(o.t * 8)) * 0.45 + 0.55 } : null;
  // Cambio de sentido: media vuelta de pareja
  if (rig.tFreno < 0.2) { const c = Math.cos(rig.tFreno / 0.2 * Math.PI * 2); return { rot: -0.08, sx: Math.abs(c) < 0.2 ? 0.2 : c }; }
  // Correr: tronco erguido que se mece de lado a lado y golpe de cadera cada cuatro pasos
  if (sp > 0.1) {
    const f = rig.ph % (Math.PI * 4) / Math.PI, golpe = f > 3 ? Math.sin((f - 3) * Math.PI) : 0;
    return { rot: Math.sin(rig.ph) * 0.09 * sp - golpe * 0.1 * sp, y: -golpe * 5 * sp, sx: 1 + golpe * 0.07, sy: 1 - Math.abs(Math.sin(rig.ph)) * 0.025 };
  }
  return null;
}

export default {
  pose: { inclina: 0.05, bote: 4, vaiven: 0, ritmo: 0.88, salto: 'tornillo', vuela: 0.42, aleteo: 0, carga: 'special', temblor: 1.2, extra },
  corre(g, v, sp) {
    g.puff(v.x - v.face * 10, v.y - 2, 1, POLVO);
    // En el cuarto paso, el del golpe de cadera, una nota
    if (v.rig.ph % (Math.PI * 4) < Math.PI * 3) return;
    const i = g.flashImg('s_nota', v.x - v.face * 26, v.y - 50, 0.2, 0.3, 480, { rot: -v.face * 0.2 });
    g.tweens.add({ targets: i, y: v.y - 86, duration: 460, ease: 'Sine.out' });
  },
  frena(g, v) {
    if ((v.rig.tFreno ?? fin) > 0.3) { v.rig.tFreno = 0; g.aro(v.x, v.y - 3, 10, 40, CREMA, 220, 4, 0.28); }
    g.puff(v.x + v.face * 14, v.y - 2, 2, POLVO);
  },
  // Tornillo: dos anillos tumbados que suben enroscándose
  impulso(g, v, n, col) {
    const r = n === 3 ? 48 : 38;
    g.aro(v.x, v.y - 8, 8, r, col, 260, 5, 0.3);
    g.time.delayedCall(70, () => g.aro(v.x, v.y - 44, 14, r * 0.8, CREMA, 220, 4, 0.3));
    g.puff(v.x - v.face * 12, v.y - 6, 3, POLVO);
  },
  planea(g, v, col) { g.estela(v, col, 0.22, 190); },
  // Ascuas que saltan del puño
  carga(g, v, lv) {
    if (Math.random() > 0.35 + lv * 0.5) return;
    const x = v.x - v.face * (34 + lv * 14) + (Math.random() - 0.5) * 26, y = v.y - 62;
    const i = g.flashImg('x_chispa', x, y, 0.3 + lv * 0.25, 0.1, 280, { tint: Math.random() < 0.5 ? ORO : FUEGO });
    g.tweens.add({ targets: i, y: y - 26 - lv * 18, duration: 270 });
  },
  lista(g, v) {
    const x = v.x - v.face * 48, y = v.y - 60;
    g.aro(x, y, 52, 16, ORO, 200, 6); g.flashImg('x_chispa', x, y, 0.6, 2.6, 260, { tint: CREMA });
  },
  // El paso. El impacto se guarda para cuando llega el golpe
  suelta(g, v, lv, col) {
    const r = v.rig; r.spec = fin; r.tPaso = 0; r.tGolpe = fin; r.lvPuno = lv;
    g.aro(v.x, v.y - 3, 10, 46 + lv * 26, col, 240, 5, 0.28); g.puff(v.x - v.face * 16, v.y - 3, 3 + Math.round(lv * 3), POLVO);
  },
  // Todo detrás de los muñecos, para que se vean el puño y la cara del que cobra
  suceso(g, v, e) {
    if (e.k !== 'puno') return;
    const r = v.rig, lv = e.lv, rot = e.up ? -Math.PI / 2 : e.f < 0 ? Math.PI : 0, x = e.up ? e.x - e.f * 22 : e.x, y = e.up ? e.y - 50 : e.y - 14;
    r.tPaso = fin; r.tGolpe = 0; r.lvPuno = lv; r.arriba = !!e.up; r.attack(1, r.arriba);
    const i = g.flashImg('x_polonio_viento', x, y, 0.3, 0.5 + lv * 0.35, 200, { rot, a: 0.85 }).setDepth(18);
    g.tweens.add({ targets: i, x: x + Math.cos(rot) * (34 + lv * 40), y: y + Math.sin(rot) * (34 + lv * 40), duration: 190, ease: 'Cubic.out' });
    if (e.n) { g.flashImg('x_pum', x + Math.cos(rot) * 22, y + Math.sin(rot) * 22, 0.2, 0.5 + lv * 0.4, 200, { rot: Math.random() * 6 }).setDepth(18); g.burst('chispa', x + Math.cos(rot) * 50, y + Math.sin(rot) * 50, 2 + Math.round(lv * 2), ORO); g.shake(5 + lv * 9); }
    else g.shake(2 + lv * 3);
  },
  arte(T) {
    // Puño de cómic visto de lado, mirando a la derecha, con esclava de oro y puño de camisa
    T(PUNO, 84, 68, p => {
      const piel = p.grad(0, 6, 0, 62, '#ffd2a6', '#f0a878', '#d07f55');
      p.d('M3 21 Q12 17 21 19 V51 Q12 53 3 49Z', '#2f9a78', 3.6).l('M9 22 v27', '#ffd84a', 3)
        .d('M20 17 Q30 6 46 6 H64 Q78 7 79 18 V50 Q78 61 65 62 H44 Q28 62 20 52Z', piel, 4)
        .l('M58 8 Q53 13 57 19 M57 20 H78 M57 34 H78 M57 48 H78', '#1a1420', 3)
        .d('M26 38 Q36 29 54 31 Q64 33 63 40 Q61 47 50 46 Q42 47 37 54', '#f7ba8c', 3.4)
        .r(17, 16, 7, 37, 3, '#ffc62e', 3).a(0.75, q => q.l('M34 13 Q40 10 48 10 M63 12 h7 M64 25 h7 M64 39 h7', '#fff3dc', 3.2));
    }, 2);
    // Frente de aire: tres gajos que miran a la derecha
    T('x_polonio_viento', 80, 130, p => p.d('M20 6 Q72 24 74 65 Q72 106 20 124 Q52 98 52 65 Q52 32 20 6Z', '#fff6e0', 3).d('M10 28 Q38 42 38 65 Q38 88 10 102 Q24 84 24 65 Q24 46 10 28Z', '#ffd84a', 2.6), 2);
    // Remolino de aire (el juego lo hace girar): simétrico para que el giro quede limpio
    T('s_aire', 72, 72, p => {
      p.a(0.3, q => q.c(36, 36, 31, '#fff6e0', 0)); p.g.translate(36, 36);
      for (let i = 0; i < 3; i++) { p.g.rotate(Math.PI * 2 / 3); p.d('M4 -4 Q8 -30 32 -10 Q18 -16 14 -2 Q10 6 4 -4Z', i ? '#fff6e0' : '#ffd84a', 2.6); }
    });
  },
};

// Peter, el dentista: pasitos rígidos y apurados, torno gigante al cargar y torno de helicóptero al volar
const MENTA = 0x7fe3cf, CHISPA = 0xffe07a, FR = ['x_peter_torno0', 'x_peter_torno1', 'x_peter_torno2'];

// Accesorio que sigue al muñeco cada fotograma y se destruye solo si nadie lo renueva en `ms`
function sigue(g, v, k, tex, ms, mueve, datos) {
  const t = g.time.now;
  let a = v[k];
  if (a) { a.fin = t + ms; Object.assign(a, datos); return a; }
  a = v[k] = { im: g.add.image(v.x, v.y, tex).setDepth(v.rig.box.depth - 0.1), fin: t + ms, t0: t, fase: 0, n: 0, ...datos };
  const tw = g.tweens.add({ targets: a, n: 1, duration: 1000, repeat: -1, onUpdate: () => {
    if (!a.im.scene) { if (v[k] === a) v[k] = null; tw.stop(); return; }
    if (g.time.now > a.fin || v[k] !== a) { a.im.destroy(); if (v[k] === a) v[k] = null; tw.stop(); return; }
    mueve(a, a.im, Math.min(0.05, g.game.loop.delta / 1000));
  } });
  mueve(a, a.im, 0);
  return a;
}
const gira = (a, dt, vel) => { a.fase = (a.fase + dt * vel) % 3; a.im.setTexture(FR[Math.floor(a.fase)]); };

function helice(g, v, ms) {
  sigue(g, v, 'pHeli', 'x_peter_helice', ms, (a, im, dt) => {
    a.fase += dt * 34;
    const c = Math.cos(a.fase), abre = Math.min(1, (g.time.now - a.t0) / 90 + 0.3);
    im.setPosition(v.x + v.face * 2, v.y - 84).setOrigin(0.5, 1).setScale(0.5 * abre * (Math.abs(c) < 0.18 ? 0.18 : c), 0.5).setRotation(v.face * 0.06);
  });
}

export default {
  pose: {
    inclina: 0.07, bote: 3, vaiven: 0.015, ritmo: 1.65, salto: 'tornillo', vuela: 0.14, aleteo: 0.02, temblor: 2.6,
    extra(o, rig) {
      if (rig.pEmb > 0) { // embestida: cuerpo tendido detrás del torno
        rig.pEmb -= o.dt;
        return o.vy < -200 ? { rot: -0.3, sx: 0.94, sy: 1.08 } : { rot: 0.42, sx: 1.08, sy: 0.95 };
      }
      if (o.stun || o.win) return null;
      if (o.chg >= 0) return { rot: -0.05 * o.chg, y: Math.sin(o.t * 90) * 1.2 * o.chg, sx: 1.03 }; // clava los pies y aguanta el retroceso
      if (o.vuelo) return { y: 3 + Math.sin(o.t * 46) * 1.1, sx: 0.94, sy: 1.05 }; // cuelga del torno, estirado y vibrando
      const sp = Math.min(1, Math.abs(o.vx) / 310);
      if (o.ground && sp > 0.1) return { rot: (Math.sin(rig.ph) > 0 ? 0.035 : -0.035) * sp, sy: 1 + 0.025 * sp }; // tieso, a golpecitos de un pie a otro
      return null;
    },
  },
  corre(g, v, sp) {
    v.pPie = !v.pPie; if (v.pPie) g.puff(v.x - v.face * 10, v.y - 2, 1, 0xf3efe6);
    if (sp > 0.7) sigue(g, v, 'pBata', 'x_peter_bata', 170, (a, im, dt) => {
      a.fase += dt * 24;
      im.setOrigin(0.94, 0.12).setPosition(v.x - v.face * 7, v.y - 40).setScale(0.5 * v.face * (1 + Math.sin(a.fase) * 0.08), 0.5 * (1 + Math.cos(a.fase) * 0.12)).setRotation(v.face * (0.12 + Math.sin(a.fase) * 0.16));
    });
  },
  frena(g, v) { g.puff(v.x + v.face * 14, v.y - 2, 2, 0xf3efe6); g.flashImg('x_chispa', v.x - v.face * 18, v.y - 4, 0.5, 0.1, 160, { tint: MENTA }); },
  impulso(g, v, n) {
    helice(g, v, 340);
    g.aro(v.x, v.y - 98, 14, n === 3 ? 58 : 40, MENTA, 230, 4, 0.25);
    if (n === 3) for (const d of [-9, 9]) { const i = g.flashImg('x_luz', v.x + d, v.y + 2, 0.16, 0.04, 260, { tint: MENTA, a: 0.8 }); g.tweens.add({ targets: i, y: v.y + 46, duration: 250 }); }
    else g.puff(v.x, v.y, 2);
  },
  planea(g, v) {
    helice(g, v, 130);
    v.pAire = ((v.pAire || 0) + 1) % 4; if (!v.pAire) g.aro(v.x, v.y - 100, 22, 46, MENTA, 200, 2, 0.22);
  },
  carga(g, v, lv) {
    const a = sigue(g, v, 'pTorno', FR[0], 110, (a, im, dt) => {
      gira(a, dt, 8 + 46 * a.lv);
      const s = 0.27 + 0.25 * a.lv, tb = a.lv * 1.8, f = v.face;
      im.setOrigin(0.16, 0.5).setPosition(v.x + f * (8 - 6 * a.lv) + (Math.random() - 0.5) * tb, v.y - 42 + (Math.random() - 0.5) * tb).setScale(s * f, s).setRotation(-f * 0.1);
    }, { lv });
    if (Math.random() < 0.25 + lv * 0.6) { // chispas que salen hacia atrás desde la punta
      const L = 150 * (0.27 + 0.25 * lv) * 1.6, x = v.x + v.face * L, y = v.y - 48 - lv * 4;
      const i = g.flashImg('x_chispa', x, y, 0.3 + lv * 0.35, 0.08, 200, { tint: lv > 0.6 ? CHISPA : 0xffffff });
      g.tweens.add({ targets: i, x: x - v.face * (10 + Math.random() * 26), y: y + (Math.random() - 0.65) * 62, duration: 190 });
    }
    return a;
  },
  lista(g, v) {
    const x = v.x + v.face * 116, y = v.y - 54;
    g.aro(x, y, 34, 6, 0xffffff, 200, 5); g.flashImg('x_chispa', x, y, 2.2, 0.3, 260, { rot: 0.4 });
  },
  suelta(g, v, lv, col) {
    const ms = 190 + 240 * lv;
    v.pTorno = null; v.rig.pEmb = ms / 1000;
    let px = v.x, py = v.y, ang = 0;
    v.pLanza = null;
    sigue(g, v, 'pLanza', FR[0], ms, (a, im, dt) => {
      gira(a, dt, 58);
      const f = v.face, dx = v.x - px, dy = v.y - py; px = v.x; py = v.y;
      if (dt && Math.abs(dx) + Math.abs(dy) > 2) ang += ((dy < -3 ? Math.min(1.15, Math.atan2(-dy, Math.abs(dx) + 0.01)) : 0) - ang) * 0.55;
      const queda = a.fin - g.time.now, s = (0.42 + 0.16 * lv) * Math.min(1, queda / 60 + 0.25);
      im.setOrigin(0.16, 0.5).setPosition(v.x + f * 12, v.y - 44).setScale(s * f * 1.08, s).setRotation(-f * ang);
      a.ch = (a.ch || 0) + dt;
      if (a.ch > 0.055) { a.ch = 0; const L = 250 * s; g.burst('chispa', v.x + f * (12 + Math.cos(ang) * L), v.y - 44 - Math.sin(ang) * L, 2, CHISPA); }
    });
    g.aro(v.x - v.face * 14, v.y - 44, 14, 44 + lv * 30, MENTA, 220, 6); g.puff(v.x - v.face * 22, v.y - 4, 4, 0xf3efe6); g.shake(3 + lv * 5);
  },
  suceso(g, v, e) {
    if (e.k !== 'remate') return;
    const lv = e.lv || 0, f = v?.face || 1;
    g.flashImg('x_pum', e.x, e.y, 0.25, 0.6 + lv * 0.5, 190); g.aro(e.x, e.y, 18, 62 + lv * 44, MENTA, 240, 7);
    g.burst('trozo', e.x, e.y, 4 + Math.round(lv * 4), 0xffffff); g.shake(4 + lv * 7);
    const i = g.flashImg('x_peter_muela', e.x, e.y, 0.4, 0.5, 520, { rot: 0.3 }); // la muela que se lleva de recuerdo
    g.tweens.add({ targets: i, x: e.x + f * 70, rotation: f * 7, duration: 520 }); g.tweens.add({ targets: i, y: e.y - 78, duration: 260, yoyo: true, ease: 'Quad.out' });
  },
  arte(T) {
    FR.forEach((k, n) => T(k, 150, 62, p => {
      p.d('M12 20 Q2 20 3 31 Q2 42 12 42Z', '#5f6b76', 3);
      p.r(10, 15, 54, 32, 9, '#7fe3cf', 3.4).r(16, 20, 40, 6, 3, '#d6fff5', 0).l('M28 38 h8 M42 38 h8', '#3a9c8b', 3.4);
      p.r(62, 9, 13, 44, 4, '#e8ecf2', 3.4).l('M68 15 v32', '#a3aeb9', 3);
      const cono = 'M75 8 Q104 10 146 31 Q104 52 75 54Z';
      p.d(cono, p.grad(0, 8, 0, 54, '#f7fafc', '#c3ccd6', '#7f8b98'), 0);
      p.clip(cono, q => { for (let i = -1; i < 6; i++) { const x = 78 + i * 15 + n * 5; q.l(`M${x} 4 Q${x + 13} 31 ${x + 1} 58`, '#4d5864', 4.2).l(`M${x + 5} 4 Q${x + 18} 31 ${x + 6} 58`, '#fff', 1.8); } });
      p.d(cono, null, 3.4);
    }, 2));
    T('x_peter_helice', 124, 40, p => {
      p.r(57, 14, 10, 25, 3, '#7fe3cf', 3);
      for (const s of [1, -1]) { p.g.save(); p.g.translate(62, 12); p.g.scale(s, 1); p.d('M4 -7 Q30 -9 57 0 Q30 9 4 7Z', '#dfe6ec', 3).l('M18 -6 q5 6 1 12 M31 -5 q4 5 1 10 M43 -3 q3 3 1 6', '#5f6b76', 2.4); p.g.restore(); }
      p.c(62, 12, 7, '#ffc62e', 3);
    }, 2);
    T('x_peter_bata', 48, 42, p => p.d('M45 4 Q24 2 4 14 Q10 18 7 25 Q14 25 13 34 Q30 40 45 30Z', '#f7fafc', 3).l('M40 12 Q26 11 15 18 M40 22 Q30 23 22 28', '#b9c6d2', 2.4), 2);
    T('x_peter_muela', 34, 36, p => p.d('M5 8 Q9 1 17 5 Q25 1 29 8 Q32 16 27 22 Q26 33 22 33 Q19 32 18 23 Q16 23 15 32 Q10 35 8 23 Q2 16 5 8Z', '#fff', 3).l('M10 10 q-1 4 1 7', '#b9e8f7', 2.6), 2);
  },
};

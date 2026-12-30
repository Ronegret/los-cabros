// Rodrigo: el líder. Pisa fuerte, vuela a presión de barril y suelta el «gran reserva».
const ESPUMA = 0xfff6e0, ORO = 0xffc62e, ROBLE = 0xa8642c, POLVO = 0xe8dccb;
const az = (a, b) => a + Math.random() * (b - a);

// Imagen única que acompaña al muñeco mientras se siga llamando; se destruye sola al dejar de hacerlo
function sigue(g, v, tex, pon, dura = 0) {
  let s = v.rodri;
  if (s && (s.tex !== tex || !s.img.active)) { suelto(v); s = null; }
  if (!s) {
    const img = g.flashImg('x_luz', v.x, v.y, 0.01, 0.01, 60, { a: 0 }), im = g.add.image(v.x, v.y, tex).setDepth(img.depth);
    s = v.rodri = { tex, img: im, n: 0 };
    s.tw = g.tweens.addCounter({ from: 0, to: 1, duration: 1000, repeat: -1, onUpdate: () => {
      if (!im.active || g.time.now - s.t > 150) { if (v.rodri === s) suelto(v); else { im.destroy(); s.tw.remove(); } return; }
      s.pon(im);
    } });
  }
  s.t = Math.max(s.t || 0, g.time.now + dura); s.pon = pon; s.n++; pon(s.img);
  return s;
}
function suelto(v) { const s = v.rodri; if (!s) return; v.rodri = null; s.img.destroy(); s.tw?.remove(); }

// Pegote de espuma que vuela en arco y se deshace
function pegote(g, x, y, dx, dy, k, ms) {
  const i = g.flashImg('x_rodrigo_espuma', x, y, k, k * 0.35, ms, { rot: az(0, 6) });
  g.tweens.add({ targets: i, x: x + dx, duration: ms });
  g.tweens.add({ targets: i, y: y + dy, duration: ms, ease: dy > 0 ? 'Quad.easeIn' : 'Quad.easeOut' });
}
const alto = lv => 116 + lv * 30; // altura del barril sobre los pies

const bajoPies = (g, v) => im => im.setPosition(v.x, v.y + 13).setScale(0.38).setRotation(Math.sin(g.time.now / 45) * 0.12);

export default {
  pose: {
    inclina: 0.07, bote: 10, vaiven: 0.035, ritmo: 0.8, salto: 'estira', vuela: 0.16, aleteo: 0.03, carga: 'special', temblor: 2.2,
    extra(o, rig) {
      if (o.stun) return { rot: 0, y: 0, sx: 1, sy: 1 };
      if (o.chg >= 0) { // aguanta el peso: rodillas flexionadas y espalda atrás
        const c = Math.min(1, o.chg), e = Math.sin(o.t * 9) * 0.012 * (1 + c);
        return { rot: -0.05 - c * 0.09, y: 0, sx: 1 + c * 0.07 - e, sy: 1 - c * 0.09 + e };
      }
      if (o.vuelo) return { rot: -0.08, y: Math.sin(o.t * 26) * 1.2, sx: 0.98, sy: 1.03 };
      const sp = Math.min(1, Math.abs(o.vx) / 300);
      if (o.ground && sp > 0.15) { // cae a plomo en cada pisada y saca pecho al subir
        const h = Math.abs(Math.sin(rig.ph));
        return { rot: (h - 0.75) * 0.07 * sp, y: 0, sx: 1 + (0.5 - h) * 0.07 * sp, sy: 1 - (0.5 - h) * 0.09 * sp };
      }
      return { rot: 0, y: 0, sx: 1, sy: 1 };
    },
  },
  corre(g, v, sp) {
    const x = v.x + v.face * 8;
    g.puff(x - v.face * 12, v.y - 2, sp > 0.9 ? 2 : 1, POLVO);
    if (sp > 0.7) g.aro(x, v.y - 1, 6, 28, POLVO, 170, 4, 0.22);
    if (sp > 0.95) g.burst('trozo', x, v.y - 3, 1, 0xb9a58c);
  },
  frena(g, v) {
    g.puff(v.x + v.face * 20, v.y - 2, 4, POLVO); g.burst('trozo', v.x + v.face * 18, v.y - 4, 3, 0xb9a58c);
    g.aro(v.x + v.face * 14, v.y - 1, 8, 40, POLVO, 200, 5, 0.22);
  },
  impulso(g, v, n) {
    const k = n === 3 ? 1 : 0.75, i = g.flashImg('x_rodrigo_chorro', v.x, v.y + 86 * k, 0.5 * k, 0.7 * k, 320);
    if (n === 3) sigue(g, v, 's_barril', bajoPies(g, v), 160);
    g.tweens.add({ targets: i, y: v.y + 104 * k, duration: 320 });
    g.aro(v.x, v.y + 6, 10, 52 * k, ESPUMA, 240, 7, 0.32);
    for (const d of [-1, 0, 1]) pegote(g, v.x + d * 10, v.y + 14, d * 46 * k, 56 - Math.abs(d) * 20, 0.34 * k, 330);
    if (n === 3) g.shake(2);
  },
  planea(g, v) {
    const s = sigue(g, v, 's_barril', bajoPies(g, v));
    const i = g.flashImg('x_rodrigo_chorro', v.x, v.y + 70, 0.36, 0.3, 170);
    g.tweens.add({ targets: i, y: v.y + 74, duration: 170 });
    if (s.n % 2) pegote(g, v.x + az(-6, 6), v.y + 50, az(-26, 26), 46, 0.24, 300);
  },
  carga(g, v, lv) {
    v.rodriLv = lv;
    const s = sigue(g, v, 's_granreserva', im => {
      const l = v.rodriLv, late = Math.sin(g.time.now / (75 - l * 40)) * (0.012 + l * 0.022), k = 0.2 + l * 0.475;
      im.setPosition(v.x + (l >= 1 ? az(-1.6, 1.6) : 0), v.y - alto(l)).setScale(k * (1 + late), k * (1 - late)).setRotation(Math.sin(g.time.now / 160) * 0.07);
    });
    if (s.n % 3 === 0) { const d = az(-1, 1), R = 14 + lv * 28; pegote(g, v.x + d * R, v.y - alto(lv) - R * 0.5, d * 20, 34 + lv * 22, 0.14 + lv * 0.14, 340); }
    if (lv < 1 && s.n % 6 === 0) g.aro(v.x, v.y - alto(lv), 50 + lv * 26, 16 + lv * 24, ORO, 220, 3);
  },
  lista(g, v) {
    const y = v.y - alto(1);
    g.aro(v.x, y, 40, 78, ORO, 240, 7); g.flashImg('x_luz', v.x, y, 0.5, 1.3, 220, { add: true, tint: ORO, a: 0.8 });
    for (const d of [-1, 0, 1]) pegote(g, v.x + d * 16, y - 30, d * 44, -26, 0.36, 300);
    g.aro(v.x, v.y - 1, 12, 56, POLVO, 220, 5, 0.22); g.shake(2);
  },
  suelta(g, v, lv) {
    suelto(v);
    const x = v.x + v.face * 34, y = v.y - 60;
    g.flashImg('x_rodrigo_corona', x, y, 0.2, 0.45 + lv * 0.3, 190, { rot: v.face * 1.2 });
    g.aro(v.x, v.y - 1, 14, 60 + lv * 50, POLVO, 260, 7, 0.22); g.puff(v.x - v.face * 18, v.y - 2, 4, POLVO);
    for (const d of [-1, 1]) pegote(g, x, y, v.face * 40, d * 34, 0.22 + lv * 0.16, 260);
    g.shake(3 + lv * 6);
  },
  suceso(g, v, e) {
    // El mismo aviso puede llegar repetido en el mismo fotograma: se dibuja una sola vez
    const id = `${e.k}${e.x},${e.y}`, ya = g.time.now;
    if (v.rodriId === id && ya - v.rodriT < 120) return;
    v.rodriId = id; v.rodriT = ya;
    const R = e.r || 30, k = R / 42;
    if (e.k === 'rastro') { g.puff(e.x - e.f * R * 0.6, e.y + 16, 1, POLVO); pegote(g, e.x - e.f * R * 0.7, e.y + 6, -e.f * 22, 10, 0.34 * k, 340); }
    else if (e.k === 'grieta') {
      g.flashImg('x_pum', e.x + e.f * R, e.y - 10, 0.2, 0.5 * k, 150); g.burst('trozo', e.x + e.f * R, e.y - 10, 2, ROBLE); g.shake(3 + 3 * k);
      for (const d of [-1, 0, 1]) pegote(g, e.x, e.y - R * 0.6, d * 40, -46 + Math.abs(d) * 16, 0.32 * k, 260);
    } else if (e.k === 'espuma') {
      const y = e.y - 14;
      g.flashImg('x_luz', e.x, y, 0.6 * k, 2.2 * k, 170, { add: true, tint: ORO });
      g.flashImg('x_rodrigo_corona', e.x, y - 26 * k, 0.35 * k, 1 * k, 230);
      g.aro(e.x, y, 24, 112 * k + 56, ESPUMA, 300, 12); g.aro(e.x, e.y + 18, 20, 150 * k, POLVO, 320, 7, 0.2);
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1 + (i + 0.5) / 7); pegote(g, e.x, y, Math.cos(a) * 130 * k, Math.sin(a) * 105 * k, az(0.45, 0.7) * k, 480); }
      g.burst('trozo', e.x, y, 9, ROBLE); g.burst('chispa', e.x, y, 5, ORO); g.shake(6 + 7 * k);
    }
  },
  arte(T) {
    // Tapa de roble con aro dorado y espuma saliéndose
    T('s_granreserva', 72, 72, p => {
      p.c(36, 36, 31, p.rad(28, 24, 44, '#fff0a8', '#ffc62e', '#b9761a'), 3.6).c(36, 36, 23.5, p.rad(30, 28, 32, '#d99250', '#a8642c', '#7a4420'), 3);
      p.l('M26 16 V56 M36 13 V59 M46 16 V56', '#5e3318', 2).r(15, 29, 42, 14, 3, '#fff6e0', 2.6).t('GRAN R.', 36, 36.5, 9.5, '#b3261e');
      for (const [x, y] of [[36, 9], [36, 63], [9, 36], [63, 36]]) p.c(x, y, 2.1, '#7a4a12', 0);
    });
    T('x_rodrigo_espuma', 44, 44, p => p.d('M9 26 Q2 19 10 14 Q12 4 22 7 Q32 2 35 12 Q44 17 38 26 Q39 37 28 36 Q20 43 13 36 Q5 35 9 26Z', '#fff6e0', 2.6).d('M14 32 Q24 37 34 27 Q31 34 26 33 Q20 39 14 32Z', '#ffd98a', 0).c(18, 16, 3, '#fff', 0).c(28, 19, 2, '#ffe9b8', 0));
    T('x_rodrigo_chorro', 60, 130, p => p.d('M22 4 H38 Q41 50 50 92 Q56 104 47 110 Q46 122 36 118 Q29 129 22 119 Q11 121 12 110 Q4 103 10 92 Q19 50 22 4Z', p.grad(0, 0, 0, 130, '#ffc62e', '#ffe9b8', '#fff6e0'), 3).l('M30 12 V74 M25 40 L20 92 M36 46 L41 90', '#ffffff', 3));
    T('x_rodrigo_corona', 170, 140, p => {
      p.d('M28 122 Q10 112 22 96 Q4 78 18 66 Q14 48 32 54 Q34 24 50 34 Q58 40 62 54 Q66 10 85 8 Q104 10 108 54 Q112 40 120 34 Q136 24 138 54 Q156 48 152 66 Q166 78 148 96 Q160 112 142 122 Q114 134 85 132 Q56 134 28 122Z', '#fff6e0', 4);
      p.d('M46 112 Q34 92 50 84 Q56 66 70 78 Q85 48 100 78 Q114 66 120 84 Q136 92 124 112 Q85 124 46 112Z', '#ffc62e', 0).d('M64 108 Q60 92 85 82 Q110 92 106 108 Q85 114 64 108Z', '#fff0a8', 0);
    });
  },
};

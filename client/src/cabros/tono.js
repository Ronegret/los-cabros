import { S } from '../pen.js';
const FUEGO = 0xff8a2e, AMBAR = 0xffc24a, HUMO = 0xb8aeb4, OJOS = 0x8dffd8, az = n => (Math.random() - 0.5) * n;
const suave = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// Lengua de fuego desde un punto: sale de golpe, se afina y se apaga. Va por detrás de los muñecos para no taparlos.
function lengua(g, x, y, rot, largo, alto, ms, v) {
  const sx = largo / 220 / 2, sy = alto / 120 / 2, i = g.add.image(x, y, 'x_tono_lengua').setOrigin(0.02, 0.5).setDepth(17).setRotation(rot).setScale(sx * 0.3, sy * 0.35).setFlipY(Math.random() < 0.5);
  const onUpdate = () => { if (v) i.setPosition(v.x, v.y - 8); }; // el chorro de las botas viaja con él
  g.tweens.add({ targets: i, scaleX: sx, scaleY: sy, onUpdate, duration: ms * 0.4, ease: 'Cubic.out', onComplete: () => g.tweens.add({ targets: i, scaleX: sx * 1.06, scaleY: sy * 0.35, alpha: 0, onUpdate, duration: ms * 0.6, ease: 'Quad.in', onComplete: () => i.destroy() }) });
  return i;
}
// Llamita de mechero que sube y se apaga
function llamita(g, x, y, e, ms, rot = 0, dy = -10) {
  const i = g.flashImg('s_llama', x, y, e, e * 0.25, ms, { rot }).setDepth(19); g.tweens.add({ targets: i, y: y + dy, duration: ms }); return i;
}
// Botellín y brillo de ojos: viven dentro del muñeco, así lo siguen sin crear nada por fotograma
function trago(o, rig) {
  const c = o.chg, on = c >= 0 && !o.stun && !o.dead;
  if (!on && !rig.tonoOn) return;
  if (!rig.tono) {
    const s = rig.box.scene, luz = () => s.add.image(0, 0, 'x_luz').setBlendMode(1).setTint(OJOS);
    rig.tono = [s.add.image(0, 0, 'w_m_tono').setOrigin(0.5, 0.05).setScale(0.8 / S), luz(), luz()]; rig.box.add(rig.tono);
  }
  const [b, o1, o2] = rig.tono; for (const i of rig.tono) i.setVisible(on);
  if (!on) { rig.tonoOn = false; if (!rig.lt) rig.im.clearTint(); return; }
  rig.tonoOn = true;
  const r = rig.im.rotation, co = Math.cos(r), si = Math.sin(r), pon = (i, x, y) => i.setPosition(rig.im.x + x * co - y * si, rig.im.y + x * si + y * co), baja = suave(0.5, 0.68, c), e = suave(0.45, 1, c);
  pon(b, 9 + baja * 11, -65 - baja * 13).setRotation(r - 2.25 * (1 - baja) + 0.12 * baja);
  const br = e * (0.1 + (c >= 1 ? Math.sin(o.t * 30) * 0.03 : 0)); pon(o1, -1, -77).setScale(br).setAlpha(e); pon(o2, 11, -77).setScale(br).setAlpha(e);
  if (!rig.lt) { const q = Math.round(255 - e * 70); rig.im.setTint((255 << 16) | (q << 8) | Math.round(255 - e * 105)); } // le sube el calor
}

export default {
  pose: {
    inclina: -0.09, bote: 3.5, vaiven: 0.02, ritmo: 0.78, // pasea a la carrera: recostado y sin despeinarse
    salto: 'estira', vuela: 0.16, aleteo: 0.015, carga: 'idle', temblor: 1.1,
    extra(o, rig) {
      trago(o, rig);
      if (o.stun || o.win) return null;
      if (o.chg >= 0) { // cabeza atrás para beber; luego se hincha aguantando el fuego
        const bebe = 1 - suave(0.5, 0.68, o.chg), hin = suave(0.6, 1, o.chg);
        return { rot: -0.2 * bebe * suave(0, 0.12, o.chg) + Math.sin(o.t * 15) * 0.018 * bebe - 0.05 * hin, sx: 1 + hin * 0.07, sy: 1 + hin * 0.04 };
      }
      if (rig.spec < 0.45) return { rot: 0.13 * (1 - rig.spec / 0.45), y: 0 }; // escupe con todo el cuerpo
      if (!o.ground) return o.vuelo ? { rot: -0.1, y: Math.sin(o.t * 24) * 1.2 } : null; // de pie sobre las llamas
      const sp = Math.min(1, Math.abs(o.vx) / 310); return sp > 0.1 ? { rot: Math.sin(rig.ph) * 0.055 * sp } : null; // balanceo de hombros
    },
  },
  corre(g, v, sp) { // la chispa del mechero se queda atrás en cada paso
    const x = v.x - v.face * 24; llamita(g, x, v.y - 9, 0.2 + sp * 0.1, 300, -v.face * 0.35); g.burst('chispa', x, v.y - 8, 1, AMBAR);
    if (sp > 0.95) g.puff(x - v.face * 8, v.y - 6, 1, HUMO);
  },
  frena(g, v) { const x = v.x + v.face * 18; g.burst('chispa', x, v.y - 3, 4, FUEGO); llamita(g, x, v.y - 7, 0.22, 200, v.face * 0.7, -4); g.puff(x, v.y - 2, 1, HUMO); },
  impulso(g, v, n) {
    const k = n === 3 ? 1.25 : 0.95; lengua(g, v.x, v.y - 8, Math.PI / 2 + v.face * 0.18, 104 * k, 70 * k, 340, v);
    g.aro(v.x, v.y + 6, 8, 38 * k, FUEGO, 220, 5, 0.3); g.burst('chispa', v.x, v.y + 8, 5, AMBAR); g.puff(v.x, v.y + 26, 3, HUMO);
  },
  planea(g, v) { // un chorrito en cada bota y humo detrás
    for (const d of [-11, 9]) llamita(g, v.x + d + az(3), v.y + 8, 0.36 + Math.random() * 0.1, 200, Math.PI + az(0.3), 16);
    if (Math.random() < 0.7) g.puff(v.x - v.face * 8, v.y + 26, 1, HUMO);
  },
  carga(g, v, lv) {
    const bx = v.x + v.face * 10, by = v.y - 66;
    if (lv < 0.5) { if (Math.random() < 0.35) { const i = g.flashImg('x_luz', bx + az(8), by + 4, 0.06, 0.03, 260, { tint: AMBAR }); g.tweens.add({ targets: i, y: by + 26, duration: 260, ease: 'Quad.in' }); } return; } // gotas del trago
    if (Math.random() < 0.3 + lv * 0.4) llamita(g, bx + v.face * 4, by, 0.1 + lv * 0.12, 200, v.face * 0.8, -12); // se le escapa el fuego
    if (Math.random() < 0.3) g.puff(v.x + az(20), v.y - 92, 1, 0xd8ccd0); // echa vapor
  },
  lista(g, v) {
    for (const d of [-1, 11]) g.flashImg('x_chispa', v.x + v.face * d, v.y - 77, 0.5, 1.1, 280, { add: true, tint: OJOS, rot: 0.4 });
    g.aro(v.x, v.y - 60, 58, 16, FUEGO, 220, 6); g.puff(v.x, v.y - 94, 3, 0xd8ccd0);
  },
  suelta(g, v, lv) {
    g.flashImg('x_luz', v.x + v.face * 14, v.y - 66, 0.25, 0.7 + lv * 0.4, 160, { add: true, tint: AMBAR }); g.shake(3 + lv * 7);
    g.time.delayedCall(560, () => { if (v.active !== false) { g.puff(v.x + v.face * 16, v.y - 66, 2, 0xd8ccd0); g.aro(v.x + v.face * 26, v.y - 68, 3, 12, 0xd8ccd0, 420, 3); } }); // y remata con un arito de humo
  },
  suceso(g, v, e) {
    if (e.k === 'soplo') {
      const a = e.up ? -0.8 : 0, x = e.x + e.f * 8, y = e.y - 66, rot = e.f > 0 ? a : Math.PI - a, X = x + Math.cos(rot) * e.l * 0.8, Y = y + Math.sin(rot) * e.l * 0.8;
      lengua(g, x, y, rot + (e.up ? 0 : e.f * 0.04) + az(0.06), e.l, e.r * 1.75, 270);
      g.burst('chispa', X, Y, 2, AMBAR); if (e.i === 3) { g.burst('fuego', X, Y, 3); g.puff(X, Y, 4, HUMO); g.shake(5); }
    } else if (e.k === 'reguero') { // llamas de pie sobre el suelo lo que dura el charco
      for (const [d, s] of [[-24, 0.42], [2, 0.62], [25, 0.46]]) {
        const i = g.add.image(e.x + d, e.y + 3, 's_llama').setOrigin(0.5, 0.95).setDepth(19).setScale(s, 0.05);
        g.tweens.add({ targets: i, scaleY: s, duration: 110, ease: 'Back.out', onComplete: () => g.tweens.add({ targets: i, scaleY: s * 0.72, scaleX: s * 1.08, duration: 90 + Math.random() * 40, yoyo: true, repeat: 3, onComplete: () => g.tweens.add({ targets: i, scaleY: 0, alpha: 0, duration: 260, onComplete: () => i.destroy() }) }) });
      }
    }
  },
  arte(T) {
    // Brasa del charco: redonda, porque la escena hace girar los proyectiles
    T('s_ascuas', 60, 60, p => p.c(30, 30, 28, p.rad(30, 30, 28, 'rgba(255,190,80,.75)', 'rgba(255,110,40,.35)', 'rgba(255,80,30,0)'), 0));
    T('x_tono_lengua', 220, 120, p => p
      .d('M4 60 Q50 44 92 28 Q88 40 100 38 Q128 8 172 6 Q160 20 176 26 Q196 22 214 32 Q196 42 202 52 Q212 56 217 68 Q202 70 200 80 Q206 92 194 104 Q182 92 166 98 Q158 114 132 114 Q136 102 122 94 Q104 94 88 86 Q48 76 4 60Z', '#f0522a', 4)
      .d('M10 60 Q60 48 104 46 Q134 24 158 26 Q152 38 172 42 Q188 42 194 50 Q180 58 190 70 Q180 74 178 84 Q160 80 148 92 Q134 82 112 78 Q60 72 10 60Z', '#ff9a3d', 0)
      .d('M14 60 Q70 54 112 56 Q136 42 150 46 Q148 56 164 60 Q150 66 148 74 Q132 68 110 68 Q66 66 14 60Z', '#ffe58a', 0), 2);
  },
};

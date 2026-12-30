import { dura, llena } from '../../../shared/cabros/vegano.js';

const VERDE = 0x8fe04a, HOJA = 0x4faa3c, CREMA = 0xe4ffb0;
const az = (a, b) => a + Math.random() * (b - a);

// Hoja suelta que revolotea y cae
function hoja(g, x, y, dx, dy, ms = 420, k = 0.5) {
  const i = g.add.image(x, y, 'x_vegano_hoja').setDepth(19).setScale(k * az(0.8, 1.15)).setRotation(az(0, 6.3));
  g.tweens.add({ targets: i, x: x + dx, y: y + dy, rotation: i.rotation + az(-5, 5), scaleY: k * 0.3, alpha: { from: 1, to: 0 }, duration: ms, ease: 'Quad.out', onComplete: () => i.destroy() });
}
// Dibujo pegado al muñeco fotograma a fotograma; vive hasta `fin` y se puede alargar. fn(obj, edad, dt)
function pega(g, v, clave, seg, crea, fn) {
  const m = v[clave]; if (m?.ob.active) { m.fin = g.time.now + seg * 1000; return m; }
  const o = v[clave] = { ob: crea(), ini: g.time.now, fin: g.time.now + seg * 1000 };
  const paso = (_, ms) => {
    if (!o.ob.active || !v.rig?.box?.active || g.time.now > o.fin) { g.events.off('postupdate', paso); o.ob.destroy(); return; }
    fn(o.ob, (g.time.now - o.ini) / 1000, Math.min(0.05, ms / 1000), o);
  };
  g.events.on('postupdate', paso); fn(o.ob, 0, 0, o); return o;
}
// Embudo de batido: tres cintas que giran alrededor del cuerpo
const cintas = g => {
  const tres = d => g.add.container(0, 0, [0, 1, 2].map(() => g.add.image(0, 0, 'x_vegano_cinta').setFlipY(d < 20))).setDepth(d), c = tres(22), atras = c.atras = tres(18);
  c.once('destroy', () => atras.destroy()); return c;
};
const gira = (c, a, ancho, alto, alfa) => { // mitad de delante y mitad de detrás de cada anillo
  c.atras.setPosition(c.x, c.y).setRotation(c.rotation);
  for (const [k, m] of [[c, 0], [c.atras, 1]]) k.list.forEach((b, i) => {
    const q = a + i * 2.1 + m * 3.14, s = Math.cos(q), w = ancho * (0.6 + i * 0.25);
    b.setPosition(Math.sin(q) * 4, -10 - i * alto - m * 7).setScale((s < 0 ? -1 : 1) * w * (0.86 + 0.14 * Math.abs(s)), 0.32).setAlpha(alfa * (m ? 0.6 : 1));
  });
};

export default {
  pose: {
    inclina: 0.42, bote: 4, vaiven: 0.03, ritmo: 1.3, salto: 'tornillo', vuela: 0.16, aleteo: 0.07, temblor: 0.8,
    extra(o, rig) {
      if (o.stun || o.dead) { rig.vgT = 0; return null; }
      if (rig.vgT > 0) { // torbellino: gira tumbado hacia delante
        rig.vgT -= o.dt; rig.vgA = (rig.vgA || 0) + o.dt * 34; const s = Math.cos(rig.vgA);
        return { rot: 0.2, sx: Math.sign(s || 1) * Math.max(0.5, Math.abs(s)), sy: 1.05 };
      }
      if (o.chg >= 0) { // cada vez más rápido, como una batidora
        rig.vgA = (rig.vgA || 0) + o.dt * (6 + 26 * o.chg); const s = Math.cos(rig.vgA);
        return { rot: 0.07 + Math.sin(rig.vgA * 0.5) * 0.07 * (1 - o.chg), sx: Math.sign(s || 1) * Math.max(0.5, Math.abs(s)), sy: 1 + o.chg * 0.06 };
      }
      rig.vgA = 0;
      if (o.vuelo) return { rot: 0.12, y: 2, sy: 1.04 }; // cuelga de la hoja
      if (o.ground && Math.abs(o.vx) > 200) return { sx: 1.05, sy: 0.96 };
      return null;
    },
  },
  corre(g, v, sp) {
    g.puff(v.x - v.face * 18, v.y - 2, 1, 0xd8e8b8);
    if (sp > 0.7) { hoja(g, v.x - v.face * 12, v.y - az(40, 78), -v.face * az(40, 80), az(-6, 30)); if (sp > 0.95) g.estela(v, VERDE, 0.22, 150); }
  },
  frena(g, v) { g.puff(v.x + v.face * 18, v.y - 2, 3, 0xd8e8b8); for (let i = 0; i < 3; i++) hoja(g, v.x + v.face * 10, v.y - 20 - i * 18, v.face * az(40, 75), az(-20, 10), 380); },
  impulso(g, v, n) {
    const k = n === 3 ? 4 : 5; for (let i = 0; i < k; i++) { const a = Math.PI * (0.15 + 0.7 * i / (k - 1)); hoja(g, v.x, v.y - 10, Math.cos(a) * 52, Math.sin(a) * 34, 360, 0.6); }
    g.aro(v.x, v.y - 2, 8, n === 3 ? 34 : 42, VERDE, 220, 4, 0.3);
  },
  planea(g, v) {
    pega(g, v, 'vgAla', 0.13, () => g.add.image(v.x, v.y - 100, 'x_vegano_ala').setDepth(22), (im, t) => {
      const e = Math.min(1, t / 0.12), k = 0.5 * (e + Math.sin(e * Math.PI) * 0.25);
      im.setPosition(v.x + v.face * 2, v.y - 98 + Math.sin(t * 8) * 3).setScale(k * v.face, k).setRotation(v.face * 0.06 + Math.sin(t * 7) * 0.07);
    });
    if (Math.random() < 0.18) hoja(g, v.x - v.face * 40, v.y - 96, -v.face * az(20, 45), az(20, 50), 500, 0.4);
  },
  carga(g, v, lv) {
    const o = pega(g, v, 'vgBat', 0.12, () => { const c = cintas(g); c.cal = g.add.image(0, 0, 'w_m_vegano').setScale(0.3); c.once('destroy', () => c.cal.destroy()); return c; }, (c, t, dt, o) => {
      const l = o?.lv || 0; c.a = (c.a || 0) + dt * (7 + 24 * l);
      c.setPosition(v.x, v.y); gira(c, c.a, 0.44 + 0.14 * l, 24 + 4 * l, 0.25 + 0.5 * l);
      // El calabacín da vueltas como la cuchilla: por delante y por detrás del cuerpo
      const s = Math.sin(c.a); c.cal.setPosition(v.x + Math.cos(c.a) * (36 + 14 * l), v.y - 40 + s * 9).setDepth(s > 0 ? 23 : 18).setRotation(1.57 + Math.cos(c.a) * 0.35);
    });
    o.lv = lv;
    if (Math.random() < 0.25 + lv * 0.35) { const d = Math.random() < 0.5 ? -1 : 1, i = g.flashImg('x_vegano_gota', v.x + d * 30, v.y - az(30, 80), 0.5, 0.2, 280); g.tweens.add({ targets: i, x: i.x + d * az(18, 40), y: i.y + az(-14, 26), duration: 280 }); }
  },
  lista(g, v) { g.aro(v.x, v.y - 10, 66, 26, CREMA, 240, 6, 0.35); g.aro(v.x, v.y - 84, 26, 70, VERDE, 240, 6, 0.35); for (let i = 0; i < 4; i++) hoja(g, v.x, v.y - 80, az(-60, 60), az(-46, -14), 420); },
  suelta(g, v, lv) {
    const T = dura(lv); v.rig.vgT = T + 0.06; if (v.vgBat) v.vgBat.fin = 0;
    g.puff(v.x - v.face * 20, v.y - 4, 5, 0xd8f0b0); g.aro(v.x - v.face * 6, v.y - 40, 14, 48 + lv * 22, CREMA, 200, 7);
    let n = 0;
    pega(g, v, 'vgTor', T + 0.05, () => cintas(g), (c, t) => {
      c.setPosition(v.x, v.y).setRotation(v.face * 0.16); gira(c, t * 40, 0.56 + lv * 0.14, 27 + lv * 3, 0.85 * Math.min(1, (T + 0.09 - t) / 0.09));
      if (t > n * 0.045) { n++; g.estela(v, VERDE, 0.3, 170); hoja(g, v.x - v.face * 20, v.y - az(20, 80), -v.face * az(20, 60), az(-24, 24), 340); }
    });
    g.shake(3 + lv * 4);
  },
  suceso(g, v, e) {
    if (e.k === 'sano') { g.float(v.x, v.y - 100, '¡Qué sano!', '#b8ff8a', 17); g.flashImg('x_luz', v.x, v.y - 44, 0.3, 1.1, 260, { add: true, tint: VERDE }); return; }
    if (e.k !== 'fin') return;
    const lv = e.lv || 0, y = e.y - 44;
    g.flashImg('x_vegano_plaf', e.x, y, 0.2, 0.55 + lv * 0.35, 230, { rot: az(-0.5, 0.5) }); g.aro(e.x, y, 24, 74 + lv * 34, VERDE, 260, 8);
    g.burst('trozo', e.x, y, 4 + Math.round(lv * 5), HOJA); if (llena(lv)) g.burst('trozo', e.x, y, 5, 0xff5b45); g.shake(4 + lv * 6);
  },
  arte(T) {
    T('x_vegano_hoja', 26, 16, p => p.d('M2 8 Q10 -1 24 8 Q10 17 2 8Z', '#6cc24a', 2.4).l('M5 8 H19', '#2f6e2e', 1.6), 2);
    T('x_vegano_gota', 16, 16, p => p.c(8, 8, 5.5, '#8fe04a', 2.2).c(6.5, 6.5, 1.6, '#f0ffd0', 0), 2);
    T('x_vegano_ala', 132, 54, p => p.l('M66 26 V50 M50 28 L66 48 L82 28', '#1a1420', 6).l('M66 26 V50 M50 28 L66 48 L82 28', '#8a6a34', 2.6)
      .d('M4 30 Q28 2 74 4 Q112 6 128 26 Q104 24 92 32 Q82 25 68 32 Q54 25 42 34 Q26 26 4 30Z', p.grad(0, 2, 0, 34, '#9be35c', '#4faa3c'), 3.2)
      .l('M10 28 Q60 8 122 24 M40 18 L44 29 M66 14 L68 27 M92 15 L92 27', '#2f6e2e', 2.2), 2);
    T('x_vegano_cinta', 130, 40, p => p.d('M4 8 Q22 32 68 32 Q110 30 126 6 Q112 20 68 20 Q26 20 4 8Z', '#8fe04a', 2.6).l('M30 21 Q50 26 74 25', '#f0ffd0', 2.6), 2);
    T('x_vegano_plaf', 140, 140, p => p.d('M70 14 Q80 36 96 24 Q92 44 122 40 Q102 56 128 72 Q102 78 114 104 Q92 94 90 124 Q76 102 58 126 Q56 100 28 112 Q40 88 12 80 Q36 66 18 44 Q44 48 42 22 Q62 38 70 14Z', '#8fe04a', 4).c(70, 72, 26, '#e4ffb0', 0), 2);
    T('s_tomate', 30, 30, p => p.c(15, 17, 11, '#ff4b38', 2.8).d('M15 8 l-7 -2 l5 6 l2 3 l3 -3 l5 -6Z', '#4faa3c', 1.8).l('M9 17 q0 -4 3 -5', '#ffc0b0', 2.2));
    T('s_palta', 30, 36, p => p.d('M15 3 Q21 4 22 13 Q28 20 26 26 Q22 34 15 34 Q8 34 4 26 Q2 20 8 13 Q9 4 15 3Z', '#2f6e2e', 2.6).d('M15 8 Q18 9 18.500 15 Q23 20 21 25 Q19 30 15 30 Q11 30 9 25 Q7 20 11.500 15 Q12 9 15 8Z', '#dff08a', 0).c(15, 23, 5, '#8a5a34', 1.8));
  },
};

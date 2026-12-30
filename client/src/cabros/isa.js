// Isa: tranquilo y pesado; el trabajo lo hacen los gatos.
import { INK } from '../pen.js';
import { cuantos } from '../../../shared/cabros/isa.js';

const POLVO = 0xe8dccb, OJOS = 0xffd84a;
// Sitio de cada gato de la pandilla detrás de Isa: [distancia, altura]. Cuatro en el suelo y tres encima.
const SITIO = [[44, 0], [74, 0], [59, 23], [104, 0], [89, 25], [134, 0], [119, 22]];

// Dibujos que acompañan al muñeco: `mueve` va en cada fotograma y se quitan solos si nadie los renueva en `ms`.
function sigue(g, v, k, ms, crea, mueve) {
  const m = v.isa ??= {}, ahora = g.time.now;
  let s = m[k];
  if (!s || !s.o[0]?.active) {
    s = m[k] = { o: crea(), t0: ahora, fin: 0, x: v.x, n: 0, sale: [] };
    const paso = () => {
      const t = g.time.now;
      if (m[k] !== s || !s.o[0].active || t > s.fin) {
        g.events.off('postupdate', paso); if (m[k] === s) m[k] = null;
        if (!s.suelto) for (const i of s.o) if (i.active) g.tweens.add({ targets: i, alpha: 0, duration: 110, onComplete: () => i.destroy() });
        return;
      }
      mueve(s, (t - s.t0) / 1000);
    };
    g.events.on('postupdate', paso); g.events.once('shutdown', () => g.events.off('postupdate', paso));
    s.fin = ahora + ms; mueve(s, 0);
  }
  s.fin = Math.max(s.fin, ahora + ms);
  return s;
}
const fondo = v => (v.depth ?? v.rig?.depth ?? 10) - 0.1;
const img = (g, k, z) => g.add.image(0, 0, k).setDepth(z).setScale(0.5);

// La base hace girar todos los proyectiles; estos galopan mirando hacia donde van. Dura lo que dura la estampida.
function galopan(g) {
  if (g.isaFin > g.time.now) { g.isaFin = g.time.now + 3200; return; }
  g.isaFin = g.time.now + 3200;
  const paso = () => {
    const t = g.time.now;
    if (t > g.isaFin) return g.events.off('postupdate', paso);
    for (const i of g.sv?.values() || []) {
      const k = i.isaK ??= /^s_isa\d$/.test(i.texture?.key) ? i.texture.key.slice(-1) : '';
      if (!k) continue;
      const dx = i.x - (i.ux ?? i.x), dy = i.y - (i.uy ?? i.y); i.ux = i.x; i.uy = i.y;
      if (Math.abs(dx) > 0.3) { i.isaF = dx < 0; const r = Math.max(-0.8, Math.min(0.8, Math.atan2(dy, Math.abs(dx)))); i.isaR = (i.isaR ?? 0) + (r - (i.isaR ?? 0)) * 0.35; }
      const z = t * 0.022 + k * 1.7;
      i.setTexture(`x_isa_g${k}${Math.sin(z) > 0 ? 0 : 1}`).setOrigin(0.5, 0.68).setFlipX(!!i.isaF).setRotation((i.isaF ? -1 : 1) * ((i.isaR ?? 0) + Math.cos(z) * 0.1));
    }
  };
  g.events.on('postupdate', paso); g.events.once('shutdown', () => { g.events.off('postupdate', paso); g.isaFin = 0; });
}

// Michi cuelga a Isa del cuello de la camiseta y vuela con la cola
function michi(g, v, ms) {
  sigue(g, v, 'vuela', ms, () => [img(g, 'x_isa_michi', fondo(v) + 0.2), img(g, 'x_isa_helice', fondo(v) + 0.1)], ({ o: [a, b] }, t) => {
    const x = v.x - v.face * 15, y = v.y - 108 + Math.sin(t * 16) * 2, e = Math.min(1, 0.5 + t * 6);
    a.setPosition(x, y).setScale(0.5 * e * v.face, 0.5 * e);
    b.setPosition(x - v.face * 10, y - 27).setScale(0.5 * Math.cos(t * 42) * e, 0.5 * e);
  });
}

export default {
  pose: {
    inclina: 0.07, bote: 4, vaiven: 0.09, ritmo: 0.8, salto: 'estira', vuela: 0.1, aleteo: 0.13, temblor: 0.7,
    extra(o, rig) {
      if (o.stun || o.win) return null;
      if (o.chg >= 0) { const r = Math.sin(o.t * 5) * 0.012; return { rot: -0.09 * Math.min(1, o.chg * 2), y: 0, sx: 1.03 + r, sy: 0.97 - r }; }
      if (o.ground && Math.abs(o.vx) > 60) { const s = Math.abs(Math.sin(rig.ph)); return { rot: 0, y: 0, sx: 1.05 - s * 0.05, sy: 0.95 + s * 0.05 }; } // cada pisada pesa
      if (o.vuelo && !o.ground) return { rot: 0, y: 0, sx: 0.95, sy: 1.06 }; // colgado de la ropa
      return null;
    },
  },
  corre(g, v, sp) {
    v.isaPie = !v.isaPie;
    g.puff(v.x - v.face * 12, v.y - 2, 1, POLVO);
    g.flashImg('x_isa_huella', v.x - v.face * 34, v.y - (v.isaPie ? 1 : 6), 0.24, 0.22, 650, { tint: 0x4a3440, a: 0.65, rot: v.face * 1.57 });
    if (sp < 0.5) return;
    sigue(g, v, 'corre', 420, () => [img(g, 'x_isa_g00', fondo(v) + 0.2)], (s, t) => {
      // Va a su aire: se adelanta y se retrasa un poco, a saltitos
      s.x += (v.x - v.face * (46 + Math.sin(t * 3) * 10) - s.x) * 0.3;
      const z = t * 13, d = v.x - s.x;
      s.o[0].setTexture('x_isa_g0' + (Math.sin(z) > 0 ? 0 : 1)).setPosition(s.x, v.y - 13 - Math.max(0, Math.sin(z)) * 6).setScale((d < 0 ? -1 : 1) * 0.36, 0.36).setRotation(Math.cos(z) * -0.12 * Math.sign(d || 1));
    });
  },
  frena(g, v) {
    g.puff(v.x + v.face * 16, v.y - 2, 3, POLVO);
    g.flashImg('x_isa_garra', v.x + v.face * 26, v.y - 3, 0.3, 0.34, 380, { tint: 0x4a3440, a: 0.7, rot: 1.57 });
  },
  impulso(g, v, n, col) {
    g.flashImg('x_isa_huella', v.x, v.y + 2, 0.45, n === 3 ? 1.1 : 0.85, 260, { tint: col, a: 0.85 });
    g.puff(v.x, v.y, 3);
    michi(g, v, n === 3 ? 600 : 450);
  },
  planea(g, v) { michi(g, v, 170); },
  carga(g, v, lv) {
    const n = cuantos(lv);
    const s = sigue(g, v, 'banda', 170, () => SITIO.flatMap((_, i) => [img(g, 'x_isa_sombra', fondo(v) - i % 2 * 0.01).setVisible(false), img(g, 'x_isa_ojos', fondo(v)).setVisible(false)]), (s, t) => {
      SITIO.forEach(([dx, dy], i) => {
        const a = s.o[i * 2], b = s.o[i * 2 + 1];
        if (i >= s.n) return;
        const e = t - (s.sale[i] ??= t), x = v.x - v.face * dx, y = v.y - dy;
        // Primero se abren los ojos y luego asoma el gato de un brinco
        const sube = Math.max(0, Math.min(1, (e - 0.05) / 0.14)), alto = sube + Math.sin(sube * Math.PI) * 0.25, guiño = Math.sin(t * 2.3 + i * 1.9) > 0.97 ? 0.1 : 1;
        a.setVisible(sube > 0).setPosition(x, y).setOrigin(0.5, 1).setScale(0.34 * v.face, 0.34 * alto);
        b.setVisible(true).setPosition(x + v.face * 2, y - 5 - 13 * alto).setScale(0.34, 0.34 * Math.min(1, e / 0.07) * guiño);
      });
    });
    s.n = n;
    if (!s.pita || g.time.now - s.pita > 230) { // silbido
      s.pita = g.time.now;
      const i = g.flashImg('x_isa_silbo', v.x + v.face * 30, v.y - 66, 0.25, 0.42 + lv * 0.2, 260, { flip: v.face < 0 });
      if (i) g.tweens.add({ targets: i, x: v.x + v.face * 52, duration: 250 });
    }
  },
  lista(g, v, col) {
    g.aro(v.x - v.face * 88, v.y - 26, 30, 78, OJOS, 240, 5, 0.6);
    g.float(v.x - v.face * 88, v.y - 74, '¡Miau!', '#ffd84a', 20);
  },
  suelta(g, v, lv) {
    galopan(g);
    // La pandilla pasa corriendo por detrás de Isa y sale por delante, en el mismo orden que los gatos de verdad
    const s = v.isa?.banda, n = cuantos(lv);
    if (s) {
      s.suelto = true; v.isa.banda = null;
      s.o.forEach((i, j) => {
        const k = j >> 1;
        if (j % 2 || k >= n || !i.visible) return i.destroy();
        i.setTexture('x_isa_salta').setOrigin(0.5, 0.8).setScale(0.36 * v.face, 0.36);
        g.tweens.add({ targets: i, x: v.x + v.face * 14, delay: k * 45, duration: 60 + k * 25, ease: 'Quad.in', onComplete: () => i.destroy() });
      });
    }
    g.flashImg('x_isa_garra', v.x + v.face * 48, v.y - 46, 0.35, 0.75 + lv * 0.5, 220, { flip: v.face < 0 });
    g.puff(v.x - v.face * 20, v.y - 3, 3 + Math.round(lv * 4), POLVO);
    g.shake(3 + lv * 7);
  },
  arte(T) {
    // Gato a la carrera, mirando a la derecha. junto: patas recogidas
    const gato = (c, m, mancha, junto) => p => {
      const cola = junto ? 'M13 23 q-9 -3 -7 -15' : 'M12 21 q-8 2 -10 -7', patas = junto ? 'M19 30 l7 8 M25 31 l5 7 M41 31 l-6 7 M38 31 l-8 6' : 'M16 27 l-11 8 M21 30 l-9 9 M43 30 l13 6 M39 32 l10 8';
      p.l(cola, INK, 8).l(cola, c, 4).l(patas, INK, 7.4).l(patas, m, 3.2);
      const d = 'M9 23 Q14 13 30 15 L46 14 Q51 31 36 33 Q14 36 9 23Z';
      p.d(d, c, 0); if (mancha) p.clip(d, q => q.d(mancha[0], mancha[1], 0)); p.d(d, null, 2.8);
      p.d('M38 5 l6 5 h8 l7 -6 l1 14 q-1 10 -11 10 q-12 0 -12 -10Z', c, 2.8).e(52, 22, 5, 3.6, m, 0).c(46, 16, 2.6, '#ffe45a', 1.2).c(56, 16, 2.6, '#ffe45a', 1.2).c(46.6, 16, 1.2, INK, 0).c(56.6, 16, 1.2, INK, 0).d('M50 20 h5 l-2.5 2.6Z', '#d3224a', 1);
    };
    const RAYAS = 'M18 10 l3 14 h4 l-2 -14Z M27 10 l3 14 h4 l-2 -14Z';
    [['#a8a29a', '#fff'], ['#f08a3c', '#fff3dc', [RAYAS, '#c2601c']], ['#4a4358', '#f4eefc'], ['#fff3e0', '#fff', ['M10 10 h13 q4 10 -3 14 h-12Z M34 10 h8 v10 q-6 4 -9 -2Z', '#b8683a']]].forEach(([c, m, q], i) => {
      T('s_isa' + i, 66, 44, gato(c, m, q)); T(`x_isa_g${i}0`, 66, 44, gato(c, m, q)); T(`x_isa_g${i}1`, 66, 44, gato(c, m, q, true));
    });
    T('x_isa_salta', 66, 44, gato('#3a3048', '#3a3048'));
    // Michi agarrado, con las patas hacia abajo y tirando
    T('x_isa_michi', 56, 60, p => {
      const cola = 'M18 28 Q10 18 14 5', patas = 'M20 40 l4 15 M27 42 l2 13 M35 40 l-1 15 M41 37 l-2 17';
      p.l(cola, INK, 8).l(cola, '#a8a29a', 4).l(patas, INK, 7.6).l(patas, '#fff', 3.4).d('M13 33 Q15 23 29 24 Q45 24 45 34 Q43 44 28 44 Q13 44 13 33Z', '#a8a29a', 2.8);
      p.d('M29 9 l6 5 h7 l7 -6 l1 14 q-1 10 -11 10 q-11 0 -11 -10Z', '#a8a29a', 2.8).e(40, 26, 6, 4, '#fff', 0).l('M33 19 l5 2 M47 19 l-5 2', INK, 2.2).d('M38 24 h5 l-2.5 2.6Z', '#d3224a', 1).l('M37 29 h7', INK, 1.8);
    });
    T('x_isa_helice', 84, 18, p => p.a(0.35, q => q.e(42, 9, 40, 7, '#d8d3cb', 0)).l('M8 9 Q24 1 42 9 Q60 17 76 9', INK, 8).l('M8 9 Q24 1 42 9 Q60 17 76 9', '#a8a29a', 4));
    // La pandilla en la sombra
    T('x_isa_sombra', 46, 52, p => p.l('M9 44 q-7 -8 0 -18', INK, 6).d('M10 50 Q8 32 16 26 Q10 20 12 4 l8 7 h9 l8 -7 q3 16 -3 22 Q42 34 39 50Z', '#453a58', 3).l('M15 9 q-1 7 2 11', '#6d5c86', 2));
    T('x_isa_ojos', 30, 14, p => p.d('M2 4 Q9 1 13 9 Q5 13 2 4Z M28 4 Q21 1 17 9 Q25 13 28 4Z', '#ffd84a', 1.6).e(8, 6.6, 1.2, 3, INK, 0).e(22, 6.6, 1.2, 3, INK, 0));
    T('x_isa_huella', 44, 44, p => p.d('M22 20 Q32 20 34 31 Q34 39 26 37 Q22 35 18 37 Q10 39 10 31 Q12 20 22 20Z', '#fff', 0).e(8, 18, 4, 5.4, '#fff', 0, INK, -0.4).e(17, 9, 4.2, 6, '#fff', 0).e(27, 9, 4.2, 6, '#fff', 0).e(36, 18, 4, 5.4, '#fff', 0, INK, 0.4));
    T('x_isa_garra', 76, 76, p => { const d = 'M12 8 Q46 22 52 64 Q36 34 12 8Z M30 4 Q62 20 66 58 Q52 28 30 4Z M4 24 Q32 36 36 70 Q22 46 4 24Z'; p.d(d, '#fff6e0', 3); });
    T('x_isa_silbo', 34, 44, p => { const d = 'M6 15 q6 7 0 14 M14 9 q11 13 0 26 M22 3 q16 19 0 38'; p.l(d, INK, 6).l(d, '#fff6e0', 3); });
  },
};

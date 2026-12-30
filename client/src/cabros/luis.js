import { S } from '../pen.js';
import { sfx } from '../audio.js';

const FIESTA = [0xff5fa2, 0xffc62e, 0x35c2ba, 0x7be07a, 0xff5a4a], COHETES = [['#ff5fa2', '#fff6e0'], ['#ffc62e', '#e2402b'], ['#35c2ba', '#fff6e0'], ['#7be07a', '#2458a6'], ['#ff5a4a', '#ffe07a']];
const sn = Math.sin, azar = () => FIESTA[Math.floor(Math.random() * FIESTA.length)];
const confeti = (g, x, y, n) => g.burst('trozo', x, y, n, azar());

// Accesorio que cuelga del muñeco: vive y muere con su contenedor
function cosa(rig, k, tx, ox, oy) {
  if (!rig[k]) { rig[k] = rig.im.scene.add.image(0, 0, tx).setOrigin(ox, oy).setVisible(false); rig.box.add(rig[k]); }
  return rig[k];
}

// Palmera: varias puntas que se abren, frenan y caen dejando su rastro
function palmera(g, x, y, r, col, fin) {
  const c = g.add.graphics({ x, y }).setDepth(40), n = fin ? 13 : 9, a0 = Math.random(), t = { q: 0 };
  const punta = (a, q, l) => { const e = 1 - (1 - q) ** 3; return [Math.cos(a) * r * l * e, Math.sin(a) * r * l * e + r * 0.42 * q * q]; };
  g.tweens.add({ targets: t, q: 1, duration: fin ? 560 : 430, onUpdate: () => {
    c.clear(); const al = Math.min(1, (1 - t.q) * 1.8);
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * Math.PI * 2, l = i % 2 ? 1.05 : 0.8, m = fin && i % 2 ? 0xffe07a : col; let [px, py] = punta(a, Math.max(0, t.q - 0.36), l);
      for (let j = 1; j <= 3; j++) { const [u, w] = punta(a, Math.max(0, t.q - 0.36 + j * 0.12), l); c.lineStyle(j * (fin ? 1.8 : 1.3), m, al * j / 3).lineBetween(px, py, u, w); px = u; py = w; }
      c.fillStyle(0xffffff, al).fillCircle(px, py, fin ? 3.4 : 2.4);
    }
  }, onComplete: () => c.destroy() });
}

export default {
  pose: {
    inclina: 0.1, bote: 12, vaiven: 0.04, ritmo: 0.9, salto: 'tornillo', vuela: 0.16, aleteo: 0, carga: 'idle', temblor: 0,
    extra(o, rig) {
      const somb = cosa(rig, 'somb', 'x_luis_sombrilla', 0.5, 0.98), coc = cosa(rig, 'coc', 'x_luis_coctelera', 0.5, 0.5), libre = !o.dead && !o.stun && !o.win;
      const cargando = libre && o.chg >= 0 && rig.spec > 0.45, sp = Math.min(1, Math.abs(o.vx) / 310), m = { rot: 0, y: 0, sx: 1, sy: 1 };

      // Sombrillita: se abre de golpe al planear y un instante en cada impulso
      rig.abre = Math.max(0, (rig.abre || 0) - o.dt);
      const abierta = libre && !cargando && !o.ground && (o.vuelo || rig.abre > 0);
      rig.sk = (rig.sk || 0) + ((abierta ? 1 : 0) - (rig.sk || 0)) * Math.min(1, o.dt * (abierta ? 17 : 24));
      const vaiven = sn(o.t * 3.4);
      somb.setVisible(rig.sk > 0.08); rig.weapon.setAlpha(somb.visible ? 0 : 1); // con la grande abierta sobra la pequeña
      if (somb.visible) somb.setPosition(17 + vaiven * 3, -72).setRotation(-0.13 - vaiven * 0.1).setScale(rig.sk / S * (1.12 - 0.12 * rig.sk), rig.sk / S);

      // Coctelera: sacudidas cada vez más rápidas y amplias
      coc.setVisible(cargando);
      if (cargando) {
        rig.agita = (rig.agita || 0) + o.dt * (15 + o.chg * 24);
        const q = sn(rig.agita), am = 5 + o.chg * 11;
        coc.setPosition(16 + Math.abs(q) * 3, -70 + q * am).setRotation(0.35 + q * (0.25 + o.chg * 0.35)).setScale((1 + o.chg * 0.18) / S);
        m.rot = q * (0.02 + o.chg * 0.06); m.y = -Math.abs(q) * o.chg * 5; m.sy = 1 - q * (0.02 + o.chg * 0.035); return m;
      }
      if (rig.spec < 0.45) { const q = 1 - rig.spec / 0.45; m.rot = -0.2 * q; m.y = -Math.abs(sn(rig.spec * 31)) * 7 * q; return m; } // retroceso con cada cohete
      if (o.vuelo && !o.ground) { m.rot = vaiven * 0.17; m.y = Math.abs(vaiven) * 3; return m; } // péndulo bajo la sombrilla
      if (libre && o.ground && sp > 0.1 && !o.dash) { m.rot = sn(rig.ph * 0.5) * 0.15 * sp; m.sx = 1 + sn(rig.ph * 0.5) * 0.03 * sp; } // haciendo eses
      return m;
    },
  },
  corre(g, v, sp) { confeti(g, v.x - v.face * 16, v.y - 30, sp > 0.95 ? 3 : 2); g.puff(v.x - v.face * 14, v.y - 2, 1, 0xe8dccb); },
  frena(g, v) { g.puff(v.x + v.face * 16, v.y - 2, 3, 0xe8dccb); confeti(g, v.x + v.face * 20, v.y - 14, 3); },
  impulso(g, v, n) {
    if (n === 3) { v.rig.abre = 0.34; g.aro(v.x, v.y - 8, 12, 52, 0xff5fa2, 260, 6, 0.35); }
    else g.aro(v.x, v.y - 4, 8, 34, 0xffc62e, 240, 5, 0.35);
    for (let i = 0; i < 3; i++) confeti(g, v.x + (i - 1) * 12, v.y - 6, 3);
  },
  planea(g, v) { if (Math.random() < 0.4) confeti(g, v.x + (Math.random() - 0.5) * 90, v.y - 112, 1); },
  carga(g, v, lv) { // espuma y chispas que escapan por el tapón
    const x = v.x + v.face * 21, y = v.y - 94;
    if (Math.random() < 0.45 + lv) {
      const i = g.flashImg('x_chispa', x, y, 0.28 + lv * 0.4, 0.1, 260 + lv * 120, { tint: azar(), rot: Math.random() * 3 });
      g.tweens.add({ targets: i, x: x + (Math.random() - 0.5) * (30 + lv * 70), y: y - 16 - Math.random() * (16 + lv * 44), duration: 260 + lv * 120, ease: 'Quad.out' });
    }
    if (lv > 0.6 && Math.random() < lv * 0.4) g.burst('chispa', x, y, 1, 0xffe07a);
  },
  lista(g, v) { const x = v.x + v.face * 30, y = v.y - 84; g.aro(x, y, 8, 44, 0xffe07a, 240, 6); for (let i = 0; i < 3; i++) confeti(g, x, y - 6, 4); },
  suelta(g, v, lv) { const x = v.x + v.face * 34, y = v.y - 70; g.flashImg('x_pum', x, y, 0.15, 0.5 + lv * 0.35, 200); for (let i = 0; i < 3; i++) confeti(g, x, y, 3 + Math.round(lv * 3)); g.shake(3 + lv * 4); },
  suceso(g, v, e) {
    const col = FIESTA[e.c % 5];
    if (e.k === 'sale') {
      g.flashImg('x_luz', e.x, e.y, 0.36, 0.1, 140, { add: true, tint: col }); g.puff(e.x - v.face * 8, e.y + 8, 2, 0xfff6e0); if (g.near(e.x)) sfx('throw');
      // El cohete de feria usa el vuelo orientado del misil; se le cambia el dibujo en cuanto aparece
      const viste = n => { const s = g.sv?.get(e.s); if (s?.active) s.setTexture(`x_luis_cohete${e.c % 5}`); else if (n > 0) g.time.delayedCall(16, () => viste(n - 1)); };
      viste(20);
    } else if (e.k === 'palmera') {
      palmera(g, e.x, e.y, e.r, col, e.u);
      g.flashImg('x_luz', e.x, e.y, 0.3, e.r / 60, 190, { add: true, tint: col, a: 0.6 }); g.flashImg('x_chispa', e.x, e.y, 0.5, e.u ? 2.4 : 1.3, 130);
      if (e.u) { g.aro(e.x, e.y, 16, e.r, 0xffe07a, 300, 8); confeti(g, e.x, e.y, 10); }
      if (g.near(e.x)) { sfx(e.u ? 'boom' : 'hit'); g.shake(e.u ? 9 : 3); }
    }
  },
  arte(T) {
    COHETES.forEach(([a, b], i) => T(`x_luis_cohete${i}`, 46, 26, p => p.l('M2 17 H26', '#1a1420', 5).l('M2 17 H26', '#d9a866', 2.2).r(11, 5, 21, 12, 2, a, 2.6).d('M17 5 h5 l-4 12 h-5Z M27 5 h5 l-4 12 h-5Z', b, 0).r(11, 5, 21, 12, 2, null, 2.6).d('M31 2 L44 11 L31 20Z', b, 2.6), S));
    T('x_luis_coctelera', 28, 46, p => p.d('M5 19 H23 L20.500 41 Q14 45 7.500 41Z', p.grad(5, 0, 23, 0, '#f6fafc', '#c3ced8', '#8794a3'), 2.8).d('M6 19 Q7 9 14 9 Q21 9 22 19Z', '#dfe7ee', 2.8).r(10, 2.500, 8, 7, 2, '#ff5fa2', 2.4).l('M9.500 23 L11 38', '#fff', 2.4).l('M6 28 H22', '#ff5a4a', 3), S);
    T('x_luis_sombrilla', 136, 92, p => {
      p.l('M68 14 V88', '#1a1420', 7).l('M68 14 V88', '#e8c98a', 3.4);
      const g = ['#ff5fa2', '#ffe07a', '#ff5fa2', '#ffe07a', '#ff5fa2'], x = [5, 30, 55, 81, 106, 131];
      const tela = 'M5 50 Q18 12 68 10 Q118 12 131 50 Q118 42 106 50 Q93 42 81 50 Q68 42 55 50 Q43 42 30 50 Q18 42 5 50Z';
      p.clip(tela, q => { g.forEach((c, i) => q.d(`M68 8 L${x[i] - (i ? 0 : 6)} 54 H${x[i + 1] + (i === 4 ? 6 : 0)}Z`, c, 0)); q.d('M0 0 H68 Q14 14 5 50 H0Z', '#ff5fa2', 0).d('M136 0 H68 Q122 14 131 50 H136Z', '#ff5fa2', 0); q.a(0.35, z => z.l('M26 30 Q40 17 62 15', '#fff', 5)); for (const i of [1, 2, 3, 4]) q.l(`M68 10 L${x[i]} 50`, '#1a1420', 1.8); });
      p.d(tela, null, 3.4).c(68, 9, 4.500, '#35c2ba', 2.6);
    }, S);
  },
};

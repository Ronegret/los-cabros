// El Carreño: todo lo hace el sonido. Rojo de su megáfono, crema y anillos.
const ROJO = 0xff4b3a, CREMA = 0xfff1c9, INK = '#1a1420';

// Anillo tumbado que sale hacia abajo desde los pies, como un altavoz mirando al suelo
function abajo(g, x, y, e, cae, ms, retraso = 0) {
  const pon = () => {
    const i = g.flashImg('x_carreno_anillo', x, y, e * 0.45, e, ms);
    g.tweens.add({ targets: i, y: y + cae, duration: ms, ease: 'Quad.easeOut' });
  };
  if (retraso) g.time.delayedCall(retraso, pon); else pon();
}

export default {
  pose: {
    inclina: 0.06, bote: 17, vaiven: 0.13, ritmo: 0.82, salto: 'estira', vuela: 0.14, aleteo: 0.02, temblor: 2.6,
    extra(o, rig) {
      if (o.stun > 0) return { rot: 0, y: 0, sx: 1, sy: 1 };
      // Carga: hincha el pecho y da un tirón con cada golpe de bajo, cada vez más rápido
      if (o.chg >= 0) {
        const b = Math.pow(Math.abs(Math.sin(o.t * (5 + o.chg * 9))), 6);
        return { rot: -0.07 - o.chg * 0.09, y: b * 3, sx: 1 + o.chg * 0.13 + b * 0.04, sy: 1 + o.chg * 0.03 - b * 0.06 };
      }
      // Vuelo: el berrido lo sostiene a sacudidas
      if (o.vuelo) return { rot: Math.sin(o.t * 46) * 0.025, y: Math.sin(o.t * 38) * 2, sx: 0.95, sy: 1.06 };
      // Carrera: se aplasta al pisar, se estira arriba y va de lado a lado
      const v = Math.min(1, Math.abs(o.vx) / 300);
      if (o.ground && v > 0.15) {
        const s = Math.abs(Math.sin(rig.ph));
        return { rot: Math.sin(rig.ph) * 0.07 * v, y: 0, sx: 1 + (0.5 - s) * 0.14 * v, sy: 1 + (s - 0.5) * 0.18 * v };
      }
      return { rot: 0, y: 0, sx: 1, sy: 1 };
    },
  },
  // Cada bote hace retumbar el suelo
  corre(g, v, sp) {
    g.puff(v.x - v.face * 10, v.y - 2, 1, 0xe8dccb);
    if (sp > 0.6) g.aro(v.x, v.y - 2, 6, 26, ROJO, 200, 4, 0.3);
  },
  // Frena clavando los pies: el megáfono se acopla
  frena(g, v) {
    g.puff(v.x + v.face * 16, v.y - 2, 3, 0xe8dccb);
    g.aro(v.x + v.face * 34, v.y - 48, 4, 20, CREMA, 180, 4);
  },
  impulso(g, v, n) {
    const e = n === 3 ? 0.75 : 0.5;
    abajo(g, v.x, v.y + 2, e, 46, 380);
    abajo(g, v.x, v.y + 2, e * 0.75, 34, 340, 70);
    if (n === 3) { abajo(g, v.x, v.y + 2, e * 0.55, 24, 300, 140); g.shake(2); }
    g.puff(v.x, v.y, 3);
  },
  planea(g, v) {
    const t = g.time.now;
    if (t < (v.carrenoP || 0)) return;
    v.carrenoP = t + 115;
    abajo(g, v.x, v.y + 2, 0.4, 28, 240);
  },
  // El bajo sube: anillos que se cierran sobre el megáfono, de uno cada 0,4 s a uno cada 0,1 s
  carga(g, v, lv) {
    const t = g.time.now;
    if (t < (v.carrenoB || 0)) return;
    v.carrenoB = t + 400 - 300 * lv;
    g.aro(v.x, v.y - 50, 62 + lv * 26, 16, lv > 0.8 ? CREMA : ROJO, 270 - lv * 90, 6 + lv * 5);
    if (lv > 0.3) g.aro(v.x, v.y - 2, 40 + lv * 24, 14, ROJO, 200, 4, 0.3);
  },
  // Silencio antes del drop: un solo anillo grande se cierra de golpe
  lista(g, v) {
    g.aro(v.x, v.y - 50, 112, 18, CREMA, 200, 10);
    g.burst('chispa', v.x, v.y - 88, 5, CREMA);
  },
  suelta(g, v, lv) {
    g.aro(v.x, v.y - 2, 14, 60 + lv * 60, CREMA, 240, 7, 0.3);
    g.puff(v.x - v.face * 18, v.y - 2, 3 + Math.round(lv * 3), 0xe8dccb);
    g.shake(3 + lv * 5);
  },
  suceso(g, v, e) {
    if (e.k === 'onda') {
      const u = e.u, x = e.x + e.f * 14;
      g.flashImg('x_carreno_grito', x, e.y, 0.3, u ? 0.62 : 0.45, u ? 190 : 130, { flip: e.f < 0 });
      if (u) g.shake(6);
    } else if (e.k === 'eco') {
      // Frente de onda: un arco del tamaño del golpe que avanza un poco y se apaga, dejando la estela «)))»
      const a = e.a ? -0.77 : 0, dx = e.f * Math.cos(a), dy = Math.sin(a), k = e.r / 60;
      const i = g.flashImg('x_carreno_arco', e.x + dx * e.r * 0.45, e.y + dy * e.r * 0.45, k * 0.46, k * 0.56, e.u ? 230 : 180, { rot: Math.atan2(dy, dx), tint: e.u ? 0xffffff : 0xffd9c4 });
      g.tweens.add({ targets: i, x: i.x + dx * 48, y: i.y + dy * 48, duration: 180 });
    } else if (e.k === 'golpe') {
      g.aro(e.x, e.y, 18, 92, CREMA, 230, 10);
      g.aro(e.x, e.y, 10, 62, ROJO, 200, 7);
      g.burst('chispa', e.x, e.y, 7, CREMA); g.shake(7);
    }
  },
  arte(T) {
    // Corazón de la onda: cono de altavoz, redondo porque los proyectiles giran
    T('s_drop', 56, 56, p => p.c(28, 28, 22, null, 9, INK).c(28, 28, 22, null, 4.5, '#fff1c9').c(28, 28, 10, '#ff4b3a', 3));
    // Frente de onda de 120 de alto, mirando a la derecha
    T('x_carreno_arco', 60, 128, p => {
      const d = 'M10 8 Q46 30 46 64 Q46 98 10 120 Q28 94 28 64 Q28 34 10 8Z';
      p.d(d, '#ff4b3a', 5).l('M27 28 Q38 44 38 64 Q38 84 27 100', '#fff1c9', 5);
    }, 2);
    T('x_carreno_anillo', 112, 40, p => p.e(56, 20, 48, 13, null, 10, INK).e(56, 20, 48, 13, null, 5.5, '#ff4b3a').e(56, 20, 26, 6, null, 3.5, '#fff1c9'), 2);
    // Berrido: tres rayos gordos abiertos en cono
    T('x_carreno_grito', 96, 96, p => {
      const d = 'M22 38 L70 12 L62 32Z M26 48 L88 42 L88 54Z M22 58 L70 84 L62 64Z';
      p.d(d, '#fff1c9', 4);
    }, 2);
  },
};

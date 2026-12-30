// Jano, el tenista: pies rápidos, derrape en tierra batida, raqueta de remo y saque de fuego
const TIERRA = 0xd8703a, FUEGO = 0xff8a2e, LUZ = 0xffe07a, LIMA = 0xd8f03a;
const K = 1 / 3; // las texturas se dibujan al triple
const LANZA = 0.62; // a partir de esta carga, la pelota sube
const suave = t => t * t * (3 - 2 * t), tope = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// Raqueta y pelota propias dentro del muñeco: se mueven con él y se destruyen con él
function piezas(rig) {
  if (rig.jano) return rig.jano;
  const s = rig.im.scene, pon = (k, o) => { const i = s.add.image(0, 0, k).setScale(K).setOrigin(0.5, o).setVisible(false); rig.box.add(i); return i; };
  rig.st = { ...rig.st }; // copia: la pose de carga cambia a mitad y no debe afectar a otro Jano
  return (rig.jano = { raq: pon('w_m_jano', 0.1), bola: pon('s_pelota', 0.5), fase: 0, botes: 0, remo: 9, lado: 1, derr: 0, vx: 0 });
}
// Raqueta agarrada a un punto del cuerpo (hx, hy desde los pies), siguiendo su giro
function empuna(rig, raq, hx, hy, giro) {
  const im = rig.im, c = Math.cos(im.rotation), s = Math.sin(im.rotation);
  raq.setVisible(true).setPosition(hx * c - hy * s + im.x, hx * s + hy * c + im.y).setRotation(giro + im.rotation);
}
function extra(o, rig) {
  const J = piezas(rig), { raq, bola } = J, m = { rot: 0, y: 0, sx: 1, sy: 1 }, carga = o.chg >= 0 && !o.stun && !o.dead && !o.win, saque = rig.spec < 0.45;
  raq.setVisible(false); bola.setVisible(false); J.remo += o.dt;
  if (!carga) { J.fase = 0; J.botes = 0; }
  if (saque && !o.stun && !o.dead) { // latigazo: de atrás adelante en un suspiro y se recoge
    const t = rig.spec, q = t < 0.05 ? -0.3 : t < 0.13 ? -0.3 + (t - 0.05) / 0.08 * 0.62 : 0.32 * (1 - suave(tope((t - 0.13) / 0.3)));
    m.rot = q; m.y = o.ground ? -Math.sin(tope(t / 0.26) * Math.PI) * 15 : 0; m.sx = t < 0.13 ? 1.08 : 1;
  } else if (carga && !saque) {
    const alza = suave(tope((o.chg - LANZA) / (1 - LANZA)));
    rig.st.carga = o.chg < LANZA ? 'idle' : 'win';
    if (o.chg < LANZA) { // bota la pelota, cada vez más deprisa y más bajo
      J.fase += o.dt * (8 + o.chg * 26); J.botes = Math.floor(J.fase / Math.PI);
      const h = Math.abs(Math.sin(J.fase)); m.rot = 0.2; m.sy = 0.95 + h * 0.05;
      bola.setVisible(true).setPosition(33, -7 - h * (44 - o.chg * 16)).setScale(K * (h < 0.2 ? 1.15 : 1), K * (h < 0.2 ? 0.8 : 1)).setRotation(o.t * 9).clearTint();
      empuna(rig, raq, -10, -46, 1.1);
    } else { // la lanza al aire y arma el brazo
      m.rot = -0.1 - alza * 0.13; m.sy = 1.05 + alza * 0.04;
      const g = K * (1 + alza * 0.5) * (o.chg >= 1 ? 1 + Math.sin(o.t * 40) * 0.07 : 1);
      bola.setVisible(true).setPosition(24, -62 - alza * 72 + (o.chg >= 1 ? Math.sin(o.t * 12) * 3 : 0)).setScale(g).setRotation(o.t * 14);
      const k = o.chg >= 1 ? 's_saque' : 's_pelota'; if (bola.texture.key !== k) bola.setTexture(k);
      empuna(rig, raq, -19, -84, -2.6 - alza * 0.9);
    }
    if (o.chg < 1 && bola.texture.key !== 's_pelota') bola.setTexture('s_pelota');
  } else if (!o.ground && !o.stun && !o.dead && !o.dash && rig.atk >= rig.atkDur) {
    if (J.remo < 0.32) { // palada: la raqueta barre de arriba abajo y el cuerpo sube con ella
      const q = 1 - (1 - J.remo / 0.32) ** 3; m.rot = (0.42 - q * 0.6) * (1 - suave(tope((J.remo - 0.2) / 0.12))); m.sy = 1 + Math.sin(q * Math.PI) * 0.14; m.sx = 1 - Math.sin(q * Math.PI) * 0.08;
      empuna(rig, raq, 20 * J.lado, -78 + q * 24, J.lado > 0 ? -2.9 + q * 3.3 : 2.9 - q * 3.3);
    } else if (o.vuelo) { // planeo corto a paladas rápidas
      const q = Math.sin(o.t * 24); m.y = q * 2.5; m.rot = 0.1; empuna(rig, raq, 21, -72, -1.1 + q * 0.75);
    }
  } else if (o.ground && !o.stun && !o.dead && !o.win) {
    // Derrape: al soltar la dirección o cambiarla con carrerilla
    const f = o.face || 1, v = Math.abs(o.vx), freno = (Math.abs(J.vx) - v) / Math.max(o.dt, 0.004);
    if (Math.abs(J.vx) > 190 && freno > 500 && !o.dash) { if (J.derr <= 0) polvo(rig, Math.sign(J.vx)); J.derr = 0.24; }
    if (J.derr > 0) { const q = tope(J.derr / 0.24); m.rot = -0.3 * q * (o.vx * f < 0 ? 0.3 : 1); m.sy = 1 - 0.12 * q; m.sx = 1 + 0.1 * q; }
  }
  J.derr -= o.dt; J.vx = o.vx; rig.weapon.setAlpha(raq.visible ? 0 : 1);
  return m;
}
// Nube y marca de zapatilla en la tierra batida
function polvo(rig, dir) {
  const g = rig.im.scene, { x, y } = rig.box; if (!g.puff || !g.flashImg) return;
  g.puff(x + dir * 18, y - 4, 7, TIERRA); huella(g, x + dir * 6, y);
}
function huella(g, x, y) { g.flashImg('x_jano_huella', x, y - 1, K, K * 1.25, 520, { a: 0.8 }).setDepth(6); }

export default {
  pose: { inclina: 0.27, bote: 4, vaiven: 0.03, ritmo: 1.55, salto: 'mortal', vuela: 0.16, aleteo: 0.03, carga: 'idle', temblor: 1, extra },
  corre(g, v, sp) { g.puff(v.x - v.face * 16, v.y - 3, sp > 0.9 ? 2 : 1, TIERRA); },
  frena(g, v) { g.puff(v.x - v.face * 18, v.y - 4, 5, TIERRA); huella(g, v.x - v.face * 8, v.y); },
  impulso(g, v, n) {
    if (n === 3 && v.rig.jano) { // sin voltereta: raquetazo hacia abajo, alternando lado
      const J = v.rig.jano; J.remo = 0; J.lado = -J.lado; v.rig.giro = 9; const d = v.face * J.lado;
      g.flashImg('x_jano_aire', v.x + d * 26, v.y - 34, K * 0.7, K * 1.25, 230, { flip: d < 0 }); g.puff(v.x + d * 16, v.y - 2, 3);
    } else { g.puff(v.x, v.y - 2, 4, TIERRA); g.aro(v.x, v.y - 3, 8, 30, TIERRA, 220, 4, 0.3); }
  },
  planea(g, v) { if ((v.pala = (v.pala || 0) + 1) % 3 === 0) g.flashImg('x_jano_aire', v.x + v.face * 34, v.y - 40, K * 0.4, K * 0.75, 170, { flip: v.face < 0, a: 0.8 }); },
  carga(g, v, lv) {
    const J = v.rig.jano; if (!J) return;
    if (lv < LANZA) { if (J.botes !== J.visto) { J.visto = J.botes; if (J.botes) { g.puff(v.x + v.face * 33, v.y - 2, 1, TIERRA); g.aro(v.x + v.face * 33, v.y - 2, 3, 13 + lv * 12, LIMA, 170, 3, 0.35); } } return; }
    if ((v.ascua = (v.ascua || 0) + 1) % 3 === 0) g.burst('fuego', v.x + v.face * J.bola.x, v.y + J.bola.y + 12, 1, FUEGO);
  },
  lista(g, v) { const x = v.x + v.face * 24, y = v.y - 134; g.flashImg('x_luz', x, y, 0.2, 1, 240, { add: true, tint: FUEGO }); g.aro(x, y, 34, 12, LUZ, 200, 5); },
  suelta(g, v, lv) {
    const x = v.x + v.face * 30, y = v.y - 78, lleno = lv >= 1;
    g.flashImg('x_arco', v.x + v.face * 20, v.y - 62, 0.5, 0.72 + lv * 0.2, 170, { flip: v.face < 0, tint: LUZ, rot: v.face * -0.35 });
    g.flashImg('x_pum', x, y, 0.15, 0.35 + lv * 0.45, 170, { rot: Math.random() * 6 }); g.burst('chispa', x, y, 4 + Math.round(lv * 6), LUZ); g.shake(3 + lv * 7);
    if (lleno) { g.aro(x, y, 14, 96, FUEGO, 300, 11); g.puff(v.x - v.face * 12, v.y - 2, 4, TIERRA); g.estela(v, FUEGO, 0.5, 200); }
  },
  // Sigue a la pelota de fuego: cola y levantada de tierra en cada bote
  suceso(g, v, e) {
    if (e.k !== 'saque') return;
    let bola = null, px = 0, py = 0, dy = 0, n = 0;
    const paso = g.time.addEvent({ delay: 32, repeat: 62, callback: () => {
      if (!bola) { for (const s of g.sv.values()) if (!s.jano && s.texture?.key === 's_saque') { bola = s; s.jano = true; px = s.x; py = s.y; break; } if (!bola && ++n > 12) paso.remove(); return; }
      if (!bola.active) { paso.remove(); return; }
      const vx = bola.x - px, vy = bola.y - py, t = bola.k0; px = bola.x; py = bola.y; if (Math.hypot(vx, vy) < 4) return;
      const a = Math.atan2(vy, vx);
      if (e.lv >= 1) g.flashImg('x_jano_cometa', px - Math.cos(a) * 24, py - Math.sin(a) * 24, t, t * 0.55, 190, { rot: a, a: 0.85 }).setDepth(27);
      else g.burst('fuego', px, py, 1);
      if (dy > 3 && vy < -1) { g.puff(px, py + 8, 3, TIERRA); g.aro(px, py + 12, 6, 26 + e.lv * 22, TIERRA, 220, 5, 0.35); }
      dy = vy;
    } });
  },
  arte(T) {
    // Pelota ardiendo: gira sola, así que las llamas van en corona
    T('s_saque', 52, 52, p => {
      let d = ''; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, q = (r, b) => `${(26 + Math.cos(a + b) * r).toFixed(1)} ${(26 + Math.sin(a + b) * r).toFixed(1)}`; d += `${i ? 'L' : 'M'}${q(15, 0)} Q${q(21, 0.1)} ${q(24, -0.2)} Q${q(22, 0.42)} ${q(15, 0.6)} `; }
      p.d(d + 'Z', '#ff6a24', 2.6).c(26, 26, 15, '#ffc62e', 0).c(26, 26, 11.5, '#eaff5a', 2.4).l('M17.5 19 q8 7 1 14 M34.5 19 q-8 7 -1 14', '#fff', 2.2);
    });
    T('x_jano_cometa', 92, 40, p => p.d('M92 20 Q88 2 66 3 Q36 8 0 20 Q36 32 66 37 Q88 38 92 20Z', p.grad(0, 0, 92, 0, 'rgba(255,80,30,0)', 'rgba(255,110,36,.85)', '#ffc62e'), 0).d('M88 20 Q84 11 68 11 Q48 14 28 20 Q48 26 68 29 Q84 29 88 20Z', p.grad(28, 0, 88, 0, 'rgba(255,240,150,0)', '#fff3b0'), 0));
    T('x_jano_huella', 60, 10, p => p.d('M2 5 Q18 1 58 4 Q40 9 2 5Z', '#b4512a', 0));
    T('x_jano_aire', 60, 76, p => p.l('M10 6 Q52 22 40 68', '#1a1420', 9).l('M10 6 Q52 22 40 68', '#fff', 5).l('M4 26 Q28 34 24 62', '#1a1420', 7).l('M4 26 Q28 34 24 62', '#dfeeff', 3.4));
  },
};

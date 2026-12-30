// Sammy: todo va a compás. Pasos de salsa, clave 3-2 al cargar y golpes de ritmo con borde ondulado.
const ORO = 0xffc62e, ROJO = 0xff5a4d, AZUCAR = 0xfff6e0, CUENTA = ['¡UNO!', '¡DOS!', '¡TRES!'];
const CLAVE = [0, 3, 6, 10, 12]; // golpes de la clave 3-2 en 16 partes
const compas = new WeakMap(); // muñeco -> { f: fase, lv, n }
const alto = v => v.y - 44;

// Maraca que da una sacudida y se va
function maraca(g, x, y, lado, tam = 0.5, ms = 200) {
  const i = g.flashImg('x_sammy_maraca', x, y, tam, tam * 0.85, ms, { rot: lado * 0.35 });
  if (i) g.tweens.add({ targets: i, rotation: lado * 1.15, x: x + lado * 9, duration: ms * 0.45, yoyo: true });
}
function onda(g, x, y, r, tint, ms) { g.flashImg('x_sammy_onda', x, y, r / 96 * 0.17, r / 96 * 0.5, ms, { tint, rot: Math.random() * 0.4 }); }

export default {
  pose: {
    inclina: 0.06, bote: 4, vaiven: 0.02, ritmo: 1.12, salto: 'tornillo', vuela: 0.2, aleteo: 0, temblor: 0.8,
    extra(o, rig) {
      const s = rig.sammy || (rig.sammy = { f: 0, g: 0, fin: 0 }), r = { rot: 0, y: 0, sx: 1, sy: 1 };
      s.g = Math.max(0, s.g - o.dt * 7.5); s.fin = Math.max(0, s.fin - o.dt * 3.2);
      if (o.stun > 0) return r;
      if (o.chg >= 0) { // cadera a un lado y a otro, cada vez más deprisa y más agachado
        s.f += o.dt * (9 + 13 * o.chg);
        const c = Math.sin(s.f);
        r.rot = c * (0.09 + 0.07 * o.chg); r.y = -Math.abs(c) * 5;
        r.sy = 0.95 - 0.04 * o.chg + Math.abs(c) * 0.06; r.sx = 2 - r.sy;
      } else if (!o.ground) { // patadas de baile
        if (o.vuelo) { s.f += o.dt * 15; r.rot = Math.sin(s.f) * 0.38; r.sx = 1 + Math.cos(s.f * 2) * 0.05; r.sy = 2 - r.sx; }
      } else if (Math.abs(o.vx) > 40) { // paso de salsa: la cadera llega a contratiempo del pie
        const k = Math.min(1, Math.abs(o.vx) / 260), c = Math.sin(rig.ph + Math.PI / 2);
        r.rot = c * 0.13 * k; r.y = -Math.max(0, Math.sin(rig.ph * 2)) * 4 * k;
        r.sx = 1 + Math.abs(c) * 0.05 * k; r.sy = 2 - r.sx;
      }
      if (s.g > 0) { r.sx += s.g * 0.2; r.sy -= s.g * 0.16; r.rot += s.lado * s.g * 0.32; }
      if (s.fin > 0) { r.sy += s.fin * 0.16; r.sx -= s.fin * 0.08; r.y -= Math.sin(s.fin * Math.PI) * 12; }
      return r;
    },
  },
  corre(g, v, sp) {
    g.puff(v.x - v.face * 10, v.y - 2, 1, 0xe8dccb);
    if (sp > 0.85) { const c = compas.get(v) || {}; compas.set(v, c); c.p = !c.p; if (c.p) g.aro(v.x, v.y - 2, 5, 22, ORO, 200, 3, 0.3); }
  },
  frena(g, v) { g.puff(v.x + v.face * 16, v.y - 2, 3, 0xe8dccb); g.burst('chispa', v.x + v.face * 18, v.y - 6, 3, ORO); },
  impulso(g, v, n) {
    if (n === 3) { // patada: maraca abajo y chispas hacia atrás
      onda(g, v.x, v.y - 8, 44, ORO, 320);
      maraca(g, v.x - v.face * 26, v.y - 26, -v.face, 0.45, 320);
      g.burst('chispa', v.x - v.face * 18, v.y - 10, 5, ROJO);
    } else { // tornillo: tres anillos chatos que suben por el cuerpo
      for (let i = 0; i < 3; i++) g.time.delayedCall(i * 55, () => g.aro(v.x, v.y - 12 - i * 26, 12, 46 - i * 5, i % 2 ? ROJO : ORO, 320, 6, 0.3));
      g.puff(v.x, v.y, 3);
    }
  },
  planea(g, v) {
    const c = compas.get(v) || {}; compas.set(v, c); c.l = -(c.l || 1);
    g.flashImg('x_chispa', v.x + c.l * 24, v.y - 14, 0.6, 0.15, 320, { tint: c.l > 0 ? ORO : ROJO, rot: c.l * 0.5 });
  },
  carga(g, v, lv) {
    let c = compas.get(v); if (!c) compas.set(v, c = {});
    if (c.f === undefined || lv < c.lv) { c.f = -0.01; c.n = 0; }
    c.lv = lv;
    const antes = c.f; c.f += 0.05 / (0.07 - 0.028 * lv);
    let toca = false;
    for (let k = Math.floor(antes) + 1; k <= Math.floor(c.f); k++) if (CLAVE.includes(((k % 16) + 16) % 16)) toca = true;
    if (!toca) return;
    const l = c.n++ % 2 ? 1 : -1, x = v.x + l * (54 + lv * 10), y = v.y - 84 - lv * 8;
    maraca(g, x, y, l, 0.36 + lv * 0.14, 300);
    g.aro(v.x, v.y - 3, 18, 50 + lv * 50, l > 0 ? ROJO : ORO, 320, 6 + lv * 5, 0.3);
    g.burst('chispa', x + l * 8, y - 12, lv > 0.6 ? 3 : 2, AZUCAR);
  },
  lista(g, v) {
    onda(g, v.x, alto(v), 74, AZUCAR, 260);
    maraca(g, v.x - 60, v.y - 88, -1, 0.55, 300); maraca(g, v.x + 60, v.y - 88, 1, 0.55, 300);
  },
  // El dibujo de cada golpe llega con su aviso; aquí solo el arranque
  suelta(g, v, lv) { const c = compas.get(v); if (c) c.f = undefined; g.puff(v.x, v.y - 2, 3, 0xe8dccb); g.shake(2 + lv * 2); },
  suceso(g, v, e) {
    const s = v.rig && (v.rig.sammy || (v.rig.sammy = { f: 0, g: 0, fin: 0 }));
    if (e.k === 'golpe') {
      const l = e.i % 2 ? -1 : 1;
      if (s) { s.g = 1; s.lado = l; }
      onda(g, e.x, e.y, e.r, e.i % 2 ? ROJO : ORO, 260);
      g.float(e.x + l * 78, e.y - 8 - (e.i > 1 ? 34 : 0), CUENTA[e.i] || '', e.i % 2 ? '#ff8a7a' : '#ffc62e', 22 + e.i * 3);
      g.shake(2 + e.i);
    } else if (e.k === 'azucar') {
      if (s) { s.g = 0; s.fin = 1; }
      onda(g, e.x, e.y, e.r, AZUCAR, 360);
      g.aro(e.x, v.y - 3, 30, e.r, ORO, 360, 10, 0.28);
      maraca(g, e.x - 62, e.y - 34, -1, 0.55, 320); maraca(g, e.x + 62, e.y - 34, 1, 0.55, 320);
      g.burst('chispa', e.x, e.y - 74, 4 + Math.round((e.lv || 0) * 4), AZUCAR);
      g.float(e.x, e.y - 84, '¡AZÚCAR!', '#fff6e0', 26 + Math.round((e.lv || 0) * 10));
      g.shake(5 + (e.lv || 0) * 7);
    }
  },
  arte(T) {
    T('x_sammy_maraca', 34, 58, p => p
      .r(13.5, 27, 7, 28, 3.5, '#b9713a', 3)
      .e(17, 17, 13, 15, '#ff5a4d', 3)
      .l('M5.500 19 Q17 25 28.500 19', '#ffc62e', 4)
      .l('M10 9 Q12 6 15 6', '#ffffff', 2.6)
      .r(12, 29, 10, 5, 2, '#ffc62e', 2.4));
    // Onda de ritmo: anillo de borde ondulado con doble trazo (blanca para poder teñirla)
    T('x_sammy_onda', 212, 212, p => {
      const aro = (r, a, n) => { let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, q = r + Math.sin(t * n) * a; d += `${i ? 'L' : 'M'}${(106 + Math.cos(t) * q).toFixed(1)} ${(106 + Math.sin(t) * q).toFixed(1)}`; } return d + 'Z'; };
      p.l(aro(92, 6, 14), '#1a1420', 8).l(aro(92, 6, 14), '#ffffff', 4.5).a(0.45, q => q.l(aro(76, 5, 14), '#ffffff', 3));
    });
  },
};

// Migue: trote a compás, güiro cada vez más rápido con las notas en órbita y sombrero de helicóptero
import { INK } from '../pen.js';

const ORO = 0xffc62e, CREMA = 0xfff6e0, K = 1 / 3; // K: las texturas s_ van al triple

// Dibujos que acompañan al muñeco fotograma a fotograma y se borran solos si dejan de refrescarse
function sigue(g, v, clave, dura, mueve) {
  let q = v[clave];
  if (!q) {
    q = v[clave] = { ims: [], a: 0 };
    const fin = () => { g.events.off('update', tic); g.events.off('shutdown', fin); for (const i of q.ims) i.destroy(); if (v[clave] === q) v[clave] = null; };
    const tic = (_, ms) => { q.vida -= ms; if (q.vida <= 0 || q.ims.some(i => !i.active)) return fin(); mueve(q, Math.min(0.05, ms / 1000)); };
    q.fin = fin; g.events.on('update', tic); g.events.once('shutdown', fin);
  }
  q.vida = dura; return q;
}
const raspa = (g, v, s, col = CREMA) => g.flashImg('x_migue_raspa', v.x + v.face * 44, v.y - 66, s * 0.6, s, 150, { tint: col, flip: v.face < 0 });
// Notita suelta que sube y se va
function notita(g, x, y, dx, s = 0.2, ms = 420) {
  const i = g.flashImg('s_nota', x, y, s, s * 0.6, ms, { rot: dx * 0.01 });
  g.tweens.add({ targets: i, x: x + dx, y: y - 34, duration: ms, ease: 'Sine.out' });
}

export default {
  pose: {
    inclina: 0.05, bote: 13, vaiven: 0, ritmo: 1.2, salto: 'tornillo', vuela: 0.12, aleteo: 0, temblor: 0.8,
    extra(o, rig) {
      rig.golpe = (rig.golpe || 0) * Math.max(0, 1 - o.dt * 13); // retroceso de cada nota
      const m = { rot: -rig.golpe * 0.13, y: 0, sx: 1 + rig.golpe * 0.06, sy: 1 - rig.golpe * 0.06 };
      if (o.stun || o.win) return m;
      if (o.chg >= 0) { // zapatea al compás del güiro, cada vez más rápido
        rig.compas = (rig.compas || 0) + o.dt * (9 + o.chg * 15); const s = Math.sin(rig.compas);
        m.rot += s * 0.07; if (o.ground) m.y -= Math.abs(s) * 5; m.sy += (Math.abs(s) - 0.5) * 0.07;
      } else if (o.vuelo) { // cuelga del sombrero como un péndulo
        m.rot += Math.sin(o.t * 3.4) * 0.15; m.sy += 0.05; m.sx -= 0.04;
      } else if (o.ground && Math.abs(o.vx) > 40) { // hombro, hombro
        const q = Math.min(1, Math.abs(o.vx) / 310), c = Math.abs(Math.cos(rig.ph));
        m.rot += Math.sin(rig.ph) * 0.11 * q; m.sy -= Math.max(0, c - 0.75) * 0.3 * q; m.sx += Math.max(0, c - 0.75) * 0.3 * q;
      }
      return m;
    },
  },
  corre(g, v, sp) {
    g.puff(v.x - v.face * 10, v.y - 2, 1, 0xe8dccb);
    v.compas = ((v.compas || 0) + 1) % 4; if (sp > 0.9 && !v.compas) notita(g, v.x - v.face * 26, v.y - 34, -v.face * 16);
  },
  // Clava el tacón y rasca el freno
  frena(g, v) { g.puff(v.x + v.face * 18, v.y - 2, 3, 0xe8dccb); g.flashImg('x_migue_raspa', v.x + v.face * 26, v.y - 12, 0.25, 0.4, 170, { tint: CREMA, flip: v.face < 0 }); },
  impulso(g, v, n, col) {
    g.aro(v.x, v.y - 88, 14, n === 3 ? 58 : 44, ORO, 260, 5, 0.28); g.puff(v.x, v.y, 3);
    if (n === 3) for (const d of [-1, 1]) notita(g, v.x + d * 16, v.y - 14, d * 22, 0.2, 340);
  },
  // El ala del sombrero gira sobre la cabeza
  planea(g, v) {
    const q = sigue(g, v, 'helice', 110, (q, dt) => {
      q.a += dt * 26; const r = v.rig.im?.rotation * v.face || 0, x = v.x + Math.sin(r) * 86, y = v.y - Math.cos(r) * 86 + (v.rig.im?.y || 0), c = Math.cos(q.a);
      q.ims[0].setPosition(x, y).setRotation(r).setScale(0.5 + c * 0.03, 0.5).setAlpha(0.75);
      q.ims[1].setPosition(x, y).setRotation(r).setScale(0.5 * (Math.abs(c) < 0.15 ? 0.15 : c), 0.5);
    });
    if (!q.ims.length) q.ims.push(g.add.image(v.x, v.y - 86, 'x_migue_disco').setDepth(27), g.add.image(v.x, v.y - 86, 'x_migue_pala').setDepth(28));
    v.soplo = ((v.soplo || 0) + 1) % 4; if (!v.soplo) g.aro(v.x, v.y - 2, 22, 34, CREMA, 260, 2.5, 0.25);
  },
  // Las notas entran en órbita una a una: 4 al empezar, 6 casi al final
  carga(g, v, lv) {
    const q = sigue(g, v, 'orbita', 130, (q, dt) => {
      q.a += dt * (3 + q.lv * 6);
      q.ims.forEach((i, n) => {
        i.nace = Math.min(1, i.nace + dt * 7);
        if (n === 6) { const s = 1 + Math.sin(q.a * 2) * 0.06; i.setPosition(v.x, v.y - 142 - Math.abs(Math.sin(q.a)) * 5).setScale(K * 0.8 * i.nace * s).setRotation(Math.sin(q.a) * 0.12); return; }
        const a = q.a + n * Math.PI * 2 / Math.min(6, q.ims.length), z = Math.sin(a);
        i.setPosition(v.x + Math.cos(a) * 56 * i.nace, v.y - 48 + z * 17 + Math.sin(a * 2 + n) * 5).setScale(K * (0.66 + z * 0.16) * i.nace).setDepth(z > 0 ? 27 : 17).setAlpha(z > 0 ? 1 : 0.75);
      });
    });
    q.lv = lv; const n = lv >= 1 ? 7 : 4 + Math.floor(lv * 3), hay = lv < 0.12 ? 1 : lv < 0.22 ? 2 : lv < 0.32 ? 3 : n;
    if (q.ims.length < hay) { const i = g.add.image(v.x, v.y - 48, q.ims.length === 6 ? 's_ranchera' : 's_nota').setScale(0.01).setDepth(27); i.nace = 0; q.ims.push(i); }
    // Cada pasada por el güiro: de una cada 0,3 s a una cada 0,1 s
    v.rasca = (v.rasca || 0) + 0.17 + lv * 0.33; if (v.rasca >= 1) { v.rasca = 0; raspa(g, v, 0.4 + lv * 0.18, lv >= 1 ? ORO : CREMA); }
  },
  lista(g, v) { g.aro(v.x, v.y - 142, 44, 14, ORO, 200, 5); g.flashImg('x_luz', v.x, v.y - 142, 0.3, 0.9, 260, { add: true, tint: ORO }); },
  suelta(g, v, lv, col) {
    // La órbita se recoge en el güiro y de ahí sale la ráfaga
    for (const i of v.orbita?.ims || []) { const c = g.add.image(i.x, i.y, i.texture.key).setScale(i.scaleX).setDepth(27); g.tweens.add({ targets: c, x: v.x + v.face * 30, y: v.y - 50, scaleX: 0.06, scaleY: 0.06, duration: 110, ease: 'Quad.in', onComplete: () => c.destroy() }); }
    v.orbita?.fin();
    g.flashImg('x_migue_son', v.x + v.face * 52, v.y - 50, 0.25, 0.55 + lv * 0.35, 260, { tint: col, flip: v.face < 0 }); g.shake(3 + lv * 4);
  },
  suceso(g, v, e, col) {
    const fin = e.k === 'remate'; v.rig.golpe = fin ? 1.8 : 0.9; v.rig.special?.();
    if (!fin) { raspa(g, v, 0.42); return; }
    g.aro(e.x, e.y, 16, 62, ORO, 240, 7); g.flashImg('x_migue_son', e.x + v.face * 26, e.y, 0.3, 0.8, 220, { a: 0.8, tint: ORO, flip: v.face < 0 }); g.puff(v.x - v.face * 14, v.y - 2, 4, 0xe8dccb); g.shake(9);
  },
  arte(T) {
    // Nota gigante del remate, con su filo claro y su rojo de charro
    const N = 'M27 62 V17 L64 8 V52';
    T('s_ranchera', 80, 84, p => p.l(N, INK, 15).e(20, 63, 14, 11, '#ff5a2a', 9, INK, -0.25).e(57, 54, 14, 11, '#ff5a2a', 9, INK, -0.25).l(N, '#ffc62e', 8).l('M27 30 L64 21', '#ffc62e', 7).e(20, 63, 13, 10, '#ff5a2a', 3, '#ffc62e', -0.25).e(57, 54, 13, 10, '#ff5a2a', 3, '#ffc62e', -0.25).l('M29 17 L60 9.500', '#fff6e0', 2.6).l('M13 60 q3 -5 8 -5 M50 51 q3 -5 8 -5', '#fff6e0', 2.4));
    // Tres rayas del rascado
    T('x_migue_raspa', 44, 50, p => { for (const [x, h] of [[8, 11], [20, 16], [32, 21]]) p.l(`M${x} ${25 - h} q8 ${h} 0 ${h * 2}`, '#fff', 4.5); }, 2);
    // Onda de sonido al soltar
    T('x_migue_son', 90, 110, p => { for (const [x, h, w] of [[12, 18, 9], [32, 32, 8], [54, 46, 6]]) p.l(`M${x} ${55 - h} q${h * 0.55} ${h} 0 ${h * 2}`, '#fff', w); }, 2);
    // Ala del sombrero girando: disco borroso y pala
    T('x_migue_disco', 116, 34, p => p.a(0.35, q => q.e(58, 17, 54, 13, '#fff6e0', 0)).l('M8 13 Q30 3 62 4 M108 21 Q86 31 54 30', '#ffc62e', 3), 2);
    T('x_migue_pala', 116, 34, p => p.d('M4 17 Q20 5 50 11 L66 11 Q96 5 112 17 Q96 29 66 23 L50 23 Q20 29 4 17Z', '#26221f', 3).l('M11 17 Q24 10 48 14 M105 17 Q92 24 68 20', '#ffc62e', 2.6), 2);
  },
};

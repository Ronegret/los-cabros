// CABROTITI: la cuenta atrás, la escena del remate y el baile del que gana el combate. Lo llaman escena.js y vista.js.
import { tecla } from '../input.js';
const PASOS = { rodrigo: ['victoria', 'burla', 'carga', 'victoria'], charles: ['victoria', 'burla', 'carga', 'victoria'] };
export function cuentaAtras(g, v, r, ms, mio) {
  const u = g.X.ui, W = u.scale.width, H = u.scale.height, t = u.txt(W / 2, H * 0.24, '¡REMÁTALO!', u.u * 8), k = u.txt(W / 2, H * 0.24 + u.u * 7, mio ? `${tecla('poder')}: CABROTITI` : '', u.u * 3.4, '#fff', '#ffe08a'), b = u.add.rectangle(W / 2, H * 0.24 + u.u * 10.4, u.u * 40, u.u * 1.1, 0xffcd46).setStrokeStyle(3, 0x1a0508);
  u.tweens.add({ targets: t, scale: 1.08, duration: 220, yoyo: true, repeat: -1 }); u.tweens.add({ targets: b, scaleX: 0, duration: ms }); return { fin() { [t, k, b].forEach(o => { u.tweens.killTweensOf(o); o.destroy(); }); } };
}
export async function cabrotiti(g, a, b) {
  const X = g.X, o = X.obj('cabro_barril', b.x, -420, 190).setDepth(30); const n = X.ui.add.image(X.ui.scale.width / 2, X.ui.scale.height * 0.3, 'o_cabro_rotulo'); n.setScale(X.ui.scale.width * 0.5 / n.width);
  a.clip('carga', 900); b.clip('mareo', 1500); await X.t(1000); await X.a(o, { y: -88 }, 380, 'Quad.in'); g.sacude(16); X.salpica(b.x, -60, 1, 180); X.grieta(b.x, 0, 260); b.clip('tirado', 9e5); await X.t(1500); n.setVisible(false); o.setDepth(19.5); await X.a(o, { x: b.x + a.face * 420, rotation: a.face * 6 }, 700, 'Quad.in'); a.clip('victoria', 1200); await X.t(900); o.destroy(); n.destroy();
}
export function baila(v, t) { const L = PASOS[v.id], b = t / 0.46, n = Math.floor(b), q = b - n; v.pon(L[Math.floor(n / 4) % L.length], (n % 4 + q) / 4); v.giro = n % 4 > 1 ? -1 : 1; v.bote = Math.sin(q * Math.PI) * 9; if (q < 0.12) v.sq = 0.05; v.ang = Math.sin(b * Math.PI) * 0.06; }

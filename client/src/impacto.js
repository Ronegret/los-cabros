// Fuerza de la pelea: impactos con peso, foto fija del súper, compañero que entra a ayudar y rótulos de combo.
// Todo son dibujos propios hechos aquí; las reglas viven en shared/duel.js.
import { CHARACTERS } from '../../shared/config.js';
import { makeRig } from './game.js';
import { sfx } from './audio.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lienzo = (s, k, w, h, f) => { if (s.textures.exists(k)) return; const t = s.textures.createCanvas(k, w, h); f(t.getContext(), w, h); t.refresh(); };

export function pinta(s) {
  // Estallido de puntas largas y cortas, blanco para teñirlo
  lienzo(s, 'f_golpe', 256, 256, (c, w) => {
    c.translate(w / 2, w / 2); const g = c.createRadialGradient(0, 0, 4, 0, 0, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath();
    const R = [1, 0.34, 0.62, 0.26, 0.9, 0.3, 0.55, 0.28, 1, 0.32, 0.7, 0.27, 0.85, 0.3, 0.6, 0.25]; R.forEach((r, i) => { const a = i / R.length * Math.PI * 2, d = r * w * 0.49 * (i % 2 ? 0.7 : 1); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }); c.closePath(); c.fill();
  });
  // Tajo de luz: el rastro que deja un golpe
  lienzo(s, 'f_tajo', 320, 64, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, h / 2); c.quadraticCurveTo(w * 0.6, 0, w, h / 2); c.quadraticCurveTo(w * 0.6, h, 0, h / 2); c.fill(); });
  // Líneas de velocidad en corona, con el centro limpio
  lienzo(s, 'f_lineas', 1024, 1024, (c, w) => {
    c.translate(w / 2, w / 2); let r = 7; const n = () => (r = r * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 120; i++) { const a = i / 120 * Math.PI * 2 + n() * 0.05, q = 0.004 + n() * 0.016, d = w * (0.2 + n() * 0.16), g = c.createRadialGradient(0, 0, d, 0, 0, w / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${0.35 + n() * 0.6})`); c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a - q) * w * 0.72, Math.sin(a - q) * w * 0.72); c.lineTo(Math.cos(a + q) * w * 0.72, Math.sin(a + q) * w * 0.72); c.fill(); }
  });
}

// Impacto: g es el parón en tics (2 a 14), f el lado hacia el que sale el golpeado
export function golpe(G, e, v, col) {
  const q = Math.min(1, (e.g || 3) / 11), x = e.x, y = e.y + 18, f = e.f || 1; if (v) { v.luz = 0.05 + q * 0.06; v.tiembla = q; }
  G.flashImg('f_golpe', x, y, 0.16 + q * 0.2, 0.42 + q * 0.75, 130 + q * 130, { rot: Math.random() * 6, add: true }); G.flashImg('f_golpe', x, y, 0.1 + q * 0.2, 0.3 + q * 0.5, 170 + q * 120, { rot: Math.random() * 6, tint: q > 0.6 ? 0xffc62e : 0xffe9a0 });
  G.burst('chispa', x, y, 5 + Math.round(q * 16), q > 0.6 ? 0xffd75a : 0xffe9a0);
  const t = G.add.image(x - f * 30, y, 'f_tajo').setDepth(42).setBlendMode(1).setScale(f * (0.4 + q * 0.7), 0.5 + q * 0.6).setRotation((Math.random() - 0.5) * 0.9); G.tweens.add({ targets: t, x: x + f * (50 + q * 90), scaleY: 0, duration: 150 + q * 90, onComplete: () => t.destroy() });
  if (q > 0.6) { G.aro(x, y, 14, 90 + q * 60, 0xffffff, 260, 9); G.aro(x, y, 6, 60 + q * 50, col, 340, 6); G.empuje(0.05 + q * 0.05); }
  G.shake(2 + q * 13);
}

// Súper: se apaga el fondo, la cámara va a quien lo lanza y corren las líneas de velocidad
export function cine(G, v, col) {
  G.cine?.fin(); const c = G.cameras.main, neg = G.add.rectangle(0, 0, 4000, 3000, 0x07040f, 1).setDepth(17).setAlpha(0), lin = G.add.image(0, 0, 'f_lineas').setDepth(18).setBlendMode(1).setTint(col).setAlpha(0), luz = G.add.image(0, 0, 'x_luz').setDepth(18).setBlendMode(1).setTint(col).setAlpha(0);
  const o = { v, t: 0, k: 0, paso(dt) {
    o.t += dt; const q = o.t < 0.72 ? Math.min(1, o.t / 0.1) : Math.max(0, 1 - (o.t - 0.72) / 0.35); o.k = o.t < 0.66 ? Math.min(1, o.t / 0.16) : Math.max(0, 1 - (o.t - 0.66) / 0.22);
    neg.setPosition(c.midPoint.x, c.midPoint.y).setAlpha(q * 0.78); lin.setPosition(v.x, v.y - 48).setScale((1.5 + Math.random() * 0.12) * 1.2).setRotation(calm ? 0 : Math.floor(o.t * 24) * 1.7).setAlpha(q * (calm ? 0.25 : 0.55)); luz.setPosition(v.x, v.y - 48).setScale(3 + Math.sin(o.t * 40) * 0.4).setAlpha(q * 0.7);
    if (o.t < 0.6) { v.aur = (v.aur || 0) - dt; if (v.aur < 0) { v.aur = 0.09; G.aro(v.x, v.y - 48, 150, 12, col, 260, 5); G.burst('chispa', v.x + (Math.random() - 0.5) * 60, v.y - 10, 3, col); } }
    if (o.t > 1.1) o.fin();
  }, fin() { neg.destroy(); lin.destroy(); luz.destroy(); if (G.cine === o) G.cine = null; } };
  v.rig.special?.(); G.cine = o; setTimeout(() => { if (!G.dead && G.cine === o) { G.empuje(0.12); G.shake(16); G.aro(v.x, v.y - 48, 20, 260, 0xffffff, 380, 12); G.flashImg('f_golpe', v.x, v.y - 48, 0.4, 2, 240, { add: true, tint: col }); sfx('boom'); } }, 690);
}

// El compañero entra corriendo desde detrás, pega la ráfaga, lanza hacia arriba y se despide
export function colega(G, e, col) {
  const ch = CHARACTERS[e.c]; let rig; try { rig = makeRig(G, ch.id); } catch { return; }
  const dt0 = { grd: true }, o = { t: 0, n: 0, x: e.x - e.f * 420, y: e.y }, D = e.x + e.f * (e.d - 46), sh = G.add.image(0, e.y, 'x_sombra').setDepth(5).setScale(0.7, 1); rig.box.setDepth(20);
  G.float(e.x, e.y - 140, `¡${ch.name.toUpperCase()}!`, `#${col.toString(16).padStart(6, '0')}`, 28); sfx('dash');
  const v = { rig, get x() { return o.x; }, get y() { return o.y; }, face: e.f };
  o.paso = dt => {
    o.t += dt; const t = o.t; let vx = 0, vy = 0, g = dt0.grd;
    if (t < 0.32) { vx = e.f * 1300; o.x = e.x - e.f * 420 + (D - e.x + e.f * 420) * Math.min(1, t / 0.32); if (o.n++ % 2) G.estela(v, col, 0.45, 260); }
    else if (t < 0.95) { o.x = D + e.f * Math.min(42, (t - 0.32) * 90); const k = t > 0.72 ? 4 : 1 + Math.floor((t - 0.32) / 0.13); if (o.h !== k) { o.h = k; rig.attack(1, k === 4); G.flashImg('f_tajo', o.x + e.f * 40, e.y - 46, 0.3, 0.8, 160, { add: true, tint: col, rot: k === 4 ? -1.3 * e.f : (k - 2) * 0.4 }); sfx('swing'); } }
    else if (t > 1.5) { g = false; vy = -700; o.y = e.y - (t - 1.5) * 1500; o.x -= e.f * 500 * dt; if (o.n++ % 2) G.estela(v, col, 0.35, 220); }
    rig.pose({ chg: -1, vuelo: false, vx, vy, ground: g, face: e.f, weapon: 1, dash: false, block: false, win: t > 0.95 && t < 1.5, stun: false, dead: false, drunk: false, dt, t: G.now });
    rig.box.setPosition(o.x, o.y).setAlpha(t > 1.85 ? Math.max(0, 1 - (t - 1.85) * 5) : 1); sh.setPosition(o.x, e.y).setAlpha(g ? 0.8 : 0);
    if (t < 2.05) return true; rig.box.destroy(); sh.destroy(); return false;
  };
  (G.colegas ??= []).push(o);
}

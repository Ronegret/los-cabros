// Fuerza de la pelea: impactos con peso, foto fija del súper, compañero que entra a ayudar y rótulos de combo.
// Todo son dibujos propios hechos aquí; las reglas viven en shared/duel.js.
import { CHARACTERS } from '../../shared/config.js';
import { makeRig } from './game.js';
import { PODERES } from './espectaculo.js';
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
}

// Impacto: g es el parón en tics (2 a 14), f el lado hacia el que sale el golpeado
export function golpe(G, e, v, col, de) {
  const q = Math.min(1, (e.g || 3) / 11), x = e.x, y = e.y + 18, f = e.f || 1; if (v) { v.luz = 0.05 + q * 0.06; v.tiembla = q; }
  if (G.X?.enActo) { G.shake(18); return; }
  if (G.X) { const c = PODERES[de]?.c || PODERES.rodrigo.c, n = e.g > 11 || e.d >= 60 ? 3 : e.g > 7 ? 2 : e.g > 3 ? 1 : 0; G.X.golpe(x, y, f, G.cine ? Math.min(2, n) : n, c); }
  else { G.flashImg('f_golpe', x, y, 0.16 + q * 0.2, 0.42 + q * 0.75, 130 + q * 130, { rot: Math.random() * 6, add: true }); G.burst('chispa', x, y, 5 + Math.round(q * 16), 0xffe9a0); }
  const t = G.add.image(x - f * 30, y, 'f_tajo').setDepth(42).setBlendMode(1).setScale(f * (0.4 + q * 0.7), 0.5 + q * 0.6).setRotation((Math.random() - 0.5) * 0.9); G.tweens.add({ targets: t, x: x + f * (50 + q * 90), scaleY: 0, duration: 150 + q * 90, onComplete: () => t.destroy() });
  if (q > 0.6) { G.aro(x, y, 14, 90 + q * 60, 0xffffff, 260, 9); G.empuje(0.05 + q * 0.05); }
  G.shake(2 + q * 11);
}

// Doble de escena: durante un acto el muñeco se mueve con el espectáculo y no con las posiciones del servidor
class Doble {
  constructor(v, h) { Object.assign(this, { v, x: v.x, y: v.y, face: v.face, h, ang: 0 }); }
  get im() { const q = this.v.rig.im, b = this.v.rig.box; return q && { texture: q.texture, frame: q.frame, originX: q.originX, originY: q.originY, scaleX: q.scaleX * b.scaleX, scaleY: q.scaleY * b.scaleY }; }
  clip(n, ms) { this.v.rig.clip?.(n, ms); }
  tumba(on) { this.ang = on ? -1.3 * this.face : 0; }
}
const baja = (G, v) => { const d = v?.doble; if (!d) return; v.doble = null; v.res = { x: d.x - v.x, y: d.y - v.y }; v.rig.clip?.(null); };

// Súper en el duelo: carga con la cámara encima, retrato y, si acierta, el acto. En la arena, versión corta porque los demás siguen jugando
export function cine(G, v, col) {
  const X = G.X, id = CHARACTERS[v.ch].id; if (!X) return; G.cine?.fin(); X.colores(id); const duelo = G.mode === 'duelo', A = X.aura(v, X.s, duelo ? 0 : 1300, 1.5); X.destello(v.x, v.y - 58, 420, X.s); sfx('hyper');
  if (!duelo) { X.onda(v.x, v.y - 50, 170, 420, 1, X.s); X.grieta(v.x, v.y, 170, X.s); G.empuje(0.06); return; }
  X.gris(true); v.rig.clip?.('carga', 1500); G.shake(12);
  const o = { v, t: 0, k: 0, paso(dt) { o.t += dt; o.k = o.t < 0.4 && !o.ya ? Math.min(1, o.t / 0.14) : Math.max(0, o.k - dt * 5); if (o.t > 6) o.fin(); },
    fin() { X.gris(false); X.apaga(A); X.fondo(false); X.enActo = false; X.e = X.c; o.ya = true; baja(G, o.v); baja(G, o.r); if (G.cine === o) G.cine = null; } };
  G.cine = o; o.retrato = X.t(330).then(() => { if (!G.dead && G.cine === o) return X.ui.retrato(id, X.s, v.face); }); // a oscuras hasta saber si acierta
}
export async function acto(G, e) {
  const X = G.X, v = G.pv.get(e.p), r = G.pv.get(e.q); if (!X || !v || !r) return; if (G.cine?.v !== v) { cine(G, v); } const o = G.cine; if (!o) return; o.retrato = null; o.ya = true; o.r = r; X.gris(false);
  const id = CHARACTERS[v.ch].id, f = Math.sign(r.x - v.x) || v.face; v.face = f; r.face = -f; X.colores(id); X.e = X.s; X.enActo = true; X.n = e.n || 0; X.auras.forEach(A => X.apaga(A)); X.fondo(true); X.ui.blanco(160, 0xffffff, 0.7);
  const a = v.doble = new Doble(v), b = r.doble = new Doble(r), lado = G.last?.v?.a === e.p ? 1 : -1; let fin = false;
  try { await PODERES[id].acto(X, a, b, n => { if (G.dead || fin) return; X.n++; r.luz = 0.06; r.rig.clip?.('dano', 420); sfx(n === 3 ? 'boom' : 'hit'); if (n === 3) { fin = true; sfx('slam'); } X.golpe(b.x + (Math.random() - 0.5) * 20, b.y - 38 - Math.random() * 28, f, n); X.ui.combo(X.n, X.s, lado); if (n !== 3) b.x += f * 3; }); }
  catch (err) { if (!G.dead) console.warn('acto', err); } finally { if (!G.dead && G.cine === o) o.fin(); }
}
// Lo cubrieron o no llegó: descarga corta y vuelta a la pelea
export function falla(G, e) {
  const X = G.X, v = G.pv.get(e.p), r = G.pv.get(e.q); if (!X || !v) return; const d = r ? Math.min(380, Math.max(120, Math.abs(r.x - v.x))) : 260; G.cine?.fin(); X.colores(CHARACTERS[v.ch].id); v.rig.clip?.('suelta');
  X.haz(v.x + v.face * 30, v.y - 54, v.face, d, 60, 420, X.s); G.shake(9); sfx('beam'); if (e.c && r) { X.golpe(r.x - v.face * 20, r.y - 50, v.face, 2, X.s); G.float(r.x, r.y - 120, '¡CUBIERTO!', '#8fdcff', 28); } else if (r) G.float(v.x, v.y - 130, '¡FALLÓ!', '#fff6e0', 26);
}
// El servidor ya dio el remate: los muñecos vuelven a sus posiciones
export function finActo(G, e) { const o = G.cine; if (o) setTimeout(() => { if (!G.dead && G.cine === o) o.fin(); }, 750); baja(G, G.pv.get(e.p)); baja(G, G.pv.get(e.q)); }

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

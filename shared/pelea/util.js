import { CHARACTERS, TICK } from '../config.js';
export const R = Math.round;
export const cuerpo = p => CHARACTERS[p.ch].melee, lejos = p => CHARACTERS[p.ch].range;
export const F = { multi: true }, G = { multi: true, agarre: true }, AG = { agarre: true };
export const lado = (p, q) => Math.sign(q.x - p.x) || p.face;
// Contacto de un proyectil que atraviesa: un golpe por rival
export const pasa = (sim, dmg, kx, ky, op, extra) => (q, s, o) => { const da = s.da ??= {}; if (da[q.id]) return; da[q.id] = 1; const d = Math.sign(s.vx) || o.face; sim.pega(o, q, dmg, d * kx, ky, op); extra?.(q, s, o); };
// Contacto de un proyectil que se rompe al dar
export const rompe = (sim, dmg, kx, ky, extra) => (q, s, o) => { s.dead = true; sim.ev('crash', { k: s.k, x: R(s.x), y: R(s.y) }); sim.pega(o, q, dmg, (Math.sign(s.vx) || o.face) * kx, ky); extra?.(q, s, o); };
// Repite algo cada tic durante t segundos mientras siga en pie y no le den
export function dura(sim, p, t, fn, fin) { const n = R(t * TICK); let i = 0; const va = () => { if (!sim.vivo(p) || p.stun > 0) return; if (i >= n) { fin?.(); return; } fn(i++, n); sim.after(1 / TICK, va); }; sim.after(1 / TICK, va); }
export const luego = (sim, p, t, fn) => sim.after(t, () => { if (sim.vivo(p) && p.stun <= 0) fn(); });
// Un súper que no pilla a nadie devuelve la mitad de la barra
export const falla = (sim, p) => { p.ki = Math.min(100, p.ki + 50); sim.cab(p, 'falla'); };
export const cerca = (sim, p, d, alto = 150) => { let b = null, m = d; for (const q of sim.foes(p)) { const h = Math.hypot(q.x - p.x, q.y - p.y); if (h < m && Math.abs(q.y - p.y) < alto && q.inv <= 0.1 && q.dash <= 0) { m = h; b = q; } } return b; };
// Rivales dentro de una caja por delante
export const frente = (sim, p, d, alto = 90, atras = 10) => sim.foes(p).filter(q => { const x = (q.x - p.x) * p.face; return x > -atras && x < d && Math.abs(q.y - p.y) < alto; });
export const cura = (sim, p, tanto) => { if (sim.live === undefined) p.hp = Math.min(p.mx, p.hp + p.mx * tanto / 100); else sim.heal(p, tanto); sim.ev('cura', { p: p.id }); };

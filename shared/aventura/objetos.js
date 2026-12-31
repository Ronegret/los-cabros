// Objetos que se cogen y se tiran en la aventura. Los datos son los mismos del duelo y la arena (shared/cosas.js); aquí, cómo se mueven entre pisos y muchos enemigos.
// Estados (e): 0 cae, 1 espera en el suelo, 2 en la mano, 3 lanzado, 4 trampa en el suelo.
import { BTN } from '../config.js';
import { alza } from './decorado.js';
import { etapa } from './etapas.js';
import { COSAS as BASE, PREMIOS, dado, cualCae } from '../cosas.js';
// Solo en la aventura: la caja con mecha del puerto (momentos.js, agua), el vaso, que al romperse deja un charco en el que resbalan, y el cohete, que vuela recto y revienta alcanzando a los que estén cerca (zona)
export const COSAS = { ...BASE, caja: { n: 'Caja con mecha', que: 'revienta', peso: 0, r: 20, h: 50, vx: 7.6, vy: 4.4, alta: 10, gr: 0.44, vida: 200, golpe: { d: 90, p: 14, at: 30, cu: 20, em: 8, vyg: 7, g: 22, ch: 1, tumba: 1, peso: 3 } },
  vaso: { n: 'Vaso de cerveza', que: 'revienta', peso: 0, r: 11, h: 42, vx: 11.6, vy: 2.6, alta: 10, gr: 0.34, vida: 160, golpe: { d: 40, p: 8, at: 24, cu: 12, em: 3.6, g: 8, peso: 1 } },
  charco: { n: 'Charco de cerveza', que: 'resbala', peso: 0, r: 11, h: 15, vx: 0, vy: 0, alta: 0, gr: 0.5, vida: 420, golpe: { ...BASE.platano.golpe, d: 18 } },
  cohete: { n: 'Cohete', que: 'revienta', zona: 9000, peso: 0, r: 12, h: 66, vx: 11, vy: 0.5, alta: 4.6, gr: 0.02, vida: 52, golpe: { d: 72, p: 12, at: 30, cu: 18, em: 6.5, vyg: 7.4, g: 20, tumba: 1, peso: 3 } } };

const ent = Math.trunc, c2 = v => Math.round(v * 100), FUERZA = 1.9, CADA = 540; // FUERZA: lo que se multiplica el daño, porque aquí hay más enemigos y con menos vida
export const aMano = (s, f) => s.cs.find(p => p.e === 1 && Math.abs(p.x - f.x) < 4200 && Math.abs(p.y - f.y) < 5000 && Math.abs(p.ho - f.ho) < 2600);
export const pon = (s, k, x, y, vy = 0, ho = 0) => { s.cs.push({ id: s.id++, k, x, y, vx: 0, vy, e: 0, t: 0, p: 0, u: 0, w: 0, ho, vh: 0 }); };
export function suelta(s, f) { const p = s.cs.find(o => o.id === f.ob); f.ob = 0; if (p) Object.assign(p, { e: 0, t: 0, p: 0, x: f.x, y: f.y + 5000, ho: f.ho, vx: -f.f * 120, vy: 500 }); }
export function recoge(s, f, M) {
  const p = aMano(s, f); if (!p) return; const T = COSAS[p.k];
  if (T.que === 'cura') { p.fin = 1; f.hp = Math.min(M.vida(f), f.hp + ent(M.vida(f) * 0.2)); M.ev({ t: 'premio', p: f.pid, k: 'vida', x: p.x, y: p.y }); return; }
  Object.assign(p, { e: 2, p: f.pid, t: 0 }); f.ob = p.id; M.ev({ t: 'cogecosa', p: f.pid, k: p.k, x: p.x, y: p.y });
}
export function lanza(s, f, M) {
  const p = s.cs.find(o => o.id === f.ob); f.ob = 0; if (!p) return; const T = COSAS[p.k], arriba = f.b & BTN.U && f.hu < 12, aire = f.m === 'tiraA';
  Object.assign(p, { e: 3, t: 0, w: 0, x: f.x + f.f * 2400, y: f.y + 7000, ho: f.ho, vx: c2(arriba ? T.vx * 0.7 : T.vx * 1.1) * f.f, vy: aire ? c2(-2) : c2(arriba ? T.alta : T.vy) }); 
  // Desde una tarima se tira a los de abajo: el objeto busca la línea del que tenga delante
  const E = etapa(s.et); p.vh = 0; if (E.altos && f.y > 3000) { let e = null, m = 46000; for (const q of s.en) { const d = (q.x - f.x) * f.f; if (q.hp > 0 && q.y < f.y - 3000 && d > 0 && d < m) { m = d; e = q; } } if (e) p.vh = Math.max(-420, Math.min(420, ent((e.ho - p.ho) / Math.max(12, Math.min(26, ent(m / Math.abs(p.vx))))))); }
  M.ev({ t: 'lanza', p: f.pid, k: p.k });
}
function rompe(s, p, f, M) {
  p.fin = 1; M.ev({ t: 'rompecosa', k: p.k, i: p.id, x: p.x, y: p.y, ho: p.ho }); const T = COSAS[p.k];
  if (T.zona && f) for (const e of [...s.en]) if (e.hp > 0 && e.id !== p.w && Math.abs(e.x - p.x) < T.zona && Math.abs(e.y - p.y) < T.zona && Math.abs(e.ho - p.ho) < 4200) M.da(s, f, e, golpe(T), e.x, e.y + 4000, e.x < p.x ? -1 : 1, 1);
  if (p.k === 'vaso' && f) { const h = M.debajo(s, p.x, p.y, p.ho); if (h !== null) s.cs.push({ id: s.id++, k: 'charco', x: p.x, y: h, vx: 0, vy: 0, e: 4, t: 0, p: f.pid, u: 0, w: 0, ho: p.ho, vh: 0 }); }
  if (T.que !== 'sorpresa') return;
  const P = PREMIOS[dado(s, PREMIOS.length)]; if (P.k === 'vida' && f) f.hp = Math.min(M.vida(f), f.hp + ent(M.vida(f) * P.v / 100)); else if (P.k === 'ki' && f) f.ki = Math.min(10000, f.ki + P.v * 100); else if (!P.v) { pon(s, P.k, p.x, p.y + 800, 720, p.ho); return; } if (f) M.ev({ t: 'premio', p: f.pid, k: P.k, x: p.x, y: p.y });
}
const cansa = (s, p, T, f, M) => { if (++p.u >= T.aguanta) return rompe(s, p, f, M); Object.assign(p, { e: 0, t: 0, p: 0, w: 0 }); M.ev({ t: 'bota', i: p.id, x: p.x, y: p.y }); };

// Lo que hay por la calle aparece al acercarse; en las emboscadas y con el jefe cae algo del cielo cada pocos segundos
export function reparte(s, E, Z, M) {
  E.tirables.forEach((o, i) => { const m = 1 << i; if (s.it & m || !s.a.some(p => Math.abs(p.x - o.x * 100) < 56000)) return; s.it |= m; if (E.hondo) pon(s, o.k, o.x * 100, COSAS[o.k].r * 100 + alza(E, o.x * 100, o.y * 100), 0, o.y * 100); else pon(s, o.k, o.x * 100, o.y * 100 + COSAS[o.k].r * 100); });
  if (!Z) { s.prox = 150; return; } if (--s.prox > 0) return; s.prox = CADA + dado(s, 200); const a = Z.x0 * 100, b = Z.x1 * 100; if (s.cs.filter(p => p.x > a && p.x < b).length > 2) return; const k = cualCae(s), x = a + 9000 + dado(s, ent((b - a) / 100) - 180) * 100; pon(s, k, x, 36000, 0, E.hondo ? 2000 + dado(s, E.hondo - 4000) : 0); M.ev({ t: 'cosa', k, x });
}
export function mueveCosas(s, M) {
  const E = etapa(s.et);
  for (const p of s.cs) {
    const T = COSAS[p.k], R = T.r * 100, f = s.a.find(q => q.pid === p.p), y0 = p.y - R; p.t++;
    if (p.e === 2) { if (!f || f.ob !== p.id) { p.e = 0; p.p = 0; } else { p.x = f.x; p.y = f.y + 5000; p.ho = f.ho; } continue; }
    if (p.e === 1 || p.e === 4) p.x += M.cinta(s, p.x, p.y - (p.e === 1 ? R : 0));
    if (p.e < 2 && E.altos) { const u = alza(E, p.x, p.ho, s.rj), d = u - (p.y - R); if (d > 0 && d <= 1500 || p.e === 1 && u && d < 0 && d >= -1200) p.y = u + R; } // la plataforma se lleva lo que tiene encima
    if (p.e === 0) {
      p.vy = Math.max(p.vy - 34, -1100); p.x += p.vx; p.y += p.vy; const h = p.vy <= 0 ? M.debajo(s, p.x, y0, p.ho) : null;
      if (h !== null && p.y - R <= h) { p.y = h + R; if (p.vy < -500) { p.vy = ent(-p.vy * 0.3); M.ev({ t: 'bota', i: p.id, x: p.x, y: h }); } else { p.e = 1; p.t = 0; p.vx = p.vy = 0; } }
    } else if (p.e === 1) { if (M.debajo(s, p.x, p.y - R, p.ho) !== p.y - R) p.e = 0; if (p.t > 1500) p.fin = 1; }
    else if (p.e === 4) {
      if (p.t > T.vida) p.fin = 1; if (p.t < 8 || !f) continue; const e = s.en.find(q => q.hp > 0 && q.gr && !['tirado', 'vuela', 'muere', 'levanta'].includes(q.e) && Math.abs(q.x - p.x) < 2600 && Math.abs(q.y - p.y) < 1500 && Math.abs(q.ho - p.ho) < 1800 && Math.abs(q.vx) > 40);
      if (e && M.da(s, f, e, golpe(T), p.x, p.y + 1200, Math.sign(e.vx), 1)) { p.fin = 1; M.ev({ t: 'resbala', q: e.id, k: p.k, x: p.x, y: p.y }); }
    } else {
      p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; if (p.vh) p.ho = Math.max(0, Math.min(13200, p.ho + p.vh)); if (alza(etapa(s.et), p.x, p.ho, s.rj) > p.y + 600) { rompe(s, p, f, M); continue; } const h = p.vy <= 0 ? M.debajo(s, p.x, y0, p.ho) : null; let choca = 0;
      if (h !== null && p.y - R <= h) { p.y = h + R; p.vh = 0; if (T.que === 'rueda') p.vy = p.vy < -500 ? ent(-p.vy * 0.25) : 0; else if (T.que === 'resbala') { Object.assign(p, { e: 4, t: 0, y: h, vx: 0, vy: 0 }); continue; } else if (T.que === 'queda') { p.vx = ent(p.vx * 0.4); cansa(s, p, T, f, M); continue; } else choca = 1; }
      const A = [p.x - R, p.x + R, p.y - R, p.y + R], e = f && s.en.find(q => q.hp > 0 && q.id !== p.w && Math.abs(q.ho - p.ho) < 2800 && M.cruza(A, M.cuerpoE(q)));
      if (e && M.da(s, f, e, golpe(T), ...M.punto(A, M.cuerpoE(e)), p.vx > 0 ? 1 : -1, 1)) { p.w = e.id; if (T.que === 'rueda' && ++p.u < 4 && !M.grande(e)) continue; if (T.que === 'queda') { p.vx = ent(-p.vx * 0.25); p.vy = 420; cansa(s, p, T, f, M); continue; } choca = 1; }
      if (choca || p.t > T.vida) rompe(s, p, f, M);
    }
    if (p.y < -26000) p.fin = 1;
  }
  if (s.cs.some(p => p.fin)) s.cs = s.cs.filter(p => !p.fin);
}
const golpe = T => ({ ...T.golpe, d: Math.round(T.golpe.d * FUERZA), vy: T.golpe.vyg, cosa: 1 });

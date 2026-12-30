// La fiesta: tres pruebas cortas para 2 a 5 cabros con el motor de la arena. Todos salen debiendo lo mismo y al final paga quien más debe.
// s.fi: { i: prueba, de: quién tiene la cuenta, q: tics para que explote, b: explosiones, cd: espera para pasarla, ul: quién la pasó, sg: tics para lo siguiente que cae }
import { BTN } from '../config.js';
import { ESCENARIOS } from './datos.js';
import { azar, entra, vivo, pone, acaba, nuevo, suelta } from './motor.js';

export const DEBEN = 100, REGLAS = 230, CORTE = 210; // euros al empezar; tics del cartel de cada prueba y del recuento
export const PRUEBAS = [
  { k: 'cuenta', esc: 'azotea', nom: 'La cuenta quema', que: 'Toca a otro para pasarle la cuenta. Quien la lleva paga, y si explota, 20 € más.' },
  { k: 'jarras', esc: 'noria', nom: 'Llueven jarras', que: 'Cada jarra te quita 5 €, y la petaca, 15 €. Los barriles suben 10 €.', dura: 2100 },
  { k: 'barriles', esc: 'bodega', nom: 'Ruedan barriles', que: 'Sáltalos o devuélvelos de un golpe. Cada uno que te dé son 10 €.', dura: 2100 },
];
const VUELTAS = 3; // veces que explota la cuenta
export const prueba = s => PRUEBAS[s.fi.i];
export const quedan = s => (prueba(s).dura ? Math.max(0, prueba(s).dura - (s.fase === 'lucha' ? s.ft : s.fase === 'intro' ? 0 : prueba(s).dura)) : 0);
const dentro = s => s.a.filter(f => !f.ido);
export const orden = s => dentro(s).sort((x, y) => x.deu - y.deu || x.i - y.i);

export function monta(s) { s.fi = { i: 0, de: -1, q: 0, b: 0, cd: 0, ul: -1, sg: 60 }; for (const f of s.a) f.deu = DEBEN; coloca(s); return s; }
// Cada prueba empieza de cero en su escenario; solo se conserva lo que se debe
function coloca(s) {
  const P = prueba(s), S = ESCENARIOS[P.esc].salen; Object.assign(s, { esc: P.esc, fase: 'intro', ft: 0, pr: [], ob: [], mt: 0, gn: 0, ga: 0, pausa: 0, lenta: 0, acto: null }); Object.assign(s.fi, { de: -1, q: 0, b: 0, cd: 0, ul: -1, sg: 60 });
  s.a.forEach((f, i) => { const { ido, vi, deu, dtot, pag, kos, cai, beb, max, pb, b, e } = f; Object.assign(f, nuevo(i, f.c, S[i % S.length], f.eq), { ido, vi, deu, dtot, pag, kos, cai, beb, max, pb, b }); if (ido) entra(f, 'fuera'); else if (e === 'fuera') entra(f, 'quieto'); });
}
// Suma o quita euros. n: cuánto; m: por qué, para el rótulo
export function cobra(s, f, n, m, ev) { const antes = f.deu; f.deu = Math.max(0, f.deu + n); if (f.deu !== antes) ev.push({ t: 'euros', p: f.i, k: m, n, x: f.x, y: f.y + 9000 }); }
export function atropella(s, f, ev) { if (s.n - f.cob < 50) return; f.cob = s.n; cobra(s, f, 10, 'barril', ev); }
export function toma(s, f, k, ev) { cobra(s, f, k === 'petaca' ? -15 : -5, k, ev); }
export function pasa(s, f, r, ev) { const F = s.fi; if (prueba(s).k !== 'cuenta' || F.de !== f.i || F.cd > 0 || !vivo(r) || r.e === 'baja') return; F.de = r.i; F.ul = f.i; F.cd = 45; r.rap = 0; f.inv = Math.max(f.inv, 30); ev.push({ t: 'pasa', p: f.i, q: r.i, x: r.x, y: r.y + 9000 }); }

const JUEGA = {
  cuenta(s, ev) {
    const F = s.fi; if (F.cd > 0) F.cd--;
    if (F.de < 0) { if (F.cd > 0) return false; if (F.b >= VUELTAS) return true; const L = dentro(s).filter(f => vivo(f) && f.i !== F.ul), f = L[azar(s, Math.max(1, L.length))]; if (!f) return false; F.de = f.i; F.q = 520 + azar(s, 260); F.cd = 30; ev.push({ t: 'toca', p: f.i, x: f.x, y: f.y + 9000 }); return false; }
    const f = s.a[F.de]; if (f.ido) { F.de = -1; F.cd = 40; return false; } f.rap = Math.max(f.rap, 2); F.q--; if (F.q % 30 === 0) f.deu++;
    if (F.q <= 0 && vivo(f) && f.e !== 'baja') { cobra(s, f, 20, 'cuenta', ev); suelta(s, f); Object.assign(f, { e: 'vuela', t: 0, m: null, g: 0, y: f.y + 1, vx: -500 * f.f, vy: 1500, st: 40, hs: 6, by: -1, su: 0 }); ev.push({ t: 'explota', p: f.i, x: f.x, y: f.y + 6000 }); Object.assign(F, { de: -1, ul: f.i, cd: 110, b: F.b + 1 }); return false; }
    if (F.cd <= 0 && vivo(f) && !['baja', 'vuela', 'tirado', 'dano', 'mareo'].includes(f.e)) for (const r of s.a) if (r !== f && vivo(r) && r.inv <= 0 && r.e !== 'baja' && Math.abs(r.x - f.x) < 4000 && Math.abs(r.y - f.y) < 6000) { pasa(s, f, r, ev); break; }
    return false;
  },
  jarras(s, ev) {
    const F = s.fi; if (--F.sg <= 0 && s.ft < prueba(s).dura - 120) {
      F.sg = Math.max(18, 62 - 9 * dentro(s).length) + azar(s, 14); if (s.ob.length < 16) { const q = azar(s, 100), k = q < 64 ? 'jarra' : q < 71 ? 'petaca' : 'barril', o = pone(s, k, (azar(s, 760) - 380) * 100, 52000); o.ve = k === 'barril' ? 640 : 400; if (k === 'barril') { o.on = 1; o.vx = azar(s, 2) ? 1 : -1; } ev.push({ t: 'llueve', k, x: o.x, y: 52000 }); }
    }
    return s.ft >= prueba(s).dura;
  },
  barriles(s, ev) {
    const F = s.fi, B = ESCENARIOS[s.esc].barriles, D = prueba(s).dura; if (--F.sg <= 0 && s.ft < D - 150) {
      F.sg = 150 - Math.trunc(85 * s.ft / D) + azar(s, 16); s.bl = azar(s, 10) < 7 ? -s.bl : s.bl; for (const d of s.ft > D * 0.6 && azar(s, 3) === 0 ? [1, -1] : [s.bl]) { const o = pone(s, 'barril', -d * B.x * 100, B.y * 100); Object.assign(o, { on: 1, bo: 1, vx: d * 420, ro: 520 + Math.trunc(260 * s.ft / D) }); ev.push({ t: 'suelta', k: 'barril', x: o.x, y: o.y }); }
    }
    return s.ft >= D;
  },
};
// Un tic de prueba. Al acabar la última se cobra: gana quien menos debe
export function juega(s, ev) {
  for (const f of s.a) { f.ki = 0; f.tn = 0; f.pc = Math.min(f.pc, 250); } const L = dentro(s); if (L.length < 2) { acaba(s, L.length ? L[0].i : -1, ev); return; }
  if (JUEGA[prueba(s).k](s, ev)) { s.fase = 'corte'; s.ft = 0; s.fi.de = -1; s.ob = []; s.pr = []; ev.push({ t: 'corte', n: s.fi.i }); }
}
export function corta(s, ev) { if (s.ft < CORTE) return; if (++s.fi.i < PRUEBAS.length) { coloca(s); ev.push({ t: 'prueba', n: s.fi.i }); return; } s.fi.i--; for (const f of s.a) if (!f.ido && !vivo(f)) { entra(f, 'salto'); Object.assign(f, { x: 0, y: 26000, vx: 0, vy: 0, g: 0 }); } acaba(s, orden(s)[0].i, ev); }

// ---------- Máquina ----------
// Se llama desde cpu.js cuando el cabro está de pie o en el aire sobre el suelo. toca: pulsa unos tics; sal: mantiene
export function pensar(s, f, m, nivel, toca, sal, rnd) {
  const X = ESCENARIOS[s.esc].x * 100, hacia = x => (x > f.x ? BTN.R : BTN.L), P = prueba(s).k, listo = [0, 0.45, 0.7, 0.9][nivel], F = s.fi, aire = !f.g;
  if (P === 'cuenta') {
    if (F.de === f.i) { // a por el más cercano
      const r = s.a.filter(q => q !== f && vivo(q) && q.e !== 'baja' && !(q.i === F.ul && F.cd > 0)).sort((a, b) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) * 2 - Math.abs(b.x - f.x) - Math.abs(b.y - f.y) * 2)[0]; if (!r) return sal(0); const dy = r.y - f.y, h = Math.abs(r.x - f.x) > 1200 ? hacia(r.x) : 0;
      if (dy > 6000 && Math.abs(r.x - f.x) < 16000 && !aire) return toca(h | BTN.JUMP, 9); if (dy < -6000 && f.g > 1) return toca(BTN.D, 8); if (aire && dy > 3000 && f.vy < 0 && !f.sa) return toca(h | BTN.JUMP, 5); if (rnd() < 0.02 && Math.abs(r.x - f.x) < 7000) return toca(h | BTN.PATADA); return sal(h);
    }
    const c = s.a[F.de], d = c ? Math.abs(c.x - f.x) : 1e9; if (!c || d > 26000 || F.ul === f.i && F.cd > 0 && d > 9000) { if (--m.esp > 0) return sal(m.anda); m.esp = 20 + Math.floor(rnd() * 30); m.anda = Math.abs(f.x) > X * 0.6 ? hacia(0) : rnd() < 0.5 ? 0 : rnd() < 0.5 ? BTN.L : BTN.R; return sal(m.anda); }
    if (--m.esp > 0) return sal(m.anda); m.esp = 4 + Math.floor(rnd() * (22 - nivel * 5)); let h = hacia(c.x) ^ 3; const borde = f.x * (h === BTN.R ? 1 : -1) > X - 9000;
    if (borde || rnd() > listo + 0.25) h = hacia(c.x); m.anda = h; if (!aire && d < 9000 && rnd() < listo) return borde || rnd() < 0.4 ? toca(h | BTN.JUMP, 9) : toca(h | BTN.DASH, 2); if (aire && !f.sa && borde && f.vy < 200) return toca(h | BTN.JUMP, 6); return sal(h);
  }
  if (P === 'jarras') {
    const cae = s.ob.find(o => o.k === 'barril' && o.on && Math.abs(o.x - f.x) < 5500 && (o.q ? Math.abs(o.y - f.y) < 3000 : o.y > f.y && o.y - f.y < 26000)); if (cae && m.bar !== cae.id) { m.bar = cae.id; m.sab = rnd() < listo; }
    if (cae && m.sab) { if (cae.q) return aire ? sal(m.anda) : toca(BTN.JUMP, 8); return sal(Math.abs(f.x) > X - 7000 ? hacia(0) : hacia(cae.x) ^ 3); }
    if (--m.esp > 0) return sal(m.anda && s.ob.find(o => o.id === m.jar) && Math.abs(s.ob.find(o => o.id === m.jar).x - f.x) < 1500 ? 0 : m.anda); m.esp = 6 + Math.floor(rnd() * (26 - nivel * 7));
    const o = s.ob.filter(q => q.k !== 'barril' && q.y < 30000 && Math.abs(q.x) < X).sort((a, b) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) * 0.5 - Math.abs(b.x - f.x) - Math.abs(b.y - f.y) * 0.5)[0]; m.jar = o?.id; if (!o) { m.anda = Math.abs(f.x) > 12000 ? hacia(0) : 0; return sal(m.anda); }
    m.anda = Math.abs(o.x - f.x) > 1500 ? hacia(o.x) : 0; if (!aire && o.y - f.y > 7000 && o.y - f.y < 17000 && Math.abs(o.x - f.x) < 7000 && rnd() < listo) return toca(m.anda | BTN.JUMP, 9); return sal(m.anda);
  }
  const z = s.ob.filter(o => o.bo && o.on && o.d !== f.i && (o.q ? (f.x - o.x) * o.vx > 0 : Math.abs(o.x - f.x) < 14000) && Math.abs(o.x - f.x) < 14000 && Math.abs(o.y - f.y) < 16000).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
  if (z) { if (m.bar !== z.id) { m.bar = z.id; m.sab = rnd() < listo ? (rnd() < 0.3 ? 2 : 1) : 0; } const l = Math.abs(z.x - f.x), v = Math.abs(z.vx); if (!aire && z.q && Math.abs(z.y - f.y) < 3000) { if (m.sab === 1 && l < 2500 + v * 9) return toca(BTN.JUMP, 9); if (m.sab === 2 && l < 4500 + v * 9) return toca(hacia(z.x) | BTN.ATK); } return sal(0); }
  if (--m.esp > 0) return sal(m.anda); m.esp = 10 + Math.floor(rnd() * 24); m.anda = Math.abs(f.x) > 16000 ? hacia(0) : rnd() < 0.6 ? 0 : rnd() < 0.5 ? BTN.L : BTN.R; return sal(m.anda);
}

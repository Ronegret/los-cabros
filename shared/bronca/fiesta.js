// La fiesta: siete pruebas cortas, de las que salen tres al azar, para 2 a 5 cabros con el motor de la arena. Todos salen debiendo lo mismo y al final paga quien más debe.
// s.fi: { i: prueba, de: quién tiene la cuenta, q: tics para que explote, b: explosiones, cd: espera para pasarla, ul: quién la pasó, sg: tics para lo siguiente que cae,
// l: las tres que han salido (tres bits cada una), z: mesa reservada, m: el camarero (0 de espaldas, 1 a punto de girarse, 2 mirando) }
// En ¡Agua va!, z: calles que se mojan (un bit cada una), m: 0 calma, 1 aviso, 2 cae; b: dibujo * 8 + paso; ul: lado por el que empieza.
// En la tragaperras, z: dónde está (px), m: golpes que aguanta, q: lo que falta para que aterrice, b: cuántas han salido
import { BTN } from '../config.js';
import { ESCENARIOS, tablasEn } from './datos.js';
import { azar, entra, vivo, pone, acaba, nuevo, suelta, pegando } from './motor.js';

export const DEBEN = 150, REGLAS = 230, CORTE = 210; // euros al empezar; tics del cartel de cada prueba y del recuento
export const PRUEBAS = [
  { k: 'cuenta', esc: 'azotea', nom: 'La cuenta quema', que: 'Toca a otro para pasarle la cuenta. Quien la lleva paga, y si explota, 20 € más, y 10 a quien pille cerca.' },
  { k: 'jarras', esc: 'noria', nom: 'Llueven jarras', que: 'Cada jarra te quita 5 €, y la petaca, 15 €. Los barriles suben 10 €.', dura: 2100 },
  { k: 'barriles', esc: 'bodega', nom: 'Ruedan barriles', que: 'Sáltalos o devuélvelos de un golpe. Cada uno que te dé son 10 €.', dura: 2100 },
  { k: 'mesa', esc: 'azotea', nom: 'Mesa reservada', que: 'Súbete a una mesa que brille y échalos a todos: estando solo, tu cuenta baja.', dura: 2100 },
  { k: 'simpa', esc: 'bodega', nom: 'El simpa', que: 'Corre de una salida a la otra: 10 € menos. Si el camarero mira, quieto, o son 15 € más.', dura: 2100 },
  { k: 'agua', esc: 'azotea', nom: '¡Agua va!', que: 'Las vecinas tiran cubos: sal de lo rojo. Cada remojón son 10 €.', dura: 2100 },
  { k: 'tragaperras', esc: 'noria', nom: 'La tragaperras', que: 'Dale golpes y coge las jarras que suelte. Cuidado, también salen barriles.', dura: 2100 },
];
export const CALLES = 6, ANCHO = 15800; // ¡Agua va!: calles del tejado y lo que mide cada una
export const calle = x => Math.min(CALLES - 1, Math.max(0, Math.trunc((x + CALLES * ANCHO / 2) / ANCHO)));
// Cómo cae el agua: un barrido, una pinza, salteado, un solo hueco o al azar. Devuelve las calles mojadas del paso n, o 0 si ha terminado
const AGUA = [
  (s, n, d) => (n < CALLES ? 1 << (d > 0 ? n : CALLES - 1 - n) : 0), (s, n) => [0b100001, 0b110011, 0b001100][n] || 0, (s, n, d) => (n < 3 ? (n + (d > 0) & 1 ? 0b010101 : 0b101010) : 0),
  (s, n) => (n < 2 ? 63 & ~(3 << azar(s, 5)) : 0), (s, n) => { if (n > 2) return 0; let z = 0; for (let i = 0; i < 3; i++) z |= 1 << azar(s, CALLES); return z; },
];
export const RONDAS = 3;
const VUELTAS = 3, muchos = s => dentro(s).length > 3; // veces que explota la cuenta; con cuatro o cinco, cinco y con la mecha más corta
export const ONDA = 11000; // hasta dónde alcanza la cuenta al explotar
export const mesas = s => (s.fi.z < 0 ? [] : s.fi.m ? [s.fi.z, s.fi.m - 1] : [s.fi.z]); // con cuatro o cinco hay dos mesas
export const FIESTAS = [...new Set(PRUEBAS.map(q => q.esc))]; // los escenarios que hacen falta para una fiesta entera
export const prueba = s => PRUEBAS[(s.fi.l >> 3 * s.fi.i) & 7];
export const quedan = s => (prueba(s).dura ? Math.max(0, prueba(s).dura - (s.fase === 'lucha' ? s.ft : s.fase === 'intro' ? 0 : prueba(s).dura)) : 0);
const dentro = s => s.a.filter(f => !f.ido);
export const orden = s => dentro(s).sort((x, y) => x.deu - y.deu || x.i - y.i);

// L: qué pruebas tocan; si no, tres al azar
export function monta(s, L) { if (!Array.isArray(L)) { const q = PRUEBAS.map((_, i) => i); L = Array.from({ length: RONDAS }, () => q.splice(azar(s, q.length), 1)[0]); }
  s.fi = { l: L.reduce((n, v, i) => n | v << 3 * i, 0), z: -1, m: 0, i: 0, de: -1, q: 0, b: 0, cd: 0, ul: -1, sg: 60 }; for (const f of s.a) f.deu = DEBEN; coloca(s); return s; }
// Cada prueba empieza de cero en su escenario; solo se conserva lo que se debe
function coloca(s) {
  const P = prueba(s), S = ESCENARIOS[P.esc].salen; Object.assign(s, { esc: P.esc, fase: 'intro', ft: 0, pr: [], ob: [], mt: 0, gn: 0, ga: 0, pausa: 0, lenta: 0, acto: null }); Object.assign(s.fi, { de: -1, q: 0, b: 0, cd: 0, ul: -1, sg: 60, z: -1, m: 0 });
  s.a.forEach((f, i) => { const { ido, vi, deu, dtot, pag, kos, cai, beb, max, pb, b, e } = f; Object.assign(f, nuevo(i, f.c, S[i % S.length], f.eq), { ido, vi, deu, dtot, pag, kos, cai, beb, max, pb, b, tn: 0 }); if (ido) entra(f, 'fuera'); else if (e === 'fuera') entra(f, 'quieto'); if (P.k === 'simpa') { f.x = -40000 + i * 4500; f.f = 1; f.la = -1; } });
}
// Suma o quita euros. n: cuánto; m: por qué, para el rótulo
export function cobra(s, f, n, m, ev) { const antes = f.deu; f.deu = Math.max(0, f.deu + n); if (f.deu !== antes) ev.push({ t: 'euros', p: f.i, k: m, n, x: f.x, y: f.y + 9000 }); }
export function atropella(s, f, ev) { if (s.n - f.cob < 50) return; f.cob = s.n; cobra(s, f, 10, 'barril', ev); }
export function toma(s, f, k, ev) { cobra(s, f, k === 'petaca' ? -15 : -5, k, ev); }
export function pasa(s, f, r, ev) { const F = s.fi; if (prueba(s).k !== 'cuenta' || F.de !== f.i || F.cd > 0 || !vivo(r) || r.e === 'baja') return; F.de = r.i; F.ul = f.i; F.cd = 45; r.rap = 0; f.inv = Math.max(f.inv, 30); ev.push({ t: 'pasa', p: f.i, q: r.i, x: r.x, y: r.y + 9000 }); }

const JUEGA = {
  cuenta(s, ev) {
    const F = s.fi; if (F.cd > 0) F.cd--;
    if (F.de < 0) { if (F.cd > 0) return false; if (F.b >= (muchos(s) ? 5 : VUELTAS)) return true; const L = dentro(s).filter(f => vivo(f) && f.i !== F.ul), f = L[azar(s, Math.max(1, L.length))]; if (!f) return false; F.de = f.i; F.q = muchos(s) ? 290 + azar(s, 200) : 520 + azar(s, 260); F.cd = 30; ev.push({ t: 'toca', p: f.i, x: f.x, y: f.y + 9000 }); return false; }
    const f = s.a[F.de]; if (f.ido) { F.de = -1; F.cd = 40; return false; } f.rap = Math.max(f.rap, 2); F.q--; if (F.q % 30 === 0) f.deu++;
    if (F.q <= 0 && vivo(f) && f.e !== 'baja') { cobra(s, f, 20, 'cuenta', ev); suelta(s, f); Object.assign(f, { e: 'vuela', t: 0, m: null, g: 0, y: f.y + 1, vx: -500 * f.f, vy: 1500, st: 40, hs: 6, by: -1, su: 0 }); ev.push({ t: 'explota', p: f.i, x: f.x, y: f.y + 6000 }); if (dentro(s).length > 2) for (const r of s.a) if (r !== f && vivo(r) && r.e !== 'baja' && r.inv <= 0 && Math.abs(r.x - f.x) < ONDA && Math.abs(r.y - f.y) < ONDA) { cobra(s, r, 10, 'onda', ev); suelta(s, r); Object.assign(r, { e: 'vuela', t: 0, m: null, g: 0, y: r.y + 1, vx: r.x < f.x ? -900 : 900, vy: 1100, st: 30, hs: 6, by: -1, su: 0 }); } Object.assign(F, { de: -1, ul: f.i, cd: 110, b: F.b + 1 }); return false; }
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
  mesa(s, ev) {
    const F = s.fi, D = prueba(s).dura; if (--F.q <= 0) { const n = F.z < 0 ? 2 : (F.z + 1 + azar(s, 2)) % 3; F.z = n; F.m = muchos(s) ? (n + 1 + azar(s, 2)) % 3 + 1 : 0; F.q = (F.m ? 260 : 420) + azar(s, 120); for (const k of mesas(s)) { const t = tablasEn(s.esc, 0)[k]; ev.push({ t: 'mesa', n: k, x: (t[0] + t[1]) / 2, y: t[2] }); } }
    if (s.ft % 30 === 0) for (const k of mesas(s)) { const L = s.a.filter(f => vivo(f) && f.g === k + 2 && f.e !== 'baja'); if (L.length === 1) cobra(s, L[0], F.m ? -3 : -4, 'mesa', ev); }
    return s.ft >= D;
  },
  simpa(s, ev) {
    const F = s.fi, M = ESCENARIOS[s.esc].x * 100 - 13000; if (--F.sg <= 0) { F.m = (F.m + 1) % 3; F.sg = F.m === 1 ? 45 : F.m === 2 ? 80 + azar(s, 50) : 110 + azar(s, 170); F.b = s.n; ev.push({ t: 'camarero', n: F.m, x: 0, y: 8000 }); }
    for (const f of s.a) {
      if (!vivo(f) || f.e === 'baja') continue; if (f.g && f.x * -f.la > M) { f.la = -f.la; cobra(s, f, -10, 'simpa', ev); }
      if (F.m === 2 && s.n - F.b > 14 && f.cob < F.b && f.b & ~(BTN.DASH | BTN.D)) { f.cob = s.n; cobra(s, f, 15, 'pillado', ev); } // solo paga quien se mueve porque quiere: a quien le pegan, no
    }
    return s.ft >= prueba(s).dura;
  },
  agua(s, ev) {
    const F = s.fi, D = prueba(s).dura, prisa = Math.trunc(24 * s.ft / D); if (F.b < 0 || F.z < 0) { F.b = azar(s, 5) * 8; F.ul = azar(s, 2) ? 1 : -1; F.z = 0; F.q = 40; }
    if (F.m === 2) for (const f of s.a) if (vivo(f) && f.e !== 'baja' && f.inv <= 0 && F.z >> calle(f.x) & 1 && Math.abs(f.x) < CALLES * ANCHO / 2 && s.n - f.cob > 50) { f.cob = s.n; cobra(s, f, 10, 'agua', ev); suelta(s, f); entra(f, f.g ? 'tirado' : 'salto'); f.vx = f.g ? 420 * f.f : Math.trunc(f.vx); if (!f.g) f.vy = -900; }
    if (--F.q > 0) return s.ft >= D;
    if (F.m === 1) { F.m = 2; F.q = 20; ev.push({ t: 'agua', n: F.z, x: 0, y: 0 }); return false; }
    F.m = 0; const pinta = F.b >> 3, z = s.ft < D - 90 ? AGUA[pinta](s, F.b & 7, F.ul) : 0; F.z = z; if (!z) { F.b = (pinta + 1 + azar(s, 4)) % 5 * 8; F.ul = azar(s, 2) ? 1 : -1; F.q = 46 - prisa; return s.ft >= D; }
    F.b++; F.m = 1; F.q = pinta ? 74 - prisa : 40 - Math.trunc(prisa / 2); ev.push({ t: 'ojoagua', n: z, x: 0, y: 0 }); return false;
  },
  tragaperras(s, ev) {
    const F = s.fi, D = prueba(s).dura; if (F.m <= 0 && F.q <= 0) { const L = [-280, -100, 100, 280].filter(x => x !== F.z); F.z = L[azar(s, L.length)]; F.q = 48; F.m = 4 + 2 * dentro(s).length + azar(s, 5); F.b++; }
    if (F.q > 0) { if (--F.q === 0) ev.push({ t: 'maquina', x: F.z * 100, y: 0 }); return s.ft >= D; } const x = F.z * 100, echa = (k, vx, vy) => { const o = pone(s, k, x, 11000); Object.assign(o, { vx, vy }); if (k === 'barril') Object.assign(o, { on: 1, bo: 1, ro: 480 }); };
    for (const f of s.a) if (F.m > 0 && pegando(f, [x - 3000, x + 3000, 0, 12000])) {
      F.m--; const q = azar(s, 100), l = azar(s, 2) ? 1 : -1, k = q < 62 ? 'jarra' : q < 70 ? 'petaca' : 'barril'; ev.push({ t: 'premio', p: f.i, k, x, y: 9000 }); if (s.ob.length < 18) echa(k, l * (160 + azar(s, 420)), 900 + azar(s, 500));
      if (F.m <= 0) { for (let i = 0; i < 6; i++) echa(i ? 'jarra' : 'petaca', (i - 2.5) * 220 + azar(s, 80), 1000 + azar(s, 500)); F.q = 0; ev.push({ t: 'gordo', p: f.i, x, y: 8000 }); }
    }
    return s.ft >= D;
  },
};
// Un tic de prueba. Al acabar la última se cobra: gana quien menos debe
export function juega(s, ev) {
  for (const f of s.a) { f.ki = 0; f.tn = 0; f.pc = Math.min(f.pc, 250); } const L = dentro(s); if (L.length < 2) { acaba(s, L.length ? L[0].i : -1, ev); return; }
  if (JUEGA[prueba(s).k](s, ev)) { s.fase = 'corte'; s.ft = 0; s.fi.de = -1; s.ob = []; s.pr = []; for (const f of s.a) if (!f.ido && f.e !== 'ko' && f.e !== 'fuera' && (Math.abs(f.x) > ESCENARIOS[s.esc].x * 100 || f.y < 0)) Object.assign(f, { e: 'quieto', t: 0, m: null, x: Math.sign(f.x) * (ESCENARIOS[s.esc].x * 100 - 4000 - f.i * 2600), y: 0, vx: 0, vy: 0, g: 1, hs: 0, st: 0 }); /* a quien pille cayendo vuelve al tejado: que el recuento no enseñe el vacío */ ev.push({ t: 'corte', n: s.fi.i }); }
}
export function corta(s, ev) { if (s.ft < CORTE) return; if (++s.fi.i < RONDAS) { coloca(s); ev.push({ t: 'prueba', n: s.fi.i }); return; } s.fi.i--; for (const f of s.a) if (!f.ido && !vivo(f)) { entra(f, 'salto'); Object.assign(f, { x: 0, y: 26000, vx: 0, vy: 0, g: 0 }); } acaba(s, orden(s)[0].i, ev); }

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
    if (--m.esp > 0) return sal(m.anda); m.esp = 4 + Math.floor(rnd() * (F.q < 150 ? 5 : 22 - nivel * 5)); let h = hacia(c.x) ^ 3; const borde = f.x * (h === BTN.R ? 1 : -1) > X - 9000;
    if (borde || rnd() > listo + 0.25) h = hacia(c.x); m.anda = h; if (!aire && d < 9000 && rnd() < listo) return borde || rnd() < 0.4 ? toca(h | BTN.JUMP, 9) : toca(h | BTN.DASH, 2); if (aire && !f.sa && borde && f.vy < 200) return toca(h | BTN.JUMP, 6); return sal(h);
  }
  if (P === 'jarras') {
    const cae = s.ob.find(o => o.k === 'barril' && o.on && Math.abs(o.x - f.x) < 5500 && (o.q ? Math.abs(o.y - f.y) < 3000 : o.y > f.y && o.y - f.y < 26000)); if (cae && m.bar !== cae.id) { m.bar = cae.id; m.sab = rnd() < listo; }
    if (cae && m.sab) { if (cae.q) return aire ? sal(m.anda) : toca(BTN.JUMP, 8); return sal(Math.abs(f.x) > X - 7000 ? hacia(0) : hacia(cae.x) ^ 3); }
    if (--m.esp > 0) return sal(m.anda && s.ob.find(o => o.id === m.jar) && Math.abs(s.ob.find(o => o.id === m.jar).x - f.x) < 1500 ? 0 : m.anda); m.esp = 6 + Math.floor(rnd() * (26 - nivel * 7));
    const o = s.ob.filter(q => q.k !== 'barril' && q.y < 30000 && Math.abs(q.x) < X).sort((a, b) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y) * 0.5 - Math.abs(b.x - f.x) - Math.abs(b.y - f.y) * 0.5)[0]; m.jar = o?.id; if (!o) { m.anda = Math.abs(f.x) > 12000 ? hacia(0) : 0; return sal(m.anda); }
    m.anda = Math.abs(o.x - f.x) > 1500 ? hacia(o.x) : 0; if (!aire && o.y - f.y > 7000 && o.y - f.y < 17000 && Math.abs(o.x - f.x) < 7000 && rnd() < listo) return toca(m.anda | BTN.JUMP, 9); return sal(m.anda);
  }
  if (P === 'simpa') {
    if (F.m) { if (m.cam !== F.b) { m.cam = F.b; m.sab = rnd() < listo * 0.65 + 0.3 ? 0 : 1; } if (F.m === 2 && !m.sab || F.m === 2 && s.n - F.b > 30 || F.m === 1 && s.n - F.b > 38 - nivel * 8 && !m.sab) return sal(0); }
    const r = s.a.find(q => q !== f && vivo(q) && Math.abs(q.x - f.x) < 6000 && Math.abs(q.y - f.y) < 5000), h = f.la < 0 ? BTN.R : BTN.L; if (!F.m && r && rnd() < 0.012 * nivel) return toca(h | (rnd() < 0.5 ? BTN.ATK : BTN.PATADA)); if (!F.m && r && !aire && rnd() < 0.02) return toca(h | BTN.JUMP, 7); return sal(h);
  }
  if (P === 'mesa') {
    if (m.tan !== F.z * 9 + F.m || rnd() < 0.006) { m.tan = F.z * 9 + F.m; const T = tablasEn(s.esc, 0), va = k => Math.abs((T[k][0] + T[k][1]) / 2 - f.x) + 5000 * s.a.filter(q => q !== f && q.g === k + 2).length; m.mesa = mesas(s).sort((a, b) => va(a) - va(b))[0]; } const z = m.mesa, t = tablasEn(s.esc, 0)[z]; if (!t) return sal(0); const c = (t[0] + t[1]) / 2, w = (t[1] - t[0]) / 2, r = s.a.filter(q => q !== f && vivo(q) && q.inv <= 0 && Math.abs(q.x - f.x) < 7000 && Math.abs(q.y - f.y) < 6000)[0];
    if (f.g === z + 2) { if (r && rnd() < 0.06 + listo * 0.2) return toca(hacia(r.x) | (rnd() < 0.45 ? BTN.ATK : BTN.PATADA)); return sal(Math.abs(f.x - c) > w * 0.6 ? hacia(c) : 0); }
    if (aire) { if (f.y < t[2] + 1500 && f.vy < 0 && !f.sa) return toca(hacia(c) | BTN.JUMP, 9); if (r && rnd() < 0.03 * nivel) return toca(hacia(r.x) | BTN.PATADA); return sal(Math.abs(f.x - c) > w * 0.5 ? hacia(c) : 0); }
    if (r && rnd() < 0.01 * nivel) return toca(hacia(r.x) | BTN.ATK); if (f.g > 1 && f.y > t[2] + 2000) return toca(BTN.D, 8); if (--m.esp > 0) return sal(m.anda); m.esp = 6 + Math.floor(rnd() * (28 - nivel * 7)); m.anda = Math.abs(f.x - c) > w * 0.7 ? hacia(c) : 0; return Math.abs(f.x - c) < w + 5000 ? toca((Math.abs(f.x - c) > w * 0.5 ? hacia(c) : 0) | BTN.JUMP, 9) : sal(m.anda);
  }
  if (P === 'agua') {
    const c = calle(f.x), moja = n => F.m && F.z >> n & 1; if (F.m && m.cam !== F.b) { m.cam = F.b; m.des = s.n; m.sab = rnd() < listo + 0.08; m.tarda = 8 + Math.floor(rnd() * (34 - nivel * 8)); }
    if (moja(c) && m.sab && s.n - m.des > m.tarda) { let n = -1; for (let i = 0; i < CALLES; i++) if (!moja(i) && (n < 0 || Math.abs(i - c) < Math.abs(n - c))) n = i; if (n >= 0) { const x = (n - 2.5) * ANCHO; if (!aire && Math.abs(x - f.x) > 14000 && rnd() < 0.1) return toca(hacia(x) | BTN.DASH, 2); return sal(hacia(x)); } }
    const r = s.a.find(q => q !== f && vivo(q) && q.inv <= 0 && Math.abs(q.x - f.x) < 6500 && Math.abs(q.y - f.y) < 5000); if (r && !moja(c) && rnd() < (moja(calle(r.x)) ? 0.05 : 0.012) * nivel) return toca(hacia(r.x) | (rnd() < 0.6 ? BTN.ATK : BTN.PATADA));
    if (--m.esp > 0) { const n = calle(f.x + (m.anda === BTN.R ? 1 : -1) * 3500); return sal(m.sab !== false && moja(n) && !moja(c) ? 0 : m.anda); } m.esp = 14 + Math.floor(rnd() * 34); m.anda = Math.abs(f.x) > 30000 ? hacia(0) : rnd() < 0.45 ? 0 : rnd() < 0.5 ? BTN.L : BTN.R; return sal(m.anda);
  }
  if (P === 'tragaperras') {
    const b = s.ob.find(o => o.k === 'barril' && o.on && o.q && (f.x - o.x) * o.vx > 0 && Math.abs(o.x - f.x) < 9000 && Math.abs(o.y - f.y) < 3000); if (b) { if (m.bar !== b.id) { m.bar = b.id; m.sab = rnd() < listo; } if (m.sab && !aire) return toca(BTN.JUMP, 9); }
    if (--m.esp > 0) return sal(m.anda); m.esp = 4 + Math.floor(rnd() * (22 - nivel * 6)); const x = F.z * 100, dm = Math.abs(x - f.x), o = s.ob.filter(q => q.k !== 'barril' && q.y < f.y + 16000 && Math.abs(q.x) < X && Math.abs(q.x - f.x) < Math.max(9000, dm + 4000)).sort((a, z) => Math.abs(a.x - f.x) - Math.abs(z.x - f.x))[0];
    if (o && (o.q || rnd() < listo)) { m.anda = Math.abs(o.x - f.x) > 1500 ? hacia(o.x) : 0; if (!aire && o.q && o.y > f.y + 7000) return toca(m.anda | BTN.JUMP, 9); return sal(m.anda); }
    if (dm > 5500) { m.anda = hacia(x); if (!aire && dm > 16000 && rnd() < 0.06) return toca(m.anda | BTN.JUMP, 7); return sal(m.anda); } m.anda = 0; if (F.q > 0) return sal(dm < 4000 ? hacia(x) ^ 3 : 0); return toca((f.f === (x > f.x ? 1 : -1) ? 0 : hacia(x)) | (rnd() < 0.6 ? BTN.ATK : BTN.PATADA));
  }
  const z = s.ob.filter(o => o.bo && o.on && o.d !== f.i && (o.q ? (f.x - o.x) * o.vx > 0 : Math.abs(o.x - f.x) < 14000) && Math.abs(o.x - f.x) < 14000 && Math.abs(o.y - f.y) < 16000).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0];
  if (z) { if (m.bar !== z.id) { m.bar = z.id; m.sab = rnd() < listo ? (rnd() < 0.3 ? 2 : 1) : 0; } const l = Math.abs(z.x - f.x), v = Math.abs(z.vx); if (!aire && z.q && Math.abs(z.y - f.y) < 3000) { if (m.sab === 1 && l < 2500 + v * 9) return toca(BTN.JUMP, 9); if (m.sab === 2 && l < 4500 + v * 9) return toca(hacia(z.x) | BTN.ATK); } return sal(0); }
  if (--m.esp > 0) return sal(m.anda); m.esp = 10 + Math.floor(rnd() * 24); m.anda = Math.abs(f.x) > 16000 ? hacia(0) : rnd() < 0.6 ? 0 : rnd() < 0.5 ? BTN.L : BTN.R; return sal(m.anda);
}

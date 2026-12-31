// Lo que se mueve en el decorado: barcas y norias que llevan a quien va encima, chorros que lanzan hacia arriba y pistas de baile que dan calambre.
// Todo sale de s.rj, un reloj que no corre mientras el juego está parado por un súper: así se calcula igual en el servidor y en el navegador.
import { etapa } from './etapas.js';

const ent = Math.trunc, sg = Math.sign, DOS_PI = Math.PI * 2;
export const REBOTA = new Set(['toldo', 'sombrilla', 'tramp']);
let memo = {};
// Los pisos donde están ahora mismo. Se guarda el último cálculo porque se pregunta muchas veces por tic
// Alturas de la calle ancha (muelle, escalera, andamio): lo alto que está el suelo en un punto, en centésimas de px. Van pegadas a la pared, hasta hh hacia la pantalla.
// ra y rb: lo que mide la rampa de cada lado, o 0 si es un corte. mv: plataforma que espera abajo, sube, espera arriba y baja; n es el reloj de la etapa (s.rj)
export const SUBE = { baja: 5, abajo: 100, viaje: 90, arriba: 120 };
export function eleva(q, n) { const { abajo: a, viaje: v, arriba: b } = SUBE, t = (n + q.mv.fase) % (a + b + v * 2), A = SUBE.baja * 100, B = q.y * 100, k = t < a ? 0 : t < a + v ? t - a : t < a + v + b ? v : a + b + v * 2 - t; return A + Math.trunc((B - A) * k / v); }
export function alza(E, x, ho, n = 0) { let h = 0; for (const q of E.altos || []) { const a = q.x0 * 100, b = q.x1 * 100; if (ho > q.hh * 100 || x < a || x >= b) continue; const H = q.mv ? eleva(q, n) : q.y * 100; h = Math.max(h, Math.min(H, q.ra ? Math.trunc(H * (x - a) / (q.ra * 100)) : H, q.rb ? Math.trunc(H * (b - x) / (q.rb * 100)) : H)); } return h; }
export function ahora(s, n = s.rj) {
  const E = etapa(s.et); if ((E.hayMv ??= E.pisos.some(q => q.mv)) === false) return E.pisos; if (memo.E === E && memo.n === n) return memo.L; if (memo.E === E && memo.n1 === n) return memo.L1;
  const L = E.pisos.map(q => { if (!q.mv) return q; if (q.mv.lx !== undefined) return linea(q, n); const { ax, ay, per, fase } = q.mv, a = ((n + fase) % per) / per * DOS_PI, dx = Math.round(ax * 100 * Math.sin(a)) / 100, dy = Math.round(ay * 100 * Math.cos(a)) / 100; return { ...q, x0: q.x0 + dx, x1: q.x1 + dx, y: q.y + dy }; });
  memo = { E, n, L, n1: memo.E === E ? memo.n : undefined, L1: memo.L }; return L;
}
// Lo que pasa de largo: trenes, vagones y peldaños. Sale por un lado, recorre lx y ly y vuelve a empezar; entre a y b es lo que se ve. ox es dónde empezaría entero
function linea(q, n) { const { lx, ly, per, fase, sale = 0, a = -1e6, b = 1e6 } = q.mv, t = (n + fase) % per; if (t < sale) return { ...q, x0: -9e5, x1: -9e5, y: -9e5, ox: 0, t, fuera: 1 }; const u = (t - sale) / (per - sale), ox = q.x0 + lx * u; return { ...q, ox, x0: Math.max(ox, a), x1: Math.min(ox + q.x1 - q.x0, b), y: q.y + ly * u, t }; }
// Quien está de pie en algo que se mueve va con ello, también en los parones de golpe
export function arrastra(s) {
  const E = etapa(s.et); if (!E.pisos.some(q => q.mv)) return; const A = ahora(s, s.rj - 1), B = ahora(s, s.rj);
  E.pisos.forEach((q, i) => { if (!q.mv) return; const a = A[i], dx = Math.round(((B[i].ox ?? B[i].x0) - (a.ox ?? a.x0)) * 100); if (a.fuera || B[i].fuera || Math.abs(dx) > 3000) return; const y = Math.round(B[i].y * 100), va = (o, alto = 0) => { if (o.x >= a.x0 * 100 - 600 && o.x <= a.x1 * 100 + 600 && Math.abs(a.y * 100 + alto - o.y) < 200) { o.x += dx; o.y = y + alto; } };
    for (const p of s.a) if (p.gr) va(p); for (const e of s.en) if (e.gr) va(e); for (const c of s.cs) if (c.e === 1 || c.e === 4) va(c, c.e === 1 ? c.y - a.y * 100 : 0); for (const p of s.pr) if (p.k === 'charco' || p.q) va(p, p.y - a.y * 100); });
}

export const CHORRO = { ciclo: 210, avisa: 110, sube: 150 };
export const chorro = (s, q) => { const t = (s.rj + q.fase) % CHORRO.ciclo; return { t, avisa: t >= CHORRO.avisa && t < CHORRO.sube, on: t >= CHORRO.sube, k: t < CHORRO.sube ? 0 : Math.min(1, (t - CHORRO.sube) / 8, (CHORRO.ciclo - t) / 8) }; };
export function chorros(s, M) {
  for (const q of etapa(s.et).chorros) { const { t, on } = chorro(s, q); if (t === CHORRO.sube) M.ev({ t: 'chorro', x: q.x * 100, y: q.y * 100, k: q.fase }); if (!on) continue; const X = q.x * 100, Y = q.y * 100, H = Y + q.alto * 100, da = o => Math.abs(o.x - X) < 3200 && o.y > Y - 500 && o.y < H;
    for (const p of s.a) if (M.vivo(p) && !['golpe', 'tirado', 'levanta', 'vuela'].includes(p.e) && da(p)) { if (p.e !== 'salto') M.pasa(p, 'salto'); p.gr = 0; p.sa = 0; p.vy = Math.max(p.vy, 940); }
    for (const e of s.en) if (e.hp > 0 && !M.grande(e) && !M.quieto(e) && e.inv <= 0 && da(e)) { if (e.e !== 'vuela') M.pasa(e, 'vuela'); e.gr = 0; e.q = 0; e.vy = Math.max(e.vy, 860); } }
}

// Pista de baile: las baldosas pares y las impares se turnan. Parpadean y luego sueltan el calambre
export const LUZ = { turno: 100, avisa: 34, pega: 76, fin: 92 };
export const baldosa = (t, i) => { const v = Math.floor(t / LUZ.turno), q = t % LUZ.turno, mia = (v + i) % 2 === 0; return !mia ? 0 : q < LUZ.avisa ? 0 : q < LUZ.pega ? 1 : q < LUZ.fin ? 2 : 0; }; // 0 apagada, 1 avisa, 2 calambre
export function calambre(s, t, x, n, w, y, M, d = 85) { if (t % LUZ.turno === LUZ.pega) M.ev({ t: 'pista', x: (x + n * w / 2) * 100, y: y * 100, k: ent(t / LUZ.turno) }); for (const p of s.a) { if (!M.vivo(p) || p.inv > 0 || !p.gr || p.e === 'tirado' || Math.abs(p.y - y * 100) > 400) continue; const i = Math.floor((p.x / 100 - x) / w); if (i >= 0 && i < n && baldosa(t, i) === 2) M.recibe(s, p, { d, sale: 1, fijo: 1 }, -p.f, p.x, p.y + 2000); } }
export function luces(s, M) { for (const L of etapa(s.et).luces) calambre(s, s.rj, L.x, L.n, L.w, L.y, M); }

// El metro: el tren avisa, pasa y se lleva por delante a quien esté en la vía, también a los malos. Por el techo se puede ir montado
export const TREN = { avisa: 90, vel: 14, techo: 92 };
export const tren = (s, q) => { const { per, fase, sale } = q.mv, t = (s.rj + fase) % per; return { t, sale, avisa: t >= sale - TREN.avisa && t < sale, on: t >= sale, d: Math.sign(q.mv.lx) }; };
export function trenes(s, M) {
  const E = etapa(s.et); if ((E.hayTren ??= E.pisos.some(q => q.k === 'tren')) === false) return;
  E.pisos.forEach((q, i) => { if (q.k !== 'tren') return; const { t, sale, on, d } = tren(s, q), X = (q.mv.a + q.mv.b) * 50; if (t === sale - TREN.avisa) M.ev({ t: 'trenviene', x: X, y: 0, k: q.mv.a }); if (t === sale) M.ev({ t: 'tren', x: X, y: 0, k: q.mv.a, f: d }); if (!on) return;
    const P = ahora(s)[i], coge = o => o.x > P.x0 * 100 - 1600 && o.x < P.x1 * 100 + 1600 && o.y > -300 && o.y < P.y * 100 - 1300;
    if (s.fase === 'juega') for (const p of s.a) if (M.vivo(p) && p.inv <= 0 && p.e !== 'tirado' && coge(p) && M.recibe(s, p, { d: 150, sale: 1, fijo: 1 }, d, p.x, p.y + 4500) === 1) { p.vy = 1180; p.vx = 420 * d; p.gr = 0; p.inv = 40; }
    for (const e of s.en) if (e.hp > 0 && e.e !== 'muere' && e.inv <= 0 && coge(e)) { if (!M.jefe(e)) { M.sacude(s, e, 300, d, 0); continue; } e.hp = Math.max(1, e.hp - 260); e.inv = 60; M.pasa(e, 'mareo'); e.st = 200; e.vx = 0; M.ev({ t: 'atropella', e: e.id, x: e.x, y: e.y + 6000 }); }
  });
}
// Láseres de la cámara acorazada: parpadean, se encienden un rato y se apagan. Fríen a quien los cruza, sea quien sea
export const LASER = { ciclo: 240, avisa: 116, on: 156, alto: 200 };
export const laser = (s, q) => { const t = (s.rj + q.fase) % LASER.ciclo; return { t, avisa: t >= LASER.avisa && t < LASER.on, on: t >= LASER.on }; };
export function laseres(s, M) {
  for (const q of etapa(s.et).laseres) { const { t, on } = laser(s, q), X = q.x * 100, da = o => Math.abs(o.x - X) < 1700 && o.y < LASER.alto * 100; if (t === LASER.on) M.ev({ t: 'laser', x: X, y: 0, k: q.fase }); if (!on) continue;
    if (s.fase === 'juega') for (const p of s.a) if (M.vivo(p) && p.inv <= 0 && p.e !== 'tirado' && da(p)) { M.recibe(s, p, { d: 85, sale: 1, fijo: 1 }, sg(p.x - X) || (p.vx > 0 ? -1 : 1), p.x, p.y + 5000); M.ev({ t: 'frie', x: X, y: p.y + 5000, k: p.pid }); }
    for (const e of s.en) if (e.hp > 0 && e.e !== 'muere' && e.inv <= 0 && !M.jefe(e) && !M.quieto(e) && da(e)) { M.sacude(s, e, 170, sg(e.vx) || sg(e.x - X) || 1, 0); M.ev({ t: 'frie', x: X, y: e.y + 4000, k: 100 + e.id }); } }
}
// Señales que cuelgan del techo: agachado se pasa por debajo
export function vigas(s, M) { for (const q of etapa(s.et).vigas) for (const p of s.a) if (M.vivo(p) && p.inv <= 0 && p.e !== 'tirado' && Math.abs(p.x - q.x * 100) < 1300) { const B = M.cuerpo(p); if (B[3] > q.y * 100 && B[2] < q.y * 100 + 4000) { M.recibe(s, p, { d: 60, fijo: 1 }, -1, p.x, q.y * 100); M.ev({ t: 'coscorron', p: p.pid, x: p.x, y: q.y * 100 }); } } }

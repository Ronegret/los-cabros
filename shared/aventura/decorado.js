// Lo que se mueve en el decorado: barcas y norias que llevan a quien va encima, chorros que lanzan hacia arriba y pistas de baile que dan calambre.
// Todo sale de s.rj, un reloj que no corre mientras el juego está parado por un súper: así se calcula igual en el servidor y en el navegador.
import { etapa } from './etapas.js';

const ent = Math.trunc, DOS_PI = Math.PI * 2;
export const REBOTA = new Set(['toldo', 'sombrilla', 'tramp']);
let memo = {};
// Los pisos donde están ahora mismo. Se guarda el último cálculo porque se pregunta muchas veces por tic
export function ahora(s, n = s.rj) {
  const E = etapa(s.et); if ((E.hayMv ??= E.pisos.some(q => q.mv)) === false) return E.pisos; if (memo.E === E && memo.n === n) return memo.L; if (memo.E === E && memo.n1 === n) return memo.L1;
  const L = E.pisos.map(q => { if (!q.mv) return q; const { ax, ay, per, fase } = q.mv, a = ((n + fase) % per) / per * DOS_PI, dx = Math.round(ax * 100 * Math.sin(a)) / 100, dy = Math.round(ay * 100 * Math.cos(a)) / 100; return { ...q, x0: q.x0 + dx, x1: q.x1 + dx, y: q.y + dy }; });
  memo = { E, n, L, n1: memo.E === E ? memo.n : undefined, L1: memo.L }; return L;
}
// Quien está de pie en algo que se mueve va con ello, también en los parones de golpe
export function arrastra(s) {
  const E = etapa(s.et); if (!E.pisos.some(q => q.mv)) return; const A = ahora(s, s.rj - 1), B = ahora(s, s.rj);
  E.pisos.forEach((q, i) => { if (!q.mv) return; const a = A[i], dx = Math.round((B[i].x0 - a.x0) * 100), y = Math.round(B[i].y * 100), va = (o, alto = 0) => { if (o.x >= a.x0 * 100 - 600 && o.x <= a.x1 * 100 + 600 && Math.abs(a.y * 100 + alto - o.y) < 200) { o.x += dx; o.y = y + alto; } };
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

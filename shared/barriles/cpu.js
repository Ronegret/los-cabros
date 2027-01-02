// La máquina en Barrilazo: compañera o rival. Huye de las explosiones, rompe cajas, va a por los malos y rescata.
import { BTN } from '../config.js';
import { ANCHO, ALTO, en, libre, zona, tren, TREN, VELOZ, MECHA, LENTA } from './motor.js';

const DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]], TECLA = [BTN.R, BTN.L, BTN.D, BTN.U], cel = v => Math.floor(v / 1000), N = ANCHO * ALTO;
// Tics que faltan para que arda cada casilla (0: arde ya, 999: a salvo)
function peligro(s, mas) {
  const P = Array(N).fill(999), L = [...s.ba, ...(mas ? [mas] : [])], T = L.map(b => b.t), cruz = b => { const x = cel(b.x), y = cel(b.y), C = [en(x, y)]; for (const [dx, dy] of DIR) for (let k = 1; k <= b.a; k++) { const a = x + dx * k, c = y + dy * k; if (a < 0 || c < 0 || a >= ANCHO || c >= ALTO || s.g[en(a, c)]) break; C.push(en(a, c)); } return C; }, Z = L.map(cruz);
  for (let v = 0; v < 2; v++) L.forEach((b, i) => L.forEach((o, j) => { if (T[i] < T[j] && Z[i].includes(en(cel(o.x), cel(o.y)))) T[j] = T[i]; }));
  Z.forEach((C, i) => C.forEach(c => { P[c] = Math.min(P[c], T[i]); })); for (const q of s.fu) P[q.c] = 0; const V = tren(s); if (V) for (let x = 0; x < ANCHO; x++) P[en(x, TREN.fila)] = Math.min(P[en(x, TREN.fila)], V.falta); if (s.zo) for (const c of s.zo.c) P[c] = Math.min(P[c], s.zo.t);
  for (const e of s.en) { const x = cel(e.x), y = cel(e.y); P[en(x, y)] = 0; if (e.e === 'avisa') for (const [c] of zona(s, e)) P[c] = Math.min(P[c], Math.max(1, 54 - e.t)); for (const [dx, dy] of DIR) if (x + dx >= 0 && y + dy >= 0 && x + dx < ANCHO && y + dy < ALTO) P[en(x + dx, y + dy)] = Math.min(P[en(x + dx, y + dy)], 12); } return P;
}
// Camino más corto a una casilla que cumpla; devuelve [primera dirección, pasos] o null
function busca(s, x, y, P, vale, tic) {
  const V = new Set([en(x, y)]), Q = [[x, y, -1, 0]];
  for (let i = 0; i < Q.length; i++) { const [a, b, d, n] = Q[i]; if (vale(a, b, n)) return [d, n]; for (let k = 0; k < 4; k++) { const c = a + DIR[k][0], e = b + DIR[k][1]; if (!libre(s, c, e) || V.has(en(c, e))) continue; const t = P[en(c, e)], llega = (n + 1) * tic; if (t < 999 && llega > t - 14 && llega < t + 40) continue; V.add(en(c, e)); Q.push([c, e, d < 0 ? k : d, n + 1]); } } return null;
}
export const mente = semilla => ({ r: semilla * 7919 + 1, b: 0, t: 0 });
export function piensa(s, pid, m, nivel = 2) {
  const f = s.a.find(p => p.pid === pid); if (!f || f.e !== 'pie' || s.fase !== 'juega') return 0; if (--m.t > 0) return m.b & 15;
  const dado = n => { m.r = (m.r * 1103515245 + 12345) % 2147483648; return Math.floor(m.r / 65536) % n; };
  const x = cel(f.x), y = cel(f.y), P = peligro(s), tic = Math.ceil(1000 / VELOZ(f)), a = P[en(x, y)], salvo = (c, e) => P[en(c, e)] >= 999; m.t = 2; const va = q => (m.b = q && q[0] >= 0 ? TECLA[q[0]] : 0);
  if (a < 999) return va(busca(s, x, y, P, salvo, tic) || [dado(4)]);
  if (s.t > 3600 && dado(50) === 0) { const L = [0, 1, 2, 3].filter(k => libre(s, x + DIR[k][0], y + DIR[k][1]) && salvo(x + DIR[k][0], y + DIR[k][1])); if (L.length) { m.t = tic * 2; return va([L[dado(L.length)]]); } } // si se alarga, prueba por otro lado
  const caido = s.vs !== 1 && s.a.filter(p => p.e === 'caido' && (!s.vs || p.eq === f.eq)).map(p => [cel(p.x), cel(p.y)]), j = caido?.length && busca(s, x, y, P, (c, e) => salvo(c, e) && caido.some(([u, v]) => Math.abs(u - c) + Math.abs(v - e) <= 1), tic); if (j) return va(j);
  const po = busca(s, x, y, P, (c, e, n) => n < 8 && s.po.some(q => q.c === en(c, e) && q.k !== 'resaca'), tic); if (po) return va(po);
  const sal = !s.vs && s.pu?.v ? s.pu.c : -1; if (s.pu?.ab) { const q = busca(s, x, y, P, (c, e) => en(c, e) === sal, tic); if (q) return va(q); }
  const presas = s.vs ? s.a.filter(p => p.eq !== f.eq && p.e === 'pie') : s.en, quedan = s.ba.filter(q => q.p === pid).length < f.max;
  // Qué se gana poniendo un barril en esa casilla
  const gana = (c, e) => { if (en(c, e) === sal) return 0; let v = 0; for (const [dx, dy] of DIR) for (let k = 1; k <= f.alc; k++) { const u = c + dx * k, w = e + dy * k; if (u < 0 || w < 0 || u >= ANCHO || w >= ALTO || s.g[en(u, w)] === 1) break; if (en(u, w) === sal) return 0; if (s.g[en(u, w)] >= 2) { v++; break; } if (presas.some(p => cel(p.x) === u && cel(p.y) === w)) v += 3; } return v; };
  if (quedan && gana(x, y) > 0 && dado(100) < [0, 25, 55, 80, 100][nivel]) { const Q = peligro(s, { x: f.x, y: f.y, a: f.alc, t: f.ma > 0 ? LENTA : MECHA }), huye = busca(s, x, y, Q, (c, e) => Q[en(c, e)] >= 999, tic); if (huye && huye[1] * tic < 110 && !(s.vs !== 1 && dado(4) && s.a.some(p => p.pid !== pid && p.eq !== undefined && (!s.vs || p.eq === f.eq) && p.e === 'pie' && Math.abs(p.x - f.x) + Math.abs(p.y - f.y) < 1600))) { m.b = 0; m.t = 1; return BTN.ATK; } }
  if (quedan) { const q = busca(s, x, y, P, (c, e, n) => n > 0 && gana(c, e) > 0 && salvo(c, e), tic); if (q) return va(q); }
  // Nada que hacer desde aquí: a acercarse a un malo o a dar una vuelta
  const L = [0, 1, 2, 3].filter(k => libre(s, x + DIR[k][0], y + DIR[k][1]) && salvo(x + DIR[k][0], y + DIR[k][1])); if (!L.length || dado(3) === 0) return va(null); m.t = tic; return va([L[dado(L.length)]]);
}

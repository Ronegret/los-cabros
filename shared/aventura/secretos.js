// Los cuatro que no están presos de ningún jefe: cada uno espera fuera del camino, con su propio juego. No hace falta para pasar de etapa.
// Todo cabe en cuatro números que viajan con la partida: se (0 dormido, 1 jugando, 2 libre), sp (lo que lleváis), sr (lo que haya que recordar) y su (tiempo).
import { BTN } from '../config.js';
import { CABROS } from './cabros.js';
import { ENEMIGOS } from './enemigos.js';
import { etapa } from './etapas.js';

const ent = Math.trunc, CERCA = 26000;
export const NOTA = 40, RONDAS = [3, 4]; // tics por campanada y cuántas en cada ronda
export const PASO = { ciclo: 130, ve: 34, fin: 112, pide: 5 }, PASOS = ['salta', 'agacha', 'pega'];
export const SUENO = { baja: 4, base: 700, cada: 260 };
export const secreto = s => etapa(s.et).sec;
export const melodia = s => { const L = [], n = RONDAS[Math.min(RONDAS.length - 1, s.sp >> 3)]; let r = s.sr; for (let i = 0; i < n; i++) { L.push(r % 3); r = ent(r / 3); } return L; };
export const ensena = s => melodia(s).length * NOTA + 12; // hasta aquí suena; después os toca
export const lechugas = s => { let n = 0; for (let m = s.sr; m; m >>= 1) n += m & 1; return n; };
export const sueno = s => SUENO.base + SUENO.cada * (Math.max(1, s.a.length) - 1);
export const toca = s => PASOS[ent(s.sr / 1024) % 3]; // el paso que pide Polonio; por debajo de 1024, quién lo ha hecho ya
const libres = (s, q) => !s.en.some(e => e.hp > 0 && !ENEMIGOS[e.k].quieto && Math.abs(e.x - q.x * 100) < CERCA && Math.abs(e.y - q.y * 100) < 9000);
const ahi = (s, q, w, M) => s.a.filter(p => M.vivo(p) && Math.abs(p.x - q.x * 100) < w && p.y > q.y * 100 - 1500 && p.y < q.y * 100 + 24000);
const pega = p => { const g = p.e === 'golpe' && CABROS[p.c].golpes[p.m]; return g && g.gs?.length && p.hs <= 0 && p.t === g.i ? g : null; };
const libra = (s, q, M) => { s.se = 2; for (const p of s.a) if (M.vivo(p)) { p.ki = Math.min(10000, p.ki + 4000); p.hp = Math.min(CABROS[p.c].vida, p.hp + 200); } M.ev({ t: 'amigo', k: q.c, x: q.x * 100, y: q.y * 100 }); };
const SEC = {
  // Migue toca una melodía con tres campanas y hay que repetirla a golpes
  campanas(s, q, M) {
    const G = ahi(s, q, 27000, M); if (!G.length || !libres(s, q)) { s.su = 0; return; } if (!s.se) { s.se = 1; s.su = 0; s.sr = M.azar(s, 81); M.ev({ t: 'escucha', x: q.x * 100, y: q.y * 100 }); }
    const L = melodia(s), fin = ensena(s), i = s.sp & 7; if (s.su < fin && s.su % NOTA === 10 && s.su < L.length * NOTA) { const k = L[ent(s.su / NOTA)]; M.ev({ t: 'nota', k, n: ent(s.su / NOTA), x: q.o[k] * 100, y: q.y * 100 }); }
    s.su++; if (s.su > fin + 420) { s.su = 0; s.sp &= ~7; return; }
    for (const p of G) { if (!pega(p) || p.y > q.y * 100 + 7000) continue; const x = p.x + p.f * 3600, k = q.o.map(o => Math.abs(o * 100 - x)), j = k.indexOf(Math.min(...k)); if (k[j] > 4600 || s.su <= fin) continue;
      const bien = L[i] === j; M.ev({ t: 'campana', k: j, n: bien ? 1 : 0, i, x: q.o[j] * 100, y: q.y * 100 }); if (!bien) { s.su = 0; s.sp &= ~7; return; }
      s.su = fin + 1; s.sp++; if ((s.sp & 7) < L.length) return; s.sp = ((s.sp >> 3) + 1) << 3; if (s.sp >> 3 >= RONDAS.length) return libra(s, q, M); s.sr = M.azar(s, 81); s.su = -40; M.ev({ t: 'ronda', x: q.x * 100, y: q.y * 100 }); return; }
  },
  // El Vegano se ha quedado helado entre jamones: cinco lechugas repartidas por la etapa y entra en calor
  lechugas(s, q, M) {
    q.o.forEach(([x, y], i) => { if (s.sr & (1 << i)) return; const p = s.a.find(p => M.vivo(p) && Math.abs(p.x - x * 100) < 3600 && y * 100 > p.y - 1500 && y * 100 < p.y + 10500); if (!p) return; s.sr |= 1 << i; s.se = 1; s.sp = lechugas(s); p.hp = Math.min(CABROS[p.c].vida, p.hp + 100); M.ev({ t: 'lechuga', p: p.pid, k: i, n: s.sp, x: x * 100, y: y * 100 }); });
    if (s.sp >= q.o.length && ahi(s, q, 9000, M).length) libra(s, q, M);
  },
  // Peter duerme la siesta: con ruido se despierta. Cuantos más golpes seguidos, antes
  siesta(s, q, M) {
    const G = ahi(s, q, 24000, M), T = sueno(s), a = s.sp; let r = 0; for (const p of G) { const g = pega(p); if (g) r += 55 + 30 * (g.gs.at(-1).peso || 0); if (p.e === 'golpe' && p.m === 'burla' && p.t === 30) r += 160; if (p.e === 'aterriza' && p.t === 1) r += 25; }
    if (r) s.se = 1; s.sp = Math.max(0, s.sp + r - (s.n % 2 ? SUENO.baja : 0)); if (s.sp >= T) return libra(s, q, M); for (const k of [1, 2]) if (a < T * k / 3 && s.sp >= T * k / 3) M.ev({ t: 'ronca', k, x: q.x * 100, y: q.y * 100 });
  },
  // Polonio enseña bachata: salta, agáchate o pega cuando él lo haga
  pasos(s, q, M) {
    const G = ahi(s, q, 21000, M); if (!G.length || !libres(s, q)) { s.su = 0; return; } if (!s.se) { s.se = 1; s.su = 0; }
    if (s.su === 0) { const v = (ent(s.sr / 1024) + 1 + M.azar(s, 2)) % 3; s.sr = v * 1024; M.ev({ t: 'pide', k: PASOS[v], n: s.sp, x: q.x * 100, y: q.y * 100 }); }
    s.su++; const k = toca(s); if (s.su > PASO.ve && s.su < PASO.fin) for (const p of G) { const m = 1 << (p.pid % 10); if (s.sr & m) continue; if (k === 'salta' ? p.e === 'salto' && p.vy > 0 && p.t < 6 : k === 'agacha' ? p.e === 'cubre' && p.t > 3 : pega(p)) { s.sr |= m; M.ev({ t: 'clavado', p: p.pid, x: p.x, y: p.y }); } }
    if (s.su < PASO.ciclo) return; s.su = 0; let n = 0; for (let m = s.sr & 1023; m; m >>= 1) n += m & 1; if (!n) { M.ev({ t: 'pisoton', x: q.x * 100, y: q.y * 100 }); return; } s.sp += n > 1 && n >= G.length ? 2 : 1; if (s.sp >= PASO.pide) libra(s, q, M);
  },
};
export function busca(s, M) { const q = secreto(s); if (q && s.se < 2) SEC[q.k](s, q, M); }
// La máquina echa una mano si su persona se ha puesto a ello: baila a la vez y hace ruido, pero las campanas se las deja
export function ayudaSecreto(s, f, guia) {
  const q = secreto(s); if (!q || s.se !== 1 || !['siesta', 'pasos'].includes(q.k) || Math.abs(f.x - q.x * 100) > 17000 || Math.abs(f.y - q.y * 100) > 2000 && f.gr || Math.abs(guia.x - q.x * 100) > 17000 || !libres(s, q)) return null;
  const j = (f.pid % 3) * 7; if (q.k === 'siesta') return s.n % 40 === j ? BTN.ATK : 0; if (s.su < PASO.ve + 14 + j || s.su > PASO.ve + 34 + j) return 0;
  return { salta: s.n % 5 < 3 ? BTN.JUMP : 0, agacha: BTN.D, pega: s.n % 5 < 3 ? BTN.ATK : 0 }[toca(s)];
}

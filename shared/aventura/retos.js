// Encargos: emboscadas en las que no vale con tumbar a todos. Cada etapa tiene el suyo y se nota más cuantos más seáis.
// s.rt es lo que lleváis hecho y s.rq lo que haga falta recordar. Mientras no esté cumplido siguen llegando refuerzos, sacados de las olas de la zona.
import { ahora } from './decorado.js';

const ent = Math.trunc;
export const ENCARGOS = {
  megafonos: { titulo: '¡CALLA LOS MEGÁFONOS!', txt: 'Megáfonos', corto: 'Romper los megáfonos', pide: z => z.reto.xs.length },
  camion: { titulo: '¡CARGA EL CAMIÓN!', txt: 'Bultos', corto: 'Cargar el camión', pide: (z, n) => 4 + n * 2 },
  marea: { titulo: '¡QUE SUBE LA MAREA!', txt: 'Olas aguantadas', corto: 'Aguantar la marea', pide: () => 4 },
  baile: { titulo: '¡CONCURSO DE BAILE!', txt: 'Pasos', corto: 'Ganar el concurso de baile', pide: (z, n) => 9 + n * 4 },
};
export const pide = (s, z) => ENCARGOS[z.reto.k].pide(z, Math.max(1, s.a.length));
// La marea: avisa, sube, se queda y baja
export const MAREA = { ciclo: 330, avisa: 90, sube: 190, tope: 210, baja: 290, alto: 46 };
export const marea = s => { const t = s.rj - s.rq; if (t < 0) return { t: 0, h: 0 }; const q = t % MAREA.ciclo; return { t: q, avisa: q >= MAREA.avisa && q < MAREA.sube, h: q < MAREA.sube ? 0 : q < MAREA.tope ? (q - MAREA.sube) / (MAREA.tope - MAREA.sube) : q < MAREA.baja ? 1 : Math.max(0, 1 - (q - MAREA.baja) / (MAREA.ciclo - MAREA.baja)) }; };
// El baile: en cada compás se encienden tantas baldosas doradas como cabros. Quien esté encima al final del compás suma; bailando (burla), el doble
export const BAILE = { compas: 130, n: 7 };
export function doradas(s) { const t = s.rj - s.rq, v = Math.max(0, ent(t / BAILE.compas)), q = Math.max(1, Math.min(4, s.a.filter(p => p.hp > 0).length)), L = []; for (let i = 0; i < q; i++) { let x = (v * 3 + i * 2 + (v >> 1)) % BAILE.n; while (L.includes(x)) x = (x + 1) % BAILE.n; L.push(x); } return { v, q: t < 0 ? 0 : t % BAILE.compas, L }; }
export const baldosaDe = (z, x) => Math.floor((x / 100 - z.x0) / ((z.x1 - z.x0) / BAILE.n));

const RETO = {
  megafonos: {
    empieza(s, z, M) { for (const [i, [x, y]] of z.reto.xs.entries()) M.nace(s, 'megafono', x, y, i % 2 ? 1 : -1, 1); },
    paso(s, z, M) { // cada uno grita por turnos: la onda se salta, y avisa hinchándose
      s.en.filter(e => e.k === 'megafono' && e.hp > 0).forEach(e => { e.t = (s.rj + e.id * 70) % 210; if (e.t === 0) { for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 2600, 1400, q * 400, 0); M.ev({ t: 'megafono', x: e.x, y: e.y + 3000 }); } }); s.rt = z.reto.xs.length - s.en.filter(e => e.k === 'megafono' && e.hp > 0).length; },
  },
  camion: { // se lleva en la mano hasta la caja o se tira desde lejos
    empieza() {},
    paso(s, z, M) {
      const X = z.reto.x * 100, dentro = c => Math.abs(c.x - X) < 9500 && c.y < 16000;
      for (const c of s.cs) if (!c.fin && (c.e === 3 && dentro(c) || c.e < 2 && c.y > 10000 && Math.abs(c.x - X) < 17000 || c.e === 2 && Math.abs(c.x - X) < 8200)) { const p = s.a.find(q => q.pid === c.p); c.fin = 1; if (p) { p.ob = 0; p.ki = Math.min(10000, p.ki + 700); } s.rt++; M.ev({ t: 'carga', p: c.p, x: c.x, y: c.y, n: s.rt }); }
      if (s.cs.some(c => c.fin)) s.cs = s.cs.filter(c => !c.fin);
      if (s.rj % 90 === 0 && s.cs.filter(c => c.x > z.x0 * 100 && c.x < z.x1 * 100).length < 1 + Math.min(3, s.a.length)) M.cae(s, ['barril', 'vino', 'barril', 'sorpresa'][M.azar(s, 4)], z.x0 * 100 + 6000 + M.azar(s, z.reto.x - z.x0 - 260) * 100, 34000);
    },
  },
  marea: { // hay que estar subido a algo cuando llega el agua. También se lleva a los malos
    empieza(s) { s.rq = s.rj; },
    paso(s, z, M) {
      const { t, h } = marea(s), Y = h * MAREA.alto * 100; if (t === MAREA.avisa) M.ev({ t: 'mareaviene', k: s.rt }); if (t === MAREA.sube) M.ev({ t: 'marea', k: s.rt });
      if (h > 0.5) { for (const p of s.a) if (M.vivo(p) && p.inv <= 0 && p.y < Y - 1400 && p.e !== 'tirado') M.recibe(s, p, { d: 110, sale: 1, fijo: 1 }, -1, p.x, p.y + 3000); for (const e of s.en) if (e.hp > 0 && e.inv <= 0 && e.y < Y - 1400) M.sacude(s, e, 160, -1, 0); }
      if (t === MAREA.ciclo - 1) s.rt++;
    },
  },
  baile: {
    empieza(s) { s.rq = s.rj; },
    paso(s, z, M) {
      const { q, L } = doradas(s); if (q !== BAILE.compas - 1) return; let n = 0; const ya = new Set();
      for (const p of s.a) { const i = baldosaDe(z, p.x); if (!M.vivo(p) || !p.gr || p.y > 400 || !L.includes(i) || ya.has(i)) continue; ya.add(i); const v = p.e === 'golpe' && p.m === 'burla' ? 2 : 1; n += v; p.ki = Math.min(10000, p.ki + 500 * v); M.ev({ t: 'paso', p: p.pid, x: p.x, y: p.y, n: v }); }
      if (n) s.rt += n; M.ev({ t: 'compas', k: n });
    },
  },
};
// Lleva el encargo de la zona. Devuelve verdadero cuando está cumplido
export function encargo(s, z, M) {
  const R = RETO[z.reto.k], n = s.a.length;
  if (s.ze > 0) { if (--s.ze === 0) { s.ze = -1; s.rt = 0; s.rq = 0; R.empieza(s, z, M); } return false; }
  R.paso(s, z, M); if (s.rt >= pide(s, z)) return true;
  const O = z.olas.flat(); if (s.rj % 80 === 0 && s.en.filter(e => e.z && e.hp > 0 && !M.poste(e)).length < 1 + Math.min(4, n)) { M.refuerzo(s, z, O[s.ol % O.length], 0); s.ol++; } return false;
}
// Adónde tiene que ir un cabro de la máquina para ayudar con el encargo
export function ayuda(s, z, f) {
  switch (z.reto.k) {
    case 'camion': { if (f.ob) return { x: z.reto.x * 100, ya: 1 }; const c = s.cs.filter(c => c.e === 1 && !s.a.some(p => p !== f && Math.abs(p.x - c.x) < Math.abs(f.x - c.x))).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; return c ? { x: c.x, coge: 1 } : null; }
    case 'marea': { const { t } = marea(s); if (t < MAREA.avisa - 20 || t > MAREA.baja) return null; const L = ahora(s).filter(q => q.k === 'sombrilla' && q.x0 > z.x0 && q.x1 < z.x1).sort((a, b) => Math.abs((a.x0 + a.x1) * 50 - f.x) - Math.abs((b.x0 + b.x1) * 50 - f.x)), q = L[(f.pid - 1) % L.length] || L[0]; return q ? { x: (q.x0 + q.x1) * 50, y: q.y * 100, ya: 1 } : null; }
    case 'baile': { const { L } = doradas(s), i = L[(f.pid - 1) % L.length], w = (z.x1 - z.x0) / BAILE.n; return { x: (z.x0 + (i + 0.5) * w) * 100, ya: 1, baila: 1 }; }
    default: return null;
  }
}

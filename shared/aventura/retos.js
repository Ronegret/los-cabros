// Encargos: emboscadas en las que no vale con tumbar a todos. Cada etapa tiene el suyo y se nota más cuantos más seáis.
// s.rt es lo que lleváis hecho y s.rq lo que haga falta recordar. Mientras no esté cumplido siguen llegando refuerzos, sacados de las olas de la zona.
import { ahora } from './decorado.js';

const ent = Math.trunc;
export const ENCARGOS = {
  megafonos: { titulo: '¡CALLA LOS MEGÁFONOS!', txt: 'Megáfonos', corto: 'Romper los megáfonos', pide: z => z.reto.xs.length },
  camion: { titulo: '¡CARGA EL CAMIÓN!', txt: 'Bultos', corto: 'Cargar el camión', pide: (z, n) => 4 + n * 2 },
  marea: { titulo: '¡QUE SUBE LA MAREA!', txt: 'Olas aguantadas', corto: 'Aguantar la marea', pide: () => 4 },
  empuja: { titulo: '¡EMPUJAD EL VAGÓN!', txt: 'Empujón', corto: 'Empujar el vagón averiado', pide: () => 10 },
  peso: { titulo: '¡SOBREPESO!', txt: 'Planta', corto: 'Subir en el montacargas', pide: () => 10 },
  baile: { titulo: '¡CONCURSO DE BAILE!', txt: 'Pasos', corto: 'Ganar el concurso de baile', pide: (z, n) => 9 + n * 4 },
};
export const PISO = 105; // tics por planta
export const pide = (s, z) => ENCARGOS[z.reto.k].pide(z, Math.max(1, s.a.length));
// La marea: avisa, sube, se queda y baja
export const MAREA = { ciclo: 330, avisa: 90, sube: 190, tope: 210, baja: 290, alto: 46 };
export const marea = s => { const t = s.rj - s.rq; if (t < 0) return { t: 0, h: 0 }; const q = t % MAREA.ciclo; return { t: q, avisa: q >= MAREA.avisa && q < MAREA.sube, h: q < MAREA.sube ? 0 : q < MAREA.tope ? (q - MAREA.sube) / (MAREA.tope - MAREA.sube) : q < MAREA.baja ? 1 : Math.max(0, 1 - (q - MAREA.baja) / (MAREA.ciclo - MAREA.baja)) }; };
// El baile: en cada compás se encienden tantas baldosas doradas como cabros. Quien esté encima al final del compás suma; bailando (burla), el doble
export const BAILE = { compas: 130, n: 7 };
export function doradas(s) { const t = s.rj - s.rq, v = Math.max(0, ent(t / BAILE.compas)), q = Math.max(1, Math.min(4, s.a.filter(p => p.hp > 0).length)), L = []; for (let i = 0; i < q; i++) { let x = (v * 3 + i * 2 + (v >> 1)) % BAILE.n; while (L.includes(x)) x = (x + 1) % BAILE.n; L.push(x); } return { v, q: t < 0 ? 0 : t % BAILE.compas, L }; }
export const baldosaDe = (z, x) => Math.floor((x / 100 - z.x0) / ((z.x1 - z.x0) / BAILE.n));

// El vagón averiado: avanza si alguien empuja por detrás, más rápido cuantos más; quien se ponga delante lo frena, y si nadie empuja se va hacia atrás
export const VAGON = { largo: 170 };
export const vagon = (s, z) => { const x = z.reto.a * 100 + s.rq; return { x, d: x + VAGON.largo * 100, frena: s.en.filter(e => e.z && e.hp > 0 && e.y < 3000 && !['vuela', 'tirado', 'muere'].includes(e.e) && e.x > x + VAGON.largo * 100 - 2500 && e.x < x + VAGON.largo * 100 + 6500), empuja: s.a.filter(p => p.hp > 0 && p.gr && p.y < 400 && ['anda', 'corre', 'dash'].includes(p.e) && p.b & 2 && p.x > x - 5000 && p.x < x + 1500) }; };
// El montacargas: solo sube si no va cargado de más. Los grandes pesan por tres; de un buen golpe salen por la puerta
export const peso = (s, z) => { const n = s.en.filter(e => e.z && e.hp > 0 && !['vuela', 'muere'].includes(e.e) && !M_LIGERO.has(e.k)).reduce((a, e) => a + (GORDO.has(e.k) ? 3 : 1), 0), tope = 2 + Math.floor(s.a.length / 3); return { n, tope, pasa: n > tope }; };
const M_LIGERO = new Set(['dron']), GORDO = new Set(['hucha', 'corbata']);
const RETO = {
  peso: {
    empieza() {},
    paso(s, z, M) { const P = peso(s, z); if (P.pasa) { if (s.rj % 60 === 0) M.ev({ t: 'sobrepeso', x: (z.x0 + z.x1) * 50, y: 0, k: s.rj / 60 }); return; } if (++s.rq >= PISO) { s.rq = 0; s.rt++; M.ev({ t: 'planta10', n: s.rt }); } },
  },
  empuja: {
    empieza() {},
    paso(s, z, M) { const V = vagon(s, z), n = V.empuja.length, L = (z.reto.b - z.reto.a) * 100, N = s.a.filter(p => p.hp > 0).length || 1, v = n ? Math.max(20, (N < 2 ? 95 : ent(75 * Math.sqrt(n / N))) - V.frena.length * 30) : -15; for (const p of V.empuja) p.x = Math.min(p.x, V.x - 1300); s.rq = Math.max(ent(s.rt * L / 10), Math.min(L, s.rq + v)); /* lo ganado no se pierde */ const u = ent(s.rq * 10 / L); if (u > s.rt) M.ev({ t: 'empuja', n: u, x: V.x, y: 0 }); s.rt = Math.max(s.rt, u); },
  },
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
const CALMA = { empuja: 170, baile: 130 };
// Lleva el encargo de la zona. Devuelve verdadero cuando está cumplido
export function encargo(s, z, M) {
  const R = RETO[z.reto.k], n = s.a.length;
  if (s.ze > 0) { if (--s.ze === 0) { s.ze = -1; s.rt = 0; s.rq = 0; R.empieza(s, z, M); } return false; }
  R.paso(s, z, M); if (s.rt >= pide(s, z)) return true;
  // Donde hay que estarse a otra cosa (empujar, bailar) los refuerzos llegan más despacio, y las maletas, de una en una
  const M1 = s.en.some(e => e.k === 'maleta' && e.hp > 0), T = z.olas.flat(), O = M1 ? T.filter(([k]) => k !== 'maleta') : T; if (s.rj % (CALMA[z.reto.k] || 80) === 0 && s.en.filter(e => e.z && e.hp > 0 && !M.poste(e)).length < 1 + Math.min(4, n) + (z.reto.k === 'peso' ? 1 : 0)) { M.refuerzo(s, z, O[s.ol % O.length], 0); s.ol++; } return false;
}
// Adónde tiene que ir un cabro de la máquina para ayudar con el encargo
export function ayuda(s, z, f) {
  switch (z.reto.k) {
    case 'camion': { if (f.ob) return { x: z.reto.x * 100, ya: 1 }; const c = s.cs.filter(c => c.e === 1 && !s.a.some(p => p !== f && Math.abs(p.x - c.x) < Math.abs(f.x - c.x))).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; return c ? { x: c.x, coge: 1 } : null; }
    case 'marea': { const { t } = marea(s); if (t < MAREA.avisa - 20 || t > MAREA.baja) return null; const L = ahora(s).filter(q => q.k === 'sombrilla' && q.x0 > z.x0 && q.x1 < z.x1).sort((a, b) => Math.abs((a.x0 + a.x1) * 50 - f.x) - Math.abs((b.x0 + b.x1) * 50 - f.x)), q = L[(f.pid - 1) % L.length] || L[0]; return q ? { x: (q.x0 + q.x1) * 50, y: q.y * 100, ya: 1 } : null; }
    case 'empuja': { const V = vagon(s, z), solo = s.a.filter(p => p.hp > 0).length < 2; if (solo && V.frena.length) return null; return { x: V.x - 1500, empuja: 1, ya: !solo && s.a.filter(p => p.hp > 0).sort((a, b) => Math.abs(a.x - V.x) - Math.abs(b.x - V.x)).slice(0, Math.ceil(s.a.length / 2)).includes(f) }; }
    case 'baile': { const { L } = doradas(s), i = L[(f.pid - 1) % L.length], w = (z.x1 - z.x0) / BAILE.n; return { x: (z.x0 + (i + 0.5) * w) * 100, ya: 1, baila: 1 }; }
    default: return null;
  }
}

// Los momentos propios de las etapas a lo ancho (uno en cada una) y sus tres chapas doradas.
// Son encargos como los de retos.js, pero en ellos cuenta también a qué altura de la calle estás (ho, en centésimas: 0 la pared, 13200 el borde de abajo).
import { FRANJAS, COCHE, TIROS_CALLE } from './calle.js';
const ent = Math.trunc, vale = p => p.hp > 0 && p.e !== 'ko';
export const MOMENTOS = {
  megas: { titulo: '¡CALLA LOS MEGÁFONOS!', txt: 'Megáfonos', corto: 'Romper los megáfonos', pide: z => z.reto.xs.length * 2 },
  carga: { titulo: '¡CARGA EL CAMIÓN!', txt: 'Bultos', corto: 'Cargar el camión', pide: (z, n) => 4 + n * 2 },
  orilla: { titulo: '¡QUE SUBE LA MAREA!', txt: 'Olas aguantadas', corto: 'Aguantar la marea', pide: () => 4 },
  tablero: { titulo: '¡CONCURSO DE BAILE!', txt: 'Pasos', corto: 'Ganar el concurso de baile', pide: (z, n) => 10 + n * 5 },
  remolca: { titulo: '¡EMPUJAD EL VAGÓN!', txt: 'Empujón', corto: 'Empujar el vagón averiado', pide: () => 10 },
  puesto: { titulo: '¡DEFIENDE EL PUESTO!', txt: 'Puesto a salvo', corto: 'Defender el puesto de fruta', pide: () => 8 },
  altavoces: { titulo: '¡APAGA LA MÚSICA!', txt: 'Altavoces', corto: 'Desenchufar los altavoces', pide: () => 6 },
  avalancha: { titulo: '¡AVALANCHA!', txt: 'Bolas esquivadas', corto: 'Aguantar la avalancha', pide: () => 5 },
  gol: { titulo: '¡A POR LOS GOLES!', txt: 'Goles', corto: 'Meter goles', pide: (z, n) => 3 + Math.min(3, n) },
  agua: { titulo: '¡LAS CAJAS, AL AGUA!', txt: 'Cajas al agua', corto: 'Tirar las cajas al agua', pide: (z, n) => 3 + n },
  manivela: { titulo: '¡DALE A LA MANIVELA!', txt: 'Funicular', corto: 'Subir el funicular', pide: () => 10 },
  placas: { titulo: '¡ABRID LA CAJA FUERTE!', txt: 'Cerrojos', corto: 'Abrir la caja fuerte', pide: () => 5 },
};
export const CALMA_ANCHA = { remolca: 170, tablero: 130, placas: 130, puesto: 110, altavoces: 150, avalancha: 190, gol: 170, agua: 150, manivela: 130 };

// La marea: avisa, sube, se queda y baja
export const MAREA = { ciclo: 330, avisa: 90, sube: 190, tope: 210, baja: 290, alto: 46, seco: 4200 }; // seco: a lo ancho, hasta dónde no llega el agua
export const marea = s => { const t = s.rj - s.rq; if (t < 0) return { t: 0, h: 0 }; const q = t % MAREA.ciclo; return { t: q, avisa: q >= MAREA.avisa && q < MAREA.sube, h: q < MAREA.sube ? 0 : q < MAREA.tope ? (q - MAREA.sube) / (MAREA.tope - MAREA.sube) : q < MAREA.baja ? 1 : Math.max(0, 1 - (q - MAREA.baja) / (MAREA.ciclo - MAREA.baja)) }; };
export const orilla = (h, HO = 13200) => HO + 2600 - h * (HO + 2600 - MAREA.seco); // dónde está el borde del agua

// El baile a lo ancho: un tablero de seis por dos. En cada compás se encienden tantas baldosas como cabros, nunca lejos de las anteriores
export const TABLERO = { compas: 140, nx: 6, ny: 2 };
export function encendidas(s) { const t = s.rj - s.rq, N = TABLERO.nx * TABLERO.ny, v = Math.max(0, ent(t / TABLERO.compas)), q = Math.max(1, Math.min(5, s.a.filter(vale).length)), L = []; for (let i = 0; i < q; i++) { let x = (v * 5 + i * 7 + (v >> 1)) % N; while (L.includes(x)) x = (x + 1) % N; L.push(x); } return { v, q: t < 0 ? 0 : t % TABLERO.compas, L }; }
export const casilla = (z, i, HO = 13200) => { const w = (z.x1 - z.x0) / TABLERO.nx, h = HO / TABLERO.ny; return { x: (z.x0 + (i % TABLERO.nx + 0.5) * w) * 100, ho: (ent(i / TABLERO.nx) + 0.5) * h, w: w * 100, h }; };
const casillaDe = (z, p) => { const i = Math.floor((p.x / 100 - z.x0) / ((z.x1 - z.x0) / TABLERO.nx)); return i < 0 || i >= TABLERO.nx ? -1 : i + TABLERO.nx * Math.min(TABLERO.ny - 1, ent(p.ho / (13200 / TABLERO.ny))); };

// El vagón averiado, en la vía de abajo. Avanza si alguien empuja por detrás; quien se ponga delante lo frena, y si nadie empuja se va hacia atrás
export const REMOLQUE = { largo: 17000, via: 8000, ho: 11000 };
const quieto = e => ['vuela', 'tirado', 'muere'].includes(e.e);
export const remolque = (s, z) => { const x = z.reto.a * 100 + s.rq, d = x + REMOLQUE.largo; return { x, d, frena: s.en.filter(e => e.z && e.hp > 0 && e.ho > REMOLQUE.via && e.y < 3000 && !quieto(e) && e.x > d - 2500 && e.x < d + 6500), empuja: s.a.filter(p => vale(p) && p.gr && p.ho > REMOLQUE.via && ['anda', 'corre', 'dash'].includes(p.e) && p.b & 2 && p.x > x - 5000 && p.x < x + 1500) }; };

// Las placas de la caja fuerte: hay que pisarlas todas a la vez y aguantar. Tantas como seáis, con un máximo de tres
export const PLACAS = { aguanta: 80, x: 4200, ho: 2100 };
const SITIOS = [[[0.5, 6600], [0.18, 2600], [0.82, 10600]], [[0.78, 3000], [0.25, 10800], [0.5, 5200]], [[0.22, 9800], [0.5, 2600], [0.8, 8200]], [[0.62, 10800], [0.36, 4200], [0.86, 3600]]];
export const placas = (s, z) => { const n = Math.max(1, Math.min(3, s.a.filter(vale).length)); return SITIOS[s.rt % SITIOS.length].slice(0, n).map(([u, ho]) => { const x = (z.x0 + (z.x1 - z.x0) * u) * 100; return { x, ho, on: s.a.some(p => vale(p) && p.gr && p.y < 400 && Math.abs(p.x - x) < PLACAS.x && Math.abs(p.ho - ho) < PLACAS.ho) }; }); };

// El puesto de fruta, pegado a la pared: el tiempo corre mientras no haya nadie metiendo mano
export const PUESTO = { x: 7500, ho: 5200, muerde: 90, tope: 10 };
export const metemano = (s, z) => s.en.filter(e => e.z && e.hp > 0 && e.y < 3000 && !quieto(e) && !['mareo', 'dano'].includes(e.e) && Math.abs(e.x - z.reto.x * 100) < PUESTO.x && e.ho < PUESTO.ho);
// Los altavoces: suena uno cada vez. Hay que quedarse a su lado tirando del cable; entre varios, antes
export const CABLE = { x: 4200, ho: 2300, tira: 150 }, BAFLES = [[0.22, 2600], [0.72, 9800], [0.55, 2800], [0.1, 10600], [0.88, 2600], [0.4, 9600]];
export const altavoz = (s, z) => { const [u, ho] = BAFLES[s.rt % BAFLES.length], x = ent((z.x0 + (z.x1 - z.x0) * u) * 100); return { x, ho, tiran: s.a.filter(p => vale(p) && p.gr && !['dano', 'tirado', 'vuela'].includes(p.e) && Math.abs(p.x - x) < CABLE.x && Math.abs(p.ho - ho) < CABLE.ho) }; };
export const AVALANCHA = { cada: 230, antes: 50 };

// El balón va en la lista de tiros, siempre en espera (w) para que nada más lo mueva. q: lo que falta para poder tocarlo otra vez; vy: lo que le queda de chut
export const GOL = { boca: 6800, chut: 1150, fondo: 1500 };
export const balon = s => s.pr.find(p => p.k === 'balon');
const saca = (s, z, B, M) => Object.assign(B, { x: z.reto.x * 100 + (M.azar(s, 2) ? 1 : -1) * (17000 + M.azar(s, 90) * 100), y: 0, ho: 6000 + M.azar(s, 50) * 100, vx: 0, vh: 0, vy: 0, q: 20, w: 99 });
// Las cajas con mecha: MECHA, tics hasta que revientan; ORILLA, desde dónde caen al agua
export const MECHA = 720, ORILLA = 2300;
export const MANIVELA = { x: 6500, ho: 4800, golpe: [34, 22, 17, 14, 12] };

export const RETO_ANCHO = {
  gol: { // andando se conduce; un golpe la manda a la portería si vas hacia ella. Los malos la despejan
    empieza() {},
    paso(s, z, M) {
      const X = z.reto.x * 100, lim = (v, a, b) => (v < a ? a : v > b ? b : v); let B = balon(s); if (!B) { B = M.tira(s, { x: X, y: 0, ho: 0, o: 0 }, 'balon', 0, 0, 0, 0, 99); saca(s, z, B, M); M.ev({ t: 'saque', x: B.x, y: 0, ho: B.ho }); }
      B.w = 99; if (B.q > 0) B.q--;
      if (!B.q) for (const p of s.a) {
        const dx = B.x - p.x, ax = Math.abs(dx), dh = Math.abs(B.ho - p.ho); if (!vale(p) || p.y > 5000 || ax > 7500 || dh > 2800) continue;
        if (p.e === 'golpe' && p.m !== 'burla' && p.t > 1 && p.t < 18 && dx * p.f > -1800) { const tx = X - B.x, t = Math.max(9, Math.ceil(Math.abs(tx) / GOL.chut)), va = tx * p.f > 0 || Math.abs(tx) < 4000; Object.assign(B, va && t < 42 ? { vx: ent(tx / t), vh: ent((500 - B.ho) / t), vy: t + 2 } : { vx: GOL.chut * p.f, vh: 0, vy: 16 }); B.q = 14; M.ev({ t: 'chuta', p: p.pid, x: B.x, y: 1500, ho: B.ho }); break; }
        if (ax < 2800 && dh < 1500 && ['anda', 'corre', 'dash'].includes(p.e)) Object.assign(B, { vx: ent(p.vx * 1.25), vh: ent(p.vh * 1.25), vy: 0 });
      }
      if (!B.q) for (const e of s.en) if (e.z && e.hp > 0 && e.y < 3000 && !quieto(e) && e.e !== 'dano' && Math.abs(e.x - B.x) < 2600 && Math.abs(e.ho - B.ho) < 1400) { Object.assign(B, { vx: B.x < X ? -650 : 650, vh: ent((7000 - B.ho) / 30), vy: 8, q: 22 }); M.ev({ t: 'despeja', x: B.x, y: 1500, ho: B.ho }); break; }
      B.x += B.vx; B.ho += B.vh; if (B.vy > 0) B.vy--; else { B.vx = ent(B.vx * 0.94); B.vh = ent(B.vh * 0.94); }
      if (B.ho < GOL.fondo && Math.abs(B.x - X) < GOL.boca) { s.rt++; M.ev({ t: 'gol', x: X, y: 0, ho: 600, n: s.rt }); if (s.rt >= MOMENTOS.gol.pide(z, s.a.length)) B.fin = 1; else saca(s, z, B, M); return; }
      const a = z.x0 * 100 + 3000, b = z.x1 * 100 - 3000; if (B.x < a || B.x > b) { B.x = lim(B.x, a, b); B.vx = ent(-B.vx * 0.6); } if (B.ho < 1000 || B.ho > 12400) { B.ho = lim(B.ho, 1000, 12400); B.vh = ent(-B.vh * 0.6); }
    },
  },
  agua: { // se cogen y se llevan al borde del muelle, junto a la pared. Si se acaba la mecha revientan; tiradas a un malo, también
    empieza() {},
    paso(s, z, M) {
      for (const c of s.cs) { if (c.k !== 'caja' || c.fin) continue;
        if (c.ho < ORILLA && c.e > 1) { const p = s.a.find(q => q.pid === c.p); c.fin = 1; if (p) { if (p.ob === c.id) p.ob = 0; p.ki = Math.min(10000, p.ki + 700); } s.rt++; M.ev({ t: 'alagua', p: c.p, x: c.x, y: 0, ho: 0, n: s.rt }); continue; }
        if (c.e && ++c.u >= MECHA) { c.fin = 1; for (const p of s.a) { if (p.ob === c.id) p.ob = 0; if (vale(p) && p.inv <= 0 && p.e !== 'tirado' && Math.abs(p.x - c.x) < 9000 && Math.abs(p.ho - c.ho) < 4600) M.recibe(s, p, { d: 95, sale: 1 }, p.x < c.x ? -1 : 1, p.x, p.y + 4000); } for (const e of s.en) if (e.hp > 0 && e.inv <= 0 && !quieto(e) && Math.abs(e.x - c.x) < 9000 && Math.abs(e.ho - c.ho) < 4600) M.sacude(s, e, 180, e.x < c.x ? -1 : 1, 0); M.ev({ t: 'revienta', x: c.x, y: c.y, ho: c.ho }); } }
      if (s.cs.some(c => c.fin)) s.cs = s.cs.filter(c => !c.fin);
      if (s.rj % 90 === 0 && s.cs.filter(c => c.k === 'caja').length < 1 + Math.min(3, s.a.length)) M.cae(s, 'caja', z.x0 * 100 + 6000 + M.azar(s, z.x1 - z.x0 - 120) * 100, 34000, 0, 6500 + M.azar(s, 55) * 100);
    },
  },
  manivela: { // cada golpe a la manivela sube el funicular; los malos que lleguen a ella lo bajan. Y desde los balcones caen macetas
    empieza() {},
    paso(s, z, M) {
      const X = z.reto.x * 100, N = s.a.filter(vale).length || 1, k = MANIVELA.golpe[Math.min(4, N - 1)]; let da = 0;
      for (const p of s.a) if (vale(p) && p.gr && p.e === 'golpe' && p.m !== 'burla' && p.t === 3 && !p.hs && Math.abs(p.x - X) < MANIVELA.x && p.ho < MANIVELA.ho) { da += k; M.ev({ t: 'manivela', p: p.pid, x: X, y: 4000, ho: 900 }); }
      for (const e of s.en) if (e.z && e.id % 2 && e.hp > 0 && e.e === 'anda' && e.y < 3000 && Math.abs(e.x - X) < 60000) { e.x += Math.max(-80, Math.min(80, X - e.x)); e.ho = Math.max(0, Math.min(13200, e.ho + Math.max(-45, Math.min(45, 2600 - e.ho)))); }
      s.rq = Math.max(s.rt * 100, Math.min(1000, s.rq + da - (da ? 0 : metemano(s, z).length + (s.rj % 4 ? 0 : 1)))); const u = ent(s.rq / 100); if (u > s.rt) { s.rt = u; M.ev({ t: 'sube', n: u, x: X, y: 0, ho: 900 }); }
      if (s.rj % 170 === 60) { const L = s.a.filter(vale); if (L.length) { const p = L[M.azar(s, L.length)]; M.tira(s, { x: p.x, y: 0, ho: p.ho, o: 0 }, 'maceta', 0, 34000, 0, 0, 44); } }
    },
  },
  puesto: { // la mitad de los malos va a por la fruta y no a por vosotros. Con diez piezas perdidas se escapa la chapa dorada
    empieza() {},
    paso(s, z, M) {
      const X = z.reto.x * 100, L = metemano(s, z);
      for (const e of s.en) if (e.z && e.id % 2 && e.hp > 0 && e.e === 'anda' && e.y < 3000 && !quieto(e) && Math.abs(e.x - X) < 60000) { e.x += Math.max(-110, Math.min(110, X - e.x)); e.ho = Math.max(0, Math.min(13200, e.ho + Math.max(-60, Math.min(60, 2600 - e.ho)))); }
      if (!L.length) { if (s.rj % 180 === 0) s.rt++; return; }
      if (++s.rq % PUESTO.muerde === 0) { const n = s.rq / PUESTO.muerde; M.ev({ t: 'fruta', x: L[0].x, y: 3000, ho: L[0].ho, n }); if (n >= PUESTO.tope) s.mal = 1; }
    },
  },
  altavoces: {
    empieza() {},
    paso(s, z, M) {
      const A = altavoz(s, z), n = A.tiran.length; if (s.rj % 160 === 0) { for (const q of [-1, 1]) M.tira(s, { x: A.x, y: 0, ho: A.ho, o: 0 }, 'onda', q * 2600, 1400, q * 400, 0); M.ev({ t: 'megafono', x: A.x, y: 3000, ho: A.ho }); }
      s.rq = n ? s.rq + 1 + Math.min(2, n) : Math.max(0, s.rq - 1); if (s.rq >= CABLE.tira) { s.rq = 0; s.rt++; M.ev({ t: 'apaga', k: s.rt, x: A.x, y: 3000, ho: A.ho }); }
    },
  },
  avalancha: { // bajan dos bolas a la vez y queda una franja libre
    empieza(s) { s.rq = s.rj; },
    paso(s, z, M) {
      const t = (s.rj - s.rq) % AVALANCHA.cada; if (t === AVALANCHA.cada - 1) { s.rt++; return; } if (t !== AVALANCHA.antes) return;
      const T = TIROS_CALLE.bolanieve, lado = s.rt % 2 ? -1 : 1, li = M.azar(s, 3), X = (z.x0 + z.x1) * 50; let y = 0;
      FRANJAS.forEach((h, i) => { if (i === li) return; const q = M.tira(s, { x: X, y: 0, ho: 0, o: 0 }, 'bolanieve', 0, 0, -T.vel * lado, 0, COCHE.avisa); q.x = X + lado * COCHE.lejos; q.y = 3000; q.ho = h; q.vh = 0; if (!y++) M.ev({ t: 'claxon', k: 'bolanieve', x: q.x, y: 0, ho: h, f: lado }); });
    },
  },
  megas: { // dos tandas: la segunda, con cada uno en la línea de enfrente
    empieza(s, z, M) { z.reto.xs.forEach(([x, ho], i) => { M.nace(s, 'megafono', x + s.rq * 45, 0, i % 2 ? 1 : -1, 1).ho = s.rq ? 13200 - ho : ho; }); },
    paso(s, z, M) { const L = s.en.filter(e => e.k === 'megafono' && e.hp > 0); L.forEach(e => { e.t = (s.rj + e.id * 70) % 210; if (e.t === 0) { for (const q of [-1, 1]) M.tira(s, e, 'onda', q * 2600, 1400, q * 400, 0); M.ev({ t: 'megafono', x: e.x, y: e.y + 3000, ho: e.ho }); } }); s.rt = z.reto.xs.length * (s.rq + 1) - L.length; if (!L.length && !s.rq) { s.rq = 1; this.empieza(s, z, M); M.ev({ t: 'masmegas' }); } },
  },
  carga: { // el camión está pegado a la pared: se llevan los bultos hasta su puerta o se tiran desde la misma línea
    empieza() {},
    paso(s, z, M) {
      const X = z.reto.x * 100; for (const c of s.cs) if (!c.fin && c.ho < 4200 && (c.e === 3 && Math.abs(c.x - X) < 9500 || c.e === 2 && Math.abs(c.x - X) < 8200)) { const p = s.a.find(q => q.pid === c.p); c.fin = 1; if (p) { if (p.ob === c.id) p.ob = 0; p.ki = Math.min(10000, p.ki + 700); } s.rt++; M.ev({ t: 'carga', p: c.p, x: c.x, y: c.y, ho: c.ho, n: s.rt }); }
      if (s.cs.some(c => c.fin)) s.cs = s.cs.filter(c => !c.fin);
      if (s.rj % 80 === 0 && s.cs.filter(c => c.x > z.x0 * 100 && c.x < z.x1 * 100).length < 1 + Math.min(3, s.a.length)) M.cae(s, ['barril', 'vino', 'barril', 'sorpresa'][M.azar(s, 4)], z.x0 * 100 + 6000 + M.azar(s, z.x1 - z.x0 - 120) * 100, 34000, 0, 6000 + M.azar(s, 60) * 100);
    },
  },
  orilla: { // el agua sube por la calle: hay que correr hacia la pared. A los malos que pille también se los lleva
    empieza(s) { s.rq = s.rj; },
    paso(s, z, M) {
      const { t, h } = marea(s), Y = orilla(h); if (t === MAREA.avisa) M.ev({ t: 'mareaviene', k: s.rt }); if (t === MAREA.sube) M.ev({ t: 'marea', k: s.rt });
      if (h > 0.2) { for (const p of s.a) if (vale(p) && p.inv <= 0 && p.y < 2500 && p.ho > Y + 700 && p.e !== 'tirado') M.recibe(s, p, { d: 100, sale: 1, fijo: 1 }, -1, p.x, p.y + 3000); for (const e of s.en) if (e.hp > 0 && e.inv <= 0 && e.y < 2500 && e.ho > Y + 700 && !quieto(e)) M.sacude(s, e, 160, -1, 0); }
      if (t === MAREA.ciclo - 1) s.rt++;
    },
  },
  tablero: {
    empieza(s) { s.rq = s.rj; },
    paso(s, z, M) {
      const { q, L } = encendidas(s); if (q !== TABLERO.compas - 1) return; let n = 0; const ya = new Set();
      for (const p of s.a) { const i = casillaDe(z, p); if (!vale(p) || !p.gr || !L.includes(i) || ya.has(i)) continue; ya.add(i); const v = p.e === 'golpe' && p.m === 'burla' ? 2 : 1; n += v; p.ki = Math.min(10000, p.ki + 500 * v); M.ev({ t: 'paso', p: p.pid, x: p.x, y: p.y, n: v }); }
      s.rt += n; M.ev({ t: 'compas', k: n });
    },
  },
  remolca: {
    empieza() {},
    paso(s, z, M) {
      const V = remolque(s, z), n = V.empuja.length, L = (z.reto.b - z.reto.a) * 100, N = s.a.filter(vale).length || 1, v = n ? Math.max(20, (N < 2 ? 95 : ent(75 * Math.sqrt(n / N))) - V.frena.length * 30) : -15;
      s.rq = Math.max(ent(s.rt * L / 10), Math.min(L, s.rq + v)); const u = ent(s.rq * 10 / L); if (u > s.rt) M.ev({ t: 'empuja', n: u, x: V.x, y: 0, ho: REMOLQUE.ho }); s.rt = Math.max(s.rt, u);
      // Es de hierro: por la vía no se atraviesa. Por detrás se empuja y por los lados se rodea
      for (const p of [...s.a, ...s.en]) if (p.ho > REMOLQUE.via && p.y < 9000 && p.x > V.x - 1300 && p.x < V.d) { if (p.x < V.x + 2500) p.x = V.x - 1300; else p.ho = REMOLQUE.via; }
    },
  },
  placas: {
    empieza() {},
    paso(s, z, M) {
      const L = placas(s, z), todas = L.every(q => q.on); s.rq = todas ? s.rq + 1 : Math.max(0, s.rq - 2); if (todas && s.rq % 20 === 1) M.ev({ t: 'cerrojo', k: ent(s.rq / 20), x: L[0].x, y: 0, ho: L[0].ho }); if (s.rq < PLACAS.aguanta) return;
      s.rq = 0; s.rt++; for (const q of L) M.ev({ t: 'abre', k: s.rt, i: q.ho, x: q.x, y: 0, ho: q.ho }); if (s.rt < 5) return;
      for (let i = 0; i < 24; i++) M.suelta(s, 'chapa', (z.x0 + 80 + M.azar(s, z.x1 - z.x0 - 160)) * 100, 16000 + M.azar(s, 90) * 100, 0, 0, 1000 + M.azar(s, 112) * 100); M.ev({ t: 'dineral', x: (z.x0 + z.x1) * 50, y: 0 });
    },
  },
};
// Adónde va un cabro de la máquina: x y ho; ya, aunque tenga malos encima; coge, pega, empuja o baila al llegar
export function ayudaAncha(s, z, f) {
  const V = s.a.filter(vale), i = Math.max(0, V.indexOf(f)), dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.ho - b.ho) * 1.4, solo = V.length < 2;
  switch (z.reto.k) {
    case 'megas': { const L = s.en.filter(e => e.k === 'megafono' && e.hp > 0).sort((a, b) => dist(a, f) - dist(b, f)), e = L[0]; return e ? { x: e.x, ho: e.ho, pega: 1, ya: i % 2 } : null; }
    case 'carga': { if (f.ob) return { x: z.reto.x * 100, ho: 2600, ya: 1 }; const c = s.cs.filter(c => c.e === 1 && c.x > z.x0 * 100 && c.x < z.x1 * 100 && !V.some(p => p !== f && !p.ob && dist(p, c) < dist(f, c))).sort((a, b) => dist(a, f) - dist(b, f))[0]; return c ? { x: c.x, ho: c.ho, coge: 1 } : null; }
    case 'orilla': { const { t } = marea(s); return t < MAREA.avisa || t > MAREA.baja + 10 || f.ho < MAREA.seco - 400 ? null : { x: f.x, ho: 2400, ya: 1 }; }
    case 'tablero': { const { L } = encendidas(s), q = casilla(z, L[i % L.length]); return { x: q.x, ho: q.ho, ya: 1, baila: 1 }; }
    case 'remolca': { const R = remolque(s, z); if (solo ? R.frena.length : [...V].sort((a, b) => Math.abs(a.x - R.x) - Math.abs(b.x - R.x)).indexOf(f) >= Math.ceil(V.length / 2)) return null; if (f.x > R.x - 1000) return { x: R.x - 4000, ho: 5600, ya: !solo }; return { x: R.x - 1500, ho: REMOLQUE.ho, empuja: 1, ya: !solo }; }
    case 'placas': { const L = placas(s, z), en = (p, q) => Math.abs(p.x - q.x) < PLACAS.x && Math.abs(p.ho - q.ho) < PLACAS.ho, q = L.find(q => en(f, q)) || L.filter(q => !q.on && !V.some(p => p !== f && ['anda', 'corre'].includes(p.e) && !L.some(o => en(p, o)) && dist(p, q) < dist(f, q))).sort((a, b) => dist(a, f) - dist(b, f))[0]; return q ? { x: q.x, ho: q.ho, ya: 1, planta: 1 } : null; }
    case 'puesto': { const e = metemano(s, z).sort((a, b) => dist(a, f) - dist(b, f))[0]; return e ? { x: e.x, ho: e.ho, pega: 1, ya: i % 2 === 0 } : { x: z.reto.x * 100 + (i % 2 ? 5000 : -5000), ho: 4200 }; }
    case 'altavoces': { const A = altavoz(s, z); return V.length > 2 && i > 1 ? null : { x: A.x, ho: A.ho, ya: i === 0, planta: 1 }; }
    case 'gol': { const B = balon(s); if (!B) return null; const L = [...V].sort((a, b) => dist(a, B) - dist(b, B)); if (L.indexOf(f) > (V.length > 3 ? 1 : 0)) return null; const X = z.reto.x * 100, l = Math.abs(X - B.x) < 4000 ? (f.x < B.x ? 1 : -1) : X > B.x ? 1 : -1; if ((B.x - f.x) * l > 1200) return { x: B.x, ho: B.ho, pega: 1, ya: 1 }; return { x: B.x - l * 5200, ho: B.ho + (Math.abs(f.x - B.x) < 3000 ? (B.ho > 6600 ? -2600 : 2600) : 0), ya: 1 }; }
    case 'agua': { const c0 = f.ob && s.cs.find(c => c.id === f.ob); if (c0) return c0.k === 'caja' ? { x: f.x, ho: 900, ya: 1 } : null; const c = s.cs.filter(c => c.k === 'caja' && c.e === 1 && !V.some(p => p !== f && !p.ob && dist(p, c) < dist(f, c))).sort((a, b) => dist(a, f) - dist(b, f))[0]; return c ? { x: c.x, ho: c.ho, coge: 1, ya: i % 2 === 0 } : null; }
    case 'manivela': { const e = metemano(s, z).sort((a, b) => dist(a, f) - dist(b, f))[0]; if (e && i % 2) return { x: e.x, ho: e.ho, pega: 1, ya: 1 }; if (V.length > 2 && i > 1) return null; const X = z.reto.x * 100; return { x: X + (i % 2 ? 2600 : -2600), ho: 2600, pega: 1, ya: solo ? !e : i === 0 }; }
    default: return null;
  }
}

// ---------- Las tres chapas doradas ----------
// En cada etapa: una en lo alto, otra dentro de algo que se rompe y la última al cumplir el encargo sin que caiga nadie.
// s.oro, las cogidas; s.orv, las que ya se ven; s.mal, si ha caído alguien durante el encargo
export const vistas = (s, E) => E.oros.map((q, i) => ({ ...q, i, ve: !(s.oro & 1 << i) && (q.k === 'aire' || !!(s.orv & 1 << i)) }));
export const cuantas = s => (s.oro & 1) + (s.oro >> 1 & 1) + (s.oro >> 2 & 1);
export function doradas(s, E, M) {
  E.oros.forEach((q, i) => {
    const m = 1 << i; if (s.oro & m) return;
    if (!(s.orv & m)) { if (q.k === 'barril') { const n = E.enemigos.findIndex(e => e.k === 'barril' && e.x === q.x && e.y === q.y), v = n < 30 ? s.ev : s.ev2; if (v & 1 << n % 30 && !s.en.some(e => e.k === 'barril' && e.hp > 0 && Math.abs(e.x - q.x * 100) < 1500 && Math.abs(e.ho - q.y * 100) < 900)) { s.orv |= m; M.ev({ t: 'orosale', k: i, x: q.x * 100, y: 0, ho: q.y * 100 }); } return; } if (q.k !== 'aire') return; }
    const p = s.a.find(p => vale(p) && Math.abs(p.x - q.x * 100) < 3600 && Math.abs(p.ho - q.y * 100) < 2800 && p.y - 1500 < (q.alto || 10) * 100 && p.y + 10500 > (q.alto || 10) * 100); if (!p) return;
    s.oro |= m; const n = cuantas(s); M.ev({ t: 'dorada', p: p.pid, k: i, n, x: q.x * 100, y: (q.alto || 10) * 100, ho: q.y * 100 }); if (n === 3) { for (const o of s.a) if (vale(o)) { o.ki = 10000; o.hp = M.vida(o); } }
  });
}
export function premiada(s, E, M) { const i = E.oros?.findIndex(q => q.k === 'reto') ?? -1; if (i < 0 || s.mal || s.oro & 1 << i) return; s.orv |= 1 << i; const q = E.oros[i]; M.ev({ t: 'orosale', k: i, n: 1, x: q.x * 100, y: 0, ho: q.y * 100 }); }

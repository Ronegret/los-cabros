// Motor de la aventura: varios cabros a la vez contra enemigos, con plataformas, oleadas y jefe.
// Igual que el del duelo: 60 tics por segundo, centésimas de px, sin reloj ni azar de fuera. Así el navegador puede adelantarse al servidor y corregirse.
// El luchador guarda los mismos campos que en shared/lucha/motor.js (e, t, m, hs, st, sa, da, sin, rap), de modo que lo dibuja la misma Vista.
import { BTN } from '../config.js';
import { CABROS, COSTE } from './cabros.js';
import { enCompas } from '../lucha/propios.js';
import { ETAPAS, etapa } from './etapas.js';
import { ENEMIGOS, piensa, LEMAS } from './enemigos.js';
import { ahora, alza, REBOTA, arrastra, chorros, luces, trenes, vigas, laseres } from './decorado.js';
import { aMano, mueveCosas, reparte, recoge, lanza, pon as poncosa, suelta as sueltaCosa } from './objetos.js';
import { ajuste, AYUDA, PREDETERMINADO, vidaJefe } from './dificultad.js';
import { encargo } from './retos.js';
import { busca } from './secretos.js';
import { azoteas, TIROS_CALLE, cruces, HONDO } from './calle.js';
import { TIROS as TIROS_BANDA } from './banda.js';
import { doradas, premiada } from './momentos.js';

const GRAV = 56, BUF = 9, MAX = 10000, FOTO = 26, VISTA = 56000, HOYO = -26000;
const ent = Math.trunc, c2 = v => Math.round(v * 100), lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const ESCALA = [100, 100, 100, 92, 84, 77, 70, 64, 58, 53, 48];
export const OBJETOS = {
  semilla: { nombre: 'Semilla del ermitaño', txt: 'Ki a tope', ki: 10000, hp: 400 }, burger: { nombre: 'Hamburguesa', txt: '+30 % de Ki', ki: 3000, hp: 200 },
  cerveza: { nombre: 'Cerveza', trago: 480 }, chupito: { nombre: 'Chupito', trago: 660 }, agua: { nombre: 'Agua', txt: 'Te despeja, pero quita Ki', ki: -3000, seco: 1 }, chapa: { nombre: 'Moneda' }, billete: { nombre: 'Billete', vale: 5 }, lingote: { nombre: 'Lingote', vale: 10 },
};
export const COPAS = [null, { id: 'salto', nombre: 'Piernas de muelle' }, { id: 'lento', nombre: 'Resaca exprés' }, { id: 'borracho', nombre: 'Efecto borrachera' }, { id: 'amigos', nombre: 'Mal beber: pegas a tus amigos' }, { id: 'frio', nombre: 'Tiritando: vas lento' }];
export const TIRO_E = { papel: { r: 13, d: 75, g: 17, flojo: 1 }, regalo: { r: 10, d: 50, g: 26, flojo: 1 }, onda: { r: 15, d: 90, g: 0, vida: 95, suelo: 1 }, cartel: { r: 24, d: 100, g: 46 }, llave: { r: 11, d: 65, g: 17, flojo: 1 }, cubito: { r: 13, d: 70, g: 17, flojo: 1 }, pez: { r: 12, d: 105, g: 0, vida: 90 },
  // La costa y la feria. deja: lo que queda en el suelo; vuelve: lo que frena por tic hasta dar la vuelta
  plato: { r: 11, d: 60, g: 4, vida: 110, flojo: 1 }, alioli: { r: 14, d: 85, g: 17, deja: 'charco' }, charco: { r: 15, d: 45, g: 0, vida: 210, suelo: 1, flojo: 1, queda: 1 }, lazo: { r: 13, d: 70, g: 0, vida: 130, vuelve: 13, flojo: 1 }, disco: { r: 14, d: 95, g: 0, vida: 170, vuelve: 12 },
  // El metro
  multa: { r: 12, d: 65, g: 0, vida: 130, flojo: 1 }, nota: { r: 12, d: 45, g: 0, vida: 170, flojo: 1 },
  // La torre
  tarjeta: { r: 11, d: 60, g: 0, vida: 120, flojo: 1 }, calderilla: { r: 10, d: 50, g: 26, flojo: 1 }, monedon: { r: 24, d: 100, g: 46 },
  ...TIROS_CALLE, ...TIROS_BANDA };

// ho: en una calle con profundidad, lo cerca que está de la pantalla (0, pegado a las casas); vh, lo que se mueve en ese sentido. En las demás etapas valen siempre 0
// hu y hd: tics que lleva pulsando arriba y abajo. Recién pulsados cambian el golpe; mantenidos, solo andan
// vi: vidas que le quedan, contando la que está usando. Que un compañero te levante no gasta; que se acabe la cuenta, sí
export const VIDAS = 3;
const jugador = (pid, c, x) => ({ pid, c, x, y: 0, vx: 0, vy: 0, f: 1, e: 'quieto', t: 0, m: '', gr: 1, hp: CABROS[c].vida, ki: 5000, hs: 0, st: 0, bA: 0, bE: 0, bD: 0, bJ: 0, bB: 0, bK: 0, pb: 0, b: 0, sa: 0, da: 0, co: 0, inv: 60, ar: 0, tn: CABROS[c].tragos || 1, du: 0, rap: 0, sin: 0, al: 0, alt: 0, cx: 0, cxt: 0, sx: x, sy: 0, rev: 0, baj: 0, tq: [], ob: 0, dt: 0, ba: 0, ko: 0, cp: 0, mc: 0, ho: 0, vh: 0, hu: 0, hd: 0, bz: 0, us: -9999, dd: 0, cm: 0, so: 0, cq: 0, c1: 0, c2: 0, c3: 0, ct: 0, cg: 0, lar: 0, vv: 0, fu: 0, vi: VIDAS }); // cg: carga del golpe; lar: Polonio, siguiente agarre largo; vv: Jano, saques que vuelven; fu: Peter, lo que le queda de pegar más; cm: golpe de Migue a compás (2, ya avisado); cq: lo que le queda de tequila; c1 c2 c3: chupitos de Luis (fuerza, velocidad y salto); ct: lo que les queda
export function crea(id, semilla = 7, df = PREDETERMINADO) { return { n: 0, et: id, df, fase: 'entra', ft: 0, pausa: 0, cine: 0, zo: -1, ol: 0, ze: 0, zh: 0, cp: -1, ch: 0, cg: [0, 0, 0, 0], ig: 0, ev: 0, ev2: 0, sem: semilla, id: 1, vac: 0, rj: 0, it: 0, prox: 150, rt: 0, rq: 0, se: 0, sp: 0, sr: 0, su: 0, oro: 0, orv: 0, mal: 0, a: [], en: [], pr: [], ob: [], cs: [] }; }
export function entra(s, pid, c) { const E = etapa(s.et), v = s.a.find(p => p.hp > 0), x = v ? v.x : E.salida * 100 + s.a.length * 5200; s.a.push(jugador(pid, c, x)); const f = s.a.at(-1); if (E.hondo) { f.ho = v ? v.ho : 5000 + s.a.length * 1700 % 6800; if (!v) f.x = f.sx = E.salida * 100 + s.a.length * 3000; } return f; }
export const copia = s => ({ ...s, cg: [...s.cg], a: s.a.map(p => ({ ...p, tq: [...p.tq] })), en: s.en.map(e => ({ ...e })), pr: s.pr.map(p => ({ ...p })), ob: s.ob.map(o => ({ ...o })), cs: s.cs.map(o => ({ ...o })) });

// ---------- Viaje por la red: listas de valores en un orden fijo ----------
const CA = Object.keys(jugador(0, 'rodrigo', 0)), CE = ['id', 'k', 'x', 'y', 'vx', 'vy', 'f', 'e', 't', 'gr', 'hp', 'mx', 'hs', 'st', 'cx', 'o', 'n', 'gu', 'u', 'ul', 'inv', 'z', 'q', 'o2', 'n2', 'ho', 'vh', 'bo', 'bk', 'vz'], CP = ['id', 'p', 'c', 'm', 'k', 'x', 'y', 'vx', 'vy', 't', 'on', 'q', 'hs', 'w', 'ho', 'vh'], CO = ['id', 'k', 'x', 'y', 'vx', 'vy', 't', 'ho'], CS = ['id', 'k', 'x', 'y', 'vx', 'vy', 'e', 't', 'p', 'u', 'w', 'ho', 'vh'];
const lista = (C, o) => C.map(k => o[k] ?? 0), suelta = (C, l) => Object.fromEntries(C.map((k, i) => [k, l[i]]));
export const empaca = s => ({ ...s, a: s.a.map(o => lista(CA, o)), en: s.en.map(o => lista(CE, o)), pr: s.pr.map(o => lista(CP, o)), ob: s.ob.map(o => lista(CO, o)), cs: s.cs.map(o => lista(CS, o)) });
export const desempaca = s => ({ ...s, cg: [...s.cg], a: s.a.map(o => { const p = suelta(CA, o); p.tq = [...p.tq]; return p; }), en: s.en.map(o => suelta(CE, o)), pr: s.pr.map(o => suelta(CP, o)), ob: s.ob.map(o => suelta(CO, o)), cs: s.cs.map(o => suelta(CS, o)) });

// ---------- Herramientas ----------
let EV = [], HO = 0, S = null; // HO: el fondo de la calle en centésimas de px, o 0 si la etapa no tiene profundidad
const ev = e => { if (HO && e.ho === undefined) { const o = e.t !== 'da' && e.p && S.a.find(p => p.pid === e.p) || S.en.find(q => q.id === (e.q ?? e.e)) || e.p && S.a.find(p => p.pid === e.p); e.ho = o ? o.ho : 0; } EV.push(e); };
const junto = (a, b, r) => Math.abs(a.ho - b.ho) <= r; // en la misma línea de la calle
const azar = (s, n) => { s.sem = (Math.imul(s.sem, 1103515245) + 12345) & 0x7fffffff; return (s.sem >> 8) % n; };
const pasa = (f, e) => { f.e = e; f.t = 0; if (f.pid) f.m = ''; };
export const vivo = p => p.hp > 0 && p.e !== 'ko';
const cerca = (s, x) => { let b = null, m = 1e9; for (const p of s.a) if (vivo(p)) { const d = Math.abs(p.x - x); if (d < m) { m = d; b = p; } } return b; };
export const zona = s => (s.zo >= 0 ? etapa(s.et).zonas[s.zo] : null);
// Piso que hay justo a esa altura (con un margen) bajo x
// El margen de 600 es el mismo que al aterrizar: si no, en el filo de un tejado se cae y se posa sin parar
const suelo = (s, x, y, ho) => (etapa(s.et).altos && (ho === undefined || Math.abs(alza(etapa(s.et), x, ho, s.rj) - y) < 300)) || ahora(s).some(q => x >= q.x0 * 100 - 600 && x <= q.x1 * 100 + 600 && Math.abs(q.y * 100 - y) < 300);
// Solo pisos que no se mueven: ahí se vuelve después de caer al agua
const fijo = (s, x, y) => etapa(s.et).pisos.some(q => !q.mv && x >= q.x0 * 100 && x <= q.x1 * 100 && Math.abs(q.y * 100 - y) < 300);
// El piso más alto entre y y lo más hondo: para sombras y para aterrizar
export function debajo(s, x, y, ho = HONDO) { let h = null; const u = alza(etapa(s.et), x, ho, s.rj); if (u && u <= y + 50) h = u; for (const q of ahora(s)) if (x >= q.x0 * 100 && x <= q.x1 * 100 && q.y * 100 <= y + 50 && (h === null || q.y * 100 > h)) h = q.y * 100; return h; }
function posa(s, f, y0) { if (f.vy > 0) return null; const u = alza(etapa(s.et), f.x, f.ho, s.rj); if (u && y0 >= u && f.y <= u) return u; for (const q of ahora(s)) { const y = q.y * 100; if (y0 + (q.mv ? 300 : 0) >= y && f.y <= y && f.x >= q.x0 * 100 - 600 && f.x <= q.x1 * 100 + 600 && !(f.baj > 0 && q.k !== 'suelo')) return y; } return null; }
const nace = (s, k, x, y, f = -1, z = 1, e = 'entra') => { const D = ENEMIGOS[k], n = Math.max(1, s.a.length), mx = D.quieto && !D.poste ? 1 : Math.round(D.vida * ajuste(s, 'vida') * (D.jefe && HO ? vidaJefe(n) : 1 + (n - 1) * (D.jefe ? AYUDA.jugadorJefe : D.poste ? AYUDA.jugadorPoste : AYUDA.jugador))); const q = { id: s.id++, k, x: ent(x * 100), y: ent(y * 100), vx: 0, vy: 0, f, e: D.quieto ? 'quieto' : e, t: 0, gr: D.vuela || y > 1 ? 0 : 1, hp: mx, mx, hs: 0, st: 0, cx: 0, o: 0, n: 0, gu: D.dura || 0, u: 0, ul: 0, inv: 0, z, q: 0, o2: 0, n2: 0, ho: 0, vh: 0, bo: 0, bk: 0, vz: 0 }; if (etapa(s.et).hondo) q.ho = 6000; s.en.push(q); return q; };
const tira = (s, e, k, x, y, vx, vy, w = 0) => { s.pr.push({ id: s.id++, p: 0, c: 0, m: 0, k, x: e.x + x, y: e.y + y, vx, vy, t: 0, on: 1, q: 0, hs: 0, w, ho: e.ho, vh: 0 }); const q = s.pr.at(-1), o = HO && s.a.find(p => p.pid === e.o); if (!o) return q; if (APUNTA[k]) q.vh = lim(ent((o.ho - e.ho) / APUNTA[k]), -200, 200); else if (k === 'calderilla') q.vh = azar(s, 3) * 70 - 70; else if (w) q.ho = s.pr.filter(p => p.k === k).length === 1 ? o.ho : azar(s, HO); return q; };
// En la calle ancha, lo que se tira por alto va a donde estás; el número son los tics que tarda en llegar
const APUNTA = { papel: 44, cubito: 46, alioli: 48, llave: 40, nota: 80 };
const M = { azar, pasa, cerca, zona, suelo, nace, tira, ev, boom: (...a) => boom(...a), helada: (...a) => helada(...a), recibe: (...a) => recibe(...a), vivo, cuerpo: f => cuerpo(f), junto, hondo: () => HO, sacude: (...a) => sacude(...a) };
// Cintas que arrastran a quien las pisa
const cinta = (s, x, y) => etapa(s.et).pisos.find(q => q.v && x >= q.x0 * 100 && x <= q.x1 * 100 && Math.abs(q.y * 100 - y) < 300)?.v || 0;
// Prensas: suben, avisan temblando y caen. ab es lo abiertas que están, de 0 a 1
export const PRENSA = { ciclo: 220, avisa: 118, cae: 156, abajo: 163, sube: 184, ancho: 42 };
export function prensa(s, q) { const t = (s.n + q.fase) % PRENSA.ciclo; return { t, avisa: t >= PRENSA.avisa && t < PRENSA.cae, ab: t < PRENSA.cae ? 1 : t < PRENSA.abajo ? 1 - ((t - PRENSA.cae + 1) / (PRENSA.abajo - PRENSA.cae)) ** 2 : t < PRENSA.sube ? 0 : (t - PRENSA.sube) / (PRENSA.ciclo - PRENSA.sube) }; }
const cab = f => CABROS[f.c], gol = f => cab(f).golpes[f.m];
const cruza = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
const punto = (a, b) => [ent((Math.max(a[0], b[0]) + Math.min(a[1], b[1])) / 2), ent((Math.max(a[2], b[2]) + Math.min(a[3], b[3])) / 2)];
const caja = (f, c) => { const a = f.x + c[0] * 100 * f.f, b = f.x + c[1] * 100 * f.f; return [Math.min(a, b), Math.max(a, b), f.y + c[2] * 100, f.y + c[3] * 100]; };
const BAJO = { abajo: 64, b1: 64, b2: 64, desliza: 48 };
const cuerpo = f => { const C = cab(f), w = C.ancho * 78, h = (f.e === 'cubre' ? 66 : f.e === 'rueda' ? 40 : f.e === 'golpe' && BAJO[f.m] || (f.gr ? C.alto : 84)) * 100; return [f.x - w, f.x + w, f.y + 200, f.y + h]; };
const cuerpoE = e => { const D = ENEMIGOS[e.k]; return [e.x - D.an * 100, e.x + D.an * 100, e.y, e.y + D.al * 100 * (e.e === 'tirado' ? 0.45 : 1)]; };

// ---------- Un tic ----------
// bs: botones de cada jugador, en el orden de s.a
export function paso(s, bs, salida = []) {
  EV = salida; S = s; HO = etapa(s.et).hondo || 0; s.n++; s.a.forEach((p, i) => lee(p, bs[i] | 0));
  if (s.pausa > 0) { s.pausa--; return salida; }
  s.rj++; arrastra(s);
  s.ft++; if (s.fase === 'entra') { if (s.ft === 1) ev({ t: 'etapa' }); if (s.ft > 130) { s.fase = 'juega'; s.ft = 0; } }
  if (s.fase === 'juega') { aparece(s); oleadas(s); }
  for (const p of s.a) { if (p.hs > 0) { p.hs--; continue; } mueve(s, p); }
  for (const e of s.en) { if (e.hs > 0) { e.hs--; continue; } mueveE(s, e); }
  if (s.fase === 'juega') aupa(s); separa(s); prensas(s); chorros(s, MC); if (s.fase === 'juega') { luces(s, MC); vigas(s, MC); laseres(s, MC); } trenes(s, MC); if (HO && s.fase === 'juega') { azoteas(s, etapa(s.et), M); cruces(s, etapa(s.et), M); } tiros(s); if (HO) correa(s); if (s.fase === 'juega') reparte(s, etapa(s.et), zona(s), MC); mueveCosas(s, MC); objetos(s); if (etapa(s.et).oros && s.fase === 'juega') doradas(s, etapa(s.et), MR);
  for (const p of s.a) if (p.e === 'golpe' && p.hs <= 0) pega(s, p);
  if (s.fase === 'juega') for (const e of s.en) if (e.hs <= 0) hiere(s, e); if (s.fase === 'juega') busca(s, MR);
  if (s.en.some(e => e.q === 9)) s.en = s.en.filter(e => e.q !== 9);
  if (s.fase === 'juega') caidos(s); return salida;
}

// Los enemigos sueltos despiertan al acercarse alguien
function aparece(s) { const E = etapa(s.et); E.enemigos.forEach((q, i) => { const k = i < 30 ? 'ev' : 'ev2', m = 1 << (i % 30); if (s[k] & m || !s.a.some(p => vivo(p) && Math.abs(p.x - q.x * 100) < VISTA)) return; s[k] |= m; if (HO) nace(s, q.k, q.x, 0, -1, 0, 'anda').ho = q.y * 100; else nace(s, q.k, q.x, q.y, -1, 0, 'anda'); }); }

function oleadas(s) {
  const E = etapa(s.et);
  E.puntos.forEach((x, i) => { const v = i > s.cp && s.a.find(p => vivo(p) && p.gr && p.x > x * 100); if (v) { s.cp = i; for (const p of s.a) { p.vi = Math.min(VIDAS, p.vi + 1); if (p.vi === 1 && p.e === 'ko') revive(s, p, v.x); } /* cada punto da una vida a todos y trae de vuelta a quien se quedó sin ellas */ for (const p of s.a) if (vivo(p)) { p.hp = Math.min(cab(p).vida, p.hp + 250); p.tn = cab(p).tragos || 1; } ev({ t: 'punto', k: i, x: x * 100, y: 0 }); } });
  if (s.zo < 0) { const i = E.zonas.findIndex((z, j) => !(s.zh & (1 << j))), z = E.zonas[i]; if (z && s.a.some(p => vivo(p) && p.gr && (p.y < 4000 || p.y === alza(E, p.x, p.ho, s.rj)) && p.x > (z.x0 + 150) * 100)) { s.zo = i; s.ol = 0; s.ze = 40; ev({ t: 'zona', k: i, j: z.jefe ? 1 : 0 }); s.en = s.en.filter(e => ENEMIGOS[e.k].quieto || e.x > (z.x0 - 100) * 100); for (const e of s.en) if (!ENEMIGOS[e.k].quieto && e.x < z.x1 * 100 + 20000) e.z = 1; } return; }
  const z = E.zonas[s.zo];
  // Quien se haya quedado atrás entra cayendo del cielo: nadie se pierde la pelea
  if (!HO) for (const p of s.a) if (vivo(p) && (p.x < z.x0 * 100 || p.x > z.x1 * 100) && s.ze < 0) { p.x = (z.x0 + 90) * 100; p.y = 26000; p.gr = 0; p.vx = p.vy = 0; pasa(p, 'salto'); p.inv = 40; }
  if (z.reto) { if (!encargo(s, z, MR)) return; ev({ t: 'cumplido' }); premiada(s, E, MR); for (const e of s.en) if (e.z && e.hp > 0) { e.hp = 0; if (ENEMIGOS[e.k].quieto) e.q = 9; else if (!ENEMIGOS[e.k].revienta) muere(s, e); else e.q = 9; } for (const p of s.a) if (vivo(p)) p.hp = Math.min(cab(p).vida, p.hp + 200); s.zh |= 1 << s.zo; s.zo = -1; s.rt = s.rq = 0; ev({ t: 'sigue' }); suelta1(s, 'burger', z.x1 * 100 - 6000, 12000, 0, 0, HO / 2); return; }
  if (--s.ze !== 0 && s.en.some(e => e.z)) return; if (s.ze > 0) return;
  if (s.ze < 0) { if (s.ol >= z.olas.length) { s.zh |= 1 << s.zo; s.zo = -1; if (z.jefe || z.fin) gana(s); else { ev({ t: 'sigue' }); suelta1(s, 'burger', z.x1 * 100 - 6000, 12000, 0, 0, HO / 2); } return; } s.ze = 34; return; }
  const n = s.a.length, O = z.olas[s.ol++], L = [...O]; if (!z.jefe) for (let i = HO ? 1 : 2; i < n; i++) L.push(O[i % O.length]); /* a lo ancho caben más: un malo más por cada compañero */
  ev({ t: 'ola', k: s.ol, n: z.olas.length }); L.forEach((q, i) => refuerzo(s, z, q, i)); }
function refuerzo(s, z, [k, d], i) { const D = ENEMIGOS[k], borde = d === 0 || d === 1, x = d === 0 ? z.x0 - 50 - i * 34 : d === 1 ? z.x1 + 50 + i * 34 : z.x0 + (z.x1 - z.x0) * d, q = nace(s, k, x, D.jefe ? 0 : D.vuela ? 260 : borde ? 0 : 330, d === 0 ? 1 : -1, 1, D.vuela ? 'anda' : 'entra'); if (D.jefe) { q.gr = 1; if (s.jv) q.hp = Math.min(q.mx, s.jv); } else if (!borde && !HO) q.e = D.vuela ? 'anda' : 'cae'; if (HO) { q.ho = D.jefe ? HO / 2 : borde ? 1400 + (i * 4 + s.ol * 3 + s.zo) % 11 * 1000 : 0; if (!borde) { q.y = alza(etapa(s.et), q.x, q.ho, s.rj); q.gr = 1; } } }
function gana(s) { s.fase = 'fin'; s.ft = 0; for (const e of s.en) if (!ENEMIGOS[e.k].jefe && !ENEMIGOS[e.k].quieto) { e.hp = 0; muere(s, e); } s.pr = s.pr.filter(p => p.p); for (const p of s.a) { p.inv = 9999; if (!vivo(p)) { p.vi = Math.max(1, p.vi); revive(s, p, p.x); } } ev({ t: 'gana' }); }

function lee(f, b) {
  if ((b & 3) === 3) b &= ~3; if (f.al === 3 && Math.floor(f.alt / 38) % 3 === 0) b = (b & ~3) | (b & 1 ? 2 : b & 2 ? 1 : 0); // los pies van por libre a ratos
  f.hu = b & BTN.U ? Math.min(99, f.hu + 1) : 0; f.hd = b & BTN.D ? Math.min(99, f.hd + 1) : 0; const n = b & ~f.pb; f.pb = b; f.b = b; for (const [k, m] of [['bA', BTN.ATK], ['bE', BTN.SPEC], ['bD', BTN.DASH], ['bJ', BTN.JUMP], ['bB', BTN.BURLA], ['bK', BTN.PATADA]]) if (n & m) f[k] = BUF; else if (f[k] > 0 && f.hs <= 0) f[k]--;
}
export const cogible = (s, f) => f.gr && aMano(s, f) && !s.en.some(e => e.hp > 0 && !ENEMIGOS[e.k].quieto && Math.abs(e.x - f.x) < 6500 && Math.abs(e.y - f.y) < 6000 && junto(e, f, 2600)); // el próximo puño coge lo que tiene a los pies
const sube = f => f.b & BTN.U && (!HO || f.hu < 8), baja = f => f.b & BTN.D && (!HO || f.hd < 8), hacia = f => (HO ? (f.b & BTN.D ? 1 : 0) - (f.b & BTN.U ? 1 : 0) : 0);
const dir = f => (f.b & BTN.R ? 1 : f.b & BTN.L ? -1 : 0);

// ---------- El cabro ----------
function golpe(s, f, m) { if (m === 'ea' && f.lar) m = 'eaL'; if (m === 'ea' && f.vv > 0) { f.vv--; m = 'eaV'; } f.cg = 0; const d = dir(f); if (d) f.f = d; else if (f.gr) apunta(s, f); f.e = 'golpe'; f.m = m; f.t = 0; f.tq = []; f.co = 0; f.cm = f.c === 'migue' && (f.cq > 0 || enCompas(s.n)) ? 1 : 0; f.ar = gol(f).arm ? 1 : 0; ev({ t: 'golpe', p: f.pid, k: m }); return true; }
// Sin dirección pulsada, si delante no hay nadie y detrás sí, se gira
function apunta(s, f) { let a = 0, b = 0; for (const e of s.en) if (e.hp > 0 && Math.abs(e.y - f.y) < 7000 && junto(e, f, 3000)) { const d = (e.x - f.x) * f.f; if (d > -800 && d < 11000) a = 1; if (d < -800 && d > -9500 && !ENEMIGOS[e.k].quieto) b = 1; } if (b && !a) f.f = -f.f; }
const PIE = new Set(['p1', 'p2', 'p3', 'b2']), MANO = new Set(['g1', 'g2', 'g3', 'b1']), sello = f => (baja(f) ? 'mano2' : dir(f) ? 'pies' : 'cab');
function elige(s, f, or = 0, tras = '') {
  const G = cab(f).golpes, vale = m => G[m] && G[m].or > or && !!G[m].aire === !f.gr;
  if (s.fase === 'entra') return false;
  if (f.bE > 0) {
    if (f.gr && f.b & BTN.U && f.ki >= MAX && or < 6) { f.bE = 0; f.ki = 0; golpe(s, f, 'super'); f.inv = 80; f.us = s.n; f.dd = 0; { const o = HO && s.a.find(p => p !== f && vivo(p) && s.n - p.us < DUO && !p.dd); if (o) { f.dd = 1; o.us = -9999; f.us = -9999; ev({ t: 'duo', p: f.pid, q: o.pid, x: f.x, y: f.y }); } } s.pausa = FOTO; s.cine = f.pid; ev({ t: 'cine', p: f.pid }); return true; }
    if (f.gr && baja(f) && !or && f.tn > 0) { f.bE = 0; return golpe(s, f, 'trago'); }
    const q = !f.gr ? 'eA' : sube(f) ? 'eb' : dir(f) ? 'ea' : 'e'; let m = q, cu = COSTE[q]; if (m === 'e' && f.sin && G.lata) { m = 'lata'; cu = 500; }
    if (vale(m)) { f.bE = 0; if (f.ki < cu) { ev({ t: 'sinki', p: f.pid }); m = f.gr ? 'g3' : 'a3'; if (!vale(m)) return false; } else f.ki -= cu; return golpe(s, f, m); }
  }
  if (f.bA > 0 && !or) {
    if (f.ob) { f.bA = 0; return golpe(s, f, f.gr ? 'tira' : 'tiraA'); }
    if (cogible(s, f)) { f.bA = 0; f.vx = 0; return golpe(s, f, 'coge'); }
  }
  if (f.bA > 0 && f.bK > 0 && f.gr) { const m = sello(f); if (vale(m)) { f.bA = f.bK = 0; return golpe(s, f, m); } }
  if (f.bK > 0) { const b = baja(f), m = f.gr ? (f.e === 'corre' || f.e === 'dash' ? 'desliza' : sube(f) ? 'p3' : b ? (vale('b2') ? 'b2' : 'abajo') : ['p1', 'p2', 'p3'].find(k => vale(k) && k !== tras)) : b || !vale('k1') ? 'k2' : 'k1'; if (m && vale(m)) { f.bK = 0; return golpe(s, f, m); } }
  if (f.bA > 0) { const m = f.gr ? (f.e === 'corre' || f.e === 'dash' ? 'hombro' : sube(f) ? 'lanza' : baja(f) ? (vale('b1') ? 'b1' : 'abajo') : ['g1', 'g2', 'g3'].find(k => vale(k) && k !== tras)) : ['a1', 'a2', 'a3'].find(k => vale(k) && k !== tras); if (m && vale(m)) { f.bA = 0; return golpe(s, f, m); } }
  return false;
}
function salta(f, k = 1) { const C = cab(f), a = (f.al === 1 ? 1.28 : 1) + f.c3 * 0.08; pasa(f, 'salto'); f.gr = 0; f.vy = c2(C.salto * k * a * 1.02); f.bJ = 0; }
// Tras moverse junto a una tarima: por la rampa se sube y se baja andando; contra el canto no se pasa. Devuelve 1 si ha chocado
function tarima(s, f, x0, ho0) {
  const E = etapa(s.et); if (!E.altos) return 0; const u = alza(E, f.x, f.ho, s.rj); if (f.y >= u) { if (f.gr && u && f.y - u <= 1200) f.y = u; else if (f.gr && !u && f.y <= 1200) f.y = 0; return 0; }
  if (u - f.y <= 1200) { if (f.gr || f.vy <= 0) f.y = u; return 0; }
  if (alza(E, f.x, ho0, s.rj) <= f.y + 1200) f.ho = ho0; else if (alza(E, x0, f.ho, s.rj) <= f.y + 1200) f.x = x0; else { // un empujón lo ha metido en el canto: sale por el lado más cercano
    const q = E.altos.find(q => f.x >= q.x0 * 100 && f.x < q.x1 * 100 && f.ho <= q.hh * 100), L = [[f.x - q.x0 * 100, q.x0 * 100 - 1, f.ho], [q.x1 * 100 - f.x, q.x1 * 100, f.ho], [q.hh * 100 - f.ho, f.x, q.hh * 100 + 1]].filter(o => o[0] < 4000 && alza(E, o[1], o[2], s.rj) <= f.y + 1200).sort((a, b) => a[0] - b[0])[0]; if (L) { f.x = L[1]; f.ho = L[2]; } else f.y = u;
  } return 1;
}
const LIBRE = new Set(['quieto', 'anda', 'cubre', 'corre', 'dash', 'salto']);

function mueve(s, f) {
  const C = cab(f), vel = (f.rap > 0 ? 125 : f.rap < 0 ? 85 : 100) * (f.al === 2 || f.al === 5 ? 0.62 : 1) + f.c2 * 13, d = dir(f), dz = hacia(f), y0 = f.y, x0 = f.x, ho0 = f.ho; f.t++;
  if (f.ob && ['dano', 'vuela', 'tirado', 'ko'].includes(f.e)) sueltaCosa(s, f);
  if (f.inv > 0) f.inv--; if (f.cq > 0) f.cq--; if (f.fu > 0) f.fu--; if (f.ct > 0 && --f.ct === 0) f.c1 = f.c2 = f.c3 = 0; if (f.baj > 0) f.baj--; if (f.rap > 0) { if (--f.rap === 0 && C.trago.baja) f.rap = -C.trago.baja; } else if (f.rap < 0) f.rap++;
  if (f.al && --f.alt <= 0) { if (f.al !== 5) ev({ t: 'sobrio', p: f.pid }); f.al = f.alt = 0; } if (f.cxt > 0 && --f.cxt === 0) f.cx = 0; if (f.ki < 3000 && s.n % 8 === 0) f.ki += 16;
  const suela = f.gr && !['ko', 'tirado'].includes(f.e); const v0 = f.vx, piso0 = f.gr;
  switch (f.e) {
    case 'quieto': case 'anda': case 'cubre':
      if (s.fase === 'fin') { f.vx = 0; if (s.ft > 60) pasa(f, 'victoria'); break; }
      if (!HO && f.bJ > 0 && f.b & BTN.D && f.y > 0 && !debajoSuelo(s, f)) { f.bJ = 0; f.baj = 14; f.gr = 0; pasa(f, 'salto'); f.vy = -100; break; }
      if (elige(s, f)) { f.vx = 0; break; } if (f.bB > 0) { f.bB = 0; f.vx = 0; golpe(s, f, 'burla'); break; }
      if (f.bD > 0 && dz) { f.bD = 0; if (d) f.f = d; pasa(f, 'rueda'); f.st = d ? 3 : 2; f.vh = dz * (d ? 380 : 540); ev({ t: 'rueda', p: f.pid, x: f.x, y: f.y }); break; }
      if (f.bD > 0) { f.bD = 0; if (f.b & BTN.D) { f.st = 0; if (d) f.f = d; pasa(f, 'rueda'); ev({ t: 'rueda', p: f.pid, x: f.x, y: f.y }); } else { if (d) f.f = d; pasa(f, d ? 'dash' : 'atras'); ev({ t: 'dash', p: f.pid, x: f.x, y: f.y }); } break; }
      if (f.bJ > 0) { salta(f); f.vx = ent(c2(C.avance) * d * vel / 100); ev({ t: 'salto', p: f.pid, n: 1, x: f.x, y: f.y }); break; }
      if (!HO && f.b & BTN.D) { if (f.e !== 'cubre') pasa(f, 'cubre'); if (d) f.f = d; f.vx = 0; break; }
      if (d) f.f = d; f.vx = ent(c2(C.anda) * d * vel / 100); if (dz) { f.vh = ent(c2(C.anda * 0.68) * dz * vel / 100); if (d) f.vx = ent(f.vx * 0.86); } if ((d || dz) && f.e !== 'anda') pasa(f, 'anda'); if (!d && !dz && f.e !== 'quieto') pasa(f, 'quieto'); break;
    case 'dash': case 'corre':
      f.vx = ent(c2(C.corre) * f.f * vel / 100 * (f.e === 'dash' ? (f.t < 12 ? 1 : 0.7) : 0.82)); if (d && d !== f.f) { f.f = d; pasa(f, 'anda'); break; } if (f.t > 3 && elige(s, f)) break;
      if (f.t > 3 && f.bJ > 0) { salta(f); f.vx = ent(c2(C.avance) * f.f * 1.75 * vel / 100); ev({ t: 'salto', p: f.pid, n: 1, x: f.x, y: f.y }); break; }
      if (dz) f.vh = ent(c2(C.corre * 0.36) * dz * vel / 100); if (!HO && f.t > 6 && f.b & BTN.D) { pasa(f, 'rueda'); f.st = 0; ev({ t: 'rueda', p: f.pid, x: f.x, y: f.y }); break; } if (f.e === 'dash' ? f.t > 13 : !d) pasa(f, d ? 'corre' : 'quieto'); break;
    case 'rueda': if (f.t > 2 && f.t < 21) f.inv = Math.max(f.inv, 2); f.vx = f.t < 21 ? ent(c2([7.2, 7.2, 0, 5][f.st] ?? 7.2) * f.f * vel / 100) : ent(f.vx * 0.72); if (f.t > 20) f.vh = ent(f.vh * 0.72); if (f.t > 27) pasa(f, d ? 'corre' : 'quieto'); break;
    case 'atras': if (f.t === 1) { f.vx = -c2(C.corre) * f.f; f.inv = Math.max(f.inv, 12); } else f.vx = ent(f.vx * 0.91); if (f.t > 16) pasa(f, 'quieto'); break;
    case 'salto':
      if (f.t > 2 && elige(s, f)) break;
      if (f.bJ > 0 && !f.sa && f.t > 5) { salta(f, 0.9); f.sa = 1; f.vx = ent(c2(C.avance) * 1.15 * d * vel / 100); ev({ t: 'salto', p: f.pid, n: 2, x: f.x, y: f.y }); }
      if (f.bD > 0 && !f.da) { f.bD = 0; f.da = 1; f.f = d || f.f; f.vx = c2(C.corre * 1.05) * f.f; f.vy = 180; f.t = 0; ev({ t: 'dash', p: f.pid, k: 2, x: f.x, y: f.y }); }
      if (dz) f.vh = ent(c2(C.anda * 0.6) * dz * vel / 100); if (d) f.f = d; f.vx += d * 26; if (!d) f.vx = ent(f.vx * 0.96); f.vx = lim(f.vx, -c2(C.corre * 0.86), c2(C.corre * 0.86)); if (f.vy > 0 && !(f.b & BTN.JUMP) && f.t > 4 && !f.da) f.vy = ent(f.vy * 0.86); break; // soltar pronto da un salto corto
    case 'aterriza': f.vx = ent(f.vx * 0.6); if (f.t > f.st) pasa(f, 'quieto'); break;
    case 'golpe': curso(s, f); if (f.dd && f.m === 'super' && f.t === 52) { f.dd = 0; duo(s, f); } break;
    case 'dano': f.vx = ent(f.vx * 0.86); if (f.so) { if (f.bA > 0 || f.bK > 0 || f.bJ > 0) { f.bA = f.bK = f.bJ = 0; f.st -= 13; ev({ t: 'forcejea', p: f.pid }); } if (--f.so <= 0 || f.t >= f.st) { f.so = 0; f.inv = 40; pasa(f, 'quieto'); } break; } if (f.t >= f.st) pasa(f, f.gr ? 'quieto' : 'salto'); break;
    case 'guarda': f.vx = ent(f.vx * 0.8); if (f.t >= f.st) pasa(f, 'quieto'); break;
    case 'vuela': break;
    case 'tirado': f.vx = ent(f.vx * 0.8); f.inv = 2; if (f.hp <= 0) { if (f.t > 20) { pasa(f, 'ko'); f.rev = 480; f.ko++; ev({ t: 'ko', p: f.pid, x: f.x, y: f.y }); } } else if (f.t > (f.b & 19 || f.bA || f.bK ? 8 : 20)) { pasa(f, 'levanta'); f.vx = c2(5.5) * d; f.inv = 60; } break;
    case 'levanta': f.vx = ent(f.vx * 0.93); if (f.t > (f.b & 19 || f.bD ? 11 : 17)) pasa(f, 'quieto'); break;
    case 'ko': f.vx = 0; break;
    case 'victoria': f.vx = 0; break;
    default: pasa(f, 'quieto');
  }
  // Suelo helado: al andar cuesta arrancar, girar y pararse. Los golpes y las esquivas mandan igual
  if (HO && piso0 && f.gr && ['quieto', 'anda'].includes(f.e) && s.fase === 'juega' && etapa(s.et).hielo) f.vx = v0 + lim(f.vx - v0, -20, 20);
  // Por la calle: hacia el fondo y hacia la pantalla. Al pegar, el cuerpo se arrima un poco a la línea de quien tiene delante
  if (HO) {
    if (f.e === 'golpe') { const g = gol(f), e = f.gr && f.t <= g.i + 1 && f.m !== 'super' && g.gs?.length && delante(s, f); f.vh = e ? lim(e.ho - f.ho, -190, 190) : f.gr && LIGERO.has(f.m) ? ent(c2(C.anda * 0.3) * dz) : f.gr ? 0 : ent(c2(C.anda * 0.4) * dz); }
    else if (!['rueda'].includes(f.e) && !(dz && ['quieto', 'anda', 'corre', 'dash', 'salto'].includes(f.e))) f.vh = 0;
    f.ho = lim(f.ho + f.vh, 0, HO);
  }
  if (f.e === 'golpe' && f.gr && f.vy > 0) f.gr = 0;
  if (!f.gr) { const g = f.e === 'golpe' ? gol(f) : null; if (!(g?.cae && f.t <= g.cae.en)) f.vy = Math.max(f.vy - GRAV, -1500); f.y += f.vy; const h = posa(s, f, y0); if (h !== null) cae(s, f, h); }
  f.x += f.vx + (f.gr ? cinta(s, f.x, f.y) : 0); const Z = zona(s), E = etapa(s.et), a = Z && (HO || f.x > Z.x0 * 100) ? Z.x0 * 100 + 2000 : 2000, b = Z && f.x < Z.x1 * 100 ? Z.x1 * 100 - 2000 : E.largo * 100; if (HO && Z && f.x < a) f.x += Math.min(700, a - f.x); else if (f.x < a && f.x > a - 9000 || f.x < 2000) f.x = a; if (f.x > b && f.x < b + 9000) f.x = b;
  tarima(s, f, x0, ho0); if (f.gr && !suelo(s, f.x, f.y, f.ho) && f.e !== 'ko') { f.gr = 0; if (LIBRE.has(f.e) || f.e === 'aterriza') pasa(f, 'salto'); f.vy = Math.min(0, f.vy); }
  if (f.gr && suela && fijo(s, f.x - 7000, f.y) && fijo(s, f.x + 7000, f.y)) { f.sx = f.x; f.sy = f.y; }
  if (f.y < HOYO) { f.hp = Math.max(0, f.hp - 180); f.vx = f.vy = 0; ev({ t: 'zanja', p: f.pid, x: f.x }); f.x = f.sx; f.y = f.sy; f.gr = 1; if (f.hp <= 0) { pasa(f, 'tirado'); } else { f.y += 5000; f.gr = 0; pasa(f, 'salto'); f.inv = 90; } }
}
const delante = (s, f) => { let b = null, m = 11000; for (const e of s.en) { const d = (e.x - f.x) * f.f; if (e.hp > 0 && d > -1200 && d < m && junto(e, f, 3800)) { m = d; b = e; } } return b; };
// En la calle ancha nadie se sale de la pantalla: el grupo se estira hasta un tope; quien va delante se frena y quien va detrás recibe un tirón
export const CORREA = [0, 0, 52000, 60000, 68000, 76000];
function correa(s) { const L = s.a.filter(vivo); if (L.length < 2 || s.fase !== 'juega') return; const T = CORREA[Math.min(5, s.a.length)], a = L.reduce((p, q) => (q.x < p.x ? q : p)), b = L.reduce((p, q) => (q.x > p.x ? q : p)), k = b.x - a.x - T; if (k <= 0) return; const u = Math.min(ent(k / 2) + 1, 420); if (k > 60000) { a.x = b.x - T; return; } b.x -= Math.min(u * 2, Math.max(0, b.vx) + 60); if (a.gr && !['golpe', 'dano'].includes(a.e)) a.x += u; }
const LIGERO = new Set(['g1', 'g2', 'p1', 'p2', 'b1']), ATADO = new Set(['super', 'trago', 'burla', 'coge']);
const debajoSuelo = (s, f) => etapa(s.et).pisos.some(q => q.k === 'suelo' && f.x >= q.x0 * 100 && f.x <= q.x1 * 100 && Math.abs(q.y * 100 - f.y) < 100);
function cae(s, f, h) {
  const v = f.vy, x = f.x; f.y = h; f.vy = 0; f.gr = 1; f.sa = f.da = 0;
  if (f.bz) { if (['vuela', 'dano'].includes(f.e) || f.hp <= 0) f.bz = 0; else bomba(s, f); }
  if (f.e === 'vuela') { pasa(f, 'tirado'); f.inv = 2; ev({ t: 'cae', p: f.pid, x, y: h, v: -v }); return; }
  if (f.hp <= 0) return; // tumbado sin vida y resbalando de un bordillo: sigue tumbado. Si se levantara, ni jugaría ni se le podría ayudar
  if (f.e === 'golpe') { const g = gol(f); if (g.fin || g.cae) { f.t = Math.max(f.t, g.i + g.a); f.vx = 0; ev({ t: 'planta', p: f.pid, x, y: h, g: 1 }); return; } pasa(f, 'aterriza'); f.st = f.co ? 1 : 3; return; }
  if (f.e === 'dano') return; const toldo = etapa(s.et).pisos.some(q => REBOTA.has(q.k) && q.y * 100 === h && x >= q.x0 * 100 && x <= q.x1 * 100);
  if (toldo) { f.gr = 0; f.vy = c2(16.4); f.sa = 0; pasa(f, 'salto'); f.da = 1; ev({ t: 'toldo', p: f.pid, x, y: h }); return; }
  pasa(f, 'aterriza'); f.st = 2; ev({ t: 'posa', p: f.pid, x, y: h });
}

// La ronda de Luis: un chupito para él y otro para cada compañero que tenga al lado. Cada uno sube al azar fuerza, velocidad o salto, hasta tres a la vez
function ronda(s, f) { for (const p of s.a) { if (p !== f && (!vivo(p) || Math.abs(p.x - f.x) > 20000)) continue; const k = 1 + azar(s, 3); p.ct = 540; if (p.c1 + p.c2 + p.c3 < 3) p['c' + k]++; ev({ t: 'brindis', p: p.pid, k, n: p === f ? 0 : 1 }); } }
// El batido de El Vegano: sube un tanto por ciento de la vida
function sana(s, f, p, n) { const m = cab(p).vida; p.hp = Math.min(m, p.hp + ent(m * n / 100)); ev({ t: 'sana', p: p.pid }); }
// La vuelta de Sammy: arrastra hacia él a los que tiene a los lados
function arrima(s, f, R) { for (const e of s.en) { const D = ENEMIGOS[e.k], d = f.x - e.x, a = Math.abs(d); if (D.quieto || D.jefe || e.hp <= 0 || !e.gr || a > R || !junto(e, f, 6000) || !['anda', 'avisa', 'ataca', 'dano', 'mareo', 'cansado'].includes(e.e)) continue; if (a > 4600) e.x += Math.sign(d) * (D.dura ? 260 : 520); if (HO) e.ho += lim(f.ho - e.ho, -240, 240); } }
function curso(s, f) {
  const g = gol(f), fin = g.i + g.a + g.r, C = cab(f);
  if (f.m === 'trago' && f.t === 24) { const T = C.trago; f.tn--; f.ki = Math.min(MAX, f.ki + T.ki * 100); f.hp = Math.min(C.vida, f.hp + 200); if (T.duro) f.du = 1; if (T.compas) f.cq = T.compas * 2; if (T.chupito) ronda(s, f); if (T.rap) f.rap = T.rap; if (T.largo) f.lar = 1; if (T.fuerza) f.fu = T.fuerza; if (T.vuelven) f.vv = T.vuelven; if (T.cura) sana(s, f, f, T.cura); for (const p of s.a) if ((T.reparte || T.contagia) && p !== f && vivo(p) && Math.abs(p.x - f.x) < 20000) { if (T.reparte) sana(s, f, p, T.reparte); if (T.contagia) { p.rap = Math.max(p.rap, T.contagia); ev({ t: 'contagia', p: p.pid }); } } f.ba++; ev({ t: 'trago', p: f.pid }); }
  if (g.carga && f.t > g.carga.en && f.t <= g.i && f.cg < g.carga.max && f.b & BTN.SPEC) { f.t = g.carga.en; if (++f.cg === g.carga.max) ev({ t: 'cargado', p: f.pid }); }
  if (g.atrae && f.t > 3 && f.t < g.i) arrima(s, f, g.atrae);
  if (f.m === 'coge' && f.t === 5) recoge(s, f, MC); if ((f.m === 'tira' || f.m === 'tiraA') && f.t === g.i && f.ob) lanza(s, f, MC);
  if (f.m === 'burla' && f.t === 60) f.ki = Math.min(MAX, f.ki + 1000);
  if (g.bebe === f.t) ronda(s, f); if (g.para && f.t === g.para[1]) f.ki = Math.min(MAX, f.ki + 1000); // si nadie pica, se le devuelve la mitad
  if (g.inv && f.t < g.inv[1]) f.inv = Math.max(f.inv, 1); if (g.arm && f.t === g.arm[1]) f.ar = 0;
  if (g.mov) { let v = null; for (const m of g.mov) if (f.t >= m[0]) v = m; if (v) { if (v[2]) { if (f.t === v[0]) { f.vx = c2(v[1]) * f.f; f.vy = c2(v[2]); f.gr = 0; } } else f.vx = c2(v[1]) * f.f; } } else if (f.gr && !g.cae) f.vx = LIGERO.has(f.m) && dir(f) === f.f ? ent(c2(C.anda * 0.45) * f.f) : ent(f.vx * 0.8);
  if (g.pasea) f.vx = ent(dir(f) * C.anda * 80);
  if (g.cae) { if (f.t < g.cae.en) { f.vx = ent(f.vx * 0.8); f.vy = 0; } else if (f.t === g.cae.en) { f.vx = c2(g.cae.vx) * f.f; f.vy = c2(g.cae.vy); } if (!f.gr && f.t >= g.i + g.a - 1) f.t = g.i + g.a - 1; }
  if (g.fin && !f.gr && f.t >= g.i + g.a - 1) f.t = g.i + g.a - 1;
  if (g.tiro && (f.t === g.tiro.en || g.tiro.mas?.includes(f.t))) { const T = g.tiro; s.pr.push({ id: s.id++, p: f.pid, c: f.c, m: f.m, k: T.k, x: f.x + T.x * 100 * f.f, y: f.y + T.y * 100, vx: (c2(T.vx) + (T.brio && g.carga ? ent(c2(T.brio) * f.cg / g.carga.max) : 0)) * f.f, vy: c2(T.vy), t: 0, on: T.rebota || 1, q: 0, hs: 0, w: 0, ho: f.ho, vh: HO && T.abre ? T.abre[1 + (T.mas || []).indexOf(f.t)] : 0 }); if (T.queda) f.sin = 1; ev({ t: 'tira', p: f.pid, k: T.k }); }
  if (f.t < 5 && !f.co && f.gr && (MANO.has(f.m) ? f.bK > 5 : PIE.has(f.m) && f.bA > 5)) { f.bA = f.bK = 0; golpe(s, f, sello(f)); return; }
  if (g.sigue && f.co && f.t === g.i + g.a + 3) { golpe(s, f, g.sigue); return; }
  if (f.co) {
    if (g.lanza && (f.bJ > 0) && f.t > g.i + 2) { f.bA = f.bJ = f.bK = 0; pasa(f, 'salto'); f.gr = 0; f.vy = c2(14); f.vx = 120 * f.f; ev({ t: 'salto', p: f.pid, n: 3, x: f.x, y: f.y }); return; }
    if (f.bD > 0 && f.gr && f.t > g.i + g.a) { f.bD = 0; if (dir(f)) f.f = dir(f); { const z = hacia(f); pasa(f, z || f.b & BTN.D ? 'rueda' : 'dash'); f.st = z ? (dir(f) ? 3 : 2) : 0; if (z) f.vh = z * (dir(f) ? 380 : 540); } ev({ t: 'dash', p: f.pid, x: f.x, y: f.y }); return; } // salir de la cadena esquivando
    if (elige(s, f, g.or, f.m)) return;
  }
  // Pasado el golpe, moverse, saltar o esquivar corta la recogida: nadie se queda clavado por fallar
  if (f.gr && !g.fin && !g.cae && !g.echa && !ATADO.has(f.m) && f.t > g.i + g.a + g.r * 0.35 && f.t < fin && (dir(f) || hacia(f) || f.bJ > 0 || f.bD > 0)) { pasa(f, 'quieto'); return; }
  if (f.t >= fin) { if (g.echa) { pasa(f, 'tirado'); f.vx = 0; } else pasa(f, f.gr ? 'quieto' : 'salto'); }
}

const MR = { ev: e => ev(e), nace, tira, vivo, azar, recibe: (...a) => recibe(...a), sacude: (...a) => sacude(...a), cae: (...a) => poncosa(...a), suelta: (...a) => suelta1(...a), vida: p => cab(p).vida, refuerzo, poste: e => ENEMIGOS[e.k].quieto };
const MC = { ev, debajo, cruza, punto, cuerpoE, da: (...a) => da(...a), cinta, suelta: (...a) => sueltaCosa(...a), pasa, vivo, recibe: (...a) => recibe(...a), vida: f => cab(f).vida, grande: e => ENEMIGOS[e.k].grande, quieto: e => ENEMIGOS[e.k].quieto, jefe: e => ENEMIGOS[e.k].jefe, sacude: (...a) => sacude(...a), cuerpo: f => cuerpo(f) };

// ---------- Golpes del cabro ----------
function pega(s, f) {
  const g = gol(f);
  g.gs.forEach((h, i) => {
    if (f.t < h.t || f.t >= h.t + h.a) return; if (g.crece) h = { ...h, d: ent(h.d * (100 + ent(70 * f.cg / g.carga.max)) / 100), caja: [h.caja[0], h.caja[1] + ent(g.crece * f.cg / g.carga.max), h.caja[2], h.caja[3]] }; const A = caja(f, h.caja), W = f.m === 'super' ? 8000 : f.m[0] === 'e' ? 3400 : (h.peso || 0) > 1 ? 2800 : 2200; // W: el ancho del golpe, calle adentro y calle afuera
    for (const e of s.en) { const c = e.id * 16 + i; if (f.tq.includes(c) || e.hp <= 0 && e.e !== 'vuela' || !junto(e, f, W + (ENEMIGOS[e.k].grande ? 600 : 0))) continue; const B = cuerpoE(e); if (!cruza(A, B)) continue; f.tq.push(c); const [x, y] = punto(A, B); const D = ENEMIGOS[e.k], tras = h.cambia && !D.dura && !D.quieto && !D.jefe; if (da(s, f, e, h, x, y, tras ? -f.f : f.f, 0)) { f.co = 1; if (h.cambia) f.lar = 0; if (tras) e.x = f.x - 2600 * f.f; } }
    for (const p of s.pr) if (p.k === 'pelota' && p.p && p.on && p.t > 12 && !f.tq.includes(1e6 + p.id) && junto(p, f, 3400) && cruza(A, [p.x - 2200, p.x + 2200, p.y - 2200, p.y + 2200])) { f.tq.push(1e6 + p.id); p.vx = 1250 * f.f; p.vy = 220; p.vh = 0; p.w = 0; p.on = Math.min(5, p.on + 2); f.co = 1; f.hs = 3; ev({ t: 'devuelve', p: f.pid, k: p.id, x: p.x, y: p.y }); }
    for (const p of s.pr) if (!p.p && p.on && !p.w && !TIRO_E[p.k].suelo && junto(p, f, 3000) && Math.abs(p.x - (A[0] + A[1]) / 2) < (A[1] - A[0]) / 2 + 1400 && p.y > A[2] - 1400 && p.y < A[3] + 1400) { p.p = f.pid; p.c = f.c; p.m = 'dev'; p.vx = c2(9.5) * f.f; p.vy = 260; p.vh = 0; p.t = p.w = 0; f.co = 1; f.hs = 4; ev({ t: 'devuelve', p: f.pid, k: p.id, x: p.x, y: p.y }); }
    if (f.al === 4) for (const q of s.a) { const c = -q.pid * 16 - i; if (q === f || !vivo(q) || q.inv > 0 || f.tq.includes(c) || !junto(q, f, W)) continue; const B = cuerpo(q); if (cruza(A, B)) { f.tq.push(c); const [x, y] = punto(A, B); recibe(s, q, { d: ent(h.d * 0.4), sale: h.vy > 4 }, f.f, x, y, 0); } }
  });
}
// Un golpe a un enemigo. tiro: no hay parón para quien lo lanzó
function da(s, f, e, h, x, y, d, tiro) {
  const D = ENEMIGOS[e.k]; if (e.inv > 0 || e.e === 'muere') return 0;
  if (D.poste) { e.hp -= h.d; e.o = f.pid; f.co = 1; if (!tiro) f.hs = 4; e.hs = 4; f.ki = Math.min(MAX, f.ki + 120); const u = e.hp <= 0 ? 1 : 0; ev({ t: 'da', p: f.pid, q: e.id, x, y, d: h.d, g: h.peso || 0, n: 0, f: d, c: 0, l: 0, u, z: 0 }); if (u) { e.hp = 0; e.q = 9; premio(s, e); ev({ t: 'calla', e: e.id, x: e.x, y: e.y }); } return 1; }
  if (D.quieto) { e.hp = 0; e.q = 9; f.ba += 0; premio(s, e); ev({ t: 'rompe', e: e.id, k: e.k, x: e.x, y: e.y }); if (!tiro) f.hs = 3; return 1; }
  if (e.hp <= 0) return 0;
  if (D.chispa && e.e === 'ataca' && !tiro && f.m !== 'super') { if (f.inv <= 0) recibe(s, f, { d: 60, fijo: 1 }, Math.sign(f.x - e.x) || 1, x, y); return 0; } // encendida, tocarla da calambre: con un objeto o esperando
  if (e.e === 'aspira' && h.cosa) { ev({ t: 'traga', q: e.id, x: e.x, y: e.y + D.al * 70 }); e.hp = Math.max(1, e.hp - ent(h.d * 1.6)); e.gu = D.dura; pasa(e, 'mareo'); e.st = 210; e.vx = 0; return 1; } // se atraganta con lo que le tiren
  const contra = e.e === 'ataca' ? 1 : 0, cara = D.guardia && ['anda', 'entra', 'avisa'].includes(e.e) && Math.sign(f.x - e.x) === (D.espalda ? -e.f : e.f), tapa = cara && !h.cosa && !ROMPE.has(f.m) ? 1 : 0, cansa = D.dura && (e.e === 'cansado' || e.e === 'mareo' || D.guardia && !cara), k = ESCALA[Math.min(ESCALA.length - 1, e.cx)], q = Math.max(1, ent(h.d * k / 100 * (contra ? 1.2 : 1) * (cansa ? 1.35 : tapa ? 0.15 : D.dura ? 0.8 : 1) * (f.cm ? 1.35 : 1) * (1 + f.c1 * 0.15) * (f.fu > 0 ? 1.2 : 1))); if (f.cm === 1) { f.cm = 2; ev({ t: 'acompas', p: f.pid }); }
  // Entre dos: si otro cabro acaba de darle, el golpe cuenta más y los dos ganan Ki
  let dos = 0; if (e.o2 && e.o2 !== f.pid && s.n - e.n2 < 26) { const o = s.a.find(p => p.pid === e.o2); if (o) { dos = 1; e.o2 = 0; e.n2 = s.n + 50; for (const p of [f, o]) p.ki = Math.min(MAX, p.ki + 500); ev({ t: 'ados', p: f.pid, q: e.id, x: e.x, y: e.y + D.al * 100 }); } } else if (s.n >= e.n2) { e.o2 = f.pid; e.n2 = s.n; }
  botin(s, e); if (dos) e.hp -= ent(q * 0.6) + 20; e.hp -= q; f.dt += q; f.cx++; f.cxt = 100; f.mc = Math.max(f.mc, f.cx); if (f.m !== 'super') f.ki = Math.min(MAX, f.ki + Math.max(60, ent(h.d * 3.4))); e.o = f.pid;
  const muerto = e.hp <= 0, firme = D.dura && !cansa && !muerto, P = (h.p < 9 ? 3 : h.p < 12 ? 4 : 6) + (muerto ? 1 : 0); if (!tiro) f.hs = firme ? Math.min(P, 4) : P; e.hs = firme ? 3 : P;
  ev({ t: 'da', p: f.pid, q: e.id, x, y, d: q, g: h.peso || 0, n: f.cx, f: d, c: contra, l: h.lanza ? 1 : 0, u: muerto ? 1 : 0, z: tapa ? 2 : firme ? 1 : 0 });
  if (firme) { e.gu -= Math.max(1, ent(h.d * (h.g ? 1.15 : 1) * (cara && !tapa ? 2 : 1) / (D.jefe ? 1 + (HO ? 1 : 0.7) * (s.a.length - 1) : 1))); /* a un jefe entre muchos no se le aturde sin parar: tiene que poder pelear */ if (e.gu <= 0) { e.gu = D.dura; pasa(e, 'mareo'); e.st = D.jefe ? 150 : 110; e.vx = 0; e.cx = 0; ev({ t: 'rota', q: e.id, x: e.x, y: e.y + D.al * 100 }); } return 1; }
  if (D.jefe) { if (muerto) { e.hp = 0; pasa(e, 'vuela'); e.gr = 0; e.vx = 380 * d; e.vy = 900; ev({ t: 'jefeko', q: e.id, x: e.x, y: e.y }); } else e.f = -d; return 1; }
  e.cx++; e.f = -d; const sale = h.vy || !e.gr || muerto || D.vuela;
  if (sale) { pasa(e, 'vuela'); let vy = h.vy ?? 3.2; if (h.vy < 0 && e.gr) vy = 5; if (muerto) vy = Math.max(vy, 6.5); if (vy > 0) vy = Math.max(3, vy / D.peso - Math.max(0, e.cx - 6) * 0.5); e.vy = c2(vy); e.vx = c2(h.em * (muerto ? 1.35 : 1) / Math.sqrt(D.peso)) * d; e.gr = 0; e.q = Math.abs(e.vx) > 420 ? 1 : 0; if (!tiro && !f.gr && h.vy > 0) { f.vy = Math.max(f.vy, e.vy - 60); f.vx = ent((e.x - f.x - f.f * 3000) / 14); } }
  else if (h.ef?.para) { pasa(e, 'mareo'); e.st = h.ef.para; e.vx = 0; if (h.ef.tipo) ev({ t: 'parado', e: e.id, k: h.ef.tipo, x: e.x, y: e.y + D.al * 100 }); }
  else { pasa(e, 'dano'); e.st = Math.max(12, h.at + 4); e.vx = c2(h.em) * d; }
  return 1;
}
// El ladrón suelta lo robado en cuanto le dan
function botin(s, e) { if (!e.bo && !e.bk) return; if (e.bk) poncosa(s, e.bk, e.x, e.y + 5000, 520, e.ho); for (let i = 0; i < e.bo; i++) suelta1(s, 'chapa', e.x, e.y + 2400, (i - (e.bo - 1) / 2) * 110, 560 + i % 3 * 80, e.ho); e.bo = e.bk = 0; ev({ t: 'recupera', e: e.id, x: e.x, y: e.y + 8000 }); }
// Lo que abre la guardia de un portero: por abajo, con las dos manos, lanzándolo o con el súper. Por la espalda entra todo
const ROMPE = new Set(['abajo', 'b1', 'b2', 'desliza', 'mano2', 'lanza', 'super', 'k2']);
// La bombona estalla: si la ha lanzado un cabro, solo daña a los suyos
function boom(s, e, nuestra) {
  const D = ENEMIGOS[e.k], R = D.revienta, y = e.y + 2600; e.hp = 0; e.q = 9; ev({ t: 'boom', e: e.id, x: e.x, y, k: nuestra }); if (nuestra) { premio(s, e); const p = s.a.find(q => q.pid === e.o); if (p) p.ba++; }
  const toca = (o, h) => Math.abs(o.x - e.x) < R && junto(o, e, 4500) && Math.abs(o.y + h - y) < R;
  if (!nuestra && s.fase === 'juega') for (const p of s.a) if (vivo(p) && p.inv <= 0 && p.e !== 'tirado' && toca(p, 4500)) recibe(s, p, { d: D.d, sale: 1, recio: 1 }, Math.sign(p.x - e.x) || 1, p.x, p.y + 4500);
  for (const r of s.en) if (r !== e && r.hp > 0 && r.e !== 'muere' && toca(r, 3000)) sacude(s, r, 170, Math.sign(r.x - e.x) || 1, e.o);
}
// Golpe del decorado a un enemigo
function sacude(s, r, d, f, o) { const D = ENEMIGOS[r.k]; if (D.poste && r.hp > d) { r.hp -= d; return; } if (D.quieto) { r.hp = 0; r.q = 9; premio(s, r); ev({ t: 'rompe', e: r.id, k: r.k, x: r.x, y: r.y }); return; } if (r.inv > 0) return; botin(s, r); r.hp -= d; r.o = o || r.o; r.inv = 10; if (D.jefe) { r.hp = Math.max(1, r.hp); return; } if (D.dura && r.hp > 0) { pasa(r, 'mareo'); r.st = 90; r.vx = 0; return; } pasa(r, 'vuela'); r.gr = 0; r.q = 0; r.f = -f; r.vx = 420 * f; r.vy = 760; }
function prensas(s) {
  for (const q of etapa(s.et).prensas) { const t = prensa(s, q).t, W = PRENSA.ancho * 100, X = q.x * 100, Y = q.y * 100, dentro = o => Math.abs(o.x - X) < W + 900 && o.y > Y - 800 && o.y < Y + 12000; if (t === PRENSA.abajo - 1) ev({ t: 'prensa', x: X, y: Y, k: q.fase }); if (t < PRENSA.cae + 2 || t > PRENSA.abajo) continue;
    if (s.fase === 'juega') for (const p of s.a) if (vivo(p) && p.inv <= 0 && p.e !== 'tirado' && dentro(p)) recibe(s, p, { d: 170, sale: 1, fijo: 1 }, p.x < X ? -1 : 1, p.x, p.y + 6000);
    for (const e of s.en) if (e.hp > 0 && e.e !== 'muere' && dentro(e)) sacude(s, e, 300, e.x < X ? -1 : 1, 0); }
}
function helada(s, e, alc) { ev({ t: 'helada', e: e.id, x: e.x, y: e.y + 9000, f: e.f }); for (const p of s.a) { const d = (p.x - e.x) * e.f; if (!vivo(p) || p.inv > 0 || p.e === 'tirado' || d < 1500 || d > alc || p.y > e.y + 7600 || !junto(p, e, 4200)) continue; if (recibe(s, p, { d: 60 }, e.f, p.x, p.y + 4500) === 1 && p.hp > 0) { p.al = 5; p.alt = 170; } } }
function muere(s, e) {
  if (ENEMIGOS[e.k].revienta) { boom(s, e, 1); return; } e.e = 'muere'; e.t = 0; e.vx = 0; ev({ t: 'muere', e: e.id, k: e.k, x: e.x, y: e.y }); premio(s, e); const p = s.a.find(q => q.pid === e.o); if (p) p.ba++;
}
function suelta1(s, k, x, y, vx = 0, vy = 0, ho = 0) { s.ob.push({ id: s.id++, k, x, y, vx, vy, t: 0, ho }); }
function premio(s, e) { const D = ENEMIGOS[e.k]; let n = D.chapas || 0; if (D.suelta) { const k = D.suelta[e.id % 4 === 1 && s.a.some(p => p.hp < cab(p).vida * 0.5) ? 0 : azar(s, 4)]; if (k === 'chapas') n = 5; else suelta1(s, k, e.x, e.y + 2000, 0, 560, e.ho); } else if (azar(s, 100) < (D.grande ? 100 : 9)) suelta1(s, 'burger', e.x, e.y + 2000, 0, 620, e.ho); for (const [k, v] of [['lingote', 10], ['billete', 5]]) if (n > v + 1) { n -= v; suelta1(s, k, e.x, e.y + 2400, v === 5 ? 90 : -90, 700, e.ho); } for (let i = 0; i < n; i++) suelta1(s, 'chapa', e.x, e.y + 2400, (i - (n - 1) / 2) * 130, 560 + azar(s, 5) * 60, e.ho); }

// ---------- Enemigos ----------
function mueveE(s, e) {
  const D = ENEMIGOS[e.k], y0 = e.y, x0 = e.x, ho0 = e.ho; e.t++; if (e.inv > 0) e.inv--; if (D.quieto) { if (e.y === 0) e.y = alza(etapa(s.et), e.x, e.ho, s.rj); return; }
  switch (e.e) {
    case 'dano': e.vx = ent(e.vx * 0.86); if (e.t >= e.st) { pasa(e, 'anda'); e.cx = 0; } break;
    case 'mareo': e.vx = 0; if (e.t >= e.st) { pasa(e, 'anda'); if (D.jefe) e.t = 26; e.cx = 0; e.gu = D.dura || 0; } break;
    case 'vuela': if (e.q === 1) bolos(s, e); break;
    case 'tirado': e.vx = ent(e.vx * 0.82); if (e.hp <= 0) { if (e.t > (D.jefe ? 70 : 8)) muere(s, e); } else if (e.t > 26) { pasa(e, 'levanta'); e.inv = 16; } break;
    case 'levanta': e.vx = 0; if (e.t > 16) { pasa(e, 'anda'); e.cx = 0; } break;
    case 'muere': if (e.t > 24) e.q = 9; return;
    case 'cae': break;
    default: if (s.fase === 'fin') { e.vx = 0; break; } piensa(s, e, M);
  }
  if (HO) { if (!D.calle) sigue(s, e, D); else if (['dano', 'mareo', 'vuela', 'tirado', 'levanta', 'cae'].includes(e.e)) e.vh = 0; if (e.e === 'cae' && etapa(s.et).altos) { const p = s.a.find(q => q.pid === e.o); e.vh = p && e.vx === 0 && p.y > 3000 ? lim(p.ho - e.ho, -220, 220) : 0; } e.ho = lim(e.ho + e.vh, 0, HO); }
  const planea = D.vuela && !['vuela', 'tirado', 'dano', 'levanta'].includes(e.e); if (planea) { e.y += e.vy; e.gr = 0; const h = debajo(s, e.x, y0, e.ho); if (h !== null && e.y < h + 800) { e.y = h + 800; if (e.e === 'ataca') { e.vy = 420; } } }
  else if (!e.gr) { e.vy = Math.max(e.vy - (e.e === 'vuela' ? GRAV - 6 + Math.min(16, e.cx) : GRAV), -1500); e.y += e.vy; const h = posa(s, e, y0); if (h !== null) { e.y = h; e.vy = 0; e.gr = 1; if (e.e === 'vuela') { pasa(e, 'tirado'); e.q = 0; ev({ t: 'caeE', e: e.id, x: e.x, y: h, g: D.grande ? 2 : 0 }); } else if (e.e === 'cae') { pasa(e, 'anda'); ev({ t: 'caeE', e: e.id, x: e.x, y: h, g: 0 }); } } }
  e.x += e.vx + (e.gr ? cinta(s, e.x, e.y) : 0); if (tarima(s, e, x0, ho0) && e.gr && e.e === 'anda' && !D.jefe) { const p = s.a.find(q => q.pid === e.o); if (p && p.y > 3000 && e.t > 20) { pasa(e, 'cae'); e.gr = 0; e.vx = 0; e.vy = Math.max(1080, Math.floor(Math.sqrt(112 * (alza(etapa(s.et), e.x, 0, s.rj) + 1800)))); ev({ t: 'trepa', e: e.id, x: e.x, y: e.y }); } } if (e.gr && !planea && !suelo(s, e.x, e.y, e.ho)) { e.gr = 0; e.vy = 0; if (e.e !== 'vuela' && e.e !== 'ataca') pasa(e, e.hp > 0 ? 'cae' : 'vuela'); }
  if (e.hp <= 0 && !['vuela', 'tirado', 'muere'].includes(e.e)) { pasa(e, 'vuela'); e.gr = 0; } // un enemigo sin vida nunca puede quedarse en pie: cerraría la emboscada para siempre
  const Z = zona(s); if (Z && e.z && !['entra', 'vuela', 'huye'].includes(e.e)) e.x = lim(e.x, Z.x0 * 100 - 1500, Z.x1 * 100 + 1500); if (Z && e.z && e.e === 'vuela') { if (e.x < Z.x0 * 100 + 1000 || e.x > Z.x1 * 100 - 1000) { if (Z.reto?.k === 'peso' && s.ze < 0 && Math.abs(e.vx) > 260) { e.q = 9; const p = s.a.find(q => q.pid === e.o); if (p) p.ba++; ev({ t: 'fuera', e: e.id, x: e.x, y: e.y + 3000 }); return; } e.x = lim(e.x, Z.x0 * 100 + 1000, Z.x1 * 100 - 1000); if (Math.abs(e.vx) > 500) ev({ t: 'muro', x: e.x, y: e.y + 3000 }); e.vx = ent(-e.vx * 0.5); } }
  if (e.y < HOYO) { if (e.hp > 0) { e.hp = 0; const p = s.a.find(q => q.pid === e.o); if (p) p.ba++; } ev({ t: 'zanjaE', e: e.id, k: e.k, x: e.x }); e.q = 9; }
  if (!D.jefe && !s.a.some(p => Math.abs(p.x - e.x) < 110000)) e.q = 9; // se quedó muy lejos
}
// Los enemigos de las otras etapas, en una calle con profundidad: se ponen en la línea de su presa mientras andan o preparan el golpe
// Los de las etapas de antes, en una calle ancha: buscan tu línea al andar; en el aire, bajo la arena o rodando te siguen un poco
const SIGUE = { salton: 170, pisoton: 170, sello: 170, bajo: 210, licua: 110, coletazo: 0 };
function sigue(s, e, D) { const p = s.a.find(q => q.pid === e.o), W = !p ? 0 : e.k === 'dron' ? (['avisa'].includes(e.e) && e.t < 26 || e.e === 'recoge' || e.e === 'anda' ? 200 : 0) : e.k === 'medusa' && ['avisa', 'ataca'].includes(e.e) ? 70 : e.k === 'sandia' && e.e === 'ataca' ? 85 : e.e === 'ataca' && !e.gr ? (D.vuela ? 190 : 150) : e.e === 'licua' && e.t < 44 ? 0 : !e.gr || e.e === 'bajo' || e.e === 'licua' ? SIGUE[e.e] || 0 : 0; if (W) { const d = p.ho - e.ho; e.vh = Math.abs(d) < 200 ? 0 : lim(d, -W, W); return; }
  const a = p && (['anda', 'recoge', 'papeles', 'entra'].includes(e.e) || ['avisa', 'embiste'].includes(e.e) && e.t < 24), v = c2((D.vel || 1) * 0.6), d = a ? p.ho + (e.e === 'anda' && !D.jefe ? (e.id % 3 - 1) * 900 : 0) - e.ho : 0; e.vh = Math.abs(d) < 200 ? 0 : lim(d, -v, v); }
// Un enemigo lanzado con fuerza se lleva por delante a los demás
function bolos(s, e) { if (Math.abs(e.vx) < 380) return; const A = cuerpoE(e); for (const r of s.en) { if (r === e || r.hp <= 0 || r.inv > 0 || ['vuela', 'tirado', 'muere'].includes(r.e) || !junto(r, e, 2600) || !cruza(A, cuerpoE(r))) continue; const D = ENEMIGOS[r.k], d = Math.sign(e.vx) || 1; if (D.quieto) { r.hp = 0; r.q = 9; premio(s, r); ev({ t: 'rompe', e: r.id, k: r.k, x: r.x, y: r.y }); continue; } r.hp -= D.dura ? 40 : 55; r.inv = 14; r.o = e.o; ev({ t: 'bolos', e: e.id, q: r.id, x: r.x, y: r.y + 3000 }); if (D.dura && r.hp > 0) { e.vx = -ent(e.vx * 0.4); continue; } if (D.jefe) { r.hp = Math.max(1, r.hp); continue; } pasa(r, 'vuela'); r.gr = 0; r.vx = ent(e.vx * 0.7); r.vy = 560; r.f = -d; e.vx = ent(e.vx * 0.75); } }

const CAJA = { croqueta: [-6, 34, 4, 46], paloma: [-14, 26, -4, 30], patinete: [-10, 38, 0, 74], jamon: [-30, 34, -6, 80], promesas: [-14, 48, 4, 120], portero: [-6, 60, 10, 96], frigotron: [-20, 66, 0, 120], gamba: [-6, 32, 4, 44], cangrejo: [-24, 26, 0, 58], medusa: [-30, 30, -8, 54], sandia: [-32, 32, 0, 66], gordzilla: [-24, 74, 0, 120], peluche: [-6, 46, 8, 66], forzudo: [-10, 74, 0, 96], batidora: [-40, 40, 0, 130] };
function hiere(s, e) {
  const D = ENEMIGOS[e.k], g = D.pega ? D.pega.find(([k, a, b]) => e.e === k && e.t >= a && e.t <= b) : e.e === 'ataca', G = g?.[3] || {}, C = G.caja || CAJA[e.k] || D.caja; if (!C || !g) return; const A = caja(e, C);
  for (const p of s.a) { if (!vivo(p) || p.inv > 0 || p.e === 'tirado' || !junto(p, e, G.ancho || (D.grande ? 2600 : 2000))) continue; const B = cuerpo(p); if (!cruza(A, B)) continue; const [x, y] = punto(A, B), r = recibe(s, p, { d: G.d || D.d, sale: G.lejos || !D.salta && !D.flojo, recio: D.grande }, Math.sign(p.x - e.x) || e.f, x, y, e); if (D.roba && r === 1) roba(s, e, p); if (D.agarra && r === 1 && p.e === 'dano') { p.so = 2; p.st = 100; p.inv = 0; e.o = p.pid; pasa(e, 'cuelga'); ev({ t: 'agarra', p: p.pid, e: e.id, x, y }); return; } if (r === 3) { pasa(e, D.dura ? 'mareo' : 'dano'); e.st = 70; e.vx = -260 * e.f; e.hs = 8; if (D.jefe) e.gu = D.dura; } else if (D.salta || e.k === 'paloma') { e.vx = -ent(e.vx * 0.4); } }
}
// Lo que llevas en la mano o, si no, unas chapas. Y a correr
function roba(s, e, p) { const o = p.ob && s.cs.find(q => q.id === p.ob); if (o) { e.bk = o.k; p.ob = 0; s.cs = s.cs.filter(q => q !== o); } else { e.bo = Math.min(6, s.ch); s.ch -= e.bo; } pasa(e, 'huye'); e.n = 0; ev({ t: 'roba', e: e.id, x: e.x, y: e.y + 9000, k: e.bk || (e.bo ? 'chapas' : '') }); }
// Devuelve 1 si entra, 2 si se cubre y 3 si lo ha parado en el momento justo
function recibe(s, p, h, d, x, y) {
  h.d = Math.round(h.d * ajuste(s, 'dano'));
  if ((p.e === 'cubre' || p.e === 'guarda') && !h.fijo) {
    if (p.e === 'cubre' && p.t < 9) { p.inv = 24; p.ki = Math.min(MAX, p.ki + 1000); p.hs = 6; ev({ t: 'para', p: p.pid, x, y }); return 3; }
    const q = ent(h.d * (h.recio ? 0.4 : 0.15)); p.hp = Math.max(1, p.hp - q); pasa(p, 'guarda'); p.st = h.recio ? 22 : 13; p.vx = c2(h.recio ? 7 : 4) * d; p.f = -d; p.hs = 4; p.inv = 14; ev({ t: 'cubre', p: p.pid, x, y, g: h.recio ? 2 : 0 }); return 2;
  }
  if (p.e === 'golpe' && gol(p).para && !h.fijo && p.t >= gol(p).para[0] && p.t < gol(p).para[1]) { golpe(s, p, 'vuelta'); p.f = -d; p.inv = 34; p.hs = 6; ev({ t: 'contra', p: p.pid, x, y }); return 3; }
  if (p.ar > 0 || p.du) { if (p.ar > 0) p.ar--; else p.du = 0; p.hp = Math.max(1, p.hp - ent(h.d * 0.5)); p.hs = 5; p.inv = 20; ev({ t: 'aguanta', p: p.pid, x, y }); return 1; }
  p.hp = Math.max(0, p.hp - h.d); p.cx = 0; p.f = -d; p.hs = 5; const sale = h.sale || !p.gr || p.hp <= 0; pasa(p, sale ? 'vuela' : 'dano'); p.inv = sale ? 30 : 44; if (sale) { p.gr = 0; p.vy = c2(p.hp <= 0 ? 8.5 : 6.4); p.vx = c2(5) * d; } else { p.st = 20; p.vx = c2(4) * d; }
  ev({ t: 'dale', p: p.pid, x, y, d: h.d, g: sale ? 2 : 1, f: d, u: p.hp <= 0 ? 1 : 0 }); return 1;
}

// ---------- Proyectiles ----------
function tiros(s) {
  const mas = [];
  for (const p of s.pr) {
    if (p.hs > 0) { p.hs--; continue; } p.t++; const f = p.p ? s.a.find(q => q.pid === p.p) : null;
    if (p.p && p.m !== 'dev') { // de un cabro
      if (!f) { p.fin = 1; continue; } const T = CABROS[p.c].golpes[p.m].tiro, y0 = p.y; if (T.zona) { nube(s, p, T); continue; } if (T.unta) { charco(s, p, T, f); continue; } if (T.ida) { idayvuelta(s, p, T, f); continue; } if (T.rebota) { peloteo(s, p, T, f); continue; }
      if (!p.q) { p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; if (HO && p.vh) p.ho = lim(p.ho + p.vh, 0, HO); if (T.bota && p.vy < 0) { const h = debajo(s, p.x, y0, p.ho); if (h !== null && p.y < h + T.r * 100) { p.y = h + T.r * 100; p.vy = -p.vy; } } if (T.gr) { const h = p.vy <= 0 ? debajo(s, p.x, y0 - T.r * 100 + 200, p.ho) : null; if (h !== null && p.y <= h + T.r * 100) { p.y = h + T.r * 100; if (T.queda) { if (p.on) ev({ t: 'clava', x: p.x, y: h, k: p.id }); p.vy = p.on && p.vy < -300 ? ent(-p.vy * 0.3) : 0; p.vx = ent(p.vx * 0.55); p.on = 0; if (!p.vy) { p.q = 1; p.t = 0; } } else p.fin = 1; } else if (p.y < HOYO) p.t = 9999; } }
      if (p.on) { const R = T.r * 100, A = [p.x - R, p.x + R, p.y - R, p.y + R]; for (const e of s.en) { if (e.hp <= 0 || p.w === e.id || !junto(e, p, 2600)) continue; const cod = e.id * 16 + 12 + p.id % 3; if (T.pasa && f.tq.includes(cod)) continue; const B = cuerpoE(e); if (!cruza(A, B)) continue; if (da(s, f, e, { ...T, d: conBrio(p, T), vy: T.vyg }, ...punto(A, B), p.vx > 0 ? 1 : -1, 1)) { p.w = e.id; if (f.m === p.m && f.e === 'golpe') f.co = 1; if (T.pasa) { f.tq.push(cod); continue; } if (T.queda) { if (++p.on > 3) { p.on = 0; p.vx = ent(-p.vx * 0.22); p.vy = 380; } p.hs = 4; } else p.fin = 1; break; } } }
      if (T.queda && !p.on && p.t > 14 && Math.abs(f.x - p.x) < 3600 && Math.abs(f.y - p.y) < 6000 && junto(f, p, 3000) && vivo(f)) { p.fin = 1; f.sin = 0; ev({ t: 'recoge', p: p.p, x: p.x, y: p.y }); }
      if (p.t > T.vida && !p.fin) { p.fin = 1; if (T.queda) { f.sin = 0; ev({ t: 'recoge', p: p.p, x: f.x, y: f.y + 5000 }); } } continue;
    }
    const T = TIRO_E[p.k], R = T.r * 100; if (p.w > 0) { p.w--; p.t = 0; if (p.w === 0) ev({ t: 'silba', k: p.id, x: p.x, i: p.k }); continue; } const y0 = p.y;
    if (p.m === 'dev') { p.x += p.vx; p.y += p.vy; p.vy -= 12; if (p.t > 70) p.fin = 1; for (const e of s.en) if (!p.fin && f && e.hp > 0 && junto(e, p, 2800) && cruza([p.x - R, p.x + R, p.y - R, p.y + R], cuerpoE(e))) { p.fin = 1; da(s, f, e, { d: 110, p: 8, at: 26, em: 6, vy: 5, peso: 2, g: 20 }, p.x, p.y, p.vx > 0 ? 1 : -1, 1); } continue; }
    if (T.vuelve && p.t > 6) p.vx -= p.m * T.vuelve; p.vy -= T.g; p.x += p.vx; p.y += p.vy; if (HO) p.ho = lim(p.ho + p.vh, 0, HO);
    if (T.coche) { coche(s, p, T); continue; } if (!T.suelo && etapa(s.et).altos && alza(etapa(s.et), p.x, p.ho, s.rj) > p.y + 1500) { p.fin = 1; ev({ t: 'estalla', k: p.k, i: p.id, x: p.x, y: p.y, ho: p.ho }); continue; } // contra el canto de la tarima
    if (T.suelo) { if (T.bum && p.t > T.vida) { ev({ t: 'bum', x: p.x, y: 1200, ho: p.ho, k: p.k }); moja(s, p, T); } if (p.t > T.vida || p.vx && !suelo(s, p.x, p.y - 1400, p.ho)) p.fin = 1; } else { const h = debajo(s, p.x, y0, p.ho); if (h !== null && p.y - R < h) { p.fin = 1; ev({ t: 'estalla', k: p.k, i: p.id, x: p.x, y: h, ho: p.ho }); if (T.moja) moja(s, p, T); if (T.deja) { const { fin, ...o } = p; mas.push({ ...o, id: s.id++, k: T.deja, y: h + 700, vx: 0, vy: 0, vh: 0, t: 0, w: 0 }); } } else if (p.y < HOYO || p.t > (T.vida || 9999)) p.fin = 1; }
    if (s.fase === 'juega') for (const q of s.a) { if (p.fin && T.suelo || !vivo(q) || q.inv > 0 || q.e === 'tirado' || T.moja || !junto(q, p, T.wh || 2000)) continue; if (cruza([p.x - R, p.x + R, p.y - R, p.y + R], cuerpo(q))) { const z = recibe(s, q, { d: T.d, sale: !T.flojo }, Math.sign(p.vx) || (q.x < p.x ? -1 : 1), q.x, q.y + 4500); if (!T.queda) p.fin = 1; if (z === 3 && !T.suelo) { p.fin = 0; p.p = q.pid; p.c = q.c; p.m = 'dev'; p.vx = c2(9) * q.f; p.vy = 200; p.t = 0; } break; } }
  }
  if (mas.length) s.pr.push(...mas); if (s.pr.some(p => p.fin)) s.pr = s.pr.filter(p => !p.fin);
}

// Un saque cargado pega más
const conBrio = (p, T) => (T.brio ? ent(T.d * Math.min(180, ent(Math.abs(p.vx) * 100 / c2(T.vx))) / 100) : T.d);
const bola = (p, T) => [p.x - T.r * 100, p.x + T.r * 100, p.y - T.r * 100, p.y + T.r * 100];
// Va, corta y vuelve a la mano: un golpe a cada uno por sentido. w apunta, en bits, a quién le ha dado ya
function idayvuelta(s, p, T, f) {
  if (p.t === T.ida) { p.w = 0; p.vy = 0; }
  if (p.t >= T.ida) { const dx = f.x - p.x, dy = f.y + 4600 - p.y; p.vx = Math.sign(dx) * Math.min(1300, 200 + (p.t - T.ida) * 80); p.vy = lim(ent(dy / 6), -900, 900); if (HO) p.ho += lim(ent((f.ho - p.ho) / 6), -400, 400); if (Math.abs(dx) < 2400 || !vivo(f) || p.t > T.ida + 120) { p.fin = 1; if (vivo(f)) ev({ t: 'recoge', p: p.p, x: p.x, y: p.y }); return; } }
  p.x += p.vx; p.y += p.vy; p.y = Math.max(p.y, T.r * 100 + Math.min(0, f.y)); const A = bola(p, T);
  for (const e of s.en) { const m = 1 << (e.id % 30); if (p.w & m || e.hp <= 0 || !junto(e, p, 2800)) continue; const B = cuerpoE(e); if (!cruza(A, B)) continue; p.w |= m; if (da(s, f, e, { ...T, d: conBrio(p, T), vy: T.vyg }, ...punto(A, B), p.vx > 0 ? 1 : -1, 1) && f.m === p.m && f.e === 'golpe') f.co = 1; }
}
// La pelota de Jano: bota por el suelo y salta de un malo al siguiente. on: los golpes que le quedan; w: el último que se la ha llevado
function peloteo(s, p, T, f) {
  if (p.t > T.vida || p.y < HOYO) { p.fin = 1; return; } const y0 = p.y - T.r * 100 + 200; p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; if (HO) p.ho = lim(p.ho + p.vh, 0, HO);
  const h = p.vy <= 0 ? debajo(s, p.x, y0, p.ho) : null; if (h !== null && p.y <= h + T.r * 100) { p.y = h + T.r * 100; p.vy = Math.max(420, -ent(p.vy * 0.9)); ev({ t: 'bota', k: p.k, x: p.x, y: h, ho: p.ho }); }
  const A = bola(p, T); for (const e of s.en) {
    if (e.hp <= 0 || p.w === e.id || !junto(e, p, 2600)) continue; const B = cuerpoE(e); if (!cruza(A, B)) continue; if (!da(s, f, e, { ...T, vy: T.vyg }, ...punto(A, B), p.vx > 0 ? 1 : -1, 1)) continue;
    p.w = e.id; if (f.m === p.m && f.e === 'golpe') f.co = 1; if (--p.on <= 0) { p.fin = 1; return; }
    let r = null, m = 26000; for (const q of s.en) { const d = Math.abs(q.x - p.x) + Math.abs(q.ho - p.ho); if (q !== e && q.hp > 0 && !ENEMIGOS[q.k].quieto && Math.abs(q.y - p.y) < 14000 && d < m) { m = d; r = q; } }
    if (r) { const n = Math.max(12, ent(Math.abs(r.x - p.x) / 1050)); p.vx = ent((r.x - p.x) / n) || 60; p.vh = HO ? ent((r.ho - p.ho) / n) : 0; p.vy = ent((r.y + 4200 - p.y) / n) + ent(c2(T.gr) * n / 2); } else { p.vx = -ent(p.vx * 0.8); p.vh = 0; p.vy = 600; }
    return;
  }
}
// La pasta de Peter: vuela, y donde cae queda un charco en el que resbalan los malos, uno a uno. w apunta, en bits, a quién ha tirado ya
function charco(s, p, T, f) {
  const cae = h => { p.q = 1; p.t = 0; p.w = 0; p.y = h; p.vx = p.vy = 0; ev({ t: 'charco', x: p.x, y: h, ho: p.ho }); };
  if (!p.q) { const y0 = p.y - T.r * 100 + 200; p.vy -= c2(T.gr); p.x += p.vx; p.y += p.vy; const h = p.vy <= 0 ? debajo(s, p.x, y0, p.ho) : null; if (h !== null && p.y <= h + T.r * 100) return cae(h); if (p.y < HOYO || p.t > T.vida) { p.fin = 1; return; }
    const A = bola(p, T); for (const e of s.en) { if (e.hp <= 0 || !junto(e, p, 2600)) continue; const B = cuerpoE(e); if (!cruza(A, B) || !da(s, f, e, { ...T, vy: undefined }, ...punto(A, B), p.vx > 0 ? 1 : -1, 1)) continue; if (f.m === p.m && f.e === 'golpe') f.co = 1; const g = debajo(s, p.x, p.y, p.ho); if (g === null) p.fin = 1; else cae(g); return; } return; }
  if (p.t > T.unta) { p.fin = 1; return; }
  for (const e of s.en) { const m = 1 << (e.id % 30), D = ENEMIGOS[e.k]; if (p.w & m || e.hp <= 0 || !e.gr || D.quieto || D.vuela || Math.abs(e.x - p.x) > 5000 || Math.abs(e.y - p.y) > 1200 || !junto(e, p, 2600) || !['anda', 'avisa', 'ataca', 'huye'].includes(e.e)) continue; p.w |= m; if (da(s, f, e, { d: 40, p: 5, at: 20, em: 4.4, vy: 5.2, g: 14, peso: 1 }, e.x, e.y + 1500, Math.sign(e.vx) || e.f, 1)) ev({ t: 'resbalon', x: e.x, y: e.y, ho: e.ho }); }
}
// La nube de Toño: frena a los malos que haya dentro y de vez en cuando los hace toser. Los jefes solo van más lentos
function nube(s, p, T) {
  if (p.t > T.vida) { p.fin = 1; return; } if (p.t < 10) return;
  for (const e of s.en) { const D = ENEMIGOS[e.k]; if (e.hp <= 0 || D.quieto || Math.abs(e.x - p.x) > 10500 || Math.abs(e.y - p.y) > 9000 || !junto(e, p, 4200) || !['anda', 'mareo'].includes(e.e)) continue; e.x -= ent(e.vx * 0.55); if (HO) e.ho = lim(e.ho - ent(e.vh * 0.55), 0, HO); if (!D.jefe && e.e === 'anda' && (p.t + e.id * 13) % 70 === 0) { pasa(e, 'mareo'); e.st = 48; e.vx = 0; ev({ t: 'tose', e: e.id, x: e.x, y: e.y + D.al * 100 }); } }
}
// Un coche que cruza la calle: se lleva por delante a todos, a los suyos también. Con un buen salto pasa por debajo
function coche(s, p, T) {
  if (p.t > T.vida) { p.fin = 1; if (T.rueda) ev({ t: 'rompecosa', k: 'barril', i: p.id, x: p.x, y: p.y, ho: p.ho }); return; } if (s.fase !== 'juega') return; const y = T.rueda ? alza(etapa(s.et), p.x, p.ho, s.rj) : 0, A = [p.x - T.an * 100, p.x + T.an * 100, y, y + T.al * 100], d = Math.sign(p.vx); if (T.rueda) p.y = y + 2600;
  for (const q of s.a) if (vivo(q) && q.inv <= 0 && q.e !== 'tirado' && junto(q, p, T.wh) && cruza(A, cuerpo(q))) { recibe(s, q, { d: T.d, sale: 1, fijo: 1 }, d, q.x, q.y + 4500); ev({ t: 'atropello', p: q.pid, x: q.x, y: q.y + 5000 }); }
  for (const e of s.en) if (e.hp > 0 && e.inv <= 0 && !['muere', 'vuela'].includes(e.e) && junto(e, p, T.wh) && cruza(A, cuerpoE(e))) { sacude(s, e, 210, d, 0); ev({ t: 'atropello', e: e.id, x: e.x, y: e.y + 4000 }); }
}
// El cubo que cae de la azotea: salpica a todos los que pille en el redondel
function moja(s, p, T) {
  if (s.fase !== 'juega') return; const da = o => Math.abs(o.x - p.x) < T.moja && junto(o, p, T.moja * 0.55) && o.y < 5000;
  for (const q of s.a) if (vivo(q) && q.inv <= 0 && q.e !== 'tirado' && da(q) && recibe(s, q, { d: T.d }, Math.sign(q.x - p.x) || 1, q.x, q.y + 6000) === 1 && T.frio && q.hp > 0) { q.al = 5; q.alt = T.frio; }
  for (const e of s.en) if (e.hp > 0 && !ENEMIGOS[e.k].quieto && !ENEMIGOS[e.k].jefe && ['anda', 'avisa', 'ataca', 'recoge', 'huye'].includes(e.e) && da(e)) { botin(s, e); pasa(e, 'mareo'); e.st = 90; e.vx = 0; }
}

// ---------- Objetos y chapas ----------
function objetos(s) {
  const E = etapa(s.et), toca = (p, x, y, ho = 0) => Math.abs(p.x - x) < 3400 && y > p.y - 1500 && y < p.y + 10500 && Math.abs(p.ho - ho) < 2600;
  for (const o of s.ob) { o.t++; if (o.t < 9000) { const y0 = o.y; o.vy = Math.max(-1200, o.vy - 44); o.y += o.vy; o.x += o.vx; const h = debajo(s, o.x, y0, o.ho); if (h !== null && o.y < h) { o.y = h; o.vy = o.vy < -260 ? ent(-o.vy * 0.45) : 0; o.vx = ent(o.vx * 0.6); } } const p = o.t > 16 && s.a.find(q => vivo(q) && toca(q, o.x, o.y + 1000, o.ho)); if (p) { coge(s, p, o.k, o.x, o.y); o.fin = 1; } else if (o.t > 900 || o.y < HOYO) o.fin = 1; else if ((o.k === 'chapa' || OBJETOS[o.k].vale) && o.t > 24) { const q = cerca(s, o.x); if (q && Math.abs(q.x - o.x) < 11000 && Math.abs(q.y - o.y) < 9000) { o.x += ent((q.x - o.x) / 9); o.y += ent((q.y + 3000 - o.y) / 9); o.ho += ent((q.ho - o.ho) / 9); o.vy = 44; } } }
  if (s.ob.some(o => o.fin)) s.ob = s.ob.filter(o => !o.fin);
  for (const p of s.a) { if (!vivo(p)) continue; E.chapas.forEach(([x, y], i) => { const k = ent(i / 30), m = 1 << (i % 30); if (!(s.cg[k] & m) && (HO ? toca(p, x * 100, p.y, y * 100) : toca(p, x * 100, y * 100))) { s.cg[k] |= m; coge(s, p, 'chapa', x * 100, HO ? 1000 : y * 100); } }); E.items.forEach((q, i) => { if (!(s.ig & (1 << i)) && (HO ? toca(p, q.x * 100, 1000, q.y * 100) : toca(p, q.x * 100, q.y * 100 + 1000))) { s.ig |= 1 << i; coge(s, p, q.k, q.x * 100, HO ? 0 : q.y * 100); } }); }
}
function coge(s, p, k, x, y) {
  const v = k === 'chapa' ? 1 : OBJETOS[k].vale; if (v) { p.cp += v; s.ch += v; if (s.ch % 50 < v) { for (const q of s.a) if (vivo(q)) q.hp = Math.min(cab(q).vida, q.hp + 300); ev({ t: 'cincuenta', x, y }); } ev({ t: 'coge', p: p.pid, k, x, y }); return; }
  const O = OBJETOS[k]; let al = 0; if (O.ki) p.ki = lim(p.ki + O.ki, 0, MAX); if (O.hp) p.hp = Math.min(cab(p).vida, p.hp + O.hp * (p.c === 'charles' ? 1.5 : 1)); if (O.seco) p.al = p.alt = 0; if (O.trago) { al = 1 + azar(s, s.a.length > 1 ? 4 : 3); p.al = al; p.alt = O.trago; p.ki = Math.min(MAX, p.ki + 800); }
  ev({ t: 'coge', p: p.pid, k, x, y, n: al });
}

// ---------- Cuerpos, caídos y vuelta al último punto ----------
// ¡Aúpa!: caer encima de un compañero agachado te lanza muy arriba, para llegar a lo que solo no se alcanza
// Dos súper casi a la vez, en la calle ancha: el segundo remata a todos los que haya en pantalla
const DUO = 170, BOMBA = 11500;
function duo(s, f) { ev({ t: 'duopum', p: f.pid, x: f.x, y: f.y }); s.pr = s.pr.filter(p => p.p); for (const e of s.en) if (e.hp > 0 && e.inv <= 0 && !ENEMIGOS[e.k].quieto && Math.abs(e.x - f.x) < 46000) da(s, f, e, { d: 240, p: 12, at: 40, em: 8, vy: 9, peso: 3 }, e.x, e.y + ENEMIGOS[e.k].al * 50, Math.sign(e.x - f.x) || 1, 1); }
// Quien sale impulsado por un compañero cae como una bomba: tira a todos los de alrededor
function bomba(s, f) { f.bz = 0; ev({ t: 'bombazo', p: f.pid, x: f.x, y: f.y }); f.inv = Math.max(f.inv, 24); for (const e of s.en) if (e.hp > 0 && e.y - f.y < 6000 && ((e.x - f.x) / BOMBA) ** 2 + ((e.ho - f.ho) / (BOMBA * 0.55)) ** 2 < 1) da(s, f, e, { d: 170, p: 11, at: 34, em: 6, vy: 8, peso: 3 }, e.x, e.y + 3000, Math.sign(e.x - f.x) || 1, 1); f.ki = Math.min(MAX, f.ki + 600); }
function aupa(s) { if (s.a.length < 2) return; for (const p of s.a) { if (p.gr || p.vy >= 0 || !['salto', 'golpe'].includes(p.e)) continue; const q = s.a.find(o => o !== p && vivo(o) && o.gr && (HO ? p.b & BTN.JUMP && !p.bz && ['quieto', 'anda'].includes(o.e) && junto(o, p, 1900) : o.e === 'cubre') && Math.abs(o.x - p.x) < (HO ? 4600 : 3400) && p.y - o.y > 3600 && p.y - o.y < 7600); if (!q) continue; pasa(p, 'salto'); p.vy = c2(HO ? 17 : 19.5); p.sa = p.da = 0; if (HO) p.bz = 1; p.inv = Math.max(p.inv, 20); ev({ t: 'aupa', p: p.pid, q: q.pid, x: q.x, y: q.y + 6000 }); } }
function separa(s) { for (let i = 0; i < s.en.length; i++) for (let j = i + 1; j < s.en.length; j++) { const a = s.en[i], b = s.en[j]; if (a.e !== 'anda' || b.e !== 'anda' || Math.abs(a.y - b.y) > 3000 || !junto(a, b, 1500)) continue; const w = (ENEMIGOS[a.k].an + ENEMIGOS[b.k].an) * 90, d = b.x - a.x; if (Math.abs(d) < w) { const m = d < 0 || (d === 0 && a.id > b.id) ? -1 : 1; a.x -= 60 * m; b.x += 60 * m; if (HO) { const n = a.ho < b.ho || a.ho === b.ho && a.id < b.id ? 1 : -1; a.ho = lim(a.ho - 50 * n, 0, HO); b.ho = lim(b.ho + 50 * n, 0, HO); } } } }
function revive(s, p, x) { const v = HO && s.a.find(o => o !== p && vivo(o)); if (v) p.ho = v.ho; p.hp = ent(cab(p).vida * 0.6); p.x = x; p.y = (debajo(s, x, 60000, p.ho) ?? 0) + 16000; p.gr = 0; p.vx = p.vy = 0; p.hs = 0; p.rev = 0; p.sa = p.da = 0; p.al = 0; pasa(p, 'salto'); p.inv = 110; ev({ t: 'vuelve', p: p.pid, x, y: p.y, n: p.vi }); }
// Una aventura que venía de otra sala: lo conseguido, y todos al último punto. d no es de fiar
export function retoma(s, d) {
  const E = etapa(s.et), n = (v, max) => lim(Math.floor(Number(v)) || 0, 0, max); HO = E.hondo || 0; EV = []; s.cp = n((Number(d.cp) || 0) + 1, E.puntos.length) - 1; s.zh = n(d.zh, 2 ** 30 - 1) & (1 << E.zonas.length - 1) - 1; s.ev = n(d.ev, 2 ** 30 - 1); s.ev2 = n(d.ev2, 2 ** 30 - 1); s.oro = n(d.oro, 7); s.ch = n(d.chapas, 9999); s.n = n(d.n, 60 * 3600);
  const x = (s.cp >= 0 ? E.puntos[s.cp] : E.salida) + 40; s.a.forEach((p, i) => { p.x = p.sx = (x + i * 46) * 100; if (HO) p.ho = 3000 + i * 1900; p.y = p.sy = debajo(s, p.x, 60000, p.ho) ?? 0; }); s.a[0].vi = lim(Math.floor(Number(d.vi)) || VIDAS, 1, VIDAS);
}
function caidos(s) {
  const E = etapa(s.et);
  if (!s.a.length) return;
  if (s.a.every(p => !vivo(p) && p.e === 'ko')) {
    const o = s.a[0]; if (s.a.length < 2 && o.vi > 1) { o.rev -= 4; if (o.rev <= 0) { o.vi--; revive(s, o, HO ? o.x : o.sx); } return; } // a solas, con vidas se sigue desde donde se cayó
    if (++s.vac === 1) ev({ t: 'todos' }); if (s.vac < 150) return; const x = (s.cp >= 0 ? E.puntos[s.cp] : E.salida) + 40, B = s.en.find(e => ENEMIGOS[e.k].jefe); s.jv = B ? Math.min(B.mx, B.hp + ent(B.mx * 0.2)) : s.jv || 0;
    s.vac = 0; s.zo = -1; s.pr = []; s.en = s.en.filter(e => !e.z && e.x > x * 100 + 30000); s.a.forEach((p, i) => { revive(s, p, (x + i * 46) * 100); p.hp = cab(p).vida; p.vi = VIDAS; p.ki = Math.max(p.ki, 5000); p.tn = cab(p).tragos || 1; p.sin = 0; p.sx = p.x; p.sy = 0; if (HO) p.ho = 3000 + i * 1900; }); ev({ t: 'otravez' }); return;
  }
  s.vac = 0;
  // Un compañero al lado levanta mucho antes al caído
  for (const p of s.a) if (p.e === 'ko' && p.vi > 0) { const q = s.a.find(o => o !== p && vivo(o) && o.gr && Math.abs(o.x - p.x) < 5000 && Math.abs(o.y - p.y) < 4000 && junto(o, p, 4000)); p.rev -= q ? 5 : 1; if (p.rev <= 0) { const v = q || s.a.find(o => o !== p && vivo(o)); if (!v) { p.rev = 1; continue; } if (q) { p.hp = ent(cab(p).vida * 0.5); pasa(p, 'levanta'); p.inv = 100; p.rev = 0; ev({ t: 'arriba', p: p.pid, q: q.pid, x: p.x, y: p.y }); } else if (--p.vi > 0) revive(s, p, v.x); else { p.rev = 0; ev({ t: 'sinvidas', p: p.pid, x: p.x, y: p.y }); } } }
}
export { ETAPAS, etapa, ENEMIGOS, CABROS, LEMAS };

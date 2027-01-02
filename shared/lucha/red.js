// La lucha online: cada navegador calcula la pelea entera y responde a tus botones al instante. Solo viajan los botones.
// El servidor decide qué botones cuentan en cada tic (orden confirmado). Si lo que habías supuesto del rival no era cierto, se rebobina y se recalcula.
import { crea, paso, copia, huella } from './motor.js';
import { LISTOS, CABROS } from './golpes.js';
import { bajan } from './plantas.js';
import { equipo } from './parejas.js';
import { BTN } from '../config.js';
import { mente, piensa } from './cpu.js';

const ADELANTO = 4, GUARDA = 240, LEJOS = 60; // tics que piensa por delante la máquina, historial y predicción máxima
export const BOTONES = 2047;

// Los dos equipos del 2 contra 2: una o dos personas van juntas contra la máquina; con tres o cuatro, se reparten
export function bandos(P) { const H = P.filter(p => !p.bot), B = P.filter(p => p.bot); return H.length > 2 ? [[H[0], H[2]], [H[1], H[3] || B[0]]] : H.length === 2 ? [[...H], B.slice(0, 2)] : [[H[0] || B[2], B[0]], [B[1], H[0] ? B[2] : B[3]]]; }

// ---------- Servidor (o navegador, si se juega solo) ----------
export class LuchaSim {
  constructor(lugar, o = {}) { this.lugar = lugar; this.players = new Map(); this.orden = []; this.o = o; this.s = null; this.cola = [new Map(), new Map()]; this.ult = [0, 0]; this.mudo = [0, 0]; this.sale = []; this.pide = true; this.done = false; this.nivel = 2; this.events = []; }
  get time() { return this.s ? this.s.n / 60 : 0; }
  addPlayer(pid, ch, id, bot) { const p = { id: pid, ch, bot: !!bot, ack: 0, queue: [], stats: {}, c: id }; this.players.set(pid, p); if (this.orden.length < 2 && !this.s && LISTOS[id]) this.orden.push(pid); this.pide = true; return p; }
  removePlayer(pid) { if (this.lados && this.s) { const p = this.players.get(pid); if (p) p.bot = true; return; } /* en 2 contra 2, la máquina sigue con el cabro de quien se va */ const i = this.orden.indexOf(pid); this.players.delete(pid); if (i >= 0 && this.s && !this.done) { this.ida = 1 - i; this.done = true; } else if (i >= 0 && !this.s) { this.orden.splice(i, 1); const q = [...this.players.keys()].find(k => !this.orden.includes(k) && LISTOS[this.players.get(k).c]); if (q) this.orden.push(q); } }
  empieza() { if (this.o.dos) this.reparte(); const [a, b] = this.orden.map(k => this.players.get(k)), n = this.o.parejas; this.s = crea(a.c, b.c, (this.o.semilla ?? Math.floor(Math.random() * 1e9)) + 1, this.o.dos ? this.lados.map(L => L[1].c) : n ? [a, b].map(p => equipo(p.c, n, p.eq)) : null, this.o.corta ? 1 : 0, bajan(this.lugar)); for (const i of [0, 1]) { const f = this.s.a[i]; if (this.o.ag) f.ag = this.o.ag[i]; if (this.o.vida?.[i]) f.hp = f.rojo = Math.min(f.hp, this.o.vida[i]); if (this.o.ki) f.ki = this.o.ki[i]; } this.m = [mente(this.o.semilla ?? 7 + a.id * 31), mente((this.o.semilla ?? 7) * 5 + b.id * 17)]; for (const [i, p] of [a, b].entries()) if (p.bot) for (let n = 1; n <= ADELANTO; n++) this.cola[i].set(n, 0); }
  // 2 contra 2: cada lado son dos jugadores con su cabro. Manda en el lado quien está peleando; quien espera puede pedir entrar a ayudar con el botón de compañero
  reparte() {
    const L = bandos([...this.players.values()]);
    for (const [i, l] of L.entries()) for (const k of [0, 1]) l[k] ??= { id: `x${i}${k}`, ch: 0, c: Object.keys(LISTOS)[i * 2 + k], bot: true };
    for (const l of L) if (l[0].c === l[1].c) { const o = Object.keys(LISTOS).find(k => k !== l[0].c); l[1].c = o; } this.lados = L; this.orden = L.map(l => l[0].id); this.echa = [0, 0];
  }
  turna() { for (const i of [0, 1]) { const q = this.lados[i].find(p => p.c === this.s.a[i].c); if (!q || q.id === this.orden[i]) continue; this.orden = this.orden.map((p, j) => (j === i ? q.id : p)); this.cola[i].clear(); this.ult[i] = this.mudo[i] = 0; } }
  // d: [tic del primero, botones, botones...] o 'E' para pedir el estado entero
  input(pid, d) {
    if (d === 'E') { this.pide = true; return; } if (d === 'C') { if (this.lados && !this.orden.includes(pid)) { const l = this.lados.findIndex(L => L.some(p => p.id === pid)); if (l >= 0 && this.echa[l] < -20) this.echa[l] = 3; } return; } const i = this.orden.indexOf(pid); if (i < 0 || !Array.isArray(d) || !this.s || this.players.get(pid).bot) return;
    const n0 = d[0]; if (!Number.isInteger(n0)) return; for (let k = 1; k < Math.min(d.length, 24); k++) { const n = n0 + k - 1, b = d[k]; if (Number.isInteger(b) && n > this.s.n && n < this.s.n + 90 && !this.cola[i].has(n)) this.cola[i].set(n, b & BOTONES); }
  }
  // Quiénes están peleando ahora mismo, y soltar todo lo pulsado al parar o reanudar la pelea
  enPelea() { return this.s && this.s.fase !== 'fin' && !this.done ? this.orden : []; }
  frena() { this.orden.forEach((p, i) => { if (!this.players.get(p)?.bot) { this.cola[i].clear(); this.ult[i] = this.mudo[i] = 0; } }); }
  step() {
    if (!this.s) { if (this.orden.length < 2) return; this.empieza(); } const s = this.s, n = s.n + 1; if (this.guia && s.pl) { s.pl = 0; this.pide = true; } // en el entrenamiento no se cambia de planta
    const b = [0, 1].map(i => { const v = this.cola[i].get(n); this.cola[i].delete(n); if (v !== undefined) { this.mudo[i] = 0; return this.ult[i] = v; } if (++this.mudo[i] > 30) this.ult[i] = 0; return this.ult[i]; }); // medio segundo sin noticias: suelta los botones
    if (this.echa) for (const i of [0, 1]) if (--this.echa[i] >= 0) b[i] |= BTN.COMPA;
    paso(s, b[0], b[1]); this.sale.push(b[0], b[1]); if (this.lados) this.turna();
    for (const i of [0, 1]) if (this.players.get(this.orden[i])?.bot) this.cola[i].set(s.n + ADELANTO, this.guia ? this.guia.boton(s, i) : piensa(s, i, this.m[i], this.nivel)); if (this.guia?.tras(s)) this.pide = true; // en el entrenamiento manda la lección
    if (s.fase === 'fin' && s.ft > 230) this.done = true;
  }
  // Lo que se manda a todos: tics confirmados, los que ya se conocen por delante y el margen con que llega cada jugador
  paquete() {
    if (!this.s) return null; const s = this.s, k = this.sale.length / 2, m = { n: s.n - k + 1, i: this.sale, o: this.orden }; this.sale = [];
    m.f = [0, 1].map(i => { const l = []; for (let n = s.n + 1; this.cola[i].has(n) && l.length < 16; n++) l.push(this.cola[i].get(n)); return l; });
    m.h = huella(s); if (this.pide) { m.e = copia(s); this.pide = false; } return m;
  }
  result() {
    if (this.lados) return this.result2(); const s = this.s, g = this.ida ?? (s ? s.gana : -1), fila = (pid, i) => { const f = s?.a[i], p = this.players.get(pid); return { pid, ch: p?.ch, ...(s?.eq ? { acaba: f.c } : null), pos: i === g ? 1 : 2, wins: i === g ? 1 : 0, rounds: f?.vic || 0, dmg: f ? Math.round(f.dt / 10) : 0, maxCombo: f?.max || 0, drinks: f ? (CABROS[f.c].tragos || 1) - f.tn : 0, paga: s ? Math.round(s.a[1 - i].dt / 10) : 0, deaths: s ? s.a[1 - i].vic : 0 }; };
    return { winner: g >= 0 ? this.orden[g] : null, rows: this.orden.map(fila) };
  }
  // Los cuatro del 2 contra 2: gana el equipo entero y lo demás se reparte a medias
  result2() {
    const s = this.s, g = s.gana, rows = this.lados.flatMap((L, i) => L.map(p => { const f = s.a[i], r = s.a[1 - i]; return { pid: p.id, ch: p.ch, eq: i, pos: i === g ? 1 : 2, wins: i === g ? 1 : 0, rounds: f.vic, dmg: Math.round(f.dt / 20), maxCombo: f.max, drinks: 0, paga: Math.round(r.dt / 20), deaths: r.vic }; }));
    return { winner: g >= 0 ? this.lados[g][0].id : null, rows, extra: { ganan: g >= 0 ? this.lados[g].map(p => p.id) : [] } };
  }
}

// ---------- Navegador ----------
// lado: 0 o 1 si juegas, -1 si miras. manda(datos): envía tus botones. suceso(e, firme): algo que dibujar o que suena
const FIRMES = new Set(['ko', 'acto', 'finacto', 'fin', 'ronda', 'ya', 'tiempo', 'perfecto', 'gana', 'remate', 'cabrotiti', 'fincabro', 'tarde', 'caido', 'baja', 'abajo', 'estampa']); // no se enseñan hasta que el servidor los confirma
export class Sesion {
  constructor({ manda, suceso, retraso = 0 }) { Object.assign(this, { manda, suceso, retraso, lado: -1, conf: null, s: null, mios: new Map(), suyos: new Map(), vistos: new Map(), margen: 3, ritmo: 0, rebobina: 0, peor: 0 }); }
  // El rival suele seguir con lo que tenía pulsado
  boton(i, n) { if (i === this.lado) return this.mios.get(n) ?? this.ultMio ?? 0; const v = this.suyos.get(n * 2 + i); return v ?? this.ultSuyo?.[i] ?? 0; }
  avisa(ev, n, firme) { const cuenta = {}; for (const e of ev) { const base = `${e.t}${e.p ?? ''}${e.k ?? ''}${e.q ?? ''}${e.ay ?? ''}`, k = `${n}|${base}|${(cuenta[base] = (cuenta[base] || 0) + 1)}`; if (FIRMES.has(e.t) && !firme) continue; if (this.vistos.has(k) || this.cerca(base, n)) continue; this.vistos.set(k, n); this.ultB ??= new Map(); this.ultB.set(base, n); this.suceso(e, firme, n); } }
  // Al rebobinar, el mismo suceso puede caer un par de tics antes o después: no se repite
  cerca(base, n) { const u = this.ultB?.get(base); return u !== undefined && Math.abs(u - n) <= 3; }
  llega(m, yo) {
    if (!m) return; this.lado = m.o.indexOf(yo); if (m.z === undefined) this.quieta = false;
    // Un estado entero sustituye a los tics que lo acompañan: antes se recorren, para no perder lo que ha pasado en ellos
    if (m.e && this.conf && m.n <= this.conf.n + 1) for (let k = 0; k < m.i.length / 2; k++) { if (m.n + k <= this.conf.n) continue; const ev = []; paso(this.conf, m.i[k * 2], m.i[k * 2 + 1], ev); this.avisa(ev, m.n + k, true); }
    if (m.e) { this.conf = copia(m.e); if (!this.s || Math.abs(this.s.n - m.e.n) > LEJOS * 2) { this.s = copia(m.e); this.vistos.clear(); this.ultB = null; } this.sucia = true; }
    if (!this.conf) { this.manda('E'); return; }
    const c = this.conf; for (let k = 0; k < m.i.length / 2; k++) { const n = m.n + k; if (n <= c.n) continue; if (n > c.n + 1) { this.manda('E'); return; } const b = [m.i[k * 2], m.i[k * 2 + 1]]; if (!this.sucia && n <= this.s.n && (this.usado(0, n) !== b[0] || this.usado(1, n) !== b[1])) this.sucia = true; this.ultSuyo = b; const ev = []; paso(c, b[0], b[1], ev); this.avisa(ev, n, true); }
    if (m.h !== undefined && c.n === m.n + m.i.length / 2 - 1 && huella(c) !== m.h) { this.fallos = (this.fallos || 0) + 1; this.manda('E'); }
    m.f?.forEach((l, i) => l.forEach((b, k) => { const n = c.n + 1 + k; if (i !== this.lado) { if (n <= this.s.n && this.usado(i, n) !== b) this.sucia = true; this.suyos.set(n * 2 + i, b); } }));
    if (this.lado >= 0) this.margen += (m.f[this.lado].length - this.margen) * 0.15;
    for (const M of [this.mios]) for (const n of M.keys()) if (n < c.n) M.delete(n); for (const k of this.suyos.keys()) if (k < c.n * 2) this.suyos.delete(k); for (const [k, n] of this.vistos) if (n < c.n - GUARDA) this.vistos.delete(k); this.usa ??= new Map(); for (const k of this.usa.keys()) if (k < c.n * 2) this.usa.delete(k);
    if (this.s.n < c.n && this.lado >= 0) { this.sucia = true; this.repite(c.n + Math.max(2, Math.min(20, Math.round(this.lejos ?? 3)))); } // se había quedado atrás (otra pestaña, una llamada): salta al presente
    else if (this.sucia) this.repite();
    this.detiene(m);
  }
  // La pelea está parada porque falta alguien: se vuelve a lo último confirmado y se espera ahí. Contestar le dice al servidor que aquí sí hay alguien
  detiene(m) {
    if (m.z === undefined) return;
    if (!this.quieta && this.conf) { this.quieta = true; this.s = copia(this.conf); this.mios.clear(); this.suyos.clear(); this.usa?.clear(); this.ultMio = 0; this.ultSuyo = null; this.sucia = false; this.ritmo = 0; } if (this.conf) this.manda([]);
  }
  usado(i, n) { return this.usa?.get(n * 2 + i); }
  avanza(s, ev) { const n = s.n + 1, a = this.boton(0, n), b = this.boton(1, n); this.usa ??= new Map(); this.usa.set(n * 2, a); this.usa.set(n * 2 + 1, b); paso(s, a, b, ev); }
  repite(a = 0) { this.sucia = false; const hasta = Math.max(this.s.n, this.conf.n, a), s = copia(this.conf); this.rebobina = hasta - s.n; this.peor = Math.max(this.peor, this.rebobina); while (s.n < hasta) { const ev = []; this.avanza(s, ev); this.avisa(ev, s.n, false); } this.s = s; }
  // Con mala conexión, tus botones entran de 1 a 3 tics más tarde: casi no se nota al jugar y el rival da muchos menos saltos.
  // Solo cambia con los botones quietos, para no comerse ninguna pulsación
  acomoda(btn) {
    if (this.s.n > this.conf.n) this.lejos = (this.lejos ?? 0) + (this.s.n - this.conf.n - (this.lejos ?? 0)) * 0.02; else this.lejos ??= 0; const q = this.lejos + this.retraso, r = q > 15 ? 3 : q > 11 ? 2 : q > 7.5 ? 1 : 0;
    if (r === this.retraso || btn !== this.ultMio || this.s.n - (this.cambio ?? -999) < 120) return;
    for (let n = this.s.n + 1 + this.retraso; n < this.s.n + 1 + r; n++) this.mios.set(n, btn); this.retraso = r; this.cambio = this.s.n;
  }
  // Con suave, en vez de saltarse un tic o dar dos, el reloj de la escena va un poco más deprisa o más despacio: no se nota ningún tirón
  get prisa() { const m = this.margen; return !this.suave || this.lado < 0 ? 1 : m < 2 ? 1 + Math.min(0.12, 0.03 + (2 - m) * 0.06) : m > 5 ? 1 - Math.min(0.08, 0.02 + (m - 5) * 0.03) : 1; }
  // Un tic del navegador. Devuelve cuántos ha avanzado: acelera o espera un poco para llegar al servidor justo a tiempo
  tic(btn) {
    if (!this.s || this.quieta) return 0; let veces = 1;
    if (this.suave && this.lado >= 0) this.ritmo = 0; else if (this.lado >= 0) { this.ritmo += this.margen < 2 ? 0.12 : this.margen > 5 ? -0.06 : 0; if (this.ritmo >= 1) { this.ritmo--; veces = 2; } else if (this.ritmo <= -1) { this.ritmo++; veces = 0; } }
    else { const d = this.conf.n - this.s.n; veces = d > 8 ? 2 : d < 2 ? 0 : 1; }
    if (this.s.n - this.conf.n > LEJOS) return 0;
    for (let k = 0; k < veces; k++) {
      if (this.lado >= 0) { this.acomoda(btn); const n = this.s.n + 1 + this.retraso; if (!this.mios.has(n)) this.mios.set(n, btn); this.ultMio = btn; const l = [n]; for (let j = 0; j < 3; j++) l.push(this.mios.get(n - 2 + j) ?? btn); this.manda([n - 2, ...l.slice(1)]); }
      const ev = []; this.avanza(this.s, ev); this.avisa(ev, this.s.n, false);
    }
    return veces;
  }
}

// La arena online, de 2 a 5 cabros. Misma idea que el duelo (shared/lucha/red.js): cada navegador calcula la pelea entera, solo viajan
// los botones y, si lo supuesto de los demás no era cierto, se rebobina y se recalcula.
import { crea, paso, copia, huella, retira } from './motor.js';
import { LUCHADOR } from './datos.js';
import { BTN } from '../config.js';
import { mente, piensa } from './cpu.js';

const ADELANTO = 4, GUARDA = 240, LEJOS = 60, N = 8, BOTONES = 1023, MUDO = 30, SOLO = 75; // N: claves por tic. SOLO: sin noticias de alguien, a partir de ahí lleva a su cabro la máquina

// ---------- Servidor (o navegador, si se juega solo) ----------
export class BroncaSim {
  // o.eq: { pid: 0 o 1 } para pelear por equipos. o.fiesta: 1 para jugar tres pruebas de fiesta.js al azar, o la lista de las que tocan. Se lee al empezar la pelea
  constructor(esc, o = {}) { Object.assign(this, { players: new Map(), orden: [], o, esc: esc || 'azotea', s: null, cola: [], ult: [], sale: [], pide: true, done: false, nivel: 2, events: [] }); }
  get time() { return this.s ? this.s.n / 60 : 0; }
  // Quien llega con la pelea empezada mira hasta la siguiente
  addPlayer(pid, ch, id, bot) { const p = { id: pid, ch, bot: !!bot, ack: 0, queue: [], stats: {}, c: globalThis.__DEMO__ ? LUCHADOR[id].cuerpo : id }; this.players.set(pid, p); if (this.orden.length < 5 && !this.s && LUCHADOR[id]) this.orden.push(pid); this.pide = true; return p; }
  removePlayer(pid) { const i = this.orden.indexOf(pid); if (!this.s) { this.players.delete(pid); if (i >= 0) this.orden.splice(i, 1); return; } if (i < 0) { this.players.delete(pid); return; } if (!this.done) { retira(this.s, i); this.ult[i] = 0; this.cola[i].clear(); this.pide = true; } this.idos = (this.idos || new Set()).add(pid); }
  empieza() {
    const sem = this.o.semilla ?? 1 + Math.floor(Math.random() * 1e9), P = this.orden.map(k => this.players.get(k)); this.s = crea(P.map(p => p.c), this.esc, sem, this.o.eq ? this.orden.map(k => (this.o.eq[k] ? 1 : 0)) : null, this.o.fiesta || 0);
    if (this.nivel < 3 && !this.o.fiesta && P.some(p => p.bot)) P.forEach((p, i) => { if (!p.bot) this.s.a[i].ay = this.nivel; }); /* en fácil, desde el principio; en normal, al perder la primera vida */ const gente = P.reduce((g, p, i) => g | (p.bot ? 0 : 1 << i), 0); this.m = P.map((p, i) => mente(sem + p.id * 31 + i * 17, gente)); this.cola = P.map(() => new Map()); this.ult = P.map(() => 0); this.mudo = P.map(() => 0); P.forEach((p, i) => { if (p.bot) for (let n = 1; n <= ADELANTO; n++) this.cola[i].set(n, 0); });
  }
  // d: [tic del primero, botones, botones...] o 'E' para pedir el estado entero
  input(pid, d) {
    if (d === 'E') { this.pide = true; return; } const i = this.orden.indexOf(pid); if (i < 0 || !Array.isArray(d) || !this.s || this.players.get(pid)?.bot || this.idos?.has(pid)) return;
    const n0 = d[0]; if (!Number.isInteger(n0)) return; for (let k = 1; k < Math.min(d.length, 24); k++) { const n = n0 + k - 1, b = d[k]; if (Number.isInteger(b) && n > this.s.n && n < this.s.n + 90 && !this.cola[i].has(n)) this.cola[i].set(n, b & BOTONES); }
  }
  step() {
    if (!this.s) { if (this.orden.length < 2) return; this.empieza(); } const s = this.s, n = s.n + 1;
    const b = this.cola.map((q, i) => { const v = q.get(n); q.delete(n); if (v !== undefined) { this.mudo[i] = 0; return (this.ult[i] = v); } if (++this.mudo[i] > MUDO) this.ult[i] = 0; return this.mudo[i] > SOLO && !this.idos?.has(this.orden[i]) ? piensa(s, i, this.m[i], 1) & ~BTN.BURLA : this.ult[i]; }); // si faltan botones se repiten los últimos; si dejan de llegar, se queda quieto, y si tarda en volver juega la máquina por él
    paso(s, b); this.sale.push(...b);
    this.orden.forEach((pid, i) => { if (this.players.get(pid)?.bot && !this.idos?.has(pid)) this.cola[i].set(s.n + ADELANTO, this.guia?.boton(s, i) ?? piensa(s, i, this.m[i], this.nivel)); }); if (this.guia?.tras(s)) this.pide = true; // en la partida guiada manda el paso que toque
    if (s.fase === 'fin' && s.ft > 20) this.done = true;
  }
  paquete() {
    if (!this.s) return null; const s = this.s, J = this.orden.length, k = this.sale.length / J, m = { n: s.n - k + 1, i: this.sale, o: this.orden }; this.sale = [];
    m.f = this.cola.map(q => { const l = []; for (let n = s.n + 1; q.has(n) && l.length < 16; n++) l.push(q.get(n)); return l; });
    m.h = huella(s); if (this.pide) { m.e = copia(s); this.pide = false; } return m;
  }
  // Primero quien gana; después, quien más aguantó. Paga el último
  result() {
    const s = this.s, orden = this.orden.map((pid, i) => ({ pid, i, f: s?.a[i] })).sort((a, b) => (b.i === s?.gana) - (a.i === s?.gana) || (s?.fi ? a.f.ido - b.f.ido || a.f.deu - b.f.deu : 0) || (s?.gana >= 0 ? (b.f.eq === s.a[s.gana].eq) - (a.f.eq === s.a[s.gana].eq) : 0) || (b.f?.vi || 0) - (a.f?.vi || 0) || (b.f?.sal || 0) - (a.f?.sal || 0));
    return { winner: s && s.gana >= 0 ? this.orden[s.gana] : null, rows: orden.map(({ pid, f }, k) => ({ pid, ch: this.players.get(pid)?.ch, pos: k + 1, ...(s?.eqs && { eq: f.eq }), ...(s?.fi && { fiesta: 1 }), wins: s?.gana >= 0 && f?.eq === s.a[s.gana].eq ? 1 : 0, rounds: 0, dmg: f ? Math.round(f.dtot / 10) : 0, maxCombo: f?.max || 0, drinks: f?.beb || 0, paga: f ? (s.fi ? f.deu : Math.round(f.pag / 10)) : 0, deaths: f?.cai || 0, kills: f?.kos || 0 })) };
  }
}

// ---------- Navegador ----------
// lado: tu puesto, -1 si miras. manda(datos): envía tus botones. suceso(e, firme): algo que dibujar o que suena
const FIRMES = new Set(['ko', 'nace', 'acto', 'finacto', 'final', 'fin', 'ya', 'tiempo', 'gana', 'llega', 'remate', 'cabrotiti', 'fincabro', 'tarde', 'adios', 'presta', 'euros', 'pasa', 'toca', 'explota', 'corte', 'prueba', 'mesa', 'camarero']); // no se enseñan hasta que el servidor los confirma
export class Sesion {
  constructor({ manda, suceso, retraso = 0 }) { Object.assign(this, { manda, suceso, retraso, lado: -1, conf: null, s: null, mios: new Map(), suyos: new Map(), vistos: new Map(), usa: new Map(), ultB: new Map(), margen: 3, ritmo: 0, cada: 0, dist: 0, rebobina: 0, peor: 0 }); }
  boton(i, n) { if (i === this.lado) return this.mios.get(n) ?? this.ultMio ?? 0; return this.suyos.get(n * N + i) ?? this.ultSuyo?.[i] ?? 0; }
  // Al rebobinar, el mismo suceso puede caer un par de tics antes o después: no se repite
  avisa(ev, n, firme) {
    const cuenta = {}; for (const e of ev) {
      const base = `${e.t}${e.p ?? ''}${e.k ?? ''}${e.q ?? ''}`, k = `${n}|${base}|${(cuenta[base] = (cuenta[base] || 0) + 1)}`; if (FIRMES.has(e.t) && !firme) continue;
      const u = this.ultB.get(base); if (this.vistos.has(k) || (u !== undefined && u !== n && Math.abs(u - n) <= 3)) continue; this.vistos.set(k, n); this.ultB.set(base, n); this.suceso(e, firme, n);
    }
  }
  // Si el navegador se ha parado (otra pestaña, una llamada) y va por detrás del servidor, salta a lo último en vez de alcanzarlo poco a poco
  llega(m, yo) {
    if (!m) return; const J = m.o.length; this.lado = m.o.indexOf(yo);
    // Un estado entero sustituye a los tics que lo acompañan: antes se recorren, para no perder lo que ha pasado en ellos
    if (m.e && this.conf && m.n <= this.conf.n + 1) for (let k = 0; k < m.i.length / J; k++) { if (m.n + k <= this.conf.n) continue; const ev = []; paso(this.conf, m.i.slice(k * J, k * J + J), ev); this.avisa(ev, m.n + k, true); }
    if (m.e) { this.conf = copia(m.e); if (!this.s || Math.abs(this.s.n - m.e.n) > LEJOS * 2) { this.s = copia(m.e); this.vistos.clear(); this.ultB.clear(); } this.sucia = true; }
    if (!this.conf) { this.manda('E'); return; }
    const c = this.conf; for (let k = 0; k < m.i.length / J; k++) {
      const n = m.n + k; if (n <= c.n) continue; if (n > c.n + 1) { this.manda('E'); return; } const b = m.i.slice(k * J, k * J + J);
      if (!this.sucia && n <= this.s.n && b.some((v, i) => this.usa.get(n * N + i) !== v)) this.sucia = true; this.ultSuyo = b; const ev = []; paso(c, b, ev); this.avisa(ev, n, true);
    }
    if (m.h !== undefined && c.n === m.n + m.i.length / J - 1 && huella(c) !== m.h) { this.fallos = (this.fallos || 0) + 1; this.manda('E'); }
    m.f?.forEach((l, i) => { if (i !== this.lado) l.forEach((b, k) => { const n = c.n + 1 + k; if (n <= this.s.n && this.usa.get(n * N + i) !== b) this.sucia = true; this.suyos.set(n * N + i, b); }); });
    if (this.lado >= 0 && m.f) this.margen += (m.f[this.lado].length - this.margen) * 0.15;
    for (const n of this.mios.keys()) if (n < c.n) this.mios.delete(n); for (const M of [this.suyos, this.usa]) for (const k of M.keys()) if (k < c.n * N) M.delete(k); for (const [k, n] of this.vistos) if (n < c.n - GUARDA) this.vistos.delete(k);
    const d = this.s.n - this.conf.n; if (this.lado >= 0 ? d < 0 : d < -LEJOS * 2) { this.salto = this.lado >= 0 ? this.ade || 6 : 0; this.sucia = true; } else if (this.margen >= 1) this.ade = d;
    if (this.sucia) this.repite();
  }
  avanza(s, ev) { const n = s.n + 1, B = s.a.map((_, i) => { const b = this.boton(i, n); this.usa.set(n * N + i, b); return b; }); paso(s, B, ev); }
  repite() { this.sucia = false; const hasta = Math.max(this.s.n, this.conf.n + (this.salto || 0)), s = copia(this.conf); this.rebobina = hasta - s.n; this.peor = Math.max(this.peor, this.rebobina); while (s.n < hasta) { const ev = []; this.avanza(s, ev); this.avisa(ev, s.n, false); } this.s = s; this.salto = 0; }
  // Con suave, en vez de saltarse un tic o dar dos, el reloj de la escena va un poco más deprisa o más despacio: no se nota ningún tirón
  get prisa() { const m = this.margen; return !this.suave || this.lado < 0 ? 1 : m < 2 ? 1 + Math.min(0.12, 0.03 + (2 - m) * 0.06) : m > 5 ? 1 - Math.min(0.08, 0.02 + (m - 5) * 0.03) : 1; }
  // Un tic del navegador. Acelera o espera un poco para que los botones lleguen al servidor justo a tiempo
  tic(btn) {
    if (!this.s) return 0; let veces = 1;
    // Con mala conexión los botones propios salen hasta tres tics más tarde: a cambio, lo que se ve de los demás se corrige menos. Jugando solo, nada
    if (this.lado >= 0 && ++this.cada % 30 === 0) { this.dist += (this.s.n - this.conf.n - this.dist) * 0.3; const d = this.dist + this.retraso, q = d < 5 ? 0 : d < 8 ? 1 : d < 12 ? 2 : 3; if (q > this.retraso || q < this.retraso && d < [5, 8, 12][q] - 1) this.retraso += Math.sign(q - this.retraso); }
    if (this.suave && this.lado >= 0) this.ritmo = 0; else if (this.lado >= 0) { this.ritmo += this.margen < 2 ? 0.12 : this.margen > 5 ? -0.06 : 0; if (this.ritmo >= 1) { this.ritmo--; veces = 2; } else if (this.ritmo <= -1) { this.ritmo++; veces = 0; } }
    else { const d = this.conf.n - this.s.n; veces = d > 8 ? 2 : d < 2 ? 0 : 1; }
    if (this.s.n - this.conf.n > LEJOS) return 0;
    for (let k = 0; k < veces; k++) {
      if (this.lado >= 0) { const n = this.s.n + 1 + this.retraso; for (let q = Math.max(n - 4, (this.ultN ?? n) + 1); q <= n; q++) if (!this.mios.has(q)) this.mios.set(q, btn); this.ultN = Math.max(this.ultN ?? n, n); this.ultMio = btn; this.manda([n - 2, this.mios.get(n - 2) ?? btn, this.mios.get(n - 1) ?? btn, btn]); }
      const ev = []; this.avanza(this.s, ev); this.avisa(ev, this.s.n, false);
    }
    return veces;
  }
}

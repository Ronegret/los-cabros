// Torneo de duelos para 2 a 5 cabros: sorteo, eliminatorias y final. Por fuera se maneja como un solo combate (mismos métodos que LuchaSim),
// así que la sala no tiene que saber nada: dentro van pasando los duelos uno detrás de otro y los demás miran.
import { LuchaSim } from './red.js';
import { LISTOS } from './golpes.js';

export const ESPERA_CUADRO = 330, RAPIDO = 190; // tics que se enseña el cuadro: antes de una pelea y cuando se la juegan dos máquinas
const POR_TIC = 150; // tics de una pelea entre máquinas que se calculan de golpe mientras se ve el cuadro
const VACIO = () => ({ wins: 0, rounds: 0, dmg: 0, maxCombo: 0, drinks: 0, paga: 0, deaths: 0 });

// Partidos en orden de juego. a y b: quien juega, o { de: partido del que sale }
export function sortea(pids, azar) {
  const p = [...pids]; for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const de = n => ({ de: n }), m = (n, a, b) => ({ n, a, b, g: null, hecho: false });
  if (p.length === 2) return [m('Final', p[0], p[1])];
  if (p.length === 3) return [m('Semifinal', p[0], p[1]), m('Final', p[2], de(0))];
  if (p.length === 4) return [m('Semifinal', p[0], p[1]), m('Semifinal', p[2], p[3]), m('Final', de(0), de(1))];
  return [m('Previa', p[0], p[1]), m('Semifinal', p[2], p[3]), m('Semifinal', p[4], de(0)), m('Final', de(1), de(2))];
}

export class TorneoSim {
  constructor(lugar, o = {}) { Object.assign(this, { lugar, o, players: new Map(), partidos: null, i: 0, sim: null, espera: 0, ticks: 0, done: false, nivel: 2, events: [], fuera: new Set(), cuentas: new Map(), nuevo: true, oculto: false }); this.sem = (o.semilla ?? Math.floor(Math.random() * 1e9)) | 1; }
  get time() { return this.ticks / 60; }
  azar() { this.sem = (Math.imul(this.sem, 1664525) + 1013904223) | 0; return ((this.sem >>> 8) & 0xffff) / 65536; }
  addPlayer(pid, ch, id, bot) { const L = Object.keys(LISTOS), p = { id: pid, ch, bot: !!bot, ack: 0, queue: [], stats: {}, c: LISTOS[id] ? id : L[this.players.size % L.length] }; this.players.set(pid, p); this.cuentas.set(pid, VACIO()); this.nuevo = true; if (this.partidos) this.mira = true; return p; }
  // Quien se va pierde su pelea y las que le quedaran; sigue saliendo en el cuadro
  removePlayer(pid) { this.fuera.add(pid); if (this.sim) this.sim.removePlayer(pid); this.nuevo = true; if (!this.partidos) this.players.delete(pid); }
  input(pid, d) { if (d === 'E') this.nuevo = true; if (!this.oculto) this.sim?.input(pid, d); }
  enPelea() { return this.espera > 0 || this.oculto || this.done ? [] : this.sim?.enPelea() || []; }
  frena() { this.sim?.frena(); }
  quien(x) { return x && typeof x === 'object' ? this.partidos[x.de].g : x; }
  prepara() { // la siguiente pelea, saltando las que se ganan porque falta alguien
    this.sim = null; this.oculto = false;
    for (; this.i < this.partidos.length; this.i++) {
      const m = this.partidos[this.i]; m.a = this.quien(m.a); m.b = this.quien(m.b); const va = [m.a, m.b].filter(p => p && !this.fuera.has(p)); if (va.length < 2) { m.g = va[0] ?? null; m.hecho = m.sin = true; continue; }
      const ultima = this.i === this.partidos.length - 1, S = this.sim = new LuchaSim(this.lugar, { semilla: Math.floor(this.azar() * 1e6) + this.i, corta: !ultima }); S.nivel = this.nivel;
      for (const p of va) { const q = this.players.get(p); S.addPlayer(p, q.ch, q.c, q.bot); }
      this.oculto = !ultima && va.every(p => this.players.get(p).bot); this.espera = this.oculto ? RAPIDO : ESPERA_CUADRO; this.nuevo = true; return;
    }
    this.nuevo = true; this.done = true;
  }
  step() {
    if (this.done) return; if (!this.partidos) { if (this.players.size < 2) return; this.partidos = sortea([...this.players.keys()], () => this.azar()); this.prepara(); return; }
    this.ticks++; const S = this.sim; if (this.espera > 0) { this.espera--; if (this.oculto) for (let k = 0; k < POR_TIC && !S.done; k++) S.step(); if (this.espera > 0 && !(S.ida >= 0)) return; if (!this.oculto) { this.nuevo = true; if (!S.done) return; } }
    if (this.oculto) for (let k = 0; k < POR_TIC && !S.done; k++) S.step(); else if (!S.done) S.step(); if (S.done) this.cierra();
  }
  cierra() {
    const m = this.partidos[this.i], R = this.sim.result(), f = R.rows, g = R.winner ?? (f[0].dmg >= f[1].dmg ? f[0].pid : f[1].pid); m.g = g; m.hecho = true;
    for (const r of f) { const c = this.cuentas.get(r.pid); if (r.pid === g) c.wins++; for (const k of ['rounds', 'dmg', 'drinks', 'paga', 'deaths']) c[k] += r[k]; c.maxCombo = Math.max(c.maxCombo, r.maxCombo); } this.i++; this.prepara();
  }
  estado() { return { j: this.i, x: this.espera > 0 ? 1 : 0, s: Math.ceil(this.espera / 60), o: this.oculto ? 1 : 0, p: this.partidos.map(m => ({ n: m.n, a: m.a, b: m.b, g: m.g, h: m.hecho ? 1 : 0 })), c: Object.fromEntries([...this.players].map(([k, p]) => [k, p.c])) }; }
  paquete() {
    if (!this.partidos) return null; const m = this.espera > 0 || this.oculto || this.done ? null : this.sim?.paquete(); if (!m && !this.nuevo) return null;
    const r = m || {}; r.j = this.i; if (this.nuevo) { this.nuevo = false; r.t = this.estado(); if (m && !m.e) this.sim.pide = true; } return r;
  }
  result() {
    const P = this.partidos || [], win = this.done ? P.at(-1)?.g ?? null : null, ronda = pid => P.reduce((z, m, i) => (m.a === pid || m.b === pid ? i : z), -1);
    const orden = [...this.players.keys()].sort((a, b) => (b === win) - (a === win) || ronda(b) - ronda(a)), pos = pid => (pid === win ? 1 : ronda(pid) === P.length - 1 ? 2 : P[ronda(pid)]?.n === 'Semifinal' ? 3 : 5);
    return { winner: win, rows: orden.map(pid => ({ pid, ch: this.players.get(pid).ch, pos: pos(pid), ...this.cuentas.get(pid) })) };
  }
}

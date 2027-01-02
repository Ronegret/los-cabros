// El duelo para uno solo: modo historia (una pelea contra cada cabro, con rival personal, y Rodd de jefe) y Aguante (rivales sin fin con una sola vida).
// Por fuera se maneja como un solo combate (mismos métodos que LuchaSim), igual que el torneo. Entre pelea y pelea espera a que quien juega diga «S» (seguir).
import { LuchaSim } from './red.js';
import { CABROS, LISTOS } from './golpes.js';
import { CHARACTERS } from '../config.js';

// La noche, parada a parada: una pelea contra cada cabro y Rodd al final. La de Rodd tiene una más, porque acaba contra su propia deuda
const RUTA = ['bar', 'feria', 'club', 'playa', 'playanoche', 'santiago', 'terraza', 'bar', 'rio', 'feria', 'neones', 'club', 'playa'], FINAL = 'isla', JEFE = 'rodrigo';
export const SITIOS = [...new Set([...RUTA, FINAL])], CUENTA = 8888, RONDA = 50; // repetir una pelea cuesta una ronda
// Nivel de la máquina según la dificultad elegida y lo avanzada que va la noche, y cuánto aguanta el rival (100 = lo normal)
const NIVEL = { 1: [1, 1, 1, 2, 2, 2, 3, 3], 2: [1, 2, 2, 2, 3, 3, 3, 4], 3: [2, 2, 3, 3, 3, 4, 4, 4], 4: [3, 3, 4, 4, 4, 4, 4, 4] };
const AGUANTE = [85, 90, 95, 100, 105, 110, 115, 130];
const RIVAL = { rodrigo: 'charles', charles: 'rodrigo', migue: 'sammy', sammy: 'migue', polonio: 'carreno', carreno: 'polonio', tono: 'peter', peter: 'tono', vegano: 'isa', isa: 'vegano', luis: 'jano', jano: 'luis', marcial: 'luchin', luchin: 'marcial' };
const indice = id => CHARACTERS.findIndex(c => c.id === id);

// Las peleas de un cabro: todos los demás en un orden propio, su rival el penúltimo y Rodd de jefe. jefe: 2 es uno mismo, «Tu Deuda»
export function camino(id) {
  const su = RIVAL[id] !== JEFE || id === JEFE ? RIVAL[id] : null, L = Object.keys(LISTOS).filter(c => c !== id && c !== JEFE && c !== su), k = Math.max(0, indice(id)), F = []; for (let j = k * 5; L.length;) { j = (j + 3 + k % 4) % L.length; F.push(...L.splice(j, 1)); }
  if (su) F.push(su); return [...F.map((c, i) => ({ c, l: RUTA[i % RUTA.length], jefe: 0, rival: c === su ? 1 : 0 })), { c: JEFE, l: FINAL, jefe: id === JEFE ? 2 : 1, rival: 0 }];
}
export const debe = (ganadas, perdidas, total) => Math.round(CUENTA * (total - ganadas) / total) + RONDA * perdidas;

export class HistoriaSim {
  // o.tipo: 'historia' o 'aguante'. o.desde: pelea por la que se sigue
  constructor(lugar, o = {}) { Object.assign(this, { o, tipo: o.tipo || 'historia', players: new Map(), i: 0, k: 0, sim: null, espera: 1, paso: 'entra', pierde: 0, ticks: 0, done: false, nivel: 1, events: [], nuevo: true, vida: 0 }); this.sem = (o.semilla ?? Math.floor(Math.random() * 1e9)) | 1; this.i = this.tipo === 'historia' ? Math.max(0, o.desde | 0) : 0; this.total = { rounds: 0, dmg: 0, drinks: 0, paga: 0, deaths: 0, maxCombo: 0 }; }
  get time() { return this.ticks / 60; }
  get orden() { return [this.yo, this.el]; }
  azar() { this.sem = (Math.imul(this.sem, 1664525) + 1013904223) | 0; return ((this.sem >>> 8) & 0xffff) / 65536; }
  addPlayer(pid, ch, id, bot) { const p = { id: pid, ch, c: id, bot: !!bot, ack: 0, queue: [], stats: {} }; this.players.set(pid, p); if (!bot) this.yo ??= pid; else this.el ??= pid; this.nuevo = true; if (this.yo !== undefined && this.el !== undefined && !this.P) this.monta(); return p; }
  removePlayer(pid) { this.players.delete(pid); if (pid === this.yo || pid === this.el) this.done = true; }
  monta() { const id = this.players.get(this.yo).c; this.P = this.tipo === 'historia' ? camino(id) : []; if (this.P.length) this.i = Math.min(this.i, this.P.length - 1); if (!this.P.length) for (let i = 0; i < 2; i++) this.P.push(this.otro()); this.prepara(); }
  // Aguante: un rival cualquiera, sin repetir los dos últimos, en un sitio distinto al anterior
  otro() { const yo = this.players.get(this.yo).c, va = (this.P || []).slice(-2).map(q => q.c), L = Object.keys(LISTOS).filter(c => c !== yo && !va.includes(c)), S = SITIOS.filter(l => l !== this.P?.at(-1)?.l); return { c: L[Math.floor(this.azar() * L.length)], l: S[Math.floor(this.azar() * S.length)] }; }
  prepara() {
    const p = this.P[this.i], yo = this.players.get(this.yo), el = this.players.get(this.el), H = this.tipo === 'historia', va = H ? Math.round(this.i / (this.P.length - 1) * 7) : 0, S = this.sim = new LuchaSim(p.l, { semilla: Math.floor(this.azar() * 1e6) + this.k, corta: !H, ag: [100, H ? AGUANTE[va] : Math.min(150, 80 + this.i * 5)], vida: [this.vida, 0], ki: [0, p.jefe ? 5000 : 0] });
    S.nivel = H ? NIVEL[Math.max(1, Math.min(4, this.nivel))][va] : Math.min(4, Math.max(1, this.nivel) + Math.floor(this.i / 3)); el.c = p.c; el.ch = indice(p.c); S.addPlayer(this.yo, yo.ch, yo.c, false); S.addPlayer(this.el, el.ch, el.c, true); this.espera = 1; this.nuevo = true;
  }
  // Lo que la sala tiene que enseñar de la máquina en esta pelea
  get rival() { const p = this.P?.[this.i]; return p ? { pid: this.el, ch: indice(p.c), mote: p.jefe === 2 ? 'Tu Deuda' : undefined } : null; }
  get sitio() { return this.P?.[this.i]?.l; }
  input(pid, d) { if (d === 'S') { if (pid === this.yo && this.espera && !this.done) { this.espera = 0; this.nuevo = true; } return; } if (d === 'E') this.nuevo = true; this.sim?.input(pid, d); }
  enPelea() { return this.espera || this.done ? [] : this.sim?.enPelea() || []; }
  frena() { this.sim?.frena(); }
  step() {
    if (this.done || this.espera || !this.sim) return; this.ticks++; this.sim.step(); if (!this.sim.done) return;
    const R = this.sim.result(), m = R.rows[0], T = this.total, f = this.sim.s?.a[0]; for (const k of ['rounds', 'dmg', 'drinks', 'paga', 'deaths']) T[k] += m[k]; T.maxCombo = Math.max(T.maxCombo, m.maxCombo); this.k++; this.nuevo = true;
    if (R.winner === this.yo) { this.paso = 'gana'; this.i++; if (this.tipo === 'historia') { if (this.i === this.P.length) { this.done = true; return; } } else { const M = CABROS[f.c].vida; this.vida = Math.min(M, f.hp + Math.round(M * 0.3)); this.P.push(this.otro()); } this.prepara(); return; }
    this.pierde++; this.paso = 'pierde'; if (this.tipo !== 'historia') { this.done = true; return; } this.prepara();
  }
  estado() { const p = this.P[Math.min(this.i, this.P.length - 1)]; return { j: this.k, i: this.i, x: this.espera, tipo: this.tipo, paso: this.paso, l: p.l, c: this.players.get(this.yo)?.c, r: p.c, jefe: p.jefe || 0, rival: p.rival || 0, pierde: this.pierde, de: this.tipo === 'historia' ? this.P.map(q => q.c) : null, antes: this.P[this.i - 1]?.c, la: this.P[this.i - 1]?.l, vida: this.vida, fin: this.done ? 1 : 0 }; }
  paquete() {
    if (!this.P) return null; const m = this.espera || this.done ? null : this.sim?.paquete(); if (!m && !this.nuevo) return null;
    const r = m || {}; r.j = this.k; if (this.nuevo) { this.nuevo = false; r.t = this.estado(); if (m && !m.e) this.sim.pide = true; } return r;
  }
  result() {
    const H = this.tipo === 'historia', bien = H ? this.i >= this.P.length : this.i > 0, p = this.players.get(this.yo);
    return { winner: H && !bien ? this.el ?? null : this.yo ?? null, rows: [{ pid: this.yo, ch: p?.ch, pos: bien ? 1 : 2, wins: this.i, ...this.total }], extra: { tipo: this.tipo, logro: bien ? 1 : 0, ganadas: this.i, perdidas: this.pierde, nivel: this.nivel, cuenta: H ? RONDA * this.pierde : 0 } };
  }
}

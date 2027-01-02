// Chapazo online: la misma sala y la misma sesión que Barrilazo, con el motor de la mesa de aire.
import { crea, entra, quita, paso, copia } from './motor.js';
import { mente, piensa } from './cpu.js';
import { BarrilSim, SesionBarril } from '../barriles/red.js';

const AUSENTE = 90;
export class ChapaSim extends BarrilSim {
  constructor(id, o = {}) { super(id, o); this.s = crea(o.semilla ?? 1 + Math.floor(Math.random() * 1e9), id, o.eq); }
  addPlayer(pid, ch, c, bot) { if (this.players.has(pid) || !entra(this.s, pid, c, this.o.eq ? this.o.eq[pid] ?? this.menos() : 0)) return; this.orden.push(pid); this.players.set(pid, { id: pid, ch, bot: !!bot, m: mente(pid * 13 + this.s.r % 97), mudo: 0, ack: 0, queue: [], ult: 0 }); }
  get botones() { return 0x7fffffff; } // los de siempre y el sitio del dedo
  menos() { const n = q => this.s.a.filter(f => f.q === q).length; return n(1) < n(0) ? 1 : 0; }
  removePlayer(pid) { this.players.delete(pid); this.orden = this.orden.filter(p => p !== pid); const ev = []; quita(this.s, pid, ev); if (ev.length) this.sale.push([this.s.n, ev]); }
  step() {
    const b = this.s.a.map(f => { const p = this.players.get(f.pid); if (p.bot) return piensa(this.s, f.pid, p.m, this.nivel); const q = p.queue.shift(); if (q) { p.mudo = 0; p.ack = q[0]; p.ult = q[1]; } else if (++p.mudo > AUSENTE) return piensa(this.s, f.pid, p.m, 1); return p.ult; });
    const e = paso(this.s, b); if (e.length) this.sale.push([this.s.n, e]); if (this.s.fase === 'fin') this.done = true;
  }
  paquete() { const m = { s: copia(this.s), q: [...this.players].filter(([, p]) => !p.bot).map(([k, p]) => [k, p.ack, p.queue.length]), v: this.sale }; this.sale = []; return m; }
  result() {
    const s = this.s, L = s.a.map(f => ({ pid: f.pid, ch: this.players.get(f.pid)?.ch, kills: f.go, deaths: f.en, golpes: f.gp, paga: f.en * 10, lugar: f.pos || 9 })).sort((a, b) => a.lugar - b.lugar || (b.pid === s.gan) - (a.pid === s.gan) || b.kills - a.kills);
    return { winner: s.gan, rows: L.map((r, i) => ({ ...r, pos: i + 1 })), extra: { eq: s.eq ? Object.fromEntries(s.a.map(f => [f.pid, f.q])) : null } };
  }
}
export class SesionChapa extends SesionBarril {
  constructor(o) { super({ ...o, paso, abre: s => s, propios: new Set(['golpe', 'empuja']) }); }
}

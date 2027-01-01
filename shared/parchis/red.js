// Cabrochís en la sala. El servidor tira el dado y mueve; cada navegador manda su decisión y recibe el tablero cuando cambia.
import { Partida, piensa, meta } from './motor.js';

export class ParchisSim {
  constructor(id, o = {}) { Object.assign(this, { id, o, players: new Map(), orden: [], done: false, nivel: 1, n: 0, g: null }); }
  get s() { return this.g?.s; }
  get time() { return this.n / 60; }
  // Quien entra con la partida empezada se queda con el sitio y las fichas de quien se ha ido, si lo hay. Si no, mira
  addPlayer(pid, ch, c, bot) {
    if (this.players.has(pid)) return; if (this.g) { const v = this.s.j.find(q => q.fuera); if (!v) return; Object.assign(v, { pid, c, fuera: 0 }); this.g.cambia = true; }
    this.orden.push(pid); this.players.set(pid, { id: pid, ch, c, bot: !!bot, queue: [], ack: 0, ult: 0, mudo: 0 });
  }
  removePlayer(pid) { this.players.delete(pid); this.orden = this.orden.filter(p => p !== pid); const v = this.s?.j.find(q => q.pid === pid); if (v) { v.fuera = 1; this.g.cambia = true; } }
  // d: ['T', número], ['M', número, ficha] o ['A', número, asiento, ficha]. 'E': mándame el tablero otra vez
  input(pid, d) {
    const g = this.g, p = this.players.get(pid); if (!g) return; if (d === 'E') { g.cambia = true; return; } if (!p || p.bot || !Array.isArray(d) || g.yo?.pid !== pid || g.luego || d[1] !== g.s.d) return; p.mudo = 0; this.juega(d[0], d[2], d[3]);
  }
  juega(q, a, b) { const g = this.g, f = g.s.fase; if (q === 'T') g.tira(); else if (q === 'M' && f === 'elige' && g.puede().includes(a)) g.mueve(a); else if (q === 'A') g.ataca(a, b); }
  step() {
    this.g ??= new Partida(this.orden.map(p => this.players.get(p)).map(p => ({ pid: p.id, c: p.c })), this.o.azar); const g = this.g; this.n++; g.paso(); const s = g.s; if (s.fase === 'fin') { this.done = true; return; } if (g.luego) return;
    const p = this.players.get(g.yo.pid); if (!p) return; // a quien no responde lo lleva la máquina; desde la segunda vez, sin esperar tanto
    if (s.queda <= (p.bot ? 865 : p.mudo ? 720 : 0)) { if (!p.bot) p.mudo++; const [q, a, b] = piensa(g, p.bot ? this.nivel : 2); this.juega(q, a, b); }
  }
  // El tablero viaja solo cuando cambia, y una vez por segundo por si acaso
  paquete() { const g = this.g; if (!g || !(g.cambia || this.done || this.n - (this.ult || 0) >= 60)) return null; this.ult = this.n; g.cambia = false; const m = { s: g.s, v: g.ev }; g.ev = []; return m; }
  result() {
    const s = this.s, M = meta(s.n), va = q => q.f.reduce((t, p) => t + p + 1, 0), L = s.j.filter(q => !q.fuera).sort((a, b) => (b.pid === s.gan) - (a.pid === s.gan) || va(b) - va(a));
    return { winner: s.gan, rows: L.map((q, i) => ({ pid: q.pid, ch: this.players.get(q.pid)?.ch, kills: q.com, ataques: q.ata, metas: q.f.filter(p => p === M).length, paga: i * 10, pos: i + 1 })), extra: {} };
  }
}
export class SesionParchis {
  constructor({ manda, suceso }) { Object.assign(this, { manda, suceso, s: null, yo: 0 }); }
  llega(m, yo) { this.yo = yo; this.s = m.s; for (const e of m.v) this.suceso(e); }
  tic() { return 1; }
}

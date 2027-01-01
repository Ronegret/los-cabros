// Cabrochís en la sala. El servidor tira el dado y mueve; cada navegador manda su decisión y recibe el tablero cuando cambia.
import { Partida, piensa, meta, jugadas, amigos, metidas, faltan, TIEMPO } from './motor.js';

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
  // Por parejas, dos personas con dos máquinas van juntas: se sientan enfrente
  sitios() { const L = this.orden.map(p => this.players.get(p)), H = L.filter(p => !p.bot), B = L.filter(p => p.bot); return this.o.pareja && H.length === 2 && B.length === 2 ? [H[0], B[0], H[1], B[1]] : L; }
  // d: ['T', número], ['M', número, ficha, dado] o ['A', número, asiento, ficha]. 'E': mándame el tablero otra vez
  input(pid, d) {
    const g = this.g, p = this.players.get(pid); if (!g) return; if (d === 'E') { g.cambia = true; return; } if (!p || p.bot || !Array.isArray(d) || g.yo?.pid !== pid || g.luego || d[1] !== g.s.d) return; p.mudo = 0; this.juega(d[0], d[2], d[3]);
  }
  juega(q, a, b) { const g = this.g, f = g.s.fase; if (q === 'T') g.tira(); else if (q === 'M' && f === 'elige' && jugadas(g.s).some(l => l[0] === a && l[1] === b)) g.mueve(a, b); else if (q === 'A') g.ataca(a, b); }
  step() {
    this.g ??= new Partida(this.sitios().map(p => ({ pid: p.id, c: p.c })), this.o.azar, this.o.meter || 2, { tb: this.id, eq: this.o.pareja ? 1 : 0 }); const g = this.g; this.n++; g.paso(); const s = g.s; if (s.fase === 'fin') { this.done = true; return; } if (g.luego) return;
    const p = this.players.get(g.yo.pid); if (!p) return; // a quien no responde lo lleva la máquina; desde la segunda vez, sin esperar tanto
    if (s.queda <= (p.bot ? TIEMPO - 32 : p.mudo ? TIEMPO - 180 : 0)) { if (!p.bot) p.mudo++; const [q, a, b] = piensa(g, p.bot ? this.nivel : 2); this.juega(q, a, b); }
  }
  // El tablero viaja solo cuando cambia, y una vez por segundo por si acaso
  paquete() { const g = this.g; if (!g || !(g.cambia || this.done || this.n - (this.ult || 0) >= 60)) return null; this.ult = this.n; g.cambia = false; const m = { s: g.s, v: g.ev }; g.ev = []; return m; }
  result() {
    const s = this.s, M = meta(s.n), va = q => q.f.reduce((t, p) => t + p + 1, 0), g = s.j.findIndex(q => q.pid === s.gan), de = q => +amigos(s, s.j.indexOf(q), g), L = s.j.filter(q => !q.fuera).sort((a, b) => de(b) - de(a) || (!s.eq && (b.pid === s.gan) - (a.pid === s.gan)) || va(b) - va(a));
    return { winner: s.gan, rows: L.map((q, i) => ({ pid: q.pid, ch: this.players.get(q.pid)?.ch, kills: q.com, ataques: q.ata, metas: q.f.filter(p => p === M).length, paga: s.eq ? (de(q) ? 0 : 15) : i * 10, pos: i + 1, bando: de(q) })), extra: { todas: metidas(s, g) >= faltan(s), parejas: !!s.eq, me: s.me, ...(s.eq && g >= 0 ? { ganan: L.filter(de).map(q => q.pid) } : {}) } };
  }
}
export class SesionParchis {
  constructor({ manda, suceso }) { Object.assign(this, { manda, suceso, s: null, yo: 0 }); }
  llega(m, yo) { this.yo = yo; this.s = m.s; for (const e of m.v) this.suceso(e); }
  tic() { return 1; }
}

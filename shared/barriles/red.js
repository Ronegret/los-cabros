// Barrilazo online. El servidor manda; cada navegador adelanta la partida con sus propios botones y se corrige con cada foto que llega (como shared/aventura/red.js).
import { crea, entra, paso, copia, ORDEN } from './motor.js';
import { mente, piensa } from './cpu.js';

const BOTONES = 1023, AUSENTE = 90, ESPERA = 60;
// Las casillas viajan en una cadena: ocupan la cuarta parte
const empaca = s => ({ ...copia(s), g: s.g.join('') }), desempaca = s => ({ ...s, g: [...s.g].map(Number) });
export class BarrilSim {
  constructor(id, o = {}) { Object.assign(this, { id, o, players: new Map(), orden: [], done: false, nivel: 2, sale: [], s: crea(o.semilla ?? 1 + Math.floor(Math.random() * 1e9), { todos: 1, equipos: 2 }[o.modo] || (o.todos ? 1 : 0), id, o.ro) }); }
  get reglas() { return { entra, mente, piensa, paso, empaca }; } // Pompazo usa la misma sala con las suyas (shared/pompas/red.js)
  get botones() { return BOTONES; }
  get time() { return this.s.n / 60; }
  addPlayer(pid, ch, c, bot) { if (this.players.has(pid) || !this.reglas.entra(this.s, pid, c)) return; this.orden.push(pid); this.players.set(pid, { id: pid, ch, bot: !!bot, m: this.reglas.mente(pid * 13 + this.s.r % 97), mudo: 0, ack: 0, queue: [], ult: 0 }); }
  removePlayer(pid) { this.players.delete(pid); this.orden = this.orden.filter(p => p !== pid); this.s.a = this.s.a.filter(f => f.pid !== pid); }
  // d: [número del primero, botones, botones...]. Se repiten los últimos por si se pierde un envío
  input(pid, d) { const p = this.players.get(pid); if (!p || p.bot || !Array.isArray(d) || !Number.isInteger(d[0])) return; for (let i = 1; i < Math.min(d.length, 12); i++) { const n = d[0] + i - 1, u = p.queue.length ? p.queue.at(-1)[0] : p.ack; if (n > u && p.queue.length < 24 && Number.isInteger(d[i])) p.queue.push([n, d[i] & this.botones]); } }
  step() {
    const { piensa, paso } = this.reglas;
    const b = this.s.a.map(f => { const p = this.players.get(f.pid); if (p.bot) return piensa(this.s, f.pid, p.m, this.nivel); const q = p.queue.shift(); if (q) { p.mudo = 0; p.ack = q[0]; p.ult = q[1]; } else if (++p.mudo > AUSENTE) return piensa(this.s, f.pid, p.m, 1); return p.ult; }); // a quien se le corta la conexión lo lleva la máquina
    const e = paso(this.s, b); if (e.length) this.sale.push([this.s.n, e]); if (this.s.fase === 'fin') this.done = true;
  }
  paquete() { const m = { s: this.reglas.empaca(this.s), q: [...this.players].filter(([, p]) => !p.bot).map(([k, p]) => [k, p.ack, p.queue.length]), v: this.sale }; this.sale = []; return m; }
  result() {
    const s = this.s, gana = s.vs ? s.gan : null, bien = (p, q) => s.vs === 2 ? p.eq === s.ge : p.pid === q, L = s.a.map(f => ({ pid: f.pid, eq: f.eq, ch: this.players.get(f.pid)?.ch, kills: f.ba, deaths: f.ko, salva: f.sa, cajas: f.cj, wins: f.gan, paga: f.ko * 10 })).sort((a, b) => bien(b, gana) - bien(a, gana) || b.wins - a.wins || b.kills + b.salva - a.kills - a.salva || a.deaths - b.deaths);
    return { winner: gana, rows: L.map((r, i) => ({ ...r, pos: i + 1 })), extra: { todos: s.vs, eq: s.ge, sig: s.vs ? null : ORDEN[ORDEN.indexOf(s.es) + 1] || null, logro: s.vs ? 1 : s.a.some(f => f.e !== 'fuera') ? 1 : 0, ronda: s.ro } };
  }
}

// Sucesos que solo cuentan cuando los confirma el servidor: los de los demás y los del azar
const PROPIOS = new Set(['pone', 'rueda']);
export class SesionBarril {
  constructor({ manda, suceso, paso: p = paso, abre = desempaca, propios = PROPIOS }) { Object.assign(this, { manda, suceso, paso: p, abre, propios, s: null, yo: 0, sec: 0, pend: [], ritmo: 0, margen: 2, dicho: new Map(), sin: 0 }); }
  get lado() { return this.s ? this.s.a.findIndex(f => f.pid === this.yo) : -1; }
  avisa(ev, n, firme) { for (const e of ev) { const mio = this.propios.has(e.t) && e.p === this.yo; if (!firme && !mio) continue; if (mio) { const u = this.dicho.get(e.t); if (u !== undefined && Math.abs(u - n) < 14 && firme) continue; this.dicho.set(e.t, n); } this.suceso(e); } }
  un(s, b, callado) { const ev = this.paso(s, s.a.map(f => (f.pid === this.yo ? b : f.pb))); if (!callado) this.avisa(ev, s.n, false); }
  llega(m, yo) {
    this.yo = yo; const q = m.q.find(l => l[0] === yo); if (q) { this.pend = this.pend.filter(l => l[0] > q[1]); this.margen += (q[2] - this.margen) * 0.2; } const s = this.abre(m.s);
    for (const [, b] of this.pend) this.un(s, b, true); this.s = s; for (const [n, ev] of m.v) this.avisa(ev, n, true);
  }
  get prisa() { const m = this.margen; return !this.suave ? 1 : m < 0.6 ? 1 + Math.min(0.1, 0.04 + (0.6 - m) * 0.1) : m > 4 ? 1 - Math.min(0.08, 0.02 + (m - 4) * 0.03) : 1; }
  tic(btn) {
    if (!this.s) return 0; if (this.lado < 0) { this.un(this.s, 0); return 1; }
    if (this.pend.length > ESPERA) { if (++this.sin % 6 === 0) { const l = this.pend.slice(-3); this.manda([l[0][0], ...l.map(q => q[1])]); } return 0; } // sin respuesta: se insiste con los más recientes
    this.pend.push([++this.sec, btn]); const l = this.pend.slice(-3); this.manda([l[0][0], ...l.map(q => q[1])]); this.un(this.s, btn); return 1;
  }
}

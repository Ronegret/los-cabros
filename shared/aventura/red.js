// La aventura online. El servidor manda; cada navegador adelanta la partida con sus propios botones y se corrige con cada foto que llega.
import { crea, entra, retoma, paso, copia, empaca, desempaca, vivo, CABROS } from './motor.js';
import { mente, piensaCabro } from './colega.js';

const BOTONES = 1023, AUSENTE = 90, ESPERA = 90, CADA = 2; // una foto de cada dos paquetes: 15 por segundo
export class EtapaSim {
  constructor(id, o = {}) { this.id = id; this.players = new Map(); this.enemies = []; this.s = crea(id, o.semilla ?? 1 + Math.floor(Math.random() * 1e6), o.dif); this.done = false; this.sale = []; this.vez = 0; }
  get time() { return this.s.n / 60; }
  addPlayer(pid, ch, c, bot) { if (this.players.has(pid)) return; const f = entra(this.s, pid, c); this.players.set(pid, { id: pid, ch, bot: bot ? mente(pid * 13) : null, suple: mente(pid * 13), mudo: 0, ack: 0, queue: [], ult: 0 }); if (this.s.n > 200) { f.y = 20000; f.gr = 0; f.e = 'salto'; } }
  removePlayer(pid) { this.players.delete(pid); this.s.a = this.s.a.filter(p => p.pid !== pid); }
  retoma(d) { retoma(this.s, d); }
  spawn() {}
  ev() {}
  // d: [número del primero, botones, botones...]. Se repiten los últimos por si se pierde un envío
  input(pid, d) { const p = this.players.get(pid); if (!p || p.bot || !Array.isArray(d) || !Number.isInteger(d[0])) return; for (let i = 1; i < Math.min(d.length, 12); i++) { const n = d[0] + i - 1, u = p.queue.length ? p.queue.at(-1)[0] : p.ack; if (n > u && p.queue.length < 24 && Number.isInteger(d[i])) p.queue.push([n, d[i] & BOTONES]); } }
  // A quien se le corta la conexión lo lleva la máquina hasta que vuelva: un navegador abierto manda sus botones en cada tic, aunque no pulse nada
  cerebro(p) { return p.bot || (p.mudo > AUSENTE ? p.suple : null); }
  // Si la máquina se queda muy atrás, cae del cielo junto a la persona más cercana
  alcanza() {
    const gente = this.s.a.filter(f => !this.cerebro(this.players.get(f.pid))), ids = gente.map(f => f.pid), G = gente.filter(vivo);
    for (const f of this.s.a) { const p = this.players.get(f.pid), c = this.cerebro(p); if (!c) { p.lejos = 0; continue; } c.gente = ids; const g = G.sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x))[0]; p.lejos = g && g.gr && vivo(f) && this.s.fase === 'juega' && g.x - f.x > 95000 ? (p.lejos || 0) + 1 : 0; if (p.lejos > 150) { p.lejos = 0; Object.assign(f, { x: g.x, y: g.y + 24000, vx: 0, vy: 0, gr: 0, e: 'salto', t: 0, m: '', hs: 0, sa: 0, inv: 60 }); } }
  }
  step() {
    this.alcanza();
    const b = this.s.a.map(f => { const p = this.players.get(f.pid); const c = this.cerebro(p); if (!p.bot) p.mudo = p.queue.length ? 0 : p.mudo + 1; if (c && !p.queue.length) return (p.ult = piensaCabro(this.s, f.pid, c)); if (p.bot) return 0; const q = p.queue.shift(); if (q) { p.ack = q[0]; p.ult = q[1]; } return p.ult; });
    const e = []; paso(this.s, b, e); if (e.length) this.sale.push([this.s.n, e]); if (this.s.fase === 'fin' && this.s.ft > 560) this.done = true;
  }
  paquete() { if (++this.vez % CADA && !this.done) return null; const m = { s: empaca(this.s), q: [...this.players].map(([k, p]) => [k, p.ack, p.queue.length]), v: this.sale }; this.sale = []; return m; }
  filas() { return this.s.a.map(p => ({ pid: p.pid, kills: p.ba, dmg: Math.round(p.dt / 10), drinks: 1 - p.tn, deaths: p.ko, chapas: p.cp, maxCombo: p.mc })); }
}

// Sucesos que solo cuentan cuando los confirma el servidor
const FIRMES = new Set(['etapa', 'zona', 'ola', 'sigue', 'gana', 'punto', 'ko', 'todos', 'otravez', 'muere', 'jefeko', 'coge', 'cincuenta', 'arriba', 'vuelve', 'sinvidas', 'zanja', 'jefe', 'rota', 'boom', 'prensa', 'cosa', 'rompecosa', 'premio', 'resbala', 'ados', 'calla', 'cumplido', 'carga', 'paso', 'compas', 'marea', 'mareaviene', 'aupa', 'bombazo', 'duo', 'duopum', 'empuja', 'atropella', 'coscorron', 'fuera', 'planta10', 'sobrepeso', 'paga', 'escote', 'frie', 'escucha', 'nota', 'campana', 'ronda', 'lechuga', 'ronca', 'pide', 'clavado', 'pisoton', 'amigo', 'orosale', 'dorada', 'abre', 'dineral', 'masmegas']);
export class SesionEtapa {
  constructor({ manda, suceso }) { Object.assign(this, { manda, suceso, s: null, yo: 0, sec: 0, pend: [], vistos: new Map(), ritmo: 0, margen: 2, sin: 0 }); }
  avisa(ev, n, firme) { for (const e of ev) { if (FIRMES.has(e.t) && !firme) continue; const k = `${e.t}|${e.p ?? ''}|${e.k ?? ''}|${e.q ?? e.e ?? e.i ?? ''}|${e.n ?? ''}`, u = this.vistos.get(k); if (u !== undefined && Math.abs(u - n) <= 12) continue; this.vistos.set(k, n); this.suceso(e); } }
  un(s, b) { const ev = []; paso(s, s.a.map(p => (p.pid === this.yo ? b : p.b)), ev); this.avisa(ev, s.n, false); }
  llega(m, yo) {
    this.yo = yo; const q = m.q.find(l => l[0] === yo), s = desempaca(m.s); if (q) { this.pend = this.pend.filter(l => l[0] > q[1]); this.margen += (q[2] - this.margen) * 0.2; }
    for (const [n, ev] of m.v) this.avisa(ev, n, true); this.s = s; if (this.vistos.size > 400) for (const [k, n] of this.vistos) if (n < s.n - 60) this.vistos.delete(k);
    for (const [, b] of this.pend) this.un(s, b); this.s = s;
  }
  // Con suave, en vez de saltarse un tic o dar dos, el reloj de la escena va un poco más deprisa o más despacio: no se nota ningún tirón
  get prisa() { const m = this.margen; return !this.suave ? 1 : m < 0.6 ? 1 + Math.min(0.1, 0.04 + (0.6 - m) * 0.1) : m > 4 ? 1 - Math.min(0.08, 0.02 + (m - 4) * 0.03) : 1; }
  tic(btn) {
    if (!this.s) return 0; let v = 1; this.ritmo += this.suave ? 0 : this.margen < 0.6 ? 0.1 : this.margen > 4 ? -0.08 : 0; if (this.ritmo >= 1) { this.ritmo--; v = 2; } else if (this.ritmo <= -1) { this.ritmo++; v = 0; } if (this.pend.length > ESPERA) { // sin respuesta: se insiste con los más recientes. Si se perdieron en un corte, sin esto la partida no volvería a moverse
      if (++this.sin % 6 === 0) { const l = this.pend.slice(-3); this.manda([l[0][0], ...l.map(q => q[1])]); } return 0; }
    for (let i = 0; i < v; i++) { this.pend.push([++this.sec, btn]); const l = this.pend.slice(-3); this.manda([l[0][0], ...l.map(q => q[1])]); this.un(this.s, btn); } return v;
  }
}
export { copia, vivo, CABROS };

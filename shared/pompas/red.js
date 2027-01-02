// Pompazo online: la misma sala y la misma corrección que Barrilazo (shared/barriles/red.js) con otro motor. Lo que más se repite viaja en listas, sin nombres.
import { BarrilSim, SesionBarril } from '../barriles/red.js';
import { crea, entra, paso, copia, numero, TOTAL, JEFE } from './motor.js';
import { mente, piensa } from './cpu.js';

const LISTA = { bu: ['id', 'p', 'x', 'y', 'vx', 'vy', 't', 's', 'n', 'k', 'q', 'm', 'mp', 'mn', 'l'], po: ['id', 'k', 'x', 'y', 'vx', 'vy', 't', 'su'], pr: ['id', 'k', 'x', 'y', 'vx', 'vy', 'g', 't'] };
export const empaca = s => { const c = copia(s); for (const k in LISTA) c[k] = c[k].map(o => LISTA[k].map(q => o[q] ?? 0)); return c; };
export const desempaca = s => { const c = copia(s); for (const k in LISTA) c[k] = c[k].map(l => Object.fromEntries(l.map((v, i) => [LISTA[k][i], v]))); return c; };
export class PompaSim extends BarrilSim {
  constructor(id, o = {}) { super(id, o); this.desde = id; this.s = crea(o.semilla ?? 1 + Math.floor(Math.random() * 1e9), { todos: 1, equipos: 2 }[o.modo] || 0, id); }
  get reglas() { return { entra, mente, piensa, paso, empaca }; }
  result() {
    const s = this.s, gana = s.vs ? s.gan : null, bien = p => gana !== null && (s.vs === 2 ? p.eq === s.ge : p.pid === gana), L = s.a.map(f => ({ pid: f.pid, eq: f.eq, ch: this.players.get(f.pid)?.ch, kills: f.ba, deaths: f.ko, salva: f.sa, puntos: f.pts, wins: f.gan, paga: f.ko * 10 })).sort((a, b) => bien(b) - bien(a) || b.wins - a.wins || b.puntos - a.puntos || a.deaths - b.deaths);
    return { winner: gana, rows: L.map((r, i) => ({ ...r, pos: i + 1 })), extra: { todos: s.vs, eq: s.ge, sig: !s.vs && s.es !== this.desde ? s.es : null, logro: s.vs || s.ro === JEFE && s.a.some(f => f.e === 'pie') && !s.en.length ? 1 : 0, ronda: numero(s), de: TOTAL } };
  }
}
export class SesionPompa extends SesionBarril { constructor(o) { super({ ...o, paso, abre: desempaca, propios: new Set(['salta', 'sopla', 'rebota', 'pisa', 'llena']) }); } }

// El sonido de la pelea: de qué está hecho cada golpe, el público del bar y la música, que acompaña a lo que pasa. Los sonidos salen de arte/sonidos.py
import { sfx, bucle, ambiente, prepara, olvida, despierto, hayTema } from '../audio.js';
import { CABROS } from '../../../shared/lucha/golpes.js';

export const PESA = new Set(['pesazo', 'balanceo', 'arranque', 'plomo']), PIES = new Set(['patada', 'patadabaja', 'patadafrontal', 'patadagiro', 'deslizada', 'dospies', 'picado', 'aire2', 'barrido']);
export const COSA = { barril: 'barril', vino: 'cristal', botella: 'cristal', sorpresa: 'madera', taburete: 'madera', jamon: 'blando', bocata: 'blando', platano: 'resbala', cascara: 'resbala' };
const TIRO = { pesa: 'metal', lata: 'lata', bloques: 'madera', coche: 'lata' }, az = (a, b) => a + Math.random() * (b - a);
export class Sonido {
  // lugar: suena también lo suyo (olas, volcán, parrilla…), de arte/ambientes.py. Solo se carga el del escenario elegido
  constructor(lugar) { this.lugar = lugar; this.sitio = this.gente = this.late = this.tambor = null; this.ruge = 0; this.hasta = 0; this.listo = false; }
  // Con qué se ha dado el golpe: lo que vuela junto al impacto manda sobre lo que hace el cuerpo
  materia(s, e) {
    const cerca = p => p.p === e.p && Math.abs(p.x - e.x) < 5000 && Math.abs(p.y - e.y) < 6000, t = s.pr.find(cerca), c = s.cs.find(q => q.e >= 3 && cerca(q));
    if (c) return COSA[c.k]; if (t && TIRO[t.k]) return TIRO[t.k];
    const f = s.a[e.p], g = f.m && CABROS[f.c].golpes[f.m]; if (!g) return 'puno'; if (f.c === 'rodrigo' && !f.sin && PESA.has(g.clip)) return 'metal'; return PIES.has(g.clip) ? 'patada' : 'puno';
  }
  golpe(s, e, n) {
    const q = this.materia(s, e), k = az(0.94, 1.08); sfx('hit', k - n * 0.09, 0.55); sfx(q, k - n * 0.05, 0.55 + n * 0.13); if (n > 1) sfx('slam', az(1.05, 1.2), 0.45); if (n > 2) sfx('boom', 1.15, 0.5);
    if (e.n === 5 || e.n === 9) this.grita(e.n === 9 ? 0.6 : 0.42);
  }
  // El público no se pisa: un grito cada segundo y medio
  grita(v = 0.5) { const t = performance.now(); if (t < this.hasta) return; this.hasta = t + 1500; sfx('uh', az(0.94, 1.08), v); }
  aplaude(v = 0.7) { this.hasta = performance.now() + 2200; sfx('ovacion', az(0.96, 1.04), v); }
  // Se mira el estado y no los sucesos: así acierta también tras reconectar
  paso(s, dt, animo, cine, parado) {
    if (!despierto()) return; if (!this.listo) { this.listo = true; prepara(['puno', 'patada', 'metal', 'lata', 'cristal', 'madera', 'barril', 'blando', 'resbala', 'uh', 'ovacion', 'campana']); this.gente = bucle('murmullo', 4, 0.12); olvida(/amb-/, `amb-${this.lugar}`); this.sitio = bucle(`amb-${this.lugar}`, 8, 0.24); }
    const lucha = s.fase === 'lucha' && !s.acto, apuro = lucha && s.a.some(f => f.hp > 0 && f.hp * 4 < CABROS[f.c].vida), final = s.ronda > 2 || (lucha && s.reloj < 900), remate = s.fase === 'remate' && !s.acto;
    this.ruge += (Math.min(1, animo) - this.ruge) * Math.min(1, dt * 3); this.gente.vol(parado ? 0.04 : 0.12 + this.ruge * 0.3); this.sitio.vol(parado ? 0.08 : cine ? 0.14 : 0.24);
    ambiente(parado ? 0.35 : cine || s.pausa > 0 ? 0.4 : s.acto?.c ? hayTema('cabrotiti') ? 1 : 0.45 : remate ? 0.3 : s.fase === 'ko' ? 0.65 : s.acto ? 1.25 : 1, apuro || final ? 1.06 : 1);
    if (apuro && !parado) this.late ??= bucle('latido', 0.76, 0.4); else if (this.late) { this.late.fin(); this.late = null; }
    if (remate && !parado) this.tambor ??= bucle('redoble', 0, 0.55); else if (this.tambor) { this.tambor.fin(); this.tambor = null; }
  }
  fin() { for (const k of ['gente', 'sitio', 'late', 'tambor']) { this[k]?.fin(); this[k] = null; } ambiente(1, 1); }
}

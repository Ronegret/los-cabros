// El sonido de la arena: parte de la base del duelo (golpes por material, público, latido, redoble) y añade lo suyo: el ambiente de cada sitio, la noria, los barriles y las caídas. Sonidos: arte/sonidos-arena.py
import { sfx, bucle, ambiente, prepara, despierto, hayTema } from '../audio.js';
import { Sonido, COSA, PESA, PIES } from '../lucha/sonido.js';
import { LUCHADOR } from '../../../shared/bronca/datos.js';

const TIRO = { pesa: 'metal', lata: 'lata', bloques: 'madera', coche: 'lata', patito: 'blando' }, az = (a, b) => a + Math.random() * (b - a);
const SITIO = { azotea: ['ciudad', 6, 0.2], noria: ['feria', 7.2, 0.17], bodega: ['bodega', 6, 0.26], mirador: ['ciudad', 6, 0.16], tren: ['ciudad', 6, 0.2], luna: ['bodega', 6, 0.12], cubos: ['feria', 7.2, 0.1], galeon: ['bodega', 6, 0.2], glaciar: ['bodega', 6, 0.16], club: ['feria', 7.2, 0.17], santiago: ['ciudad', 6, 0.2], isla: ['bodega', 6, 0.12], neon: ['ciudad', 6, 0.2], obra: ['ciudad', 6, 0.18], templo: ['bodega', 6, 0.12] }, PROPIOS = ['sirena', 'vacio', 'cobra', 'tela', 'cascotes'];
const LAZOS = ['sitio', 'motor', 'rueda'];
export class SonidoArena extends Sonido {
  constructor(esc) { super(); this.esc = esc; for (const k of LAZOS) this[k] = null; }
  materia(s, e) {
    const cerca = p => Math.abs(p.x - e.x) < 6000 && Math.abs(p.y - e.y) < 7000, o = s.ob.find(q => q.on && q.d === e.p && cerca(q)); if (o && COSA[o.k]) return COSA[o.k];
    const t = s.pr.find(p => p.p === e.p && TIRO[p.k] && cerca(p)); if (t) return TIRO[t.k];
    const f = s.a[e.p], g = f?.m && LUCHADOR[f.c].golpes[f.m]; if (!g) return 'puno'; if (f.c === 'rodrigo' && !f.sin && PESA.has(g.clip)) return 'metal'; return PIES.has(g.clip) ? 'patada' : 'puno';
  }
  // v: lo cerca que te pilla. Los golpes entre otros dos se oyen a la mitad
  golpe(s, e, n, v = 1) {
    const k = az(0.94, 1.08); sfx('hit', k - n * 0.09, 0.5 * v); sfx(this.materia(s, e), k - n * 0.05, (0.5 + n * 0.13) * v); if (n > 1) sfx('slam', az(1.05, 1.2), 0.4 * v); if (n > 2) { sfx('boom', 1.15, 0.5 * v); this.grita(0.3 + 0.2 * v); }
  }
  rompe(k, v = 0.75) { const m = COSA[k] || 'madera'; sfx(m, az(0.94, 1.06), v); if (k === 'barril' || k === 'vino') sfx('madera', az(0.9, 1), v * 0.7); }
  // Quien sale paga: el que cae silba, los demás revientan contra el borde; después suena la caja
  fuera(abajo, ultima) { sfx('boom', 0.9, abajo ? 0.35 : 0.75); sfx(abajo ? 'arena-vacio' : 'arena-cascotes', az(0.94, 1.06), 0.8); setTimeout(() => sfx('arena-cobra', 1, 0.6), abajo ? 900 : 420); if (ultima) this.aplaude(0.6); else this.grita(0.6); }
  paso(s, dt, yo, escena, parado) {
    if (!despierto()) return;
    if (!this.listo) { this.listo = true; prepara([...PROPIOS.map(k => `arena-${k}`), 'puno', 'patada', 'metal', 'lata', 'cristal', 'madera', 'barril', 'blando', 'resbala', 'uh', 'ovacion', 'campana']); const [k, d] = SITIO[this.esc]; this.sitio = bucle(`arena-${k}`, d, 0.01); this.gente = bucle('murmullo', 4, 0.01); if (this.esc === 'noria') this.motor = bucle('arena-motor', 2, 0.01); }
    const lucha = s.fase === 'lucha', f = s.a[yo], apuro = lucha && f?.vi === 1 && f.pc >= 80, final = lucha && s.reloj < 1800, remate = s.fase === 'remate' && !s.acto; this.ruge = Math.max(0, this.ruge - dt * 0.7); if (this.hasta > performance.now()) this.ruge = 1;
    this.sitio.vol(parado ? 0.05 : SITIO[this.esc][2] * (escena ? 0.4 : 1)); this.gente.vol(parado ? 0.03 : 0.07 + this.ruge * 0.2);
    if (this.motor) { const corre = s.gn !== s.ga ? (s.gn - s.ga + 6400) % 6400 : 0; this.motor.vol(parado || !corre ? 0 : corre > 10 ? 0.34 : 0.1); }
    this.lazo('rueda', !parado && s.ob.some(o => o.k === 'barril' && o.on && o.q), 'arena-rodar', 1.6, 0.42); this.lazo('late', !parado && apuro, 'latido', 0.76, 0.4); this.lazo('tambor', !parado && remate, 'redoble', 0, 0.55);
    ambiente(parado ? 0.35 : escena ? hayTema('cabrotiti') ? 1 : 0.45 : remate ? 0.3 : 1, apuro || final ? 1.06 : 1);
  }
  lazo(k, si, n, d, v) { if (si) this[k] ??= bucle(n, d, v); else if (this[k]) { this[k].fin(); this[k] = null; } }
  fin() { for (const k of LAZOS) { this[k]?.fin(); this[k] = null; } super.fin(); }
}

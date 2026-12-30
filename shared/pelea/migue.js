import { cuerpo, lejos, luego, pasa, cerca, falla, G, R } from './util.js';
// El del güiro: compás de 120 por minuto contado en tics del servidor, igual para todos.
export const COMPAS = 30, MARGEN = 5.4;
export const aTiempo = t => { const r = ((t % COMPAS) + COMPAS) % COMPAS; return Math.min(r, COMPAS - r) <= MARGEN; };
const bien = (sim, p) => p.tr > 0 || aTiempo(sim.tick);
export default {
  frase: '¿Conocéis la del güiro?', arma: 'Güiro',
  nombres: { cargado: '¡Zapateado!', especial: 'Rasca y vuela', super: 'Última canción' },
  desc: 'Pega más si golpeas a compás: mira el pulso bajo sus pies',
  normal: [{ d: 1, a: 86 }, { d: 1, a: 86 }, { d: 1.1, a: 92, k: 1.1 }],
  cpu: { esp: [70, 430], sup: [0, 90], car: [0, 250] },
  trago: { nombre: 'Tequila', cuenta: ['tequila', 'tequilas'] },
  pega(sim, p, q, g) { if (!sim.normal) return; const ok = bien(sim, p); g.dmg *= ok ? 1.35 : 0.85; if (ok) sim.cab(p, 'compas'); },
  cargado(sim, p, btn, lv) {
    const m = cuerpo(p); sim.cab(p, 'taconazo', { lv: R(lv * 100) / 100 }); sim.area(p, p.x, p.y - 20, 64, 22 * m, 260, -300);
    for (const f of lv > 0.9 ? [1, -1] : [p.face]) { const s = sim.shoot('onda', p.x + f * 26, p.y - 19, f * 640, 0, { own: p.id, r: 27, e: 0.86, g: 1500, life: 0.3 + 0.12 * lv, roll: true, fijo: true }); s.toca = pasa(sim, (26 + 32 * lv) * m, 260, -520); }
  },
  especial(sim, p, btn) {
    const f = p.face, d = (bien(sim, p) ? 19 : 16) * lejos(p);
    [0.18, 0, -0.18].forEach((a, i) => sim.after(i * 0.09, () => { if (!sim.vivo(p)) return; const s = sim.shoot('nota', p.x + f * 26, p.y - 46, Math.cos(a) * f * 600, Math.sin(a) * 600 - (btn & 4 ? 300 : 0), { own: p.id, r: 16, life: 1.1, libre: true }); s.toca = pasa(sim, d, 180, -140, { multi: true }); }));
  },
  super(sim, p) {
    const q = cerca(sim, p, 105, 90), m = cuerpo(p); sim.cab(p, 'cancion', { q: q?.id || 0 });
    if (!q) { sim.area(p, p.x, p.y - 30, 90, 30 * m, 300, -320); falla(sim, p); return; }
    const x0 = p.x; let paso = 0; p.arm = 1.3;
    sim.agarra(p, q, 1.2, t => {
      const n = Math.floor(t * 4); if (n > paso && n < 4) { paso = n; sim.pega(p, q, 13 * m, 0, -1, G); sim.cab(p, 'paso', { n }); }
      const a = t > 0.75 ? (t - 0.75) * 4 * Math.PI * 2 : 0; p.x = x0 + Math.sin(t * Math.PI * 4) * 16 * (t < 0.75 ? 1 : 0); return [p.x + p.face * 40 * Math.cos(a), p.y];
    }, () => { sim.pega(p, q, 62 * m, p.face * 720, -430, G); sim.cab(p, 'patada'); });
  },
};

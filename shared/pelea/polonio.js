import { TICK } from '../config.js';
import { R, cuerpo, lejos, luego, rompe, cerca, falla, G, AG } from './util.js';
// El informático con cintura: agarres que no se bloquean y sabotaje de mandos.
export default {
  frase: 'En mi máquina funciona.', arma: 'Puñazos',
  nombres: { cargado: 'Vuelta de salsa', especial: 'Ataque informático', super: '¡Error fatal!' },
  desc: 'Agarra, gira y suelta al otro lado. Sus ventanas de error ponen los mandos del rival al revés',
  normal: [{ d: 0.9, a: 80 }, { d: 1, a: 78, k: 1.15 }, { d: 1.15, a: 84, k: 1.1 }],
  cpu: { esp: [130, 480], sup: [0, 380], car: [0, 90] },
  trago: { nombre: 'Cubata', cuenta: ['cubata', 'cubatas'], hace(sim, p) { p.z.cubata = 1; }, acaba(sim, p) { p.z.cubata = 0; } },
  cargado(sim, p, btn, lv) {
    const q = sim.delante(p, p.z.cubata ? 170 : 88), m = cuerpo(p); p.z.cubata = 0;
    if (!q) { sim.area(p, p.x + p.face * 40, p.y - 40, 46, 20 * m, 300, -200); sim.cab(p, 'vuelta', { q: 0 }); return; }
    const f = p.face, d0 = Math.abs(q.x - p.x); sim.cab(p, 'vuelta', { q: q.id }); p.arm = 0.5;
    sim.agarra(p, q, 0.4, t => { const d = d0 + (46 - d0) * Math.min(1, t * 2); if (t > 0.5) p.face = -f; return [p.x + f * d * Math.cos(t * Math.PI), p.y - Math.sin(t * Math.PI) * 26]; }, () => sim.pega(p, q, (42 + 36 * lv) * m, -f * (520 + 200 * lv), -360, AG));
  },
  especial(sim, p) {
    sim.clava(p, 0.55); sim.cab(p, 'teclea');
    for (let i = 0; i < 3; i++) luego(sim, p, 0.14 + i * 0.16, () => { const f = p.face, s = sim.shoot('ventana', p.x + f * 40, p.y - 34 - i * 24, f * 320, 0, { own: p.id, r: 20, life: 2, e: 1 }); s.toca = rompe(sim, 17 * lejos(p), 150, -110, q => { if (q.st === 0 && sim.tick > (q.noRev || 0)) { q.rev = 1; q.noRev = sim.tick + 3 * TICK; sim.ev('aturde', { p: q.id, k: 'reves', s: 1 }); } }); });
  },
  super(sim, p) {
    const q = cerca(sim, p, 420, 260), m = cuerpo(p); sim.cab(p, 'fatal', { q: q?.id || 0 });
    if (!q) { falla(sim, p); return; }
    p.face = Math.sign(q.x - p.x) || p.face; p.arm = 1.3; const x0 = q.x, y0 = q.y, x1 = p.x + p.face * 90; let dio = 0;
    sim.agarra(p, q, 1.15, t => { if (!dio) { dio = 1; sim.pega(p, q, 40 * m, 0, -1, G); } const k = Math.min(1, t * 1.4); return [x0 + (x1 - x0) * k, y0 + (p.y - 50 - y0) * k]; }, () => { sim.pega(p, q, 62 * m, p.face * 760, -480, G); sim.cab(p, 'papelera', { q: q.id }); });
  },
};

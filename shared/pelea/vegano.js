import { R, cuerpo, lejos, luego, cura, pasa, F } from './util.js';
// El verdulero volador: rápido, ligero y con la frutería encima.
export default {
  frase: '¿Tú sabes lo que lleva eso?', arma: 'Apio',
  nombres: { cargado: '¡Berenjenazo!', especial: 'Lechuga con vuelta', super: '¡El huerto!' },
  desc: 'Lechugas que vuelven a la mano y una berenjena que crece mientras carga',
  normal: [...Array(3).fill({ d: 0.72, cd: 0.6, a: 88, k: 0.4, l: 0.4 }), { d: 1.4, cd: 0.95, a: 98, k: 1.45 }],
  cpu: { esp: [60, 330], sup: [0, 380], car: [0, 140] },
  trago: { nombre: 'Batido verde', cuenta: ['batido', 'batidos'], dura: 0.1, hace(sim, p) { cura(sim, p, 15); } },
  recibe(sim, p, q, g) { g.kx *= 1.08; g.ky *= 1.08; },
  cargado(sim, p, btn, lv) {
    const f = p.face, a = 60 + 60 * lv; sim.cab(p, 'berenjena', { lv: R(lv * 100) / 100 });
    luego(sim, p, 0.08, () => sim.area(p, p.x + f * (18 + a * 0.45), p.y - 50, 34 + a * 0.42, (40 + 38 * lv) * cuerpo(p), 500 + 320 * lv, btn & 4 ? -620 : -270));
  },
  especial(sim, p, btn) {
    const f = p.face, d = 27 * lejos(p), s = sim.shoot('lechuga', p.x + f * 22, p.y - 48, f * 660, btn & 4 ? -480 : 0, { own: p.id, r: 17, life: 1.7, boom: true });
    const ida = pasa(sim, d, 300, -200); let vuelta;
    s.toca = (q, _, o) => { if (s.back && !vuelta) { vuelta = 1; s.da = {}; } ida(q, s, o); };
  },
  super(sim, p) {
    const f = p.face, x0 = p.x, y0 = p.y, m = cuerpo(p); sim.clava(p, 0.9); sim.cab(p, 'huerto');
    for (let i = 0; i < 6; i++) sim.after(0.12 + i * 0.12, () => {
      if (!sim.vivo(p)) return; const x = x0 + f * (56 + i * 58), y = sim.suelo(x, y0); if (y === null || y > y0 + 160) return;
      sim.ev('cabro', { p: p.id, k: 'brote', x: R(x), y: R(y), n: i }); sim.con(F, () => sim.area(p, x, y - 34, 52, 17 * m, 40, -330));
    });
    sim.after(0.62, () => { if (!sim.vivo(p)) return; const x = x0 + f * 210, y = sim.suelo(x, y0) ?? y0; sim.shoot('calabaza', x, y - 460, 0, 760, { own: p.id, dmg: 58 * m, r: 44, splash: 150, life: 2, fijo: true }); });
  },
};

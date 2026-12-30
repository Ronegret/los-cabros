import { R, cuerpo, lejos, pasa, rompe, cerca } from './util.js';
// El tranquilo: ocupa el suelo con humo y juguetes. Los bloques también le duelen a él.
function juguete(sim, p, up) {
  const f = p.face, r = sim.rng(), m = lejos(p), x = p.x + f * 26, y = p.y - 46;
  if (r < 0.34) { const s = sim.shoot('patito', x, y, f * 430, up ? -620 : -260, { own: p.id, r: 17, g: 1200, rebote: 4, life: 2.6 }); s.toca = rompe(sim, 30 * m, 320, -280); }
  else if (r < 0.67) { const s = sim.shoot('coche', x, y + 16, f * 640, up ? -520 : 0, { own: p.id, r: 17, g: 1500, roll: true, life: 1.6 }); s.toca = rompe(sim, 32 * m, 300, -400); }
  else {
    const mios = sim.shots.filter(s => s.bloques === p.id && !s.dead); if (mios.length > 1) mios[0].dead = true;
    const s = sim.shoot('bloques', x, y, f * 260, up ? -560 : -260, { own: p.id, r: 18, g: 1500, life: 7, fijo: true, suyo: true, bloques: p.id, toca() {} });
    s.posa = (_, w) => { s.quieto = true; s.vx = 0; s.y = w.y - 8; s.life = 6; const t0 = sim.tick; s.tic = () => {
      const o = sim.players.get(s.own); if (!o) { s.dead = true; return; }
      const pisa = q => Math.abs(q.x - s.x) < 34 && Math.abs(q.y - s.y - 8) < 22, zas = () => { s.dead = true; sim.ev('cabro', { p: o.id, k: 'pisa', x: R(s.x), y: R(s.y) }); };
      for (const q of sim.foes(o)) if (pisa(q) && q.inv <= 0 && q.dash <= 0) { zas(); sim.pega(o, q, 30 * m, (Math.sign(q.vx) || 1) * 80, -520, { agarre: true }); return; }
      if (sim.tick - t0 > 60 && o.st === 0 && pisa(o) && sim.hurt(o, 15 * m, -Math.sign(o.vx))) zas();
    }; };
  }
}
export default {
  frase: 'Tranqui, tío.', arma: 'Guantazos',
  nombres: { cargado: 'Calada', especial: 'Recoge tu cuarto', super: '¡El unicornio!' },
  desc: 'Tira un juguete al azar y llena el suelo de humo que ralentiza',
  normal: [{ d: 0.95, a: 112, cd: 1.05 }, { d: 1.05, a: 116, cd: 1.1, k: 1.1 }],
  cpu: { esp: [60, 380], sup: [0, 480], car: [0, 170] },
  trago: { nombre: 'Botellín', cuenta: ['botellín', 'botellines'] },
  cargado(sim, p, btn, lv) {
    const f = p.face, x = p.x + f * 74, y = p.y - 44; sim.cab(p, 'calada', { lv: R(lv * 100) / 100 }); sim.area(p, x, y, 84, (28 + 22 * lv) * cuerpo(p), 160, -180);
    let n = 0; sim.shoot('humo', x, p.y - 40, 0, 0, { own: p.id, r: 110, life: 2.5, quieto: true, fijo: true, tic: () => { n++; const o = sim.players.get(p.id); if (o) for (const q of sim.foes(o)) if (Math.abs(q.x - x) < 115 && Math.abs(q.y - 40 - y) < 100) { q.vm = 0.55; q.vt = 0.2; if (n % 36 === 0) sim.pega(o, q, 5 + 3 * lv, 0, -1, { multi: true }); } } });
  },
  especial(sim, p, btn) { juguete(sim, p, !!(btn & 4)); if (p.tr > 0) sim.after(0.14, () => sim.vivo(p) && juguete(sim, p, !(btn & 4))); },
  super(sim, p) {
    const q = cerca(sim, p, 520, 400), x = q ? q.x + q.vx * 0.25 : p.x + p.face * 170, y = sim.suelo(x, (q || p).y) ?? p.y; sim.clava(p, 0.5); sim.ev('cabro', { p: p.id, k: 'sombra', x: R(x), y: R(y) });
    sim.after(0.6, () => { if (!sim.players.has(p.id)) return; sim.ev('cabro', { p: p.id, k: 'unicornio', x: R(x), y: R(y) }); sim.area(p, x, y - 50, 112, 92 * cuerpo(p), 420, -580); });
  },
};

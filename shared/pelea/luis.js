import { DT, TICK } from '../config.js';
import { R, cuerpo, luego, lado } from './util.js';
// El distinguido: contraataque y chupitos. Con el tercero ya no anda recto.
const NOM = ['pega más', 'corre más', 'salta más'];
function chupito(sim, p) {
  const z = p.z, i = Math.floor(sim.rng() * 3) % 3; z.mej ??= [0, 0, 0]; if (z.mej[0] + z.mej[1] + z.mej[2] < 3) z.mej[i]++; z.mejT = 8;
  const n = z.mej[0] + z.mej[1] + z.mej[2]; if (z.mej[1]) sim.ritmo(p, 1 + 0.2 * z.mej[1], 8); if (z.mej[2]) p.fx[0] = 5; if (n >= 3) p.fx[2] = Math.max(p.fx[2], 1.6);
  sim.cab(p, 'chupito', { i, n }); sim.ev('nota', { p: p.id, s: NOM[i] });
}
export default {
  frase: '¿Un chupito? Faltaría más.', arma: 'Pañuelo',
  nombres: { cargado: '¿Tú sabes quién soy yo?', especial: '¡Venga, otro!', super: 'Ronda de la casa' },
  desc: 'Posa y devuelve el golpe si le pegan. Cada chupito le da una mejora distinta',
  normal: [{ d: 0.9, a: 86 }, { d: 0.9, a: 86 }, { d: 1.25, a: 100, k: 1.2, cd: 1.1 }],
  cpu: { esp: [170, 700], sup: [0, 200], car: [0, 110] },
  trago: { nombre: 'Chupito', cuenta: ['chupito', 'chupitos'], n: 3, dura: 0.1, hace: chupito },
  estado: p => (p.z.mej ? p.z.mej[0] + p.z.mej[1] + p.z.mej[2] : 0),
  tic(sim, p) { if (p.z.mejT > 0 && (p.z.mejT -= DT) <= 0) p.z.mej = [0, 0, 0]; },
  pega(sim, p, q, g) { if (p.z.mej) g.dmg *= 1 + 0.2 * p.z.mej[0]; },
  recibe(sim, p, q, g) {
    if (sim.tick > (p.z.contra || 0) || sim.op?.agarre) return; const lv = p.z.lv, d = Math.max(g.dmg * 1.3, (44 + 34 * lv) * cuerpo(p)); p.z.contra = 0; p.inv = 0.3; p.anc = 0; p.act = 0;
    sim.cab(p, 'contra', { q: q.id }); sim.after(DT, () => { if (!sim.vivo(p) || !sim.vivo(q)) return; if (Math.hypot(q.x - p.x, q.y - p.y) < 420) { p.face = lado(p, q); q.inv = 0; sim.pega(p, q, d, p.face * 560, -340, { agarre: true }); } }); return false;
  },
  cargado(sim, p, btn, lv) { const t = 0.35 + 0.15 * lv; p.z.contra = sim.tick + R(t * TICK); p.z.lv = lv; sim.clava(p, t); sim.cab(p, 'posa'); luego(sim, p, t + 0.02, () => { if (!p.z.contra) return; p.z.contra = 0; sim.area(p, p.x + p.face * 46, p.y - 48, 50, (26 + 16 * lv) * cuerpo(p), 420, -240); sim.cab(p, 'panuelo'); }); },
  especial(sim, p) { p.stats.drinks++; chupito(sim, p); sim.area(p, p.x + p.face * 30, p.y - 50, 52, 20, 260, -160); },
  super(sim, p) {
    const f = p.face, m = cuerpo(p); sim.clava(p, 0.75); p.arm = 0.9; sim.cab(p, 'bandeja');
    [[150, -640], [300, -600], [470, -540]].forEach(([vx, vy], i) => luego(sim, p, 0.12 + i * 0.12, () => sim.shoot('chupitofuego', p.x + f * 24, p.y - 60, f * vx, vy, { own: p.id, dmg: 26 * m, g: 1500, r: 13, splash: 80, fire: true, life: 2, fijo: true })));
    luego(sim, p, 0.66, () => { sim.ev('confeti', { x: R(p.x), y: R(p.y - 50) }); sim.area(p, p.x, p.y - 44, 170, 58 * m, 480, -460); });
  },
};

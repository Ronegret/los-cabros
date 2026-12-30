// El compañero de la máquina: sigue a la persona más cercana y pelea a su lado. También recorre la etapa entera en las pruebas (solo = va él delante).
import { BTN } from '../config.js';
import { etapa, ENEMIGOS, vivo, zona, TIRO_E, prensa, PRENSA } from './motor.js';
export const mente = (n = 1) => ({ r: n * 7919 % 2147483647 || 1, k: 0, b: 0 });
const az = m => (m.r = (m.r * 16807) % 2147483647) / 2147483647;
export function piensaCabro(s, pid, m, solo = false) {
  const f = s.a.find(p => p.pid === pid); if (!f || !vivo(f) || s.fase !== 'juega') return 0; let b = 0; const E = etapa(s.et), pulsa = k => { if (s.n % 5 < 3) b |= k; }, hacia = d => { b |= d > 0 ? BTN.R : BTN.L; };
  const caido = s.a.find(p => p.e === 'ko' && p !== f && Math.abs(p.x - f.x) < 50000), guia = solo ? null : s.a.filter(p => p !== f && vivo(p)).sort((x, y) => Math.abs(x.x - f.x) - Math.abs(y.x - f.x))[0];
  const L = s.en.filter(e => e.hp > 0 && !ENEMIGOS[e.k].quieto && Math.abs(e.x - f.x) < (e.z ? 90000 : 30000) && Math.abs(e.y - f.y) < (e.z ? 22000 : 9000) && (!guia || e.z || Math.abs(e.x - guia.x) < 42000)).sort((x, y) => Math.abs(x.x - f.x) - Math.abs(y.x - f.x)), e = L[0], hueco = d => !E.pisos.some(q => q.x0 * 100 <= f.x + d * 3400 && q.x1 * 100 >= f.x + d * 3400 && Math.abs(q.y * 100 - f.y) < 800);
  // Peligro cerca: rodar o saltar
  const onda = s.pr.find(p => !p.p && TIRO_E[p.k].suelo && Math.abs(p.x - f.x) < 7600 && Math.sign(f.x - p.x) === Math.sign(p.vx)), viene = s.en.find(q => q.e === 'ataca' && q.k === 'patinete' && Math.abs(q.x - f.x) < 9000) || s.en.find(q => q.e === 'embiste' && q.t > 38 && Math.abs(q.x - f.x) < 13000), cae = s.pr.find(p => !p.p && p.k === 'cartel' && Math.abs(p.x - f.x) < 4200);
  const pez = s.pr.find(p => !p.p && p.k === 'pez' && Math.abs(p.x - f.x) < 13000 && Math.sign(f.x - p.x) === Math.sign(p.vx)), bomba = s.en.find(q => q.k === 'bombona' && q.e === 'avisa' && q.hp > 0 && Math.abs(q.x - f.x) < 9500 && Math.abs(q.y - f.y) < 8000), frio = s.en.find(q => q.e === 'helada' && q.t < 102 && (f.x - q.x) * q.f > 0 && Math.abs(q.x - f.x) < 24000);
  if (pez && f.gr && f.e !== 'golpe') return BTN.D;
  if (bomba && bomba.t > 14 && f.gr) { hacia(f.x - bomba.x || 1); pulsa(BTN.DASH); return b; }
  if (frio && f.gr) { hacia(frio.x - f.x); pulsa(Math.abs(frio.x - f.x) < 9000 ? BTN.JUMP : BTN.DASH); return b; }
  if ((onda || viene) && f.gr && f.e !== 'golpe') { pulsa(BTN.JUMP); return b | BTN.JUMP & (s.n % 4 ? 0 : -1); }
  if (!f.gr && (onda || viene)) { if (f.vy < 200 && viene) pulsa(BTN.JUMP); else b |= BTN.JUMP; return b; }
  if (cae) { hacia(f.x >= cae.x ? 1 : -1); return b; }
  if (caido && !e) { if (Math.abs(caido.x - f.x) > 2500) hacia(caido.x - f.x); }
  else if (e) {
    const dx = e.x - f.x, ad = Math.abs(dx), alto = e.y - f.y; if (f.ki >= 10000 && ad < 20000 && f.gr && (L.length > 2 || ENEMIGOS[e.k].grande)) { b |= BTN.U; if (Math.sign(dx) !== f.f) hacia(dx); pulsa(BTN.SPEC); return b; }
    if (ad > 5600 || Math.sign(dx) !== f.f) hacia(dx); if (ad < 6400 && alto < 9000) { if (s.n % 60 === 0) m.k = Math.floor(az(m) * 5); if (alto > 5000) b |= BTN.U; pulsa(m.k === 1 ? BTN.PATADA : m.k === 2 && f.ki > 4000 ? BTN.SPEC : BTN.ATK); } else if (ad < 9000 && alto > 7000 && f.gr) pulsa(BTN.JUMP); else if (!f.gr && ad < 7000) pulsa(BTN.ATK);
    if (e.e === 'avisa' && ad < 7000 && ENEMIGOS[e.k].grande && az(m) < 0.3) { b |= BTN.DASH | BTN.D; }
  } else { const meta = guia ? guia.x - guia.f * 9000 : 1e9, d = meta - f.x; if (guia && Math.abs(guia.x - f.x) < 7000 ? Math.abs(d) > 1200 : Math.abs(d) > 3600) hacia(d); if (guia && Math.abs(d) > 26000) { if (f.e !== 'corre') pulsa(BTN.DASH); } if (guia && guia.y > f.y + 5000 && f.gr && guia.gr) pulsa(BTN.JUMP); }
  const d = b & BTN.R ? 1 : b & BTN.L ? -1 : 0; const Z = zona(s); if (d && f.gr && hueco(d) && f.y < 1000 && !(Z && (f.x + d * 3400 < Z.x0 * 100 || f.x + d * 3400 > Z.x1 * 100))) b = d > 0 ? BTN.R | BTN.JUMP : BTN.L | BTN.JUMP; else if (!f.gr && f.y < 9000 && hueco(d) && f.vy > 0) b |= BTN.JUMP; else if (!f.gr && f.vy < -150 && !f.sa && hueco(0) && [...E.pisos].every(q => !(q.x0 * 100 <= f.x + d * 1500 && q.x1 * 100 >= f.x + d * 1500 && q.y * 100 <= f.y))) pulsa(BTN.JUMP);
  // Ante una prensa espera a que haya caído
  const v = b & BTN.R ? 1 : b & BTN.L ? -1 : 0; if (v && f.gr) for (const q of E.prensas) { const r = (q.x * 100 - f.x) * v, w = PRENSA.ancho * 100; if (Math.abs(q.y * 100 - f.y) > 9000 || r < w || r > w + 5200) continue; const t = prensa(s, q).t; if (t > PRENSA.avisa - 62 && t < PRENSA.abajo + 2) { b &= ~(BTN.R | BTN.L | BTN.JUMP | BTN.DASH); const c = E.pisos.find(o => o.v && Math.abs(o.y * 100 - f.y) < 300 && f.x > o.x0 * 100 && f.x < o.x1 * 100); if (c && s.n % 3) b |= c.v > 0 ? BTN.L : BTN.R; } }
  return b;
}

// La máquina en Chapazo: cubre su portería y sale a pegarle a la chapa. Piensa siempre desde su lado: su portería abajo.
import { BTN } from '../config.js';
import { mesa, aLado, RM, RC } from './motor.js';

const CADA = [20, 16, 10, 6, 3], YERRA = [90, 72, 44, 24, 8], ANDA = [55, 65, 82, 95, 100], PEGA = [0, 15, 45, 75, 100];
export const mente = semilla => ({ r: semilla * 7919 + 1, b: 0, t: 0, e: 0, te: 0 });
export function piensa(s, pid, m, nivel = 2) {
  const k = s.l.indexOf(pid), f = s.a.find(p => p.pid === pid); if (k < 0 || !['juega', 'saca'].includes(s.fase)) return 0; if (--m.t > 0) return m.b & 15;
  const dado = n => { m.r = (m.r * 1103515245 + 12345) % 2147483648; return Math.floor(m.r / 65536) % n; }, M = mesa(s.l.length), [x, y] = aLado(M, k, f.x, f.y), Y = M.A - RM - 46, casa = M.A * 0.68;
  m.t = CADA[nivel]; if (--m.te <= 0) { m.te = Math.ceil(36 / CADA[nivel]); m.e = dado(YERRA[nivel] * 2 + 1) - YERRA[nivel]; } if (dado(100) >= ANDA[nivel]) return m.b = 0;
  let meta = [0, casa], pega = false, antes = 1e9;
  for (const d of s.d) {
    const [px, py] = aLado(M, k, d.x, d.y), [vx, vy] = aLado(M, k, d.vx, d.vy), h = Math.hypot(px - x, py - y), mia = py * M.cu[1] - Math.abs(px) * M.cu[0] > 0, t = vy > 0.4 ? (Y - py) / vy : 1e8;
    if (py > y + 12 && mia) { if (antes > 0) { antes = 0; meta = [px + (px > x ? -1 : 1) * (Math.abs(px - x) < RM + RC ? 70 : 0), M.A]; } continue; } // se ha colado por detrás: volver sin empujarla a portería
    if (mia && h < 210 && (vy < 3 || h < 130) && antes > 1) { antes = 1; meta = [px + vx * 5 + m.e * 0.4, py + vy * 5 + 8]; pega = h < 135 && dado(100) < PEGA[nivel]; continue; }
    if (t < antes && t < 260) { let q = px + vx * Math.max(0, t); if (M.n === 2) { const W = 280 - RC; for (let i = 0; i < 6 && Math.abs(q) > W; i++) q = Math.sign(q) * 2 * W - q; } if (Math.abs(q) < M.G + 90) { antes = t; meta = [Math.max(-M.G, Math.min(M.G, q)) + m.e, Y]; } } else if (antes > 1e8) meta = [Math.max(-90, Math.min(90, px * 0.35)), casa];
  }
  const a = meta[0] - x, c = meta[1] - y, z = 11; return m.b = (a > z ? BTN.R : a < -z ? BTN.L : 0) | (c > z ? BTN.D : c < -z ? BTN.U : 0) | (pega ? BTN.ATK : 0);
}

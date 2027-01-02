// La máquina en Pompazo: sube y baja de planta hasta ponerse a tiro, sopla, revienta y libera a los compañeros.
import { BTN } from '../config.js';
import { W, P, PISO, tablas, sobre, lim } from './motor.js';

export const mente = semilla => ({ r: semilla * 7919 + 1, b: 0, t: 0, h: 0 });
export function piensa(s, pid, m, nivel = 2) {
  const f = s.a.find(q => q.pid === pid); if (!f || s.fase !== 'juega') return 0; if (f.e === 'pompa') return s.n % [60, 40, 22, 14, 9][nivel] === 0 ? BTN.ATK : 0; if (f.e !== 'pie') return 0;
  const dado = n => { m.r = (m.r * 1103515245 + 12345) % 2147483648; return Math.floor(m.r / 65536) % n; };
  if (!f.su) { // en el aire: guía hacia donde iba y mantiene el salto
    const d = m.x === undefined ? 0 : m.x - f.x; return (Math.abs(d) < 900 ? 0 : d > 0 ? BTN.R : BTN.L) | (f.vy < 0 ? BTN.JUMP : 0);
  }
  if (--m.t > 0) return m.b & ~(BTN.JUMP | BTN.ATK); m.t = [14, 11, 6, 4, 2][nivel]; const fin = (b, x) => { m.b = b; m.x = x ?? f.x; return b; }, hacia = x => (x > f.x ? BTN.R : BTN.L);
  // Peligro: un malo suelto o algo que vuela muy cerca y a la altura
  const amigo = q => s.vs !== 1 && (!s.vs || q.eq === f.eq) || q.pid === pid, susto = s.fa.find(e => Math.abs(e.y - f.y) < 11000 && Math.abs(e.x - f.x) < 13000) || s.en.find(e => e.e !== 'preso' && e.e !== 'dano' && Math.abs(e.y - f.y) < 6000 && Math.abs(e.x - f.x) < (e.j ? 15000 : 8500)), tiro = s.pr.find(q => Math.abs(q.x + q.vx * 16 - f.x) < 4500 && Math.abs(q.y + q.vy * 16 - f.y + 3500) < 6500);
  if (susto && dado(100) < 55 + nivel * 11) { const d = susto.x - f.x, cara = Math.sign(d) === f.f; if (susto.h !== undefined) { const baja = sobre(s, f)?.[0] < PISO && dado(2); return fin((baja ? BTN.D : d > 0 ? f.x < 9000 ? BTN.R : BTN.L : f.x > W * P - 9000 ? BTN.L : BTN.R) | BTN.JUMP, f.x - Math.sign(d) * 16000); } if (cara && !f.cd && !susto.j) return fin(BTN.ATK); if (!cara && !susto.j && Math.abs(d) > 5000) return fin(hacia(susto.x) | BTN.ATK, f.x); if (susto.j && dado(3) && (sobre(s, f)?.[0] ?? PISO) < PISO) return fin(BTN.D | BTN.JUMP); const huye = f.x < 9000 ? 1 : f.x > W * P - 9000 ? -1 : -Math.sign(d) || 1; return fin((huye > 0 ? BTN.R : BTN.L) | BTN.JUMP, f.x + huye * 16000); }
  if (tiro && dado(100) < nivel * 22) return fin((tiro.vx > 0 ? BTN.L : BTN.R) | BTN.JUMP, f.x - Math.sign(tiro.vx || 1) * 9000);
  // Objetivos, del más urgente al menos: [x, y, tipo]
  const lejos = q => Math.abs(q.x - f.x) + Math.abs(q.y - f.y) * 1.6, mejor = L => L.sort((a, b) => lejos(a) - lejos(b))[0], dentro = b => b.q.map(q => s.a.find(a => a.pid === q.pid)).filter(Boolean);
  const preso = s.en.find(e => e.j && e.e === 'preso'), riesgo = b => s.en.some(e => e.j && e.e === 'anda' && Math.abs(e.x - b.x) < 14000 && Math.abs(e.y - b.y) < 17000), caido = mejor(s.bu.filter(b => dentro(b).some(amigo) && !riesgo(b))), llena = mejor(s.bu.filter(b => (b.q.length || b.k === 'letra' && b.y < PISO) && !dentro(b).some(amigo) && b.y > -2000)), cosa = mejor(s.po.filter(o => lejos(o) < 26000)), presas = s.vs ? s.a.filter(q => q.e === 'pie' && !amigo(q)) : s.en, presa = mejor([...presas]), toca = preso ? { x: preso.x, y: preso.y - 5000 } : s.vs && llena || caido || (llena && (lejos(llena) < 45000 || !presa) ? llena : null);
  if (toca && !cosa?.cerca) return fin(...ve(toca.x, toca.y, true));
  if (cosa) return fin(...ve(cosa.x, cosa.y));
  if (!presa) return fin(dado(3) ? 0 : dado(2) ? BTN.R : BTN.L);
  const dx = presa.x - f.x, alc = (15 + f.alc * 5) * 900 + 3000, lleno = presa.j ? 5500 : 1500; if (Math.abs(presa.y - f.y) < 4000) { const d = Math.abs(dx); if (d < alc + lleno && d > (presa.j ? 9000 : 2500)) { if (Math.sign(dx) !== f.f) return fin(hacia(presa.x)); if (!f.cd) { m.t = [26, 18, 8, 5, 3][nivel]; return fin(dado(100) < [45, 60, 82, 94, 100][nivel] ? BTN.ATK : 0); } return fin(0); } if (presa.j && d <= 9000) return fin(hacia(f.x - dx), f.x - Math.sign(dx) * 9000); return fin(hacia(presa.x), presa.x); }
  return fin(...ve(presa.x, presa.y));
  // Hacia un punto: bajo una tabla salta, encima de una se deja caer. flota: está en el aire, se toca saltando desde debajo
  function ve(x, y, flota) {
    const dy = y - f.y, T = tablas(s), anda = q => (Math.abs(q - f.x) < 1300 ? 0 : hacia(q)); if (flota ? dy > 4500 : dy > 5000) { const t = sobre(s, f); if (t && t[0] < PISO) return [BTN.D | BTN.JUMP, f.x]; return [anda(x), x]; }
    if (flota ? dy > -21000 : dy > -5000) { if (flota && dy < -8500 && Math.abs(x - f.x) < 3800) return [anda(x) | BTN.JUMP, x]; return [anda(x), x]; }
    const A = T.filter(t => t[0] === f.y - 12000).map(([, a, b]) => lim(x, lim(f.x, a + 1500, b - 1500), lim(f.x, a + 1500, b - 1500))); if (!A.length) return [anda(x) || hacia(x) | (s.n % 90 < 45 ? BTN.JUMP : 0), x]; const q = A.sort((a, b) => Math.abs(a - f.x) + Math.abs(a - x) / 2 - Math.abs(b - f.x) - Math.abs(b - x) / 2)[0]; return Math.abs(q - f.x) < 1500 ? [BTN.JUMP, q] : [anda(q), q];
  }
}

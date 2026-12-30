// Rival de la máquina: mira el estado y pulsa los mismos botones que una persona. Nivel 1 a 3.
import { BTN } from '../config.js';
import { CABROS } from './golpes.js';
const N = { 1: { ve: 26, cubre: 0.3, combo: 0.3, ataca: 0.45, anti: 0.15 }, 2: { ve: 14, cubre: 0.6, combo: 0.7, ataca: 0.7, anti: 0.45 }, 3: { ve: 8, cubre: 0.85, combo: 0.95, ataca: 0.85, anti: 0.8 } };
export const mente = (sem = 1) => ({ sem: sem | 0 || 1, cola: [], ult: 0, esp: 0, cub: 0, vio: '', sigue: 1 });
const azar = m => { m.sem = (Math.imul(m.sem, 1103515245) + 12345) & 0x7fffffff; return m.sem / 0x7fffffff; };
export function piensa(s, i, m, nivel = 2) {
  const f = s.a[i], r = s.a[1 - i], L = N[nivel] || N[2], hacia = r.x > f.x ? BTN.R : BTN.L, fuera = hacia ^ 3, d = Math.abs(r.x - f.x) / 100, sal = b => { m.ult = b; return b; };
  if (m.cola.length) { if (f.e === 'dano' || f.e === 'vuela' || f.e === 'mareo') m.cola.length = 0; else return sal(m.cola.shift()); }
  const toca = (b, n = 3, tras = 1) => { m.cola = [...Array(n - 1).fill(b), ...Array(tras).fill(0)]; return sal(b); };
  if (s.fase !== 'lucha' || s.acto) return sal(0);
  if (f.e === 'tirado') return sal(f.t > 14 && azar(m) < 0.1 ? fuera : 0);
  if (f.e === 'guarda') { if (f.ki >= 5000 && azar(m) < 0.012 * nivel) return toca(fuera | BTN.SPEC); if (azar(m) < 0.02 * nivel) return toca(fuera | BTN.DASH); return sal(fuera); }
  // Sigue el combo si ha tocado; a veces se conforma
  if (f.e === 'golpe') {
    if (f.t === 1) m.sigue = azar(m) < L.combo ? 1 : 0;
    if (f.co === 1 && m.sigue && !(m.ult & (BTN.ATK | BTN.SPEC | BTN.JUMP))) {
      if (f.m === 'lanza') return toca(BTN.JUMP); if (f.y > 0) return toca(BTN.ATK);
      if (f.ki >= 10000 && (f.m === 'g3' || f.m === 'g2')) return toca(BTN.U | BTN.SPEC);
      if (f.m === 'g2') { const q = azar(m); return toca(q < 0.45 ? BTN.U | BTN.ATK : q < 0.7 ? hacia | BTN.SPEC : BTN.ATK); } if (f.m === 'g3' || f.m === 'abajo') return toca(hacia | BTN.SPEC); if (f.m === 'g1') return toca(BTN.ATK);
    }
    if (f.co === 2 && f.m === 'g1' && m.sigue && !m.ult) return toca(azar(m) < 0.5 ? BTN.D | BTN.ATK : BTN.ATK); return sal(0);
  }
  // Defensa: reacciona a lo que ve tras un retraso
  const peligro = (r.e === 'golpe' && r.m !== 'burla' && r.m !== 'trago' && d < 150) || s.pr.some(p => p.p !== i && p.on && Math.abs(p.x - f.x) < 15000) || s.pausa > 0;
  const firma = r.e + (r.m || '') + (peligro ? 1 : 0); if (firma !== m.vio) { m.vio = firma; m.cub = peligro && azar(m) < L.cubre ? 1 : 0; m.desde = s.n; }
  if (peligro && m.cub && s.n - (m.desde || 0) > L.ve / 2 && (f.y === 0 || f.e === 'salto')) return sal(fuera);
  if (f.y > 0) { if (d < 70 && Math.abs(f.y - r.y) < 7000 && f.vy < 300 && !m.ult) return toca(azar(m) < 0.25 && f.vy < 0 ? BTN.SPEC : BTN.ATK); return sal(m.ult & 3 ? m.ult & 3 : hacia); }
  if (r.y > 3000 && d < 80 && r.vy < 200 && r.e === 'salto' && azar(m) < L.anti * 0.12) return toca(azar(m) < 0.5 ? BTN.U | BTN.ATK : fuera | BTN.SPEC);
  if (--m.esp > 0) return sal(m.anda || 0);
  m.esp = 5 + Math.floor(azar(m) * 16); const q = azar(m), va = azar(m) < L.ataca; m.anda = 0;
  if (r.e === 'mareo' && d < 90) return toca(BTN.ATK);
  if (d > 220) { if (q < 0.05 && f.tn > 0) return toca(BTN.D | BTN.SPEC); if (q < 0.08) return toca(BTN.BURLA); if (q < 0.32 && !f.sin) return toca(BTN.SPEC); if (q < 0.6) return toca(hacia | BTN.DASH, 3, 12); if (q < 0.7) return toca(hacia | BTN.JUMP, 3, 1); m.anda = hacia; return sal(hacia); }
  if (d > 78) { if (va && q < 0.16) return toca(hacia | BTN.SPEC); if (q < 0.26) return toca(BTN.SPEC); if (q < 0.42) return toca(hacia | BTN.JUMP); if (q < 0.55) return toca(hacia | BTN.DASH, 3, 4); if (q < 0.68) { m.anda = fuera; return sal(fuera); } m.anda = hacia; return sal(hacia); }
  if (!va) { m.anda = q < 0.5 ? fuera : 0; return sal(m.anda); }
  if (d < 50 && (r.e === 'guarda' || r.e === 'cubre' || r.e === 'quieto') && q < 0.22) return toca(hacia | BTN.ATK);
  if (f.ki >= 10000 && q > 0.93) return toca(BTN.U | BTN.SPEC);
  return toca(q < 0.75 ? BTN.ATK : q < 0.9 ? BTN.D | BTN.ATK : hacia | BTN.SPEC);
}
export const puede = id => !!CABROS[id];

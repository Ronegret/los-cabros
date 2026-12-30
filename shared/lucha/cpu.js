// Rival de la máquina: mira el estado y pulsa los mismos botones que una persona. Nivel 1 a 4.
import { BTN } from '../config.js';
import { CABROS, LISTOS } from './golpes.js';
import { puedeRelevo, puedeAyuda, MANTIENE } from './parejas.js';
const N = { 1: { ve: 26, cubre: 0.3, combo: 0.3, ataca: 0.45, anti: 0.15 }, 2: { ve: 11, cubre: 0.72, combo: 0.8, ataca: 0.8, anti: 0.6 }, 3: { ve: 8, cubre: 0.85, combo: 0.95, ataca: 0.85, anti: 0.8 }, 4: { ve: 4, cubre: 0.96, combo: 1, ataca: 0.95, anti: 1 } };
export const mente = (sem = 1) => ({ sem: sem | 0 || 1, cola: [], ult: 0, esp: 0, cub: 0, vio: '', sigue: 1 });
const azar = m => { m.sem = (Math.imul(m.sem, 1103515245) + 12345) & 0x7fffffff; return m.sem / 0x7fffffff; };
export function piensa(s, i, m, nivel = 2) {
  const f = s.a[i], r = s.a[1 - i], L = N[nivel] || N[2], hacia = r.x > f.x ? BTN.R : BTN.L, fuera = hacia ^ 3, d = Math.abs(r.x - f.x) / 100, sal = b => { m.ult = b; return b; }, fuerte = (f.c === 'luis' || f.c === 'jano' ? fuera : hacia) | BTN.SPEC; // el especial que mejor remata
  if (m.cola.length) { if (f.e === 'dano' || f.e === 'vuela' || f.e === 'mareo') m.cola.length = 0; else return sal(m.cola.shift()); }
  const toca = (b, n = 3, tras = 1) => { m.cola = [...Array(n - 1).fill(b), ...Array(tras).fill(0)]; return sal(b); };
  if (s.eq) { const b = pareja(s, i, m, nivel, f, r, d); if (b) { m.cola = Array(b === 2 ? MANTIENE + 1 : 2).fill(BTN.COMPA); return sal(BTN.COMPA); } }
  if (s.fase === 'remate' && !s.acto && s.gana === i) { if (s.ft === 2) m.rem = azar(m) < [0, 0.4, 0.7, 0.9, 1][nivel] ? 60 + Math.floor(azar(m) * 90) : 0; return sal(m.rem && s.ft > m.rem ? (m.ult ? 0 : BTN.SPEC) : s.ft > 40 && d > 110 ? hacia : 0); } // a veces se le pasa el CABROTITI
  if (s.fase !== 'lucha' || s.acto) return sal(0);
  // De pie o agachado según venga el golpe, si lo ha leído bien
  const G = r.m && CABROS[r.c].golpes[r.m], cubre = () => sal(G && f.y === 0 && (m.lee ? G.gs[0]?.bajo : r.y === 0 && !G.gs[0]?.alto && m.vio.length % 2) ? fuera | BTN.D : fuera);
  if ((f.e === 'dano' || f.e === 'vuela') && f.cx === 4 && f.ki >= 5000 && m.quita !== s.n - f.t) { m.quita = s.n - f.t; if (azar(m) < 0.1 * nivel) return toca(BTN.ATK | BTN.PATADA); }
  if (f.e === 'tirado') return sal(f.t > 14 && azar(m) < 0.1 ? fuera : 0);
  if (f.e === 'guarda') { if (f.ki >= 5000 && azar(m) < 0.012 * nivel) return toca(fuera | BTN.SPEC); if (azar(m) < 0.02 * nivel) return toca(fuera | BTN.DASH); return cubre(); }
  // Sigue el combo si ha tocado; a veces se conforma
  if (f.e === 'golpe') {
    const K = CABROS[f.c].golpes[f.m].carga; if (K && f.t <= K.en) { if (f.t === 1) m.carga = Math.floor(azar(m) * K.max * (d > 140 ? 1 : 0.5)); return sal(f.cg < m.carga ? BTN.SPEC : 0); } // aguanta los golpes que se cargan
    if (f.t === 1) m.sigue = azar(m) < L.combo ? 1 : 0;
    if (f.co === 1 && m.sigue && !(m.ult & (BTN.ATK | BTN.SPEC | BTN.JUMP))) {
      if (f.m === 'lanza') return toca(BTN.JUMP); if (!f.en && f.y === 0 && ['g2', 'p2', 'g3'].includes(f.m) && azar(m) < 0.12 * nivel) { m.cola = [0, 0, 0, 0, 0, 0, BTN.ATK, 0]; return sal(hacia | BTN.DASH); } if (f.y > 0) return toca(azar(m) < 0.4 ? BTN.PATADA : BTN.ATK);
      if (f.ki >= 10000 && (f.m === 'g3' || f.m === 'g2')) return toca(BTN.U | BTN.SPEC);
      if (f.m === 'g2') { const q = azar(m); return toca(q < 0.45 ? BTN.U | BTN.ATK : q < 0.7 ? hacia | BTN.SPEC : BTN.ATK); } if (['g3', 'p3', 'abajo', 'cab'].includes(f.m)) return toca(fuerte); if (f.m === 'g1' || f.m === 'p1') return toca(azar(m) < 0.5 ? BTN.ATK : BTN.PATADA); if (f.m === 'p2') return toca(azar(m) < 0.5 ? BTN.U | BTN.ATK : BTN.PATADA); if (f.m === 'b1' || f.m === 'b2') return toca(BTN.D | BTN.PATADA);
    }
    if (f.co === 2 && (f.m === 'g1' || f.m === 'p1') && m.sigue && !m.ult) return toca(azar(m) < 0.5 ? BTN.D | BTN.PATADA : BTN.ATK); return sal(0);
  }
  // Objetos: salta el barril o lo devuelve, tira lo que lleva y va a por lo que tenga cerca
  const vuela = s.cs.find(p => p.e === 3 && p.p !== i && (f.x - p.x) * p.vx > 0);
  if (vuela && f.y === 0 && Math.abs(vuela.x - f.x) < 9000 && !m.ojo) { m.ojo = 1; const q = azar(m); if (q < 0.12 * nivel) return toca(BTN.PATADA); if (q < 0.3 * nivel) return toca(BTN.JUMP); } else if (!vuela) m.ojo = 0;
  if (f.y === 0 && [...s.cs, ...s.pr].some(p => (p.e === 4 || p.k === 'bloques' && p.q) && Math.abs(p.x - f.x) < 6500 && (p.x - f.x) * (hacia === BTN.R ? 1 : -1) > 0) && azar(m) < 0.05 * nivel) return toca(hacia | BTN.JUMP);
  if (f.ob && d > 70 && r.e !== 'tirado' && azar(m) < 0.03 + 0.03 * nivel) return toca(azar(m) < 0.25 ? BTN.U | BTN.ATK : BTN.ATK);
  const obj = !f.ob && f.y === 0 && s.cs.find(p => p.e === 1 && Math.abs(p.x - f.x) < 16000); if (obj && d > 78 && !(r.e === 'golpe' && d < 130) && azar(m) < 0.35) { const q = obj.x - f.x; if (Math.abs(q) < 3600) return toca(BTN.ATK); return sal(q > 0 ? BTN.R : BTN.L); }
  // Defensa: reacciona a lo que ve tras un retraso
  const peligro = (r.e === 'golpe' && r.m !== 'burla' && r.m !== 'trago' && d < 150) || s.pr.some(p => p.p !== i && p.on && Math.abs(p.x - f.x) < 15000) || s.pausa > 0 || (vuela && Math.abs(vuela.x - f.x) < 15000);
  const firma = r.e + (r.m || '') + (peligro ? 1 : 0); if (firma !== m.vio) { m.vio = firma; m.cub = peligro && azar(m) < L.cubre ? 1 : 0; m.lee = azar(m) < L.cubre ? 1 : 0; m.desde = s.n; }
  if (peligro && f.y === 0 && (f.c === 'luis' || f.c === 'isa') && r.m !== 'agarre' && r.m !== 'super' && d < 130 && !m.pos && azar(m) < 0.028 * nivel) { m.pos = 1; return toca(hacia | BTN.SPEC); } if (!peligro) m.pos = 0; // contraataque o escudo
  // El más difícil también hace paradas y castiga al que falla
  if (nivel > 3 && f.y === 0 && ['quieto', 'anda'].includes(f.e)) {
    if (G?.gs.length && r.t === Math.max(1, G.i - 4) && !G.gs[0].agarre && !G.gs[0].super && d < 95 && f.pc <= 0 && azar(m) < 0.3) { m.cola = [hacia, hacia, 0]; return sal(0); }
    if (G?.gs.length && r.t > G.i + G.a && !r.co && G.r > 12 && d < 62 && r.y === 0) return toca(BTN.ATK);
  }
  if (peligro && m.cub && s.n - (m.desde || 0) > L.ve / 2 && (f.y === 0 || f.e === 'salto')) { if (f.y === 0 && s.pr.some(p => p.p !== i && p.on) && d > 90 && azar(m) < 0.03 * nivel) return toca(hacia | BTN.D | BTN.DASH); return cubre(); }
  if (f.y > 0) { if (d < 70 && Math.abs(f.y - r.y) < 7000 && (r.e === 'vuela' || f.vy < 100 && f.y < 9000) && !(m.ult & (BTN.ATK | BTN.PATADA | BTN.SPEC)) && azar(m) < L.combo * 0.35) return toca((q => (q < 0.2 && f.vy < 0 ? BTN.SPEC : q < 0.4 ? BTN.D | BTN.PATADA : q < 0.65 ? BTN.PATADA : BTN.ATK))(azar(m))); return sal(m.ult & 3 ? m.ult & 3 : hacia); }
  if (r.y > 3000 && d < 80 && r.vy < 200 && r.e === 'salto' && azar(m) < L.anti * 0.12) return toca((q => (q < 0.4 ? BTN.U | BTN.ATK : q < 0.7 ? BTN.U | BTN.PATADA : fuera | BTN.SPEC))(azar(m)));
  if (f.e === 'corre') { if (d > 95) return sal(hacia); const q = azar(m); return toca(q < 0.4 ? hacia | BTN.PATADA : q < 0.75 ? hacia | BTN.ATK : q < 0.9 ? BTN.D | BTN.DASH : hacia | BTN.JUMP); }
  if (--m.esp > 0) return sal(m.anda || 0);
  m.esp = 5 + Math.floor(azar(m) * 16); const q = azar(m), va = azar(m) < L.ataca; m.anda = 0;
  if (r.e === 'mareo' && d < 90) return toca(BTN.ATK);
  if (d > 220) { if (q < 0.05 && f.tn > 0) return toca(BTN.D | BTN.SPEC); if (q < 0.08) return toca(BTN.BURLA); if (q < 0.32 && !f.sin) return toca(BTN.SPEC); if (q < 0.6) { m.cola = Array(18).fill(hacia); return sal(hacia | BTN.DASH); } if (q < 0.7) return toca(hacia | BTN.JUMP, 3, 1); m.anda = hacia; return sal(hacia); }
  if (d > 78) { if (va && q < 0.16) return toca(hacia | BTN.SPEC); if (q < 0.26) return toca(BTN.SPEC); if (q < 0.42) return toca(hacia | BTN.JUMP); if (q < 0.5) return toca(hacia | BTN.DASH, 3, 4); if (q < 0.56) return toca(hacia | BTN.ATK | BTN.PATADA); if (q < 0.6) return toca(BTN.D | BTN.DASH); if (q < 0.68) { m.anda = fuera; return sal(fuera); } m.anda = hacia; return sal(hacia); }
  if (!va) { m.anda = q < 0.5 ? fuera : 0; return sal(m.anda); }
  if (d < 50 && (r.e === 'guarda' || r.e === 'cubre' || r.e === 'quieto') && q < 0.22) return toca(hacia | BTN.ATK);
  if (f.ki >= 10000 && q > 0.93) return toca(BTN.U | BTN.SPEC);
  if (r.e === 'guarda' || r.e === 'cubre') return toca(q < 0.35 ? fuera | BTN.ATK | BTN.PATADA : r.b & BTN.D ? BTN.ATK : BTN.D | BTN.PATADA); // abre la guardia por donde no se cubre
  return toca(q < 0.42 ? BTN.ATK : q < 0.62 ? BTN.PATADA : q < 0.7 ? BTN.D | BTN.ATK : q < 0.8 ? BTN.D | BTN.PATADA : q < 0.88 ? BTN.ATK | BTN.PATADA : fuerte);
}
// Por parejas: 1 llama al compañero, 2 le da el relevo, 0 nada
function pareja(s, i, m, nivel, f, r, d) {
  if (s.fase !== 'lucha' || s.acto || f.y > 0 || f.hs > 0) return 0; const E = s.eq[i], V = CABROS[f.c].vida, W = CABROS[E.c].vida;
  if (puedeRelevo(s, i) && d > 190 && !['dash', 'corre', 'salto'].includes(r.e) && ['quieto', 'anda'].includes(f.e) && f.hp * W * 1.25 < E.hp * V && f.hp * 100 < V * (30 + nivel * 8) && azar(m) < 0.02 * nivel) return 2; // cansado y lejos: que salga el otro
  if (!puedeAyuda(s, i)) return 0;
  if (f.e === 'golpe' && f.co === 1 && f.t < 12 && d < 90 && ['g2', 'p2', 'g3'].includes(f.m) && azar(m) < 0.012 * nivel) return 1; // alarga el combo
  return ['quieto', 'anda'].includes(f.e) && d > 70 && d < 200 && r.e !== 'tirado' && azar(m) < 0.0022 * nivel ? 1 : 0;
}
export const puede = id => !!LISTOS[id];

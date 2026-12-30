// Rivales de la máquina en la arena: miran el estado y pulsan los mismos botones que una persona. Nivel 1 a 3.
import { BTN } from '../config.js';
import { ESCENARIOS, LUCHADOR, COSAS } from './datos.js';
import { pensar } from './fiesta.js';
import { vivo, borde, cubierto, enActo, amigo } from './motor.js';
const N = { 1: { ve: 24, cubre: 0.22, combo: 0.35, ataca: 0.4, ritmo: 22 }, 2: { ve: 13, cubre: 0.5, combo: 0.7, ataca: 0.7, ritmo: 11 }, 3: { ve: 7, cubre: 0.75, combo: 0.95, ataca: 0.9, ritmo: 5 } };
export const mente = (sem = 1) => ({ sem: (sem | 0) || 1, cola: [], ult: 0, esp: 0, vio: '', anda: 0, obj: -1, cam: 0 });
const azar = m => { m.sem = (Math.imul(m.sem, 1103515245) + 12345) & 0x7fffffff; return m.sem / 0x7fffffff; };
export function piensa(s, i, m, nivel = 2) {
  const f = s.a[i], L = N[nivel] || N[2], S = ESCENARIOS[s.esc], X = S.x * 100, sal = b => { m.ult = b; return b; };
  // Con el rival a su merced, casi siempre hace el CABROTITI; en equipo deja que se adelante una persona
  if (s.fase === 'remate' && !s.acto && s.gana === i) { if (s.ft < 3) m.rem = azar(m) < [0, 0.5, 0.75, 0.9][nivel] ? (s.eqs ? 210 : 90) + Math.floor(azar(m) * 80) : 0; return sal(m.rem && s.ft > m.rem && !(m.ult & BTN.SPEC) ? BTN.SPEC : 0); }
  if (s.fase !== 'lucha' || (s.acto && (s.a.length < 3 || enActo(s, f))) || !vivo(f)) { m.cola.length = 0; return sal(0); }
  if (m.cola.length) { if (['dano', 'vuela', 'mareo', 'cuelga'].includes(f.e)) m.cola.length = 0; else return sal(m.cola.shift()); }
  const toca = (b, n = 3, tras = 1) => { m.cola = [...Array(n - 1).fill(b), ...Array(tras).fill(0)]; return sal(b); }, casa = f.x > 0 ? BTN.L : BTN.R;
  if (f.e === 'baja') return sal(f.t > 50 + i * 9 ? casa : 0);
  if (f.e === 'cuelga') { if (f.t < 12 + L.ve) return sal(0); const q = azar(m); return toca(q < 0.35 ? BTN.JUMP : q < 0.6 ? BTN.ATK : q < 0.75 ? BTN.DASH : casa, 2); }
  if (f.e === 'vuela') { if (f.y < 6000 && f.vy < 0 && azar(m) < L.cubre * 0.12) return toca(BTN.DASH, 2); return sal(casa | (f.vy > 900 ? BTN.D : BTN.U)); }
  if (f.e === 'tirado') return sal(f.t > 12 && azar(m) < 0.15 ? (azar(m) < 0.5 ? BTN.L : BTN.R) : 0);
  // Vuelta al tejado: primero el doble salto, luego el especial hacia arriba
  if (!f.g && Math.abs(f.x) > X - 500) {
    const lejos = Math.abs(f.x) - X; if (f.e === 'golpe') return sal(casa);
    if (f.vy < 100 && f.y < (lejos > 9000 ? 9000 : 1500) && !(m.ult & (BTN.JUMP | BTN.SPEC))) { if (!f.sa) return toca(casa | BTN.JUMP, 3); if (f.y < -5500 && !(f.re & 1) && !(lejos < 5000 && f.y > -12000)) return toca(casa | BTN.U | BTN.SPEC, 3); if (lejos > 14000 && !f.da) return toca(casa | BTN.DASH, 2); }
    return sal(casa);
  }
  if (s.fi && f.e !== 'golpe') return pensar(s, f, m, nivel, toca, sal, () => azar(m)); if (s.fi) return sal(0);
  // A por quién: el más cercano, con preferencia por el que más debe
  if (--m.cam <= 0 || !s.a[m.obj] || !vivo(s.a[m.obj]) || s.a[m.obj].e === 'baja' || enActo(s, s.a[m.obj])) { let mejor = 1e9; m.obj = -1; m.cam = 50 + Math.floor(azar(m) * 90); for (const r of s.a) if (r.eq !== f.eq && vivo(r) && r.e !== 'baja' && !enActo(s, r)) { const c = Math.abs(r.x - f.x) + Math.abs(r.y - f.y) * 1.4 - r.pc * 6 + azar(m) * 9000; if (c < mejor) { mejor = c; m.obj = r.i; } } }
  const r = s.a[m.obj]; if (!r) return sal(0);
  const dx = r.x - f.x, d = Math.abs(dx) / 100, dy = (r.y - f.y) / 100, hacia = dx > 0 ? BTN.R : BTN.L, fuera = hacia ^ 3;
  if (f.e === 'golpe') {
    const g = LUCHADOR[f.c].golpes[f.m]; if (f.t === 1) { m.sigue = azar(m) < L.combo; if (g.carga) m.car = azar(m) < 0.5 ? Math.floor(azar(m) * g.carga.max) : 0; }
    if (g.carga && f.t <= g.i && f.cg < m.car) return sal(BTN.SPEC);
    if (g.para && f.t === g.para - 1 || f.ca) return sal(f.ca < m.ca && f.t < g.para ? BTN.ATK | BTN.PATADA | (m.ult & 15) : 0);
    if (f.co === 1 && m.sigue && !(m.ult & (BTN.ATK | BTN.PATADA | BTN.SPEC | BTN.JUMP))) {
      const q = azar(m); if (f.m === 'lanza') return toca(BTN.JUMP | hacia); if (!f.g) return toca(q < 0.3 ? BTN.D | BTN.ATK : q < 0.6 ? BTN.PATADA : BTN.ATK);
      if (f.ki >= 10000 && d < 280) return toca(BTN.U | BTN.SPEC); if (f.m === 'g1' || f.m === 'p1') return toca(q < 0.5 ? BTN.ATK : BTN.PATADA); if (f.m === 'g2' || f.m === 'p2') return toca(q < 0.35 ? BTN.U | BTN.ATK : q < 0.6 ? hacia | BTN.SPEC : BTN.ATK);
      if (['b1', 'abajo'].includes(f.m)) return toca(q < 0.5 ? BTN.JUMP : BTN.D | BTN.PATADA); return sal(0);
    }
    return sal(0);
  }
  // Defensa: lee al que esté pegando cerca, aunque no sea su objetivo
  const malo = s.a.find(q => q.eq !== f.eq && q.e === 'golpe' && !['burla', 'trago'].includes(q.m) && Math.abs(q.x - f.x) < 11000 && Math.abs(q.y - f.y) < 9000 && (f.x - q.x) * q.f > -1500), tiro = s.pr.some(p => p.p !== i && !amigo(s.a[p.p], f) && p.on && Math.abs(p.x - f.x) < 13000 && Math.abs(p.y - f.y) < 9000 && (f.x - p.x) * p.vx > 0);
  const firma = malo ? malo.i + malo.m : tiro ? 'tiro' : s.pausa ? 'super' : ''; if (firma !== m.vio) { m.vio = firma; m.cub = firma && azar(m) < L.cubre; m.desde = s.n; m.como = azar(m); }
  if (firma && m.cub && s.n - m.desde > L.ve / 2 && f.g) return m.como < 0.25 ? toca((azar(m) < 0.5 ? hacia : fuera) | BTN.DASH, 2) : sal(BTN.DASH);
  // Rival volando o por encima: a rematar
  if (!f.g) {
    if (d < 75 && Math.abs(dy) < 85 && !(m.ult & (BTN.ATK | BTN.PATADA | BTN.SPEC)) && azar(m) < L.combo * 0.4) return toca(dy < -35 ? BTN.D | (azar(m) < 0.5 ? BTN.ATK : BTN.PATADA) : dy > 30 ? BTN.U | BTN.ATK : azar(m) < 0.5 ? BTN.PATADA : BTN.ATK, 3);
    if (dy > 70 && !f.sa && f.vy < 300 && azar(m) < 0.2) return toca(hacia | BTN.JUMP); return sal(d > 25 ? hacia : 0);
  }
  // Barriles que ruedan: los salta o los devuelve
  { const z = s.ob.find(c => c.bo && c.on && c.q && c.d !== i && Math.abs(c.y - f.y) < 3000 && (f.x - c.x) * c.vx > 0 && Math.abs(c.x - f.x) < 13000); if (z) { if (m.bar !== z.id) { m.bar = z.id; m.sab = azar(m) < L.cubre + 0.1 ? 1 + (azar(m) < 0.4) : 0; } const l = Math.abs(z.x - f.x); if (m.sab === 1 && l < 7500) return toca(BTN.JUMP, 8); if (m.sab === 2 && l < 10500) return toca((z.x > f.x ? BTN.R : BTN.L) | BTN.ATK); } }
  if (--m.esp > 0) return sal(m.anda); m.esp = 3 + Math.floor(azar(m) * L.ritmo); m.anda = 0; const q = azar(m), va = azar(m) < L.ataca, [a, b] = borde(s, f.g);
  // Algo de beber a mano
  const o = !f.lo && s.ob.find(c => c.p < 0 && !c.on && Math.abs(c.x - f.x) < 22000 && Math.abs(c.y - f.y) < 14000); if (o && d > 90 && q < 0.7) { const h = o.x > f.x ? BTN.R : BTN.L; if (o.q && o.y > f.y + 6000) return toca(h | BTN.JUMP, 8); if (COSAS[o.k].usa && o.q && Math.abs(o.x - f.x) < 4000) return toca(BTN.ATK); m.anda = Math.abs(o.x - f.x) > 1500 ? h : 0; return sal(m.anda); }
  if (f.lo && d < 330 && Math.abs(dy) < 90 && q < 0.35) return toca(hacia | BTN.ATK);
  { const z = s.ob.find(c => c.on && c.q && c.d !== i && Math.abs(c.x - f.x) < 9000 && Math.abs(c.y - f.y) < 2000); if (z && azar(m) < L.cubre) return toca(hacia | BTN.JUMP, 5); }
  if (d > 260 && q < 0.08 && f.tn > 0 && f.pc > 350) return toca(BTN.D | BTN.SPEC); if (d > 330 && q > 0.985) return toca(BTN.BURLA);
  if (r.x < -X || r.x > X) { m.anda = Math.abs(f.x) < X - 9000 ? hacia : 0; if (!m.anda && va && q < 0.3) return toca(BTN.SPEC); return sal(m.anda); } // no salta al vacío detrás de nadie
  if (f.ki >= 10000 && d < 270 && Math.abs(dy) < 60 && va && !cubierto(r)) return toca(hacia | BTN.U | BTN.SPEC);
  if (dy > 60 && d < 200) { if (d < 60 && dy < 130 && va && q < 0.4) return toca(BTN.U | (q < 0.2 ? BTN.ATK : BTN.SPEC)); return toca(hacia | BTN.JUMP, 8); }
  if (dy < -60 && f.g > 1) return q < 0.6 ? toca(BTN.D, 8) : (m.anda = hacia, sal(hacia));
  if (d > 70) { if (va && d > 130 && q < 0.13) return toca(BTN.SPEC); if (va && d < 150 && q < 0.24) return toca(hacia | BTN.SPEC); if (d < 160 && q < 0.4) return toca(hacia | BTN.JUMP, 6); m.anda = hacia; if (f.e === 'corre' && d < 115 && va) return toca(hacia | (q < 0.7 ? BTN.ATK : BTN.PATADA)); return sal(hacia); }
  if (!va) { m.anda = q < 0.4 && f.x > a + 6000 && f.x < b - 6000 ? fuera : 0; return sal(q > 0.85 ? toca(fuera | BTN.DASH, 2) : m.anda); }
  const mira = f.f === (dx > 0 ? 1 : -1) ? 0 : hacia; if (d < 52 && q > 0.93 && r.g) return toca(BTN.DASH, 3, 0), m.cola.push(BTN.DASH | BTN.ATK, ...Array(6).fill(q > 0.97 ? fuera : azar(m) < 0.4 ? BTN.U : hacia)), m.ult; if (cubierto(r)) return q < 0.6 ? toca(hacia | BTN.ATK) : (m.ca = 10, toca(BTN.D | BTN.ATK | BTN.PATADA, 3, 0));
  if ((r.pc > 700 && q < 0.4) || r.e === 'mareo') { m.ca = r.e === 'mareo' ? 50 : Math.floor(azar(m) * 24); return toca((q < 0.2 ? hacia : 0) | BTN.ATK | BTN.PATADA, 3, 0); }
  return toca(mira | (q < 0.5 ? BTN.ATK : q < 0.68 ? BTN.PATADA : q < 0.8 ? BTN.U | BTN.ATK : q < 0.9 ? BTN.D | BTN.PATADA : BTN.ATK | BTN.PATADA));
}

// Rivales de la máquina en la arena: miran el estado y pulsan los mismos botones que una persona. Nivel 1 a 3.
import { BTN } from '../config.js';
import { ESCENARIOS, LUCHADOR, COSAS, tablasEn } from './datos.js';
import { pensar } from './fiesta.js';
import { esquiva } from './sucesos.js';
import { bajoTunel } from './sucesos-mundos.js';
import { enCompas } from './propios.js';
import { vivo, borde, cubierto, enActo, amigo } from './motor.js';
// ve: tics que tarda en ver algo; vuelve: veces que sabe volver al tejado; remata: ganas de echarte cuando ya debes mucho y de gastar el súper; respira: tics de descanso tras pegar
const N = {
  1: { ve: 34, cubre: 0.08, combo: 0.12, ataca: 0.26, ritmo: 34, vuelve: 0.55, remata: 0.15, respira: 60 },
  2: { ve: 30, cubre: 0.12, combo: 0.18, ataca: 0.29, ritmo: 32, vuelve: 0.7, remata: 0.3, respira: 50 },
  3: { ve: 20, cubre: 0.28, combo: 0.42, ataca: 0.45, ritmo: 20, vuelve: 0.95, remata: 0.6, respira: 22 },
  4: { ve: 7, cubre: 0.75, combo: 0.95, ataca: 0.9, ritmo: 5, vuelve: 1, remata: 1, respira: 0 },
};
// Cómo juega cada uno. pega: ganas de ir a por ti; lejos: distancia que busca (px); esp: veces que tira del especial; pie: patadas frente a puños; salta: entradas por el aire;
// agarra: llaves; cubre: guardia; burla: celebra al echar a alguien; cosas: ganas de recoger lo que cae
const NORMAL = { pega: 1, lejos: 0, esp: 1, pie: 0.35, salta: 1, agarra: 1, cubre: 1, burla: 0.25, cosas: 1 };
const ESTILO = Object.fromEntries(Object.entries({
  rodrigo: { pega: 1.05, pie: 0.2, cosas: 1.4, cubre: 0.9, salta: 0.7 }, charles: { pega: 0.9, agarra: 5, salta: 1.6, esp: 1.2, pie: 0.2, burla: 0.4 }, carreno: { pie: 0.5, pega: 1.15, esp: 1.5, burla: 0.6 }, isa: { pega: 0.85, lejos: 230, esp: 3, salta: 0.8, cubre: 1.25, burla: 0.15 },
  tono: { pega: 0.75, lejos: 230, esp: 2.4, cosas: 1.3 }, migue: { pie: 0.6, salta: 1.4, burla: 0.5 }, polonio: { agarra: 3, lejos: 140, esp: 1.4 }, vegano: { salta: 2, pie: 0.5, pega: 1.1 }, luis: { cubre: 1.35, burla: 0.7, pega: 0.85 }, jano: { lejos: 240, esp: 2.2 }, peter: { cosas: 1.8, lejos: 120, esp: 1.4 }, sammy: { salta: 1.7, pie: 0.7, burla: 0.5 },
}).map(([c, e]) => [c, { ...NORMAL, ...e }]));
// Lo que solo sabe hacer cada uno. ataca devuelve 3 = especial hacia el rival, 2 = especial, 1 = golpe hacia él, 0 = nada; defiende: responde con su especial en vez de cubrirse
const MANIA = {
  carreno: { ataca: (s, f, r, d, dy, q) => (s.a.some(z => z.par > 0 && z.pd === f.i && vivo(z) && Math.abs(z.x - f.x) < 34000 && Math.abs(z.y - f.y) < 15000) ? 3 : r.par <= 0 && d < 85 && q > 0.45 && q < 0.62 ? 2 : 0) }, // pone el parche y luego la descarga
  luis: { defiende: v => v !== 'tiro' && v !== 'super' }, // contraataca
  isa: { defiende: v => v !== 'super' }, // saca el escudo
  sammy: { ataca: (s, f, r, d, dy, q) => (d > 60 && d < 145 && Math.abs(dy) < 20 && q < 0.13 ? 3 : 0) }, // atrae y pega
  polonio: { ataca: (s, f, r, d, dy, q) => (f.lar && d > 80 && d < 230 && Math.abs(dy) < 40 ? 3 : 0) }, // tras beber, el gancho largo
  jano: { ataca: (s, f, r, d) => (s.pr.some(p => p.k === 'pelota' && p.on && Math.abs(p.x - f.x) < 8500 && Math.abs(p.y - f.y - 5000) < 6000 && (p.x - f.x) * (r.x - f.x) > 0) ? 1 : 0) }, // le vuelve a dar a la pelota
  tono: { ataca: (s, f, r, d, dy, q) => (d < 130 && q > 0.3 && q < 0.42 && !s.pr.some(p => p.k === 'humo' && p.p === f.i) ? 3 : 0) }, // humo cuando se le echan encima
  peter: { ataca: (s, f, r, d, dy, q) => (r.e === 'corre' && d > 110 && d < 300 && q < 0.4 ? 2 : 0) }, // tira algo al que viene corriendo
};
// gente: puestos que lleva una persona, un bit por cabro. En fácil la máquina no se junta contra ellas
export const mente = (sem = 1, gente = 0) => ({ gente, sem: (sem | 0) || 1, cola: [], ult: 0, esp: 0, vio: '', anda: 0, obj: -1, cam: 0 });
const QUIETO = ['quieto', 'anda', 'corre'];
const azar = m => { m.sem = (Math.imul(m.sem, 1103515245) + 12345) & 0x7fffffff; return m.sem / 0x7fffffff; };
// El suelo firme más a mano desde el aire: [cuánto falta de lado, hacia dónde, a qué altura]. va: si cruza un hueco, primero mira hacia ese lado
function refugio(s, f, va) {
  const S = ESCENARIOS[s.esc], X = S.x * 100, F = (S.foso || 0) * 100, L = [...(F ? [[-X, -F, 0], [F, X, 0]] : [[-X, X, 0]]), ...tablasEn(s.esc, s.gn)]; let c = 1e9, h = [0, 1, 0];
  for (const [a, b, y] of L) { const d = f.x < a ? a - f.x : f.x > b ? b - f.x : 0, sube = y - f.y; if (!d && sube <= 500) return [0, 1, y]; if (sube > 20000) continue; const v = Math.abs(d) + Math.max(0, sube) * 0.8 + (va && d * va < 0 ? 26000 : 0) + (d ? 0 : 3000); if (v < c) { c = v; h = [Math.max(1, Math.abs(d)), Math.sign(d) || (f.x > (a + b) / 2 ? -1 : 1), y]; } }
  return h;
}
function ruta(s, f, r) {
  const A = tablasEn(s.esc, s.ga), Z = tablasEn(s.esc, s.gn), aqui = f.g - 2, sube = f.g > 1 ? Z[aqui][2] - A[aqui][2] : 0, dy = r.y - f.y; if (dy < 0) return f.g > 1 + (ESCENARIOS[s.esc].firmes || 0) ? [0, BTN.D] : null; if (sube > 0 && dy > 4000) return 0;
  let mejor = 1e9, h = null; Z.forEach((q, i) => { const sal = q[2] - f.y; if (i === aqui || sal < 2500 || sal > 19000 || q[2] > r.y + 9000) return; const x = Math.max(q[0] + 1800, Math.min(q[1] - 1800, f.x)), va = q[2] - A[i][2], c = Math.abs(x - f.x) + Math.abs(Math.max(q[0], Math.min(q[1], r.x)) - r.x) * 0.7 + Math.abs(r.y - q[2]) * 0.6 + (va < 0 ? 9000 : va > 0 ? -5000 : 0); if (c < mejor) { mejor = c; h = [x, i]; } });
  if (!h) return null; const d = h[0] - f.x, l = Math.abs(d) < 600 ? 0 : d > 0 ? BTN.R : BTN.L; return Math.abs(d) < 9500 ? [l, BTN.JUMP, h[1]] : [l, 0];
}
// ¿Cae en firme si ahora se tira en picado? Mira la vertical y hacia donde va: el picado adelanta un paso por cada tres que baja
function enFirme(s, f) {
  const S = ESCENARIOS[s.esc], X = S.x * 100, F = (S.foso || 0) * 100, L = [...(F ? [[-X, -F, 0], [F, X, 0]] : [[-X, X, 0]]), ...tablasEn(s.esc, s.gn)];
  return L.some(([a, b, y]) => { const h = f.y - y, x = f.x + Math.round(h * 2 / 5) * f.f; return h > 0 && Math.min(f.x, x) > a + 1000 && Math.max(f.x, x) < b - 1000; });
}
export function piensa(s, i, m, nivel = 2) {
  const b = decide(s, i, m, nivel), f = s.a[i];
  if (ESCENARIOS[s.esc].grande && !f.g && b & BTN.D && b & (BTN.ATK | BTN.PATADA | BTN.SPEC) && !enFirme(s, f)) return m.ult = b & ~(BTN.D | BTN.ATK | BTN.PATADA | BTN.SPEC);
  return b;
}
function decide(s, i, m, nivel) {
  const f = s.a[i], E = ESTILO[f.c] || NORMAL, L = { ...(N[nivel] || N[2]) }, S = ESCENARIOS[s.esc], X = S.x * 100, agacha = m.listo && s.vv && m.suc === s.vv.o && f.g === 1 && bajoTunel(s), sal = b => { if (agacha) b &= ~BTN.JUMP; m.ult = b; return b; };
  L.ataca = Math.min(0.97, L.ataca * E.pega); L.cubre = Math.min(0.85, L.cubre * E.cubre);
  // Con el rival a su merced, casi siempre hace el CABROTITI; en equipo deja que se adelante una persona
  if (s.fase === 'remate' && !s.acto && s.gana === i) { if (s.ft < 3) m.rem = azar(m) < [0, 0.5, 0.65, 0.8, 0.95][nivel] ? (s.eqs ? 210 : s.a.length > 2 ? 60 : 90) + Math.floor(azar(m) * 80) : 0; return sal(m.rem && s.ft > m.rem && !(m.ult & BTN.SPEC) ? BTN.SPEC : 0); }
  if (s.hecho && (s.fase === 'remate' || s.fase === 'ko') && s.a.length > 2 && s.a[s.gana].eq !== f.eq) return sal(!m.ult && azar(m) < 0.022 ? [BTN.ATK, BTN.JUMP, BTN.JUMP, BTN.SPEC][Math.floor(azar(m) * 4)] : 0); // de mirón, jalea
  if (s.fase !== 'lucha' || (s.acto && (s.a.length < 3 || enActo(s, f))) || !vivo(f)) { m.cola.length = 0; return sal(0); }
  if (m.cola.length) { if (['dano', 'vuela', 'mareo', 'cuelga'].includes(f.e)) m.cola.length = 0; else return sal(m.cola.shift()); }
  const toca = (b, n = 3, tras = 1) => { m.cola = [...Array(n - 1).fill(b), ...Array(tras).fill(0)]; return sal(b); }, nido = S.grande && !f.g ? refugio(s, f, m.va || 0) : null, casa = nido ? (nido[1] > 0 ? BTN.R : BTN.L) : f.x > 0 ? BTN.L : BTN.R;
  if (f.e === 'baja') return sal(f.t > 50 + i * 9 ? casa : 0);
  if (f.e === 'cuelga') { if (f.t < 12 + L.ve) return sal(0); const q = azar(m); return toca(q < 0.35 ? BTN.JUMP : q < 0.6 ? BTN.ATK : q < 0.75 ? BTN.DASH : casa, 2); }
  if (f.e === 'vuela') { if (f.y < 6000 && f.vy < 0 && azar(m) < L.cubre * 0.12) return toca(BTN.DASH, 2); return sal(casa | (f.vy > 900 ? BTN.D : BTN.U)); }
  if (f.e === 'tirado') return sal(f.t > 12 && azar(m) < 0.15 ? (azar(m) < 0.5 ? BTN.L : BTN.R) : 0);
  if (f.g) m.cae = m.ir = m.va = 0;
  // Vuelta al tejado: primero el doble salto, luego el especial hacia arriba
  if (!f.g && (nido ? nido[0] > 0 && !m.ir : Math.abs(f.x) > X - 500)) {
    const lejos = nido ? nido[0] : Math.abs(f.x) - X, y = f.y - (nido ? nido[2] : 0); if (!m.cae) m.cae = azar(m) < L.vuelve || S.grande && !(f.by >= 0 && s.n - f.bt < 300) ? 1 : 2; /* si ha saltado por su cuenta, en las grandes vuelve siempre: que la fácil no se tire sola */ if (f.e === 'golpe' || m.cae === 2) return sal(casa);
    if (f.vy < 100 && y < (lejos > 9000 ? 9000 : 1500) && !(m.ult & (BTN.JUMP | BTN.SPEC))) { if (!f.sa) return toca(casa | BTN.JUMP, 3); if (y < -5500 && !(f.re & 1) && !(lejos < 5000 && y > -12000)) return toca(casa | BTN.U | BTN.SPEC, 3); if (lejos > 14000 && !f.da) return toca(casa | BTN.DASH, 2); }
    return sal(casa);
  }
  if (s.fi && f.e !== 'golpe') return pensar(s, f, m, Math.min(3, nivel), toca, sal, () => azar(m)); if (s.fi) return sal(0);
  // Como una persona: celebra cuando echa a alguien y, tras un buen golpe, a veces coge aire antes de volver
  if (f.kos > (m.kos || 0)) { m.kos = f.kos; m.ole = azar(m) < E.burla ? 1 : 0; } if (f.e === 'tirado' || f.e === 'vuela') m.susto = 1;
  if (f.g && QUIETO.includes(f.e)) {
    if (m.ole) { m.ole = 0; if (!s.a.some(q => q !== f && vivo(q) && q.eq !== f.eq && q.e !== 'baja' && Math.abs(q.x - f.x) < 24000)) return toca(BTN.BURLA); }
    if (m.susto) { m.susto = 0; m.huye = azar(m) < 0.3 + f.pc / 3000 ? 24 + Math.floor(azar(m) * 40) : 0; }
    if (m.huye > 0) { m.huye--; const z = s.a.filter(q => q !== f && vivo(q) && q.eq !== f.eq && q.e !== 'baja').sort((p, q) => Math.abs(p.x - f.x) - Math.abs(q.x - f.x))[0]; if (z && Math.abs(z.x - f.x) < 26000 && Math.abs(z.x - f.x) > 5000) { const h = z.x > f.x ? BTN.L : BTN.R; if (f.x * (h === BTN.R ? 1 : -1) < X - 9000) return sal(h); } m.huye = 0; }
  }
  // A por quién: el más cercano, con preferencia por el que más debe
  if (--m.cam <= 0 || !s.a[m.obj] || !vivo(s.a[m.obj]) || s.a[m.obj].e === 'baja' || enActo(s, s.a[m.obj])) { let mejor = 1e9; m.obj = -1; m.cam = 50 + Math.floor(azar(m) * 90); for (const r of s.a) if (r.eq !== f.eq && vivo(r) && r.e !== 'baja' && !enActo(s, r)) { const c = Math.abs(r.x - f.x) + Math.abs(r.y - f.y) * 1.4 - r.pc * 6 + azar(m) * 9000 - (r.i === f.by && s.n - f.bt < 300 ? 9000 : 0) + (nivel === 1 && m.gente >> r.i & 1 ? r.pc * 9 + (s.a.some(q => q !== f && q !== r && q.eq !== r.eq && vivo(q) && Math.abs(q.x - r.x) < 16000) ? 26000 : 0) : 0) + s.a.filter(q => q !== f && q !== r && q.eq !== r.eq && Math.abs(q.x - r.x) < 8000 && Math.abs(q.y - r.y) < 8000).length * 5000; if (c < mejor) { mejor = c; m.obj = r.i; } } }
  const r = s.a[m.obj]; if (!r) return sal(0);
  const dx = r.x - f.x, d = Math.abs(dx) / 100, dy = (r.y - f.y) / 100, hacia = dx > 0 ? BTN.R : BTN.L, fuera = hacia ^ 3;
  if (f.e === 'golpe') {
    const g = LUCHADOR[f.c].golpes[f.m]; m.pego = 1; if (f.t === 1) { m.sigue = azar(m) < L.combo; if (g.carga) m.car = azar(m) < 0.5 ? Math.floor(azar(m) * g.carga.max) : 0; }
    if (g.carga && f.t <= g.i && f.cg < m.car) return sal(BTN.SPEC);
    if (g.para && f.t === g.para - 1 || f.ca) return sal(f.ca < m.ca && f.t < g.para ? BTN.ATK | BTN.PATADA | (m.ult & 15) : 0);
    if (f.co === 1 && m.sigue && !(m.ult & (BTN.ATK | BTN.PATADA | BTN.SPEC | BTN.JUMP))) {
      const q = azar(m); if (f.m === 'lanza') return toca(BTN.JUMP | hacia); if (!f.g) return toca(q < 0.3 ? BTN.D | BTN.ATK : azar(m) < E.pie ? BTN.PATADA : BTN.ATK);
      if (f.ki >= 10000 && d < 280 && azar(m) < L.remata) return toca(BTN.U | BTN.SPEC); if (f.m === 'g1' || f.m === 'p1') return toca(q > E.pie ? BTN.ATK : BTN.PATADA); if (f.m === 'g2' || f.m === 'p2') return toca(q < 0.35 ? BTN.U | BTN.ATK : q < 0.6 ? hacia | BTN.SPEC : BTN.ATK);
      if (['b1', 'abajo'].includes(f.m)) return toca(q < 0.5 ? BTN.JUMP : BTN.D | BTN.PATADA); return sal(0);
    }
    return sal(0);
  }
  // Defensa: lee al que esté pegando cerca, aunque no sea su objetivo
  const malo = s.a.find(q => q.eq !== f.eq && q.e === 'golpe' && !['burla', 'trago'].includes(q.m) && Math.abs(q.x - f.x) < 11000 && Math.abs(q.y - f.y) < 9000 && (f.x - q.x) * q.f > -1500), tiro = s.pr.some(p => p.p !== i && !amigo(s.a[p.p], f) && p.on && Math.abs(p.x - f.x) < 13000 && Math.abs(p.y - f.y) < 9000 && (f.x - p.x) * p.vx > 0);
  const firma = malo ? malo.i + malo.m : tiro ? 'tiro' : s.pausa ? 'super' : ''; if (firma !== m.vio) { m.vio = firma; m.cub = firma && azar(m) < L.cubre; m.desde = s.n; m.como = azar(m); }
  if (firma && m.cub && s.n - m.desde > L.ve / 2 && f.g) { if (azar(m) < 0.6 && MANIA[f.c]?.defiende?.(firma)) { m.cub = 0; return toca((malo ? (malo.x > f.x ? BTN.R : BTN.L) : hacia) | BTN.SPEC); } return m.como < 0.25 ? toca((azar(m) < 0.5 ? hacia : fuera) | BTN.DASH, 2) : sal(BTN.DASH); }
  // Rival volando o por encima: a rematar
  if (!f.g) {
    // Camino de una planta: en el aire va hacia ella, no hacia el rival, y gasta el segundo salto si no llega
    if (S.grande && m.ir) { const q = tablasEn(s.esc, s.gn)[m.ir - 1], x = Math.max(q[0] + 2200, Math.min(q[1] - 2200, f.x)) - f.x, l = Math.abs(x) < 500 ? 0 : x > 0 ? BTN.R : BTN.L; if (f.vy < 0 && f.y < q[2] - 500 && f.sa) m.ir = 0; else return f.vy < 150 && f.y < q[2] + 1200 && !f.sa && !(m.ult & BTN.JUMP) ? toca(l | BTN.JUMP, 9) : sal(l); }
    if (d < 90 && dy < -45 && dy > -190 && Math.abs(f.x) < X - 12000 && !(m.ult & BTN.SPEC) && azar(m) < L.ataca * 0.05) return toca(BTN.D | BTN.SPEC);
    if (d < 75 && Math.abs(dy) < 85 && !(m.ult & (BTN.ATK | BTN.PATADA | BTN.SPEC)) && azar(m) < L.combo * 0.26 * E.salta) return toca(dy < -35 ? BTN.D | (azar(m) > E.pie ? BTN.ATK : BTN.PATADA) : dy > 30 ? BTN.U | BTN.ATK : azar(m) < E.pie ? BTN.PATADA : BTN.ATK, 3);
    if (dy > 70 && !f.sa && f.vy < 300 && azar(m) < 0.2) return toca(hacia | BTN.JUMP); return sal(d > 25 ? hacia : 0);
  }
  // En una cabina que cuelga fuera del suelo: si baja o ya está abajo, salta a casa cuando llega de sobra; si no, espera a que suba. Con el rival encima, pelea
  if (f.g > 1 + (S.grande ? S.tablas.length : 0) && Math.abs(f.x) > X - 1500 && QUIETO.includes(f.e) && !(S.grande && f.y > -1500) && !(d < 110 && Math.abs(dy) < 40)) { const v = tablasEn(s.esc, s.gn)[f.g - 2][2] - tablasEn(s.esc, s.ga)[f.g - 2][2]; if (v < 0 && f.y > -5000 && Math.abs(f.x) < X + 9000) return toca(casa | BTN.JUMP, 8); return sal(0); }
  // En las arenas de varias plantas, el camino: qué tabla queda a un salto y acerca más al rival; si va en un montacargas que sube hacia él, espera
  if (S.grande && f.g && QUIETO.includes(f.e) && Math.abs(dy) > 90 && !(s.vv && s.vv.t > 60)) { const h = ruta(s, f, r); if (h?.[1] === BTN.JUMP) { m.ir = h[2] + 1; return toca(h[0] | BTN.JUMP, 9); } if (h) return h[1] ? toca(h[0] | h[1], 7) : sal(h[0]); if (h === 0) return sal(0); }
  // Con foso de por medio, o entre islas a la misma altura: al llegar al filo, salta
  if (S.grande && f.g && QUIETO.includes(f.e) && r.g && Math.abs(dy) <= 90) { const [ea, eb] = borde(s, f.g, f.x); if ((r.x < ea || r.x > eb) && Math.abs(r.x) < X + 9000) { if ((dx > 0 ? eb - f.x : f.x - ea) < 5000) { m.va = dx > 0 ? 1 : -1; return toca(hacia | BTN.JUMP, 10); } if (f.g < 2 + (S.firmes || 0)) return sal(hacia); } }
  // Lo que pasa en el escenario: casi todos lo ven venir
  if (s.vv && QUIETO.includes(f.e)) { if (m.suc !== s.vv.o) { m.suc = s.vv.o; m.listo = azar(m) < L.cubre + 0.4; m.tarda = 6 + Math.floor(azar(m) * 24); } const h = m.listo && s.vv.t > m.tarda && esquiva(s, f); if (h) { const l = h[0] > 0 ? BTN.R : h[0] < 0 ? BTN.L : 0; if (h[2]) return toca(BTN.D, 6); if (h[3]) { m.cola = [...Array(8).fill(l | BTN.JUMP), 0, BTN.ATK, BTN.ATK, 0]; return sal(l | BTN.JUMP); } return h[1] && azar(m) < 0.5 ? toca(l | BTN.JUMP, 9) : sal(l); } }
  // Barriles que ruedan: los salta o los devuelve
  { const z = s.ob.find(c => c.bo && c.on && c.q && c.d !== i && Math.abs(c.y - f.y) < 3000 && (f.x - c.x) * c.vx > 0 && Math.abs(c.x - f.x) < 13000); if (z) { if (m.bar !== z.id) { m.bar = z.id; m.sab = azar(m) < L.cubre + 0.1 ? 1 + (azar(m) < 0.4) : 0; } const l = Math.abs(z.x - f.x); if (m.sab === 1 && l < 7500) return toca(BTN.JUMP, 8); if (m.sab === 2 && l < 10500) return toca((z.x > f.x ? BTN.R : BTN.L) | BTN.ATK); } }
  if (L.respira && m.pego) { m.pego = 0; m.esp = 12 + Math.floor(azar(m) * L.respira); m.anda = azar(m) < 0.5 && Math.abs(f.x + (dx > 0 ? -6000 : 6000)) < X - 6000 ? fuera : 0; }
  if (--m.esp > 0) return sal(m.anda); m.esp = 3 + Math.floor(azar(m) * L.ritmo); m.anda = 0; const q = azar(m), va = azar(m) < L.ataca, [a, b] = borde(s, f.g, f.x);
  // Algo de beber a mano
  const o = !f.lo && s.ob.find(c => c.p < 0 && !c.on && Math.abs(c.x) < X && Math.abs(c.x - f.x) < 22000 && Math.abs(c.y - f.y) < 14000); if (o && d > 90 && q < 0.6 * E.cosas) { const h = o.x > f.x ? BTN.R : BTN.L; if (o.q && o.y > f.y + 6000) return toca(h | BTN.JUMP, 8); if (COSAS[o.k].usa && o.q && Math.abs(o.x - f.x) < 4000) return toca(BTN.ATK); m.anda = Math.abs(o.x - f.x) > 1500 ? h : 0; return sal(m.anda); }
  if (f.lo && d < 330 && Math.abs(dy) < 90 && q < 0.35) return toca(hacia | BTN.ATK);
  { const z = s.ob.find(c => c.on && c.q && c.d !== i && Math.abs(c.x - f.x) < 9000 && Math.abs(c.y - f.y) < 2000); if (z && azar(m) < L.cubre) return toca(hacia | BTN.JUMP, 5); }
  const T = LUCHADOR[f.c].trago, util = T && (T.chupito || T.compas && !f.tq || T.largo && !f.lar || T.empuja && !f.ej || T.vuelven && !f.vv || T.fuerza && !f.fu || T.doble && !f.dob);
  if (d > 260 && q < 0.08 && f.tn > 0 && f.pc > (util ? 90 : 350)) return toca(BTN.D | BTN.SPEC); if (d > 330 && q > 0.985) return toca(BTN.BURLA);
  if (S.grande ? !r.g && refugio(s, r, 0)[0] > 0 : r.x < -X || r.x > X) { m.anda = Math.abs(f.x) < X - 9000 ? hacia : 0; if (!m.anda && va && q < 0.3 && nivel > 1) return toca(BTN.SPEC); return sal(m.anda); } // no salta al vacío detrás de nadie
  if (f.ki >= 10000 && d < 270 && Math.abs(dy) < 60 && va && !cubierto(r) && azar(m) < L.remata) return toca(hacia | BTN.U | BTN.SPEC);
  if (dy > 60 && d < 200) { if (d < 60 && dy < 130 && va && q < 0.4) return toca(BTN.U | (q < 0.2 ? BTN.ATK : BTN.SPEC)); return toca(hacia | BTN.JUMP, 8); }
  if (dy < -60 && f.g > 1 + (S.firmes || 0)) return q < 0.6 ? toca(BTN.D, 8) : (m.anda = hacia, sal(hacia));
  if (va) { const z = MANIA[f.c]?.ataca?.(s, f, r, d, dy, q); if (z) return toca((z & 1 ? hacia : 0) | (z & 2 ? BTN.SPEC : BTN.ATK)); }
  // Migue pega al compás: si falta poco para el tiempo, lo espera
  if (f.c === 'migue' && d < 75 && f.tq <= 0 && nivel > 1 && !enCompas(s.n + 5)) { m.esp = 1; m.anda = 0; return sal(0); }
  if (d > 70) {
    // Quien pelea de lejos guarda su sitio: especial y un paso atrás, salvo que el otro esté tocado o no le quede tejado
    if (E.lejos && d > 90 && d < E.lejos && r.pc < 900 && azar(m) < 0.6) { if (va && q < 0.2 * E.esp && f.f === (dx > 0 ? 1 : -1)) return toca(BTN.SPEC); if (f.x > a + 9000 && f.x < b - 9000) { m.anda = q > 0.75 ? 0 : fuera; return sal(m.anda); } }
    // Amaga: entra, se para justo fuera del alcance y espera a que falles
    if (d < 135 && !E.lejos && azar(m) < 0.16) { m.anda = azar(m) < 0.5 ? 0 : fuera; m.esp = 6 + Math.floor(azar(m) * 12); return sal(m.anda); }
    if (va && d > 130 && q < 0.1 * E.esp) return toca(BTN.SPEC); if (va && d < 150 && q > 0.88) return toca(hacia | BTN.SPEC); if (d < 160 && azar(m) < 0.15 * E.salta) return toca(hacia | BTN.JUMP, 6); m.anda = hacia; if (f.e === 'corre' && d < 115 && va) return toca(hacia | (q < 0.7 ? BTN.ATK : BTN.PATADA)); return sal(hacia); }
  if (!va) { m.anda = q < 0.4 && f.x > a + 6000 && f.x < b - 6000 ? fuera : 0; return sal(q > 0.85 ? toca(fuera | BTN.DASH, 2) : m.anda); }
  const mira = f.f === (dx > 0 ? 1 : -1) ? 0 : hacia; if (d < 52 && q > 1 - 0.07 * E.agarra && r.g) return toca(BTN.DASH, 3, 0), m.cola.push(BTN.DASH | BTN.ATK, ...Array(6).fill(azar(m) < 0.4 ? fuera : azar(m) < 0.4 ? BTN.U : hacia)), m.ult; if (cubierto(r)) return q < 0.6 ? toca(hacia | BTN.ATK) : (m.ca = 10, toca(BTN.D | BTN.ATK | BTN.PATADA, 3, 0));
  if ((r.pc > 700 && q < 0.4 * L.remata) || r.e === 'mareo') { m.ca = r.e === 'mareo' ? 50 : Math.floor(azar(m) * 24); return toca((q < 0.2 ? hacia : 0) | BTN.ATK | BTN.PATADA, 3, 0); }
  return toca(mira | (q < 0.68 ? (azar(m) < E.pie ? BTN.PATADA : BTN.ATK) : q < 0.8 ? BTN.U | BTN.ATK : q < 0.9 ? BTN.D | BTN.PATADA : BTN.ATK | BTN.PATADA));
}

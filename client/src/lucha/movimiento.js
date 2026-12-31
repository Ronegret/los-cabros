// Vida por código sobre los dibujos que hay: coger impulso, estirarse al pegar, doblarse al recibir, respirar e inclinarse al correr.
// No toca reglas ni posiciones: devuelve un desplazamiento, una escala y un giro que se suman al dibujar. El pivote son los pies.
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NADA = { x: 0, y: 0, sx: 1, sy: 1, a: 0 };
// v: vista. f: luchador del motor. g: datos del golpe en curso (o null). face: hacia dónde mira en pantalla. dt: segundos
export function mueve(v, f, g, face, dt) {
  const M = v.mov || (v.mov = { x: 0, y: 0, sx: 1, sy: 1, a: 0, e: '', hs: 0, rec: 0, v: 0, gira: 0, cara: 0 }); if (calma || v.suelto) return NADA;
  let x = 0, y = 0, sx = 1, sy = 1, a = 0, v0 = 22; const e = f.e, vx = f.vx * f.f, golpeado = f.hs > M.hs && ['dano', 'vuela', 'guarda'].includes(e); // golpe nuevo: el parón acaba de empezar
  // El peso va detrás de los pies: al arrancar se echa hacia delante, al parar se pasa un poco y vuelve, y al darse la vuelta se encoge
  const pie = f.y === 0 && ['quieto', 'anda', 'corre', 'dash', 'gira'].includes(e); M.v += ((pie ? vx : 0) - M.v) * (1 - Math.exp(-dt * 11)); const tira = pie ? lim((vx - M.v) / 800, -1, 1) : 0;
  if (M.cara !== face) { if (M.cara && pie) M.gira = 1; M.cara = face; M.v = -M.v; } M.gira *= Math.exp(-dt * 13);
  if (golpeado) M.rec = e === 'guarda' ? 0.45 : Math.min(1.25, 0.55 + f.hs * 0.06); M.hs = f.hs; if (f.hs <= 0) M.rec *= Math.exp(-dt * 9);
  if (e === 'golpe' && g && g.i) {
    const p = 0.75 + (g.gs?.[0]?.peso || 0) * 0.35, act = g.a, t = f.t;
    if (t < g.i) { const q = t / g.i; a = -0.085 * p * Math.sin(q * 2.4); sx = 1 - 0.05 * p * q; sy = 1 + 0.035 * p * q; x = -3.5 * p * q; v0 = 30; } // coge impulso
    else if (t < g.i + act) { a = 0.075 * p; sx = 1 + 0.075 * p; sy = 1 - 0.045 * p; x = 5 * p; v0 = 90; if (f.hs > 0) x += 2.5 * p; } // llega de golpe y sigue empujando durante el parón
    else { const q = 1 - lim((t - g.i - act) / Math.max(1, g.r * 0.75), 0, 1); a = 0.05 * p * q * q; x = 3.5 * p * q; sy = 1 - 0.02 * p * Math.sin(q * 3.1); v0 = 16; }
  } else if (e === 'quieto' || e === 'anda') { const s = Math.sin(v.t * 5.4); sy = 1 + s * 0.013; sx = 1 - s * 0.009; if (e === 'anda') { const at = vx < 0; a = at ? -0.055 : 0.05; if (at) sy -= 0.02; y = -Math.abs(Math.sin(v.paso * Math.PI * 2)) * (at ? 0.9 : 1.8); } }
  else if (e === 'corre' || e === 'dash') { a = 0.12; sx = 1.05; sy = 0.97; y = -Math.abs(Math.sin(v.paso * Math.PI * 2)) * 2.4; }
  else if (e === 'salto') { const q = lim(Math.abs(f.vy) / 1300, 0, 1); sy = 1 + 0.07 * q; sx = 1 - 0.05 * q; a = lim(vx / 14000, -0.06, 0.08); }
  if (pie) { a += tira * 0.11; x -= tira * 2.5; sy -= Math.abs(tira) * 0.022; if (M.gira > 0.02) { sx *= 1 - 0.3 * M.gira; sy *= 1 - 0.05 * M.gira; } }
  if (M.rec > 0.02 && e !== 'vuela') { const r = M.rec; a -= 0.19 * r; x -= 4 * r; sx *= 1 - 0.05 * r; sy *= 1 - 0.03 * r; if (golpeado) v0 = 200; }
  if (e === 'vuela') { sx *= 1.05; sy *= 0.97; }
  const q = 1 - Math.exp(-dt * v0); M.x += (x - M.x) * q; M.y += (y - M.y) * q; M.sx += (sx - M.sx) * q; M.sy += (sy - M.sy) * q; M.a += (a - M.a) * q;
  return { x: M.x * face, y: M.y, sx: M.sx, sy: M.sy, a: M.a * face };
}

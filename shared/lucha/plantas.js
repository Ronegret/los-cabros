// Escenarios de varias plantas: un golpe fuerte contra el borde tira a los dos a la planta de abajo y la pelea sigue allí.
// Va dentro del estado (s.pl: plantas que quedan por bajar, s.pi: en cuál se está, s.baja: la caída en marcha) para que online y al rebobinar todos vean lo mismo.
// Apagado hasta que se vea la caída en pantalla: las reglas están hechas y probadas. Para encenderlo: { terraza: 'santiago' }
export const PLANTAS = {}; // escenario de arriba: el de abajo
export const bajan = id => (PLANTAS[id] ? 1 : 0);
export const CAIDA = { sale: 8, borde: 44, golpes: [62, 82, 102], abajo: 120, choca: 134, cae: 146, fin: 152 }; // en tics
const DANO = [18, 18, 44], FUERZA = 380, ent = Math.trunc, V = CAIDA;
const quita = (r, q) => { q = Math.min(q, r.hp - 1); r.hp -= q; r.rojo = Math.max(r.hp, Math.min(r.rojo, r.hp + ent(q * 0.6))); return q; }; // la caída hace daño, pero nunca remata

// ¿Ha salido alguien despedido contra el borde?
export function borde(s, muro, ev) {
  if (!s.pl || s.baja || s.fase !== 'lucha') return false;
  for (const r of s.a) {
    const f = s.a[1 - r.i]; if (r.e !== 'vuela' || !r.cx || r.hs > 0 || r.hp <= 0 || f.hp <= 0 || Math.abs(r.x) < muro || Math.abs(r.vx) < FUERZA || Math.sign(r.vx) !== Math.sign(r.x) || ['vuela', 'tirado', 'preso', 'dano'].includes(f.e)) continue;
    const d = Math.sign(r.x); r.x = muro * d; s.baja = { p: f.i, d, t: 0, x: f.x, y: r.y, z: f.y, c: r.cx }; s.pl--; s.pr = []; s.cs = []; if (s.ay) s.ay = [null, null];
    for (const q of s.a) { q.vx = q.vy = q.hs = q.ob = 0; } r.m = null; r.f = -d; f.f = d; ev.push({ t: 'baja', p: f.i, q: r.i, x: r.x, y: Math.max(4000, r.y + 4500), f: d }); return true;
  }
  return false;
}
// Un tic de la caída. Los botones no cuentan: nadie puede caer mejor ni peor
export function cae(s, muro, ev) {
  const B = s.baja, d = B.d, f = s.a[B.p], r = s.a[1 - B.p], t = ++B.t, pon = (q, e, m = null) => { q.e = e; q.m = m; q.t = 0; }; f.t++; r.t++;
  if (t <= V.sale) return;
  if (t <= V.borde) { // uno sale por el borde y el otro corre y salta detrás
    const u = t - V.sale, w = V.borde - V.sale; r.e = 'vuela'; r.x = muro * d + ent(9000 * u / w) * d; r.y = Math.max(1, B.y + 520 * u - 15 * u * u); r.vy = 520 - 30 * u;
    if (t === 14) pon(f, 'corre'); if (t >= 14 && t < 28) f.x = B.x + ent((muro * d - B.x) * (t - 14) / 14); if (B.z && t < 28) f.y = ent(B.z * Math.max(0, 14 - u) / 14);
    if (t === 28) { pon(f, 'salto'); f.x = muro * d; f.sa = 0; } if (t >= 28) { const z = t - 28; f.x = muro * d + ent(5000 * z / 16) * d; f.y = 900 * z - 28 * z * z; f.vy = 900 - 56 * z; } return;
  }
  if (t < V.abajo) { // cayendo juntos: tres golpes por el camino
    r.e = 'vuela'; r.vy = -200; r.x = 3000 * d; r.y = 13000 + ((t * 37) % 7) * 20; r.f = -d; f.f = d; const n = V.golpes.indexOf(t), a = V.golpes.findIndex(g => t < g && t >= g - 8);
    if (a >= 0 && t === V.golpes[a] - 8) pon(f, 'golpe', ['a1', 'a2', 'a3'][a]); if (f.e !== 'golpe' || f.t > 17) pon(f, 'salto');
    f.vy = -300; f.x = -(a >= 0 || (n >= 0) ? 1300 : 3000) * d; f.y = 14500 - ((t * 29) % 5) * 20;
    if (n >= 0) { r.cx++; f.cd = r.cx; f.max = Math.max(f.max, r.cx); const q = n < 2 ? quita(r, DANO[n]) : 0; f.dt += q; ev.push({ t: 'encaida', p: f.i, q: r.i, x: 1800 * d, y: r.y + 4500, n, f: d }); } return;
  }
  if (t === V.abajo) { s.pi++; pon(r, 'vuela'); pon(f, 'salto'); f.sa = 0; ev.push({ t: 'abajo', p: f.i, q: r.i }); }
  const alto = (k, h, hasta) => { const w = hasta - V.abajo, u = Math.min(w, k); return h - ent(h * u * u / (w * w)); };
  r.x = 5000 * d; f.x = -7000 * d;
  if (t <= V.choca) { r.y = alto(t - V.abajo, 34000, V.choca); r.vy = -1500; }
  if (t === V.choca) { r.y = 0; r.vx = r.vy = 0; pon(r, 'tirado'); const q = quita(r, DANO[2]); f.dt += q; ev.push({ t: 'estampa', p: f.i, q: r.i, x: r.x, y: 0, d: q }); }
  if (t <= V.cae) { f.y = alto(t - V.abajo, 40000, V.cae); f.vy = -1200; }
  if (t === V.cae) { f.y = f.vy = 0; pon(f, 'aterriza'); f.st = 10; }
  if (t >= V.fin) { s.baja = null; for (const q of s.a) { q.vx = q.vy = 0; q.mu = q.su = 2; q.bA = q.bE = q.bK = q.bD = q.bJ = q.bB = 0; } r.t = 0; r.inv = 2; }
}

// El compañero de la máquina: sigue a la persona más cercana y pelea a su lado. También recorre la etapa entera en las pruebas (solo = va él delante).
import { BTN } from '../config.js';
import { ahora, baldosa, laser, tren, LASER, LUZ } from './decorado.js';
import { ayuda } from './retos.js';
import { ayudaSecreto } from './secretos.js';
import { piensaCalle } from './calle.js';
import { ESCOTE, LENGUA, lenguaAlta } from './metro-torre.js';
import { etapa, ENEMIGOS, vivo, zona, TIRO_E, prensa, PRENSA } from './motor.js';
export const mente = (n = 1) => ({ r: n * 7919 % 2147483647 || 1, k: 0, b: 0 });
const az = m => (m.r = (m.r * 16807) % 2147483647) / 2147483647;
export function piensaCabro(s, pid, m, solo = false) {
  const f = s.a.find(p => p.pid === pid); if (!f || !vivo(f) || s.fase !== 'juega') return 0; if (etapa(s.et).hondo) return piensaCalle(s, f, m, solo, { BICHOS: ENEMIGOS, vivo, zona, az }); let b = 0; const E = etapa(s.et), P = ahora(s), pulsa = k => { if (s.n % 5 < 3) b |= k; }, hacia = d => { b |= d > 0 ? BTN.R : BTN.L; };
  const caido = s.a.find(p => p.e === 'ko' && p.vi > 0 && p !== f && Math.abs(p.x - f.x) < 50000), otros = s.a.filter(p => p !== f && vivo(p)), lejos = otros.reduce((a, p) => (p.x > a ? p.x : a), 0) - f.x > 80000, gente = otros.filter(p => (m.gente || [s.a[0].pid]).includes(p.pid)), guia = solo ? null : (gente.length ? gente : otros).sort((x, y) => (lejos ? y.x - x.x : Math.abs(x.x - f.x) - Math.abs(y.x - f.x)))[0], cola = 7000 + s.a.indexOf(f) * 3200; // sigue a las personas, cada uno a su distancia; si la máquina sigue a la máquina, se quedan todos dando vueltas
  const L = s.en.filter(e => e.hp > 0 && !ENEMIGOS[e.k].quieto && Math.abs(e.x - f.x) < (e.z ? 90000 : 30000) && Math.abs(e.y - f.y) < (e.z ? 22000 : 9000) && (!guia || e.z || Math.abs(e.x - guia.x) < 42000)).sort((x, y) => Math.abs(x.x - f.x) - Math.abs(y.x - f.x)), e = L[0], hueco = d => !P.some(q => q.x0 * 100 <= f.x + d * 3400 && q.x1 * 100 >= f.x + d * 3400 && Math.abs(q.y * 100 - f.y) < 800);
  // Peligro cerca: rodar o saltar
  const onda = s.pr.find(p => !p.p && TIRO_E[p.k].suelo && Math.abs(p.x - f.x) < 7600 && Math.sign(f.x - p.x) === Math.sign(p.vx)), viene = s.en.find(q => q.e === 'ataca' && q.k === 'patinete' && Math.abs(q.x - f.x) < 9000) || s.en.find(q => ((q.e === 'embiste' || q.e === 'licua') && q.t > 38 || ['sandia', 'maleta', 'mochila', 'moneda'].includes(q.k) && q.e === 'ataca' && (f.x - q.x) * q.f > 0) && Math.abs(q.x - f.x) < 13000), cae = s.pr.find(p => !p.p && ['cartel', 'monedon'].includes(p.k) && Math.abs(p.x - f.x) < 4200);
  const pez = s.pr.find(p => !p.p && p.k === 'pez' && Math.abs(p.x - f.x) < 13000 && Math.sign(f.x - p.x) === Math.sign(p.vx)), bomba = s.en.find(q => q.k === 'bombona' && q.e === 'avisa' && q.hp > 0 && Math.abs(q.x - f.x) < 9500 && Math.abs(q.y - f.y) < 8000), frio = s.en.find(q => q.e === 'helada' && q.t < 102 && (f.x - q.x) * q.f > 0 && Math.abs(q.x - f.x) < 24000);
  // La torre: a escote, todos al círculo; la lengua y el recibo, agachado o de un salto; del dron se sale corriendo
  const cuenta = s.en.find(q => q.e === 'escote' && q.t > 8); if (cuenta) { const d = cuenta.st - f.x + ((pid % 3) - 1) * 2200; if (Math.abs(d) > 2200) { hacia(d); if (Math.abs(d) > 24000 && f.e !== 'corre') pulsa(BTN.DASH); if (hueco(Math.sign(d)) || !f.gr) b |= BTN.JUMP; } return b; }
  const len = s.en.find(q => q.e === 'lengua' && (f.x - q.x) * q.f > 0 && q.t % LENGUA.paso > LENGUA.sale - 9 && q.t % LENGUA.paso < LENGUA.sale + 9); if (len) { if (lenguaAlta(len)) { if (f.gr && f.e !== 'golpe') return BTN.D; } else { if (f.gr && len.t % LENGUA.paso > LENGUA.sale - 6) pulsa(BTN.JUMP); return b | (f.gr ? 0 : BTN.JUMP); } }
  if (f.gr && f.e !== 'golpe' && s.en.some(q => q.k === 'datafono' && q.hp > 0 && (q.e === 'avisa' && q.t > 24 || q.e === 'ataca' && q.t < 17) && (f.x - q.x) * q.f > 0 && Math.abs(q.x - f.x) < 19000)) return BTN.D;
  const dr = s.en.find(q => q.k === 'dron' && q.hp > 0 && (q.e === 'avisa' && q.t > 28 || q.e === 'ataca') && Math.abs(q.x - f.x) < 3600); if (dr && f.gr) { hacia(f.x - dr.x || 1); return b; }
  if (pez && f.gr && f.e !== 'golpe') return BTN.D;
  // La costa y la feria: lo que va alto, agachado; lo que va bajo, de un salto; del cangrejo y del calambre se sale andando o saltando
  const tiro = s.pr.find(p => !p.p && ['plato', 'lazo', 'disco', 'multa', 'nota', 'tarjeta'].includes(p.k) && Math.abs(p.x - f.x) < 10500 && Math.sign(f.x - p.x) === Math.sign(p.vx) && Math.abs(p.y - f.y) < 11000), cava = s.en.find(q => q.hp > 0 && (q.e === 'sale' || q.e === 'bajo' && q.t > 20) && Math.abs(q.x - f.x) < 4600), bum = s.en.find(q => q.hp > 0 && (q.k === 'altavoz' && (q.e === 'ataca' ? q.t < 60 && q.t % 26 > 12 || q.t < 2 : q.e === 'avisa' && q.t > 32) && Math.abs(q.x - f.x) < 10500 || q.e === 'coletazo' && (q.t > 32 && q.t < 46 || q.t > 66 && q.t < 80) && Math.abs(q.x - f.x) < 19000)), traga = s.en.find(q => q.e === 'aspira' && (f.x - q.x) * q.f > 0), J = s.en.find(q => q.e === 'pista' && q.t > 40);
  if (f.gr && f.e !== 'golpe') {
    if (tiro) { if (tiro.y - f.y > 5000) return BTN.D; pulsa(BTN.JUMP); return b; }
    if (cava) { hacia(f.x - cava.x || 1); return b; } if (bum) { pulsa(BTN.JUMP); return b | (s.n % 5 ? BTN.JUMP : 0); }
    if (traga && !f.ob) { hacia(traga.f); return b; } if (traga) { hacia(-traga.f); pulsa(BTN.ATK); return b; }
    const L = J ? { t: J.t - 40, x: zona(s)?.x0, n: 7, w: (zona(s)?.x1 - zona(s)?.x0) / 7 } : E.luces.map(l => ({ ...l, t: s.rj })).find(l => f.x / 100 > l.x && f.x / 100 < l.x + l.n * l.w && Math.abs(f.y / 100 - l.y) < 4);
    if (L && baldosa(L.t, Math.floor((f.x / 100 - L.x) / L.w)) === 1 && L.t % LUZ.turno > LUZ.pega - 12) { pulsa(BTN.JUMP); return b | BTN.JUMP; }
  } else if (!f.gr && bum) return b | BTN.JUMP;
  // El metro: del tren se salta (y se acaba en el techo); de lo que cuelga, agachado
  const via = E.hayTren && E.pisos.find(q => q.k === 'tren' && f.x > q.mv.a * 100 - 1500 && f.x < q.mv.b * 100 + 1500), T = via && tren(s, via);
  if (T && f.y < 7800 && (T.on || T.avisa && T.t > T.sale - 14)) { const q = T.on ? P[E.pisos.indexOf(via)] : null, r = q ? (f.x - (T.d > 0 ? q.ox + 420 : q.ox) * 100) * T.d : (f.x - (T.d > 0 ? via.mv.a : via.mv.b) * 100) * T.d + (T.sale - T.t) * 1400; if (r > -1000 && r < 21000) { if (!f.gr) return b | BTN.JUMP; if (f.e !== 'golpe') { pulsa(BTN.JUMP); return b | BTN.JUMP & (s.n % 5 ? -1 : 0); } } }
  const bajo = s.en.find(q => q.e === 'cuelga' && q.t > 34 && (f.x - q.x) * q.f > -3000 && Math.abs(q.x - f.x) < 17000); if (bajo && f.gr) return BTN.D;
  if (f.gr && E.vigas.some(q => q.x * 100 - f.x > -1700 && q.x * 100 - f.x < 5200) && f.y < 2000) return BTN.D;
  if (bomba && bomba.t > 14 && f.gr) { hacia(f.x - bomba.x || 1); pulsa(BTN.DASH); return b; }
  if (frio && f.gr) { hacia(frio.x - f.x); pulsa(Math.abs(frio.x - f.x) < 9000 ? BTN.JUMP : BTN.DASH); return b; }
  if ((onda || viene) && f.gr && f.e !== 'golpe') { pulsa(BTN.JUMP); return b | BTN.JUMP & (s.n % 4 ? 0 : -1); }
  if (!f.gr && (onda || viene)) { if (f.vy < 200 && viene) pulsa(BTN.JUMP); else b |= BTN.JUMP; return b; }
  if (cae) { hacia(f.x >= cae.x ? 1 : -1); return b; }
  const Zr = zona(s), A = Zr?.reto && s.ze < 0 && !(caido && !e) ? ayuda(s, Zr, f) : null, cercano = e && Math.abs(e.x - f.x) < 9000, poste = Zr?.reto && s.en.filter(q => ENEMIGOS[q.k].poste && q.hp > 0).sort((x, y) => Math.abs(x.x - f.x) - Math.abs(y.x - f.x))[0];
  const Q = solo || Zr || e || !gente.includes(guia) ? null : ayudaSecreto(s, f, guia); if (Q !== null) return Q;
  if (A && (A.ya || !cercano)) { // el encargo de la zona
    const d = A.x - f.x; if (f.ob && Zr.reto.k === 'camion') { hacia(d); return b; } if (Math.abs(d) > 1200) { hacia(d); if (A.y && Math.abs(d) < 12000 && f.gr) pulsa(BTN.JUMP); return b; }
    if (A.empuja) return b | BTN.R; if (A.coge) { pulsa(BTN.ATK); return b; } if (A.y) { return f.vy > 0 ? b | BTN.JUMP : b; } if (A.baila && !cercano) { pulsa(BTN.BURLA); return b; } if (A.baila) { if (Math.sign(e.x - f.x) !== f.f) hacia(e.x - f.x); pulsa(BTN.ATK); return b; }
  } else if (poste && !cercano) { const d = poste.x - f.x; if (Math.abs(d) > 4200) hacia(d); else if (Math.sign(d) !== f.f && Math.abs(d) > 300) hacia(d); if (poste.y > f.y + 4000) { if (Math.abs(d) < 9000 && (f.gr || f.vy < 100)) pulsa(BTN.JUMP); return b | (f.vy > 0 ? BTN.JUMP : 0); } if (Math.abs(d) < 5200) pulsa(BTN.ATK); return b; }
  if (caido && !e) { if (Math.abs(caido.x - f.x) > 2500) hacia(caido.x - f.x); }
  else if (e) {
    const dx = e.x - f.x, ad = Math.abs(dx), alto = e.y - f.y; if (f.ki >= 10000 && ad < 20000 && f.gr && (L.length > 2 || ENEMIGOS[e.k].grande)) { b |= BTN.U; if (Math.sign(dx) !== f.f) hacia(dx); pulsa(BTN.SPEC); return b; }
    if (ad > 5600 || Math.sign(dx) !== f.f) hacia(dx); if (ad < 6400 && alto < 9000) { if (s.n % 60 === 0) m.k = Math.floor(az(m) * 5); if (alto > 5000) b |= BTN.U; pulsa(m.k === 1 ? BTN.PATADA : m.k === 2 && f.ki > 4000 ? BTN.SPEC : BTN.ATK); } else if (ad < 9000 && alto > 7000 && f.gr) pulsa(BTN.JUMP); else if (!f.gr && ad < 7000) pulsa(BTN.ATK);
    if (e.e === 'avisa' && ad < 7000 && ENEMIGOS[e.k].grande && az(m) < 0.3) { b |= BTN.DASH | BTN.D; }
  } else { const meta = guia ? guia.x - guia.f * cola : 1e9, d = meta - f.x; if (guia && Math.abs(guia.x - f.x) < cola ? Math.abs(d) > 1200 : Math.abs(d) > 3600) hacia(d); if (guia && Math.abs(d) > 26000) { if (f.e !== 'corre') pulsa(BTN.DASH); } if (guia && guia.y > f.y + 5000 && f.gr && guia.gr) pulsa(BTN.JUMP); }
  // Barcas y norias: se salta cuando el siguiente piso está a mano; si no, se espera sin caerse
  if (f.gr && E.hayMv) { const v = b & BTN.R ? 1 : b & BTN.L ? -1 : 0, borde = q => (v > 0 ? q.x0 * 100 - f.x : f.x - q.x1 * 100), aqui = P.find(q => f.x >= q.x0 * 100 - 600 && f.x <= q.x1 * 100 + 600 && Math.abs(q.y * 100 - f.y) < 300);
    if (v && hueco(v) && !(f.y > 1000 && P.some(q => !q.mv && q.y * 100 < f.y - 800 && q.x0 * 100 <= f.x + v * 5000 && q.x1 * 100 >= f.x + v * 5000))) { const L = P.filter(q => q !== aqui && !(q.y > f.y / 100 + 175) && borde(q) > -1500 && borde(q) < 70000).sort((x, y) => borde(x) - borde(y)), q = L[0]; if (q && (q.mv || aqui?.mv)) { b &= ~(BTN.DASH | BTN.JUMP); if (borde(q) > 13500) b &= ~(BTN.R | BTN.L); else return b | BTN.JUMP; } } }
  else if (E.hayMv && f.vy < 0) { const v = b & BTN.R ? 1 : b & BTN.L ? -1 : 0, bajo = P.some(q => q.x0 * 100 <= f.x && q.x1 * 100 >= f.x && q.y * 100 <= f.y); if (bajo && v && P.some(q => q.mv && q.x0 * 100 + 1500 <= f.x && q.x1 * 100 - 1500 >= f.x && q.y * 100 <= f.y)) b &= ~(BTN.R | BTN.L); }
  const d = b & BTN.R ? 1 : b & BTN.L ? -1 : 0; const Z = zona(s); if (d && f.gr && hueco(d) && f.y < 1000 && !(Z && (f.x + d * 3400 < Z.x0 * 100 || f.x + d * 3400 > Z.x1 * 100))) b = d > 0 ? BTN.R | BTN.JUMP : BTN.L | BTN.JUMP; else if (!f.gr && f.y < 9000 && hueco(d) && f.vy > 0) b |= BTN.JUMP; else if (!f.gr && f.vy < -150 && !f.sa && hueco(0) && P.every(q => !(q.x0 * 100 <= f.x + d * 1500 && q.x1 * 100 >= f.x + d * 1500 && q.y * 100 <= f.y))) pulsa(BTN.JUMP);
  // Ante un láser: si no da tiempo a cruzar, se espera fuera
  { const v = b & BTN.R ? 1 : b & BTN.L ? -1 : 0; for (const q of E.laseres) { const r = (q.x * 100 - f.x) * v, { t } = laser(s, q); if (v && f.y < LASER.alto * 100 && r > -1700 && r < 7000 && t > LASER.on - 14 - (r + 1700) / 260) { b &= ~(BTN.R | BTN.L | BTN.JUMP | BTN.DASH); if (r < 3200) b |= (r < 0 ? v : -v) > 0 ? BTN.R : BTN.L; } } }
  // Ante una prensa espera a que haya caído
  const v = b & BTN.R ? 1 : b & BTN.L ? -1 : 0; if (v && f.gr) for (const q of E.prensas) { const r = (q.x * 100 - f.x) * v, w = PRENSA.ancho * 100; if (Math.abs(q.y * 100 - f.y) > 9000 || r < w || r > w + 5200) continue; const t = prensa(s, q).t; if (t > PRENSA.avisa - 62 && t < PRENSA.abajo + 2) { b &= ~(BTN.R | BTN.L | BTN.JUMP | BTN.DASH); const c = E.pisos.find(o => o.v && Math.abs(o.y * 100 - f.y) < 300 && f.x > o.x0 * 100 && f.x < o.x1 * 100); if (c && s.n % 3) b |= c.v > 0 ? BTN.L : BTN.R; } }
  return b;
}

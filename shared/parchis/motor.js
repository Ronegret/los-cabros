// Cabrochís: parchís corto con ataques y suerte. Solo lo ejecuta el servidor (o la sala local); la pantalla pinta lo que llega.
// Una ficha está en: -1 en casa; 0..largo-1 en la vuelta, contando desde la salida de su dueño; largo..largo+2 en su pasillo; largo+3 en la barra (meta).
export const FICHAS = 2, PASILLO = 3, TIEMPO = 900, CIERRE = [0, 0, 34, 28, 24, 20]; // TIEMPO: 15 s para decidir; después juega la máquina. CIERRE: tras unas 25 vueltas avisan de que cierra el bar; al acabar la siguiente gana quien más lejos haya llegado
export const carga = n => [0, 0, 3, 4, 5, 5][n]; // turnos que tarda en llenarse el ataque: cuantos más sois, más ataques caen
// Cada tramo del tablero, de una salida a la siguiente. s: salida, ?: suerte, m: mesa segura, r: rayo (carga el ataque)
const TRAMO = { 2: 's.?.r..m.?.r..', 3: 's.?m.r?m.', 4: 's.?m?rm', 5: 's?m?rm' };
export const largo = n => TRAMO[n].length * n;
export const casilla = (n, c) => TRAMO[n][c % TRAMO[n].length];
export const salida = (n, i) => i * TRAMO[n].length;
export const meta = n => largo(n) + PASILLO;
export const abs = (n, i, p) => (salida(n, i) + p) % largo(n); // casilla del tablero; solo si está en la vuelta

// Ataque de cada cabro: se lanza antes de tirar, contra una ficha rival que esté en la vuelta
// atras: retrocede n. duerme: pierde el turno. zona: retroceden ella y las que tenga cerca. roba: la tuya avanza lo que retrocede ella. vacia: retrocede y su dueño pierde la carga
const A = (obj, nombre, tipo, n, txt) => ({ obj, nombre, tipo, n, txt });
export const ATAQUES = {
  rodrigo: A('rodrigo_pesa', 'Pesazo', 'atras', 7, 'Una ficha retrocede {n} casillas'),
  isa: A('isa_gato_naranja', 'Gato volador', 'atras', 7, 'Una ficha retrocede {n} casillas'),
  jano: A('jano_raqueta', 'Raquetazo', 'atras', 7, 'Una ficha retrocede {n} casillas'),
  charles: A('charles_pausa', 'Pausa', 'duerme', 3, 'Retrocede {n} y su dueño pierde el turno'),
  peter: A('peter_jeringa', 'Anestesia', 'duerme', 3, 'Retrocede {n} y su dueño pierde el turno'),
  carreno: A('carreno_movil', 'Selfie con flash', 'duerme', 3, 'Retrocede {n} y su dueño pierde el turno'),
  migue: A('migue_guiro', 'Güirazo', 'zona', 5, 'Retroceden {n} esa ficha y las rivales que tenga cerca'),
  tono: A('tono_cochecito', 'Juguetes al suelo', 'zona', 5, 'Retroceden {n} esa ficha y las rivales que tenga cerca'),
  vegano: A('vegano_berenjena', 'Berenjenazo', 'roba', 4, 'Retrocede {n} y tu ficha más adelantada avanza {n}'),
  luis: A('luis_chupito_fuego', 'Chupito', 'roba', 4, 'Retrocede {n} y tu ficha más adelantada avanza {n}'),
  polonio: A('polonio_portatil', 'Hackeo', 'vacia', 5, 'Retrocede {n} y su dueño se queda sin ataque'),
  sammy: A('sammy_maracas', 'Salseo', 'vacia', 5, 'Retrocede {n} y su dueño se queda sin ataque'),
  marcial: A('marcial_billetera', 'Cartera vacía', 'vacia', 5, 'Retrocede {n} y su dueño se queda sin ataque'),
  luchin: A('luchin_micro', 'Podcast eterno', 'duerme', 3, 'Retrocede {n} y su dueño pierde el turno'),
};
export const ataque = c => ATAQUES[c] || A('cosa_botella', 'Botellazo', 'atras', 6, 'Una ficha retrocede 6 casillas');
// Con 4 o 5 cabros llueven más ataques: cada uno empuja una casilla menos
export const fuerza = (n, c) => ataque(c).n - (n > 3 ? 1 : 0), cuenta = (n, c) => ataque(c).txt.replaceAll('{n}', fuerza(n, c));
export const SUERTE = {
  corre: { t: '¡Te invitan! Avanzas 4', obj: 'sammy_jarra' }, otra: { t: '¡Otra ronda! Vuelves a tirar', obj: 'cosa_sorpresa' }, bocata: { t: 'Bocata: aguanta un golpe', obj: 'cosa_bocata' },
  rayo: { t: '¡Ataque cargado!', obj: 'charles_lata' }, empuja: { t: '¡Los rivales, 2 atrás!', obj: 'cabro_campana' }, resbala: { t: '¡Cáscara! Retrocedes 3', obj: 'cosa_cascara' }, resaca: { t: 'Resaca: pierdes un turno', obj: 'cosa_botella' },
};
const MAZO = ['corre', 'corre', 'otra', 'otra', 'bocata', 'bocata', 'rayo', 'rayo', 'empuja', 'resbala', 'resbala', 'resaca'];

// j: asientos { pid, c, f: posiciones, b: bocatas, k: carga, z: turnos perdidos, com, ata, fuera }. fase: tira, elige, pasa (se está viendo algo) y fin. d: decisión número d, para no hacer caso a pulsaciones viejas
export const crea = L => ({ n: L.length, t: 0, j: L.map(q => ({ pid: q.pid, c: q.c, f: Array(FICHAS).fill(0), b: Array(FICHAS).fill(0), k: 0, z: 0, com: 0, ata: 0, fuera: 0 })), de: -1, fase: 'pasa', d: 1, queda: 0, dado: 0, otra: 0, seis: 0, gan: null, atacado: 0, cierra: 0, vu: 0, sale: -1 });

export class Partida {
  constructor(L, azar = Math.random) { this.azar = azar; this.s = crea(L); this.ev = []; this.luego = [20, () => this.turno(Math.floor(azar() * L.length))]; }
  di(t, o = {}) { this.ev.push({ t, ...o }); this.cambia = true; }
  tras(n, f) { this.s.fase = 'pasa'; this.luego = [n, f]; this.cambia = true; }
  pide(fase) { this.s.fase = fase; this.s.d++; this.s.queda = TIEMPO; this.cambia = true; }
  get yo() { return this.s.j[this.s.de]; }
  paso() {
    const s = this.s; s.t++; if (s.fase === 'fin') return; const vivos = s.j.filter(q => !q.fuera);
    if (s.gan === null && vivos.length < 2) { s.gan = vivos[0]?.pid ?? 0; this.di('gana', { i: s.j.indexOf(vivos[0]) }); this.fin(); return; }
    if (this.luego) { if (--this.luego[0] <= 0) { const f = this.luego[1]; this.luego = null; f(); } return; }
    if (this.yo.fuera) { this.turno(); return; } s.queda--;
  }
  turno(i = this.s.de + 1) {
    const s = this.s; for (let k = 0; k < s.n; k++) if (s.j[(i + k) % s.n].fuera) continue; else { i = (i + k) % s.n; break; }
    if (s.sale < 0) s.sale = i; else if ((i - s.sale + s.n) % s.n <= (s.de - s.sale + s.n) % s.n) { // empieza otra vuelta
      if (s.cierra) { const L = s.j.map((q, k) => [q.fuera ? -1 : this.va(k), k]).sort((a, b) => b[0] - a[0]), g = s.j[L[0][1]]; s.gan = g.pid; this.di('cierre', { i: L[0][1] }); this.fin(); return; } if (++s.vu >= CIERRE[s.n]) { s.cierra = 1; this.di('ultima'); } }
    s.de = i; s.seis = 0; s.otra = 0; s.dado = 0; s.atacado = 0; const q = this.yo; if (q.z > 0) { q.z--; this.di('duerme', { i }); this.tras(80, () => this.turno()); return; }
    q.k = Math.min(carga(this.s.n), q.k + 1); this.di('turno', { i }); this.pide('tira');
  }
  va(i) { return this.s.j[i].f.reduce((t, p) => t + p + 1, 0); } // lo andado entre las dos fichas
  fin() { this.tras(170, () => { this.s.fase = 'fin'; this.cambia = true; }); }
  tira() {
    const s = this.s; if (s.fase !== 'tira') return; s.dado = 1 + Math.floor(this.azar() * 6); s.otra = 0; if (s.dado === 6 && s.seis < 2) { s.seis++; s.otra = 1; } this.di('dado', { i: s.de, d: s.dado });
    this.tras(62, () => { const L = this.puede(); if (!L.length) { this.sigue(); return; } if (L.length === 1 || L.every(f => this.yo.f[f] === this.yo.f[L[0]] && this.yo.b[f] === this.yo.b[L[0]])) this.mueve(L[0]); else this.pide('elige'); });
  }
  // Se sale de casa con un 5 o un 6; si no tienes ninguna ficha en juego, con cualquier número
  puede(i = this.s.de, d = this.s.dado) { const M = meta(this.s.n), q = this.s.j[i], nadie = !q.f.some(p => p >= 0 && p < M); return q.f.map((_, k) => k).filter(k => q.f[k] === -1 ? d >= 5 || nadie : q.f[k] < M); }
  destino(i, k, d) { const p = this.s.j[i].f[k]; return p < 0 ? 0 : Math.min(meta(this.s.n), p + d); }
  // Rivales en una casilla de la vuelta: [asiento, ficha]
  hay(c, menos) { const L = []; this.s.j.forEach((q, i) => { if (i !== menos && !q.fuera) q.f.forEach((p, k) => { if (p >= 0 && p < largo(this.s.n) && abs(this.s.n, i, p) === c) L.push([i, k]); }); }); return L; }
  mueve(k) { const s = this.s, i = s.de, de = this.yo.f[k], a = this.destino(i, k, s.dado); this.anda(i, k, a); this.tras(de < 0 ? 34 : 18 + (a - de) * 9, () => this.cae(i, k, true)); }
  anda(i, k, a) { const q = this.s.j[i], de = q.f[k]; if (a === de) return; q.f[k] = a; this.di('mueve', { i, k, de, a }); }
  atras(i, k, n) { const p = this.s.j[i].f[k]; this.anda(i, k, Math.max(0, p - n)); }
  sigue() { const s = this.s; if (s.otra && s.gan === null) { s.otra = 0; s.dado = 0; this.di('repite', { i: s.de }); this.pide('tira'); } else this.turno(); }
  cae(i, k, carta) {
    const s = this.s, n = s.n, q = s.j[i], p = q.f[k]; let espera = 14;
    if (p === meta(n)) { this.di('meta', { i, k }); s.otra = 1; if (q.f.every(v => v === p)) { s.gan = q.pid; this.di('gana', { i }); this.fin(); return; } this.tras(60, () => this.sigue()); return; }
    if (p >= largo(n)) { this.tras(espera, () => this.sigue()); return; }
    const c = abs(n, i, p), t = casilla(n, c), L = this.hay(c, i);
    if (L.length && (t !== 's' && t !== 'm' || p === 0)) for (const [a, f] of L) { const r = s.j[a]; if (r.b[f]) { r.b[f] = 0; this.di('aguanta', { i: a, k: f }); } else { const de = r.f[f]; r.f[f] = -1; q.com++; q.k = Math.min(carga(this.s.n), q.k + 1); s.otra = 1; this.di('come', { i, a, k: f, de }); } espera = 70; }
    if (!carta) { this.tras(espera, () => this.sigue()); return; }
    if (t === 'r') { q.k = Math.min(carga(this.s.n), q.k + 2); this.di('rayo', { i, k }); espera = Math.max(espera, 36); }
    if (t === '?') { this.tras(espera, () => this.suerte(i, k)); return; }
    this.tras(espera, () => this.sigue());
  }
  suerte(i, k) {
    const s = this.s, q = s.j[i], c = MAZO[Math.floor(this.azar() * MAZO.length)]; this.di('suerte', { i, k, c });
    this.tras(74, () => {
      if (c === 'corre') { const de = q.f[k], a = Math.min(meta(s.n), de + 4); this.anda(i, k, a); this.tras(18 + (a - de) * 9, () => this.cae(i, k, false)); return; }
      if (c === 'resbala') { this.atras(i, k, 3); this.tras(45, () => this.cae(i, k, false)); return; }
      if (c === 'otra') s.otra = 1; if (c === 'bocata') q.b[k] = 1; if (c === 'rayo') q.k = carga(s.n); if (c === 'resaca') { q.z++; s.otra = 0; }
      if (c === 'empuja') s.j.forEach((r, a) => { if (a !== i && !r.fuera) r.f.forEach((p, f) => { if (p > 0 && p < largo(s.n)) this.atras(a, f, 2); }); });
      this.tras(c === 'empuja' ? 50 : 8, () => this.sigue());
    });
  }
  blancos(i = this.s.de) { const L = []; this.s.j.forEach((q, a) => { if (a !== i && !q.fuera) q.f.forEach((p, k) => { if (p >= 0 && p < largo(this.s.n)) L.push([a, k]); }); }); return L; }
  ataca(a, k) {
    const s = this.s, i = s.de, q = this.yo; if (s.fase !== 'tira' || s.atacado || q.k < carga(s.n) || !this.blancos().some(l => l[0] === a && l[1] === k)) return; const A = ataque(q.c), r = s.j[a]; q.k = 0; q.ata++; s.atacado = 1; this.di('ataca', { i, a, k, c: q.c });
    this.tras(56, () => {
      const L = [[a, k]]; if (A.tipo === 'zona') { const c = abs(s.n, a, r.f[k]), W = largo(s.n); for (const [b, f] of this.blancos(i)) { const u = Math.abs(abs(s.n, b, s.j[b].f[f]) - c); if ((b !== a || f !== k) && Math.min(u, W - u) <= 3) L.push([b, f]); } }
      let dado = 0; for (const [b, f] of L) { const v = s.j[b]; if (v.b[f]) { v.b[f] = 0; this.di('aguanta', { i: b, k: f }); continue; } this.atras(b, f, fuerza(s.n, q.c)); dado = 1; }
      if (dado && A.tipo === 'duerme') { r.z = 1; this.di('dormido', { i: a }); } if (dado && A.tipo === 'vacia') r.k = 0;
      const mia = dado && A.tipo === 'roba' ? q.f.reduce((m, p, f) => (p >= 0 && p < largo(s.n) && (m < 0 || p > q.f[m]) ? f : m), -1) : -1; // avanza sin pasar del pasillo ni comer
      if (mia >= 0) this.anda(i, mia, Math.min(largo(s.n) + PASILLO - 1, q.f[mia] + fuerza(s.n, q.c))); this.tras(64, () => this.pide('tira'));
    });
  }
}
// La máquina: nivel 1 a 4. Devuelve ['T'], ['M', ficha] o ['A', asiento, ficha]
export function piensa(g, nivel = 2) {
  const s = g.s, n = s.n, i = s.de, W = largo(n), M = meta(n), q = s.j[i], az = g.azar, torpe = az() < [0, 0.45, 0.22, 0.06, 0][nivel];
  if (s.fase === 'tira') { if (q.k >= carga(n) && !s.atacado && !(nivel === 1 && torpe)) { const L = g.blancos().filter(([a, k]) => s.j[a].f[k] >= 4 && !s.j[a].b[k]).sort((a, b) => s.j[b[0]].f[b[1]] - s.j[a[0]].f[a[1]]); if (L.length) return ['A', ...(torpe ? L[Math.floor(az() * L.length)] : L[0])]; } return ['T']; }
  const L = g.puede(); if (torpe) return ['M', L[Math.floor(az() * L.length)]];
  const peligro = p => { if (p < 0 || p >= W) return 0; const c = abs(n, i, p), t = casilla(n, c); if (t === 's' || t === 'm') return 0; let r = 0; for (let d = 1; d < 7; d++) r += g.hay((c - d + W) % W, i).length; return r * (4 + p * 0.5); };
  const valor = k => { const de = q.f[k], a = g.destino(i, k, s.dado); let v = de < 0 ? 16 : a - de; if (a === M) return v + 45; if (a >= W) return v + 14 + peligro(de); const c = abs(n, i, a), t = casilla(n, c); if (t !== 's' && t !== 'm' || a === 0) for (const [b, f] of g.hay(c, i)) v += s.j[b].b[f] ? 2 : 22 + s.j[b].f[f]; return v + ({ '?': 3, r: 4, m: 6, s: 3 }[t] || 0) + peligro(de) - (q.b[k] ? 0 : peligro(a)); };
  return ['M', L.reduce((m, k) => (valor(k) > valor(m) ? k : m), L[0])];
}

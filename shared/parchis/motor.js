// Cabrochís: ludo de bar con un dado de diez caras (0 a 9; el 0 vale 10), monedas, ataques y suerte. Solo lo ejecuta el servidor (o la sala local); la pantalla pinta lo que llega.
// El tablero es la cruz del ludo: cuatro brazos (cinco si sois cinco) y 13 casillas de vuelta por brazo.
// Una ficha está en: -1 en casa; 0..vuelta-1 en el camino, contando desde la salida de su dueño; después, las cinco de su pasillo; y meta en la barra.
export const FICHAS = 4, PASILLO = 5, TIEMPO = 1200, CIERRE = [0, 0, 50, 42, 38, 32]; // TIEMPO: 20 s para decidir; después juega la máquina. CIERRE: vueltas tras las que avisan (el doble en la partida completa) de que cierra el bar; al acabar la siguiente gana quien más lejos haya llegado
export const carga = n => [0, 0, 5, 6, 8, 10][n]; // turnos que tarda en llenarse el ataque: cuantos más sois, más ataques caen
// Cada tablero reparte sus casillas a su manera; todos los brazos son iguales, para que ningún sitio tenga ventaja
export const TABLEROS = { mesa: 's..?..r.m.$..', terraza: 's.m.?..m.$.r.', playa: 's.r.$..rm..?.', club: 's?.?.$?.m?.r.' };
// s: salida, ?: suerte, m: escudo (nadie te come), r: rayo (carga el ataque), $: dos monedas
export const PRECIO = 3, TOPE = 9, vale = d => d || 10, SALE = d => d === 0 || d === 9; // PRECIO: lo que cuesta el dado bueno, del que solo salen 6, 7, 8, 9 y 0. Las monedas solo existen dentro de la partida
export const brazos = n => (n > 4 ? 5 : 4), largo = n => brazos(n) * 13, vuelta = n => largo(n) - 1, meta = n => vuelta(n) + PASILLO; // la casilla de justo antes de tu salida no se pisa: desde la punta del brazo se entra al pasillo
export const brazo = (n, i) => (n === 2 ? i * 2 : i), salida = (n, i) => brazo(n, i) * 13, casilla = (tb, c) => (TABLEROS[tb] || TABLEROS.mesa)[c % 13]; // con dos, uno frente al otro
export const abs = (n, i, p) => (salida(n, i) + p) % largo(n); // casilla del tablero; solo si está en el camino

// Ataque de cada cabro: se lanza antes de tirar, contra una ficha rival que esté en la vuelta
// atras: retrocede n. duerme: pierde el turno. zona: retroceden ella y las que tenga cerca. roba: la tuya avanza lo que retrocede ella. vacia: retrocede y su dueño pierde la carga
const A = (obj, nombre, tipo, n, txt) => ({ obj, nombre, tipo, n, txt });
export const ATAQUES = {
  rodrigo: A('rodrigo_pesa', 'Pesazo', 'atras', 8, 'Una ficha retrocede {n} casillas'),
  isa: A('isa_gato_naranja', 'Gato volador', 'atras', 8, 'Una ficha retrocede {n} casillas'),
  jano: A('jano_raqueta', 'Raquetazo', 'atras', 8, 'Una ficha retrocede {n} casillas'),
  charles: A('charles_pausa', 'Pausa', 'duerme', 4, 'Retrocede {n} y su dueño pierde el turno'),
  peter: A('peter_jeringa', 'Anestesia', 'duerme', 4, 'Retrocede {n} y su dueño pierde el turno'),
  carreno: A('carreno_movil', 'Selfie con flash', 'duerme', 4, 'Retrocede {n} y su dueño pierde el turno'),
  migue: A('migue_guiro', 'Güirazo', 'zona', 6, 'Retroceden {n} esa ficha y las rivales que tenga cerca'),
  tono: A('tono_cochecito', 'Juguetes al suelo', 'zona', 6, 'Retroceden {n} esa ficha y las rivales que tenga cerca'),
  vegano: A('vegano_berenjena', 'Berenjenazo', 'roba', 5, 'Retrocede {n} y tu ficha más adelantada avanza {n}'),
  luis: A('luis_chupito_fuego', 'Chupito', 'roba', 5, 'Retrocede {n} y tu ficha más adelantada avanza {n}'),
  polonio: A('polonio_portatil', 'Hackeo', 'vacia', 6, 'Retrocede {n} y su dueño se queda sin ataque'),
  sammy: A('sammy_maracas', 'Salseo', 'vacia', 6, 'Retrocede {n} y su dueño se queda sin ataque'),
  marcial: A('marcial_billetera', 'Cartera vacía', 'vacia', 6, 'Retrocede {n} y su dueño se queda sin ataque'),
  luchin: A('luchin_micro', 'Podcast eterno', 'duerme', 4, 'Retrocede {n} y su dueño pierde el turno'),
};
export const ataque = c => ATAQUES[c] || A('cosa_botella', 'Botellazo', 'atras', 8, 'Una ficha retrocede {n} casillas');
// Con 4 o 5 cabros llueven más ataques: cada uno empuja dos casillas menos
export const fuerza = (n, c) => ataque(c).n - (n > 3 ? 2 : 0), cuenta = (n, c) => ataque(c).txt.replaceAll('{n}', fuerza(n, c));
export const SUERTE = {
  corre: { t: '¡Te invitan! Avanzas 6', obj: 'rodrigo_lata' }, otra: { t: '¡Otra ronda! Vuelves a tirar', obj: 'cosa_sorpresa' }, bocata: { t: 'Bocata: aguanta un golpe', obj: 'cosa_bocata' },
  rayo: { t: '¡Ataque cargado!', obj: 'charles_lata' }, bote: { t: '¡Propina! 3 monedas', obj: 'sammy_jarra' }, empuja: { t: '¡Los rivales, 3 atrás!', obj: 'cabro_campana' }, resbala: { t: '¡Cáscara! Retrocedes 5', obj: 'cosa_cascara' }, resaca: { t: 'Resaca: pierdes un turno', obj: 'cosa_botella' },
};
const MAZO = ['corre', 'corre', 'otra', 'bote', 'bote', 'bocata', 'bocata', 'rayo', 'rayo', 'empuja', 'resbala', 'resbala', 'resaca'];

// tb: tablero. eq: por parejas (cuatro cabros, cada uno con el de enfrente; no se comen ni se atacan, y ganan con las fichas de los dos). me: cuántas de las cuatro fichas hay que meter para ganar. j: asientos { pid, c, f: posiciones, b: bocatas, k: carga, m: monedas, z: turnos perdidos, com, ata, fuera }. da: lo que marca el dado, de 0 a 9. fase: tira, elige, pasa (se está viendo algo) y fin. d: decisión número d, para no hacer caso a pulsaciones viejas
export const crea = (L, me = 2, { tb = 'mesa', eq = 0 } = {}, fi = FICHAS) => ({ n: L.length, me, tb, eq: eq && L.length === 4 ? 1 : 0, t: 0, j: L.map(q => ({ pid: q.pid, c: q.c, f: [0, 0, ...Array(fi - 2).fill(-1)], b: Array(fi).fill(0), k: 0, m: PRECIO, z: 0, com: 0, ata: 0, fuera: 0 })), de: -1, fase: 'pasa', d: 1, queda: 0, da: null, otra: 0, doble: 0, gan: null, atacado: 0, cierra: 0, vu: 0, sale: -1 });
// Fichas que puede mover ahora quien tiene el turno. Se sale de casa con un 0 o un 9; si no tienes ninguna ficha en juego, con cualquier número. La pantalla usa la misma cuenta
export function jugadas(s) { const M = meta(s.n), q = s.j[s.de], nadie = !q.f.some(p => p >= 0 && p < M), L = []; if (s.da !== null) q.f.forEach((p, k) => { if (p < 0 ? SALE(s.da) || nadie : p < M) L.push(k); }); return L; }
export const destino = (s, i, k) => { const p = s.j[i].f[k]; return p < 0 ? 0 : Math.min(meta(s.n), p + vale(s.da)); };

export const amigos = (s, a, b) => a === b || !!s.eq && (a - b) % 2 === 0; // del mismo bando
export const metidas = (s, i) => s.j.reduce((t, q, a) => t + (amigos(s, i, a) ? q.f.filter(p => p === meta(s.n)).length : 0), 0), faltan = s => s.me * (s.eq ? 2 : 1);

export class Partida {
  constructor(L, azar = Math.random, me = 2, o = {}) { this.azar = azar; this.s = crea(L, me, o); this.ev = []; this.luego = [20, () => this.turno(Math.floor(azar() * L.length))]; }
  di(t, o = {}) { this.ev.push({ t, ...o }); this.cambia = true; }
  tras(n, f) { this.s.fase = 'pasa'; this.luego = [n, f]; this.cambia = true; }
  pide(fase) { this.s.fase = fase; this.s.d++; this.s.queda = TIEMPO; this.cambia = true; }
  get yo() { return this.s.j[this.s.de]; }
  paso() {
    const s = this.s; s.t++; if (s.fase === 'fin') return; const vivos = s.j.filter(q => !q.fuera), bandos = s.eq ? new Set(vivos.map(q => s.j.indexOf(q) % 2)).size : vivos.length;
    if (s.gan === null && bandos < 2) { s.gan = vivos[0]?.pid ?? 0; this.di('gana', { i: s.j.indexOf(vivos[0]) }); this.fin(); return; }
    if (this.luego) { if (--this.luego[0] <= 0) { const f = this.luego[1]; this.luego = null; f(); } return; }
    if (this.yo.fuera) { this.turno(); return; } s.queda--;
  }
  turno(i = this.s.de + 1) {
    const s = this.s; for (let k = 0; k < s.n; k++) if (s.j[(i + k) % s.n].fuera) continue; else { i = (i + k) % s.n; break; }
    if (s.sale < 0) s.sale = i; else if ((i - s.sale + s.n) % s.n <= (s.de - s.sale + s.n) % s.n) { // empieza otra vuelta
      if (s.cierra) { const L = s.j.map((q, k) => [q.fuera ? -1 : s.j.reduce((t, _, a) => t + (amigos(s, a, k) ? this.va(a) : 0), 0) + this.va(k) / 1e4, k]).sort((a, b) => b[0] - a[0]), g = s.j[L[0][1]]; s.gan = g.pid; this.di('cierre', { i: L[0][1] }); this.fin(); return; } if (++s.vu >= CIERRE[s.n] * s.me / 2) { s.cierra = 1; this.di('ultima'); } }
    s.de = i; s.doble = 0; s.otra = 0; s.da = null; s.atacado = 0; const q = this.yo; if (q.z > 0) { q.z--; this.di('duerme', { i }); this.tras(80, () => this.turno()); return; }
    q.k = Math.min(carga(this.s.n), q.k + 1); if (s.vu) this.gana(i, 1); this.di('turno', { i }); this.pide('tira');
  }
  va(i) { return this.s.j[i].f.reduce((t, p) => t + p + 1, 0); } // lo andado entre todas sus fichas
  fin() { this.tras(170, () => { this.s.fase = 'fin'; this.cambia = true; }); }
  gana(i, n) { const q = this.s.j[i]; q.m = Math.min(TOPE, q.m + n); }
  // bueno: paga PRECIO monedas y el dado no baja de 6
  tira(bueno) {
    const s = this.s, q = this.yo; if (s.fase !== 'tira') return; bueno = !!bueno && q.m >= PRECIO; if (bueno) q.m -= PRECIO; s.da = bueno ? [6, 7, 8, 9, 0][Math.floor(this.azar() * 5)] : Math.floor(this.azar() * 10); s.otra = 0; if (s.da === 0 && s.doble < 2) { s.doble++; s.otra = 1; } this.di('dado', { i: s.de, d: s.da, bueno }); this.tras(84, () => this.resto());
  }
  // Si solo hay una jugada posible se hace sola; si no, se elige
  resto() {
    const s = this.s, q = this.yo; if (s.gan !== null) return; const L = jugadas(s); if (!L.length) { this.di('nada', { i: s.de }); this.tras(60, () => this.sigue()); return; }
    if (new Set(L.map(k => `${q.f[k]} ${q.b[k]}`)).size === 1) this.mueve(L[0]); else this.pide('elige');
  }
  // Rivales en una casilla de la vuelta: [asiento, ficha]
  hay(c, menos) { const L = []; this.s.j.forEach((q, i) => { if ((menos === undefined || !amigos(this.s, i, menos)) && !q.fuera) q.f.forEach((p, k) => { if (p >= 0 && p < vuelta(this.s.n) && abs(this.s.n, i, p) === c) L.push([i, k]); }); }); return L; }
  mueve(k) { const s = this.s, i = s.de, de = this.yo.f[k], a = destino(s, i, k); this.anda(i, k, a); this.tras(de < 0 ? 40 : 14 + (a - de) * 8, () => this.cae(i, k, true)); }
  anda(i, k, a) { const q = this.s.j[i], de = q.f[k]; if (a === de) return; q.f[k] = a; this.di('mueve', { i, k, de, a }); }
  atras(i, k, n) { const p = this.s.j[i].f[k]; this.anda(i, k, Math.max(0, p - n)); }
  sigue() { const s = this.s; if (s.otra && s.gan === null) { s.otra = 0; s.da = null; this.di('repite', { i: s.de }); this.pide('tira'); } else this.turno(); }
  cae(i, k, carta) {
    const s = this.s, n = s.n, q = s.j[i], p = q.f[k]; let espera = 10, comida = 0;
    if (p === meta(n)) { this.di('meta', { i, k }); s.otra = 1; if (metidas(s, i) >= faltan(s)) { s.gan = q.pid; this.di('gana', { i }); this.fin(); return; } this.tras(60, () => this.sigue()); return; }
    if (p >= vuelta(n)) { this.tras(espera, () => this.sigue()); return; }
    const c = abs(n, i, p), t = casilla(s.tb, c), L = this.hay(c, i);
    if (L.length && (t !== 's' && t !== 'm' || p === 0)) for (const [a, f] of L) { const r = s.j[a]; if (r.b[f]) { r.b[f] = 0; this.di('aguanta', { i: a, k: f }); } else { const de = r.f[f]; r.f[f] = -1; q.com++; q.k = Math.min(carga(this.s.n), q.k + 1); comida = 1; this.di('come', { i, a, k: f, de }); } espera = 70; }
    if (comida) { s.otra = 1; this.gana(i, 1); } // comer da otra tirada y una moneda
    if (!carta) { this.tras(espera, () => this.sigue()); return; }
    if (t === 'r') { q.k = Math.min(carga(this.s.n), q.k + 2); this.di('rayo', { i, k }); espera = Math.max(espera, 36); }
    if (t === '$') { this.gana(i, 2); this.di('moneda', { i, k }); espera = Math.max(espera, 36); }
    if (t === '?') { this.tras(espera, () => this.suerte(i, k)); return; }
    this.tras(espera, () => this.sigue());
  }
  suerte(i, k) {
    const s = this.s, q = s.j[i], c = MAZO[Math.floor(this.azar() * MAZO.length)]; this.di('suerte', { i, k, c });
    this.tras(74, () => {
      if (c === 'corre') { const de = q.f[k], a = Math.min(meta(s.n), de + 6); this.anda(i, k, a); this.tras(18 + (a - de) * 7, () => this.cae(i, k, false)); return; }
      if (c === 'resbala') { this.atras(i, k, 5); this.tras(45, () => this.cae(i, k, false)); return; }
      if (c === 'otra') s.otra = 1; if (c === 'bocata') q.b[k] = 1; if (c === 'bote') this.gana(i, 3); if (c === 'rayo') q.k = carga(s.n); if (c === 'resaca') { q.z++; }
      if (c === 'empuja') s.j.forEach((r, a) => { if (!amigos(s, a, i) && !r.fuera) r.f.forEach((p, f) => { if (p > 0 && p < vuelta(s.n)) this.atras(a, f, 3); }); });
      this.tras(c === 'empuja' ? 50 : 8, () => this.sigue());
    });
  }
  blancos(i = this.s.de) { const L = []; this.s.j.forEach((q, a) => { if (!amigos(this.s, a, i) && !q.fuera) q.f.forEach((p, k) => { if (p >= 0 && p < vuelta(this.s.n)) L.push([a, k]); }); }); return L; }
  ataca(a, k) {
    const s = this.s, i = s.de, q = this.yo; if (s.fase !== 'tira' || s.atacado || q.k < carga(s.n) || !this.blancos().some(l => l[0] === a && l[1] === k)) return; const A = ataque(q.c), r = s.j[a]; q.k = 0; q.ata++; s.atacado = 1; this.di('ataca', { i, a, k, c: q.c });
    this.tras(56, () => {
      const L = [[a, k]]; if (A.tipo === 'zona') { const c = abs(s.n, a, r.f[k]), W = largo(s.n); for (const [b, f] of this.blancos(i)) { const u = Math.abs(abs(s.n, b, s.j[b].f[f]) - c); if ((b !== a || f !== k) && Math.min(u, W - u) <= 3) L.push([b, f]); } }
      let dado = 0; for (const [b, f] of L) { const v = s.j[b]; if (v.b[f]) { v.b[f] = 0; this.di('aguanta', { i: b, k: f }); continue; } this.atras(b, f, fuerza(s.n, q.c)); dado = 1; }
      if (dado && A.tipo === 'duerme') { r.z = 1; this.di('dormido', { i: a }); } if (dado && A.tipo === 'vacia') r.k = 0;
      const mia = dado && A.tipo === 'roba' ? q.f.reduce((m, p, f) => (p >= 0 && p < vuelta(s.n) && (m < 0 || p > q.f[m]) ? f : m), -1) : -1; // avanza sin pasar del pasillo ni comer
      if (mia >= 0) this.anda(i, mia, Math.min(meta(s.n) - 1, q.f[mia] + fuerza(s.n, q.c))); this.tras(64, () => this.pide('tira'));
    });
  }
}
// La máquina: nivel 1 a 4. Devuelve ['T', dado bueno], ['M', ficha] o ['A', asiento, ficha]
export function piensa(g, nivel = 2) {
  const s = g.s, n = s.n, i = s.de, V = vuelta(n), W = largo(n), M = meta(n), q = s.j[i], az = g.azar, torpe = az() < [0, 0.45, 0.22, 0.06, 0][nivel];
  if (s.fase === 'tira') { if (q.k >= carga(n) && !s.atacado && !(nivel === 1 && torpe)) { const L = g.blancos().filter(([a, k]) => s.j[a].f[k] >= 6 && !s.j[a].b[k]).sort((a, b) => s.j[b[0]].f[b[1]] - s.j[a[0]].f[a[1]]); if (L.length) return ['A', ...(torpe ? L[Math.floor(az() * L.length)] : L[0])]; } return ['T', q.m >= PRECIO && !torpe && (q.f.some(p => p < 0) || q.m >= TOPE - 2) ? 1 : 0]; }
  const L = jugadas(s); if (torpe) return ['M', L[Math.floor(az() * L.length)]];
  const peligro = p => { if (p < 0 || p >= V) return 0; const c = abs(n, i, p), t = casilla(s.tb, c); if (t === 's' || t === 'm') return 0; let r = 0; for (let d = 1; d < 11; d++) r += g.hay((c - d + W) % W, i).length; return r * (3 + p * 0.3); };
  const valor = k => { const de = q.f[k], a = destino(s, i, k); let v = de < 0 ? 20 : a - de; if (a === M) return v + 40; if (a >= V) return v + (de < V ? 14 : 0) + peligro(de); const c = abs(n, i, a), t = casilla(s.tb, c); if (t !== 's' && t !== 'm' || a === 0) for (const [b, f] of g.hay(c, i)) v += s.j[b].b[f] ? 2 : 22 + s.j[b].f[f]; return v + ({ '?': 3, $: 4, r: 4, m: 6, s: 3 }[t] || 0) + peligro(de) - (q.b[k] ? 0 : peligro(a)); };
  return ['M', L.reduce((m, l) => (valor(l) > valor(m) ? l : m), L[0])];
}

// Quién se ve en la aventura: cabros (con todos sus dibujos o con sus poses sueltas), enemigos y jefe. Solo dibuja; las reglas están en shared/aventura.
import { CABROS, ENEMIGOS, debajo } from '../../../shared/aventura/motor.js';
import { ESCOTE, LENGUA, lenguaAlta } from '../../../shared/aventura/metro-torre.js';
import { assets } from '../assets.js';
import { ANIM } from '../lucha/anim.js';
import { Vista } from '../lucha/vista.js';
import { mueve } from '../lucha/movimiento.js';
import { HOJA, COSTA, FERIA, METRO, TORRE, CALLE, CALLE2, CRUCES, K, KP, CICLO, PASOS, MALOS, ORO, FUEGOS, ANDA, BANDA } from './hoja.js';
import { FICHAS as DE_BANDA } from '../../../shared/aventura/banda.js';

const t2 = t => t * 22, lim = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, k) => a + (b - a) * k, NADIE = { e: '', x: 1e9 };
export const POSES = ['idle', 'run1', 'run2', 'jump', 'attack', 'special', 'hurt', 'win'], JEFE = ['quieto', 'andar', 'aviso', 'ataque', 'especial', 'golpeado', 'cansado', 'derrotado'];
// Dónde cae el cuerpo de cada jefe en su dibujo (de 700), en el orden de JEFE: así no salta de lado al cambiar de postura
const EJE = { promesas: [340, 343, 340, 315, 332, 360, 350, 350], frigotron: [360, 343, 350, 305, 287, 385, 332, 350], gordzilla: [395, 385, 420, 332, 350, 367, 385, 350], batidora: [315, 343, 315, 315, 350, 350, 350, 350], revisor: [395, 385, 402, 367, 367, 350, 385, 350], dolorosa: [367, 350, 367, 298, 325, 350, 360, 330] };
export const dibujado = id => !!ANIM[id];
export function sombra(g) { return g.add.ellipse(0, 0, 60, 12, 0x120a10, 0.42).setDepth(16); }
// En la calle ancha todo lo que pisa el suelo se ordena por su línea: quien está más cerca de la pantalla tapa a los de atrás
export const capa = ho => 17 + ho / 2640;
const alto = f => (f.ho ? { ...f, y: f.y - f.ho } : f);
const pisa = (som, s, x, y, k, g) => { if (g !== undefined) { const d = lim((g - y) / 260, 0, 1); som.setVisible(true).setPosition(x, g - 1).setScale(k * (1 - d * 0.4), 1.25 * (1 - d * 0.4)).setAlpha(1 - d * 0.5); return; } const h = debajo(s, x * 100, -y * 100); if (h === null) { som.setVisible(false); return; } const d = lim((-y - h / 100) / 260, 0, 1); som.setVisible(true).setPosition(x, -h / 100 - 1).setScale(k * (1 - d * 0.5), 1 - d * 0.5).setAlpha(1 - d * 0.6); };
// Los avisos se dibujan una vez y luego son imágenes. Hacerlos con trazos en cada fotograma paraba el juego hasta un cuarto de segundo: el rectángulo redondeado, al nacer muy pequeño, se cruzaba consigo mismo y costaba muchísimo rellenarlo
export function sellos(g) {
  const hace = (k, w, h, f) => { if (g.textures.exists(k)) return; const t = g.textures.createCanvas(k, w, h), c = t.getContext(); f(c); t.refresh(); }, TINTA = '#1c0d10', ORO = '#ffcd46', bola = (c, x, y, r, q) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, caja = (c, x, y, w, h, r, q) => { c.fillStyle = q; c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); };
  hace('s_aviso', 64, 128, c => { caja(c, 12, 4, 40, 72, 16, TINTA); bola(c, 32, 98, 20, TINTA); caja(c, 21, 13, 22, 53, 10, ORO); bola(c, 32, 98, 11, ORO); }); hace('s_bola', 40, 40, c => { bola(c, 20, 20, 19, TINTA); bola(c, 20, 20, 12.8, ORO); }); hace('s_miga', 40, 40, c => { bola(c, 20, 20, 19, TINTA); bola(c, 20, 20, 13, '#ffffff'); });
}
// Estrellas de aturdido alrededor de la cabeza
function mareo(b, ve, x, y, t, r = 20) { if (!ve && !b.bolas) return; b.bolas ??= [0, 1, 2].map(() => b.g.add.image(0, 0, 's_bola').setScale(0.24).setDepth(27)); b.bolas.forEach((o, i) => { const a = t * 5 + i * 2.09; o.setVisible(ve).setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.32); }); }

// Lo que corrige el online no salta: se desliza, más deprisa cuanto más lejos y como mucho a 1.800 px por segundo. A partir de LEJOS ya es otro sitio y se pone de golpe
export const LEJOS = 420; const desliza = (x, y, dt) => { const l = Math.hypot(x, y); return l > 0.1 ? Math.min(1 - Math.exp(-dt * 11), dt * 1800 / l) : 1; };

// ---------- Cabro con todos sus dibujos ----------
export class Cabro extends Vista {
  constructor(g, i, id) { super(g, i, id); this.face = 1; this.som.setDepth(16); }
  salta(f) { this.offh = 0; this.h0 = this.h1 = (f.ho || 0) / 100; super.salta(alto(f)); }
  toma(f, corrige) {
    const h = (f.ho || 0) / 100; if (!corrige) { this.h0 = this.h1; this.h1 = h; super.toma(alto(f)); return; }
    const x = f.x / 100, y = -alto(f).y / 100, dx = this.b.x - x, dy = this.b.y - y, dh = this.h1 - h; this.off.x += dx; this.off.y += dy; this.offh = (this.offh || 0) + dh; this.a.x -= dx; this.a.y -= dy; this.h0 -= dh; this.b.x = x; this.b.y = y; this.h1 = h;
    if (Math.hypot(this.off.x, this.off.y) > LEJOS) this.off.x = this.off.y = this.offh = 0;
  }
  viene(s, f) { return s.en.some(e => (e.e === 'ataca' || e.e === 'avisa' || e.e === 'embiste') && Math.abs(e.x - f.x) < 11000 && Math.abs(e.y - f.y) < 9000) || s.pr.some(p => !p.p && !p.w && Math.abs(p.x - f.x) < 14000); }
  alerta() { return false; }
  rastro() {} // aquí la estela entre posturas la lleva suaviza(); la del duelo se quedaría pintada, porque la apaga su propio dibuja()
  dibuja(s, f, k, dt) {
    const m = desliza(this.off.x, this.off.y, dt), x0 = this.x; this.t += dt; this.off.x -= this.off.x * m; this.off.y -= this.off.y * m; this.offh = (this.offh || 0) * (1 - m);
    this.x = lerp(this.a.x, this.b.x, k) + this.off.x; this.y = lerp(this.a.y, this.b.y, k) + this.off.y; this.face = f.f; this.sq *= Math.exp(-dt * 13);
    const h = this.g.E.hondo ? lerp(this.h0, this.h1, k) + this.offh : 0, dh = h - (this.hv ?? h); this.hv = h; // subiendo o bajando por la calle, los pies también andan
    this.pose(s, f, Math.max(Math.abs(this.x - x0), Math.abs(dh) * 1.25)); /* en diagonal manda lo que avanza de lado: así el pie que apoya no resbala */ const T = f.hs > 0 && ['dano', 'vuela', 'guarda'].includes(f.e) ? (Math.floor(this.t * 60) % 2 ? 1 : -1) * Math.min(3.2, 1 + f.hs * 0.22) : 0;
    const M = this.suaviza(f, dt); this.im.setPosition(this.x + T + M.x, this.y + M.y).setRotation(M.a).setScale(this.k * this.gira * (1 + this.sq) * M.sx, this.k * (1 - this.sq) * M.sy); this.color(f, dt); pisa(this.som, s, this.x, this.y, f.e === 'tirado' || f.e === 'ko' ? 1.5 : 1, this.g.E.hondo ? h : undefined);
  }
  // De una postura a otra: la anterior se desvanece en unas centésimas, el giro pasa por el perfil y el cuerpo coge impulso y se estira (movimiento.js). Los golpes que recibe entran de golpe, para que duelan
  suaviza(f, dt) {
    const seco = ['dano', 'vuela', 'guarda'].includes(f.e), g0 = this.gira ?? this.face; this.gira = seco || Math.abs(g0 - this.face) < 0.02 ? this.face : lim(g0 + Math.sign(this.face - g0) * dt * 24, -1, 1); if (Math.abs(this.gira) < 0.3) this.gira = 0.3 * this.face;
    const M = mueve(this, f, f.e === 'golpe' ? CABROS[f.c].golpes[f.m] : null, this.face, dt);
    const c = f.e + f.m; if (c !== this.antes) { const A = this.antes; this.antes = c; if (A !== undefined && this.im0 && !seco && f.e !== 'rueda') { const o = this.eco ??= this.g.add.image(0, 0, this.im0[0]); o.setTexture(this.im0[0], this.im0[1]).setOrigin(this.im0[2], this.im0[3]); this.ecoT = 0.075; if (f.gr && f.e !== 'golpe') this.sq += 0.025; } }
    if (this.eco) { this.ecoT -= dt; const a = this.ecoT / 0.075; this.eco.setVisible(a > 0); if (a > 0) this.eco.setPosition(this.x, this.y).setRotation(M.a).setScale(this.k * this.gira, this.k).setAlpha(a * 0.75).setDepth(this.im.depth - 0.01); } const i = this.im; this.im0 = [i.texture.key, i.frame.name, i.originX, i.originY]; return M;
  }
  pose(s, f, d) {
    if (f.e === 'ko') { this.pon('tirado', 1); return; }
    if (f.e === 'golpe') { const g = CABROS[f.c].golpes[f.m]; if (f.m === 'super' && s.pausa > 0) { this.pon('carga', this.t / this.A.clips.carga.d * 1.6); return; } this.fase(f.sin && g.clip === 'pesazo' ? 'directo' : f.m === 'tira' && this.A.clips.tira ? 'tira' : g.clip, f.t, Math.max(1, g.i), Math.max(1, g.a), g.r, f.gr && !g.echa); return; }
    this.par = f.e === 'anda' && d < 0.05 ? (this.par || 0) + 1 : 0; // andando contra el borde de la calle o una pared: se queda en guardia, no a medio paso
    this.estado(s, this.par > 9 ? { ...f, e: 'quieto' } : f, NADIE, d);
  }
  color(f, dt) {
    if (this.jefe && this.luz > 0) { if (this.t < (this.blanco || 0)) this.luz = 0; else if (!this.tin || this.tin !== 1) { this.luz = Math.min(this.luz, 0.05); this.blanco = this.t + 0.4; } } // un jefe recibe tantos golpes seguidos que estaría siempre en blanco
    if (this.luz > 0) { this.luz -= dt; this.im.setTintFill(0xffffff); this.tin = 1; return; }
    const c = f.al === 5 ? (Math.floor(this.t * 8) % 2 ? 0x9fdcff : 0xc8ecff) : f.al === 4 && Math.floor(this.t * 6) % 2 ? 0xffa0a0 : f.al && Math.floor(this.t * 5) % 2 ? 0xd8ffc0 : f.rap > 0 && Math.floor(this.t * 12) % 2 ? 0xc8e4ff : 0xffffff; if (this.tin !== c) { this.tin = c; this.im.clearTint(); if (c !== 0xffffff) this.im.setTint(c); }
    this.im.setAlpha(f.e === 'ko' ? 0.75 : f.inv > 12 && !['golpe', 'rueda', 'victoria'].includes(f.e) && Math.floor(this.t * 14) % 2 ? 0.45 : 1);
  }
  quita() { this.im.destroy(); this.som.destroy(); this.eco?.destroy(); }
}

// ---------- Cabro con sus poses sueltas de cómic ----------
export class Suelto {
  constructor(g, i, id) { this.g = g; this.i = i; this.id = id; this.k = 100 / 440; this.som = sombra(g); this.im = g.add.image(0, 0, `p_${id}_idle`).setOrigin(0.5, 496 / 512).setDepth(20 + i * 0.1); this.a = { x: 0, y: 0 }; this.b = { x: 0, y: 0 }; this.off = { x: 0, y: 0 }; this.x = this.y = 0; this.face = 1; this.t = i * 0.4; this.paso = 0; this.luz = this.sq = 0; }
  ve(p) { const k = `p_${this.id}_${p}`; if (this.im.texture.key !== k) { this.im.setTexture(k).setOrigin(0.5, 496 / 512); this.sq += 0.05; } }
  pose(s, f, d) {
    let p = 'idle', r = 0, y = 0; const g = f.e === 'golpe' && CABROS[f.c].golpes[f.m], w = Math.sin(this.t * 4);
    if (g) { p = f.m === 'super' || /^e|lata|burla/.test(f.m) ? 'special' : f.t < g.i * 0.5 ? 'idle' : f.t < g.i + g.a + g.r * 0.7 ? 'attack' : 'idle'; r = f.t < g.i ? -0.16 : f.t < g.i + g.a + 4 ? 0.14 : 0; if (/^(k|a)\d/.test(f.m)) r += 0.25; if (/b\d|abajo|desliza/.test(f.m)) r = 0.4; }
    else switch (f.e) { case 'anda': case 'corre': case 'dash': this.paso += d / (f.e === 'anda' ? 34 : 46); p = Math.floor(this.paso) % 2 ? 'run1' : 'run2'; y = -Math.abs(Math.sin(this.paso * Math.PI)) * 3; r = f.e === 'anda' ? 0 : 0.12; break; case 'salto': p = 'jump'; r = f.sa && f.t < 18 ? f.t / 18 * 6.28 : lim(-f.vy / 9000, -0.2, 0.2); break; case 'rueda': p = 'jump'; r = f.t / 28 * 6.28; this.sq = 0.2; break; case 'atras': p = 'jump'; r = -0.2; break; case 'cubre': case 'guarda': this.sq = 0.16; break; case 'aterriza': this.sq = 0.08; break; case 'dano': p = 'hurt'; r = -0.15; break; case 'vuela': p = 'hurt'; r = -0.7; break; case 'tirado': case 'ko': p = 'hurt'; r = -1.45; y = -10; break; case 'levanta': p = 'hurt'; r = -1.45 * (1 - f.t / 17); break; case 'victoria': p = 'win'; y = -Math.abs(w) * 8; break; default: this.sq += (w * 0.012 - this.sq) * 0.2; }
    this.ve(p); this.r = r; this.dy = y;
  }
  dibuja(s, f, k, dt) { Cabro.prototype.dibuja.call(this, s, f, k, dt); const r0 = this.rs || 0, r = this.r * this.face; this.rs = Math.abs(r - r0) > 2 ? r : r0 + (r - r0) * (1 - Math.exp(-dt * 26)); this.im.setRotation(this.rs + this.im.rotation).setY(this.im.y + this.dy); }
}
Suelto.prototype.salta = function (f) { this.h0 = this.h1 = (f.ho || 0) / 100; Vista.prototype.salta.call(this, alto(f)); }; for (const m of ['color', 'quita', 'suaviza']) Suelto.prototype[m] = Cabro.prototype[m];

// ---------- Enemigos ----------
// Por dónde va a dar cada golpe de jefe en la calle ancha: [lo que tarda, medio ancho de la franja, hasta dónde llega, a los dos lados]
const MARCA = { embiste: [40, 26, 900], licua: [44, 26, 900], punetazo: [30, 26, 170], pica: [32, 26, 285], cajonazo: [32, 26, 260], helada: [42, 42, 215], aspira: [36, 50, 420], pez: [44, 20, 900], multas: [34, 20, 900], discos: [36, 20, 700], silbato: [42, 20, 460, 2], grito: [42, 20, 460, 2] }, CAE = { salton: 40, pisoton: 40, sello: 40 };
const AVISO = { embiste: 40, punetazo: 32, salton: 40, helada: 42, pez: 42, cubitos: 30, alioli: 34, coletazo: 40, aspira: 36, pisoton: 40, discos: 36, graves: 44, pista: 40, licua: 44, multas: 34, pica: 32, silbato: 42, cuelga: 30, cajonazo: 32, monedas: 34, sello: 40, carriles: 30, abanico: 40, corro: 42 }, GOLPE = { rico: 'rico_cansa' }, ZANCADA = { jamon: 17, portero: 19, sandia: 17, forzudo: 19, pulpo: 14, altavoz: 14, churro: 14, mochila: 17, senora: 12, musico: 12, corbata: 17, hucha: 17, datafono: 13, borracho: 15, barra: 15, bombo: 17, ladron: 21, rico: 15 }, CANSA = new Set([...Object.keys(PASOS), ...Object.keys(ANDA), 'paloma', 'patinete', 'jamon', 'portero', 'cangrejo', 'pulpo', 'medusa', 'sandia', 'churro', 'altavoz', 'forzudo', 'musico', 'mochila', 'datafono', 'corbata', 'hucha', 'dron', 'borracho', 'barra', 'bombo', 'ladron', 'rico']); // tics en que el jefe prepara el golpe
// Cada etapa trae su hoja: la común (cosas) y, si la tiene, la suya
const HOJAS = [['av_oro', ORO], ['av_cosas', HOJA], ['av_cosas3', COSTA], ['av_cosas4', FERIA], ['av_cosas5', METRO], ['av_cosas6', TORRE], ['av_cosas7', CALLE], ['av_cosas8', CALLE2], ['av_cosas9', CRUCES], ['av_fuegos', FUEGOS], ...[...Object.entries(MALOS), ...Object.entries(BANDA)].map(([k, H]) => [`av_${k}`, H])], DE = {}; for (const [t, H] of HOJAS) for (const n in H) DE[n] ??= [t, H[n]];
export function hojas(g) { for (const [t, H] of HOJAS) { if (!g.textures.exists(t)) continue; const T = g.textures.get(t); for (const n in H) if (!T.has(n)) T.add(n, 0, ...H[n].slice(0, 4)); } }
const VUELTA = [0, 0, 0, 0, 1, 2, 3, 5, 6, 7];
export const giro = t => `oro${VUELTA[Math.floor(t * 10) % 10]}`; // la moneda, dando vueltas: todas a la vez y nunca de canto
export const talla = n => (DE[n][0] === 'av_oro' ? 0.23 : DE[n][0] === 'av_fuegos' ? 1.1 : /cosas7|malos|banda/.test(DE[n][0]) ? 1 / KP : 1 / K); // los de la calle vienen pintados a otra resolución
export function cosa(g, n, x, y, d = 15, k = 1) { const i = g.add.image(x, y, DE[n][0], n); return pon(i, n).setDepth(d).setScale(k * talla(n)); }
// El borde de bordes.js para un trozo de hoja: dorado si se coge, rojo si hace daño. Misma escala que sin él
export function orla(i, col) {
  const g = i.scene, n = i.frame.name; if (!DE[n]) return i; const [t, h] = DE[n], k = `${n}|${col}`, M = Math.ceil(2.3 / talla(n));
  if (!g.textures.exists(k)) { const W = h[2] + M * 2, H = h[3] + M * 2, o = g.textures.get(t).getSourceImage(), s = document.createElement('canvas'); s.width = W; s.height = H; const q = s.getContext('2d'), trozo = (c, x, y) => c.drawImage(o, h[0], h[1], h[2], h[3], M + x, M + y, h[2], h[3]); for (let a = 0; a < 20; a++) trozo(q, Math.cos(a * Math.PI / 10) * M * 0.85, Math.sin(a * Math.PI / 10) * M * 0.85); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H); const T = g.textures.createCanvas(k, W, H), c = T.getContext(); c.drawImage(s, 0, 0); trozo(c, 0, 0); T.refresh(); }
  return i.setTexture(k).setOrigin((h[4] + M) / (h[2] + M * 2), (h[5] + M) / (h[3] + M * 2));
}
export function pon(i, n) { const [t, h] = DE[n]; return i.setTexture(t, n).setOrigin(h[4] / h[2], h[5] / h[3]); }
export class Bicho {
  constructor(g, e) {
    this.g = g; this.id = e.id; this.k = e.k; this.D = ENEMIGOS[e.k]; this.jefe = !!this.D.jefe; this.t = e.id * 0.37; this.som = sombra(g).setScale(this.D.an / 26); this.luz = this.sq = 0; this.fr = 0; this.paso = 0; this.hpv = 0; this.r = 0;
    this.im = this.jefe ? g.add.image(0, 0, `jefe_${e.k}_quieto`).setOrigin(0.5, 0.9) : cosa(g, this.D.poste ? 'megafono' : this.D.quieto ? g.barril : e.k + '_anda1', 0, 0); this.esc = this.jefe ? this.D.al / 560 : talla(this.im.frame.name); this.im.setDepth(this.D.quieto ? 14 : 18 + (e.id % 10) * 0.05); this.salta(e);
  }
  salta(e) { this.x0 = this.x1 = e.x / 100; this.y0 = this.y1 = (-e.y + (e.ho || 0)) / 100; this.h0 = this.h1 = (e.ho || 0) / 100; this.ox = this.oy = this.oh = 0; }
  toma(e, corrige) { const x = e.x / 100, y = (-e.y + (e.ho || 0)) / 100; const h = (e.ho || 0) / 100; if (corrige) { this.oh += this.h1 - h; this.h0 += h - this.h1; this.ox += this.x1 - x; this.oy += this.y1 - y; this.x0 += x - this.x1; this.y0 += y - this.y1; if (Math.hypot(this.ox, this.oy) > LEJOS) this.ox = this.oy = this.oh = 0; } else { this.x0 = this.x1; this.y0 = this.y1; this.h0 = this.h1; } this.h1 = h; this.x1 = x; this.y1 = y; }
  ve(n) { if (this.jefe) { if (n === 'quieto' && this.prepara) n = 'aviso'; const k = `jefe_${this.k}_${n}`; if (this.im.texture.key !== k) { this.im.setTexture(k); const h = this.im.height; this.im.setOrigin(EJE[this.k][JEFE.indexOf(n)] / 700, 1 - 70 / h); } } else if (this.im.frame.name !== n) pon(this.im, n); }
  dibuja(s, e, k, dt, G) {
    const m = desliza(this.ox, this.oy, dt), px = this.x || this.x1; this.t += dt; this.ox -= this.ox * m; this.oy -= this.oy * m; this.oh -= this.oh * m; this.x = lerp(this.x0, this.x1, k) + this.ox; this.y = lerp(this.y0, this.y1, k) + this.oy; this.sq *= Math.exp(-dt * 11); const hy = lerp(this.h0, this.h1, k) + this.oh, d = Math.max(Math.abs(this.x - px), Math.abs(hy - (this.hy ?? hy)) * 1.25); this.hy = hy; let r = 0, y = 0, q = this.sq, gx = 1;
    const o = this.jefe ? this.poseJefe(e, d) : this.D.poste ? this.posePoste(s, e) : this.D.quieto ? null : this.pose(e, d); if (o) { r = o[0] || 0; y = o[1] || 0; q += o[2] || 0; gx = o[3] ?? 1; }
    this.r = e.e === 'vuela' ? this.r + (Math.abs(e.vx) > 300 ? 9 : 3) * dt : r; const T = e.hs > 0 && e.e !== 'muere' ? (Math.floor(this.t * 60) % 2 ? 2 : -2) : 0, f = e.f, rueda = e.k === 'sandia' && e.e === 'ataca'; if (rueda) this.r = (this.rr = (this.rr || 0) + Math.abs(e.vx) / 100 * 60 / 36 * dt); const h = e.e === 'vuela' ? this.D.al * 0.45 : rueda ? 36 : 0, a = e.e === 'vuela' ? -this.r * f : (rueda ? this.rr : r) * f;
    // En el aire gira sobre su centro
    this.im.setPosition(this.x + T + Math.sin(a) * h, this.y + y - h + Math.cos(a) * h).setRotation(a).setScale(this.esc * f * gx * (1 + q), this.esc * (1 - q)).setAlpha(e.e === 'muere' ? (Math.floor(e.t / 3) % 2 ? 0.2 : 0.9) : 1);
    if (this.jefe && this.luz > 0) { if (this.t < (this.blanco || 0)) this.luz = 0; else if (!this.tin || this.tin !== 1) { this.luz = Math.min(this.luz, 0.05); this.blanco = this.t + 0.4; } } // un jefe recibe tantos golpes seguidos que estaría siempre en blanco
    if (this.luz > 0) { this.luz -= dt; this.im.setTintFill(0xffffff); this.tin = 1; } else { const c = (e.e === 'avisa' || e.e === 'carga' || (this.jefe && e.t < (AVISO[e.e] || 0))) && Math.floor(this.t * 14) % 2 ? 0xffb0a0 : 0xffffff; if (this.tin !== c) { this.tin = c; this.im.clearTint(); if (c !== 0xffffff) this.im.setTint(c); } }
    const hondo = this.g.E.hondo, S = hondo ? hy : 0; if (hondo) { this.im.setDepth(capa(S * 100) + (e.id % 10) * 0.002); pisa(this.som, s, this.x, this.y, this.D.an / 22, S); } else if (e.y < -500) this.som.setVisible(false); else { const g = debajo(s, e.x, e.y); this.som.setVisible(g !== null); if (g !== null) this.som.setPosition(this.x, -g / 100 - 1).setAlpha(lim(1 - (e.y - g) / 40000, 0.35, 1)); }
    if (this.jefe && hondo && e.hp > 0) this.marca(s, e, this.g.S);
    if (this.k === 'frigotron') { const on = e.e === 'helada' && e.t > 38 && e.t < 104; if (on) { const u = Math.min(1, (e.t - 38) / 12) * Math.min(1, (104 - e.t) / 8), z = 0.46 * (1 + Math.sin(this.t * 40) * 0.03); this.chorro ??= this.g.add.image(0, 0, 'jefe_frigotron_hielo').setOrigin(0.01, 0.5); this.chorro.setPosition(this.x + f * 25, this.y - 106).setScale(f * z * u, z * (0.6 + 0.6 * u)).setRotation(f * 0.1).setDepth(this.im.depth + 0.01); } this.chorro?.setVisible(on); }
    else if (e.e === 'helada' && e.t > 38 && e.t < 104) { const L = 215 * Math.min(1, (e.t - 38) / 12), X = this.x + e.f * 26, Y = this.y - 104; for (const [a, c, al] of [[1, 0x7fc0de, 0.3], [0.62, 0xdff5ff, 0.45]]) { G.fillStyle(c, al).beginPath().moveTo(X, Y - 10).lineTo(X, Y + 12); for (const [i, u, z] of [[0, 0.62, 104], [1, 0.96, 103], [2, 1, 80], [3, 0.97, 56], [4, 1, 34]]) G.lineTo(X + e.f * L * u * (0.55 + a * 0.45), Y + 4 + (z - 4) * (a < 1 ? 0.5 : 1) + (a < 1 ? 26 : 0) + (i ? Math.sin(t2(this.t) + i * 2) * 4 : 0)); G.closePath().fillPath(); } }
    if (e.e === 'aspira' && e.t > 34) for (let i = 0; i < 14; i++) { const u = 1 - (this.t * 1.7 + i * 0.37) % 1, X = this.x + e.f * (50 + u * 380), Y = this.y - 104 + Math.sin(i * 2.3) * 92 * u, L = 16 + 46 * u; G.lineStyle(i % 3 ? 2.4 : 4, 0xffffff, 0.75 * Math.sin(u * 3.1)).lineBetween(X, Y, X + e.f * L, Y + Math.sin(i * 2.3) * 92 * L / 380); }
    if (this.k === 'datafono') { const on = e.e === 'ataca' && e.t < 18; if (on) { this.recibo ??= cosa(this.g, 'lengua', 0, 0); pon(this.recibo, f > 0 ? 'lengua' : 'lengua2'); const u = e.t < 12 ? Math.min(1, (e.t + 1) / 4) : 1 - (e.t - 12) / 6; this.recibo.setDepth(this.im.depth + 0.01).setPosition(this.x + f * 14, this.y - 78).setScale(f * u * 166 / 470 / K, 0.9 / K); } this.recibo?.setVisible(on); }
    if (this.k === 'dron' || this.k === 'dolorosa') this.efectos(s, e, G);
    mareo(this, e.e === 'mareo' || e.e === 'cansado', this.x, this.y - this.D.al - 6, this.t, this.D.an * 0.9);
    // Aviso de ataque: exclamación clara antes de que llegue el golpe
    if (e.e === 'avisa' || e.e === 'carga') { this.sig ??= this.g.add.image(0, 0, 's_aviso').setOrigin(0.5, 0.92).setDepth(27); const z = Math.min(1, e.t / 5); this.sig.setVisible(true).setPosition(this.x, this.y - this.D.al - 6).setScale(0.3 * z * (1 + 0.35 * Math.max(0, 1 - Math.abs(e.t - 6) / 4))); } else this.sig?.setVisible(false);
    if (e.hp !== this.hp) { this.hpv = this.hp === undefined ? 0 : 2; this.hp = e.hp; } this.hpv -= dt; if (!this.jefe && (!this.D.quieto || this.D.poste) && this.hpv > 0 && e.hp > 0) { const w = this.D.an * 1.7, X = this.x - w / 2, Y = this.y - this.D.al - 8; G.fillStyle(0x1c0d10).fillRect(X - 1.6, Y - 1.6, w + 3.2, 6.2); G.fillStyle(0xe8542a).fillRect(X, Y, w * lim(e.hp / e.mx, 0, 1), 3); }
  }
  // Un golpe fuerte, o cualquiera mientras está cansado, se le nota en la cara
  duele(n) { if (this.t > (this.ay || 0) + 0.3 && (n > 1 || this.abierto)) this.ay = this.t + 0.13; }
  marca(s, e, G) {
    const Z = this.g.E.zonas[s.zo]; if (!Z) return; const p = Math.floor(this.t * 9) % 2, X = this.x, H = e.ho / 100, ROJO = 0xff2a2a, ORO = 0xffcd46, franja = (d, w, largo, u) => { const fin = lim(X + d * largo, Z.x0, Z.x1), a = Math.min(X, fin), L = Math.abs(fin - X), y0 = Math.max(0, H - w), y1 = Math.min(134, H + w); G.fillStyle(ROJO, p ? 0.3 : 0.17).fillRect(a, y0, L, y1 - y0); G.fillStyle(ROJO, 0.26).fillRect(d > 0 ? X : X - L * u, y0, L * u, y1 - y0); G.fillStyle(ORO, 0.8).fillRect(a, y0 - 1, L, 2.2).fillRect(a, y1 - 1, L, 2.2); };
    const redondo = (x, w, h, u) => { G.fillStyle(ROJO, p ? 0.3 : 0.17).fillEllipse(x, H, w, h); G.fillStyle(ROJO, 0.26).fillEllipse(x, H, w * u, h * u); G.lineStyle(2.4, ORO, 0.9).strokeEllipse(x, H, w, h); };
    const M = MARCA[e.e]; if (M && e.t < M[0]) { const u = e.t / M[0]; franja(e.f, M[1], M[2], u); if (M[3]) franja(-e.f, M[1], M[2], u); return; }
    if (CAE[e.e]) { const n = CAE[e.e]; if (e.t < n) { const q = s.a.find(a => a.pid === e.o); if (q) this.cae = lim(e.x / 100 + lim((q.x - e.x) / 100, -310, 310), Z.x0 + 40, Z.x1 - 40); } if (this.cae !== undefined && (e.t < n || !e.gr)) redondo(this.cae, 150, 54, Math.min(1, e.t / (n + 40))); return; }
    if (e.e === 'coletazo' && (e.t < 44 || e.hp < e.mx / 2 && e.t > 46 && e.t < 78)) { const u = e.t < 44 ? e.t / 44 : (e.t - 46) / 32; franja(1, 52, 175, u); franja(-1, 52, 175, u); return; } // la cola barre un rectángulo
    if (e.e === 'lengua') { const q = e.t % LENGUA.paso; if (q < LENGUA.sale) franja(e.f, 19, LENGUA.largo, q / LENGUA.sale); return; } // el ticket solo da en la línea de la jefa
    if (e.e === 'corro' && e.t < 44) { redondo(X, 240, 90, e.t / 44); return; }
    if (e.e === 'abanico' && e.t < 42) { const x = X + e.f * 40, L = Math.min(420, Math.abs((e.f > 0 ? Z.x1 : Z.x0) - x)), a = L * 0.45; G.fillStyle(ROJO, p ? 0.32 : 0.18).beginPath().moveTo(x, Math.max(0, H - 24)).lineTo(x + e.f * L, Math.max(0, H - a)).lineTo(x + e.f * L, Math.min(134, H + a)).lineTo(x, Math.min(134, H + 24)).closePath().fillPath(); }
  }
  // Los flaites y los pijos: cada estado tiene su dibujo. Sin caso aquí, van como los demás
  poseBanda(e, d) {
    const k = e.k, t = this.t, a = this.D.avisa, ti = Math.sin(t * 40) * 0.02;
    switch (e.e) {
      case 'avisa':
        if (k === 'petardos') { this.ve(e.u ? 'petardos_bengala' : e.t < a * 0.5 ? 'petardos_enciende' : 'petardos_avisa'); return [e.u ? 0 : -0.04, 0, ti]; }
        if (k === 'guardaespaldas') { this.ve(e.u ? 'guardaespaldas_avisa' : 'guardaespaldas_cargaaviso'); return [e.u ? -0.04 : 0.03, 0, ti]; }
        if (k === 'heredero') { this.ve('heredero_tiroaviso'); return [0, 0, ti]; }
        if (k === 'esquiador') { this.ve('esquiador_deslizaaviso'); return [-0.03, 0, ti]; }
        if (k === 'capitan') { this.ve(e.t < a * 0.55 ? 'capitan_agita' : 'capitan_avisa'); return [e.t < a * 0.55 ? Math.sin(t * 30) * 0.05 : 0, 0, ti]; }
        this.ve(`${k}_avisa`); return [k === 'cadena' ? 0 : -0.04, 0, ti];
      case 'ataca':
        if (k === 'maton') { const b = e.t > 14; this.ve(b ? 'maton_ataqueb' : 'maton_ataca'); const q = b ? e.t - 15 : e.t; return [0.03, 0, q < 5 ? 0.09 * (1 - q / 5) : 0]; }
        if (k === 'cadena') { this.ve(e.t < 12 ? 'cadena_ataca' : 'cadena_recoge'); return [0.02, 0, e.t < 4 ? 0.08 : 0]; }
        if (k === 'guardaespaldas') { this.ve('guardaespaldas_carga'); return [0.06, -Math.abs(Math.sin(e.t * 0.4)) * 4]; }
        if (k === 'petardos') { this.ve(e.t < 14 ? 'petardos_ataca' : 'petardos_risa'); return [e.t < 14 ? 0.05 : 0, 0, e.t < 14 ? 0 : Math.sin(t * 34) * 0.03]; }
        if (k === 'jefa') { const c = Math.abs(this.x1 - this.x0) > 1 && e.t < 57 && !(this.batea > t); if (c && this.g.ses.s.a.some(p => (p.x - e.x) * e.f > -1500 && (p.x - e.x) * e.f < 7000 && Math.abs(p.ho - e.ho) < 2600)) this.batea = t + 0.3; this.ve(this.batea > t ? (e.id + Math.floor(e.t / 20)) % 2 ? 'jefa_ataqueb' : 'jefa_ataca' : 'jefa_corre'); return [0.04, this.batea > t ? 0 : -Math.abs(Math.sin(e.t * 0.36)) * 5]; }
        if (k === 'cogotero') { this.ve(e.t < 13 ? 'cogotero_salto' : 'cogotero_ataca'); return [0.05, e.t < 13 ? -Math.sin(e.t / 13 * Math.PI) * 14 : 0]; }
        if (k === 'heredero') { const q = e.t < 34 ? e.t : e.t - 36; this.ve(q < 2 ? 'heredero_tiroaviso' : q < 7 ? 'heredero_tirogolpe' : q < 24 ? 'heredero_tiro' : 'heredero_tiroaviso'); return [0, 0, q > 1 && q < 7 ? 0.05 : 0]; }
        if (k === 'pituca') { this.ve(['pituca_giroa', 'pituca_girob', 'pituca_giroc', 'pituca_girob'][Math.floor(e.t / 4) % 4]); return [Math.sin(t * 9) * 0.05, 0, 0, Math.floor(e.t / 4) % 4 === 3 ? -1 : 1]; }
        if (k === 'esquiador') { this.ve('esquiador_desliza'); return [0.02, Math.sin(t * 40) * 0.8]; }
        if (k === 'capitan') { const q = e.t < 27 ? e.t : e.t - 26; this.ve(e.t > 46 ? 'capitan_derrama' : q < 4 ? 'capitan_avisa' : q < 16 ? 'capitan_ataca' : 'capitan_avisa'); return [0, 0, q > 3 && q < 9 ? 0.08 : 0]; }
        break;
      case 'cuelga': this.ve('cogotero_agarrado'); return [Math.sin(t * 14) * 0.05];
      case 'swing': this.ve(`${k}_ataca`); return [0.03, 0, e.t < 5 ? 0.09 * (1 - e.t / 5) : 0];
      case 'carga': this.ve('maton_fuerteaviso'); return [-0.05, 0, 0.03 + Math.sin(t * 50) * 0.025];
      case 'fuerte': this.ve('maton_fuerte'); return [0.05, 0, e.t < 6 ? -0.1 * (1 - e.t / 6) : 0];
      case 'gira': this.ve(e.t % 10 < 5 ? 'cadena_giroa' : 'cadena_girob'); return [0, 0, 0.02];
      case 'recoge': if (k === 'jefa' && e.t < 34) { this.ve('jefa_burla'); return [0, 0, Math.sin(t * 10) * 0.02]; } if (k === 'esquiador' && e.t < 22) { this.ve('esquiador_frena'); return [-0.05]; } if ((k === 'heredero' || k === 'capitan') && e.t < 30) { this.ve(`${k}_risa`); return [0, 0, Math.sin(t * 30) * 0.025]; }
        if (k === 'petardos' && e.t < 26) { this.ve('petardos_risa'); return [0, 0, Math.sin(t * 34) * 0.03]; } break;
      case 'tirado': this.ve(`${k}_caido`); return [0, 0, e.t < 8 ? -0.12 * (1 - e.t / 8) : 0];
      case 'mareo': if (k === 'cogotero' && e.t < 16) { this.ve('cogotero_cae'); return [-0.1]; } break;
      case 'levanta': this.ve(e.t < 7 ? `${k}_caido` : `${k}_cansa`); return [0, 0];
      case 'anda': if (k === 'guardaespaldas' && this.t < (this.tapa || 0)) { this.ve('guardaespaldas_cubierto'); return [-0.02, 0, 0]; } break;
      default:
    }
    return null;
  }
  pose(e, d) {
    const k = e.k, t = this.t; this.paso += d; if (DE_BANDA[k]) { const r = this.poseBanda(e, d); if (r) return r; }
    switch (e.e) {
      case 'bajo': this.ve('monton'); return [Math.sin(t * 30) * 0.05, 0, Math.sin(t * 22) * 0.08]; // el cangrejo, por debajo de la arena
      case 'sale': this.ve('monton'); return [Math.sin(t * 60) * 0.08, 0, -0.25 + Math.sin(t * 55) * 0.12];
      case 'avisa': this.ve(`${k}_avisa`); if (k === 'medusa') return [0, 0, Math.sin(t * 60) * 0.07]; if (k === 'hucha') return [0, 0, 0.04 + Math.sin(t * 50) * 0.03]; if (k === 'sandia') return [-e.t / 200, 0, Math.sin(t * 45) * 0.05]; return k === 'bombona' ? [Math.sin(t * 50) * 0.06, 0, e.t / 500 + Math.sin(t * (18 + e.t)) * 0.06] : [0, 0, Math.sin(t * 40) * 0.03];
      case 'ataca': if (k === 'forzudo') { const q = e.t % 40, da = q < 13; this.ve(da ? 'forzudo_ataca' : 'forzudo_avisa'); return [da ? 0.05 : -0.06, 0, q < 4 ? 0.09 : 0]; } if (k === 'peluche' && e.t > 11 && e.t < 21) { this.ve('peluche_avisa'); return [-0.05]; } this.ve(`${k}_ataca`); if (k === 'bombo') { const q = e.t % 30; this.ve(q > 3 && q < 16 ? 'bombo_ataca' : 'bombo_avisa'); return [0, 0, q > 3 && q < 9 ? 0.12 * (1 - (q - 3) / 6) : 0]; } if (k === 'altavoz') { const q = e.t % 26; return [0, 0, q < 7 ? 0.16 * (1 - q / 7) : 0]; } if (k === 'mochila') return [0, 0, 0.03, Math.cos(e.t * 0.3) > 0 ? 1 : -1]; if (k === 'musico') { if (e.t % 24 > 11) this.ve('musico_avisa'); return [Math.sin(t * 12) * 0.03, 0, Math.sin(t * 24) * 0.02]; } if (k === 'moneda') return [lim(-e.vy / 5000, -0.2, 0.2), 0, e.vy > 200 ? -0.06 : 0.04]; if (k === 'hucha') return [lim(-e.vy / 6000, -0.2, 0.25), 0, e.vy > 200 ? -0.08 : 0.06]; if (k === 'datafono') return [-0.04, 0, e.t < 4 ? 0.06 : 0]; if (k === 'dron') return [0, e.t < 6 ? -5 : 0, e.t < 6 ? 0.1 : 0]; if (k === 'maleta') return [e.t > 40 && e.t < 54 ? -0.18 : 0.04, Math.sin(t * 50) * 1.4]; if (k === 'senora') return [lim(-e.vy / 5000, -0.25, 0.25)]; if (k === 'medusa') return [Math.sin(t * 50) * 0.05, 0, Math.sin(t * 38) * 0.06]; if (k === 'peluche') return [e.t > 20 ? 0.16 : 0.08];
        return [k === 'paloma' ? lim(-e.vy / 2600, -0.5, 0.4) : 0, k === 'patinete' ? Math.sin(t * 60) * 1.2 : 0];
      // Los de la calle ancha
      case 'nausea': this.ve('borracho_nausea'); return [Math.sin(t * 9) * 0.07, 0, Math.sin(t * 38) * 0.05];
      case 'vomita': this.ve('borracho_vomita'); return [Math.sin(t * 40) * 0.03, 0, e.t < 8 ? 0.1 : Math.sin(t * 34) * 0.04];
      case 'huye': this.ve(`ladron_huye${Math.floor(this.paso / CICLO.huye * 8) % 8 + 1}`); return [0.04];
      case 'bolsazo': this.ve('senora_bolso'); return [e.t < 5 ? -0.12 : 0.1, 0, e.t > 4 && e.t < 9 ? 0.08 : 0];
      case 'tarjetas': this.ve(e.t % 16 > 1 && e.t % 16 < 11 ? 'corbata_ataca' : 'corbata_avisa'); return [0.03];
      case 'recoge': this.ve(k === 'paloma' ? this.ala() : GOLPE[k] || (CANSA.has(k) ? `${k}_cansa` : `${k}_dano`)); return [0, 0, CANSA.has(k) ? Math.sin(t * 9) * 0.03 : 0];
      case 'mareo': this.ve(CANSA.has(k) ? `${k}_cansa` : `${k}_dano`); return [Math.sin(t * 5) * 0.08];
      case 'dano': case 'vuela': case 'muere': this.ve(`${k}_dano`); return [e.e === 'dano' ? -0.12 : e.gr ? -1.4 : 0, 0];
      case 'tirado': this.ve(`${k}_dano`); return [-1.4, -this.D.an * 0.45];
      case 'levanta': this.ve(`${k}_dano`); return [-1.4 * (1 - e.t / 17), 0];
      default:
        if (k === 'paloma') { this.ve(this.ala()); return [lim(e.vx * e.f / 3600, -0.15, 0.2), Math.sin(t * 7) * 2]; }
        if (k === 'medusa') { const w = Math.sin(t * 5); this.ve(`medusa_anda${Math.floor(t * 5 / 6.283 * 4) % 4 + 1}`); return [lim(e.vx * e.f / 2400, -0.12, 0.2), w * 3, -w * 0.06]; }
        if (k === 'dron') { this.ve(Math.floor(t * 9) % 2 ? 'dron_anda1' : 'dron_anda2'); return [lim(e.vx * e.f / 2600, -0.2, 0.28), Math.sin(t * 6) * 2]; }
        if (k === 'patinete') { this.ve(Math.floor(this.paso / 7) % 2 ? 'patinete_anda2' : 'patinete_anda1'); return [0, Math.abs(e.vx) > 20 ? Math.sin(t * 30) * 0.8 : 0, Math.sin(t * 5) * 0.015]; }
        // Pintados: ocho dibujos por ciclo, atados a lo que avanza (hacia atrás si recula). Parado, los dos pies en el suelo
        if (PASOS[k]) { const [n, c, en] = PASOS[k]; this.pie = ((this.pie ?? e.id * 0.37) + (e.vx * e.f < -20 ? -d : d) / c) % 1; if (this.pie < 0) this.pie += 1; this.quedo = d > 0.02 ? 0 : (this.quedo || 0) + 1; this.ve(`${k}_anda${this.quedo > 8 ? (n === 4 ? 2 : 1) : (en ? en.findLastIndex(u => u <= this.pie) : Math.floor(this.pie * n) % n) + 1}`); return [0, 0, Math.sin(t * 4) * 0.012]; }
        if (ANDA[k]) { const [n, c, en] = ANDA[k]; this.pie = ((this.pie ?? e.id * 0.37) + (e.vx * e.f < -20 ? -d : d) / c) % 1; if (this.pie < 0) this.pie += 1; this.quedo = d > 0.02 ? 0 : (this.quedo || 0) + 1; this.ve(`${k}_anda${this.quedo > 8 ? 2 : en.findLastIndex(u => u <= this.pie) + 1}`); return [0, 0, Math.sin(t * 4) * 0.012]; }
        if (CICLO[k]) { const c = CICLO[k]; this.pie = ((this.pie ?? e.id * 0.37) + (e.vx * e.f < -20 ? -d : d) / c) % 1; if (this.pie < 0) this.pie += 1; this.quedo = d > 0.02 ? 0 : (this.quedo || 0) + 1; this.ve(`${k}_anda${this.quedo > 8 ? 2 : Math.floor(this.pie * 8) % 8 + 1}`); return [k === 'borracho' ? Math.sin(t * 3.1) * 0.05 : 0, 0, Math.sin(t * 4) * 0.012]; }
        { const p = Math.floor(this.paso / (ZANCADA[k] || 11)) % 2; this.ve(`${k}_anda${p + 1}`); const w = this.paso / (ZANCADA[k] || 11) * Math.PI; return [Math.sin(w) * (ZANCADA[k] ? 0.05 : 0.08), -Math.abs(Math.sin(w)) * 2.4, Math.sin(t * 4) * 0.015]; }
    }
  }
  // Lo que se ve de los ataques del dron y de La Dolorosa: por dónde va a dar, y el golpe
  efectos(s, e, G) {
    const X = this.x, Y = this.y, p = Math.floor(this.t * 12) % 2;
    if (this.k === 'dron') { if (e.e !== 'avisa' && e.e !== 'ataca') return; const h = debajo(s, e.x, e.y), y = this.g.E.hondo ? e.ho / 100 : h === null ? 60 : -h / 100, pega = e.e === 'ataca'; if (pega && e.t > 11) return; const w = pega ? 46 * (1 - e.t / 14) : e.t > this.D.avisa - 18 ? 5 : 2; if (pega) G.fillStyle(0xff9a2e, 0.55).fillRect(X - w / 2, Y, w, y - Y); G.fillStyle(pega ? 0xfff6c8 : 0xff3a2a, pega ? 1 : p ? 0.85 : 0.4).fillRect(X - w * (pega ? 0.28 : 0.5), Y, w * (pega ? 0.56 : 1), y - Y); G.fillStyle(0xff3a2a, pega ? 0.8 : p ? 0.6 : 0.3).fillEllipse(X, y - 1, 56, 11); return; }
    if (this.g.E.hondo) G = this.g.S; // en la calle ancha se pinta en el suelo, debajo de la gente
    const q = e.t % LENGUA.paso, on = e.e === 'lengua' && q >= LENGUA.sale - 2 && q < LENGUA.sale + 14; if (on) { const alta = lenguaAlta(e); this.papel ??= cosa(this.g, 'lengua', 0, 0, 21.8); pon(this.papel, e.f > 0 ? 'lengua' : 'lengua2'); const u = q < LENGUA.sale + 9 ? Math.min(1, (q - LENGUA.sale + 3) / 4) : 1 - (q - LENGUA.sale - 8) / 7; if (this.g.E.hondo) this.papel.setDepth(this.im.depth + 0.01); this.papel.setPosition(X + e.f * 16, Y - (alta ? 78 : 12)).setScale(e.f * u * (LENGUA.largo - 16) / 470 / K, 1.15 / K); } this.papel?.setVisible(on);
    if (e.e === 'lengua' && q < LENGUA.sale - 2) { const a = lenguaAlta(e), L = this.g.E.hondo ? 130 : LENGUA.largo; G.fillStyle(0xff3a2a, p ? 0.34 : 0.16).fillRect(e.f > 0 ? X : X - L, Y - (a ? 88 : 21), L, 18); } // a lo ancho, el largo se ve en el suelo (marca) y aquí solo la altura
    if (e.e === 'escote' && e.st) { const x = e.st / 100, u = Math.min(1, e.t / ESCOTE.dura), r = ESCOTE.radio * 2, H = this.g.E.hondo ? 92 : 30; G.fillStyle(0xffcd46, p ? 0.34 : 0.24).fillEllipse(x, Y + 1, r, H); G.fillStyle(0xff7a2a, 0.55).fillEllipse(x, Y + 1, r * u, H * u); G.lineStyle(4, 0x1c0d10).strokeEllipse(x, Y + 1, r + 3, H + 2); G.lineStyle(2.6, 0xfff6c8).strokeEllipse(x, Y + 1, r, H); for (const d of [-1, 1]) G.fillStyle(0xffcd46, 0.22 * (1 - u) + 0.08).fillRect(x + d * ESCOTE.radio - 3, Y - 150, 6, 150); }
  }
  posePoste(s, e) { const t = (s.rj + e.id * 70) % 210; this.ve(t < 26 ? 'megafono2' : 'megafono'); return [t > 165 ? Math.sin(this.t * 50) * 0.05 : 0, 0, t > 165 ? (t - 165) / 380 : t < 12 ? -0.12 : 0]; }
  ala() { return Math.floor(this.t * 9) % 2 ? 'paloma_anda1' : 'paloma_anda2'; }
  poseJefe(e, d) {
    const t = this.t; this.paso += d / 30 * Math.PI; this.prepara = e.t < (AVISO[e.e] || 0); this.abierto = e.e === 'cansado' || e.e === 'mareo'; if (t < (this.ay || 0) && e.hp > 0 && (this.abierto || e.e === 'anda')) { this.ve('golpeado'); return [-0.05]; }
    switch (e.e) {
      case 'papeles': this.ve(e.t < 24 || (e.t - 31) % 17 > 9 ? 'quieto' : 'ataque'); return [e.t < 24 ? -0.08 : 0.05];
      case 'embiste': this.ve(e.t < 40 ? 'quieto' : 'ataque'); return e.t < 40 ? [-0.2, 0, 0.05 + Math.sin(t * 50) * 0.03] : [0.22, -Math.abs(Math.sin(this.paso)) * 6];
      case 'carteles': case 'asesores': this.ve('especial'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      case 'grito': this.ve('especial'); return [(e.t % 34) > 24 ? -0.1 : 0.06, 0, (e.t - 42) % 34 < 6 ? 0.06 : 0];
      case 'cubitos': this.ve(e.t > 30 && (e.t - 31) % 13 < 8 ? 'especial' : 'quieto'); return [e.t < 30 ? -0.12 : -0.05, 0, e.t > 30 && (e.t - 31) % 13 < 4 ? 0.05 : 0];
      case 'pez': this.ve(e.t > 42 && (e.t - 44) % 30 < 18 ? 'especial' : 'quieto'); return [e.t < 42 ? -0.14 : 0.05, 0, e.t < 42 ? Math.sin(t * 40) * 0.02 : 0];
      case 'punetazo': this.ve(e.t < 30 ? 'quieto' : 'ataque'); return e.t < 30 ? [-0.18, 0, 0.04] : [0.14, 0, -0.02];
      case 'salton': this.ve(e.t < 40 ? 'aviso' : 'ataque'); return e.t < 40 ? [0, 0, 0.1 + Math.sin(t * 50) * 0.02] : [lim(-e.vy / 9000, -0.15, 0.15), 0, -0.06];
      case 'helada': this.ve(e.t < 36 ? 'quieto' : 'especial'); return [e.t < 36 ? -0.14 : 0.08, 0, Math.sin(t * 45) * 0.025];
      case 'pedido': this.ve('especial'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      // Los de la calle ancha
      case 'carriles': this.ve(this.k === 'dolorosa' ? 'ataque' : 'aviso'); return [0, -Math.abs(Math.sin(t * 7)) * 4, (e.t - 30) % 118 < 12 && e.t > 29 ? 0.06 : 0];
      case 'abanico': this.ve(e.t > 40 && (e.t - 42) % 44 < 20 ? 'especial' : 'quieto'); return [e.t < 40 ? -0.14 : 0.05, 0, e.t < 40 ? Math.sin(t * 40) * 0.02 : 0];
      case 'corro': { const q = e.t < 44 ? 9 : (e.t - 44) % 40; this.ve('especial'); return [Math.sin(t * 8) * 0.05, 0, q < 9 ? 0.1 * (1 - q / 9) : 0]; }
      // Gordzilla
      case 'alioli': this.ve(e.t > 30 && (e.t - 31) % 18 < 11 ? 'especial' : 'quieto'); return [e.t < 30 ? -0.14 : 0.04, 0, e.t > 30 && (e.t - 35) % 18 < 4 ? 0.05 : 0];
      case 'coletazo': { const q = [44, 78].map(n => (e.t - n + 9) / 16).find(v => v > 0 && v < 1); this.ve(q ? 'ataque' : 'quieto'); const w = Math.cos((q || 0) * 6.283); return q ? [0, 0, 0.04, (w < 0 ? -1 : 1) * Math.max(0.3, Math.abs(w))] : [e.t < 36 ? -0.16 : 0, 0, e.t < 36 ? 0.09 : 0]; }
      case 'aspira': this.ve('aviso'); return e.t < 36 ? [-0.1, 0, 0.03] : [0.1, 0, Math.sin(t * 36) * 0.02];
      case 'mordisco': this.ve('andar'); return [0.2, 0, -0.03]; case 'ronda': case 'publico': this.ve(e.e === 'ronda' ? 'aviso' : 'especial'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      case 'pisoton': this.ve('aviso'); return e.t < 40 ? [0, 0, 0.1 + Math.sin(t * 50) * 0.02] : [lim(-e.vy / 9000, -0.15, 0.15), 0, -0.06];
      // DJ Batidora
      case 'discos': this.ve(e.t > 34 && (e.t - 36) % 34 < 16 && (e.t - 36) / 34 < e.n + 0.1 ? 'ataque' : 'quieto'); return [e.t < 34 ? -0.12 : 0.04, 0, 0];
      case 'graves': { const q = e.t < 44 ? 9 : (e.t - 44) % 46; this.ve('especial'); return [0, 0, e.t < 44 ? Math.sin(t * 40) * 0.02 : q < 9 ? 0.1 * (1 - q / 9) : 0]; }
      case 'pista': this.ve('especial'); return [Math.sin(t * 9) * 0.06, -Math.abs(Math.sin(t * 9)) * 5, 0];
      case 'licua': this.ve(e.t < 44 ? 'aviso' : 'ataque'); return e.t < 44 ? [Math.sin(t * 60) * 0.05, 0, 0.05] : [0.1 + Math.sin(t * 50) * 0.05, 0, 0.02, Math.cos(t * 26) > 0 ? 1 : -1];
      // El Revisor
      case 'multas': this.ve(e.t > 32 && (e.t - 34) % 20 < 11 ? 'especial' : 'quieto'); return [e.t < 32 ? -0.14 : 0.05, 0, e.t > 32 && (e.t - 34) % 20 < 4 ? 0.05 : 0];
      case 'pica': this.ve(e.t < 32 ? 'quieto' : 'ataque'); return e.t < 32 ? [-0.2, 0, 0.05 + Math.sin(t * 50) * 0.02] : [0.14, 0, -0.03];
      case 'silbato': { const q = e.t < 42 ? 9 : (e.t - 42) % 40; this.ve('especial'); return [e.t < 42 ? -0.1 : 0.04, 0, e.t < 42 ? e.t / 500 + Math.sin(t * 40) * 0.015 : q < 9 ? -0.09 * (1 - q / 9) : 0]; }
      case 'cuelga': this.ve(e.t < 30 ? 'quieto' : 'especial'); return e.t < 30 ? [0, 0, 0.09] : [e.t < 44 ? 0 : Math.sin(t * 9) * 0.07, 0, -0.03]; // el brazo en alto llega a la barra
      case 'esquiva': this.ve('especial'); return [Math.sin(t * 6) * 0.08, 0, -0.04]; case 'plantilla': this.ve('especial'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      // La Dolorosa
      case 'lengua': { const q = e.t % LENGUA.paso; this.ve(q > 5 && q < LENGUA.sale + 13 ? 'aviso' : 'quieto'); return q < LENGUA.sale ? [-0.12 * Math.min(1, q / 10), 0, q > LENGUA.sale - 10 ? 0.05 : 0] : [0.08, 0, -0.02]; }
      case 'cajonazo': this.ve(e.t < 32 ? 'quieto' : 'ataque'); return e.t < 32 ? [-0.2, 0, 0.05 + Math.sin(t * 50) * 0.02] : [0.14, 0, -0.03];
      case 'monedas': this.ve('ataque'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0]; case 'cobradores': this.ve('especial'); return [0, -Math.abs(Math.sin(t * 9)) * 3, 0];
      case 'sello': this.ve('aviso'); return e.t < 40 ? [0, 0, 0.1 + Math.sin(t * 50) * 0.02] : [lim(-e.vy / 9000, -0.15, 0.15), 0, -0.05];
      case 'escote': this.ve('especial'); return [Math.sin(t * 5) * 0.05, 0, Math.sin(t * 10) * 0.015];
      case 'cansado': case 'mareo': this.ve('cansado'); return [Math.sin(t * 4) * 0.05, 0, 0.05 + Math.sin(t * 8) * 0.02];
      case 'vuela': case 'dano': this.ve('golpeado'); return [-0.08]; case 'tirado': case 'muere': this.ve('derrotado'); return [0];
      case 'entra': this.ve(e.t > 40 ? 'especial' : 'quieto'); return [0, 0, Math.sin(t * 3) * 0.01];
      default: { const z = d > 0.05 ? (this.anda = Math.min(1, (this.anda || 0) + 0.12)) : (this.anda = 0), w = Math.abs(Math.sin(this.paso * 0.55)); this.ve(z > 0.3 && w > 0.42 ? 'andar' : 'quieto'); return [z * 0.03, -(1 - w) * 4 * z, Math.sin(t * 3) * 0.008]; }
    }
  }
  quita() { this.im.destroy(); this.som.destroy(); this.sig?.destroy(); this.papel?.destroy(); this.recibo?.destroy(); this.chorro?.destroy(); this.bolas?.forEach(o => o.destroy()); }
}

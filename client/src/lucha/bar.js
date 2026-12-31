// Escenarios del duelo: todos con las mismas capas y medidas. El público bota y anima con los golpes fuertes, y lo que cuelga (jamones, farolillos) se balancea. Dibujos: arte/bar.py, arte/escenarios/
import { assets } from '../assets.js';
import { Ciudad, preload as cargaCiudad } from './ciudad.js';
const K = 100 / 230, PIES = 1587, CAPAS = ['fondo', 'publico-1', 'publico-2', 'barra', 'suelo', 'jamon-a', 'jamon-b', 'jamon-c', 'primer'], calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
// sy: donde empieza el suelo alargado (scripts/suelo-alto.py). suelo y cielo: color que sigue más allá del dibujo. Los demás son tintes para que los luchadores destaquen; foco: luz a sus pies
// capas (si las hay): altura en la lámina, cuánto acompaña a la cámara (más, más lejos) y orden. fy: altura del fondo cuando es solo una franja
const LUGAR = {
  bar: { sy: 1777, suelo: 0x2e2623, cielo: 0x2c2125, fondo: [0xc4bcd6, 0xd8ccd6], quieto: 0x968dae, fiesta: 0xb0a4bc, barra: 0xe4dcec, primer: 0x5a4c60, cuelga: 0xa698b4, foco: '255,206,132' },
  playa: { sy: 1826, suelo: 0x231919, cielo: 0x493474, fondo: [0xb4a8cc, 0xe0ccd4], quieto: 0xc4b4cc, fiesta: 0xdccce0, barra: 0xb8a8bc, primer: 0xffffff, cuelga: 0xd8c8d8, foco: '255,196,120' },
  feria: { sy: 1805, suelo: 0x2c2132, cielo: 0x15143e, fondo: [0xd8d0f0, 0xc8bcd8], quieto: 0xe0d8f0, fiesta: 0xffffff, barra: 0xbcb0cc, primer: 0xffffff, cuelga: 0xd8d0e4, foco: '255,214,150' },
  club: { sy: 1826, suelo: 0x1a1125, cielo: 0x0b0f3a, fondo: [0xd8d0f0, 0xd0c4e0], quieto: 0xd8d0f0, fiesta: 0xffffff, barra: 0xc8bcd8, primer: 0xffffff, cuelga: 0xd0c8e4, foco: '255,150,230' },
  santiago: { sy: 1826, suelo: 0x2f191a, cielo: 0x141a4e, fondo: [0xccc8e4, 0xc4bcd4], quieto: 0xdcd4ec, fiesta: 0xffffff, barra: 0xc4b8c8, primer: 0xffffff, cuelga: 0xd8d0dc, foco: '255,214,150' },
  playanoche: { sy: 1841, suelo: 0x251c33, cielo: 0x120f3a, fondo: [0xd0c8ec, 0xc8bce0], quieto: 0xd8d0ec, fiesta: 0xffffff, barra: 0xb8b0d0, primer: 0xffffff, cuelga: 0xd8d0ec, foco: '255,170,230' },
  terraza: { fy: 780, capas: { cielo: [0, 0.6, -19.6], monte: [700, 0.46, -19.4], cerca: [880, 0.18, -18] }, sy: 1841, suelo: 0x432d22, cielo: 0x2b3a78, fondo: [0xf4ecf4, 0xe0d4dc], quieto: 0xc4b4cc, fiesta: 0xe0d0e0, barra: 0xb4a8bc, primer: 0xffffff, cuelga: 0xe0d4dc, foco: '255,206,140' },
  neones: { sy: 1841, suelo: 0x171525, cielo: 0x0f0c2c, fondo: [0xdcd4f0, 0xc4bcdc], quieto: 0xd0c8e8, fiesta: 0xffffff, barra: 0xc4bcd8, primer: 0xffffff, cuelga: 0xe0d8ec, foco: '255,190,210' },
  isla: { sy: 1841, suelo: 0x48402d, cielo: 0x1f5f9c, fondo: [0xdcdce8, 0xccccd4], quieto: 0xc4bccc, fiesta: 0xe4dce0, barra: 0xb8b0bc, primer: 0xffffff, cuelga: 0xdcd4d4, foco: '255,220,160' },
  rio: { sy: 1842, suelo: 0x333134, cielo: 0x2f8fd8, fondo: [0xd8e0ec, 0xc8ccd8], quieto: 0xc4c4d0, fiesta: 0xe4e0e4, barra: 0xb8b4c4, primer: 0xffffff, cuelga: 0xdcd8dc, foco: '255,236,190' },
};
// Mientras un sitio no tenga su propia canción (music/duelo_<id>.mp3), suena la que mejor le va
const laminas = id => [...CAPAS, ...Object.keys(LUGAR[id].capas || {})];
const PRESTADA = { club: 'feria', santiago: 'feria', playanoche: 'feria', neones: 'feria', rio: 'playa', isla: 'playa' };
export const temas = id => [`duelo_${id}`, `duelo_${PRESTADA[id] || 'bar'}`, 'duelo_bar', 'duelo'];
export const cual = id => LUGAR[id] ? id : 'bar';
export const ANCHO = 3280 * K / 2; // media anchura en unidades del mundo
// Solo se queda en memoria el escenario que toca
export const preload = (g, id) => { const e = cual(id); for (const o in LUGAR) for (const c of [...laminas(o), 'foco']) if (o !== e && g.textures.exists(`${o}_${c}`)) g.textures.remove(`${o}_${c}`); cargaCiudad(g, e); for (const c of laminas(e)) if (!g.textures.exists(`${e}_${c}`)) g.load.image(`${e}_${c}`, assets.url(`lucha/${e}/${c}.webp`)); };
const Y = y => (y - PIES) * K;
export class Bar {
  constructor(g, id) {
    const e = this.e = cual(id), L = LUGAR[e];
    const im = (c, y, d) => { const i = g.add.image(0, Y(y), `${e}_${c}`).setOrigin(0.5, 0).setDepth(d); return i.setScale(K * (i.width < 2000 ? 3280 / i.width : 1)); }; /* lo lejano va a media resolución */ this.t = 0; this.animo = 0; this.golpe = 0;
    g.add.rectangle(0, Y(1840), 4000, 1200, L.suelo).setOrigin(0.5, 0).setDepth(-20); g.add.rectangle(0, Y(4), 4000, 1200, L.cielo).setOrigin(0.5, 1).setDepth(-20);
    this.fondo = im('fondo', L.fy || 0, -19); this.capas = Object.entries(L.capas || {}).map(([c, [y, f, d]]) => { const i = im(c, y, d); i.f = f; return i; }); this.quieto = im('publico-1', 1040, -15); this.fiesta = im('publico-2', 1040, -15).setVisible(false); this.barra = im('barra', 1228, -10); this.largo = im('suelo', L.sy, -9.9).setScale(K * 2); this.primer = im('primer', 1209, 38).setScale(K * 1.3).setY(Y(1209) + 78);
    const f = `${e}_fin`, hasta = this.largo.y + this.largo.displayHeight; if (!g.textures.exists(f)) { const c = g.textures.createCanvas(f, 4, 128), x = c.getContext(), q = x.createLinearGradient(0, 0, 0, 122), h = '#' + L.suelo.toString(16).padStart(6, '0'); q.addColorStop(0, h + '00'); q.addColorStop(1, h); x.fillStyle = q; x.fillRect(0, 0, 4, 128); c.refresh(); }
    g.add.image(0, hasta + 1, f).setOrigin(0.5, 1).setDisplaySize(4000, 120).setDepth(-9.8); // el dibujo del suelo se funde con su color: con el móvil de pie no se ve dónde acaba
    this.jamones = [60, 460, 860, 1160, 1560, 1960, 2360, 2660, 3060].filter(x => x !== { playa: 1560, bar: 1960, club: 1560, playanoche: 1560, neones: 1560, isla: 1560 }[e]).map((x, i) => { const j = g.add.image(0, Y(962), `${e}_jamon-${'abc'[i % 3]}`).setOrigin(0.5, 0).setScale(K * (0.86 + (i * 37 % 10) / 50)).setDepth(-17); j.x0 = (x - 1640) * K; j.f = i * 1.7; j.v = j.a = 0; return j; }); this.luz(g, L); this.ciudad = new Ciudad(g, e);
  }
  // Luz: el fondo se enfría y se apaga con un tinte (gratis para la gráfica) y un charco de luz cálida deja a los luchadores delante
  luz(g, L) {
    const [a, b] = L.fondo, k = `${this.e}_foco`; this.fondo.setTint(a, a, b, b); for (const c of this.capas) c.setTint(a, a, b, b); this.quieto.setTint(L.quieto); this.fiesta.setTint(L.fiesta); this.barra.setTint(L.barra); this.largo.setTint(L.barra); this.primer.setTint(L.primer); for (const j of this.jamones) j.setTint(L.cuelga);
    if (!g.textures.exists(k)) { const c = g.textures.createCanvas(k, 256, 64), x = c.getContext(), q = x.createRadialGradient(128, 128, 0, 128, 128, 128); x.scale(1, 0.25); for (const [p, a] of [[0, 0.5], [0.45, 0.32], [0.8, 0.1], [1, 0]]) q.addColorStop(p, `rgba(${L.foco},${a})`); x.fillStyle = q; x.fillRect(0, 0, 256, 256); c.refresh(); }
    this.foco = g.add.image(0, 26, k).setDepth(-9).setBlendMode('ADD').setDisplaySize(620, 150);
  }
  // Un golpe fuerte sacude los jamones y anima al público. k: 0 a 1
  sacude(k, x = 0) { this.ciudad.sacude(k, x); this.golpe = Math.max(this.golpe, k); if (k > 0.45) this.animo = Math.max(this.animo, k * 1.4); for (const j of this.jamones) j.v += (j.x0 > x ? 1 : -1) * k * 2.6 / (1 + Math.abs(j.x0 - x) / 260); }
  paso(dt, x) {
    this.t += dt; this.animo = Math.max(0, this.animo - dt); this.fondo.x = x * 0.3; for (const c of this.capas) c.x = x * c.f; this.primer.x = -x * 0.22; this.foco.x = x; const px = x * 0.12, y = Y(1040); this.golpe *= Math.exp(-dt * 6);
    const on = this.animo > 0; this.fiesta.setVisible(on); this.quieto.setVisible(!on); const b = calma ? 0 : on ? -Math.abs(Math.sin(this.t * 11)) * 4 : Math.sin(this.t * 2.2) * 0.9; this.fiesta.setPosition(px, y + b + 3); this.quieto.setPosition(px, y + b + 2);
    this.ciudad.paso(dt, x);
    for (const j of this.jamones) { j.v += (-j.a * 26 - j.v * 1.5) * dt; j.a += j.v * dt; j.setPosition(j.x0 + x * 0.22, Y(962)).setRotation(j.a + (calma ? 0 : Math.sin(this.t * 1.1 + j.f) * 0.025)); }
  }
}

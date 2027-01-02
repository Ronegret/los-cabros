// Partículas comunes de los modos dibujados con Phaser: humo, polvo, chispas, brasas y gotas. Cada clase sale de un solo emisor con tope, así que una pelea larga no acumula nada.
import { humos, lienzo, FORMAS, EDADES } from './ruido.js';
const Phaser = window.Phaser, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, ADD = 1, az = (a, b) => a + Math.random() * (b - a), PI = Math.PI, uno = l => l[Math.floor(Math.random() * l.length)], num = c => (typeof c === 'number' ? c : parseInt(String(c).replace('#', ''), 16));
let parte = calma ? 0.3 : 1; export const menosParticulas = () => { parte = Math.min(parte, 0.35); }; // un aparato justo saca un tercio

function texturas(t) {
  if (t.exists('pt_humo')) return; const c = humos(), n = c.width / FORMAS, h = t.addCanvas('pt_humo', c); for (let e = 0; e < EDADES; e++) for (let f = 0; f < FORMAS; f++) h.add(e * FORMAS + f, 0, f * n, e * n, n, n);
  const pinta = (k, w, a, f) => { const [l, g] = lienzo(w, a); f(g); t.addCanvas(k, l); };
  pinta('pt_punto', 32, 32, g => { const q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.3, '#ffffffcc'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); });
  pinta('pt_chispa', 48, 10, g => { const q = g.createLinearGradient(0, 0, 48, 0); q.addColorStop(0, '#fff0'); q.addColorStop(0.75, '#ffffffdd'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.beginPath(); g.moveTo(1, 5); g.quadraticCurveTo(36, 1, 45, 3); g.arc(44, 5, 2.6, -PI / 2, PI / 2); g.quadraticCurveTo(36, 9, 1, 5); g.fill(); });
  pinta('pt_gota', 24, 12, g => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1, 6); g.quadraticCurveTo(13, 1, 18, 1.5); g.arc(18, 6, 4.5, -PI / 2, PI / 2); g.quadraticCurveTo(13, 11, 1, 6); g.fill(); });
}
const rumbo = { onEmit: p => Math.atan2(p.velocityY, p.velocityX) * 180 / PI, onUpdate: p => Math.atan2(p.velocityY, p.velocityX) * 180 / PI };

export class Particulas {
  constructor(g, prof = 33.5) {
    this.g = g; this.o = {}; texturas(g.textures); const d = this.o, T = g.textures.get('pt_humo'), E = (k, tex, tope, z, c) => { const o = d[k] = {}; this[k] = g.add.particles(0, 0, tex, { emitting: false, maxAliveParticles: tope, tint: { onEmit: () => num(uno(o.c)) }, ...c(o) }).setDepth(z); };
    const nube = (k, z, cae) => E(k, 'pt_humo', 46, z, o => ({ lifespan: { onEmit: () => o.ms * az(0.75, 1.25) }, speedX: { onEmit: () => az(-1, 1) * o.vx }, speedY: { onEmit: () => -az(0.3, 1) * o.vy }, accelerationY: cae, rotate: { onEmit: p => (p.gira = az(-50, 50), az(0, 360)), onUpdate: (p, _, t, v) => v + p.gira * g.game.loop.delta / 1000 },
      scale: { onEmit: p => (p.r0 = o.r * az(0.7, 1.15) / 48) * 0.45, onUpdate: (p, _, t) => p.r0 * (0.45 + 0.85 * (1 - (1 - t) * (1 - t))) }, alpha: { onEmit: p => (p.fo = Math.floor(az(0, FORMAS)), p.a0 = o.a, p.frame = T.get(p.fo), 0), onUpdate: (p, _, t) => { p.frame = T.get(Math.min(EDADES - 1, Math.floor(t * EDADES)) * FORMAS + p.fo); return p.a0 * Math.min(1, t * 9) * (1 - t * t); } } }));
    nube('nubes', prof - 11, -26); nube('polvos', prof - 16, -10);
    E('chispas', 'pt_chispa', 70, prof, o => ({ blendMode: ADD, gravityY: 620, lifespan: { min: 220, max: 520 }, speed: { onEmit: () => o.v * az(0.35, 1) }, angle: { onEmit: () => o.an + az(-o.ab, o.ab) }, rotate: rumbo, scale: { onEmit: p => p.r0 = o.r * az(0.5, 1.1), onUpdate: (p, _, t) => p.r0 * (1 - t) } }));
    E('brasas', 'pt_punto', 60, prof - 0.2, o => ({ blendMode: ADD, gravityY: -46, lifespan: { min: 700, max: 1700 }, speedX: { onEmit: p => (p.f0 = az(0, 7), az(-1, 1) * o.v), onUpdate: (p, _, t, v) => v * 0.985 + Math.sin(t * 9 + p.f0) * 2.2 }, speedY: { onEmit: () => -az(0.1, 1) * o.v }, scale: { onEmit: p => p.r0 = o.r * az(0.5, 1.2), onUpdate: (p, _, t) => p.r0 * (1 - t) * (0.8 + 0.2 * Math.sin(t * 40 + p.f0)) }, alpha: 0.9 }));
    E('gotas', 'pt_gota', 60, prof - 0.1, o => ({ gravityY: 980, lifespan: { min: 380, max: 760 }, speed: { onEmit: () => o.v * az(0.35, 1) }, angle: { onEmit: () => az(200, 340) }, rotate: rumbo, scale: { onEmit: p => p.r0 = o.r * az(0.5, 1.1), onUpdate: (p, _, t) => p.r0 * (1 - t * t) } }));
  }
  echa(k, x, y, n, o) { n = n * parte + Math.random() | 0; if (n < 1 || !this[k]?.active) return; Object.assign(this.o[k], o); if (!Array.isArray(o.c)) this.o[k].c = [o.c]; this[k].emitParticleAt(x, y, n); }
  humo(x, y, r, c = 0xffffff, n = 3, a = 0.62, ms = 900) { for (let i = 0; i < n; i++) this.echa('nubes', x + az(-0.4, 0.4) * r, y + az(-0.3, 0.3) * r, 1, { c, r: r * az(0.7, 1.1), a, ms, vx: 26 + r * 0.25, vy: 24 + r * 0.4 }); }
  // A ras de suelo, hacia los dos lados
  polvo(x, y, w, c = 0xd8c0a8, n = 5) { for (let i = 0; i < n; i++) this.echa('polvos', x + az(-0.5, 0.5) * w, y - az(0, 8), 1, { c, r: az(16, 30) + w * 0.06, a: 0.5, ms: 760, vx: 40 + w * 0.3, vy: 26 }); }
  chispa(x, y, n, c, v = 420, an = -90, ab = 180, r = 0.8) { this.echa('chispas', x, y, n, { c, v, an, ab, r }); }
  brasa(x, y, n, c, v = 90, r = 0.34) { this.echa('brasas', x, y, n, { c, v, r }); }
  gota(x, y, n, c, v = 380, r = 0.7) { this.echa('gotas', x, y, n, { c, v, r }); }
  estalla(x, y, r, col, liquido) {
    const k = Math.min(1.6, r / 110), C = [...col].filter(c => c !== undefined), vivos = C.slice(-2); this.humo(x, y, r * 0.7, liquido ? 0xfff4dc : 0xa89aa6, Math.round(2 + 4 * k), 0.8, 900 + 500 * k); this.chispa(x, y, Math.round(5 + 9 * k), vivos, 260 + 260 * k); if (liquido) this.gota(x, y, Math.round(5 + 8 * k), C.slice(0, 2), 260 + 200 * k); else this.brasa(x, y, Math.round(3 + 7 * k), C.slice(0, 2), 60 + 90 * k);
  }
  // Motas que flotan en el aire de la escena. c: de qué color
  aire(ms, c) { if (calma || parte < 1 || (this.va = (this.va || 0) + ms) < 260) return; this.va = 0; const V = this.g.cameras.main.worldView; if (V.width) this.brasa(V.x + Math.random() * V.width, V.y + V.height * az(0.35, 0.95), 1, c, 24, 0.2 * V.width / 1280); }
  quieta(si) { for (const k of ['nubes', 'polvos', 'chispas', 'brasas', 'gotas']) this[k].timeScale = si ? 0 : 1; }
}

// Sombras de contacto: se apagan hacia fuera, como con luz de verdad. Mismo tamaño y manejo que la elipse a la que sustituyen; kx, ky y ka guardan la escala y la fuerza pedidas
export function sombraSuave(g, x, y, w, h, a = 0.42) {
  const k = 'pt_sombra'; if (!g.textures.exists(k)) { const [l, q] = lienzo(128, 64); q.scale(1, 0.5); const d = q.createRadialGradient(64, 64, 0, 64, 64, 63); for (const [u, v] of [[0, 1], [0.35, 0.93], [0.55, 0.66], [0.75, 0.27], [0.9, 0.06], [1, 0]]) d.addColorStop(u, `rgba(18,10,16,${v})`); q.fillStyle = d; q.fillRect(0, 0, 128, 128); g.textures.addCanvas(k, l); }
  const i = g.add.image(x, y, k), e = [w * 1.5 / 128, h * 1.7 / 64], pon = i.setScale, al = i.setAlpha; i.setScale = (u, v = u) => pon.call((i.kx = u, i.ky = v, i), u * e[0], v * e[1]); i.setAlpha = v => al.call((i.ka = v, i), v * Math.min(1, a * 1.35)); return i.setScale(1).setAlpha(1);
}
// Lo mismo sobre un dibujo que se rehace en cada fotograma
export function sombraEn(G, x, y, w, h, a = 0.42, c = 0x120a10) { for (const k of [1.45, 1.15, 0.88, 0.6]) G.fillStyle(c, a * 0.36).fillEllipse(x, y, w * k, h * k, 24); }

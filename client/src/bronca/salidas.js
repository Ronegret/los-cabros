// Lo que hace que un golpe fuerte se note en la arena: la estela de quien sale volando, el aviso de que se va a la calle,
// la cuenta que llueve cuando alguien cae, la sombrilla con la que vuelve y la burbuja de quien queda fuera de la vista. Solo dibuja: no toca las reglas.
import { ESCENARIOS } from '../../../shared/bronca/datos.js';
import { sfx } from '../audio.js';
import { PODERES } from '../espectaculo.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, PASOS = 13, az = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => (v < a ? a : v > b ? b : v);
// Adónde va a parar quien sale despedido si no hace nada: true si acaba en la calle
function calle(s, f) {
  const F = ESCENARIOS[s.esc].fuera; let x = f.x, y = f.y, vx = f.vx, vy = f.vy; if (f.g && vy <= 0) return false;
  const G = ESCENARIOS[s.esc].g ? ESCENARIOS[s.esc].g * 0.46 : 50; for (let i = 0; i < 70; i++) { vx *= 0.985; vy -= G; x += vx; y += vy; if (Math.abs(x) > F.x * 100 || y > F.arriba * 100) return true; if (y < 0 && Math.abs(x) < ESCENARIOS[s.esc].x * 100 && Math.abs(x) >= (ESCENARIOS[s.esc].foso || 0) * 100) return false; }
  return false;
}
export class Salidas {
  constructor(g) {
    this.g = g; if (!g.textures.exists('o_tique')) {
      const p = g.make.graphics({ add: false }); p.fillStyle(0x240f08).fillRect(0, 0, 34, 48).fillStyle(0xfff1cf).fillRect(3, 3, 28, 42).fillStyle(0xb8321f).fillRect(7, 8, 20, 5).fillStyle(0x8a7466).fillRect(7, 18, 20, 3).fillRect(7, 25, 14, 3).fillRect(7, 32, 20, 3).generateTexture('o_tique', 34, 48); p.destroy();
    }
    this.lazo = g.add.graphics().setDepth(19); this.capa = g.add.graphics().setDepth(40);
    this.L = g.v.map(v => ({ v, P: [], c: 0, col: PODERES[v.id].c, som: g.add.image(0, 0, 'o_para').setDepth(19.5).setVisible(false), im: g.add.image(0, 0, v.im.texture.key, 'reposo0').setDepth(41).setVisible(false), k: 0 }));
    this.T = Array.from({ length: 22 }, () => g.add.image(0, 0, 'o_tique').setDepth(33).setVisible(false)); this.tq = [];
  }
  // Golpe recibido. Si con lo que sale volando no vuelve, se anuncia: fogonazo, acercón y sonido grave
  golpe(e, r, col, cerca) {
    const s = this.g.ses.s, f = s.a[r.i], q = this.L[r.i]; q.col = col; if (e.u || !e.q && e.q !== 0) return; q.mira = cerca ? 1 : 0.5;
  }
  anuncia(q, f) {
    const g = this.g, X = g.X, v = q.v, d = Math.sign(f.vx) || 1; X.destello(v.x, v.y - 50, 300 * q.mira + 60, q.col); X.onda(v.x, v.y - 50, 170, 340, 1, q.col); X.haz(v.x, v.y - 50, -d, 260, 70, 260, q.col);
    g.sacude(12 * q.mira); if (!calma) g.golpeZ = Math.max(g.golpeZ, 0.13 * q.mira); sfx('slam', 0.72, q.mira);
  }
  // Al salir de la pantalla llueven los tiques de lo que debía
  paga(x, y) {
    const V = this.g.cameras.main.worldView, cx = lim(x, V.x + 20, V.right - 20), cy = lim(y, V.y + 40, V.bottom - 40), hx = x < V.x + 60 ? 1 : x > V.right - 60 ? -1 : 0, hy = y > 200 ? -1 : 0.2; let n = calma ? 5 : 11;
    for (const t of this.T) { if (t.visible || n-- <= 0) continue; t.setVisible(true).setAlpha(1).setPosition(cx, cy).setScale(az(0.7, 1.05)); this.tq.push({ t, vx: hx * az(80, 520) + az(-160, 160), vy: hy * az(260, 680) - az(40, 160), g: az(4, 9), f: az(0, 6), q: az(1.1, 1.7) }); }
  }
  paso(s, dt) {
    const g = this.g, c = g.cameras.main, V = c.worldView, Z = c.zoom * g.game.scale.zoom, tapa = !!(g.escena || g.fin || g.cine?.k > 0) || s.fase !== 'lucha'; this.lazo.clear(); this.capa.clear();
    for (const q of this.L) {
      if (g.aparte && !g.cine?.par?.includes(q.v)) { q.P.length = 0; q.mira = 0; q.som.setVisible(false); q.im.setVisible(false); continue; } // dentro del súper solo se ve a los dos
      const f = s.a[q.v.i], v = q.v, sp = Math.hypot(f.vx, f.vy), vuela = f.e === 'vuela' && !v.suelto;
      if (q.mira && f.hs <= 0) { if (vuela && f.vi > 0 && calle(s, f)) this.anuncia(q, f); q.mira = 0; }
      // Estela: una cinta que se afina, del color de quien ha pegado
      if (vuela && f.hs <= 0 && sp > 780) q.P.unshift([v.x, v.y - 48]); else q.P.pop(); if (q.P.length > PASOS) q.P.length = PASOS; if (f.e === 'ko' || f.e === 'fuera') q.P.length = 0;
      if (q.P.length > 2) for (const [w, col, al] of [[34, q.col[0], 0.42], [15, q.col[1] ?? 0xffffff, 0.7]]) this.cinta(q.P, w, col, al);
      // Vuelve bajo una sombrilla del bar
      const baja = f.e === 'baja' || (f.e === 'salto' && f.inv > 14 && q.k > 0.02); q.k += ((f.e === 'baja' ? 1 : 0) - q.k) * (1 - Math.exp(-dt * (f.e === 'baja' ? 14 : 5)));
      if (baja) q.som.setVisible(true).setPosition(v.x + 4, v.y - 128 - (1 - q.k) * 60).setScale(0.86 * (0.6 + 0.4 * q.k)).setAlpha(Math.min(1, q.k * 1.6)).setRotation(Math.sin(v.t * 2.4) * 0.09); else q.som.setVisible(false);
      this.burbuja(q, f, V, Z, tapa);
    }
    for (let i = this.tq.length; i--;) { const o = this.tq[i]; o.q -= dt; o.f += dt * o.g; o.vx *= 1 - 1.6 * dt; o.vy = Math.min(190, o.vy + 620 * dt); o.t.x += (o.vx + Math.sin(o.f) * 60) * dt; o.t.y += o.vy * dt; o.t.setRotation(Math.sin(o.f) * 0.7).setAlpha(Math.min(1, o.q * 3)); o.t.scaleX = o.t.scaleY * (0.35 + 0.65 * Math.abs(Math.cos(o.f * 0.8))); if (o.q <= 0) { o.t.setVisible(false); this.tq.splice(i, 1); } }
  }
  cinta(P, w, col, al) {
    const A = [], B = [], n = P.length - 1; for (let i = 0; i <= n; i++) { const [x, y] = P[i], a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], m = Math.hypot(dx, dy) || 1, k = w * (1 - i / n) / 2; A.push({ x: x - dy / m * k, y: y + dx / m * k }); B.unshift({ x: x + dy / m * k, y: y - dx / m * k }); }
    this.lazo.fillStyle(col, al).fillPoints([...A, ...B], true);
  }
  // Quien no cabe en la vista se ve en una burbuja pegada al borde, con una flecha hacia donde está
  burbuja(q, f, V, Z, tapa) {
    const v = q.v, R = 34 / Z, x = v.x, y = v.y - 50, m = 20 / Z, on = !tapa && f.vi > 0 && !['ko', 'fuera', 'baja'].includes(f.e) && (x < V.x - m || x > V.right + m || y < V.y - m || y > V.bottom + m); q.im.setVisible(on); if (!on) return;
    const bx = lim(x, V.x + R * 1.35, V.right - R * 1.35), by = lim(y, V.y + R * 1.35 + 70 / Z, V.bottom - R * 1.35), a = Math.atan2(y - by, x - bx), c = parseInt((v.tono || '#ffffff').slice(1), 16), G = this.capa;
    G.fillStyle(0x240f08, 1).fillTriangle(bx + Math.cos(a) * R * 1.55, by + Math.sin(a) * R * 1.55, bx + Math.cos(a + 0.6) * R, by + Math.sin(a + 0.6) * R, bx + Math.cos(a - 0.6) * R, by + Math.sin(a - 0.6) * R).fillCircle(bx, by, R * 1.1).fillStyle(c, 1).fillCircle(bx, by, R).fillStyle(0xfff1cf, 0.85).fillCircle(bx, by, R * 0.86);
    const i = v.im; q.im.setTexture(i.texture.key, i.frame.name).setOrigin(0.5).setScale(R * 1.55 / i.frame.height * v.face, R * 1.55 / i.frame.height).setPosition(bx, by); if (v.ropa) { if (i.pipeline !== q.im.pipeline) q.im.setPipeline('ropa'); q.im.setTint(v.ropa); }
  }
}

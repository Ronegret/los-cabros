// La riada de vino de la bodega, dibujada en el momento: chorro que sale de la cuba, lomo de olas con espuma y gotas que saltan.
// El agua de los cubos es otra cosa: client/src/agua.js, con los dibujos de diseño.
//   cortina(x, arriba, suelo, ancho, crece) y rio(x0, x1, suelo, alto, sentido): se llaman en cada fotograma, antes de paso(dt)
const calma = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const VINO = { borde: 0x2a0a10, base: 0x9a1d42, claro: 0xd4486c, brillo: 0xffd0dc, a: 0.94 };
const az = (a, b) => a + Math.random() * (b - a), lim = (v, a, b) => Math.max(a, Math.min(b, v)), P = (x, y) => ({ x, y }), G9 = 1500;

export class Vino {
  constructor(g, o = {}) { this.g = g; this.t = 0; this.D = g.add.graphics().setDepth(o.delante ?? 24); this.S = g.add.graphics().setDepth(o.detras ?? 16.8); this.topes = o.topes; this.limpia(); }
  limpia() { this.coronas = []; this.gotas = []; this.charcos = []; this.seguidos = []; this.D.clear(); this.S.clear(); }
  visible(si) { this.D.setVisible(si); this.S.setVisible(si); }
  fin() { this.D.destroy(); this.S.destroy(); }
  get activa() { return !!(this.coronas.length || this.gotas.length || this.charcos.length || this.seguidos.length); }

  rompe(x, y, w, C = VINO) {
    const n = 9; this.coronas.push({ x, y, w, C, t: 0, r: Array.from({ length: n }, () => az(0.6, 1.1)), r2: Array.from({ length: n }, () => az(0.6, 1.1)) });
    for (let i = calma ? 5 : 15; i--;) { const a = az(-1, 1); this.gota(x + a * w * 0.4, y - 8, a * az(120, 330), -az(220, 620) * (1.1 - Math.abs(a) * 0.5), az(2.4, 6.5) * Math.min(1.3, w / 90), y, C); }
    const c = this.charcos.find(q => q.C === C && Math.abs(q.x - x) < w * 0.6 && Math.abs(q.y - y) < 6); if (c) { c.t = Math.min(c.t, 0.3); return; } this.charcos.push({ x, y, w, C, t: 0, r: Array.from({ length: 20 }, () => az(0.8, 1.12)) }); if (this.charcos.length > 8) this.charcos.shift();
  }
  golpe(x, y, r = 50, C = VINO) { this.coronas.push({ x, y, w: r, C, t: 0, da: 1, r: Array.from({ length: 22 }, (_, i) => (i % 2 ? az(0.42, 0.55) : az(0.8, 1.2))) }); for (let i = calma ? 4 : 11; i--;) { const a = az(0, Math.PI * 2), v = az(120, 380); this.gota(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, Math.cos(a) * v, Math.sin(a) * v - 140, az(2.2, 5.5), y + 400, C); } }
  gota(x, y, vx, vy, r, suelo, C) { if (this.gotas.length < 140) this.gotas.push({ x, y, vx, vy, r, suelo, C, t: 0 }); }
  cortina(x, y0, y1, w, crece = 1, C = VINO) { this.seguidos.push({ x, y0, y1: y0 + (y1 - y0) * crece, w, C, llega: crece >= 1, suelo: y1 }); }
  rio(a, b, y, h, d, C = VINO) { this.seguidos.push({ rio: 1, a: Math.min(a, b), b: Math.max(a, b), y, h, d, C }); }

  // ---------- dibujo ----------
  relleno(G, L, C, a = 1, borde = 3) { G.fillStyle(C.base, C.a * a).fillPoints(L, true); if (borde) G.lineStyle(borde, C.borde, 0.9 * a).strokePoints(L, true, true); }
  // Lámina que cae entre ya e yb: estrecha por arriba, ancha y redonda por abajo, con los dos bordes deshilachados y vetas que bajan
  lamina(x, ya, yb, w, C, s, seguido, a = 1) {
    const G = this.D, L = yb - ya; if (L < 6) return; const n = Math.max(7, Math.min(22, Math.round(L / 20))), t = this.t, I = [], R = [];
    const ancho = u => { const cola = seguido ? 0.62 + 0.38 * u : 0.16 + 0.84 * Math.pow(u, 0.6), k = seguido ? 0 : Math.min(0.4, w * 0.45 / L), f = u > 1 - k ? Math.sqrt(Math.max(0, 1 - ((u - 1 + k) / k) ** 2)) : 1; return w / 2 * cola * f; };
    const onda = (y, q) => (Math.sin(y * 0.047 - t * 21 + s + q) + 0.7 * Math.sin(y * 0.113 - t * 34 + s * 2 + q * 3)) * w * 0.055;
    for (let i = 0; i <= n; i++) { const u = i / n, y = ya + L * u, m = ancho(u), o = Math.min(1, m / (w * 0.25)); I.push(P(x - m + onda(y, 0) * o, y)); R.unshift(P(x + m + onda(y, 2.4) * o, y)); }
    this.relleno(G, [...I, ...R], C, a);
    for (const [q, g, v, c] of [[-0.3, 0.13, 640, C.claro], [0.12, 0.09, 820, C.brillo], [0.34, 0.11, 710, C.claro], [-0.05, 0.05, 900, C.claro]]) { // vetas
      const paso = 150, l = 84; for (let y = ya - paso + ((t * v + q * 300) % paso + paso) % paso; y < yb; y += paso) { const a0 = Math.max(y, ya + 8), b0 = Math.min(y + l, yb - w * 0.16); if (b0 - a0 < 14) continue; const A = [], B = []; for (let i = 0; i <= 5; i++) { const z = i / 5, yy = a0 + (b0 - a0) * z, m = ancho((yy - ya) / L), gr = w * g * 0.5 * Math.sin(Math.PI * (0.1 + z * 0.85)) * m / (w / 2), cx = x + q * 2 * m * 0.8 + onda(yy, 1.2) * 0.6; A.push(P(cx - gr, yy)); B.unshift(P(cx + gr, yy)); } G.fillStyle(c, 0.85 * a).fillPoints([...A, ...B], true); }
    }
  }
  corona(q) {
    const G = this.D, C = q.C; if (q.da) { const k = Math.min(1, q.t / 0.09), a = lim((0.34 - q.t) / 0.16, 0, 1), R = q.w * (0.45 + 0.75 * k), L = q.r.map((r, i) => { const g = i / q.r.length * Math.PI * 2; return P(q.x + Math.cos(g) * R * r, q.y + Math.sin(g) * R * r); }); this.relleno(G, L, C, a); G.fillStyle(C.claro, 0.9 * a).fillPoints(q.r.map((r, i) => { const g = i / q.r.length * Math.PI * 2; return P(q.x + Math.cos(g) * R * r * 0.55, q.y + Math.sin(g) * R * r * 0.55); }), true); return; }
    const T = 0.5, z = q.t / T, sube = Math.sin(Math.PI * Math.min(1, Math.pow(z, 0.62))), R = q.w * (0.4 + 0.62 * (1 - (1 - z) ** 3)), H = Math.min(120, q.w * 0.95) * sube, a = lim((1 - z) / 0.3, 0, 1);
    const una = (r, R, H, dy) => { const L = [], n = r.length; for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, h = H * r[i] * (0.55 + 0.6 * Math.abs(u)), bx = q.x + u * R, w = R / n; L.push(P(bx - w * 0.9, q.y + dy - h * 0.3)); L.push(P(bx + u * H * 0.34 - w * 0.2, q.y + dy - h)); L.push(P(bx + u * H * 0.36 + w * 0.22, q.y + dy - h * 0.98)); } L.push(P(q.x + R * 1.1, q.y + dy - H * 0.1)); for (let i = 0; i <= 8; i++) { const g = i / 8 * Math.PI; L.push(P(q.x + Math.cos(g) * R * 1.12, q.y + dy + Math.sin(g) * 9)); } return L; };
    G.fillStyle(C.claro, 0.5 * a).fillPoints(una(q.r2, R * 0.82, H * 1.12, -3), true); this.relleno(G, una(q.r, R, H * 0.82, 2), C, a); // la de detrás, más clara
    G.fillStyle(C.brillo, 0.75 * a); for (let i = 1; i < q.r.length; i += 2) { const u = i / (q.r.length - 1) * 2 - 1, h = H * 0.82 * q.r[i] * (0.55 + 0.6 * Math.abs(u)); if (h > 14) G.fillTriangle(q.x + u * R - 4, q.y - h * 0.28, q.x + u * R + 3, q.y - h * 0.24, q.x + u * R + u * H * 0.26, q.y - h * 0.8); }
  }
  charco(q) {
    const G = this.S, C = q.C, k = 1 - (1 - Math.min(1, q.t / 0.4)) ** 3, a = lim((3 - q.t) / 1, 0, 1), rx = q.w * 0.95 * k, [i0, d0] = this.topes || [-1e9, 1e9], L = q.r.map((r, i) => { const g = i / q.r.length * Math.PI * 2; return P(lim(q.x + Math.cos(g) * rx * r, i0, d0), q.y + 5 + Math.sin(g) * 7 * k * r); });
    G.fillStyle(C.borde, 0.55 * a).fillPoints(L.map(p => P(p.x, p.y + 1.6)), true); G.fillStyle(C.base, C.a * a).fillPoints(L, true); G.fillStyle(C.claro, 0.8 * a); for (const [u, w] of [[-0.42, 0.3], [0.2, 0.42], [0.62, 0.14]]) { const x = q.x + u * rx; if (x - w * rx / 2 > i0 && x + w * rx / 2 < d0) G.fillEllipse(x + Math.sin(this.t * 2 + u * 5) * 2, q.y + 4 + u * 2, w * rx, 2.4); }
  }
  // Riada: lomo de olas con su espuma, vetas que corren y el frente que rompe
  riada(q) {
    const G = this.D, { a, b, y, h, d, C } = q, L = b - a; if (L < 8) return; const t = this.t, n = Math.max(6, Math.round(L / 16)), lomo = x => { const f = d > 0 ? b - x : x - a, c = d > 0 ? x - a : b - x; return h * lim(c / 60, 0.12, 1) * (0.72 + 0.16 * Math.sin(x * 0.045 - d * t * 9) + 0.12 * Math.sin(x * 0.106 - d * t * 15 + 1)) + h * 0.95 * Math.exp(-(((f - 26) / 26) ** 2)); }, T = [];
    for (let i = 0; i <= n; i++) { const x = a + L * i / n; T.push(P(x, y - lomo(x))); } if (d > 0) T.push(P(b + 14, y - h * 0.9), P(b + 6, y - h * 0.4), P(b + 12, y)); else T.unshift(P(a - 12, y), P(a - 6, y - h * 0.4), P(a - 14, y - h * 0.9));
    this.relleno(G, [...T, P(b, y + 3), P(a, y + 3)], C); const veta = (f, w, l, v, c, al) => { G.fillStyle(c, al); for (let x = a - l + ((d * t * v) % 170 + 170) % 170; x < b; x += 170) { const x0 = Math.max(x, a + 14), x1 = Math.min(x + l, b - 14); if (x1 - x0 < 20) continue; const A = [], B = []; for (let i = 0; i <= 6; i++) { const z = i / 6, xx = x0 + (x1 - x0) * z, yy = y - lomo(xx) * f, g = w * Math.sin(Math.PI * z); A.push(P(xx, yy - g)); B.unshift(P(xx, yy + g)); } G.fillPoints([...A, ...B], true); } };
    veta(0.82, 2.6, 96, 330, C.brillo, 0.85); veta(0.5, 3.4, 120, 250, C.claro, 0.8); veta(0.2, 2.4, 70, 400, C.claro, 0.55); const fx = d > 0 ? b : a; for (let i = 0; i < 6; i++) { const e = fx - d * (i * 9 - 6), r = 5 + 3 * Math.sin(t * 17 + i * 2); G.fillStyle(C.borde, 0.9).fillCircle(e, y - lomo(lim(e, a, b)) - 2, r + 2); } for (let i = 0; i < 6; i++) { const e = fx - d * (i * 9 - 6), r = 5 + 3 * Math.sin(t * 17 + i * 2); G.fillStyle(C.brillo, 1).fillCircle(e, y - lomo(lim(e, a, b)) - 2, r); }
    if (!calma && Math.random() < 0.6) this.gota(fx - d * az(0, 30), y - h * 1.5, d * az(60, 300), -az(120, 330), az(2, 4.5), y, C);
  }
  paso(dt) {
    if (!this.activa) { if (this.sucio) { this.sucio = false; this.D.clear(); this.S.clear(); } return; } this.sucio = true; this.t += dt; const D = this.D; D.clear(); this.S.clear();
    for (const q of this.charcos) { q.t += dt; this.charco(q); } this.charcos = this.charcos.filter(q => q.t < 3);
    for (const q of this.seguidos) if (q.rio) this.riada(q); else { this.lamina(q.x, q.y0, q.y1, q.w, q.C, 1, true); if (q.llega && !calma && Math.random() < 0.8) this.gota(q.x + az(-0.5, 0.5) * q.w, q.suelo - 6, az(-240, 240), -az(140, 380), az(2, 4.5), q.suelo, q.C); } this.seguidos = [];
    for (const q of this.coronas) { q.t += dt; this.corona(q); } this.coronas = this.coronas.filter(q => q.t < (q.da ? 0.34 : 0.5));
    for (const q of this.gotas) { q.t += dt; q.vy += G9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; const v = Math.hypot(q.vx, q.vy) || 1, l = Math.min(4.2, 1.4 + v / 260) * q.r, ux = -q.vx / v, uy = -q.vy / v, a = lim((0.9 - q.t) / 0.25, 0, 1), f = (r, c, al) => D.fillStyle(c, al * a).fillCircle(q.x, q.y, r).fillTriangle(q.x - uy * r, q.y + ux * r, q.x + uy * r, q.y - ux * r, q.x + ux * (l + r - q.r), q.y + uy * (l + r - q.r)); f(q.r + 1.4, q.C.borde, 0.85); f(q.r, q.C.claro, 1); if (q.r > 3.4) D.fillStyle(q.C.brillo, a).fillCircle(q.x - q.r * 0.3, q.y - q.r * 0.3, q.r * 0.34); }
    this.gotas = this.gotas.filter(q => q.t < 0.9 && (q.y < q.suelo || q.vy < 0));
  }
}

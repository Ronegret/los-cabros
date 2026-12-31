// El mirador del cerro, dibujado por código mientras no llegan las láminas (cielo, fondo, casa, cabina): sirve para probarlo, no es el dibujo final.
// La cordillera y el mar en la misma vista, el cenador del mirador y las dos vías del funicular, una a cada lado.
import { ESCENARIOS } from '../../../shared/bronca/datos.js';
const T = '#1c1018', C = ESCENARIOS.mirador.funi, X = ESCENARIOS.mirador.x, ALTO = ESCENARIOS.mirador.tablas[0][2];
export function lienzo(G, k, w, h, f) {
  if (G.textures.exists(k)) return; const t = G.textures.createCanvas(k, w, h), c = t.getContext(); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = T; c.lineWidth = 6;
  const p = (col, P, linea = 6) => { c.beginPath(); P.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = col; c.fill(); if (linea) { c.lineWidth = linea; c.stroke(); } };
  f(c, p, (col, x, y, a, b, l = 6) => p(col, [[x, y], [x + a, y], [x + a, y + b], [x, y + b]], l)); t.refresh();
}
const onda = (x, a, b, c) => Math.sin(x / a) * b + Math.sin(x / (a * 0.37) + 2) * c;
export const VIA = { x: 780, arriba: 230, e: 1.5 }; // medidas de la lámina de las vías: medio ancho, lo que sube y puntos por unidad
export function dibuja(G) {
  lienzo(G, 'mirador_cielo', 1920, 1080, (c, p) => {
    const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#3b3f78'); g.addColorStop(0.45, '#a0648c'); g.addColorStop(0.75, '#e8936e'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080);
    // La cordillera: dos filas, la de detrás con nieve
    const pico = (base, alto, paso, f) => { const P = []; for (let x = -60, i = 0; x <= 1980; x += paso, i++) P.push([x, base - alto * (i % 2 ? 0.55 : 1) - onda(x + f, 170, alto * 0.22, alto * 0.13)]); return P; }, M = pico(640, 400, 118, 0);
    p('#6f5f8e', [...M, [1980, 1080], [-60, 1080]], 7); M.forEach(([x, y], i) => { if (i % 2 || !M[i + 1] || !M[i - 1]) return; const [a, b] = [M[i - 1], M[i + 1]], en = (q, k) => [x + (q[0] - x) * k, y + (q[1] - y) * k]; p('#efe6f0', [[x, y], en(b, 0.62), en(b, 0.4).map((v, j) => v + (j ? 34 : -14)), [x + 8, y + 70], en(a, 0.36).map((v, j) => v + (j ? 40 : 10)), en(a, 0.6)], 0); p('#b9a6c8', [[x, y], en(b, 0.62), en(b, 0.4).map((v, j) => v + (j ? 34 : -14)), [x + 8, y + 70]], 0); });
    p('#574a76', [...pico(700, 170, 150, 500), [1980, 1080], [-60, 1080]], 6);
  });
  lienzo(G, 'mirador_fondo', 2400, 900, (c, p, r) => {
    // La ciudad baja hasta el mar: manzanas con chaflán, torres y el puerto
    for (const [y, n, col, luz] of [[250, 46, ['#5c4a72', '#67527a', '#544468'], 0.25], [340, 34, ['#4a3d62', '#57466c', '#433758'], 0.4]]) for (let i = 0; i < n; i++) { const w = 2400 / n, h = 14 + (i * 53 % 97) * (i % 9 === 3 ? 1.1 : 0.42), x = i * w; r(col[i % 3], x, y - h, w + 4, 700, 5); c.fillStyle = '#f2c56e'; for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) if ((i * 7 + a * 5 + b * 3) % 10 < luz * 10) c.fillRect(x + 10 + a * (w - 20) / 3, y - h + 18 + b * 24, 8, 11); }
    const m = c.createLinearGradient(0, 430, 0, 900); m.addColorStop(0, '#5f8fa8'); m.addColorStop(1, '#27405f'); c.fillStyle = m; c.fillRect(0, 430, 2400, 470); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 430); c.lineTo(2400, 430); c.stroke();
    c.strokeStyle = '#a9cfd8'; c.lineWidth = 5; for (let i = 0; i < 60; i++) { const x = i * 397 % 2400, y = 455 + i * 71 % 420; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 + i % 4 * 18, y); c.stroke(); } c.strokeStyle = T;
    for (const x of [330, 470, 2010]) { r('#c25b45', x, 260, 14, 175, 5); r('#c25b45', x - 46, 250, 150, 14, 5); r('#8a3d34', x - 30, 264, 26, 26, 5); } // grúas del puerto
    for (const [x, y, e] of [[820, 520, 1], [1540, 600, 1.3], [1230, 480, 0.7]]) { p('#eadfd0', [[x, y], [x + 90 * e, y], [x + 74 * e, y + 24 * e], [x + 14 * e, y + 24 * e]], 5); p('#d8694e', [[x + 44 * e, y - 6], [x + 44 * e, y - 74 * e], [x + 84 * e, y - 6]], 5); }
  });
  lienzo(G, 'mirador_casa', 2000, 1500, (c, p, r) => {
    const x = u => 1000 + u * 2, y = u => 660 - u * 2;
    // Barandilla de balaustres, catalejo, farolas y banco de azulejo roto
    for (let u = -X + 12; u < X - 10; u += 22) r('#c9b9a4', x(u), y(40), 16, 80, 4); r('#e0d2bb', x(-X + 4), y(50), (X - 4) * 4, 22, 5);
    for (const u of [-330, 330]) { r('#3d4a52', x(u) - 7, y(172), 14, 344, 5); c.fillStyle = '#ffe2a0'; c.beginPath(); c.arc(x(u), y(180), 30, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); r('#3d4a52', x(u) - 24, y(166), 48, 12, 5); }
    for (const [u, l] of [[-230, 1], [230, -1]]) { r('#5b6a70', x(u) - 8, y(44), 16, 88, 5); p('#7d9198', [[x(u) - 46 * l, y(66)], [x(u) + 40 * l, y(78)], [x(u) + 44 * l, y(58)], [x(u) - 40 * l, y(46)]], 6); }
    const Z = ['#3f8f9a', '#e0a63c', '#d2573f', '#efe4cf', '#5a7fb8']; r('#d8cbb4', x(-160), y(30), 640, 60, 6); for (let i = 0; i < 50; i++) { const a = x(-157) + i % 25 * 25.300, b = y(27) + (i > 24 ? 27 : 0); p(Z[(i * 7 + (i > 24 ? 2 : 0)) % 5], [[a, b + i % 3 * 3], [a + 21, b], [a + 23 - i % 4 * 3, b + 23], [a + 3, b + 22]], 3); }
    // Cenador: su tejado es la tabla de arriba y de él salen las vías
    for (const u of [-72, 72]) { r('#8a4a3c', x(u) - 13, y(ALTO - 14), 26, (ALTO - 14) * 2, 6); r('#b06a4e', x(u) - 20, y(20), 40, 40, 6); } p('#a9503f', [[x(-85), y(ALTO)], [x(85), y(ALTO)], [x(97), y(ALTO - 20)], [x(-97), y(ALTO - 20)]], 7); r('#d8a24a', x(-97), y(ALTO - 20), 388, 16, 6); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ecdcb8' : '#c24a3a'; c.beginPath(); c.arc(x(-85) + 24 + i * 48, y(ALTO - 29), 23, 0, Math.PI); c.fill(); c.lineWidth = 4; c.stroke(); }
    // El suelo y el muro del cerro
    r('#8b6f5e', x(-X + 14), y(-20), (X - 14) * 4, 1000, 7); for (let j = 0; j < 9; j++) for (let i = 0; i < 17; i++) { const a = x(-X + 26) + i * 95 + (j % 2) * 40, b = y(-34) + j * 70; if (b < 1390 && a < x(X - 44)) r(['#97796a', '#7f6456', '#8f7160'][(i * 5 + j * 3) % 3], a, b, 78, 48, 4); } c.fillStyle = '#7f6456'; c.fillRect(x(-X + 14) + 4, 1400, (X - 14) * 4 - 8, 100);
    r('#d9c6a6', x(-X), y(2), X * 4, 34, 7); r('#b39a7c', x(-X), y(-14), X * 4, 14, 5); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x(-X) + 8, y(0), X * 4 - 16, 7);
  });
  const { e, x: AN, arriba: AR } = VIA; lienzo(G, 'mirador_via', AN * 2 * e, 660 * e, (c, p, r) => {
    const x = u => (u + AN) * e, y = u => (AR - u) * e, baja = 62; // la vía pasa por debajo de la cabina
    for (const l of [-1, 1]) {
      const a = [l * (C.x1 - 40), C.y1 - baja + 26], b = [l * (C.x0 + 54), C.y0 - baja - 35], en = q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      for (let i = 0; i <= 8; i++) { const [u, v] = en(i / 8), dentro = Math.abs(u) < X; r('#5d4438', x(u) - 5, y(v), 10, (dentro ? v : v + 460) * e, 4); if (i < 8) { const [u2, v2] = en((i + 1) / 8); c.lineWidth = 5; c.beginPath(); c.moveTo(x(u), y(v - 8)); c.lineTo(x(u2), y(Math.min(v, v2) - 60)); c.stroke(); } }
      for (let i = 0; i < 40; i++) { const [u, v] = en(i / 39); r('#6b4c3c', x(u) - 8, y(v) - 3, 16, 16, 3); } for (const [w, col, d] of [[13, T, 0], [6, '#c9b48e', 0]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x(a[0]), y(a[1] + d) - 4); c.lineTo(x(b[0]), y(b[1] + d) - 4); c.stroke(); } c.strokeStyle = T;
      const q = l * C.x0; r('#9a7f68', x(q - 82), y(C.y0 - 78), 164 * e, 400 * e, 5); r('#d9c6a6', x(q - 88), y(C.y0 - 70), 176 * e, 14 * e, 5); // la estación de abajo
    }
  });
  lienzo(G, 'mirador_cabina', 280, 170, (c, p, r) => { // el techo, a 20 puntos del borde de arriba, es donde se pisa
    r('#c8402f', 26, 34, 228, 92, 6); r('#f0dfba', 26, 88, 228, 12, 4); for (let i = 0; i < 4; i++) { r('#ffd98a', 40 + i * 53, 44, 40, 36, 5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(46 + i * 53, 48, 9, 28); } r('#8f2c22', 26, 112, 228, 16, 5);
    p('#e9c46a', [[24, 12], [256, 12], [262, 34], [18, 34]], 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(30, 16, 220, 6); for (const x of [70, 210]) { c.fillStyle = '#3d3440'; c.beginPath(); c.arc(x, 138, 15, 0, 7); c.fill(); c.lineWidth = 6; c.stroke(); }
  });
}

// Las arenas grandes, de varias plantas: el edificio se dibuja con los mismos datos que se pisan, así lo que se ve es siempre lo que hay.
// Reglas y medidas: shared/bronca/mundos.js (tablas fijas y moviles). Diseño pone el fondo (pintado.webp) detrás.
import { MUNDOS } from '../../../shared/bronca/mundos.js';
import { tablasEn } from '../../../shared/bronca/datos.js';
import { lienzo } from './mirador.js';

export const CIMA = 700, BAJOS = 420; // lo que sube y lo que baja la lámina desde el suelo
const TINTA = '#1c1018', PISO = 340, ALTO = 500; // en las piezas móviles, la línea que se pisa
const grad = (c, x0, y0, x1, y1, ...L) => { const g = c.createLinearGradient(x0, y0, x1, y1); L.forEach((k, i) => g.addColorStop(i / (L.length - 1), k)); return g; };
const rayas = (c, x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#f2b632'; c.fillRect(x, y, w, h); c.fillStyle = '#2a1c18'; for (let i = x - h; i < x + w; i += h * 2.4) { c.beginPath(); c.moveTo(i, y + h); c.lineTo(i + h, y); c.lineTo(i + h * 2.2, y); c.lineTo(i + h * 1.2, y + h); c.fill(); } c.restore(); c.lineWidth = 4; c.strokeRect(x, y, w, h); };
const bola = (c, k, a, b, r, l = 6) => { c.fillStyle = k; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); if (l) { c.lineWidth = l; c.stroke(); } };
const cruz = (c, x0, y0, x1, y1) => { for (const [l, k] of [[11, TINTA], [5, '#c9862c']]) { c.strokeStyle = k; c.lineWidth = l; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.moveTo(x1, y0); c.lineTo(x0, y1); c.stroke(); } c.strokeStyle = TINTA; };

const CASA = {
  // El valle: dos gradas con altavoces y la pista en medio
  club(c, p, r, M, W, x, y) {
    const X = M.x, S = y(0), F = y(-BAJOS); r(grad(c, 0, S, 0, F, '#3a2450', '#241636'), x(-X + 16), S + 30, 4 * X - 64, F - S - 30, 6); for (let i = 0; i < 12; i++) { const a = x(-X + 50) + i * (4 * X - 200) / 12; r('#1d1230', a, S + 84, 116, 130, 5); c.fillStyle = ['rgba(255,90,200,.5)', 'rgba(56,224,255,.5)', 'rgba(255,210,58,.5)'][i % 3]; c.fillRect(a + 10, S + 96, 96, 7); r('#1d1230', a, S + 270, 116, 330, 5); }
    for (const l of [-1, 1]) for (const [a, b, h] of [[300, 540, 115], [420, 540, 230]]) {
      const A = Math.min(x(l * a), x(l * b)), w = (b - a) * 2, H = y(h); r(grad(c, 0, H, 0, S, '#5b3a78', '#33204c'), A, H, w, (h - (h === 230 ? 115 : 0)) * 2, 6);
      for (let q = A + 24; q < A + w - 90; q += 108) { r('#1a1226', q, H + 56, 84, 146, 6); for (const [Y, R] of [[92, 20], [154, 32]]) { bola(c, '#3a3046', q + 42, H + Y, R); bola(c, '#c04a94', q + 42, H + Y, R * 0.42, 4); } }
      r(grad(c, 0, H, 0, H + 36, '#ffe0b0', '#c98650'), A - 6, H, w + 12, 26, 6); c.fillStyle = '#fff6dc'; c.fillRect(A, H + 4, w, 4); r('#ff5ac8', A + 4, H + 30, w - 8, 10, 4);
    }
    r(grad(c, 0, S, 0, S + 40, '#ffe0b0', '#b8703f'), x(-X), S, 4 * X, 34, 7); c.fillStyle = '#fff6dc'; c.fillRect(x(-X) + 6, S + 4, 4 * X - 12, 5); for (let i = 0; i < 15; i++) { const a = x(-290) + i * 78; r(['#ff5ac8', '#38e0ff', '#ffd23a'][i % 3], a, S + 12, 64, 16, 4); } r('#38e0ff', x(-X) + 4, S + 38, 4 * X - 8, 10, 4);
  },
  // La torre: un piso encima de otro, cada uno de un color, con arcos, farolillos y plantas
  santiago(c, p, r, M, W, x, y) {
    const X = M.x, S = y(0), F = y(-BAJOS), T = M.tablas.map(([a, b, h]) => [x(a), x(b), y(h)]), K = ['#c8604a', '#d99a3e', '#3f9a94', '#a8527a'];
    r(grad(c, 0, S, 0, F, '#9a5a48', '#5a3038'), x(-X + 20), S + 30, 4 * X - 80, F - S - 30, 6); for (let i = 0; i < 6; i++) for (const h of [90, 400]) { const a = x(-X + 50) + i * (4 * X - 200) / 6 + 30; r('#3a2030', a, S + h, 110, 190, 6); c.fillStyle = 'rgba(255,200,110,.55)'; c.fillRect(a + 8, S + h + 8, 94, 174); r('#6a3a30', a + 50, S + h, 10, 190, 3); }
    let abajo = S; T.forEach(([a, b, h], i) => {
      const w = b - a - 64, A = a + 32; r(grad(c, A, 0, A + w, 0, K[i], K[i], '#4a2838'), A, h + 30, w, abajo - h - 30, 5); c.fillStyle = 'rgba(40,18,40,.3)'; c.fillRect(A + 4, h + 34, w - 8, abajo - h - 38);
      const n = Math.max(1, Math.floor(w / 190)); for (let j = 0; j < n; j++) { const q = A + (j + 0.5) * w / n; c.fillStyle = grad(c, 0, h + 70, 0, abajo, '#ffcf7a', '#9a5a40'); c.beginPath(); c.moveTo(q - 46, abajo - 3); c.lineTo(q - 46, h + 118); c.arc(q, h + 118, 46, Math.PI, 0); c.lineTo(q + 46, abajo - 3); c.fill(); c.lineWidth = 6; c.stroke(); c.fillStyle = 'rgba(60,24,40,.42)'; c.fillRect(q - 43, h + 118, 86, abajo - h - 122); } abajo = h;
    });
    T.forEach(([a, b, h]) => { r(grad(c, 0, h, 0, h + 34, '#f6dcae', '#b87c4a'), a, h, b - a, 28, 6); c.fillStyle = '#fff6dc'; c.fillRect(a + 5, h + 4, b - a - 10, 4); for (let i = 0; i < (b - a) / 44 - 1; i++) { const q = a + 30 + i * 44; bola(c, ['#ffd23a', '#ff7a6a', '#7fe0c8'][i % 3], q, h + 46 + Math.sin(i * 1.3) * 5, 9, 4); } for (const q of [a + 12, b - 12]) { r('#b8583a', q - 14, h - 26, 28, 26, 4); for (const l of [-1, 0, 1]) { c.strokeStyle = '#4fae5a'; c.lineWidth = 8; c.beginPath(); c.moveTo(q, h - 26); c.quadraticCurveTo(q + l * 12, h - 48, q + l * 24, h - 52); c.stroke(); } c.strokeStyle = TINTA; } });
    r(grad(c, 0, S, 0, S + 40, '#f0c890', '#a8683f'), x(-X), S, 4 * X, 34, 7); c.fillStyle = '#fff6dc'; c.fillRect(x(-X) + 6, S + 4, 4 * X - 12, 5); for (let i = 0; i < 4 * X / 60 - 1; i++) p(['#e2574a', '#f2b632', '#3fc0b0'][i % 3], [[x(-X) + 20 + i * 60, S + 36], [x(-X) + 70 + i * 60, S + 36], [x(-X) + 45 + i * 60, S + 74]], 4);
  },
  // Tres islas de roca con hierba, cada una con su repisa
  isla(c, p, r, M, W, x, y) {
    const S = y(0), F = y(-BAJOS), roca = (a, b, h, k) => { const w = b - a, P = [[a, h], [b, h]]; for (let i = 1; i <= 7; i++) P.push([b - w * (0.03 + 0.055 * i) + (i % 2 ? 18 : -12), h + k * i / 7]); for (let i = 7; i >= 1; i--) P.push([a + w * (0.03 + 0.055 * i) + (i % 2 ? -16 : 14), h + k * i / 7]); p(grad(c, a, 0, b, 0, '#8a5a4a', '#6a4048', '#40283a'), P, 7); c.fillStyle = 'rgba(30,14,34,.28)'; for (let i = 0; i < k / 74; i++) for (let j = 0; j < w / 120; j++) c.fillRect(a + w * (0.14 + i * 0.03) + j * w * 0.62 / (w / 120), h + 66 + i * 74 + j % 2 * 20, 54, 9); },
      hierba = (a, b, h) => { const P = [[a - 6, h], [b + 6, h]], n = Math.round((b - a) / 34); for (let i = 0; i <= n; i++) P.push([b + 6 - (b - a + 12) * i / n, h + (i % 2 ? 46 : 24)]); p(grad(c, 0, h, 0, h + 44, '#8fdc5a', '#3f9a4a'), P, 6); c.fillStyle = '#dcff9a'; c.fillRect(a, h + 4, b - a, 5); },
      palma = (a, h, l) => { c.strokeStyle = TINTA; for (const [w, k] of [[26, TINTA], [15, '#9a6a40']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(a, h); c.quadraticCurveTo(a + l * 8, h - 90, a + l * 44, h - 168); c.stroke(); } c.strokeStyle = TINTA; for (const [u, v] of [[-92, -10], [-66, -56], [0, -76], [70, -52], [96, 4]]) p('#4fae4a', [[a + l * 44, h - 172], [a + l * 44 + u * 0.55, h - 190 + v * 0.9], [a + l * 44 + u, h - 156 + v], [a + l * 44 + u * 0.5, h - 162 + v * 0.45]], 5); };
    palma(x(-600), S, 1); palma(x(604), S, -1); palma(x(-205), S, -1);
    for (const [a, b, h] of M.tablas.slice(2)) { const q = h === 150; for (const u of [a + 16, b - 16]) r(grad(c, x(u) - 14, 0, x(u) + 14, 0, '#8a5a34', '#c08a50', '#6a4028'), x(u) - 12, y(h) + 20, 24, S - y(h) - 14, 4); cruz(c, x(a + 22), y(h) + 60, x(b - 22), S - 14); r(grad(c, 0, y(h), 0, y(h) + 30, '#e8b870', '#9a6238'), x(a), y(h), (b - a) * 2, 28, 5); c.lineWidth = 4; for (let i = 1; i < (b - a) / 22; i++) { c.beginPath(); c.moveTo(x(a) + i * 44, y(h) + 3); c.lineTo(x(a) + i * 44, y(h) + 26); c.stroke(); } for (let i = 0; i < (b - a) / 16; i++) p(q ? '#ff9a4a' : '#4fae4a', [[x(a) + i * 32, y(h) + 28], [x(a) + i * 32 + 32, y(h) + 28], [x(a) + i * 32 + 16, y(h) + 52 + i % 3 * 8]], 4); }
    roca(x(-M.x), x(M.x), S + 14, F - S - 14); for (const [a, b] of M.tablas.slice(0, 2)) roca(x(a), x(b), S + 14, 520); hierba(x(-M.x), x(M.x), S); for (const [a, b] of M.tablas.slice(0, 2)) hierba(x(a), x(b), S);
  },
  // Dos torres con el callejón en medio
  neon(c, p, r, M, W, x, y) {
    const S = y(0), F = y(-BAJOS), L = ['#ff4fc0', '#38e0ff', '#ffe14f', '#7dff9a'];
    for (const l of [-1, 1]) {
      const a = Math.min(x(l * M.foso), x(l * M.x)), w = (M.x - M.foso) * 2; r(grad(c, 0, S, 0, F, '#2c2350', '#17122e'), a + 10, S + 26, w - 20, F - S - 26, 6);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const u = a + 50 + i * (w - 100) / 6, on = (i * 7 + j * 5 + (l > 0 ? 2 : 0)) % 3; r('#120d24', u, S + 84 + j * 178, 96, 116, 4); if (on) { c.fillStyle = on === 1 ? 'rgba(255,190,110,.6)' : 'rgba(90,200,255,.45)'; c.fillRect(u + 8, S + 92 + j * 178, 80, 100); c.fillStyle = 'rgba(20,12,36,.7)'; c.fillRect(u + 44, S + 92 + j * 178, 7, 100); } }
      const t = l < 0 ? [M.tablas[0], M.tablas[2]] : [M.tablas[1], M.tablas[3]]; t.forEach(([q, z, h], i) => { const A = x(q), Z = x(z), H = y(h), b = i ? y(t[0][2]) : S; for (const u of [A + 26, Z - 26]) r(grad(c, u - 12, 0, u + 12, 0, '#3a3160', '#6a5a94', '#2a2248'), u - 11, H + 30, 22, (i && (u < x(t[0][0]) || u > x(t[0][1])) ? S : b) - H - 30, 4); c.fillStyle = 'rgba(20,12,40,.45)'; c.fillRect(A + 40, H + 40, Z - A - 80, b - H - 40);
        r('#1d1638', A + 60, H + 62, Z - A - 120, 74, 6); c.strokeStyle = L[(i * 2 + (l > 0)) % 4]; c.lineWidth = 7; c.strokeRect(A + 72, H + 74, Z - A - 144, 50); c.lineWidth = 6; c.strokeStyle = L[(i * 2 + 1 + (l > 0)) % 4]; c.beginPath(); for (let k = 0; k < 6; k++) { const u = A + 102 + k * (Z - A - 214) / 5; c.moveTo(u - 12, H + 88); c.lineTo(u + 12, H + 88 + k % 2 * 22); c.lineTo(u - 8, H + 110); } c.stroke(); c.strokeStyle = TINTA; });
      t.forEach(([q, z, h], i) => { r(grad(c, 0, y(h), 0, y(h) + 34, '#8f84c8', '#3a3168'), x(q), y(h), (z - q) * 2, 30, 6); c.fillStyle = '#e4dcff'; c.fillRect(x(q) + 5, y(h) + 4, (z - q) * 2 - 10, 5); r(L[i + (l > 0 ? 2 : 0)], x(q) + 8, y(h) + 32, (z - q) * 2 - 16, 9, 3); });
      r(grad(c, 0, S, 0, S + 40, '#a096d8', '#40376e'), a, S, w, 34, 7); c.fillStyle = '#f0eaff'; c.fillRect(a + 6, S + 4, w - 12, 5); r(l < 0 ? '#ff4fc0' : '#38e0ff', a + 4, S + 38, w - 8, 11, 4); r('#ffe14f', l < 0 ? a + w - 26 : a, S + 6, 26, 28, 4);
      const v = l < 0 ? a + w - 6 : a - 58; r('#1d1638', v, S + 90, 64, 330, 6); for (let k = 0; k < 4; k++) { c.strokeStyle = L[(k + (l > 0)) % 4]; c.lineWidth = 7; c.strokeRect(v + 14, S + 106 + k * 78, 36, 48); } c.strokeStyle = TINTA;
    }
  },
  // La montaña: pirámide de cinco escalones con su escalera central
  templo(c, p, r, M, W, x, y) {
    const X = M.x, S = y(0), F = y(-BAJOS), L = [[-X, X, 0], ...M.tablas]; r(grad(c, 0, S, 0, F, '#b8844a', '#6a4430'), x(-X + 14), S + 26, 4 * X - 56, F - S - 26, 6);
    const sillar = (a, b, h, z) => { c.fillStyle = 'rgba(70,36,26,.3)'; for (let j = 0, q = h + 58; q < z - 8; q += 48, j++) { c.fillRect(a + 8, q, b - a - 16, 4); for (let u = a + 60 + j % 2 * 50; u < b - 20; u += 104) c.fillRect(u, q + 4, 4, Math.min(44, z - q - 6)); } }; sillar(x(-X + 14), x(X - 14), S, F);
    L.forEach(([a, b, h], i) => { if (!i) return; const A = x(a) + 14, B = x(b) - 14, H = y(h), Z = y(L[i - 1][2]); p(grad(c, A, 0, B, 0, '#d8a45c', '#b07c48', '#7a5036'), [[A, H + 24], [B, H + 24], [B + 8, Z], [A - 8, Z]], 6); c.fillStyle = 'rgba(64,30,36,.26)'; c.fillRect(A, H + 30, B - A, Z - H - 34); sillar(A, B, H, Z); for (let u = A + 70, k = 0; u < B - 60; u += 128, k++) if (Math.abs(u - W / 2) > 100) { c.strokeStyle = 'rgba(80,40,30,.75)'; c.lineWidth = 6; c.beginPath(); if ((k + i) % 3 === 0) c.arc(u, H + 108, 22, 0, 7); else if ((k + i) % 3 === 1) { c.moveTo(u - 22, H + 126); c.lineTo(u, H + 88); c.lineTo(u + 22, H + 126); } else { c.moveTo(u - 24, H + 98); c.lineTo(u + 24, H + 98); c.moveTo(u - 24, H + 116); c.lineTo(u + 24, H + 116); } c.stroke(); c.strokeStyle = TINTA; } });
    const top = y(L[4][2]); for (let q = S - 30, k = 0; q > top + 30; q -= 30, k++) r(k % 2 ? '#8a5c3c' : '#9c6a44', W / 2 - 66, q, 132, 30, 3);
    for (const [a, b, h] of L.slice(1)) { r(grad(c, 0, y(h), 0, y(h) + 34, '#ffe2a0', '#c08a4c'), x(a), y(h), (b - a) * 2, 30, 6); c.fillStyle = '#fff6d0'; c.fillRect(x(a) + 5, y(h) + 4, (b - a) * 2 - 10, 5); }
    for (const l of [-1, 1]) { const q = x(l * 74); r('#c08a4c', q - 12, top - 62, 24, 62, 4); p('#ff9a3a', [[q - 16, top - 62], [q - 6, top - 104], [q + 4, top - 84], [q + 14, top - 62]], 4); }
    r(grad(c, 0, S, 0, S + 40, '#f8d890', '#b07a40'), x(-X), S, 4 * X, 34, 7); c.fillStyle = '#fff6d0'; c.fillRect(x(-X) + 6, S + 4, 4 * X - 12, 5);
  },
};
// Cómo se sostiene lo que se mueve: [color, por debajo, ancho]. Por arriba, cables; por debajo, un chorro de vapor o una columna
const APOYO = { obra: [0x2c2430], club: [0x2c2430], santiago: [0x5a3038], neon: [0x17122e], isla: [0xeaf6ff, 1, 46], templo: [0x9a6a44, 1, 44], tren: null, luna: null, galeon: [0xc9a66a], glaciar: [0xbfe6f5, 1, 40] };
// Lo que se mueve: el montacargas lleva barandilla detrás y la viga cuelga de dos cables
const MOVIL = {
  club: (c, p, r, w, sube) => { if (sube) { r('#33204c', 34, PISO - 78, w - 68, 80, 6); bola(c, '#241636', w * 0.32, PISO - 42, 26); bola(c, '#241636', w * 0.68, PISO - 42, 26); bola(c, '#ff5ac8', w * 0.32, PISO - 42, 9, 4); bola(c, '#38e0ff', w * 0.68, PISO - 42, 9, 4); } r(grad(c, 0, PISO, 0, PISO + 30, '#fff0d0', '#c98650'), 4, PISO, w - 8, 24, 6); r('#5b3a78', 12, PISO + 24, w - 24, 38, 6); r(sube ? '#ffd23a' : '#38e0ff', 20, PISO + 50, w - 40, 9, 3); },
  santiago: (c, p, r, w) => { r('#8a4a34', 8, PISO - 74, w - 16, 10, 4); for (let i = 0; i < 7; i++) r('#8a4a34', 12 + i * (w - 32) / 6, PISO - 66, 8, 68, 3); r(grad(c, 0, PISO, 0, PISO + 30, '#f6dcae', '#b87c4a'), 4, PISO, w - 8, 26, 6); for (let i = 0; i < 5; i++) p(['#e2574a', '#f2b632', '#3fc0b0'][i % 3], [[14 + i * (w - 28) / 5, PISO + 26], [14 + (i + 1) * (w - 28) / 5, PISO + 26], [14 + (i + 0.5) * (w - 28) / 5, PISO + 60]], 4); },
  isla: (c, p, r, w, sube) => {
    if (sube) { r(grad(c, 0, PISO, 0, PISO + 40, '#c89058', '#6a4028'), 4, PISO, w - 8, 36, 12); for (const q of [8, w - 34]) { bola(c, '#f0c890', q + 13, PISO + 19, 15, 5); bola(c, '#b87c4a', q + 13, PISO + 19, 6, 3); } return; }
    c.lineWidth = 5; for (const q of [0.2, 0.8]) { c.beginPath(); c.moveTo(w * q, PISO); c.lineTo(w * (0.5 + (q - 0.5) * 1.1), 190); c.stroke(); } const R = w * 0.42; for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff6a5a', '#ffe6b0'][i % 2]; c.beginPath(); c.moveTo(w / 2 - R + i * R * 0.4, 196); c.quadraticCurveTo(w / 2 - R + i * R * 0.4 - (2 - i) * 8, 20, w / 2, 8); c.quadraticCurveTo(w / 2 - R + (i + 1) * R * 0.4 - (1 - i) * 8, 20, w / 2 - R + (i + 1) * R * 0.4, 196); c.closePath(); c.fill(); c.stroke(); }
    r(grad(c, 0, PISO, 0, PISO + 30, '#e8b870', '#9a6238'), 4, PISO, w - 8, 28, 6); r('#a8623a', 40, PISO + 28, w - 80, 26, 6);
  },
  neon: (c, p, r, w, sube) => { r(grad(c, 0, PISO, 0, PISO + 30, '#a096d8', '#40376e'), 4, PISO, w - 8, 26, 6); r('#1d1638', 12, PISO + 26, w - 24, 66, 6); c.lineWidth = 6; c.strokeStyle = sube ? '#ffe14f' : '#7dff9a'; c.strokeRect(24, PISO + 38, w - 48, 42); c.strokeStyle = sube ? '#ff4fc0' : '#38e0ff'; c.beginPath(); for (let i = 0; i < 5; i++) { const u = 56 + i * (w - 112) / 4; c.moveTo(u - 10, PISO + 50); c.lineTo(u + 8, PISO + 50 + i % 2 * 18); c.lineTo(u - 6, PISO + 68); } c.stroke(); c.strokeStyle = TINTA; },
  tren: (c, p, r, w) => { for (const q of [0.14, 0.86]) { r('#5a6078', w * q - 5, PISO - 44, 10, 48, 3); c.fillStyle = 'rgba(200,240,255,.55)'; c.beginPath(); c.ellipse(w * q, PISO - 48, 46, 9, 0, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); } r(grad(c, 0, PISO, 0, PISO + 30, '#eef1fa', '#8d95b4'), 4, PISO, w - 8, 26, 8); p('#3a4058', [[30, PISO + 26], [w - 30, PISO + 26], [w - 64, PISO + 58], [64, PISO + 58]], 6); r('#ff5ac8', 18, PISO + 14, 40, 9, 0); r('#38c8e8', w - 58, PISO + 14, 40, 9, 0); },
  luna: (c, p, r, w, sube) => { if (sube) { p(grad(c, 0, PISO, 0, PISO + 90, '#b9bdd4', '#5b5f7c'), [[4, PISO], [w - 4, PISO], [w - 22, PISO + 44], [w * 0.66, PISO + 84], [w * 0.36, PISO + 74], [20, PISO + 40]], 7); for (const [a, b, q] of [[0.3, 30, 13], [0.62, 36, 17], [0.5, 60, 8]]) bola(c, '#767a96', w * a, PISO + b, q, 3); r('#dfe5f5', 4, PISO, w - 8, 10, 4); } else { r('#3a72c4', 8, PISO + 24, w * 0.24, 44, 4); r('#3a72c4', w * 0.76 - 8, PISO + 24, w * 0.24, 44, 4); r(grad(c, 0, PISO + 20, 0, PISO + 80, '#f2d58a', '#a87838'), w * 0.3, PISO + 20, w * 0.4, 62, 6); r(grad(c, 0, PISO, 0, PISO + 24, '#ffffff', '#9aa2c0'), 4, PISO, w - 8, 20, 6); } },
  galeon: (c, p, r, w) => { p(grad(c, 0, PISO, 0, PISO + 70, '#a87448', '#5a3426'), [[4, PISO], [w - 4, PISO], [w - 30, PISO + 62], [30, PISO + 62]], 7); r('#d8a24a', 2, PISO, w - 4, 16, 5); c.lineWidth = 4; c.beginPath(); c.moveTo(18, PISO + 36); c.lineTo(w - 18, PISO + 36); c.stroke(); },
  glaciar: (c, p, r, w) => { p(grad(c, 0, PISO, 0, PISO + 90, '#dff5ff', '#6fb4d6'), [[4, PISO], [w - 4, PISO], [w * 0.86, PISO + 40], [w * 0.7, PISO + 34], [w * 0.52, PISO + 88], [w * 0.34, PISO + 40], [w * 0.14, PISO + 46]], 7); r('#ffffff', 4, PISO, w - 8, 16, 6); },
  templo: (c, p, r, w) => { p(grad(c, 0, PISO, 0, PISO + 70, '#e8bc70', '#8a5c3c'), [[4, PISO], [w - 4, PISO], [w - 26, PISO + 66], [26, PISO + 66]], 6); r('#ffe2a0', 4, PISO, w - 8, 18, 5); bola(c, '#3f9ab0', w / 2, PISO + 42, 13, 5); },
};
// Las que ya tienen piezas de diseño con acabado real: qué lámina es cada cosa, su media anchura en unidades de juego y en qué fila se pisa
export const PIEZAS = { obra: { cima: 330, losas: [['losa', 180, 40], ['losa_corta', 110, 40]], moviles: [['montacargas', 95, 370], ['montacargas', 95, 370], ['montacargas', 95, 370], ['viga', 160, 335], ['palet', 75, 275]], mas: ['pilar', 'guia'] },
  // templo: los escalones van en la casa; cada losa lleva su pilar pegado, que se recorta en el bordillo (pie: lo que baja del suelo, en puntos)
  templo: { cima: 530, losas: [], moviles: [['losa', 50, 20], ['losa', 50, 20]], mas: [], pie: 70 },
  // isla: las tres islas y sus tarimas van en la casa; el chorro sale por detrás (cuarto dato: a qué altura del montón va)
  isla: { cima: 330, losas: [], moviles: [['chorro', 46, 20, -10.3], ['chorro', 46, 20, -10.3], ['globo', 78, 640]], mas: [], solas: 1 },
  santiago: { cima: 540, losas: [], moviles: [['balcon', 58, 20, -10.3], ['balcon', 58, 20, -10.3]], mas: [], solas: 1 },
  club: { cima: 410, losas: [], moviles: [['cabina', 92, 200], ['dron', 62, 30], ['dron', 62, 30]], mas: [], pie: 220 },
  neon: { cima: 350, losas: [], moviles: [['taxi', 84, 40], ['placa', 80, 40]], mas: [], pie: 400 },
  glaciar: { cima: 505, losas: [], moviles: [['cabina', 62, 360], ['pilar', 58, 20, -10.3]], mas: [], solas: 1, cable: [0, 17.5] },
  luna: { cima: 350, losas: [], moviles: [['disco', 70, 70], ['disco', 70, 70], ['nave', 84, 50]], mas: [], pie: 2000, gira: 2 } };
export const pintada = esc => !!PIEZAS[esc]; // ya con las láminas de diseño
export const cima = esc => PIEZAS[esc]?.cima || (entera(esc) ? CIMA : 330);
export const piezas = esc => { const P = PIEZAS[esc]; return P ? [...new Set([...P.losas, ...P.moviles].map(q => q[0]).concat(P.mas))] : []; };
const flecha = G => lienzo(G, 'lu_flecha', 60, 60, (c, p) => p('#ffffff', [[30, 6], [54, 34], [38, 34], [38, 54], [22, 54], [22, 34], [6, 34]], 5));
// entera: el edificio también lo dibuja este archivo (no hay láminas de la estructura ni lo pinta mundos.js)
export const entera = esc => !!MUNDOS[esc]?.grande && !!MUNDOS[esc].laminas && !PIEZAS[esc];
export function dibujaPlantas(G, esc) {
  flecha(G); if (PIEZAS[esc]) return; const M = MUNDOS[esc]; M.moviles.forEach((m, i) => lienzo(G, `lu_${esc}${i}`, m.w * 4, ALTO, (c, p, r) => MOVIL[esc](c, p, r, m.w * 4, m.y0 !== undefined, m))); if (!entera(esc)) return; const W = 4 * Math.max(M.x, ...M.tablas.flat().map(Math.abs).filter(v => v < 700)) + 480, x = v => W / 2 + v * 2, y = v => (CIMA - v) * 2; lienzo(G, `${esc}_casa`, W, (CIMA + BAJOS) * 2, (c, p, r) => CASA[esc](c, p, r, M, W, x, y));
}
// Las plataformas en marcha, con sus cables y una flecha que dice hacia dónde van a salir
export class Plantas {
  constructor(g, esc) {
    const M = this.M = MUNDOS[esc]; Object.assign(this, { g, esc, t: 0 }); this.todo = []; const mete = (o, d) => { this.todo.push(o.setDepth(d)); return o; };
    const P = PIEZAS[esc]; if (P?.losas.length) this.fijas(M, P, mete); this.pie = P?.pie;
    this.L = M.moviles.map((m, i) => ({ m, sube: m.y0 !== undefined, im: mete(P ? this.pieza(P.moviles[i], m.w) : g.add.image(0, 0, `lu_${esc}${i}`).setOrigin(0.5, PISO / ALTO).setScale(0.5), P?.moviles[i][3] ?? -9), alza: P ? P.moviles[i][2] / 2 * m.w / P.moviles[i][1] - 4 : 0, cab: (P?.pie || P?.solas || !APOYO[esc] || ['isla', 'glaciar'].includes(esc) && m.y0 === undefined ? [] : P ? [0] : m.y0 !== undefined && APOYO[esc][1] ? [0] : [-1, 1]).map(l => Object.assign(mete(g.add.rectangle(0, 0, 4, 10, APOYO[esc]?.[0], esc === 'isla' ? 0.55 : 1).setOrigin(0.5, APOYO[esc]?.[1] ? 0 : 1), -9.2), { l })), fl: mete(g.add.image(0, 0, 'lu_flecha').setScale(0.62), -8.9) }));
    // El cable del teleférico cruza la pantalla entera a la altura que trae la cabina
    if (P?.cable) { const { im } = this.L[P.cable[0]]; this.hilo = [[6.5, 0x17132a], [3.5, 0x504f7a]].map(([h, c]) => mete(g.add.rectangle(0, 0, 4200, h, c), -10.2)); this.hilo.y = im.scaleY * (P.cable[1] - im.displayOriginY); }
    // El chorro de la isla y el mástil de los balcones siguen hacia abajo con otro tramo del mismo dibujo: en un móvil de pie se ve hasta muy hondo
    if (P?.solas) this.L.forEach((o, n) => { if (!o.sube) return; const i = this.pieza(P.moviles[n], o.m.w), H = i.height; o.baja = (H - 340) * i.scaleY; o.cola = mete(i.setCrop(0, 320, i.width, H - 320), -10.31); });
  }
  pieza([k, ancho, fila], w) { const T = this.g.textures.get(`${this.esc}_${k}`).getSourceImage(); return this.g.add.image(0, 0, `${this.esc}_${k}`).setOrigin(0.5, fila / T.height).setScale(0.5 * w / ancho); }
  // Losas, los pilares que las sujetan (cada uno baja hasta la planta de debajo) y los raíles de los montacargas
  fijas(M, P, mete) {
    const g = this.g, e = this.esc;
    for (const [a, b, h] of M.tablas) {
      const w = (b - a) / 2, L = P.losas.reduce((x, y) => (Math.abs(y[1] - w) < Math.abs(x[1] - w) ? y : x)); mete(this.pieza(L, w).setPosition((a + b) / 2, -h), -9.6);
      for (const q of [a + 38, b - 38]) { const d = Math.max(0, ...M.tablas.filter(t => t[2] < h && q > t[0] + 4 && q < t[1] - 4).map(t => t[2])), alto = Math.min(600, (h - d) * 2 - 60); mete(g.add.image(q, -h + 30, `${e}_pilar`).setOrigin(0.5, 10 / 620).setScale(0.5).setCrop(0, 10, 80, alto), -9.8); if ((h - d) * 2 - 60 > 600) mete(g.add.image(q, -h + 330, `${e}_pilar`).setOrigin(0.5, 10 / 620).setScale(0.5).setCrop(0, 10, 80, (h - d) * 2 - 660), -9.81); }
    }
    M.moviles.forEach((m, i) => { if (m.y0 === undefined) return; const s = 0.5 * m.w / P.moviles[i][1], fuera = Math.abs(m.x) > M.x, top = m.y1 + 190, fin = fuera ? -BAJOS : 0, k = `${e}_rail${i}`, n = Math.ceil((top - fin) / (200 * s)); lienzo(g, k, 80, n * 200, c => { const T = g.textures.get(`${e}_guia`).getSourceImage(); for (let j = 0; j < n; j++) c.drawImage(T, 0, j * 200); }); for (const l of [-1, 1]) mete(g.add.image(m.x + l * 200 * s, -fin, k).setOrigin(0.5, 1).setScale(s), -10.2); });
  }
  fin() { for (const o of this.todo) o.destroy(); }
  paso(s, k, dt) {
    if (this.hilo) for (const h of this.hilo) h.y = this.L[PIEZAS[this.esc].cable[0]].im.y + this.hilo.y;
    this.t += dt; const V = this.g.cameras.main.worldView, A = tablasEn(this.esc, s.ga), Z = tablasEn(this.esc, s.gn), q = s.pausa ? 1 : k, n = this.M.tablas.length;
    this.L.forEach((o, i) => {
      const a = A[n + i], z = Z[n + i], m = o.m, x = (a[0] + a[1] + (z[0] - a[0]) * 2 * q) / 200, y = -(a[2] + (z[2] - a[2]) * q) / 100, d = o.sube ? z[2] - a[2] : z[0] - a[0]; o.im.setPosition(x, y); if (d && PIEZAS[this.esc]?.gira === i) o.im.setFlipX(d < 0); o.cola?.setPosition(x, y + o.baja); if (this.pie && o.sube) o.im.setCrop(0, 0, o.im.width, Math.max(1, this.pie - y * 2));
      const ap = APOYO[this.esc] || []; for (const c of o.cab) if (ap[1]) c.setPosition(x, y + 16).setSize(ap[2] + (this.esc === 'isla' ? Math.sin(this.t * 11 + i) * 6 : 0), Math.max(10, V.bottom - y + 40)); else c.setPosition(x + c.l * m.w * 0.68, y - (o.alza || -4)).setSize(4, Math.max(10, y - V.y + 80));
      const va = d || (o.sube ? (m.y0 + m.y1) / 2 + y : (m.x0 + m.x1) / 2 - x), para = !d; o.fl.setPosition(x, y + (o.sube ? 30 : 22)).setRotation(o.sube ? (va > 0 ? 0 : Math.PI) : va > 0 ? Math.PI / 2 : -Math.PI / 2).setTint(para ? 0xffe14f : 0x8dff9a).setAlpha(para && Math.sin(this.t * 14) < 0 ? 0.25 : 1);
    });
  }
}

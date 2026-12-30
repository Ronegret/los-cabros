// Tráiler de la portada: una pelea entera dibujada en un lienzo con las posturas del juego. Sin vídeo ni bibliotecas.
// const t = await trailer(canvas, archivo => url); t.fin() lo apaga. t.foto(s) congela un segundo.
const TINTA = '#240f08', VERDE = '#2FA84F', AZUL = '#5B8DEF', ORO = '#FFB21E', PI = Math.PI;
export const DURA = 11.6;
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tr = (t, a, b) => lim((t - a) / (b - a)), sale = x => 1 - (1 - x) ** 3, entra = x => x ** 3, suave = x => x * x * (3 - 2 * x), rebota = x => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
const E = { l: x => x, s: sale, e: entra, m: suave };
// Coreografía. x en altos de cuerpo desde el centro, y hacia arriba. f: dibujos repartidos en el tramo; v: dibujos por segundo si se repiten; arco: altura del salto; g: giro
const REP = 'reposo_00 reposo_03 reposo_06 reposo_09', CORRE = 'dash_00 dash_01 dash_03 dash_04 dash_05 dash_07';
const G = {
  rodrigo: [
    { t: 0, f: REP, v: 6, x: -1.75 }, { t: 1.1, f: CORRE, v: 15, x: [-1.9, -.5], e: 'e' }, { t: 1.62, f: 'puno_02', x: -.49 }, { t: 1.84, f: 'puno_04 reposo_00', x: [-.49, -.8], e: 's' }, { t: 2.12, f: REP, v: 6, x: -.8 },
    { t: 2.34, f: 'cubre_01', x: -.8 }, { t: 2.46, f: 'cubregolpe_00 cubregolpe_02', x: [-.8, -.98], e: 's' }, { t: 2.8, f: 'jab_00', x: [-.98, -.8], e: 'e' }, { t: 2.9, f: 'jab_01', x: [-.62, -.58], e: 's' }, { t: 3.04, f: 'directo_00', x: [-.58, -.5] }, { t: 3.13, f: 'directo_02', x: [-.46, -.4], e: 's' }, { t: 3.31, f: 'golpeup_00', x: [-.4, -.3] }, { t: 3.44, f: 'golpeup_03', x: [-.26, -.2], e: 's' },
    { t: 3.72, f: 'aterriza_00', x: -.2 }, { t: 3.8, f: 'salto_00 salto_03', x: [-.2, .1], y: [0, .8], e: 's' }, { t: 4.08, f: 'aire3_00', x: [.1, .2], y: [.8, .86], e: 's' }, { t: 4.24, f: 'aire3_03 aire3_06', x: [.24, .34], y: [.86, .7], e: 's' }, { t: 4.42, f: 'aire3_06', x: [.34, .2], y: [.7, 0], e: 'e' }, { t: 4.66, f: 'aterriza_00 aterriza_02', x: .2 }, { t: 4.92, f: REP, v: 6, x: [.2, -.35], e: 'm' }, { t: 5.5, f: REP, v: 6, x: -.35 },
    { t: 6.68, f: 'dano_00', x: [-.35, -.42], e: 's' }, { t: 6.86, f: 'vuela_00 vuela_02 vuela_03', x: [-.42, -1.35], arco: .5, e: 'l' }, { t: 7.28, f: 'rueda_01 rueda_03 rueda_05 rueda_06', x: [-1.35, -1.85], e: 's' }, { t: 7.6, f: 'pesazo_00', x: -1.85 }, { t: 8.5, f: 'pesazo_00', x: [-1.85, -.35], e: 'e' }, { t: 8.72, f: 'pesazo_02', x: [-.35, -.3], e: 's' }, { t: 9.3, f: 'pesazo_05', x: -.3 }, { t: 9.5, f: REP, v: 6, x: -.3 }],
  charles: [
    { t: 0, f: REP, v: 6, x: 1.75 }, { t: 1.1, f: CORRE, v: 15, x: [1.9, .5], e: 'e' }, { t: 1.62, f: 'puno_02', x: .49 }, { t: 1.84, f: 'puno_04 reposo_00', x: [.49, .75], e: 's' }, { t: 2.12, f: 'reposo_03', x: .75 },
    { t: 2.24, f: 'patadagiro_01 patadagiro_02', x: [.75, .1], e: 'm' }, { t: 2.44, f: 'patadagiro_04', x: [.08, -.02], e: 's' }, { t: 2.66, f: 'patadagiro_05 reposo_00', x: [-.02, .06] }, { t: 2.92, f: 'dano_00', x: [.06, .16], e: 's' }, { t: 3.09, f: 'dano_02', x: .16 }, { t: 3.14, f: 'dano_00', x: [.2, .32], e: 's' }, { t: 3.36, f: 'dano_02', x: .32 },
    { t: 3.46, f: 'vuela_00 vuela_02 vuela_03', x: [.32, .72], y: [0, .85], e: 's' }, { t: 4.28, f: 'vuela_05', x: [.72, 1.2], y: [.85, 0], e: 'e' }, { t: 4.46, f: 'vuela_02', x: [1.2, 1.5], arco: .28 }, { t: 4.72, f: 'tirado_01', x: 1.5 }, { t: 5.08, f: 'levanta_01 levanta_02', x: 1.5 }, { t: 5.36, f: 'trago_00', x: 1.5 }, { t: 5.5, f: 'trago_02 trago_04', v: 5, x: 1.5 }, { t: 6.08, f: 'trago_07', x: 1.5 },
    { t: 6.2, f: CORRE, v: 18, x: [1.5, .5], e: 'e' }, { t: 6.56, f: 'barrigazo_00', x: [.5, .4] }, { t: 6.66, f: 'barrigazo_02 barrigazo_04', x: [.22, .06], e: 's' }, { t: 7.1, f: 'barrigazo_07', x: [.06, .2] }, { t: 7.3, f: 'burla_13', x: .2 }, { t: 8.3, f: 'cubre_01', x: .2 },
    { t: 8.73, f: 'dano_00', x: [.24, .34], e: 's' }, { t: 9.04, f: 'vuela_00 vuela_02 vuela_03 vuela_05', x: [.34, 4.2], y: [0, 1.7], e: 'e', gira: 3 }, { t: 9.6, f: 'vuela_05', x: 9 }],
};
// Impactos: t, x, y, fuerza (0 a 3), color de quien pega
const IMP = [[1.62, 0, .72, 2, ORO], [2.46, -.5, .82, 1, AZUL], [2.92, -.08, .74, 0, VERDE], [3.14, .08, .74, 1, VERDE], [3.46, .16, .98, 2, VERDE], [4.26, .62, 1.24, 2, VERDE], [4.45, 1.2, .12, 1, ORO], [6.68, -.3, .55, 2, AZUL], [8.73, .16, .72, 3, VERDE]];
const PARA = [.12, .07, .05, .06, .14, .13, .05, .15, .34]; // cada impacto congela la acción un instante
const POLVO = [[1.86, -.7], [1.86, .7], [4.45, 1.2], [4.7, .2], [4.72, 1.5], [6.24, 1.4], [7.3, -1.4], [8.52, -1.7], [3.82, -.2]];
// Cámara: t, x, y, zoom
const CAM = [[0, 0, 0, 1.0], [1.1, 0, 0, .98], [1.6, 0, 0, 1.16], [2.2, -.1, 0, 1.12], [3.3, -.1, .02, 1.22], [3.6, .1, .3, 1], [4.25, .4, .55, .98], [4.55, .7, .1, 1.02], [5.35, 1.1, .02, 1.16], [6.1, 1.18, .02, 1.24], [6.6, .1, 0, 1.08], [7.2, -.5, .02, 1], [7.7, -1.5, .02, 1.18], [8.45, -1.58, .02, 1.26], [8.72, -.02, 0, 1.24], [9.1, .06, .02, 1.3], [9.6, -.2, 0, 1.05], [DURA, -.2, 0, 1.1]];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mez = (h, k, o = [255, 255, 255]) => 'rgb(' + rgb(h).map((v, i) => Math.round(v + (o[i] - v) * k)) + ')';
for (const l of Object.values(G)) l.forEach((s, i) => { s.d = (l[i + 1]?.t ?? DURA) - s.t; s.f = s.f.split(' '); });
// tiempo de pared -> tiempo de la acción, con las congelaciones
const accion = s => { let q = s; for (let i = 0; i < IMP.length; i++) { const a = IMP[i][0] + .02; if (q <= a) break; q = Math.max(a, q - PARA[i]); } return q; };
const TOTAL = DURA + PARA.reduce((a, b) => a + b, 0);

export async function trailer(c, url, { quieto = false, listo } = {}) {
  const g = c.getContext('2d'), I = {}, tinte = {}, J = {}; let W, H, k, A, P, v, vivo = true, u = 0, s = 0, id = 0;
  const pide = async n => { const i = new Image(); i.src = url(n + '.webp'); await i.decode(); I[n] = i; };
  await Promise.all([document.fonts?.load('40px Anton'), ...'rodrigo charles'.split(' ').flatMap(n => [pide(n), fetch(url(n + '.json')).then(r => r.json()).then(j => { J[n] = j; })]), ...'fondo publico-1 publico-2 barra jamon-a jamon-b jamon-c rayos trama expl_t expl_a expl_b expl_c cara-rodrigo cara-charles cara-rodrigo-gana'.split(' ').map(pide)]);
  const mide = () => { const w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, d = Math.min(1.75, devicePixelRatio || 1); k = Math.min(d, Math.sqrt(2.4e6 / (w * h))); c.width = w * k; c.height = h * k; W = w; H = h; v = H > W; A = v ? Math.min(H * .25, W * .52) : H * .385; P = H * (v ? .585 : .74); };
  const pinta = (f, col) => tinte[f + col] ??= (() => { const l = document.createElement('canvas'), i = I[f]; l.width = i.width; l.height = i.height; const x = l.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, l.width, l.height); return l; })();
  const poli = (L, col, b = 0) => { g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); if (b) { g.lineWidth = b * 2; g.lineJoin = 'round'; g.strokeStyle = TINTA; g.stroke(); } g.fillStyle = col; g.fill(); };
  const rayos = (x, y, r, col, giro, a = 1) => { g.save(); g.translate(x, y); g.rotate(giro); g.globalAlpha = a; g.drawImage(pinta('rayos', col), -r, -r, 2 * r, 2 * r); g.restore(); };
  const estrella = (x, y, r, cols, giro, n = 11) => { for (const [q, col, b] of [[1, cols[0], r * .05], [.7, cols[1], 0], [.42, '#fff', 0]]) poli([...Array(n * 2)].map((_, i) => { const a = giro + i * PI / n, z = r * q * (i % 2 ? .5 : [1, .8, .94, .76][i / 2 % 4]); return [x + Math.cos(a) * z * 1.12, y + Math.sin(a) * z]; }), col, b); };
  const lineas = (x, y, n, r0, col, sem) => { const R = Math.hypot(W, H); let q = sem * 7919 + 3; const az = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = az() * 2 * PI, w = .005 + az() * .016, d = r0 * (1 + az() * .7); poli([[x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d], [x + Math.cos(a - w) * R, y + Math.sin(a - w) * R], [x + Math.cos(a + w) * R, y + Math.sin(a + w) * R]], col); } };
  const humo = (x, y, r, q, cols) => { if (q >= 1 || q < 0) return; const f = Math.floor(q * 16); 'tabc'.split('').forEach((z, i) => g.drawImage(pinta('expl_' + z, i ? cols[i - 1] : TINTA), f % 4 * 256, (f >> 2) * 256, 256, 256, x - r, y - r, 2 * r, 2 * r)); };
  // estado de un luchador en el instante t
  const pose = (q, t) => { const l = G[q]; let i = l.length - 1; while (i && l[i].t > t) i--; const S = l[i], w = lim((t - S.t) / S.d), e = E[S.e || 'l'](w), va = z => Array.isArray(z) ? z[0] + (z[1] - z[0]) * e : z || 0, n = S.f.length;
    return { S, w, f: S.f[S.v ? Math.floor((t - S.t) * S.v) % n : Math.min(n - 1, Math.floor(w * n))], x: va(S.x), y: va(S.y) + (S.arco ? Math.sin(w * PI) * S.arco : 0), r: S.gira ? S.gira * e : 0, vx: Array.isArray(S.x) ? (S.x[1] - S.x[0]) / S.d : 0 }; };
  const persona = (q, p, l, alfa = 1, plano, ex = 1, ey = 1) => { const b = J[q][p.f]; if (!b) return; const z = A / 504, hoja = plano ? pinta(q, plano) : I[q]; g.save(); g.globalAlpha = alfa; g.translate(p.x * A, P - p.y * A); if (p.r) { g.translate(0, -A / 2); g.rotate(p.r * l); g.translate(0, A / 2); } g.scale(l * z * ex, z * ey); g.drawImage(hoja, b[0], b[1], b[2], b[3], b[4], b[5], b[2], b[3]); g.restore(); };
  // fondo por capas: px del dibujo por alto de cuerpo
  const capa = (n, y, par, cx, dy = 0) => { const i = I[n], z = A / 330 / 1.4; g.drawImage(i, -i.width * z / 2 + cx * par * A, P + (500 - 1587) * A / 330 + y * z + dy, i.width * z, i.height * z); };
  const vineta = (t) => { // presentación con los retratos
    const pi = sale(tr(t, 0, .22)), pf = entra(tr(t, .92, 1.14)), off = (1 - pi + pf) * (v ? W : W * .62), cx = W / 2; if (pf >= 1) return; const inc = v ? 0 : W * .07;
    for (const [q, l, col] of [['rodrigo', -1, VERDE], ['charles', 1, AZUL]]) { g.save(); g.translate(l * off, 0); const Q = v ? (l < 0 ? [[-9, -9], [W + 9, -9], [W + 9, H * .4], [-9, H * .46]] : [[-9, H * .46], [W + 9, H * .4], [W + 9, H + 9], [-9, H + 9]]) : (l < 0 ? [[-9, -9], [cx + inc, -9], [cx - inc, H + 9], [-9, H + 9]] : [[cx + inc, -9], [W + 9, -9], [W + 9, H + 9], [cx - inc, H + 9]]);
      g.beginPath(); Q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip(); const i = I['cara-' + q], x0 = v ? W * (l < 0 ? .4 : .62) : cx + l * W * .27, h = v ? H * .27 : H * .84, y0 = v ? H * (l < 0 ? .44 : .70) : H * 1.01, w = h * i.width / i.height, z = 1 + .05 * t;
      g.fillStyle = mez(col, .2, [20, 5, 10]); g.fillRect(-W, 0, W * 3, H); rayos(x0, y0 - h * .55, Math.hypot(W, H) * .75, mez(col, .3), t * l * .4, .8); g.globalAlpha = .16; g.drawImage(pinta('trama', TINTA), 0, H * .5, W, H * .5); g.globalAlpha = 1;
      g.translate(x0 - l * W * .02 * t, y0); g.scale(z, z); g.drawImage(i, -w / 2, -h, w, h); g.restore(); }
    if (off < W * .5) { const q = v ? [[-9, H * .46], [W * .44, H * .435], [W * .5, H * .4], [W * .56, H * .45], [W + 9, H * .4]] : [[cx + inc, -9], [cx + inc * .15, H * .4], [cx + inc * .75, H * .47], [cx - inc * .4, H * .53], [cx - inc, H + 9]]; if (off < 1) for (const [b, col] of [[14, TINTA], [6, '#fff6d8']]) { g.strokeStyle = col; g.lineWidth = b; g.lineJoin = 'miter'; g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } } };
  const gana = t => { // remate: retrato del ganador
    const p = sale(tr(t, 9.55, 9.8)); if (p <= 0) return; const i = I['cara-rodrigo-gana'], h = v ? H * .33 : H * .56, w = h * i.width / i.height, y0 = v ? H * .60 : H * .82, b = v ? H * .05 : H * .06; g.save(); g.beginPath(); const x1 = (1 - p) * -W * 1.2; [[-9, y0 - h * .86], [W + 9, y0 - h * .86 - b], [W + 9, y0 - b * .2], [-9, y0 + b * .8]].forEach(([x, y], j) => j ? g.lineTo(x + x1, y) : g.moveTo(x + x1, y)); g.closePath(); g.lineWidth = 16; g.strokeStyle = TINTA; g.stroke(); g.lineWidth = 7; g.strokeStyle = '#fff6d8'; g.stroke(); g.save(); g.clip(); g.fillStyle = mez(VERDE, .15, [20, 5, 10]); g.fillRect(-W, 0, W * 3, H); const x0 = W * .5; rayos(x0, y0 - h * .5, Math.hypot(W, H) * .7, mez(VERDE, .35), t * .35, .85); lineasH(t, y0, h); g.restore();
    if (t > 9.8) { const T = v ? [['EL QUE PIERDE,', .5, y0 + H * .055, .075], ['PAGA', .5, y0 + H * .055, 0]] : [['EL QUE PIERDE,', .165, y0 - h * .38, .046], ['¡PAGA!', .81, y0 - h * .36, .088]]; if (v) { T.length = 1; T[0][0] = 'EL QUE PIERDE, ¡PAGA!'; } T.forEach(([x, fx, y, px], i) => { const e = rebota(tr(t, 9.85 + i * .22, 10.05 + i * .22)); if (e <= 0) return; g.save(); g.translate(W * fx, y); g.rotate(-.05); g.scale(e, e); g.font = `${W * px}px Anton, Impact, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = W * px * .22; g.strokeStyle = TINTA; g.strokeText(x, 0, 0); g.fillStyle = i ? '#FFC52E' : '#FFF1CF'; g.fillText(x, 0, 0); g.restore(); }); }
    const z = rebota(tr(t, 9.66, 9.92)), bo = Math.abs(Math.sin((t - 9.9) * 5)) * h * .014; if (t > 9.66) { g.beginPath(); g.rect(-9, -9, W + 18, y0 + 9 + b * .1); g.clip(); g.translate(x0 + (v ? 0 : 0), y0 + b * .2 - bo); g.scale(z, z); g.drawImage(i, -w / 2, -h, w, h); } g.restore(); };
  const lineasH = (t, y0, h) => { for (let i = 0; i < 14; i++) { const y = y0 - h * ((i * 37 % 100) / 100), x = ((i * 53 % 100) / 100 + t * (1.4 + i % 3 * .5)) % 1.6 - .3; g.globalAlpha = .35; g.fillStyle = '#eaffe0'; g.fillRect(x * W, y, W * .22, 2 + i % 3); } g.globalAlpha = 1; };

  const dibuja = pared => {
    const t = accion(pared), cam = (() => { let i = CAM.length - 1; while (i && CAM[i][0] > t) i--; const a = CAM[i], b = CAM[i + 1] || a, q = suave(tr(t, a[0], b[0] + (a === b ? 1 : 0))); return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * q); })();
    let [cx, cy, z] = cam, sx = 0, sy = 0; if (v) { cx *= 1.05; }
    let ult = -1, dp = 9; IMP.forEach((m, i) => { let real = m[0]; for (let j = 0; j < i; j++) real += PARA[j]; m.p = pared - real; if (m.p >= 0) { ult = i; dp = m.p; } });
    const U = IMP[ult]; if (U) { const q = Math.max(0, 1 - dp / (.18 + U[3] * .09)) * [.004, .007, .013, .024][U[3]]; sx = Math.sin(pared * 97) * q * H; sy = Math.cos(pared * 83) * q * H; z *= 1 + .05 * U[3] * Math.max(0, 1 - dp / .16); }
    g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.fillStyle = '#5c4540'; g.fillRect(0, 0, W, H);
    const lx = Math.max(0, 1680 / 1.4 / 330 - W / 2 / A / z - .12); cx = lim(cx, -lx, lx);
    g.save(); g.translate(W / 2 + sx, P + sy); g.scale(z, z); g.translate(-cx * A, -P + cy * A + (z - 1) * A * .1);
    const alegre = U && U[3] > 1 && dp < 1.1, bo = alegre ? -Math.abs(Math.sin(pared * 11)) * A * .035 : Math.sin(pared * 2.2) * A * .006;
    capa('fondo', 0, .3, cx); const zj = A / 330; [560, 900, 1230, 1500, 1840, 2160, 2480, 2700].forEach((x, i) => { const j = I['jamon-' + 'abc'[i % 3]], q = Math.sin(pared * 1.3 + i * 1.7) * .03 + (U ? Math.sin(dp * 9 + i) * .05 * U[3] * Math.exp(-dp * 2) : 0); g.save(); g.translate((x - 1640) * zj + cx * .22 * A, P + (962 - 1587) * zj); g.rotate(q); g.filter = 'none'; g.drawImage(j, -j.width * zj / 2, 0, j.width * zj, j.height * zj); g.restore(); });
    capa(alegre ? 'publico-2' : 'publico-1', 880, .12, cx, bo + A * .012); capa('barra', 1020, 0, cx);
    // luz cálida en el suelo
    { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(cx * A, P + A * .06); g.scale(1, .2); const q = g.createRadialGradient(0, 0, 0, 0, 0, A * 2.1); q.addColorStop(0, 'rgba(255,190,110,.42)'); q.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = q; g.fillRect(-A * 2.2, -A * 2.2, A * 4.4, A * 4.4); g.restore(); }
    // carga del último golpe y trago de Charles: se apaga la sala y sale color de quien carga
    const cr = tr(t, 7.6, 7.9) * (1 - tr(t, 8.66, 8.72)), cc = tr(t, 5.4, 5.7) * (1 - tr(t, 6.2, 6.45)), osc = Math.max(cr, cc * .8), R = pose('rodrigo', t), C = pose('charles', t);
    if (osc > 0) { g.globalAlpha = .62 * osc; g.fillStyle = '#12060a'; g.fillRect(-W * 4, -H * 3, W * 9, H * 7); g.globalAlpha = 1; const p = cr > 0 ? R : C, col = cr > 0 ? VERDE : AZUL; rayos(p.x * A, P - A * .55, A * 2.6, mez(col, .15), pared * .7, .5 * osc); }
    const fuerte = U && U[3] === 3 && dp < .75; if (fuerte) { const q = 1 - tr(dp, .5, .75); g.globalAlpha = q; g.fillStyle = dp < .05 ? '#fff' : dp < .1 ? TINTA : mez(VERDE, .1, [22, 6, 14]); g.fillRect(-W * 4, -H * 3, W * 9, H * 7); g.globalAlpha = 1; rayos(U[1] * A, P - U[2] * A, Math.hypot(W, H), mez(VERDE, .5), pared * .4, .9 * q); }
    for (const [p, w] of [[R, .3], [C, .3]]) { g.globalAlpha = .4 * lim(1 - p.y * .4, .1); g.fillStyle = TINTA; g.beginPath(); g.ellipse(p.x * A, P + 3, A * w * (1 - p.y * .15), A * w * .13, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    // aura
    const aura = (q, p, l, col, a) => { if (a <= 0) return; for (const [z, m, al] of [[.17, .1, .3], [.1, .35, .55], [.05, .75, .9]]) { const w = Math.sin(pared * 23 + z * 40) * .018; persona(q, { ...p, y: p.y - z * .3 }, l, al * a, mez(col, m), 1 + z + w, 1 + z * .8 - w); }
      for (let i = 0; i < 14; i++) { const o = (pared * 1.5 + i * .37) % 1, x = p.x * A + Math.sin(i * 2.4) * A * .5, y = P - o * A * 1.3, w = A * .022 * (1 - o) * a; poli([[x - w, y], [x, y - w * 3], [x + w, y], [x, y + w * 3]], i % 3 ? mez(col, .6) : '#fff'); } }; aura('rodrigo', R, 1, VERDE, cr); aura('charles', C, -1, AZUL, Math.max(cc, tr(t, 6.1, 6.2) * (1 - tr(t, 6.7, 7))));
    const cuerpo = (q, p, l, col) => { const rap = Math.abs(p.vx) > 2.2 || p.S.gira; if (rap) for (let i = 3; i; i--) { const o = pose(q, t - i * .035); persona(q, o, l, .16 * (4 - i), col); } // estela
      const dado = IMP.find(m => m.p >= 0 && m.p < .05 && m[3] > 0 && Math.abs(m[1] - p.x) < .7 && /dano|vuela|cubre/.test(p.S.f[0])), re = /reposo|pesazo_00|trago/.test(p.f) ? Math.sin(pared * 6 + l) * .011 : 0, im = /puno_02|directo_02|jab_01|golpeup_03|pesazo_02|patadagiro_04|barrigazo_0[24]|aire3_03/.test(p.f) ? Math.max(0, 1 - p.w * 3) * .1 : 0, tie = cr > .5 && q === 'rodrigo' ? Math.sin(pared * 60) * .006 : 0;
      persona(q, { ...p, x: p.x + tie }, l, 1, dado ? '#ffffff' : 0, 1 + im - re, 1 - im * .6 + re); };
    const rd = U && U[4] === AZUL && dp < 1.2; rd ? (cuerpo('rodrigo', R, 1, VERDE), cuerpo('charles', C, -1, AZUL)) : (cuerpo('charles', C, -1, AZUL), cuerpo('rodrigo', R, 1, VERDE));
    for (const [t0, x] of POLVO) { const q = (t - t0) / .45; if (q > 0 && q < 1) for (const l of [-1, 1]) humo(x * A + l * A * .22 * sale(q), P - A * .06, A * .17, q, ['#b9a08c', '#dccbb4', '#f4ead8']); }
    for (const m of IMP) { const p = m.p, n = m[3]; if (p < 0 || p > .8) continue; const x = m[1] * A, y = P - m[2] * A, r = A * [.13, .19, .3, .5][n], cols = [m[4], mez(m[4], .55)]; if (n > 1) humo(x, y, r * 1.5, p / .55, [mez(m[4], .3), mez(m[4], .65), '#fffaf0']);
      const vi = [.12, .16, .22, .42][n], e = p < .05 ? rebota(p / .05) : p < vi ? 1 : 1 - entra(lim((p - vi) / .1)); if (e > .02) estrella(x, y, r * e, cols, m[0] * 7 + p * 1.2);
      const on = p / (.25 + n * .07); if (on < 1) { g.lineWidth = A * .045 * (1 - on) * (1 + n * .4); g.strokeStyle = cols[1]; g.beginPath(); g.ellipse(x, y, r * (.9 + 1.1 * sale(on)), r * (.9 + 1.1 * sale(on)) * .9, 0, 0, 7); g.stroke(); }
      const T = p / (.4 + n * .1); if (T < 1) for (let i = 0; i < 5 + n * 5; i++) { const a = i * 2.4 + m[0], q = r * (1.4 + (i * 37 % 10) / 7), X = x + Math.cos(a) * q * sale(T) * 1.5, Y = y + Math.sin(a) * q * sale(T) + A * .35 * T * T, w = A * .026 * (1 - T); poli([[X - w, Y], [X, Y - w * 1.6], [X + w * 1.3, Y], [X, Y + w]], i % 2 ? '#fff0b0' : m[4], 2); } }
    g.restore();
    if (t > 1.3 && t < 1.62) lineas(W / 2, P - A * .6, 22, Math.min(W, H) * .5, '#fff6d8', Math.floor(pared * 24)); if (t > 8.5 && t < 8.74) lineas(W * .5, P - A * .6, 26, Math.min(W, H) * .45, '#eaffe0', Math.floor(pared * 24)); if (U && U[3] > 1 && dp < .3) lineas(W / 2 + (U[1] - cx) * A * z, P - (U[2] - cy) * A * z, U[3] * 9, Math.max(W, H) * .3, '#fff0c0', Math.floor(dp * 18) + ult);
    vineta(t); gana(t);
    for (const [t0, col] of [[0, VERDE], [.05, '#fff0b0'], [.1, TINTA]]) { const q = tr(t, DURA - .34 + t0, DURA - .08 + t0 * .6); if (q > 0) { const x = -W * .4 + q * W * 1.8; poli([[-W, -9], [x + W * .12, -9], [x - W * .12, H + 9], [-W, H + 9]], col); } }
    const ab = tr(t, 0, .16); if (ab < 1 && pared < .3 && s > 0 && vuelta) { const x = ab * W * 1.5; poli([[x + W * .15, -9], [W * 2, -9], [W * 2, H + 9], [x - W * .1, H + 9]], TINTA); }
  };
  let vuelta = 0; const ro = new ResizeObserver(() => { mide(); if (quieto) dibuja(s); }); mide(); ro.observe(c);
  const fin = () => { vivo = false; cancelAnimationFrame(id); ro.disconnect(); };
  const bucle = ms => { if (!vivo) return; if (!c.isConnected) return fin(); s += Math.min(.05, (ms - u) / 1000); u = ms; if (s >= TOTAL) { s -= TOTAL; vuelta++; } dibuja(s); id = requestAnimationFrame(bucle); };
  if (quieto) { s = 9.05; dibuja(s); } else { u = performance.now(); id = requestAnimationFrame(bucle); } listo?.();
  return { fin, foto: x => { quieto = true; cancelAnimationFrame(id); s = x; dibuja(x); }, TOTAL };
}

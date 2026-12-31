// Elegir cabro como en un juego de lucha: los doce en medio, el tuyo en grande a un lado y el rival al otro.
// La pantalla se crea una vez y luego solo se cambia lo que toca, para que la animación no se corte cuando llega algo de la sala.
// La apariencia está en lobby.css; las figuras las saca arte/figuras.py.
import { CHARACTERS } from '../../shared/config.js';
import { CABROS, LISTOS } from '../../shared/lucha/golpes.js';
import { PELEA } from '../../shared/pelea/index.js';
import { INICIALES } from '../../shared/aventura/cabros.js';
import { jugables } from '../../shared/aventura/sala.js';
import { FRASES } from './lucha/nueve/index.js';
import { assets, has } from './assets.js';
import { sfx, prepara } from './audio.js';
import { COLOR, esc } from './comun.js';
import MUEVE from './elige-datos.js';

const TINTA = '#17101f', PAPEL = '#fff4dc', FRASE = { rodrigo: 'Pesa, puño y petaca', charles: 'Panzazo, trucos y energética', tono: 'Humo, juguetes y mucha calma' };
const SUENA = { rodrigo: 'metal', charles: 'lata', migue: 'campana', polonio: 'check', tono: 'drink', vegano: 'eat', carreno: 'flash', luis: 'cristal', isa: 'uh', jano: 'bounce', peter: 'water', sammy: 'drink' };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches, id = i => CHARACTERS[i].id;

// Barras de 1 a 5, sacadas de los datos de verdad del duelo
const pega = c => ['g1', 'g2', 'g3'].reduce((s, g) => s + (c.golpes[g]?.gs || []).reduce((q, h) => q + (h.d || 0), 0), 0);
const BARRAS = [['Vida', c => c.vida], ['Fuerza', pega], ['Rapidez', c => c.corre]].map(([n, f]) => { const V = Object.fromEntries(Object.entries(CABROS).map(([k, c]) => [k, f(c)])), a = Math.min(...Object.values(V)), b = Math.max(...Object.values(V)); return [n, k => 1 + Math.round((V[k] - a) / (b - a || 1) * 4)]; });

// 'si': se juega en todo. 'aventura': solo en la aventura. 'pronto': todavía no se puede elegir
export const estado = (r, i) => (!r.chars.includes(i) ? 'pronto' : LISTOS[id(i)] ? 'si' : INICIALES.includes(id(i)) || jugables(r.progress, r.members.length).includes(i) ? 'aventura' : 'pronto');
const AVISO = { aventura: 'Solo en la aventura', pronto: 'Muy pronto' };

// ---------- Figuras: cada dibujo se prepara una vez con su borde claro y su silueta ----------
const F = new Map();
function borda(im, [x, y, w, h, ox, oy], k) {
  const P = 8, W = w + P * 2, H = h + P * 2, nuevo = () => Object.assign(document.createElement('canvas'), { width: W, height: H }), sil = nuevo(), s = sil.getContext('2d'), c = nuevo(), g = c.getContext('2d');
  s.drawImage(im, x, y, w, h, P, P, w, h); s.globalCompositeOperation = 'source-in'; s.fillStyle = PAPEL; s.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) g.drawImage(sil, Math.cos(i * Math.PI / 6) * 5, Math.sin(i * Math.PI / 6) * 5); g.drawImage(im, x, y, w, h, P, P, w, h); return { c, sil, ox: ox - P, oy: oy - P, k };
}
const imagen = (f, ya) => { const im = new Image(); if (ya) im.fetchPriority = 'high'; im.src = assets.url(f); return im.decode().then(() => im); };
function figura(c) {
  let f = F.get(c); if (f) return f; F.set(c, f = { q: null, m: null });
  const antes = imagen(`sala/${c}.webp`, true).then(im => { f.q = borda(im, [0, 0, im.width, im.height, -im.width / 2, -im.height], 1); }).catch(() => F.delete(c));
  const M = MUEVE[c]; if (M && has(`sala/mueve-${c}.webp`)) f.carga = () => { f.carga = null; antes.then(() => imagen(`sala/mueve-${c}.webp`).then(async im => { const m = {}; for (const a of ['reposo', 'golpe', 'gana']) { m[a] = []; for (const q of M[a]) { m[a].push(borda(im, q, M.k)); await new Promise(requestAnimationFrame); } } f.m = m; })).catch(() => {}); };
  return f;
}
const toma = (f, a, t, paso, vuelve) => { const L = f.m[a], n = Math.max(0, Math.floor(t / paso)); return L[vuelve ? n % L.length : Math.min(n, L.length - 1)]; };

// ---------- El dibujo de detrás ----------
class Ring {
  constructor(cv, caja) {
    this.cv = cv; this.caja = caja; this.g = cv.getContext('2d', { alpha: false }); this.L = [0, 1].map(() => ({ c: null, t: 0, golpe: -1e4, gana: 0 })); this.activo = 0; this.sacude = -1e4; this.nombres = new Map(); this.fondos = [];
    this.ro = new ResizeObserver(() => this.mide()); this.ro.observe(cv.parentElement); this.mide(); this.vive = t => { if (!cv.isConnected) { this.ro.disconnect(); return; } this.pinta(t); requestAnimationFrame(this.vive); }; requestAnimationFrame(this.vive);
  }
  mide() {
    const b = this.cv.parentElement.getBoundingClientRect(), e = Math.min(devicePixelRatio || 1, 1600 / Math.max(b.width, b.height, 1), 2), q = this.caja.getBoundingClientRect(); if (!b.width) return;
    this.cv.width = Math.round(b.width * e); this.cv.height = Math.round(b.height * e); this.e = e; const W = this.W = b.width, H = this.H = b.height, alto = this.alto = W / H < .9, y = q.top - b.top; this.nombres.clear();
    if (alto) { const bajo = H < 720, s = 82, z = y - (bajo ? 66 : 104); this.P = [[W * (bajo ? .42 : .33), z, z - s], [W * .82, z - 26, (z - s) * .62]]; this.corte = [.86, .34]; } else { const z = H * (H < 460 ? .72 : .75), al = Math.min(z - H * .13, W * .4); this.P = [[W * .155, z, al], [W * .845, z, al]]; this.corte = [.53, .47]; }
    const p = document.createElement('canvas'), d = p.width = p.height = 14, k = p.getContext('2d'); k.fillStyle = TINTA; k.beginPath(); k.arc(d / 2, d / 2, d * .21, 0, 7); k.fill(); this.trama = this.g.createPattern(p, 'repeat');
  }
  pon(i, c) { const l = this.L[i]; if (l.c === c) return; l.c = c; l.t = performance.now(); l.golpe = -1e4; l.gana = 0; if (c) figura(c).carga?.(); }
  pega(i) { this.L[i].golpe = performance.now(); if (!quieto()) this.sacude = performance.now(); }
  // Color, rayos y trama: se pintan una vez por lado y color, y luego es una sola imagen por fotograma
  fondo(i, col, x, cy) {
    const G = this.fondos, k = G[i]; if (k?.col === col && k.W === this.W && k.H === this.H) return k.c; const { W, H } = this, e = Math.min(1, this.e), c = k?.c || document.createElement('canvas'), g = c.getContext('2d', { alpha: false }), R = Math.hypot(W, H); c.width = Math.round(W * e); c.height = Math.round(H * e); g.scale(e, e); g.fillStyle = col; g.fillRect(0, 0, W, H);
    g.globalAlpha = .17; g.fillStyle = TINTA; g.beginPath(); for (let n = 0; n < 14; n++) { const w = n * Math.PI / 7 + .1; g.moveTo(x, cy); g.lineTo(x + Math.cos(w) * R, cy + Math.sin(w) * R); g.lineTo(x + Math.cos(w + .22) * R, cy + Math.sin(w + .22) * R); } g.fill(); g.globalAlpha = .13; g.fillStyle = this.trama; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    const s = g.createLinearGradient(0, H * .55, 0, H); s.addColorStop(0, '#17101f00'); s.addColorStop(this.alto ? .35 : .55, '#17101fb8'); s.addColorStop(1, '#17101fee'); g.fillStyle = s; g.fillRect(0, H * .55, W, H * .45); G[i] = { c, col, W, H }; return c;
  }
  nombre(c) {
    let n = this.nombres.get(c); if (n) return n; const px = Math.round((this.alto ? this.W * .34 : this.H * .36) * this.e), k = document.createElement('canvas'), g = k.getContext('2d'), t = CHARACTERS.find(q => q.id === c).name.replace(/^El /, '').toUpperCase(), pon = () => { g.font = `${px}px Anton, Impact, sans-serif`; };
    pon(); k.width = g.measureText(t).width + px * .2; k.height = px * 1.3; pon(); g.lineWidth = Math.max(2, px * .018); g.strokeStyle = PAPEL; g.textBaseline = 'middle'; g.strokeText(t, px * .1, k.height / 2); this.nombres.set(c, k); return k;
  }
  lado(i, t) {
    const { g, W, H, L, P } = this, l = L[i], [x, y, al] = P[i], [a, b] = this.corte, m = i ? -1 : 1, dt = Math.max(0, t - l.t), q = quieto(), col = l.c ? COLOR[l.c] : '#4a3a5c', act = this.activo === i;
    g.save(); g.beginPath(); if (i) { g.moveTo(W * a, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * b, H); } else { g.moveTo(0, 0); g.lineTo(W * a, 0); g.lineTo(W * b, H); g.lineTo(0, H); } g.clip();
    const cy = y - al * .5; g.drawImage(this.fondo(i, col, x, cy), 0, 0, W, H);
    if (l.c && !(this.alto && i)) { const n = this.nombre(l.c), w = n.width / this.e, h = n.height / this.e, en = Math.min(1, dt / 420), s = 1 - (1 - en) ** 3; g.save(); g.globalAlpha = .34 * s; g.translate(x, cy - al * .1); g.rotate(-.1 * m); g.drawImage(n, -w / 2 - m * (1 - s) * W * .2 + (q ? 0 : Math.sin(t / 2600) * W * .012), -h / 2, w, h); g.restore(); }
    if (dt < 240 && l.c && !q) { g.globalAlpha = .55 * (1 - dt / 240); g.fillStyle = PAPEL; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    g.restore();
    g.save(); g.translate(x, y); g.fillStyle = '#17101f66'; g.beginPath(); g.ellipse(0, 0, al * .3, al * .045, 0, 0, 7); g.fill();
    if (!l.c) { g.fillStyle = PAPEL; g.globalAlpha = .9; g.font = `${al * .62}px Anton, Impact, sans-serif`; g.textAlign = 'center'; g.fillText('?', 0, -al * .16 + (q ? 0 : Math.sin(t / 420) * al * .012)); g.restore(); return; }
    const f = figura(l.c), base = al / 655 * (act ? 1 : .94), dg = Math.max(0, t - l.golpe), dw = l.gana ? Math.max(0, t - l.gana) : -1; let c = f.q, sx = 1, sy = 1, ox = 0, oy = 0, gx = 0; if (!c) { g.restore(); return; }
    const en = q ? 1 : Math.min(1, dt / 260), s = 1 + 2.7 * (en - 1) ** 3 + 1.7 * (en - 1) ** 2; ox = -(1 - s) * al * .75; // entra desde fuera y se pasa un poco
    if (!q) { const r = Math.sin(t / 430 + i); sy = 1 + r * .011; sx = 1 - r * .006; }
    if (dw >= 0) { if (f.m) c = toma(f, 'gana', dw, 130, 1); if (!q) { const k = Math.min(1, dw / 420); oy = -Math.sin(k * Math.PI) * al * .13; sy *= 1 + Math.sin(k * Math.PI * 2) * .05; } }
    else if (dg < 460) { const k = dg / 460; if (f.m) c = toma(f, 'golpe', dg, 115); if (!q) { const v = k < .16 ? -k / .16 * .22 : k < .4 ? -.22 + (k - .16) / .24 * 1.22 : 1 - (k - .4) / .6; ox += v * al * (f.m ? .08 : .17); gx = v * (f.m ? .02 : .09); sx *= 1 + v * .04; } }
    else if (f.m) c = toma(f, 'reposo', t - l.t, 210, 1);
    if (dg > 90 && dg < 420) this.estrella(m * al * .3, -al * .62, al * .36 * Math.min(1, (dg - 60) / 90), 1 - Math.max(0, dg - 240) / 180, i);
    g.scale(m, 1);
    const pon = (cv, dx) => g.drawImage(cv, c.ox * c.k * base + dx, c.oy * c.k * base, cv.width * c.k * base, cv.height * c.k * base);
    if (en < 1) for (let k = 3; k; k--) { g.globalAlpha = .16 * (4 - k) * (1 - en); pon(c.sil, ox - k * al * .13 * (1 - en)); }
    g.globalAlpha = 1; g.translate(ox, oy); g.rotate(gx); g.scale(sx, sy); pon(c.c, 0); if (dg > 60 && dg < 150) { g.globalAlpha = .7 * (1 - (dg - 60) / 90); pon(c.sil, 0); } g.restore();
  }
  estrella(x, y, r, a, i) { const { g } = this; g.save(); g.translate(x, y); g.rotate(i ? .3 : -.2); g.globalAlpha = Math.max(0, a); for (const [k, c] of [[1.12, TINTA], [1, '#ffb000'], [.62, PAPEL]]) { g.fillStyle = c; g.beginPath(); for (let n = 0; n < 24; n++) { const w = n * Math.PI / 12, d = r * k * (n % 2 ? .52 : n % 4 ? .82 : 1.08); g.lineTo(Math.cos(w) * d, Math.sin(w) * d); } g.fill(); } g.restore(); }
  pinta(t) {
    const { g, W, H, e } = this; if (!W) return; const [a, b] = this.corte, d = t - this.sacude, z = d < 260 ? (1 - d / 260) * Math.min(W, H) * .014 : 0; g.setTransform(e, 0, 0, e, 0, 0); g.fillStyle = TINTA; g.fillRect(0, 0, W, H); if (z) g.translate(Math.sin(d * .11) * z, Math.cos(d * .13) * z);
    const o = this.activo ? [0, 1] : [1, 0]; for (const i of o) { this.lado(i, t); if (i !== this.activo) { g.save(); g.beginPath(); if (i) { g.moveTo(W * a, 0); g.lineTo(W + 9, 0); g.lineTo(W + 9, H); g.lineTo(W * b, H); } else { g.moveTo(-9, 0); g.lineTo(W * a, 0); g.lineTo(W * b, H); g.lineTo(-9, H); } g.fillStyle = '#17101f52'; g.fill(); g.restore(); }
      if (i !== this.activo) { g.lineWidth = Math.max(5, Math.min(W, H) * .013); g.strokeStyle = TINTA; g.beginPath(); g.moveTo(W * a, -9); g.lineTo(W * b, H + 9); g.stroke(); } }
  }
}

// ---------- La pantalla ----------
const FLE = '<svg viewBox="0 0 20 30" aria-hidden="true"><path d="M15 4 5 15l10 11" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const placa = k => `<button class="ficha f-${k}" data-lado="${k}" data-foco="lado-${k}"><i class="quees"></i><b class="an"></b><span class="frase"></span><span class="espe"></span><span class="barras">${BARRAS.map(([n]) => `<i><u>${n}</u><s></s></i>`).join('')}</span></button>`;
export const hueco = '<div class="sala grupo"><section class="selector" role="dialog" aria-label="Elegir cabro"></section></div>';
const otroDe = (ui, r) => r.members.find(m => m.pid === ui.para && m.pid !== ui.pid) || r.members.find(m => m.pid !== ui.pid);

export function elige(ui, r, me, local, host, { sitio, OK, titulo }) {
  const s = ui.q('.selector'); if (!s) return; let S = s.S;
  if (!S) {
    s.innerHTML = `<canvas class="ring" aria-hidden="true"></canvas><header class="cabeza"><button class="redondo ei" data-foco="atras" aria-label="Volver">${FLE}</button><h1 class="rot" aria-label="Elige a tu cabro">${titulo ? `<img src="${titulo}" alt="">` : 'Elige a tu cabro'}</h1></header>${placa('yo')}${placa('otro')}
      <div class="reja">${CHARACTERS.map((q, i) => `<button class="cab" data-ch="${i}" data-foco="ch${i}" style="--k:${COLOR[q.id]};--i:${i}"><img src="${assets.url(`sala/cab-${q.id}.webp`)}" alt=""><small></small></button>`).join('')}</div><p class="oido" aria-live="polite"></p>
      <footer class="bajo"><button class="btn pri gor" data-a="hecho" data-foco="hecho">Me lo quedo</button></footer>`;
    S = s.S = { s, mira: null, ring: new Ring(s.querySelector('.ring'), s.querySelector('.reja')), t: 0 }; document.fonts?.load('40px Anton').then(() => S.ring.nombres.clear()).catch(() => {});
    const pon = i => { if (S.fin || S.mira === i) return; S.mira = i; if (i !== null) sfx('ui', 1.25 + (i % 4) * .08, .3); S.pinta(); };
    // El ratón solo cuenta cuando se mueve: si la pantalla se abre debajo de él, no elige a nadie
    s.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const z = `${e.screenX},${e.screenY}`; S.p0 ??= z; if (!S.raton && z === S.p0) return; S.raton = 1; const b = e.target.closest('.cab'); pon(b ? +b.dataset.ch : null); }); s.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pon(null); });
    s.addEventListener('focusin', e => { if (!document.body.classList.contains('nav')) return; const b = e.target.closest('.cab'); pon(b ? +b.dataset.ch : null); });
    prepara(['ui', 'puno', 'slam', 'block', ...new Set(Object.values(SUENA))]); CHARACTERS.forEach((q, i) => setTimeout(() => s.isConnected && figura(q.id), 200 + i * 60)); // los demás se preparan de uno en uno mientras miras
  }
  S.pinta = () => {
    const otro = otroDe(ui, ui.r), lado = ui.para && otro?.pid === ui.para ? 1 : 0, t = lado ? otro : ui.r.members.find(m => m.pid === ui.pid) || me, ve = S.mira ?? t.ch, e = estado(ui.r, ve), cede = !!(otro?.bot && host);
    const D = [lado ? (ui.r.members.find(m => m.pid === ui.pid) || me).ch : ve, lado ? ve : otro ? (!otro.bot && otro.mira != null ? otro.mira : otro.ch) : null]; S.ring.activo = lado; D.forEach((c, i) => S.ring.pon(i, c === null ? null : id(c)));
    s.style.setProperty('--k', COLOR[id(ve)]); s.classList.toggle('al-otro', !!lado);
    for (const [k, n] of [['yo', 0], ['otro', 1]]) {
      const f = s.querySelector(`.f-${k}`), c = D[n], q = c === null ? null : CHARACTERS[c], w = n === lado, est = c === null ? 'si' : estado(ui.r, c), pon = (z, v) => { const x = f.querySelector(z); if (x.textContent !== v) x.textContent = v; }; f.style.setProperty('--k', q ? COLOR[q.id] : '#6a5a7c'); f.classList.toggle('va', w);
      pon('.quees', n ? (!otro ? '' : otro.bot ? (cede && !lado ? 'Rival: cámbialo' : 'Tu rival') : otro.name) : local ? 'Tú' : me.name); pon('b', q ? q.name : local ? 'Sin rival' : 'Esperando'); pon('.frase', q ? FRASE[q.id] || FRASES[q.id]?.[0] || '' : local ? 'Toca para añadir uno' : 'Invita a un amigo desde la sala');
      pon('.espe', q ? (w && AVISO[est]) || PELEA[q.id].nombres.especial : ''); f.classList.toggle('con-sello', !!(q && w && AVISO[est])); f.dataset.e = q ? est : 'nadie'; f.disabled = n ? !(q ? cede && !lado : local) : !(lado && ui.alLado); f.setAttribute('aria-label', n ? (q ? `Elegir el cabro del rival, ahora ${q.name}` : 'Añadir un rival') : 'Volver a elegir el tuyo');
      if (q) f.querySelectorAll('.barras s').forEach((b, i) => b.style.setProperty('--v', BARRAS[i][1](q.id)));
    }
    s.querySelectorAll('.cab').forEach((b, i) => {
      const o = ui.r.members.find(m => m.ch === i && m !== t && !m.bot), x = estado(ui.r, i), k = b.querySelector('small'), h = o ? `${o.mira == null && !local ? OK : ''}${esc(o.pid === ui.pid ? 'Tú' : o.name)}` : x === 'pronto' ? 'Pronto' : ''; if (k.innerHTML !== h && k.dataset.h !== h) { k.innerHTML = h; k.dataset.h = h; }
      k.className = o ? 'suyo' : ''; if (o) k.style.setProperty('--s', sitio(ui.r, o.pid)); b.classList.toggle('no', !!o || x === 'pronto'); b.classList.toggle('rival', !o && otro?.ch === i && !lado); b.classList.toggle('mirado', ve === i); b.setAttribute('aria-pressed', t.ch === i); b.setAttribute('aria-label', `${CHARACTERS[i].name}${o ? `, lo tiene ${o.name}` : AVISO[x] ? `, ${AVISO[x].toLowerCase()}` : ''}`);
    });
    const b = s.querySelector('[data-foco=hecho]'), no = e === 'pronto', x = no ? 'Muy pronto' : lado ? 'Que sea este' : 'Me lo quedo'; if (b.textContent !== x) b.textContent = x; b.setAttribute('aria-disabled', no);
    const at = s.querySelector('[data-foco=atras]'); if (local && !ui.rivales && !(ui.para && !ui.alLado)) at.dataset.a = 'salir'; else at.dataset.a = 'hecho';
  };
  S.pinta();
}
// Al llegar que otra persona mira a otro cabro
export const refresca = ui => ui.q('.selector')?.S?.pinta();

const tiembla = b => { b.classList.remove('tiembla'); void b.offsetWidth; b.classList.add('tiembla'); sfx('block', .8, .5); };
// Toque en una cara. Devuelve 'elige' si hay que pedírselo a la sala, 'hecho' si ya era el suyo y '' si no se puede
export function toque(ui, b) {
  const S = ui.q('.selector')?.S, i = +b.dataset.ch, t = performance.now(); if (!S || S.fin) return ''; const m = ui.r.members.find(q => q.pid === (ui.para || ui.pid));
  if (m?.ch === i && b.getAttribute('aria-pressed') === 'true') { S.mira = null; if (t - S.t < 420) return ''; if (estado(ui.r, i) === 'pronto') { tiembla(b); return ''; } return 'hecho'; }
  S.t = t; S.mira = i; S.pinta(); if (b.classList.contains('no')) { tiembla(b); return ''; }
  S.ring.pega(S.ring.activo); sfx('puno', 1, .7); setTimeout(() => sfx(SUENA[id(i)], 1, .75), 90); S.mira = null; S.s.querySelector('.oido').textContent = `${CHARACTERS[i].name}, elegido`; return 'elige';
}
// Quedárselo: lo celebra un momento y sigue
export function celebra(ui, sigue) {
  const S = ui.q('.selector')?.S; if (!S) return sigue(); if (S.fin) return; const b = S.s.querySelector('[data-foco=hecho]'); if (b.getAttribute('aria-disabled') === 'true') { tiembla(b); return; }
  S.fin = true; S.mira = null; S.pinta(); const i = S.ring.activo; S.ring.L[i].gana = performance.now(); S.ring.sacude = quieto() ? -1e4 : performance.now(); sfx('slam', 1, .8); setTimeout(() => sfx(SUENA[S.ring.L[i].c], 1.1, .7), 130);
  const d = document.createElement('div'); d.className = `yavale an ${i ? 'dcha' : ''}`; d.textContent = '¡Listo!'; S.s.append(d); setTimeout(() => { S.fin = false; d.remove(); S.ring.L[i].gana = 0; sigue(); }, 680);
}

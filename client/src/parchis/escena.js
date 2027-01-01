// Cabrochís en pantalla. El tablero es SVG y las fichas son los cabros de la sala: todo en HTML, encima del lienzo del juego. Las reglas están en shared/parchis.
import { CHARACTERS, BTN } from '../../../shared/config.js';
import { FICHAS, PASILLO, largo, meta, casilla, salida, abs, ataque, cuenta, carga, SUERTE } from '../../../shared/parchis/motor.js';
import { assets, has, face } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, tecla, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR, esc } from '../comun.js';
import { store } from '../net.js';

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, obj = k => assets.url(`poderes/obj/${k}.webp`), TINTA = '#1c1016';
const cuerpo = c => (has(`sala/${c}.webp`) ? assets.url(`sala/${c}.webp`) : face(c)), cara = c => { const f = ['cara', 'busto'].map(q => `lucha/${q}/${c}.webp`).find(has); return f ? assets.url(f) : face(c); };
const RAYO = 'M3 -11L-7 2H-1L-3 11L7 -3H1Z', CARAS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], GIRO = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]];
const el = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };

export class ParchisScene extends Phaser.Scene {
  constructor() { super('parchis'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false }); }
  create() {
    libera(this, 'parchis', 'mesa'); Object.assign(this, { acc: 0, v: [], pb: 0, sel: 0, apunta: false, dicho: 0, n: 0, vez: [0, 0], veces: store.get('parchis-veces') || 0 }); store.set('parchis-veces', this.veces + 1);
    input.pelea = false; input.bronca = false; input.yo = null; play(['duelo_bar', 'duelo']);
    const r = this.raiz = el('pc', `<div class="pc-gente"></div><div class="pc-tab"><svg aria-hidden="true"></svg><div class="pc-capa"></div></div>
      <div class="pc-mando"><div class="pc-turno cx" role="status"></div><div class="pc-dado" aria-hidden="true"><div class="pc-cubo">${CARAS.map((L, i) => `<i class="d${i + 1}">${[...Array(9)].map((_, k) => `<b${L.includes(k) ? ' class="si"' : ''}></b>`).join('')}</i>`).join('')}</div></div>
      <button class="btn pri gor pc-tira" tabindex="-1">Tirar</button><button class="pc-ata" tabindex="-1"></button></div><div class="pc-pista" role="status"></div>`);
    r.style.setProperty('--mesa', `url(${new URL(assets.url('sala/mesa.webp'), document.baseURI).href})`); const q = s => r.querySelector(s); Object.assign(this, { svg: q('svg'), capa: q('.pc-capa'), tab: q('.pc-tab'), cubo: q('.pc-cubo'), dado: q('.pc-dado'), bt: q('.pc-tira'), ba: q('.pc-ata') }); this.ui.hudEl.prepend(r);
    this.bt.onclick = () => this.confirma(); this.ba.onclick = () => this.prepara(); this.capa.onclick = e => { const f = e.target.closest('.pc-f'); if (f) this.toca(+f.dataset.i, +f.dataset.k); };
    const enc = () => { this.n = 0; this.pinta(); }; addEventListener('resize', enc);
    this.events.once('shutdown', () => { removeEventListener('resize', enc); r.remove(); this.dead = true; this.lista = false; this.ses = null; this.v = []; }); window.__parchis = this; this.lista = true;
  }
  llega(m) { this.ses.llega(m, this.pid); this.pinta(); }
  get s() { return this.ses?.s; }
  get mio() { return this.s.j.findIndex(q => q.pid === this.pid); }
  get toca1() { const s = this.s; return s && s.de >= 0 && s.j[s.de].pid === this.pid && this.dicho !== s.d; } // me toca y aún no he contestado
  // ---------- Tablero: una vuelta ovalada que se adapta a la pantalla, con un pasillo por cabro hasta la barra ----------
  monta(s) {
    const W = this.tab.clientWidth, H = this.tab.clientHeight; if (!W || !H) return; this.n = s.n; const L = largo(s.n), m = Math.min(W, H) * 0.075 + 8, alto = Math.max(44, Math.min(W, H) * 0.16), a = W / 2 - m, b = (H - alto - m) / 2, cy = alto + b, e = 0.62, pot = (v, q) => Math.sign(v) * Math.abs(v) ** q;
    const T = [...Array(721)].map((_, i) => { const t = Math.PI / 2 + i / 720 * Math.PI * 2; return [W / 2 + a * pot(Math.cos(t), e), cy + b * pot(Math.sin(t), e)]; }), ac = [0]; for (let i = 1; i < T.length; i++) ac.push(ac[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]));
    const en = d => { const q = ((d % 1) + 1) % 1 * ac.at(-1), i = Math.max(1, ac.findIndex(v => v >= q)), k = (q - ac[i - 1]) / (ac[i] - ac[i - 1] || 1); return [T[i - 1][0] + (T[i][0] - T[i - 1][0]) * k, T[i - 1][1] + (T[i][1] - T[i - 1][1]) * k]; };
    const yo = Math.max(0, this.mio), c0 = salida(s.n, yo), centro = [W / 2, cy], hacia = ([x, y], k) => [x + (centro[0] - x) * k, y + (centro[1] - y) * k]; this.caja = c => en((c - c0) / L); this.centro = centro; // tu salida, siempre abajo
    const z = this.z = Math.min(ac.at(-1) / L * 0.92, Math.min(W, H) * 0.135), R = Math.min(z * 1.15, b * 0.27); this.alto = Math.max(44, z * 1.5);
    const dentro = (i, k) => { const p = this.caja(salida(s.n, i)), d = Math.hypot(p[0] - centro[0], p[1] - centro[1]), de = z * 1.02 / d, a = Math.max(de + 0.05, 1 - (R + z * 0.5) / d); return hacia(p, de + (a - de) * k / (PASILLO - 1)); };
    this.casa = (i, k) => { const p = hacia(en((salida(s.n, i) - c0 + L / s.n / 2) / L), 0.46); return [p[0] + (k - 0.5) * z * 0.8, p[1]]; };
    this.punto = (i, k, p) => (p < 0 ? this.casa(i, k) : p < L ? this.caja(abs(s.n, i, p)) : p < meta(s.n) ? dentro(i, p - L) : [centro[0] + Math.cos(i * 1.9 + k * 0.7) * R * 0.55, centro[1] + Math.sin(i * 1.9 + k * 0.7) * R * 0.35]);
    const baldosa = (i, k) => { const p = dentro(i, k), q = dentro(i, k ? k - 1 : 1), dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]), g = Math.min(0.84 * z, Math.max(dx, dy) * 0.84), w = dx > dy ? g : 0.84 * z, h = dx > dy ? 0.84 * z : g; return [3, 0].map(s => `<rect x="${p[0] - w / 2}" y="${p[1] - h / 2 + s}" width="${w}" height="${h}" rx="${Math.min(w, h) * 0.24}" fill="${s ? TINTA : col(i)}" stroke="${TINTA}" stroke-width="2"/>`).join(''); };
    const losa = (x, y, c, q = 1) => `<rect x="${x - z * q / 2}" y="${y - z * q / 2 + 4}" width="${z * q}" height="${z * q}" rx="${z * 0.24}" fill="${TINTA}"/><rect x="${x - z * q / 2}" y="${y - z * q / 2}" width="${z * q}" height="${z * q}" rx="${z * 0.24}" fill="${c}" stroke="${TINTA}" stroke-width="2.500"/>`, col = i => COLOR[s.j[i].c] || '#caa'; let h = '';
    s.j.forEach((q, i) => { const [x, y] = this.casa(i, 0.5); h += `<ellipse cx="${x}" cy="${y + 3}" rx="${z * 1.08}" ry="${z * 0.72}" fill="${TINTA}"/><ellipse cx="${x}" cy="${y}" rx="${z * 1.08}" ry="${z * 0.72}" fill="${col(i)}" stroke="${TINTA}" stroke-width="2.500"/><ellipse cx="${x}" cy="${y}" rx="${z * 0.88}" ry="${z * 0.54}" fill="#0003"/>`; for (let k = 0; k < PASILLO; k++) h += baldosa(i, k); });
    for (let c = 0; c < L; c++) { const [x, y] = this.caja(c), t = casilla(s.n, c), i = Math.floor(c / (L / s.n)); h += losa(x, y, { s: col(i), '?': '#ffc93a', m: '#8fd0b4', r: '#7fb8ff' }[t] || '#f6e6c4'); const u = z / 30;
      if (t === '?') h += `<text x="${x}" y="${y + z * 0.3}" text-anchor="middle" font-family="Anton" font-size="${z * 0.78}" fill="${TINTA}">?</text>`; if (t === 'r') h += `<path transform="translate(${x} ${y}) scale(${u})" d="${RAYO}" fill="#fff" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/>`;
      if (t === 'm') h += `<image href="${obj('cosa_taburete')}" x="${x - z * 0.34}" y="${y - z * 0.4}" width="${z * 0.68}" height="${z * 0.8}"/>`; if (t === 's') { const [X, Y] = this.caja(c + 1), g = Math.atan2(Y - y, X - x) * 180 / Math.PI; h += `<path transform="translate(${x} ${y}) rotate(${g}) scale(${u})" d="M-8 -3H1V-8L10 0L1 8V3H-8Z" fill="#fff" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/>`; } }
    h += `<circle cx="${centro[0]}" cy="${centro[1] + 5}" r="${R}" fill="${TINTA}"/><circle cx="${centro[0]}" cy="${centro[1]}" r="${R}" fill="#8a4a22" stroke="${TINTA}" stroke-width="3"/><circle cx="${centro[0]}" cy="${centro[1]}" r="${R * 0.8}" fill="#b5692f"/><image href="${obj('cosa_barril')}" x="${centro[0] - R * 0.55}" y="${centro[1] - R * 0.62}" width="${R * 1.1}" height="${R * 1.24}"/>`;
    this.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); this.svg.innerHTML = h; this.raiz.style.setProperty('--f', `${this.alto}px`); this.raiz.style.setProperty('--z', `${z}px`);
    this.capa.querySelectorAll('.pc-f').forEach(f => f.remove()); this.v = s.j.map((q, i) => [...Array(FICHAS)].map((_, k) => { const f = el('pc-f', `<i></i><img src="${cuerpo(q.c)}" alt=""><em><img src="${obj('cosa_bocata')}" alt=""></em>`, 'button'); f.tabIndex = -1; f.dataset.i = i; f.dataset.k = k; f.style.setProperty('--k', COLOR[q.c]); f.setAttribute('aria-label', `Ficha de ${this.nom(i)}`); this.capa.append(f); const [x, y] = this.punto(i, k, q.f[k]); return { f, c: q.c, p: q.f[k], x, y, h: 0, cola: [], t: 0 }; }));
  }
  nom(i) { const q = this.s.j[i], m = this.room()?.members.find(u => u.pid === q.pid); return q.pid === this.pid ? 'Tú' : m && !m.bot && m.name !== 'Cabro' ? m.name : CHARACTERS.find(c => c.id === q.c)?.name || q.c; }
  pinta() {
    const s = this.s; if (!s || !this.lista) return; if (this.n !== s.n || this.v.some((L, i) => L[0].c !== s.j[i].c)) this.monta(s); if (!this.v.length) return;
    s.j.forEach((q, i) => q.f.forEach((p, k) => { const v = this.v[i][k]; if (v.p !== p && !v.cola.length) { v.p = p; v.cola.push([...this.punto(i, k, p), 0.3, 0]); } v.f.hidden = !!q.fuera; v.f.classList.toggle('bo', !!q.b[k]); }));
    const yo = this.toca1, puede = this.opciones(), A = ataque(s.j[Math.max(0, this.mio)].c), K = carga(s.n), q = s.j[this.mio], lleno = q && q.k >= K && !s.atacado;
    if (!yo || s.fase !== 'tira') this.apunta = false; this.sel = Math.min(this.sel, Math.max(0, puede.length - 1));
    const g = s.j.map((u, i) => `<div class="${i === s.de ? 'va' : ''} ${u.fuera ? 'ko' : ''} ${u.pid === this.pid ? 'es-tu' : ''}" style="--k:${COLOR[u.c]}"><img src="${cara(u.c)}" alt=""><span><b class="cx">${esc(this.nom(i))}</b><u aria-label="Ataque: ${u.k} de ${K}">${[...Array(K)].map((_, n) => `<i class="${n < u.k ? 'si' : ''}"></i>`).join('')}</u></span><em aria-label="Fichas en la barra">${u.f.filter(p => p === meta(s.n)).length}/${FICHAS}</em></div>`).join(''); if (this.gh !== g) { this.gh = g; this.raiz.querySelector('.pc-gente').innerHTML = g; }
    this.raiz.querySelector('.pc-turno').textContent = s.de < 0 ? '' : s.j[s.de].pid === this.pid ? 'Te toca' : `Juega ${this.nom(s.de)}`; this.raiz.style.setProperty('--va', s.de < 0 ? '#555' : COLOR[s.j[s.de].c]);
    this.bt.disabled = !(yo && (s.fase === 'tira' || s.fase === 'elige')); const tx = this.apunta ? 'Lanzar' : yo && s.fase === 'elige' ? 'Mover' : 'Tirar'; if (this.bt.textContent !== tx) this.bt.textContent = tx;
    this.ba.hidden = !q; this.ba.disabled = !(yo && s.fase === 'tira' && lleno && this.blancos().length); this.ba.classList.toggle('si', this.apunta); this.ba.classList.toggle('lleno', !!lleno); const h = `<img src="${obj(A.obj)}" alt=""><span><b class="cx">${this.apunta ? 'Cancelar' : A.nombre}</b><small>${lleno ? cuenta(s.n, q.c) : `Se carga en ${K - (q?.k || 0)} ${K - q?.k === 1 ? 'turno' : 'turnos'}`}</small></span>`; if (this.bh !== h) { this.bh = h; this.ba.innerHTML = h; }
    this.v.forEach((L, i) => L.forEach((v, k) => { const o = puede.findIndex(u => u[0] === i && u[1] === k); v.f.classList.toggle('op', o >= 0); v.f.classList.toggle('sel', o >= 0 && o === this.sel); v.f.classList.toggle('mira', o >= 0 && this.apunta); v.f.disabled = o < 0; }));
    this.capa.querySelector('.pc-va')?.remove(); if (puede.length && !this.apunta) { const [i, k] = puede[this.sel], p = s.j[i].f[k], [x, y] = this.punto(i, k, p < 0 ? 0 : Math.min(meta(s.n), p + s.dado)), e = el('pc-va'); e.style.transform = `translate(${x}px,${y}px)`; this.capa.prepend(e); }
    const T = input.control === 'tactil', t = k => `<kbd>${tecla(k)}</kbd>`; this.pista(!yo ? '' : this.apunta ? `${T ? 'Toca a quien quieras dar' : `Elige a quién dar y ${t('salto')}`}` : s.fase === 'elige' ? (T ? 'Toca la ficha que quieres mover' : `Elige ficha con ${t('mover')} y muévela con ${t('salto')}`) : this.veces > 2 ? '' : lleno ? `¡Ataque listo! Úsalo antes de tirar${T ? '' : `: ${t('poder')}`}` : s.vu < 1 ? 'Da la vuelta y mete tus dos fichas en la barra del centro' : s.vu < 2 ? 'Cae encima de un rival y lo mandas a casa. En los taburetes nadie te come' : s.vu < 3 ? 'Amarilla: suerte. Azul: carga tu ataque' : '');
  }
  pista(h) { const e = this.raiz.querySelector('.pc-pista'); if (this.ph !== h) { this.ph = h; e.innerHTML = h; } }
  blancos() { const s = this.s, L = []; s.j.forEach((q, a) => { if (q.pid !== this.pid && !q.fuera) q.f.forEach((p, k) => { if (p >= 0 && p < largo(s.n)) L.push([a, k]); }); }); return L; }
  opciones() {
    const s = this.s; if (!this.toca1) return []; if (this.apunta && s.fase === 'tira') return this.blancos(); if (s.fase !== 'elige') return [];
    const q = s.j[s.de], M = meta(s.n), nadie = !q.f.some(p => p >= 0 && p < M); return q.f.map((_, k) => k).filter(k => (q.f[k] < 0 ? s.dado > 4 || nadie : q.f[k] < M)).map(k => [s.de, k]);
  }
  // ---------- Lo que decide quien juega ----------
  manda(q, ...r) { this.dicho = this.s.d; this.ses.manda([q, this.s.d, ...r]); this.apunta = false; this.sel = 0; this.pinta(); }
  confirma() { const s = this.s; if (!s || this.ui.paused || !this.toca1) return; if (this.apunta || s.fase === 'elige') { const o = this.opciones()[this.sel]; if (o) this.toca(...o); } else if (s.fase === 'tira') this.manda('T'); }
  prepara() { if (this.ba.disabled || this.ui.paused) return; this.apunta = !this.apunta; this.sel = 0; if (this.apunta) { const s = this.s, L = this.blancos(); L.forEach(([a, k], i) => { const m = L[this.sel]; if (s.j[a].f[k] > s.j[m[0]].f[m[1]]) this.sel = i; }); } sfx('ui', 1, 0.5); this.pinta(); }
  toca(i, k) { if (this.ui.paused || !this.opciones().some(o => o[0] === i && o[1] === k)) return; if (this.apunta) this.manda('A', i, k); else this.manda('M', k); }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.1, ms / 1000); if (!S || this.dead) return; this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= TIC) { this.acc -= TIC; if (!(this.ui.paused && this.net.local)) S.tic(0); } if (!S.s || !this.v.length) return;
    const b = input.active && !this.ui.paused ? readButtons() : 0, n = b & ~this.pb; this.pb = b; if (n && this.toca1) { const L = this.opciones(), d = n & (BTN.R | BTN.D) ? 1 : n & (BTN.L | BTN.U) ? -1 : 0; if (d && L.length) { this.sel = (this.sel + d + L.length) % L.length; sfx('ui', 1.2, 0.3); this.pinta(); } else if (n & BTN.SPEC) this.prepara(); else if (n & BTN.DASH && this.apunta) this.prepara(); else if (n & (BTN.JUMP | BTN.ATK)) this.confirma(); }
    if (input.control !== this.con) { this.con = input.control; this.pinta(); }
    if (!this.ui.paused || !this.net.local) this.fichas(dt);
  }
  // Cada ficha recorre su cola de puntos dando saltos: [x, y, segundos, altura]
  fichas(dt) {
    const s = this.s, junto = {}; this.v.forEach((L, i) => L.forEach((v, k) => {
      if (v.cola.length > 16) { const u = v.cola.at(-1); v.cola = []; v.x = u[0]; v.y = u[1]; }
      if (v.cola.length) { const q = v.cola[0]; if (!v.t) { v.ox = v.x; v.oy = v.y; } v.t += dt; const u = Math.min(1, v.t / q[2]); v.x = v.ox + (q[0] - v.ox) * u; v.y = v.oy + (q[1] - v.oy) * u; v.h = calma ? 0 : Math.sin(u * Math.PI) * q[3]; if (u === 1) { v.cola.shift(); v.t = 0; if (q[3] && q[2] < 0.2) sfx('madera', 1.5 + Math.random() * 0.2, 0.22); } }
      const p = s.j[i].f[k], c = p >= 0 && p < largo(s.n) ? abs(s.n, i, p) : `${i}_${p}_${p === meta(s.n) || p < 0 ? k : ''}`, n = v.cola.length ? 0 : junto[c] = (junto[c] || 0) + 1, dx = n > 1 ? (n % 2 ? 1 : -1) * Math.ceil((n - 1) / 2) * this.z * 0.34 : 0, x = v.x + dx, y = v.y + (n > 1 ? 3 : 0); v.f.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; v.f.style.setProperty('--h', `${-v.h.toFixed(1)}px`); v.f.style.zIndex = Math.round(y + (v.cola.length ? 500 : 0)); }));
  }
  // ---------- Lo que pasa en la mesa ----------
  rotulo(x, y, t, c = '#ffe08a') { const e = el('pc-rot cx', esc(t)); e.style.setProperty('--c', c); this.capa.append(e); const m = e.offsetWidth / 2 + 4; e.style.left = `${Math.max(m, Math.min(this.tab.clientWidth - m, x))}px`; e.style.top = `${Math.max(34, y)}px`; setTimeout(() => e.remove(), 1300); }
  estalla(x, y, c) { const e = el('pc-bum', [...Array(9)].map((_, i) => `<i style="--a:${i * 40}deg"></i>`).join('')); e.style.cssText = `left:${x}px;top:${y}px;--c:${c}`; this.capa.append(e); setTimeout(() => e.remove(), 600); }
  suceso(e) {
    if (!this.lista || this.dead) return; const s = this.s; if (this.n !== s.n || !this.v.length) { this.pinta(); return; } const i = e.i, yo = s.j[i]?.pid === this.pid, v = this.v[i]?.[e.k ?? 0], R = (t, c, w = v) => w && this.rotulo(w.x, w.y - this.alto, t, c);
    switch (e.t) {
      case 'turno': if (yo) { sfx('check', 1, 0.5); vibra(20, 0.3); } break;
      case 'dado': { const [x, y] = GIRO[e.d - 1]; this.vez = this.vez.map(k => k + 2); this.cubo.style.transform = `rotateX(${x + this.vez[0] * 360}deg) rotateY(${y + this.vez[1] * 360}deg)`; this.dado.classList.remove('va'); void this.dado.offsetWidth; this.dado.classList.add('va'); sfx('arena-rodar', 1.6, 0.35); setTimeout(() => { if (!this.dead) { sfx('madera', 0.8, 0.5); if (e.d === 6) sfx('check', 1.3, 0.4); } }, 780); break; }
      case 'mueve': { v.p = e.a; const M = e.a < 0 || e.de < 0, d = Math.sign(e.a - e.de); if (M) v.cola.push([...this.punto(i, e.k, e.a), 0.5, 60]); else for (let p = e.de + d; p !== e.a + d; p += d) v.cola.push([...this.punto(i, e.k, p), d > 0 ? 0.145 : 0.08, d > 0 ? this.z * 0.42 : 5]); if (d < 0) sfx('resbala', 1, 0.4); break; }
      case 'come': { const w = this.v[e.a][e.k]; w.p = -1; this.estalla(w.x, w.y - 16, COLOR[s.j[e.a].c]); w.cola.push([...this.punto(e.a, e.k, -1), 0.75, this.alto * 2.2]); w.f.classList.add('gira'); setTimeout(() => w.f.classList.remove('gira'), 780); sfx('hit', 1, 0.8); sfx('ko', 1.2, 0.4); const mio = s.j[e.a].pid === this.pid; if (mio) vibra(90, 0.8); this.ui.big(mio ? `¡${this.nom(i).toUpperCase()} TE COME!` : yo ? '¡TE LO COMES! TIRA OTRA VEZ' : `¡${this.nom(i).toUpperCase()} SE COME A ${this.nom(e.a).toUpperCase()}!`, 1100); break; }
      case 'aguanta': R('¡Bocata salvador!', '#8fdcff'); sfx('parry', 1, 0.6); break;
      case 'rayo': R('¡Carga +2!', '#a8d0ff'); sfx('ki', 1, 0.5); sfx('check', 1.4, 0.4); break;
      case 'suerte': { const c = SUERTE[e.c], [x, y] = this.centro, q = el('pc-carta', `<img src="${obj(c.obj)}" alt=""><b class="cx">${c.t}</b>`); q.style.left = `${x}px`; q.style.top = `${y}px`; this.capa.append(q); setTimeout(() => q.remove(), 1350); sfx('redoble', 1.3, 0.3); setTimeout(() => !this.dead && sfx(['resbala', 'resaca'].includes(e.c) ? 'uh' : 'ovacion', 1.1, 0.35), 350); break; }
      case 'ataca': {
        const A = ataque(e.c), w = this.v[e.a][e.k], de = this.v[i].filter(q => q.p >= 0 && q.p < meta(s.n)).sort((a, b) => b.p - a.p)[0] || this.v[i][0]; this.ui.big(`¡${A.nombre.toUpperCase()}!`, 900); sfx('throw', 1, 0.7); const o = el('pc-tiro', `<img src="${obj(A.obj)}" alt="">`); this.capa.append(o); const t = this.alto * 0.5, mx = (de.x + w.x) / 2, my = Math.min(de.y, w.y) - 110;
        o.animate([{ transform: `translate(${de.x}px,${de.y - t}px) scale(.5) rotate(0deg)` }, { transform: `translate(${mx}px,${Math.max(30, my)}px) scale(1.5) rotate(360deg)`, offset: 0.5 }, { transform: `translate(${w.x}px,${w.y - t}px) scale(1) rotate(720deg)` }], { duration: calma ? 300 : 900, easing: 'linear' }).onfinish = () => { o.remove(); if (this.dead) return; this.estalla(w.x, w.y - t, COLOR[e.c]); sfx('hit', 0.9, 0.9); if (s.j[e.a].pid === this.pid) { vibra(90, 0.8); this.ui.hurt(); } }; break; }
      case 'dormido': R('¡Pierde el turno!', '#ff9a7a', this.v[i].find(q => q.p >= 0) || v); break;
      case 'duerme': this.ui.big(yo ? 'PIERDES EL TURNO' : `${this.nom(i).toUpperCase()} PIERDE EL TURNO`, 1000); sfx('uh', 1, 0.5); break;
      case 'repite': R(yo ? '¡Tiras otra vez!' : '¡Repite!', '#8dff7a'); break;
      case 'meta': R('¡A la barra!', '#8dff7a'); this.estalla(...this.centro, '#ffcd46'); sfx('drink', 1, 0.7); sfx('ovacion', 1, 0.5); break;
      case 'ultima': this.ui.big('¡CIERRA EL BAR! ÚLTIMA VUELTA', 1800); sfx('campana', 1, 0.7); break;
      case 'cierre': sfx('campana', 0.8, 0.7); // y además, gana
      case 'gana': if (i >= 0) { this.ui.big(yo ? '¡HAS GANADO!' : `¡GANA ${this.nom(i).toUpperCase()}!`, 2200); this.v[i].forEach(q => q.f.classList.add('baila')); } sfx('win', 1, 0.7); break;
    }
  }
}

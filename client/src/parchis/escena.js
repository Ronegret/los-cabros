// Cabrochís en pantalla: la mesa en 3D está en mesa.js; aquí, lo que decide quien juega, los botones y los avisos. Las reglas están en shared/parchis.
import { CHARACTERS, BTN } from '../../../shared/config.js';
import { FICHAS, vuelta, meta, abs, jugadas, destino, amigos, metidas, faltan, ataque, cuenta, carga, SUERTE } from '../../../shared/parchis/motor.js';
import { assets, has, face } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, tecla, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR, esc } from '../comun.js';
import { store } from '../net.js';
import { Mesa } from './mesa.js';

const Phaser = window.Phaser, TIC = 1 / 60, obj = k => assets.url(`poderes/obj/${k}.webp`), cara = c => { const f = ['cara', 'busto'].map(q => `lucha/${q}/${c}.webp`).find(has); return f ? assets.url(f) : face(c); };
const el = (c, h = '', t = 'div') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; }, HUECO = [[], [[0, 0]], [[-0.23, 0], [0.23, 0]], [[-0.24, 0.18], [0.24, 0.18], [0, -0.2]], [[-0.24, 0.2], [0.24, 0.2], [-0.24, -0.2], [0.24, -0.2]]];

export class ParchisScene extends Phaser.Scene {
  constructor() { super('parchis'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false }); }
  create() {
    libera(this, 'parchis', 'mesa'); Object.assign(this, { acc: 0, m: null, hecha: '', haciendo: false, pb: 0, sel: 0, dado: 0, apunta: false, dicho: 0, t0: 0, veces: store.get('parchis-veces') || 0, gh: '', bh: '', ph: '' }); store.set('parchis-veces', this.veces + 1);
    input.pelea = false; input.bronca = false; input.yo = null; play(['duelo_bar', 'duelo']);
    const r = this.raiz = el('pc', `<div class="pc-gente"></div><div class="pc-tab"></div><div class="pc-capa"></div>
      <div class="pc-mando"><div class="pc-turno cx" role="status"></div><button class="btn pri gor pc-tira" tabindex="-1">Tirar</button><button class="pc-ata" tabindex="-1"></button></div><div class="pc-pista" role="status"></div>`);
    const q = s => r.querySelector(s); Object.assign(this, { capa: q('.pc-capa'), bt: q('.pc-tira'), ba: q('.pc-ata') }); this.ui.hudEl.prepend(r);
    this.bt.onclick = () => this.confirma(); this.ba.onclick = () => this.prepara(); this.capa.onpointerdown = e => this.dedo(e);
    const enc = () => this.m?.cabe(); addEventListener('resize', enc); const fin = () => { removeEventListener('resize', enc); this.dead = true; this.lista = false; this.m?.quita(); this.m = null; r.remove(); this.ses = null; };
    this.events.once('shutdown', fin); window.__parchis = this; Mesa.trae().catch(() => {}).then(() => { if (!this.dead) { this.lista = true; this.pinta(); } });
  }
  llega(m) { this.ses.llega(m, this.pid); this.pinta(); }
  get s() { return this.ses?.s; }
  get mio() { return this.s.j.findIndex(q => q.pid === this.pid); }
  get toca1() { const s = this.s; return s && this.m && s.de >= 0 && s.j[s.de].pid === this.pid && this.dicho !== s.d && !this.haciendo; } // me toca y aún no he contestado
  nom(i) { const q = this.s.j[i], m = this.room()?.members.find(u => u.pid === q.pid); return q.pid === this.pid ? 'Tú' : m && !m.bot && m.name !== 'Cabro' ? m.name : CHARACTERS.find(c => c.id === q.c)?.name || q.c; }
  async monta(s) {
    const k = s.j.map(q => q.c).join(); if (this.haciendo || this.hecha === k) return; this.haciendo = true; this.hecha = k; this.m?.quita(); this.m = null; let m = null;
    try { m = await Mesa.abre(this.raiz, s.n, s.j.map((q, i) => ({ c: q.c, color: COLOR[q.c] || '#caa070', nombre: this.nom(i) })), Math.max(0, this.mio), s.tb); } catch (e) { console.warn('Cabrochís', e); this.ui.note('Este navegador no puede abrir el tablero en 3D.'); }
    this.haciendo = false; if (this.dead) { m?.quita(); return; } this.m = m; if (!m) return; m.alDado = b => sfx('madera', b === 1 ? 0.8 : 1, b === 1 ? 0.55 : 0.3); this.s.j.forEach((q, i) => q.f.forEach((p, f) => { const v = m.v[i][f]; v.p = p; [v.x, v.z] = m.punto(i, f, p); })); this.pinta();
  }
  pinta() {
    const s = this.s; if (!s || !this.lista || this.dead) return; if (this.hecha !== s.j.map(q => q.c).join()) this.monta(s); const m = this.m;
    if (m) s.j.forEach((q, i) => q.f.forEach((p, k) => { const v = m.v[i][k]; if (v.p !== p && !v.cola.length) { v.p = p; v.cola.push([...m.punto(i, k, p), 0.3, 0]); } v.g.visible = !q.fuera; v.conBo = q.b[k]; }));
    const yo = this.toca1, A = ataque(s.j[Math.max(0, this.mio)].c), K = carga(s.n), q = s.j[this.mio], lleno = q && q.k >= K && !s.atacado, elige = yo && s.fase === 'elige'; if (!yo || s.fase !== 'tira') this.apunta = false;
    if (elige && !jugadas(s).some(l => l[1] === this.dado)) this.dado = 1 - this.dado; const puede = this.opciones(); this.sel = Math.min(this.sel, Math.max(0, puede.length - 1));
    const orden = s.eq ? [0, 2, 1, 3] : s.j.map((_, i) => i), F = s.eq ? faltan(s) : s.me, g = orden.map(i => { const u = s.j[i]; return `<div class="${i === s.de ? 'va' : ''} ${u.fuera ? 'ko' : ''} ${u.pid === this.pid ? 'es-tu' : ''}" style="--k:${COLOR[u.c]}"><img src="${cara(u.c)}" alt=""><span><b class="cx">${esc(this.nom(i))}</b><u aria-label="Ataque: ${u.k} de ${K}">${[...Array(K)].map((_, n) => `<i class="${n < u.k ? 'si' : ''}"></i>`).join('')}</u></span><em aria-label="Fichas en la barra">${Math.min(F, metidas(s, i))}/${F}</em></div>`; }).join(''); if (this.gh !== g) { this.gh = g; const G = this.raiz.querySelector('.pc-gente'); G.innerHTML = g; G.classList.toggle('duos', !!s.eq); }
    this.raiz.querySelector('.pc-turno').textContent = s.de < 0 ? '' : s.j[s.de].pid === this.pid ? 'Te toca' : `Juega ${this.nom(s.de)}`; this.raiz.style.setProperty('--va', s.de < 0 ? '#555' : COLOR[s.j[s.de].c]);
    this.bt.disabled = !(yo && (s.fase === 'tira' || s.fase === 'elige')); const tx = this.apunta ? 'Lanzar' : elige ? `Mover ${s.da[this.dado]}` : 'Tirar'; if (this.bt.textContent !== tx) this.bt.textContent = tx;
    this.ba.hidden = !q; this.ba.disabled = !(yo && s.fase === 'tira' && lleno && this.blancos().length); this.ba.classList.toggle('si', this.apunta); this.ba.classList.toggle('lleno', !!lleno); const h = `<img src="${obj(A.obj)}" alt=""><span><b class="cx">${this.apunta ? 'Cancelar' : A.nombre}</b><small>${lleno ? cuenta(s.n, q.c) : `Se carga en ${K - (q?.k || 0)} ${K - q?.k === 1 ? 'turno' : 'turnos'}`}</small></span>`; if (this.bh !== h) { this.bh = h; this.ba.innerHTML = h; }
    if (m) { const o = puede[this.sel], a = o && !this.apunta ? m.punto(o[0], o[1], destino(s, o[0], o[1], s.da[this.dado])) : null; m.marca(puede, this.sel, a, this.apunta); m.elige(elige ? this.dado : -1); if (s.fase !== 'pasa' || s.us.some(Boolean)) m.gasta(s.us); }
    const t = input.control === 'tactil', w = k => `<kbd>${tecla(k)}</kbd>`, dos = elige && new Set(jugadas(s).map(l => s.da[l[1]])).size > 1; this.pista(!yo ? '' : this.apunta ? t ? 'Toca a quien quieras dar' : `Elige a quién dar y ${w('salto')}` : elige ? dos ? t ? 'Toca un dado y la ficha que quieres mover' : `Arriba o abajo: el dado. Izquierda o derecha: la ficha. ${w('salto')} para mover` : t ? 'Toca la ficha que quieres mover' : `Izquierda o derecha: la ficha. ${w('salto')} para mover`
      : this.veces > 2 ? '' : lleno ? `¡Ataque listo! Úsalo antes de tirar${t ? '' : `: ${w('poder')}`}` : s.vu < 1 ? `Da la vuelta y lleva ${s.eq ? `${F} fichas entre los dos` : F === 4 ? 'tus cuatro fichas' : 'dos fichas'} a la barra del centro` : s.vu < 2 ? 'Cae encima de un rival: vuelve a casa y tú avanzas 10' : s.vu < 3 ? 'Interrogación: suerte. Rayo: carga tu ataque. Taburete: nadie te come' : '');
  }
  pista(h) { const e = this.raiz.querySelector('.pc-pista'); if (this.ph !== h) { this.ph = h; e.innerHTML = h; } }
  blancos() { const s = this.s, L = [], yo = this.mio; s.j.forEach((q, a) => { if (!amigos(s, a, yo) && !q.fuera) q.f.forEach((p, k) => { if (p >= 0 && p < vuelta(s.n)) L.push([a, k]); }); }); return L; }
  opciones() { const s = this.s; if (!this.toca1) return []; if (this.apunta && s.fase === 'tira') return this.blancos(); return s.fase === 'elige' ? jugadas(s).filter(l => l[1] === this.dado).map(l => [s.de, l[0]]) : []; }
  // ---------- Lo que decide quien juega ----------
  manda(q, ...r) { this.dicho = this.s.d; this.ses.manda([q, this.s.d, ...r]); this.apunta = false; this.sel = 0; this.pinta(); }
  confirma() { const s = this.s; if (!s || this.ui.paused || !this.toca1) return; if (this.apunta || s.fase === 'elige') { const o = this.opciones()[this.sel]; if (o) this.toca(...o); } else if (s.fase === 'tira') this.manda('T'); }
  prepara() { if (this.ba.disabled || this.ui.paused) return; this.apunta = !this.apunta; this.sel = 0; if (this.apunta) { const s = this.s, L = this.blancos(); L.forEach(([a, k], i) => { const m = L[this.sel]; if (s.j[a].f[k] > s.j[m[0]].f[m[1]]) this.sel = i; }); } sfx('ui', 1, 0.5); this.pinta(); }
  toca(i, k) { if (this.ui.paused || !this.opciones().some(o => o[0] === i && o[1] === k)) return; if (this.apunta) this.manda('A', i, k); else this.manda('M', k, this.dado); }
  cambiaDado(u) { const s = this.s; if (u === this.dado || s.fase !== 'elige' || !this.toca1 || !jugadas(s).some(l => l[1] === u)) return false; this.dado = u; this.sel = 0; sfx('madera', 1.3, 0.35); this.pinta(); return true; }
  // Un toque en la mesa: un dado, una ficha o, si toca tirar, los propios dados
  dedo(e) {
    if (!this.m || this.ui.paused || !this.toca1) return; const r = this.capa.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, d = this.m.tocaDado(x, y); if (this.s.fase === 'elige' && d >= 0 && this.cambiaDado(d)) return; const f = this.m.toca(x, y); if (f) this.toca(...f);
  }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.1, ms / 1000); if (!S || this.dead) return; this.acc = Math.min(0.1, this.acc + dt); while (this.acc >= TIC) { this.acc -= TIC; if (!(this.ui.paused && this.net.local) && !this.haciendo) S.tic(0); } if (!S.s || !this.m) return;
    const b = input.active && !this.ui.paused ? readButtons() : 0, n = b & ~this.pb; this.pb = b; if (n && this.toca1) { const L = this.opciones(), h = n & BTN.R ? 1 : n & BTN.L ? -1 : 0, v = n & (BTN.U | BTN.D), d = h || (v && this.apunta ? 1 : 0); if (v && !this.apunta) this.cambiaDado(1 - this.dado); else if (d && L.length) { this.sel = (this.sel + d + L.length) % L.length; sfx('ui', 1.2, 0.3); this.pinta(); } else if (n & BTN.SPEC) this.prepara(); else if (n & BTN.DASH && this.apunta) this.prepara(); else if (n & (BTN.JUMP | BTN.ATK)) this.confirma(); }
    if (input.control !== this.con) { this.con = input.control; this.pinta(); }
    if (this.ui.paused && this.net.local) return; const s = this.s, G = new Map(), M = meta(s.n), V = vuelta(s.n); // las fichas que comparten casilla se apartan
    s.j.forEach((q, i) => { if (!q.fuera) q.f.forEach((p, k) => { if (p < 0 || p >= M || this.m.v[i][k].cola.length) return; const c = p < V ? abs(s.n, i, p) : `${i}.${p}`; (G.get(c) || G.set(c, []).get(c)).push(i * 9 + k); }); });
    const L = {}; for (const g of G.values()) if (g.length > 1) g.forEach((id, n) => { const h = HUECO[Math.min(4, g.length)][n % 4]; L[id] = [h[0], h[1], g.length > 2 ? 0.66 : 0.78]; });
    this.m.pinta(dt, (i, k) => (s.j[i].f[k] === M ? [0, 0, 0.6] : s.j[i].f[k] < 0 && s.n > 4 ? [0, 0, 0.85] : L[i * 9 + k]), q => { if (q[3] && q[2] < 0.2) sfx('madera', 1.5 + Math.random() * 0.2, 0.22); });
  }
  // ---------- Lo que pasa en la mesa ----------
  rotulo(x, z, t, c = '#ffe08a') { const [X, Y] = this.m.pantalla(x, 2.2, z), e = el('pc-rot cx', esc(t)); e.style.setProperty('--c', c); this.capa.append(e); const m = e.offsetWidth / 2 + 4; e.style.left = `${Math.max(m, Math.min(this.capa.clientWidth - m, X))}px`; e.style.top = `${Math.max(90, Y)}px`; setTimeout(() => e.remove(), 1300); }
  suceso(e) {
    const m = this.m, s = this.s; if (!this.lista || this.dead || !m || m.n !== s.n) return; const i = e.i, yo = s.j[i]?.pid === this.pid, v = m.v[i]?.[e.k ?? 0], N = k => this.nom(k).toUpperCase(), R = (t, c, w = v) => w && this.rotulo(w.x, w.z, t, c);
    switch (e.t) {
      case 'turno': if (yo) { sfx('check', 1, 0.5); vibra(20, 0.3); } break;
      case 'dado': m.tira(e.d, i); this.dado = e.d[1] > e.d[0] ? 1 : 0; sfx('arena-rodar', 1.6, 0.35); if (e.d[0] === e.d[1]) setTimeout(() => { if (!this.dead && this.m) { this.rotulo(0, 0, '¡Dobles!', '#8dff7a'); sfx('check', 1.3, 0.4); } }, 950); break;
      case 'nada': this.rotulo(0, 0, yo ? 'No puedes mover' : 'No puede mover', '#ffb09a'); break;
      case 'mueve': { const de = e.de, d = Math.sign(e.a - de), lejos = Math.abs(e.a - de) > 6; v.p = e.a; if (e.a < 0 || de < 0) v.cola.push([...m.punto(i, e.k, e.a), 0.5, 2.2]); else for (let p = de + d; p !== e.a + d; p += d) v.cola.push([...m.punto(i, e.k, p), d < 0 ? 0.08 : lejos ? 0.062 : 0.114, d > 0 ? 0.55 : 0.05]); if (d < 0) sfx('resbala', 1, 0.4); break; }
      case 'come': { const w = m.v[e.a][e.k]; w.p = -1; m.estalla(w.x, 0.8, w.z, [COLOR[s.j[e.a].c], '#fff3d9', '#ffcd46'], 34); m.golpe = 0.8; w.cola.push([...m.punto(e.a, e.k, -1), 0.8, 5]); w.gira = 0.8; sfx('hit', 1, 0.8); sfx('ko', 1.2, 0.4); const mio = s.j[e.a].pid === this.pid; if (mio) vibra(90, 0.8); this.ui.big(mio ? `¡${N(i)} TE COME!` : yo ? '¡TE LO COMES!' : `¡${N(i)} SE COME A ${N(e.a)}!`, 1100); break; }
      case 'premio': R('¡Cuenta 10!', '#8dff7a'); sfx('check', 1.2, 0.5); break;
      case 'aguanta': R('¡Bocata salvador!', '#8fdcff'); sfx('parry', 1, 0.6); break;
      case 'rayo': R('¡Carga +2!', '#a8d0ff'); m.estalla(v.x, 0.6, v.z, ['#8fc4ff', '#ffffff'], 16, 0.7); sfx('ki', 1, 0.5); sfx('check', 1.4, 0.4); break;
      case 'suerte': { const c = SUERTE[e.c], [x, y] = m.pantalla(0, 1, 0), q = el('pc-carta', `<img src="${obj(c.obj)}" alt=""><b class="cx">${c.t}</b>`); q.style.left = `${x}px`; q.style.top = `${y}px`; this.capa.append(q); setTimeout(() => q.remove(), 1350); sfx('redoble', 1.3, 0.3); setTimeout(() => !this.dead && sfx(['resbala', 'resaca'].includes(e.c) ? 'uh' : 'ovacion', 1.1, 0.35), 350); break; }
      case 'ataca': { const A = ataque(e.c), w = m.v[e.a][e.k], de = m.v[i].filter(q => q.p >= 0 && q.p < meta(s.n)).sort((a, b) => b.p - a.p)[0] || m.v[i][0]; this.ui.big(`¡${A.nombre.toUpperCase()}!`, 900); sfx('throw', 1, 0.7); m.lanza(obj(A.obj), de, w, 0.85, () => { if (this.dead) return; m.estalla(w.x, 0.9, w.z, [COLOR[e.c] || '#ffcd46', '#fff3d9'], 30); w.gira = 0.5; sfx('hit', 0.9, 0.9); if (s.j[e.a].pid === this.pid) { vibra(90, 0.8); this.ui.hurt(); } }); break; }
      case 'dormido': R('¡Pierde el turno!', '#ff9a7a', m.v[i].find(q => q.p >= 0) || v); break;
      case 'duerme': this.ui.big(yo ? 'PIERDES EL TURNO' : `${N(i)} PIERDE EL TURNO`, 1000); sfx('uh', 1, 0.5); break;
      case 'repite': this.rotulo(0, 0, yo ? '¡Tiras otra vez!' : '¡Repite!', '#8dff7a'); break;
      case 'meta': R('¡A la barra!', '#8dff7a'); m.estalla(0, 1, 0, [COLOR[s.j[i].c], '#ffcd46', '#ffffff'], 50, 1.2); sfx('drink', 1, 0.7); sfx('ovacion', 1, 0.5); break;
      case 'ultima': this.ui.big('¡CIERRA EL BAR! ÚLTIMA VUELTA', 1800); sfx('campana', 1, 0.7); break;
      case 'cierre': sfx('campana', 0.8, 0.7); // y además, gana
      case 'gana': if (i >= 0) { const L = s.j.map((_, a) => a).filter(a => amigos(s, a, i)), mio = L.includes(this.mio); this.ui.big(mio ? '¡HAS GANADO!' : `¡GANA${L.length > 1 ? 'N' : ''} ${L.map(N).join(' Y ')}!`, 2200); L.forEach(a => m.v[a].forEach(q => { q.baila = 1; })); m.estalla(0, 2, 0, [...L.map(a => COLOR[s.j[a].c]), '#ffcd46', '#ff6fa5', '#4be0ff'], 180, 1.9); } sfx('win', 1, 0.7); break;
    }
  }
}

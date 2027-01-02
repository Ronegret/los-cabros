// Pompazo en pantalla: una sola pantalla con plataformas. Cabros y malos salen como en Barrilazo (client/src/barriles/escena.js). Las reglas están en shared/pompas.
import { sombraEn } from '../particulas.js';
import { BTN, CHARACTERS } from '../../../shared/config.js';
import { W, H, P, ETAPAS, ORDEN, JEFE, PALABRA, COMIDA, numero, tablas, viento, radio } from '../../../shared/pompas/motor.js';
import { assets } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { CALLE, BANDA } from '../aventura/hoja.js';
import { BarrilScene, LADOS } from '../barriles/escena.js';
import { piezas, tabla } from './dibujo.js';
import { Marca } from './marca.js';

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, num = c => parseInt(c.slice(1), 16), az = (a, b) => a + Math.random() * (b - a), mezcla = (c, k) => { const f = d => Math.round(((c >> d) & 255) * k + 255 * (1 - k)) << d; return f(16) | f(8) | f(0); };
const PIEL = { santiago: { ladron: 'cogotero', barra: 'maton' }, club: { borracho: 'heredero', ladron: 'pituca', barra: 'guardaespaldas' }, isla: { ladron: 'pituca', barra: 'maton' }, neon: { borracho: 'petardos', ladron: 'cogotero', barra: 'cadena' }, luna: { ladron: 'esquiador', barra: 'capitan' } };
const SUENA = { santiago: 'arena_santiago', club: 'arena_club', isla: 'arena_isla', neon: 'arena_neon', luna: 'arena_luna' };
export const ICONO = { rapido: 'charles_lata', largo: 'vegano_regadera', triple: 'sammy_maracas', bocata: 'cosa_bocata', platano: 'cosa_platano', jamon: 'cosa_jamon', lata: 'rodrigo_lata', chupito: 'luis_chupito', jarra: 'sammy_jarra', petaca: 'rodrigo_petaca', vino: 'cosa_vino', barril: 'cosa_barril' };
const DICE = { rapido: '¡MÁS RÁPIDO!', largo: '¡SOPLAS MÁS LEJOS!', triple: '¡TRES POMPAS!', bocata: '¡AGUANTAS UN GOLPE!' }, ESPUMA = [0x8fd8ff, 0xffffff, 0xdff6ff], GOLPE = [0x5a2408, 0xe88c14, 0xffcd46, 0xfffaeb], LUZ = [0x2a1a6a, 0x6a5aff, 0x7ff6ff, 0xffffff];

export class PompaScene extends BarrilScene {
  constructor() { super('burbujas'); }
  preload() {
    libera(this, 'burbujas', this.levelId); if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), quien = this.room().members.map(m => CHARACTERS[m.ch].id), es = this.es = ETAPAS[this.levelId] ? this.levelId : 'santiago'; this.piel = PIEL[es]; this.jefe = ETAPAS[es].pan[JEFE].m[0];
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !quien.some(id => k.startsWith(`l_${id}_`)) || /^pz_[ft]_/.test(k) && !k.startsWith(`pz_f_${es}`) && !k.startsWith(`pz_t_${es}`) || /^bz_j_/.test(k) && !k.startsWith(`bz_j_${this.jefe}`) && !k.startsWith('bz_j_dolorosa')) this.textures.remove(k);
    for (const id of quien) for (let h = 0; h < ANIM[id].hojas; h++) L(`l_${id}_${h}`, `lucha/${id}-${h}.webp`);
    L('bz_malos', 'aventura/cosas7.webp'); this.pide(es); for (const c of ['aviso', 'ataque']) L(`bz_j_dolorosa_${c}`, `bosses/dolorosa/${c}.webp`); L('o_peter_dentadura', 'poderes/obj/peter_dentadura.webp'); L('o_migue_sombrero', 'poderes/obj/migue_sombrero.webp');
    L('fx_luz', 'poderes/fx/luz.webp'); L('o_cosa_botella', 'poderes/obj/cosa_botella.webp'); for (const k of Object.values(ICONO)) L(`o_${k}`, `poderes/obj/${k}.webp`);
    for (const c of 'tabc') if (!this.textures.exists(`bz_expl_${c}`)) this.load.spritesheet(`bz_expl_${c}`, assets.url(`poderes/fx/expl_${c}.webp`), { frameWidth: 256, frameHeight: 256 });
  }
  // Lo propio de una etapa: fondo, ropa de los malos y jefe. Al llegar al final de una se va trayendo la siguiente
  pide(es) {
    const L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), j = ETAPAS[es].pan[JEFE].m[0]; L(`pz_f_${es}`, `lucha/${es}/pintado.webp`); for (const q of Object.values(PIEL[es])) L(`bz_${q}`, `aventura/banda_${q}.webp`); for (const c of ['quieto', 'andar', 'aviso', 'ataque', 'golpeado']) L(`bz_j_${j}_${c}`, `bosses/${j}/${c}.webp`);
  }
  recorta() { for (const q of Object.values(this.piel)) { const Z = this.textures.get(`bz_${q}`), B = BANDA[`banda_${q}`]; for (const k in B) if (!Z.has(k)) Z.add(k, 0, B[k][0], B[k][1], B[k][2], B[k][3]); } }
  etapa(s) {
    const o = ORDEN.indexOf(s.es), sig = ORDEN[o + 1]; if (!s.vs && s.ro >= 3 && sig && this.traida !== sig) { this.traida = sig; this.pide(sig); this.load.start(); }
    if (s.es === this.es) return; if (this.traida !== s.es && !this.load.isLoading()) { this.traida = s.es; this.pide(s.es); this.load.start(); } if (this.load.isLoading() || !this.textures.exists(`pz_f_${s.es}`)) { this.piel = {}; return; }
    const antes = this.es; this.es = s.es; this.piel = PIEL[s.es]; this.jefe = ETAPAS[s.es].pan[JEFE].m[0]; this.recorta(); this.fondo.setTexture(`pz_f_${s.es}`); this.encuadra(true); this.clave = ''; this.tablero(s); for (const k of this.textures.getTextureKeys()) if (k.startsWith(`pz_f_${antes}`) || k.startsWith(`pz_t_${antes}`)) this.textures.remove(k); play([SUENA[s.es], 'fiesta', 'arena']);
  }
  create() {
    Object.assign(this, { acc: 0, now: 0, v: new Map(), m: new Map(), b: new Map(), po: new Map(), pr: new Map(), tab: [], clave: '', cam: { z: 0, x: 0 }, tiembla: 0, hudT: 1 });
    const T = this.textures.get('bz_malos'), q = T.source[0].width / 2560; this.qm = q; for (const k in CALLE) { const f = CALLE[k]; if (/^(borracho|ladron|barra|bombo)_/.test(k) && !T.has(k)) T.add(k, 0, f[0] * q, f[1] * q, f[2] * q, f[3] * q); }
    this.recorta(); this.traida = null; this.co = new Map(); piezas(this); this.fondo = this.add.image(W / 2, H / 2, `pz_f_${this.es}`).setDepth(-5); this.velo = this.add.graphics().setDepth(-4); this.aire = this.add.graphics().setDepth(1); this.somb = this.add.graphics().setDepth(4); this.encima = this.add.graphics().setDepth(900);
    input.pelea = false; input.bronca = false; input.barril = true; input.solo = ['golpe', 'salto']; input.yo = { ki: 0, tn: 0, stun: 0 }; play([SUENA[this.es], 'fiesta', 'arena']); this.boton(true); this.marca = new Marca(this.ui, this.pid);
    this.encuadra(); const enc = () => this.encuadra(true); this.scale.on('resize', enc);
    this.events.once('shutdown', () => { this.pt = null; this.scale.off('resize', enc); this.boton(false); this.marca.quita(); this.dead = true; this.lista = false; this.ses = null; input.solo = null; input.barril = false; for (const M of [this.co, this.v, this.m, this.b, this.po, this.pr]) M.clear(); this.tab = []; }); window.__pompa = this; this.lista = true;
  }
  boton(on) { const b = document.querySelector('.tactil .b-golpe'); if (!b) return; if (on) { this.antes ??= b.innerHTML; b.innerHTML = '<i class="pz-bot"></i><span>Pompa</span>'; } else if (this.antes) { b.innerHTML = this.antes; this.antes = null; } }
  encuadra(ya) {
    const C = this.cameras.main, w = this.scale.width, h = this.scale.height, d = w / innerWidth, pie = w > h ? 0 : 0.25 * h, cab = (w > h ? innerHeight < 460 ? 30 : 48 : 96) * d, hh = h - cab - pie; let z = Math.min(w / W, hh / (H + 12)); if (w < h) z = Math.min(z, w / (W + 8)); // la pantalla entera siempre a la vista, también de pie
    C.setZoom(z); this.cam.z = z; this.cy = H / 2 + 6 + (pie - cab) / 2 / z; C.centerOn(W / 2, this.cy); C.setBackgroundColor('#171024'); if (ya) this.cam.x = 0;
    const vw = Math.max(W, w / z), vh = h / z; this.fondo.setPosition(W / 2, this.cy).setScale(Math.max(vw / this.fondo.width, vh / this.fondo.height)); const G = this.velo.clear(); G.fillStyle(0x120a24, 0.36).fillRect(W / 2 - vw, this.cy - vh, vw * 2, vh * 2); G.fillStyle(0x120a24, 0.5).fillRect(W / 2 - vw, this.cy - vh, vw - W / 2, vh * 2).fillRect(W, this.cy - vh, vw - W / 2, vh * 2); // fuera de las paredes, más oscuro
  }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.05, ms / 1000); if (!S?.s || this.dead) return; this.now += dt; this.acc = Math.min(0.1, this.acc + dt * (S.prisa || 1));
    while (this.acc >= TIC) { this.acc -= TIC; if (this.ui.paused && this.net.local) continue; let b = input.active && !this.ui.paused ? (this.piloto ? this.piloto(S.s, this.pid) : readButtons()) : 0; if (input.control !== 'teclado') b &= ~BTN.U; S.tic(b); } // con palanca, arriba no salta: se empuja sin querer
    const s = S.s; this.etapa(s); this.tablero(s); this.ambiente(s); this.encima.clear(); this.somb.clear(); this.gente(s, dt); this.malos(s, dt); this.cobradora(s, dt); this.pompas(s, dt); this.olas(s); this.tiros(s, dt); this.premios(s, dt); this.camara(s, dt); if ((this.hudT += dt) > 0.1) { this.hudT = 0; this.ui.manos.ver(); this.marca.pinta(s, this.room()?.members || []); }
  }
  camara(s, dt) {
    const C = this.cameras.main, t = this.tiembla = Math.max(0, this.tiembla - dt * 30), q = calma ? 0 : t, x = W / 2;
    C.centerOn(x + az(-q, q), this.cy + az(-q, q));
  }
  // Las tablas caen en su sitio al cambiar de pantalla
  tablero(s) {
    const T = tablas(s), k = `${s.es}${T.map(q => q.join()).join(';')}`; if (k === this.clave) return; this.clave = k; for (const o of this.tab) o.destroy();
    this.tab = T.map(([y, a, b], i) => { const su = y === 60000, o = this.add.image(a / P, y / P, tabla(this, s.es, (b - a) / P, su)).setOrigin(0).setDepth(su ? 6 : 5); o.setScale((b - a) / P / o.width); if (!calma && !su) { o.y -= 420; this.tweens.add({ targets: o, y: y / P, duration: 460, delay: i * 45, ease: 'Back.out' }); } return o; });
  }
  ambiente(s) {
    const G = this.aire.clear(), v = viento(s); if (v) { G.lineStyle(3, 0xffffff, 0.34); for (let i = 0; i < 16; i++) { const x = ((i * 173 + v * this.now * (330 + i % 4 * 60)) % (W + 200) + W + 200) % (W + 200) - 100, y = 40 + i * 97 % 540; G.beginPath().moveTo(x, y).lineTo(x - v * (50 + i % 3 * 26), y + 3).strokePath(); } }
    if (s.zo?.x) { const on = Math.floor(s.zo.t / 7) % 2; for (const x of s.zo.x) { G.fillStyle(0xff4a1a, on ? 0.3 : 0.16).fillRect(x / P - 28, -40, 56, H + 40); G.fillStyle(0xffe08a, 0.95).fillTriangle(x / P - 17, 14, x / P + 17, 14, x / P, 40); } }
  }
  sombra(x, y, w) { const T = this.ses.s && tablas(this.ses.s).find(([t, a, b]) => t / P >= y - 3 && x > a / P && x < b / P); if (T) { const d = T[0] / P - y; if (d < 200) sombraEn(this.somb, x, T[0] / P + 3, w * (1 - d / 400), 9, 0.42 * (1 - d / 220)); } }
  // Con qué colores va cada cabro
  tono(s, pid) { const f = s.a.find(q => q.pid === pid); return f ? num(s.vs === 2 ? LADOS[f.eq] : COLOR[f.c]) : 0xbfe8ff; }
  va(o, x, y, dt, k) { if (o.x === undefined || Math.hypot(x - o.x, y - o.y) > 130) { o.x = x; o.y = y; } else { const q = Math.min(1, dt * k); o.x += (x - o.x) * q; o.y += (y - o.y) * q; } }
  gente(s, dt) {
    const M = this.room()?.members || []; for (const [k, v] of this.v) if (!s.a.some(f => f.pid === k)) { v.im.destroy(); v.tag.destroy(); v.esc.destroy(); v.globo?.destroy(); this.v.delete(k); }
    for (const f of s.a) {
      let v = this.v.get(f.pid); const A = ANIM[f.c], yo = f.pid === this.pid, col = this.tono(s, f.pid); if (!this.textures.exists(`l_${f.c}_0`)) continue; if (!v) v = this.nace(f, A, yo, s, M);
      const ax = v.x; this.va(v, f.x / P, f.y / P, dt, yo ? 40 : 20); const paso = ax === undefined ? 0 : Math.abs(v.x - ax), C = k => A.clips[k], preso = f.e === 'pompa', baila = s.fase === 'gana' && (!s.vs || (s.vs === 2 ? s.ge === f.eq : s.gan === f.pid)) || s.fase === 'corte'; v.sopla = Math.max(0, (v.sopla || 0) - dt); let c = 'reposo', n = 0;
      if (preso) { c = 'mareo'; n = Math.floor(this.now * 4) % C(c).f.length; } else if (baila && f.su) { c = 'baile'; n = Math.floor(this.now * 2.4 + f.i) % C(c).f.length; } else if (v.sopla > 0) { c = 'directo'; n = Math.min(C(c).f.length - 1, Math.floor((1 - v.sopla / 0.2) * C(c).f.length)); }
      else if (!f.su && Math.abs(f.vy) > 60) { c = 'salto'; n = f.vy < -500 ? 0 : f.vy < 0 ? 1 : f.vy < 450 ? 2 : 3; } else if (Math.abs(f.vx) > 60) { c = 'anda'; v.fa += paso / 96; const Q = C(c).ph, w = v.fa % 1; n = Q ? Math.max(0, Q.findLastIndex(u => u <= w)) : Math.floor(w * C(c).f.length); } else n = Math.floor(this.now / C(c).d * C(c).f.length + f.i) % C(c).f.length;
      const a = C(c).f[n], k = (preso ? 66 : 88) / A.alto / v.q, y = v.y + 2, ve = f.e !== 'fuera'; v.im.setTexture(`l_${f.c}_${a[8]}`, c + n).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(k * f.f, k).setPosition(v.x, preso ? y - 5 : y).setAngle(preso ? Math.sin(this.now * 2.4 + f.i) * 13 : 0).setDepth(preso ? 420 : yo ? 320 : 310 + f.i).setAlpha(f.inv > 0 && f.e === 'pie' && Math.floor(this.now * 12) % 2 ? 0.45 : 1).setVisible(ve);
      v.tag.setPosition(v.x, y - 92).setDepth(901).setVisible(ve && !preso && (yo ? s.fase === 'intro' || s.t < 200 : s.vs === 2 && s.fase === 'intro' || M.some(u => u.pid === f.pid && !u.bot))); v.esc.setVisible(ve && !!f.esc && !preso).setPosition(v.x + 26, y - 84 + Math.sin(this.now * 5) * 3).setDepth(899); if (!ve) continue;
      if (!preso) { this.sombra(v.x, v.y, 46); if (f.su) this.somb.fillStyle(col, yo ? 0.95 : 0.6).fillEllipse(v.x, v.y + 3, 46, 10); }
      const carga = f.e === 'pie' ? f.ca / 40 : 0; v.globo ??= this.add.image(0, 0, 'pz_pompa').setDepth(330); v.globo.setVisible(carga > 0.25).setPosition(v.x + f.f * (26 + carga * 12), y - 46).setScale(Math.min(1, carga) * 76 / v.globo.width * (carga >= 1 ? 1 + Math.sin(this.now * 22) * 0.06 : 1)).setTint(mezcla(col, 0.35));
    }
  }
  malos(s, dt) {
    for (const [k, v] of this.m) if (!s.en.some(e => e.id === k)) { v.im.destroy(); v.globo?.destroy(); this.m.delete(k); }
    for (const e of s.en) {
      let v = this.m.get(e.id); if (!v) this.m.set(e.id, v = { fa: e.id * 0.3, im: this.add.image(0, 0, 'bz_malos') }); const ax = v.x; this.va(v, e.x / P, e.y / P, dt, 20); if (ax !== undefined) v.fa += Math.abs(v.x - ax) / (this.vuelta(e.k) * 1.7); const bicho = e.k === 'diente' || e.k === 'gorro', pre = e.e === 'preso', y = v.y + 2, furia = e.ira || s.ira;
      const D = this.cuadro(e, v.fa, pre ? 'dano' : e.e === 'tira' || e.e === 'salta' || e.e === 'llama' || e.e === 'corre' ? 'ataca' : undefined); if (e.j) D[3] *= 1.28; this.ponCuadro(v.im, D, e.f).setPosition(v.x + (e.e === 'avisa' && !calma ? Math.sin(e.t * 1.6) * 2.5 : 0), y).setDepth(e.j ? 290 : 300).setAngle(pre ? Math.sin(this.now * 3) * 9 : bicho && !calma ? Math.sin(this.now * 9 + e.id) * 8 : 0).setTint(e.inv > 90 && Math.floor(this.now * 14) % 2 ? 0xff9a8a : furia && !e.j ? 0xff8a7a : 0xffffff); this.sombra(v.x, v.y, e.j ? 96 : 48);
      if (!e.j) { if (e.e === 'avisa') this.ay(v.x, y - 100); continue; } if (e.e === 'avisa') this.ay(v.x, y - 176);
      v.globo ??= this.add.image(0, 0, 'pz_pompa').setDepth(410); const q = Math.min(1, e.es / e.nec); v.globo.setVisible(pre || q > 0).setPosition(v.x, y - 74).setAlpha(pre ? 1 : 0.25 + q * 0.5).setScale((pre ? 210 + Math.sin(this.now * 5) * 6 : 90 + q * 100) / v.globo.width);
      const G = this.encima, w = 120, by = Math.max(14, y - 200); G.fillStyle(0x1c1016, 0.9).fillRoundedRect(v.x - w / 2 - 4, by, w + 8, 16, 8); G.fillStyle(pre ? 0xffe84a : 0x8fdcff, 1).fillRoundedRect(v.x - w / 2, by + 4, Math.max(8, w * (pre ? Math.max(0, 1 - e.t / 420) : q)), 8, 4); for (let i = 0; i < e.mx; i++) G.fillStyle(i < e.hp ? 0xe2402b : 0x4a3038, 1).fillCircle(v.x - (e.mx - 1) * 10 + i * 20, by - 9, 6.5);
    }
  }
  // Los malos que no son personas: la dentadura de cuerda y el sombrero que vuela
  cuadro(e, fa, pose) {
    if (e.k === 'diente') return ['o_peter_dentadura', undefined, [0, 0, 1, 1, 0.5, 1], 50 / 700]; if (e.k === 'gorro') return ['pz_gorro', undefined, [0, 0, 1, 1, 0.5, 0.9], 66 / 700]; return super.cuadro(e, fa, pose);
  }
  // La Dolorosa persiguiendo: atraviesa las tablas y no proyecta sombra
  cobradora(s, dt) {
    for (const [k, v] of this.co) if (!s.fa.some(q => q.id === k)) { this.estalla(v.x, v.y - 50, 120, ESPUMA, 500); v.im.destroy(); v.luz.destroy(); this.co.delete(k); }
    for (const q of s.fa) { let v = this.co.get(q.id); if (!v) this.co.set(q.id, v = { luz: this.add.image(0, 0, 'fx_luz').setDepth(449).setTint(0xff3a2a).setBlendMode('ADD'), im: this.add.image(0, 0, 'bz_j_dolorosa_aviso').setDepth(450) }); this.va(v, q.x / P, q.y / P, dt, 22); const va = q.t % 50 > 14, D = ['', undefined, [0, 0, 700, 700, 350, 632], 118 / 570]; D[0] = `bz_j_dolorosa_${va ? 'ataque' : 'aviso'}`; this.ponCuadro(v.im, D, q.f).setPosition(v.x + (va || calma ? 0 : az(-2, 2)), v.y + 2).setAngle(va ? q.f * 6 : 0).setAlpha(q.t < 50 && Math.floor(this.now * 10) % 2 ? 0.4 : 1); v.luz.setPosition(v.x, v.y - 48).setScale(0.9 + Math.sin(this.now * 7) * 0.1).setAlpha(0.7); }
  }
  olas(s) { const G = this.encima; for (const [r, c] of [[19, 0xe88c14], [14, 0xffcd46], [8, 0xfffaeb]]) for (const o of s.ol) if (!o.d) G.fillStyle(c, Math.min(0.9, o.t / 40)).fillCircle(o.x / P - (r < 10 ? o.f * 3 : 0), o.y / P - 15 + (r < 10 ? -9 : 0) + Math.sin(this.now * 16 + o.id) * 2, r); }
  ay(x, y) { const G = this.encima, o = Math.sin(this.now * 20) * 3; G.fillStyle(0x1c1016, 1).fillRoundedRect(x - 7, y - 27 + o, 14, 34, 6); G.fillStyle(0xffd23a, 1).fillRoundedRect(x - 4, y - 24 + o, 8, 17, 3).fillCircle(x, y + 1 + o, 4); }
  pompas(s, dt) {
    for (const [k, v] of this.b) if (!s.bu.some(b => b.id === k)) { v.im.destroy(); v.d.forEach(d => d.destroy()); this.b.delete(k); }
    for (const b of s.bu) {
      let v = this.b.get(b.id); const sp = b.k === 'birra' || b.k === 'rayo' || b.k === 'letra'; if (!v) { this.b.set(b.id, v = { im: this.add.image(0, 0, b.k === 'letra' ? `pz_letra${b.l}` : sp ? `pz_${b.k}` : 'pz_pompa').setDepth(430), d: [], r: 6, fa: b.id }); if (!sp && b.p) v.im.setTint(mezcla(this.tono(s, b.p), s.vs ? 0.62 : 0.34)); } this.va(v, b.x / P, b.y / P, dt, b.p === this.pid && b.s > 0 ? 40 : 22); v.r += (radio(b) - v.r) * Math.min(1, dt * 11);
      const u = this.now * 3.4 + v.fa, late = b.t < (b.q.some(q => q.pid) ? 200 : 130) && !sp, m = calma ? 0 : late ? Math.sin(this.now * 26) * 0.07 : Math.sin(u) * 0.035, z = v.r * 2.1 / v.im.width; v.im.setPosition(v.x, v.y).setScale(z * (1 + m), z * (1 - m)).setAngle(sp ? Math.sin(u / 2) * 8 : 0).setAlpha(late && Math.floor(this.now * 10) % 2 ? 0.55 : 1);
      const Q = b.q.filter(q => q.k); while (v.d.length > Q.length) v.d.pop().destroy(); Q.forEach((q, i) => { const im = v.d[i] ??= this.add.image(0, 0, 'bz_malos').setDepth(425), D = this.cuadro({ k: q.k }, 0, 'dano'); D[3] *= 0.68; this.ponCuadro(im, D, 1).setOrigin(0.5).setPosition(v.x + (i - (Q.length - 1) / 2) * 30, v.y + Math.sin(u + i) * 3).setAngle(this.now * 70 + i * 120); });
    }
  }
  tiros(s, dt) {
    for (const [k, v] of this.pr) if (!s.pr.some(q => q.id === k)) { v.destroy(); this.pr.delete(k); }
    for (const q of s.pr) { let v = this.pr.get(q.id); if (!v) { const t = q.k === 'botella' ? 'o_cosa_botella' : `pz_${q.k}`; this.pr.set(q.id, v = this.add.image(q.x / P, q.y / P, t).setDepth(440)); v.setScale((q.k === 'roca' ? 62 : q.k === 'botella' ? 40 : 38) / v.height); } v.x += (q.x / P - v.x) * Math.min(1, dt * 30); v.y += (q.y / P - v.y) * Math.min(1, dt * 30); v.setAngle(v.angle + dt * (q.k === 'roca' ? 120 : 460) * (Math.sign(q.vx) || 1)); }
  }
  premios(s, dt) {
    for (const [k, v] of this.po) if (!s.po.some(o => o.id === k)) { v.luz.destroy(); v.im.destroy(); this.po.delete(k); }
    for (const o of s.po) { let v = this.po.get(o.id); const buena = !!DICE[o.k]; if (!v) { const im = this.add.image(0, 0, `o_${ICONO[o.k]}`).setDepth(305); im.setScale((buena ? 44 : o.k === 'barril' || o.k === 'vino' ? 46 : 38) / Math.max(im.width, im.height)); this.po.set(o.id, v = { im, luz: this.add.image(0, 0, 'fx_luz').setDepth(304).setTint(buena ? 0x7fe8ff : 0xffcd46).setScale(buena ? 0.42 : 0.28).setBlendMode('ADD') }); } this.va(v, o.x / P, o.y / P, dt, 24); const y = v.y - 22 + Math.sin(this.now * 4 + o.id) * 3; v.im.setPosition(v.x, y).setVisible(o.t > 120 || Math.floor(this.now * 9) % 2 === 0); v.luz.setPosition(v.x, y); this.sombra(v.x, v.y, 28); }
  }
  gotas(x, y, n, r, col = 0xffffff) { for (let i = 0; i < (calma ? 3 : n); i++) { const a = i / n * 6.283 + Math.random() * 0.5, g = this.add.image(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, 'pz_gota').setDepth(445).setTint(col).setScale(az(0.16, 0.5)); this.tweens.add({ targets: g, x: x + Math.cos(a) * r * az(1.3, 2), y: y + Math.sin(a) * r * az(1.2, 1.8) + 16, scale: 0, duration: az(260, 460), ease: 'Quad.out', onComplete: () => g.destroy() }); } }
  rotulo(x, y, t, c) { super.rotulo(x, Math.max(30, y), t, c); const o = this.children.list.at(-1); o.x = Phaser.Math.Clamp(x, o.width / 2, W - o.width / 2); }
  suceso(e) {
    if (!this.lista || this.dead) return; const x = e.x / P, y = e.y / P, yo = e.p === this.pid, s = this.ses.s, nom = p => { const m = this.room()?.members.find(q => q.pid === p); return m ? (m.bot || m.name === 'Cabro' ? CHARACTERS[m.ch].name : m.name).toUpperCase() : ''; };
    switch (e.t) {
      case 'ronda': this.ui.big(s.vs || !s.ro ? ETAPAS[s.es].name.toUpperCase() : s.ro === JEFE ? '¡EL JEFE!' : `PANTALLA ${numero(s)}`, 1200); sfx('redoble', 1, 0.5); break;
      case 'ya': if (s.vs || !s.ro) this.ui.big('¡POMPAZO!', 700); sfx('campana', 1, 0.6); break;
      case 'salta': sfx('jump', yo ? 1 : 1.2, yo ? 0.35 : 0.1); break;
      case 'sopla': { const v = this.v.get(e.p); if (v) v.sopla = 0.2; sfx('bounce', e.g ? 0.8 : 1.6, yo ? 0.35 : 0.12); break; }
      case 'llena': if (yo) sfx('check', 1.6, 0.3); break;
      case 'rebota': sfx('bounce', 1.15, yo ? 0.5 : 0.2); break;
      case 'atrapa': sfx('bounce', 0.75, 0.5); this.gotas(x, y, 8, 34); break;
      case 'pop': this.gotas(x, y, e.n ? 16 : 7, e.r, e.k === 'birra' ? 0xffcd46 : 0xffffff); sfx('blando', e.n ? 1.1 + Math.min(6, e.n) * 0.12 : 1.9, e.n ? 0.7 : 0.16); if (e.n > 1) { this.tiembla = Math.min(8, 2 + e.n); } break;
      case 'muere': { const im = this.ponCuadro(this.add.image(x, y, 'bz_malos'), this.cuadro({ k: e.m }, 0, 'dano'), 1).setOrigin(0.5).setDepth(880), d = x < W / 2 ? 1 : -1; if (e.j) { im.setScale(im.scaleX * 1.28, im.scaleY * 1.28); this.tweens.add({ targets: im, y: y - 120, duration: 260, ease: 'Quad.out', onComplete: () => this.tweens.add({ targets: im, y: H + 160, duration: 620, ease: 'Quad.in', onComplete: () => im.destroy() }) }); this.tweens.add({ targets: im, x: x + d * 150, angle: d * 540, duration: 880 }); } else this.tweens.add({ targets: im, y: y - 34, angle: d * 400, scaleX: 0, scaleY: 0, duration: 340, ease: 'Quad.in', onComplete: () => im.destroy() }); this.estalla(x, y, e.j ? 300 : 110, e.j ? GOLPE : ESPUMA, 500); if (e.pts) this.rotulo(x, y - 30, e.n > 1 ? `${e.pts}  ¡${e.n} de golpe!`.toUpperCase() : `${e.pts}`, e.n > 1 ? '#8fe8ff' : '#ffe08a'); sfx('ko', e.j ? 0.8 : 1.3, e.j ? 0.9 : 0.35); break; }
      case 'birra': this.estalla(x, y, 200, GOLPE, 500); this.tiembla = 9; sfx('boom', 1, 0.6); sfx('water', 1, 0.6); vibra(40, 0.5); break;
      case 'rayo': { const g = this.add.graphics().setDepth(500), r = { k: 1 }; this.tweens.add({ targets: r, k: 0, duration: 420, onUpdate: () => { g.clear(); for (const [c, w] of [[0x6a5aff, 34], [0x7ff6ff, 16], [0xffffff, 6]]) { g.lineStyle(w * r.k, c, 1).beginPath().moveTo(0, y); for (let i = 1; i <= 28; i++) g.lineTo(i * 40, y + (i % 28 ? az(-26, 26) : 0)); g.strokePath(); } }, onComplete: () => g.destroy() }); this.estalla(x, y, 170, LUZ, 501); this.tiembla = 9; sfx('parry', 0.7, 0.8); sfx('boom', 1.5, 0.4); vibra(40, 0.5); break; }
      case 'escapa': this.rotulo(x, y - 40, '¡SE ESCAPA!', '#ff9a7a'); sfx('block', 1.2, 0.4); break;
      case 'cae': sfx('hurt', 1, 0.6); if (yo) { vibra(90, 0.8); this.tiembla = 7; } this.rotulo(x, y - 90, s.vs ? '¡ATRAPADO!' : yo ? '¡TE HAN ENCERRADO!' : '¡SÁCAME DE AQUÍ!', '#ff9a7a'); break;
      case 'salva': sfx('ovacion', 1.1, 0.35); sfx('drink', 1, 0.5); this.rotulo(x, y - 50, '¡LIBRE, COMPADRE!', '#8dff7a'); break;
      case 'libre': this.rotulo(x, y - 50, '¡SE HA SOLTADO!', '#8dff7a'); break;
      case 'punto': this.estalla(x, y, 150, ESPUMA, 500); this.rotulo(x, y - 40, `+1 ${nom(e.p)}`, '#ffe08a'); sfx('check', yo ? 1.2 : 0.9, yo ? 0.8 : 0.35); if (e.q === this.pid) { vibra(70, 0.6); this.tiembla = 6; } break;
      case 'vuelve': if (e.v) this.rotulo(x, y - 90, '¡OTRA RONDA!', '#8dff7a'); sfx('jump', 0.9, 0.3); break;
      case 'escudo': this.rotulo(x, y - 90, '¡DE LA QUE TE LIBRAS!', '#8fdcff'); sfx('parry', 1, 0.6); break;
      case 'coge': if (yo && DICE[e.k]) { this.rotulo(x, y - 90, DICE[e.k]); sfx('check', 1.1, 0.6); } else { if (COMIDA[e.k]) this.rotulo(x, y - 40, `+${COMIDA[e.k]}`, '#ffe08a'); sfx(DICE[e.k] ? 'check' : e.k === 'platano' || e.k === 'jamon' ? 'eat' : 'drink', 1.2, yo ? 0.4 : 0.15); } break;
      case 'tira': sfx('throw', 1, 0.4); break;
      case 'roto': this.gotas(x, y, 6, 16, 0xbfe8b0); sfx('cristal', 1.2, 0.3); break;
      case 'avisa': sfx('block', e.j ? 0.6 : 1.1, e.j ? 0.6 : 0.2); break;
      case 'golpetazo': this.tiembla = 12; sfx('slam', 0.8, 0.9); this.estalla(x - 70, y - 8, 130, [0x3a2416, 0xb07a44, 0xe0b070], 295); this.estalla(x + 70, y - 8, 130, [0x3a2416, 0xb07a44, 0xe0b070], 295); vibra(60, 0.6); break;
      case 'moja': this.gotas(x, y, 7, 30); sfx('water', 1.6, 0.25); break;
      case 'preso': this.ui.big('¡REVIÉNTALO!', 1300); sfx('win', 1.1, 0.5); break;
      case 'rompe': this.rotulo(x, y - 100, '¡SE HA ESCAPADO!', '#ff9a7a'); sfx('crash', 0.9, 0.5); break;
      case 'dano': this.estalla(x, y - 70, 260, GOLPE, 500); this.gotas(x, y - 70, 22, 100); this.tiembla = 12; sfx('hit', 0.7, 0.9); sfx('boom', 1.2, 0.5); break;
      case 'llama': sfx('campana', 0.8, 0.5); this.rotulo(x, y - 170, '¡A MÍ LA BANDA!', '#ff9a7a'); break;
      case 'furia': this.ui.big('¡DAOS PRISA!', 1300); sfx('rage', 1, 0.5); break;
      case 'viento': this.rotulo(W / 2, 90, e.k > 0 ? 'VIENTO  ▶' : '◀  VIENTO', '#ffffff'); sfx('arena-tela', 1, 0.4); break;
      case 'volcan': this.tiembla = 6; sfx('arena-cascotes', 0.9, 0.5); break;
      case 'muerte': this.ui.big('¡EL PRÓXIMO GANA!', 1500); sfx('campana', 1.3, 0.6); break;
      case 'limpio': this.ui.big(e.k === 2 ? '¡ETAPA LIMPIA!' : e.k ? '¡RAPIDÍSIMO!' : '¡LIMPIO!', 1100); sfx('win', 1, 0.6); break;
      case 'cobra': this.ui.big('¡LLEGA LA DOLOROSA!', 1500); this.estalla(x, y, 200, GOLPE, 500); sfx('rage', 0.7, 0.8); vibra(80, 0.6); break;
      case 'letra': this.estalla(x, y, 130, ESPUMA, 500); this.rotulo(x, y - 20, PALABRA[e.l], e.ya ? '#ffffff' : '#ffe84a'); sfx('check', 1 + e.l * 0.1, 0.8); break;
      case 'palabra': this.ui.big(`¡${PALABRA}! UNA VIDA MÁS`, 2000); this.tiembla = 8; sfx('ovacion', 1.1, 0.8); break;
      case 'vida': this.ui.big('¡UNA VIDA MÁS!', 1100); sfx('win', 1.3, 0.6); break;
      case 'gana': this.ui.big(s.vs ? '¡POMPAZO FINAL!' : '¡OS HABÉIS PASADO EL JUEGO!', 2000); sfx('ovacion', 1, 0.8); break;
      case 'pierde': this.ui.big('¡OS HAN ENCERRADO!', 2000); sfx('down', 1, 0.8); break;
    }
  }
}


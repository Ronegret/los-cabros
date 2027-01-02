// Barrilazo en pantalla: el laberinto visto desde arriba, con los cabros y los malos de cómic de siempre. Las reglas están en shared/barriles.
import { Particulas, sombraSuave, sombraEn } from '../particulas.js';
import { CHARACTERS } from '../../../shared/config.js';
import { ANCHO, ALTO, MECHA, FUEGO, CAIDO, RESCATA, LIMITE, ETAPAS, TREN, rondas, tren, zona, RELOJ } from '../../../shared/barriles/motor.js';
import { assets } from '../assets.js';
import { libera } from '../memoria.js';
import { input, readButtons, vibra } from '../input.js';
import { sfx, play } from '../audio.js';
import { COLOR } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { CALLE, BANDA, ANDA, KP } from '../aventura/hoja.js';
import { Marca } from './marca.js';
import { store } from '../net.js';
import { puede, trae, falla } from '../tres/vista.js';
import { Laberinto3D } from './laberinto3d.js';

const Phaser = window.Phaser, TIC = 1 / 60, U = 64, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, num = c => parseInt(c.slice(1), 16), az = (a, b) => a + Math.random() * (b - a);
const X = v => v * U / 1000, MUNDO = { x: -38, y: -134, w: ANCHO * U + 76, h: ALTO * U + 164 };
export const LADOS = ['#ff8a2a', '#3f8cff'], BANDO = ['NARANJAS', 'AZULES'];
// Quién hace de cada malo en cada etapa. El motor solo sabe cómo se mueve (shared/barriles/motor.js)
const SIEMPRE = { saltador: 'cogotero', petardero: 'petardos', duro: 'maton' }; // los que tienen maña se reconocen igual en todas partes
export const PIEL = { bodega: SIEMPRE, metro: { ...SIEMPRE, barra: 'cadena' }, puerto: { ...SIEMPRE, borracho: 'capitan' }, disco: { ...SIEMPRE, borracho: 'heredero', ladron: 'pituca', barra: 'jefa', duro: 'guardaespaldas' }, nieve: { ...SIEMPRE, borracho: 'capitan', barra: 'jefa', saltador: 'esquiador' } };
// El color de cada trampa y de cada golpe de jefe, para que no se confunda con la cerveza
export const MALA = { bodega: [0x3a0c14, 0xd83a26, 0xffa04a], metro: [0x3a0c14, 0xd83a26, 0xffa04a], puerto: [0x3a0c14, 0xe0501a, 0xffc04a], disco: [0x2a0a4a, 0xff3fb0, 0xffd0f4], nieve: [0x0c2a5a, 0x3fa8ff, 0xe8fbff] };
// Cerveza: borde oscuro, ámbar, amarillo y espuma
export const BIRRA = [0x5a2408, 0xe88c14, 0xffcd46, 0xfffaeb], POLVO = [0x3a2416, 0xb07a44, 0xe0b070];
export const ICONO = { barril: 'cosa_barril', chorro: 'jarra_cerveza', rapido: 'charles_lata', patada: 'jano_pelota', bocata: 'cosa_bocata', vida: 'sammy_jarra', resaca: 'cosa_botella' };
const DICE = { barril: 'UN BARRIL MÁS', chorro: 'CHORRO: UNA CASILLA MÁS', rapido: 'UN POCO MÁS RÁPIDO', vida: '¡UNA VIDA MÁS!', resaca: '¡RESACA! LENTO Y CON MECHA LARGA', patada: '¡PATEA BARRILES!', bocata: '¡AGUANTAS UN GOLPE!' };
export const TALLA = { borracho: 0.86, ladron: 0.86, saltador: 0.86, petardero: 0.86, duro: 0.86, barra: 0.86, bombo: 1.08 }, VUELTA = { borracho: 48.6, barra: 46.8, bombo: 42.4, ladron: 44.4 };
const TINTE = (x, y) => ((x * 7 + y * 13) % 5) / 5;

export class BarrilScene extends Phaser.Scene {
  constructor(k = 'barriles') { super(k); } // Pompazo parte de esta pantalla (client/src/pompas/escena.js)
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false, m3: null, d3: this.sys.settings.key === 'barriles' && puede() }); } // d3: en tres dimensiones (laberinto3d.js); si el aparato no puede, el plano de aquí
  preload() {
    libera(this, 'barriles', this.levelId); if (this.d3) { for (const k of this.textures.getTextureKeys()) if (/^(l_|bz_)/.test(k)) this.textures.remove(k); this.es = ETAPAS[this.levelId] ? this.levelId : 'bodega'; this.jefe = ETAPAS[this.es].r.at(-1).m[0]; return; }
    if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), quien = this.room().members.map(m => CHARACTERS[m.ch].id);
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !quien.some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k);
    for (const id of quien) for (let h = 0; h < ANIM[id].hojas; h++) L(`l_${id}_${h}`, `lucha/${id}-${h}.webp`);
    const es = ETAPAS[this.levelId] ? this.levelId : 'bodega', quedan = new Set([`bz_f_${es}`, `bz_l_${es}`]); this.es = es; for (const k of this.textures.getTextureKeys()) if (/^bz_[fl]_/.test(k) && !quedan.has(k)) this.textures.remove(k);
    L(`bz_f_${es}`, `barriles/fondo-${es}.webp`); L(`bz_l_${es}`, `barriles/lados-${es}.webp`); L(`bz_caja-${es}`, `barriles/caja-${es}.webp`); if (es !== 'bodega') L(`bz_caja-${es}2`, `barriles/caja-${es}2.webp`); L('bz_barril', 'barriles/barril.webp'); L(`bz_pilar-${es}`, `barriles/pilar-${es}.webp`); for (const k of ['refuerzo', 'salida0', 'salida1']) L(`bz_${k}`, `barriles/${k}.webp`); if (es === 'metro') L('bz_tren', 'barriles/tren.webp'); for (const c of 'cbf') for (const i of [0, 1]) L(`bz_${c}${i}`, `barriles/chorro-${c}${i}.webp`);
    L('bz_malos', 'aventura/cosas7.webp'); for (const q of new Set(Object.values(PIEL[es] || {}))) L(`bz_${q}`, `aventura/banda_${q}.webp`); this.jefe = ETAPAS[es].r.at(-1).m[0]; if (this.jefe !== 'bombo') for (const c of ['quieto', 'andar', 'aviso', 'ataque', 'golpeado']) L(`bz_j_${this.jefe}_${c}`, `bosses/${this.jefe}/${c}.webp`); L('fx_luz', 'poderes/fx/luz.webp'); L('o_cosa_vino', 'poderes/obj/cosa_vino.webp'); for (const k of Object.values(ICONO)) L(`o_${k}`, `poderes/obj/${k}.webp`);
    for (const c of 'tabc') if (!this.textures.exists(`bz_expl_${c}`)) this.load.spritesheet(`bz_expl_${c}`, assets.url(`poderes/fx/expl_${c}.webp`), { frameWidth: 256, frameHeight: 256 });
  }
  create() {
    Object.assign(this, { acc: 0, now: 0, v: new Map(), m: new Map(), b: new Map(), po: new Map(), cajas: [], flejes: [], pilares: [], pls: '', clave: '', puerta: null, sinPuerta: 0, cam: { z: 0, x: 0, y: 0 }, tiembla: 0, hudT: 1, aro: 0 });
    if (!this.d3) { const T = this.textures.get('bz_malos'), q = T.source[0].width / 2560; this.qm = q; for (const k in CALLE) { const f = CALLE[k]; if (/^(borracho|ladron|barra|bombo)_/.test(k) && !T.has(k)) T.add(k, 0, f[0] * q, f[1] * q, f[2] * q, f[3] * q); }
    for (const q of Object.values(PIEL[this.es] || {})) { const H = this.textures.get(`bz_${q}`), B = BANDA[`banda_${q}`]; for (const k in B) if (!H.has(k)) H.add(k, 0, B[k][0], B[k][1], B[k][2], B[k][3]); }
      this.suelo(); this.chorro = this.add.graphics().setDepth(3); this.somb = this.add.graphics().setDepth(2); this.encima = this.add.graphics().setDepth(900); } this.chs = [];
    input.pelea = false; input.bronca = false; input.barril = true; input.solo = ['golpe']; input.yo = { hondo: 1, ki: 0, tn: 0, stun: 0 }; play([`arena_${{ disco: 'club', nieve: 'glaciar' }[this.es] || this.es}`, 'arena']); this.boton(true); this.marca = new Marca(this.ui, this.pid);
    this.encuadra(); const enc = () => this.encuadra(true); this.scale.on('resize', enc);
    this.events.once('shutdown', () => { this.pt = null; this.scale.off('resize', enc); this.boton(false); this.marca.quita(); this.m3?.quita(); this.m3 = null; this.dead = true; this.lista = false; this.ses = null; input.solo = null; input.barril = false; for (const M of [this.v, this.m, this.b, this.po]) M.clear(); this.chs = []; }); window.__barril = this; if (this.d3) this.abre3d(); else this.lista = true;
  }
  async abre3d() { // baja three.js y monta la pantalla; si algo falla, se sigue con la plana
    const S = this.ses, plana = () => { if (this.dead || this.ses !== S) return; falla(); this.scene.restart({ net: this.net, pid: this.pid, level: this.levelId, ui: this.ui, room: this.room, ses: S }); };
    try { await trae(); if (this.dead || this.ses !== S) return; const m = new Laberinto3D(this); this.m3 = m; m.alFallar = plana; await m.prepara(this.room().members.map(q => CHARACTERS[q.ch].id)); if (this.m3 === m) this.lista = true; } catch (e) { console.warn('Barrilazo en 3D', e); plana(); }
  }
  // En el móvil, el único botón lleva un barril
  boton(on) { const b = document.querySelector('.tactil .b-golpe'); if (!b) return; if (on) { this.antes ??= b.innerHTML; b.innerHTML = `<img class="bz-bot" src="${assets.url('barriles/barril.webp')}" alt=""><span>Barril</span>`; } else if (this.antes) { b.innerHTML = this.antes; this.antes = null; } }
  // ---------- Decorado: losas, pilares y la pared del fondo ----------
  suelo() {
    const L = this.add.image(MUNDO.x + MUNDO.w / 2, MUNDO.y + MUNDO.h / 2, `bz_l_${this.es}`).setDepth(-1); L.setScale(3000 / L.width); const F = this.add.image(MUNDO.x, MUNDO.y, `bz_f_${this.es}`).setOrigin(0).setDepth(0); F.setScale(MUNDO.w / F.width, MUNDO.h / F.height);
    this.tr = this.add.graphics().setDepth(1.5); if (this.es === 'metro') { this.tren = this.add.image(0, 0, 'bz_tren').setOrigin(0.5, 1).setVisible(false); this.tren.setMask(this.make.graphics().fillRect(-2, 0, ANCHO * U + 4, ALTO * U).createGeometryMask()); }
  }
  // Las trampas de cada etapa: avisan en el suelo justo donde van a pegar
  trampa(s) {
    const G = this.tr.clear();
    if (this.es === 'puerto') { G.fillStyle(0xffc62e, 0.75); for (const [f, v] of [[2, 1], [6, -1]]) for (let i = 0; i < 20; i++) { const x = ((i * 48 + v * this.now * 69) % 960 + 960) % 960, y = f * U + 32, a = v * 9; if (x < 12 || x > 948) continue; G.fillTriangle(x - a, y - 13, x + a, y, x - a * 0.1, y); G.fillTriangle(x - a, y + 13, x + a, y, x - a * 0.1, y); } }
    if (s.zo) { const q = s.zo.t, on = q > 40 || Math.floor(q / 6) % 2; for (const c of s.zo.c) if (!s.g[c]) { const x = (c % ANCHO) * U, y = Math.floor(c / ANCHO) * U, k = 1 - q / 110; G.fillStyle(on ? 0xff3fb0 : 0xffffff, 0.32 + k * 0.4).fillRoundedRect(x + 3, y + 3, U - 6, U - 6, 6); G.fillStyle(0xffffff, 0.55).fillRoundedRect(x + 32 - 24 * k, y + 32 - 24 * k, 48 * k, 48 * k, 5); } }
    if (!this.tren) return; const T = tren(s); this.tren.setVisible(!!T && !T.falta); if (!T) return;
    if (T.falta) { if (Math.floor(T.falta / 9) % 2) G.fillStyle(0xff3a20, 0.5).fillRect(0, TREN.fila * U, ANCHO * U, U); G.fillStyle(0xffffff, 0.9); for (let i = 0; i < 8; i++) { const x = ((i * 120 + T.va * this.now * 260) % 960 + 960) % 960, y = TREN.fila * U + 32; G.fillTriangle(x - T.va * 14, y - 16, x + T.va * 14, y, x - T.va * 14, y + 16); } return; }
    const largo = TREN.largo * U, x = T.va > 0 ? T.p * U - largo / 2 + U : ANCHO * U - T.p * U + largo / 2 - U; this.tren.setPosition(x, (TREN.fila + 1) * U - 2).setScale(largo / this.tren.width * T.va, largo / this.tren.width).setDepth(10 + (TREN.fila + 1) * U); // entra y sale por detrás del marco
  }
  encuadra(ya) {
    const C = this.cameras.main, W = this.scale.width, H = this.scale.height, d = W / innerWidth, pie = W > H ? 0 : 0.27 * H, cab = (W > H ? innerHeight < 460 ? 34 : 54 : 96) * d, hh = H - cab - pie; let z = Math.min(W / MUNDO.w, hh / MUNDO.h); this.sigue = W < H && z < 0.62 * d; if (this.sigue) z = Math.min(hh / MUNDO.h, W / (U * 8.6)); // de pie, el laberinto entero saldría diminuto: la cámara va con tu cabro
    C.setZoom(z); this.cam.z = z; this.cy = MUNDO.y + MUNDO.h / 2 + (pie - cab) / 2 / z; C.centerOn(MUNDO.x + MUNDO.w / 2, this.cy); C.setBackgroundColor('#1c1016'); if (ya) this.cam.x = 0;
  }
  // ---------- Partida ----------
  llega(m) { this.ses.llega(m, this.pid); }
  update(_, ms) {
    const S = this.ses, dt = Math.min(0.05, ms / 1000); if (!S?.s || this.dead) return; this.now += dt; this.acc = Math.min(0.1, this.acc + dt * (S.prisa || 1));
    while (this.acc >= TIC) { this.acc -= TIC; if (this.ui.paused && this.net.local) continue; S.tic(input.active && !this.ui.paused ? (this.piloto ? this.piloto(S.s, this.pid) : readButtons()) : 0); }
    const s = S.s; if (this.d3) { if (this.lista) this.m3.ve(s, dt); this.tiembla = Math.max(0, this.tiembla - dt * 30); } else { this.tablero(s); this.salida(s, dt); this.trampa(s); this.fuego(s); this.gente(s, dt); this.malos(s, dt); this.barriles(s); this.premios(s); this.camara(s, dt); } if ((this.hudT += dt) > 0.1) { this.hudT = 0; this.ui.manos.ver(); this.marca.pinta(s, this.room()?.members || []); }
  }
  camara(s, dt) {
    const C = this.cameras.main, t = this.tiembla = Math.max(0, this.tiembla - dt * 30), q = calma ? 0 : t, yo = this.v.get(this.pid); let x = MUNDO.x + MUNDO.w / 2;
    if (this.sigue && yo) { const m = this.scale.width / C.zoom / 2; x = Phaser.Math.Clamp(yo.x, MUNDO.x + m, MUNDO.x + MUNDO.w - m); this.cam.x = this.cam.x ? this.cam.x + (x - this.cam.x) * Math.min(1, dt * 7) : x; x = this.cam.x; } C.centerOn(x + az(-q, q), this.cy + az(-q, q));
  }
  tablero(s) {
    const k = s.g.join(''); if (k === this.clave) return; const A = this.clave; this.clave = k; this.pilar(s);
    for (let i = 0; i < s.g.length; i++) { const hay = s.g[i] >= 2, im = this.cajas[i], x = i % ANCHO, y = Math.floor(i / ANCHO); if (hay && !im) { const vino = TINTE(x + 3, y * 2 + 1) > 0.5, o = this.cajas[i] = this.add.image(x * U + U / 2, y * U + U - 1, vino ? this.es === 'bodega' ? 'o_cosa_vino' : `bz_caja-${this.es}2` : `bz_caja-${this.es}`).setOrigin(0.5, 1).setDepth(10 + y * U + U - 6); const bod = vino && this.es === 'bodega'; o.setScale((bod ? 66 : 64) / o.width, (bod ? 68 : 73) / o.height); if (!A || s.fase === 'intro') { o.y -= 300; o.setAlpha(0); this.tweens.add({ targets: o, y: y * U + U - 1, alpha: 1, duration: calma ? 1 : 380, delay: calma ? 0 : x * 26 + y * 20, ease: 'Bounce.out' }); } } else if (!hay && im) { im.destroy(); this.cajas[i] = null; }
      const duro = s.g[i] === 3, fl = this.flejes[i]; if (duro && !fl) { const c = this.cajas[i], f = this.flejes[i] = this.add.image(c.x, c.y, 'bz_refuerzo').setOrigin(0.5, 1).setDepth(c.depth + 0.5).setAlpha(c.alpha); f.setScale(64 / f.width, 73 / f.height); if (c.alpha < 1) this.tweens.add({ targets: f, y: y * U + U - 1, alpha: 1, duration: calma ? 1 : 380, delay: calma ? 0 : x * 26 + y * 20, ease: 'Bounce.out' }); } else if (!duro && fl) { fl.destroy(); this.flejes[i] = null; } }
  }
  // Los pilares cambian de sitio en cada pantalla
  pilar(s) { const n = s.g.map((v, i) => (v === 1 ? i : '')).join(); if (n === this.pls) return; this.pls = n; for (const o of this.pilares) o.destroy(); this.pilares = []; s.g.forEach((v, i) => { if (v !== 1) return; const x = (i % ANCHO) * U + U / 2, y = Math.floor(i / ANCHO) * U, o = this.add.image(x, y + U, `bz_pilar-${this.es}`).setOrigin(0.5, 1).setDepth(10 + y + U - 6); o.setScale(64 / o.width, 74 / o.height); this.pilares.push(sombraSuave(this, x + 3, y + 60, 70, 22).setDepth(0.5), o); }); }
  // La trampilla de salida. Si ya no quedan malos y nadie la encuentra, su caja se mueve un poco
  salida(s, dt) {
    const P = s.pu, v = !!P?.v && s.fase !== 'intro'; if (!this.puerta) { this.puerta = this.add.image(0, 0, 'bz_salida0').setDepth(0.8); this.brillo = this.add.image(0, 0, 'fx_luz').setDepth(0.9).setTint(0x9dff7a).setBlendMode('ADD'); }
    this.puerta.setVisible(v); this.brillo.setVisible(v && !!P.ab); if (!P) return; const x = (P.c % ANCHO) * U + U / 2, y = Math.floor(P.c / ANCHO) * U + U / 2, c = this.cajas[P.c];
    if (v) { const o = this.puerta.setTexture(P.ab ? 'bz_salida1' : 'bz_salida0').setPosition(x, y - 5); o.setScale(64 / o.width, 74 / o.height); this.brillo.setPosition(x, y).setScale(0.7 + Math.sin(this.now * 5) * 0.08); if (P.ab) { const G = this.encima, a = y - 50 + Math.sin(this.now * 6) * 6; G.fillStyle(0x1c1016, 1).fillTriangle(x - 17, a - 15, x + 17, a - 15, x, a + 8); G.fillStyle(0x9dff7a, 1).fillTriangle(x - 11, a - 12, x + 11, a - 12, x, a + 3); } }
    this.sinPuerta = !v && !s.en.length && s.fase === 'juega' ? this.sinPuerta + dt : 0; if (c && s.fase === 'juega') { c.x = x + (this.sinPuerta > 12 && this.now % 1.6 < 0.4 ? Math.sin(this.now * 60) * 3 : 0); const f = this.flejes[P.c]; if (f) f.x = c.x; }
  }
  estalla(x, y, d, C = BIRRA, prof = 800) { if (this.m3) { this.m3.salta(x, y, d, C); return; } this.luces?.onda(x, y, d * 0.7); (this.pt ??= new Particulas(this, 850)).estalla(x, y, d * 0.55, C, C === BIRRA || this.pompas); 'tabc'.split('').forEach((c, i) => { if (C[i] === undefined) return; const e = this.add.sprite(x, y, `bz_expl_${c}`, 0).setTint(C[i]).setDepth(prof + i * 0.1).setScale(d / 256).setAngle(0); const o = { f: 0 }; this.tweens.add({ targets: o, f: 15, duration: 460, onUpdate: () => e.active && e.setFrame(Math.floor(o.f)), onComplete: () => e.destroy() }); }); }
  // El chorro: una cruz de cerveza con espuma. Lo que se pinta es justo lo que moja
  fuego(s) {
    const G = this.chorro.clear(), H = [[28, 0], [23, 1], [12, 2]].map(([w, i]) => [w, MALA[this.es][i]]), v = Math.floor(this.now * 14) % 2; let n = 0;
    for (const q of s.fu) { if (q.m) continue; const im = this.chs[n] ??= this.add.image(0, 0, 'bz_c0').setDepth(3); n++; const k = Math.min(1, (FUEGO - q.t + 3) / 5, q.t / 9), x = (q.c % ANCHO) * U + U / 2, y = Math.floor(q.c / ANCHO) * U + U / 2, z = U * 1.03; im.setVisible(true).setTexture(`bz_${q.d < 0 ? 'c' : q.fin ? 'f' : 'b'}${v}`).setPosition(x, y).setRotation([0, Math.PI, Math.PI / 2, -Math.PI / 2][q.d] || 0).setDepth(q.d < 0 ? 3.2 : 3); im.setScale((q.d < 0 ? 1.16 * k * U : z) / im.width, (q.d < 0 ? 1.16 : 1) * k * U / im.height); }
    for (; n < this.chs.length; n++) this.chs[n].setVisible(false);
    for (const [w, c] of H) for (const q of s.fu) { if (!q.m) continue; const r = w * Math.min(1, q.t / 9), x = (q.c % ANCHO) * U + U / 2, y = Math.floor(q.c / ANCHO) * U + U / 2, o = Math.sin(this.now * 34 + q.c) * 3; G.fillStyle(c, 1); G.fillPoints([...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2 + this.now * 3, e = i % 2 ? r + 4 + o : r * 0.66; return { x: x + Math.cos(a) * e, y: y + Math.sin(a) * e }; }), true); }
    for (const e of s.en) if (e.e === 'avisa') { const on = Math.sin(e.t * 0.5) > -0.2; G.fillStyle(0xff3a20, on ? 0.5 : 0.25); for (const [c] of zona(s, e)) G.fillRoundedRect((c % ANCHO) * U + 3, Math.floor(c / ANCHO) * U + 3, U - 6, U - 6, 6); }
  }
  sigueA(o, x, y, dt, k) { if (o.x === undefined || Math.hypot(x - o.x, y - o.y) > 110) { o.x = x; o.y = y; } else { const q = Math.min(1, dt * k); o.x += (x - o.x) * q; o.y += (y - o.y) * q; } }
  // La figura de un cabro con su nombre
  nace(f, A, yo, s, M) {
    const T = [...Array(A.hojas)].map((_, h) => this.textures.get(`l_${f.c}_${h}`)), q = T[0].source[0].width / A.w; for (const c in A.clips) A.clips[c].f.forEach((a, n) => T[a[8]].has(c + n) || T[a[8]].add(c + n, 0, a[0] * q, a[1] * q, a[2] * q, a[3] * q)); const m = M.find(u => u.pid === f.pid); const v = { q, fa: 0, esc: this.add.image(0, 0, 'o_cosa_bocata').setVisible(false), im: this.add.image(0, 0, `l_${f.c}_0`), tag: this.add.text(0, 0, `${m && !m.bot && !yo ? m.name : yo ? 'TÚ' : CHARACTERS.find(c => c.id === f.c).name}`, { fontFamily: 'Anton', fontSize: 15, color: '#fff', stroke: '#1c1016', strokeThickness: 5, resolution: 3 }).setOrigin(0.5, 1) }; if (s.vs === 2) v.tag.setColor(f.eq ? '#9cc8ff' : '#ffc08a'); v.esc.setScale(26 / v.esc.width); this.v.set(f.pid, v); return v;
  }
  gente(s, dt) {
    const Z = this.somb.clear(), E = this.encima.clear(), M = this.room()?.members || []; for (const [k, v] of this.v) if (!s.a.some(f => f.pid === k)) { v.im.destroy(); v.tag.destroy(); v.esc.destroy(); this.v.delete(k); }
    for (const f of s.a) {
      let v = this.v.get(f.pid); const A = ANIM[f.c], yo = f.pid === this.pid, col = num(s.vs === 2 ? LADOS[f.eq] : COLOR[f.c]); if (!this.textures.exists(`l_${f.c}_0`)) continue;
      if (!v) v = this.nace(f, A, yo, s, M);
      const ax = v.x, ay = v.y; this.sigueA(v, X(f.x), X(f.y), dt, yo ? 32 : 18); const y = v.y + 22, paso = ax === undefined ? 0 : Math.hypot(v.x - ax, v.y - ay); v.mov = f.anda > 0 ? 6 : (v.mov || 0) - 1;
      let c = 'reposo', n = 0; const C = k => A.clips[k], tum = f.e === 'caido' || f.e === 'fuera';
      if (tum) { c = 'tirado'; n = 0; } else if (s.fase === 'gana' && (!s.vs || (s.vs === 2 ? s.ge === f.eq : s.gan === f.pid)) || s.fase === 'corte' && !s.vs) { c = 'baile'; n = Math.floor(this.now * 2.4 + f.i) % C(c).f.length; }
      else if (v.mov > 0) { c = 'anda'; v.fa += paso / 96; const P = C(c).ph, w = v.fa % 1; n = P ? Math.max(0, P.findLastIndex(u => u <= w)) : Math.floor(w * C(c).f.length); } else n = Math.floor(this.now / C(c).d * C(c).f.length + f.i) % C(c).f.length;
      const a = C(c).f[n], k = (f.e === 'fuera' ? 76 : 88) / A.alto / v.q; v.im.setTexture(`l_${f.c}_${a[8]}`, c + n).setOrigin(a[4] / a[2], a[5] / a[3]).setScale(k * f.f, k).setPosition(v.x, y).setDepth(10 + y).setAlpha(f.e === 'fuera' ? Math.max(0, 1 - f.t / 50) : f.inv > 0 && f.e === 'pie' && Math.floor(this.now * 12) % 2 ? 0.45 : 1).setVisible(!(f.e === 'fuera' && f.t > 50));
      v.tag.setPosition(v.x, y - (tum ? 46 : 92)).setDepth(901).setVisible(v.im.visible && (yo ? s.fase === 'intro' || s.t < 240 : s.vs === 2 && s.fase === 'intro' || M.some(u => u.pid === f.pid && !u.bot))); if (!v.im.visible) { v.esc.setVisible(false); continue; }
      sombraEn(Z, v.x, y, 46, 15); if (!tum) { Z.fillStyle(col, yo ? 0.95 : 0.6).fillEllipse(v.x, y, 46, 15); }
      v.esc.setVisible(f.esc && !tum).setPosition(v.x + 24, y - 78 + Math.sin(this.now * 5) * 3).setDepth(899);
      if (f.e === 'caido') { const q = f.res / RESCATA, t = Math.max(0, 1 - f.t / CAIDO), cx = v.x, cy = y - 72; E.fillStyle(0x1c1016, 0.85).fillCircle(cx, cy, 19); E.lineStyle(6, q > 0 ? 0x6fe08a : 0xff6a4a, 1).beginPath().arc(cx, cy, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (q > 0 ? q : t)).strokePath(); E.fillStyle(0xffffff, 1).fillRect(cx - 2.5, cy - 8, 5, 16).fillRect(cx - 8, cy - 2.5, 16, 5); v.tag.setVisible(false); }
    }
  }
  vuelta(k) { const q = (this.piel || PIEL[this.es])?.[k]; return q ? ANDA[q][1] / KP : VUELTA[k] || 46; }
  // Dibujo de un malo: [textura, trozo, medidas, tamaño]
  cuadro(e, fa = 0, pose) {
    const c = pose || (e.e === 'dano' ? 'dano' : e.e === 'avisa' ? 'avisa' : e.e === 'pega' ? 'ataca' : `anda${1 + Math.floor((fa % 1) * 8)}`), q = (this.piel || PIEL[this.es])?.[e.k];
    if (e.k !== 'bombo' && e.k === this.jefe) return [`bz_j_${e.k}_${{ dano: 'golpeado', avisa: 'aviso', ataca: 'ataque' }[c] || (fa * 2 % 1 < 0.5 ? 'andar' : 'quieto')}`, undefined, [0, 0, 700, 700, 350, 632], 122 / 570];
    if (q) { const B = BANDA[`banda_${q}`], d = B[`${q}_${c}`] ? `${q}_${c}` : `${q}_ataca`; return [`bz_${q}`, d, B[d], 0.86 / KP * 1.06]; } // heredero y esquiador no tienen dibujo de aviso
    return ['bz_malos', `${e.k}_${c}`, CALLE[`${e.k}_${c}`], TALLA[e.k] / KP / this.qm];
  }
  ponCuadro(im, [t, f, a, z], lado) { im.setTexture(t, f).setOrigin(a[4] / a[2], a[5] / a[3]); const q = f === undefined ? z * 700 / im.width : z; return im.setScale(q * lado, q); }
  malos(s, dt) {
    for (const [k, v] of this.m) if (!s.en.some(e => e.id === k)) { v.im.destroy(); this.m.delete(k); }
    for (const e of s.en) {
      let v = this.m.get(e.id); if (!v) this.m.set(e.id, v = { fa: e.id * 0.3, im: this.add.image(0, 0, 'bz_malos') }); const ax = v.x, ay = v.y; this.sigueA(v, X(e.x), X(e.y), dt, 18); if (ax !== undefined) v.fa += Math.hypot(v.x - ax, v.y - ay) / (this.vuelta(e.k) * 1.7);
      const alto = s.g[Math.floor(e.y / 1000) * ANCHO + Math.floor(e.x / 1000)] >= 2; v.alza = (v.alza || 0) + ((alto ? 30 : 0) - (v.alza || 0)) * Math.min(1, dt * 12); const y = v.y + 22, D = this.cuadro(e, v.fa); // el que salta cajas va por encima
      this.ponCuadro(v.im, D, e.f).setPosition(v.x, y - v.alza).setDepth(10 + y - 0.5 + (v.alza > 4 ? 40 : 0)).setTint(e.ra ? 0xffa090 : 0xffffff).setAlpha(e.inv > 0 && Math.floor(this.now * 14) % 2 ? 0.5 : 1); // pintados mirando a la derecha
      sombraEn(this.somb, v.x, y, 50, 15); if (e.mx > 1) { const G = this.encima, w = 64, h = e.hp / e.mx; G.fillStyle(0x1c1016, 1).fillRoundedRect(v.x - w / 2 - 3, y - (e.k === this.jefe ? 134 : 104), w + 6, 13, 6); G.fillStyle(0xe2402b, 1).fillRoundedRect(v.x - w / 2, y - (e.k === this.jefe ? 131 : 101), Math.max(8, w * h), 7, 3); }
    }
  }
  barriles(s) {
    for (const [k, v] of this.b) if (!s.ba.some(b => b.id === k)) { v.destroy(); this.b.delete(k); }
    for (const b of s.ba) {
      let v = this.b.get(b.id); if (!v) { this.b.set(b.id, v = this.add.image(0, 0, 'bz_barril').setOrigin(0.5, 0.96)); v.talla = (b.m ? 40 : 54) / v.width; if (b.c) { v.alto = 340; this.tweens.add({ targets: v, alto: 0, duration: 420, ease: 'Quad.in' }); } }
      const u = b.t / MECHA, r = 1 + Math.sin(this.now * (u < 0.35 ? 30 : 11)) * (u < 0.35 ? 0.1 : 0.045), x = X(b.x), y = X(b.y) + 26; if (b.d >= 0) v.setAngle(v.angle + (b.d === 1 || b.d === 3 ? -14 : 14)).setOrigin(0.5).setPosition(x, y - 26); else v.setAngle(0).setOrigin(0.5, 0.96).setPosition(x, y - (v.alto || 0)); v.setScale(v.talla * r, v.talla * (2 - r)).setDepth(10 + y - 4).setTint(u < 0.35 && Math.sin(this.now * 30) > 0 ? 0xff8a70 : b.m ? 0xff7a5a : 0xffffff); this.somb.fillStyle(0x120a10, 0.4).fillEllipse(x, y, 52, 15);
      if (b.d < 0) { const G = this.encima, px = x + 7, py = y - (b.m ? 46 : 60) - (v.alto || 0), q = 4 + Math.random() * 4; G.fillStyle(0xff8a1f, 1).fillCircle(px, py, q + 2); G.fillStyle(0xfff0a0, 1).fillCircle(px, py, q * 0.6); }
    }
  }
  premios(s) {
    const k = p => `${p.c}${p.k}`; for (const [q, v] of this.po) if (!s.po.some(p => k(p) === q)) { v.luz.destroy(); v.im.destroy(); this.po.delete(q); }
    for (const p of s.po) { const x = (p.c % ANCHO) * U + U / 2, y = Math.floor(p.c / ANCHO) * U + U / 2; let v = this.po.get(k(p)); if (!v) { const im = this.add.image(x, y, `o_${ICONO[p.k]}`).setDepth(10 + y); im.setScale(40 / Math.max(im.width, im.height)); this.po.set(k(p), v = { im, luz: this.add.image(x, y + 4, 'fx_luz').setDepth(1).setTint(p.k === 'resaca' ? 0xc04aff : p.k === 'vida' ? 0x8dff7a : 0xffcd46).setScale(0.36).setBlendMode('ADD') }); } v.im.y = y - 4 + Math.sin(this.now * 4 + p.c) * 4; this.somb.fillStyle(0x120a10, 0.35).fillEllipse(x, y + 22, 28, 9); }
  }
  rotulo(x, y, t, c = '#ffe08a') { if (this.m3) { this.m3.letrero(x, y, t, c); return; } const o = this.add.text(x, y, t, { fontFamily: 'Anton', fontSize: 20, color: c, stroke: '#1c1016', strokeThickness: 6, resolution: 2 }).setOrigin(0.5).setDepth(950); o.x = Phaser.Math.Clamp(x, o.width / 2, ANCHO * U - o.width / 2); this.tweens.add({ targets: o, y: y - 34, alpha: { from: 1, to: 0 }, ease: 'Quad.in', duration: 1000, onComplete: () => o.destroy() }); }
  suceso(e) {
    if (!this.lista || this.dead) return; const cx = e.x * U + U / 2, cy = e.y * U + U / 2, px = X(e.x), py = X(e.y), yo = e.p === this.pid, s = this.ses.s;
    switch (e.t) {
      case 'ronda': this.ui.big(s.vs ? `RONDA ${e.k + 1}` : e.k === 7 ? '¡EL JEFE!' : `PANTALLA ${rondas(s)[e.k].n}`, 1700); sfx('redoble', 1, 0.5); if (!s.vs) store.set(`bz-${s.es}`, e.k); break;
      case 'ya': this.ui.big('¡BARRILAZO!', 900); sfx('campana', 1, 0.6); break;
      case 'pone': sfx('barril', yo ? 1.15 : 1, yo ? 0.55 : 0.25); break;
      case 'rueda': sfx('arena-rodar', 1.2, 0.5); break;
      case 'boom': this.estalla(cx, cy, 130 + e.a * 8); this.tiembla = Math.min(9, this.tiembla + 4 + e.a * 0.5); sfx('boom', az(0.9, 1.15), 0.6); sfx('water', 1.3, 0.3); vibra(25, 0.4); break;
      case 'caja': this.estalla(cx, cy, 84, POLVO, 20 + cy); sfx('madera', az(0.9, 1.2), 0.35); break;
      case 'raja': this.estalla(cx, cy - 8, 60, [0x1c1016, 0x8b96a1, 0xffffff], 20 + cy); sfx('metal', az(0.9, 1.1), 0.5); break;
      case 'quema': this.estalla(cx, cy, 60, POLVO, 20 + cy); sfx('cristal', 1, 0.4); this.rotulo(cx, cy - 40, '¡SE HA QUEMADO!', '#ff9a7a'); break;
      case 'puerta': this.rotulo(cx, cy - 60, '¡LA SALIDA!', '#9dff7a'); sfx('check', 0.7, 0.7); break;
      case 'abre': this.ui.big('¡SALIDA ABIERTA!', 1200); sfx('campana', 1.2, 0.7); break;
      case 'salen': this.ui.big('¡NO LE DÉIS A LA SALIDA!', 1500); this.estalla(cx, cy, 150, MALA.bodega); sfx('rage', 1, 0.6); this.tiembla = 8; break;
      case 'hora': if (s.t < RELOJ + 30) this.ui.big('¡SE ACABÓ EL TIEMPO!', 1500); this.estalla(cx, cy, 110, MALA.bodega); sfx('arena-sirena', 1, 0.4); break;
      case 'petardo': sfx('flash', 1.3, 0.35); break;
      case 'coge': if (yo) { this.rotulo(cx, cy - 60, DICE[e.k]); sfx(e.k === 'resaca' ? 'down' : 'check', 1.1, 0.6); } else sfx('check', 1.3, 0.2); break;
      case 'roba': this.rotulo(cx, cy - 60, '¡SE LO LLEVA!', '#ff9a7a'); sfx('throw', 1.3, 0.4); break;
      case 'escudo': this.rotulo(px, py - 60, '¡DE LA QUE TE LIBRAS!', '#8fdcff'); sfx('parry', 1, 0.6); break;
      case 'cae': sfx('hurt', 1, 0.7); this.tiembla = 7; if (yo) vibra(90, 0.8); this.rotulo(px, py - 84, s.vs === 1 ? '¡FUERA!' : yo ? '¡TE HAN TUMBADO!' : '¡AYUDA!', '#ff9a7a'); break;
      case 'salva': sfx('ovacion', 1.1, 0.4); sfx('drink', 1, 0.6); this.rotulo(px, py - 84, '¡ARRIBA, COMPADRE!', '#8dff7a'); break;
      case 'vuelve': this.rotulo(px, py - 60, '¡OTRA RONDA!', '#8dff7a'); sfx('jump', 1, 0.5); break;
      case 'dano': sfx('hit', 0.9, 0.8); this.estalla(px, py - 20, 90); break;
      case 'muere': { sfx('ko', 1.2, 0.5); if (this.m3) { this.m3.vuela(e.m, px, py, e.f); break; } const im = this.ponCuadro(this.add.image(px, py + 22, 'bz_malos'), this.cuadro({ k: e.m }, 0, 'dano'), e.f).setDepth(880), d = px < ANCHO * U / 2 ? 1 : -1; this.tweens.add({ targets: im, y: py - 150, x: px + d * 90, angle: d * 220, alpha: { from: 1, to: 0 }, ease: 'Quad.out', duration: 720, onComplete: () => im.destroy() }); break; }
      case 'avisa': sfx('block', 0.6, 0.6); break;
      case 'bombo': this.tiembla = 9; sfx('slam', 0.8, 0.9); break;
      case 'trenva': this.ui.big('¡QUE VIENE EL TREN!', 1300); sfx('campana', 1.3, 0.6); break;
      case 'tren': sfx('arena-rodar', 0.7, 0.9); this.tiembla = 8; vibra(120, 0.5); break;
      case 'pista': sfx('check', 0.6, 0.4); break;
      case 'chispa': sfx('parry', 0.8, 0.6); this.tiembla = 5; break;
      case 'techo': if (s.t < LIMITE + 120) this.ui.big('¡LLUEVEN BARRILES!', 1100); break;
      case 'limpio': this.ui.big(e.v ? '¡LIMPIO! UNA VIDA MÁS' : '¡LIMPIO!', 1400); sfx('win', 1, 0.6); break;
      case 'punto': if (s.vs === 2) { this.ui.big(e.q < 0 ? '¡TODOS AL SUELO!' : `PUNTO PARA LOS ${BANDO[e.q]}`, 1700); sfx('ovacion', 1, 0.5); break; } { const m = this.room()?.members.find(q => q.pid === e.p); this.ui.big(m ? `RONDA PARA ${(m.bot || m.name === 'Cabro' ? CHARACTERS[m.ch].name : m.name).toUpperCase()}` : '¡TODOS AL SUELO!', 1700); sfx('ovacion', 1, 0.5); break; }
      case 'gana': this.ui.big(s.vs ? '¡BARRILAZO FINAL!' : '¡MUNDO SUPERADO!', 2000); if (!s.vs) store.set(`bz-${s.es}`, 0); sfx('ovacion', 1, 0.8); break;
      case 'pierde': this.ui.big('¡OS HAN ECHADO!', 2000); sfx('down', 1, 0.8); break;
    }
  }
}

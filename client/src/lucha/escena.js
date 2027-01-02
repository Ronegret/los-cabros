// La lucha en pantalla: cámara, impactos, súper, marcador y sonido. Las reglas y el online están en shared/lucha.
import { sombraSuave } from '../particulas.js';
import { brazos } from './brazos.js';
import { libera } from '../memoria.js';
import { CHARACTERS, KI_MAX } from '../../../shared/config.js';
import { CABROS, tiroDe } from '../../../shared/lucha/golpes.js';
import { COSAS, RITMO } from '../../../shared/cosas.js';
import { ocupado, REMATE, meta } from '../../../shared/lucha/motor.js';
import { assets } from '../assets.js';
import { sfx, play, hayTema } from '../audio.js';
import { input, readButtons, tecla, vibra } from '../input.js';
import { Espectaculo, PODERES, preload as cargaPoderes } from '../espectaculo.js';
import { ANIM } from './anim.js';
import { Vista } from './vista.js';
import './losas.js';
import { cuentaAtras, cabrotiti } from './cabrotiti.js';
import { Extras, TIROS, TRAGOS, REMATES, AVISA } from './nueve/index.js';
import { Sonido, COSA } from './sonido.js';
import { Escuela } from './escuela.js';
import { Relevos, Aros } from './relevos.js';
import { puedeAyuda, puedeRelevo } from '../../../shared/lucha/parejas.js';
import { Bar, ANCHO, temas, preload as cargaBar } from './bar.js';

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, lim = Phaser.Math.Clamp, az = (a, b) => a + Math.random() * (b - a), hex = c => `#${c.toString(16).padStart(6, '0')}`;
const nombre = c => CHARACTERS.find(q => q.id === c).name;
export const TIRO = { pesa: ['rodrigo_pesa', 34], pausa: ['charles_pausa', 40], lata: ['rodrigo_lata', 30], patito: ['tono_patito', 36], coche: ['tono_cochecito', 30], bloques: ['tono_bloques', 28], ...TIROS };
const VINO = [0x7c1638, 0xb3284f, 0xff9db4], CERVEZA = [0xe88c14, 0xffcd46, 0xfffaeb], MADERA = [0xa8662c, 0xe0a050, 0xffe6b8];
const COLOR = { vino: VINO, botella: VINO, barril: CERVEZA }, SUENA = { platano: 'bounce', bocata: 'bounce', patito: 'bounce', bloques: 'block', botella: 'block', jamon: 'slam' }, MANOS = { barril: 1, vino: 1, sorpresa: 1, taburete: 1 };
// Rastro de tinta de cada golpe con peso: giro, largo, alto sobre los pies y avance
export const RASTRO = { gancho: [-0.5, 90, 54, 30], pesazo: [0.35, 150, 66, 34], barrido: [0.12, 120, 14, 34], lanza: [-1.35, 140, 86, 24], aire3: [0.95, 130, 56, 28], balanceo: [-0.7, 160, 62, 34], arranque: [-1.35, 180, 92, 20], plomo: [1.25, 130, 40, 18], barrigazo: [0, 120, 48, 34], panzazo: [1.2, 130, 34, 8], panzaire: [1.2, 130, 34, 8], directo: [0, 120, 62, 36], guantazo: [-0.15, 90, 66, 40], agarre: [-0.8, 110, 60, 16], patadagiro: [-0.5, 100, 92, 52], dosmanos: [0.9, 95, 52, 50], picado: [0.9, 80, 24, 26] };

const AVISOS = [['¡PILLADO!', '#ff8a6a'], ['¡POR ABAJO!', '#8fdcff'], ['¡POR ARRIBA!', '#8fdcff'], ['¡AGARRE!', '#ffe08a'], ['¡ARRIBA!', '#8dff7a'], ['¡PARADA!', '#8fdcff'], ['¡SIGUE!', '#8dff7a'], ['¡QUITA!', '#ffe23a'], ['¡CONTRA!', '#8dff7a'], ['¡GUARDIA ROTA!', '#8fdcff'], ['¡NI SE INMUTA!', '#ffe08a'], ['¡DEVUELTO!', '#8dff7a'], ['¡RESBALÓN!', '#ffe23a'], ['¡ÉCHAME UNA MANO!', '#ffe08a'], ['¡RELEVO!', '#8dff7a'], ['¡AHORA YO!', '#8dff7a'], ['¡CAZADO!', '#ff8a6a']];
// Cada especial deja su marca al dar fuerte, en los colores de quien pega: hacia delante, tajo; hacia arriba, columna; en picado, suelo rajado
const FIRMA = { e: (X, x, y, f, c) => X.explota(x, y, 30, c), ea: (X, x, y, f, c) => X.arco(x, y, 0.2 * f, 120, f, c), eb: (X, x, y, f, c) => X.columna(x, 0, 150, 46, 320, c), eA: (X, x, y, f, c) => X.grieta(x, 0, 200, c) };

// Todos los que salen en la pelea, con los que esperan
const todos = s => [...s.a, ...(s.eq || []).flatMap(E => (E.z ? [E, E.z] : [E]))];

export class LuchaScene extends Phaser.Scene {
  constructor(k = 'lucha') { super(k); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, mode: d.mode, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false }); }
  preload() {
    libera(this, 'lucha', this.levelId);
    if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const gl = this.game.renderer.gl, cabe = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096, hd = cabe >= 4096 && input.control !== 'tactil' && this.scale.height > 900, pon = (k, f) => { if (!this.textures.exists(k)) this.load.image(k, assets.url(f)); };
    // Solo las hojas de quienes pelean: las de los doce son 20 MB de descarga y 300 de memoria, demasiado para un móvil. Las de peleas anteriores se sueltan
    const van = this.van = this.quienes(); for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !van.some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k);
    this.hojas = id => { for (let h = 0; h < ANIM[id].hojas; h++) pon(`l_${id}_${h}`, `lucha/${ANIM[id].de || id}${hd ? '-hd' : ''}-${h}.webp`); }; van.forEach(this.hojas);
    for (const id of van) { if (this.textures.exists(`r_${id}`) && !this.textures.get(`r_${id}`).lucha) this.textures.remove(`r_${id}`); pon(`r_${id}`, `lucha/cara/${id}.webp`); }
    cargaBar(this, this.levelId); cargaPoderes(this, Object.keys(ANIM), true, van); for (const id in ANIM) for (const k of REMATES[id]?.objetos || []) pon('o_' + k, `poderes/obj/${k}.webp`);
  }
  create() {
    for (const id of this.van) this.textures.get(`r_${id}`).lucha = 1;
    this.quieto = this.tweens.paused = this.time.paused = false; this.anims.resumeAll(); this.bar = new Bar(this, this.levelId); this.son = new Sonido(this.bar.e);
    this.X = new Espectaculo(this); this.X.ui.limpia(); this.X.combo0(); this.X.tam = 0.5; // la cámara de la lucha está más cerca
    Object.assign(this, { v: [], par: null, tiros: new Map(), cosas: new Map(), cuenta: null, sinEscena: false, cam: { x: 0, y: -90, z: 0 }, acc: 0, now: 0, golpeZ: 0, tiembla: 0, cine: null, fin: null, oyeN: 0, hudT: 1, rastros: [], trozos: [], letras: new Map(), nube: null, noche: null, tose: false });
    this.gfx = this.add.graphics().setDepth(19); input.pelea = true; input.weapon = 1; play(temas(this.levelId)); this.calienta(); this.cameras.main.setVisible(false); // hasta que la cámara sepa dónde están
    // Si cambia el tamaño o la nitidez del lienzo, se reencuadra antes de pintar: sin salto
    const encuadra = () => { if (this.dead || !this.v.length || !this.ses?.s) return; this.cam.z = 0; this.camara(this.ses.s, 0); }; this.scale.on('resize', encuadra);
    this.events.once('shutdown', () => { this.anims.resumeAll(); this.anims.globalTimeScale = 1; /* las animaciones son de todo el juego: salir en pausa las dejaba paradas en los otros modos */ this.scale.off('resize', encuadra); this.son.fin(); this.escuela?.fin(); this.escuela = null; document.body.classList.remove('cabrotiti'); this.dead = true; this.lista = false; this.ses = null; }); window.__lucha = this; this.lista = true;
  }
  // La primera vez que se dibuja algo, la tarjeta gráfica se para: mejor durante la presentación que en mitad del primer súper
  calienta() {
    const L = this.textures.getTextureKeys().filter(k => /^[erol]_/.test(k)).map(k => this.add.image(0, -100, k).setScale(0.05).setAlpha(0.004).setDepth(40)); for (const [s, c] of [...AVISOS, ...this.v.flatMap(v => AVISA[v.id] || [])]) this.letrero(s, c); this.X.ui.calienta(); L.push(this.add.tileSprite(0, -100, 20, 20, 'e_veloz').setAlpha(0.004), this.add.tileSprite(0, -100, 20, 20, 'e_haz_t').setAlpha(0.004));
    const m = this.make.graphics({ add: false }).fillStyle(0xffffff).fillRect(0, 0, 4, 4), q = this.add.image(0, -100, 'e_luz').setScale(0.02).setAlpha(0.01).setMask(m.createGeometryMask()); this.time.delayedCall(500, () => { L.forEach(i => i.destroy()); q.clearMask(true); q.destroy(); });
  }

  // ---------- Tics ----------
  llega(m) { // ha llegado algo del servidor: si ha obligado a rebobinar, los muñecos se deslizan hasta su sitio
    const S = this.ses; S.llega(m, this.pid); this.orden = m.o; if (!this.lista || !S.s) return; if (!this.v.length) this.monta(); if (!this.v.length) return; this.par?.toma(S.s, true); this.v.forEach((v, i) => v.toma(S.s.a[i], true));
  }
  // Los cabros de la sala, con sus compañeros si es por parejas
  quienes() { const r = this.room?.(), l = (r?.members || []).map(m => CHARACTERS[m.ch]?.id).filter(id => ANIM[id]); for (const f of this.ses?.s ? todos(this.ses.s) : []) l.push(f.c); for (const m of r?.members || []) if (this.mode === 'parejas' && m.eq) l.push(...m.eq); return [...new Set(l)].filter(id => ANIM[id]); }
  // 2 contra 2: de qué lado espera quien juega mientras pelea su compañero; -1 si no es el caso
  banda(S) { if (S.lado >= 0 || !S.s?.eq || this.room?.()?.doble !== 'dos') return -1; const m = this.room().members.find(q => q.pid === this.pid), id = m && CHARACTERS[m.ch].id; return S.s.eq.findIndex(E => E.c === id); }
  // Si aparece alguien que no estaba en la sala al cargar, se trae su hoja antes de montar la pelea
  faltan() {
    if (this.trae) return true;
    const l = todos(this.ses.s).map(f => f.c).filter(id => !this.textures.exists(`l_${id}_0`)); if (!l.length) return false;
    if (!this.trae) { this.trae = true; for (const id of l) { this.hojas(id); if (!this.textures.exists(`r_${id}`)) this.load.image(`r_${id}`, assets.url(`lucha/cara/${id}.webp`)); } this.load.once('complete', () => { this.trae = false; }); this.load.start(); } return true;
  }
  monta() { if (this.faltan()) return; this.v = this.ses.s.a.map((f, i) => { const v = new Vista(this, i, f.c); v.salta(f); return v; }); const igual = this.ses.s.a[0].c === this.ses.s.a[1].c; if (!this.ses.s.eq && igual) this.v[1].frio = this.v[1].gemelo = 1; this.aros = this.ses.s.eq || igual ? new Aros(this) : null; this.par = this.ses.s.eq ? new Relevos(this, this.ses.s) : null; this.X.colores(this.ses.s.a[0].c); if (this.mode === 'historia' && this.room?.()?.members.some(m => m.mote)) this.v[1].deuda = 1; if (todos(this.ses.s).some(f => f.c === 'tono')) this.X.creaNiebla(); this.extra = new Extras(this); if (this.net.escuela && !this.escuela) this.escuela = new Escuela(this); }
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000), S = this.ses; this.now += dt; if (!S?.s || !this.orden) return; if (!this.v.length) this.monta(); if (!this.v.length) return;
    const quieto = !!(this.ui.paused && this.net.local); if (quieto !== this.quieto) this.para(quieto); if (quieto) { this.acc = 0; this.son.paso(S.s, dt, this.bar.animo, false, true); return; }
    this.acc = Math.min(0.1, this.acc + ms / 1000 * (S.prisa || 1));
    while (this.acc >= TIC) {
      this.acc -= TIC; this.mando(S); const b = input.active && !this.ui.paused ? readButtons() : 0; if (S.lado < 0) { const c = b & 1024; if (c && !this.ultC && this.banda(S) >= 0) this.net.emit('in', 'C'); this.ultC = c; } this.parado = !S.tic(b); if (!this.parado) { this.par?.toma(S.s); this.v.forEach((v, i) => { const f = S.s.a[i], salto = Math.abs(f.x / 100 - v.b.x) > 60; if (salto) v.salta(f); else v.toma(f); }); this.mira(S.s); }
    }
    const k = this.parado ? 1 : this.acc / TIC, s = S.s; this.v.forEach((v, i) => v.dibuja(s, s.a[i], s.a[1 - i], k, dt)); this.par?.dibuja(s, k, dt); this.aros?.dibuja(s); if (this.v[0].im.depth) this.capas(s);
    if (s.fase !== 'ko') for (const v of this.v) v.fijo = 0; this.extra?.paso(s); this.remate(s); this.dibujaTiros(s, k, dt); this.dibujaCosas(s, k, dt); this.camara(s, dt); this.son.paso(s, dt, this.bar.animo, this.cine && !this.cine.ya, this.ui.paused); this.escuela?.paso(s); if (this.cine) this.cine.paso(dt); if ((this.hudT += dt) > 0.05) { this.hudT = 0; this.marcador(s); }
  }
  // La pausa para también lo que lleva el reloj de Phaser: el súper, el CABROTITI y los efectos
  para(si) { this.quieto = si; this.tweens.paused = this.time.paused = si; if (si) this.anims.pauseAll(); else this.anims.resumeAll(); this.X.para(si); }
  // El que pega va delante
  capas(s) { const q = s.a.findIndex(f => f.e === 'golpe'); if (q >= 0) this.v.forEach((v, i) => v.im.setDepth(i === q ? 20.5 : 20)); }
  // Lo que los controles necesitan saber del muñeco propio para el súper y el trago de un botón
  mando(S) { const L = S.lado >= 0 ? S.lado : this.banda(S), f = L >= 0 ? S.s.a[L] : null; input.yo = f && { ki: f.ki / 100, tn: f.tn, cine: (this.cineT = S.s.pausa > 0 && S.s.a.some(z => z.e === 'golpe' && z.m === 'super') ? performance.now() + 700 : this.cineT || 0) > performance.now(), gr: f.y === 0 && f.e !== 'golpe', stun: S.s.fase !== 'lucha' || S.s.pausa || S.s.acto || (ocupado(f) && !(f.e === 'golpe' && f.co)) ? 1 : 0, anc: 0, dash: 0, chg: 0, sd: 0, can: 0, pb: f.pb, guia: this.escuela ? 1 : 0, aire: f.y > 0, f: f.f, ob: f.ob, da: f.e === 'golpe' && f.co === 1 && f.y === 0, corre: f.e === 'anda' && !!(f.b & (f.f > 0 ? 2 : 1)) && Math.abs(S.s.a[1 - L].x - f.x) > 22000, cab: f.c, rem: S.s.fase === 'remate' && S.s.gana === S.lado && !S.s.acto, co: S.s.eq ? (puedeAyuda(S.s, L) ? 1 : 0) + (S.lado >= 0 && puedeRelevo(S.s, L) ? 2 : 0) : -1, fx: [0, 0, 0, 0, 0, 0] }; }
  // Rastros que dependen del momento exacto del golpe
  mira(s) {
    s.a.forEach((f, i) => { const v = this.v[i], g = f.e === 'golpe' && CABROS[f.c].golpes[f.m];
      if (g && g.i && f.t === g.i && f.hs <= 0) { const R = RASTRO[f.sin && g.clip === 'pesazo' ? 'directo' : g.clip]; if (R) this.X.arco(f.x / 100 + f.f * R[3], -f.y / 100 - R[2], R[0] * f.f, R[1] * 0.62, f.f, PODERES[f.c].c); }
      if (g?.clip === 'balanceo' && f.t === 16) this.X.arco(f.x / 100 + f.f * 36, -f.y / 100 - 70, -1.1 * f.f, 105, f.f, PODERES[f.c].c);
      if ((f.e === 'dash' || f.e === 'rueda' || (g && ['hombro', 'desliza'].includes(f.m)) || (f.e === 'vuela' && Math.abs(f.vx) > 700) || (g && g.mov && f.m === 'ea')) && s.n % 4 === 0 && !calma) this.X.eco(this.eco(v), PODERES[f.c].c[0], 130);
      if ((f.e === 'dash' || f.e === 'corre' || (f.m === 'desliza' && f.t < 20)) && f.t % 9 === 2) this.X.humo(f.x / 100 - f.f * 18, -4, 20, 0xe8d8cc);
    });
  }
  eco(v) { return { x: v.x, y: v.y, im: v.im }; }

  // ---------- Sucesos ----------
  suceso(e, firme) {
    if (!this.lista || !this.v.length || this.dead) return; const s = this.ses.s, X = this.X, v = (e.ay && this.par?.ay[e.p]) || this.v[e.p], x = e.x / 100, y = -(e.y || 0) / 100, col = v ? PODERES[v.id].c : 0, yo = e.p === this.ses.lado;
    this.escuela?.suceso(e); if (this.extra?.suceso(e, v, x, y)) return;
    switch (e.t) {
      case 'ronda': this.ui.big(e.x ? 'ÚLTIMA RONDA' : `RONDA ${e.n}`, 1100); sfx('campana', e.x ? 0.85 : 1, 0.6); X.combo0(); break;
      case 'ya': this.ui.big('¡A PELEAR!', 800); sfx('check'); break;
      case 'golpe': { const g = CABROS[v.id].golpes[e.k]; if (g?.gs.length) sfx('swing', az(0.9, 1.1) - (g.gs[0].peso || 0) * 0.12, 0.45); if (e.k in FIRMA && !e.ay) this.X.ecos(v, 190, 4, 240); break; }
      case 'da': this.impacto(e, x, y); break;
      case 'cubre': { const r = this.v[e.q]; X.onda(x, y, 34 + e.g * 10, 200, 1, [0x1c4bff, 0x8fdcff, 0xffffff]); X.estrella(x, y, 26 + e.g * 7, [0x1c4bff, 0x8fdcff, 0xffffff]); r.sq = 0.06; sfx('block', az(0.92, 1.08) - e.g * 0.06); this.sacude(1 + e.g * 1.5); break; }
      case 'rota': X.golpe(x, y, 1, 2, [0x1c4bff, 0x8fdcff, 0xffffff]); this.rotulo(x, y - 60, '¡GUARDIA ROTA!', '#8fdcff'); sfx('crash'); break;
      case 'aguanta': X.onda(x, y, 60, 220, 1, col); this.rotulo(x, y - 60, '¡NI SE INMUTA!', '#ffe08a'); sfx('block', 0.7); break;
      case 'contra': this.rotulo(v.x, v.y - 118, '¡CONTRA!', '#8dff7a'); X.destello(v.x, v.y - 60, 200, col); sfx('parry'); break;
      case 'quita': v.gesto('empuja', 0.3); X.golpe(x, y, 1, 1, col); X.onda(x, y, 190, 320, 1, [0xffffff, col[1], col[2]]); X.grieta(x, 0, 150, col); this.rotulo(x, y - 74, '¡QUITA!', '#ffe23a'); sfx('boom', 1.2, 0.8); sfx('parry', 0.8); this.son.grita(0.5); this.sacude(9); this.golpeZ = 0.05; break;
      case 'parada': X.destello(x, y, 90, [0x1c4bff, 0x8fdcff, 0xffffff]); X.estrella(x, y, 38, [0x1c4bff, 0x8fdcff, 0xffffff]); this.rotulo(x, y - 64, '¡PARADA!', '#8fdcff'); v.luz = 0.05; sfx('parry', 1.15); this.son.grita(0.5); this.sacude(4); if (yo) vibra(30, 0.4); break;
      case 'engancha': X.humo(x, -4, 30, 0xe8d8cc); X.destello(v.x, v.y - 50, 110, col); this.rotulo(v.x, v.y - 112, '¡SIGUE!', '#8dff7a'); sfx('dash', 1.25); break;
      case 'empuja': X.onda(x, y, 90, 260, 1.4, [0x1c4bff, 0x8fdcff, 0xffffff]); sfx('parry', 0.8); break;
      case 'suelta': X.onda(x, y, 60, 220, 1, [0xff9a2e, 0xffe08a, 0xffffff]); this.rotulo(x, y - 60, '¡SUELTA!', '#fff6e0'); sfx('block'); break;
      case 'salto': v.sq = -0.1; if (e.n === 4) { X.onda(x, y - 40, 60, 220, 1.6, [0xb8a898, 0xffffff, 0xffffff]); X.humo(x, y - 20, 24, 0xe8d8cc); sfx('jump2', 0.9); } else if (e.n === 1) { X.humo(x, -4, 20, 0xe8d8cc); sfx('jump'); } else if (e.n === 2) { X.onda(x, y, 40, 220, 0.35, [0xb8a898, 0xffffff, 0xffffff]); sfx('jump2', 1.1); } else { X.humo(x, -4, 34, 0xe8d8cc); sfx('vuela'); } break;
      case 'dash': X.humo(x, y - 4, 26, 0xe8d8cc); sfx('dash', az(0.95, 1.1), 0.6); break;
      case 'rueda': X.humo(x, -4, 30, 0xe8d8cc); sfx('dash', az(0.8, 0.9), 0.5); break;
      case 'posa': v.sq = 0.09; X.humo(x, -3, 16, 0xe8d8cc); break;
      case 'planta': v.sq = 0.12; X.grieta(x, 0, 120, col); sfx('slam', 1.05); this.sacude(6); break;
      case 'cae': v.sq = 0.1; X.humo(x - 18, -4, 34, 0xe8d8cc); X.humo(x + 18, -4, 34, 0xe8d8cc); sfx('slam', 1.25, 0.6); this.sacude(3); break;
      case 'rebota': X.grieta(x, 0, 170, PODERES[this.v[1 - e.p].id].c); sfx('slam'); this.sacude(9); this.golpeZ = 0.05; break;
      case 'muro': X.onda(x, y, 110, 260, 1.7, PODERES[this.v[1 - e.p].id].c); X.explota(x, y, 46, PODERES[this.v[1 - e.p].id].c); sfx('slam', 0.9); this.sacude(10); break;
      case 'tira': if (e.k === 'humo') { X.calada(v, 5); sfx('beam', 0.6, 0.5); break; } sfx('throw'); X.destello(v.x + v.face * 30, v.y - 58, 90, col); break;
      case 'clava': X.humo(x, -4, 26, 0xe8d8cc); sfx(v?.id === 'rodrigo' ? 'metal' : 'slam', 1.25, 0.4); break;
      case 'recoge': X.destello(v.x, v.y - 40, 70, col); sfx('check', 1.2, 0.5); break;
      case 'choque': X.golpe(x, y, 1, 2, [0xff9a2e, 0xffe08a, 0xffffff]); sfx('crash'); break;
      case 'trago': if (v.id === 'luis') break; X.destello(v.x, v.y - 80, 120, col); this.rotulo(v.x, v.y - 116, { rodrigo: '¡AGUANTA MÁS!', charles: '¡ACELERADO!', tono: '¡JUGUETES DOBLES!', ...TRAGOS }[v.id], hex(col[1])); sfx('drink'); break;
      case 'cine': this.empiezaCine(v); break;
      case 'acto': this.acto(v, this.v[e.q], e.n); break;
      case 'finacto': if (this.cine) this.cine.fin(); else this.sueltaDobles(); break;
      case 'falla': X.haz(v.x + v.face * 30, v.y - 54, v.face, 300, 56, 420, X.s); sfx('beam'); this.rotulo(this.v[1 - e.p].x, v.y - 118, '¡CUBIERTO!', '#8fdcff'); break;
      case 'tiempo': this.ui.big('¡TIEMPO!', 1300); sfx('down'); break;
      case 'ko': this.ko(this.v[e.p]); break;
      case 'perfecto': this.time.delayedCall(1000, () => !this.dead && this.rotulo(v.x, v.y - 124, '¡SIN DESPEINARSE!', '#ffe23a')); break; // sobre el que gana y pequeño: el centro es para el KO y para el CABROTITI
      case 'gana': this.ui.big(`GANA ${nombre(v.id).toUpperCase()}`, 1500); X.destello(v.x, v.y - 60, 200, col); this.fin = { v, t: 0, k: this.fin?.k || 0, dura: 2.2, z: this.hubo ? 0 : 0.35 }; sfx('win'); this.son.aplaude(); break;
      case 'cosa': sfx('flash', 1.3, 0.5); break;
      case 'bota': X.humo(x, y - 4, 22, 0xe8d8cc); sfx(SUENA[e.k] || 'slam', az(1.2, 1.4), 0.3); sfx(COSA[e.k] === 'cristal' || COSA[e.k] === 'resbala' ? 'madera' : COSA[e.k] || 'madera', az(1.25, 1.4), 0.3); break;
      case 'pisa': X.golpe(x, -10, 1, 1, [0xe8322c, 0xffd21f, 0xffffff]); this.rotulo(x, -78, '¡AY, LA PIEZA!', '#ffe23a'); sfx('crash', 1.4); for (let i = 0; i < 3; i++) X.trozo('tono_bloques', x, -16, 16); break;
      case 'coge': sfx('weapon', 1.1, 0.6); X.destello(v.x + v.face * 20, v.y - 40, 60, col); break;
      case 'lanza': sfx('throw', e.k && MANOS[e.k] ? 0.8 : 1.05); break;
      case 'devuelve': X.golpe(x, y, v.face, 1, col); this.rotulo(x, y - 60, '¡DEVUELTO!', '#8dff7a'); sfx('parry', 1.1); this.sacude(4); break;
      case 'resbala': this.rotulo(x, y - 70, '¡RESBALÓN!', '#ffe23a'); sfx('resbala', az(0.95, 1.1), 0.6); this.son.grita(0.55); break;
      case 'rompe': this.rompeCosa(e.k, x, y); break;
      case 'premio': X.destello(v.x, v.y - 60, 170, e.k === 'ki' ? [0x1c4bff, 0x8fdcff, 0xffffff] : [0x1f9a3a, 0x8dff7a, 0xffffff]); this.rotulo(v.x, v.y - 116, e.k === 'ki' ? '¡MÁS ENERGÍA!' : '¡MÁS VIDA!', e.k === 'ki' ? '#8fdcff' : '#8dff7a'); sfx('eat'); break;
      case 'tarde': this.ui.big('SE TE CALENTÓ LA CERVEZA', 1500); sfx('down'); break;
      case 'llama': this.rotulo(v.x, v.y - 116, '¡ÉCHAME UNA MANO!', '#ffe08a'); sfx('dash', 1.2, 0.7); break;
      case 'relevo': X.humo(x, y - 4, 40, 0xe8d8cc); X.onda(x, y - 50, 90, 240, 1, PODERES[e.k].c); this.rotulo(x, y - 116, e.u ? '¡AHORA YO!' : '¡RELEVO!', '#8dff7a'); sfx('vuela', 1.1, 0.8); this.son.grita(e.u ? 0.6 : 0.4); if (e.u) this.sacude(5); break;
      case 'caido': X.ui.blanco(140, 0xffffff, 0.55); this.ui.big('¡UNO FUERA!', 1100); sfx('ko', 1.1, 0.8); this.sacude(10); this.bar.sacude(0.8, x); if (yo) vibra(120, 0.8); break;
      case 'cazado': X.golpe(x, y, 1, 1, PODERES[this.v[e.q].id].c); this.rotulo(x, y - 60, '¡CAZADO!', '#ff8a6a'); sfx('hit', 0.95); sfx('patada', 1, 0.7); this.sacude(5); break;
      default:
    }
    if (yo && firme) this.oyeN++;
  }
  impacto(e, x, y) {
    const X = this.X, r = this.v[e.q], v = (e.ay && this.par?.ay[e.p]) || this.v[e.p], f = e.f, col = PODERES[v.id].c, n = Math.min(3, e.u ? 3 : e.g); if (n > 1) r.luz = 0.045 + n * 0.012; r.bajo = -y < 42; r.donde = -y < 72 ? 'danobarriga' : 'danocara'; r.sq = -0.05; X.e = col;
    const m = !e.ay && this.ses.s.a[e.p].m; if (n > 1 && m in FIRMA && this.now - (this.firmaT ?? -1) > 0.3) { this.firmaT = this.now; FIRMA[m](X, x, y, f, col); }
    this.chispa(x, y, f, n, col); this.bar.sacude([0.08, 0.2, 0.5, 0.9][n], x);
    this.son.golpe(this.ses.s, e, n);
    this.sacude(1.5 + n * 3.2); this.golpeZ = Math.max(this.golpeZ, n * 0.017); if (e.c) this.rotulo(x, y - 64, '¡PILLADO!', '#ff8a6a'); if (e.v) this.rotulo(x, y - 64, e.v === 1 ? '¡POR ABAJO!' : '¡POR ARRIBA!', '#8fdcff'); if (e.a) this.rotulo(x, y - 64, '¡AGARRE!', '#ffe08a'); if (e.l) this.rotulo(x, y - 70, '¡ARRIBA!', '#8dff7a');
    if (e.n > 1) X.ui.combo(e.n, col, e.p ? -1 : 1); if (e.q === this.ses.lado) vibra(25 + n * 20, 0.3 + n * 0.2); else if (e.p === this.ses.lado) vibra(10 + n * 8, 0.15 + n * 0.1);
  }
  // Impacto claro y corto: la estrella dice dónde, las chispas hacia dónde y el tamaño cuánto. No tapa a los luchadores
  chispa(x, y, f, n, col) {
    const X = this.X; X.estrella(x, y, [30, 38, 48, 62][n], [col[0], col[1], 0xffffff]); X.onda(x, y, [24, 38, 58, 88][n], 180 + n * 40, 1, col); if (n > 2) X.explota(x + f * 14, y, 36, col); const N = [4, 7, 11, 18][n], G = this.add.graphics().setDepth(35);
    const P = Array.from({ length: N }, () => { const a = az(-0.75, 0.75) + (f < 0 ? Math.PI : 0), v = az(0.45, 1) * [150, 220, 300, 380][n]; return [Math.cos(a) * v, Math.sin(a) * v - 30, az(0.6, 1.2)]; });
    X.cuenta(260, q => { G.clear(); for (const [w, c] of [[5, 0x240f08], [2.4, col[2]]]) for (const [vx, vy, g] of P) { const t = q * 0.42, x1 = x + vx * t, y1 = y + vy * t + 240 * t * t; G.lineStyle(w * g * (1 - q), c, 1).lineBetween(x1, y1, x1 - vx * 0.075, y1 - vy * 0.075); } }).then(() => G.destroy());
  }
  // Los rótulos se crean una sola vez y se reutilizan: hacer un texto nuevo en cada golpe cuesta varios milisegundos
  letrero(s, c) { const k = s + c, t = this.letras.get(k) || this.add.text(0, 0, s, { fontFamily: 'Anton', fontSize: 23, color: c, stroke: '#12060a', strokeThickness: 6, resolution: 2.5 }).setOrigin(0.5).setDepth(36).setVisible(false); this.letras.set(k, t); return t; }
  rotulo(x, y, s, c) { const t = this.letrero(s, c); this.tweens.killTweensOf(t); t.setPosition(this.X.dentro(x, t.width * 1.5), y).setAlpha(1).setScale(1.5).setVisible(true); this.tweens.add({ targets: t, scale: 1, duration: 110 }); this.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 520, duration: 260, onComplete: () => t.setVisible(false) }); }
  sacude(k) { if (!calma) this.tiembla = Math.max(this.tiembla, k); }

  // ---------- Súper ----------
  empiezaCine(v) {
    const X = this.X; this.cine?.fin(); X.colores(v.id); const A = X.aura(v, X.s, 0, 1.5); X.destello(v.x, v.y - 58, 420, X.s); X.gris(true); sfx('hyper'); this.sacude(7);
    const o = { v, t: 0, k: 0, paso: dt => { o.t += dt; const s = this.ses.s, f = s.a[v.i], vivo = o.ya || s.acto || (f.e === 'golpe' && f.m === 'super'); o.k = o.ya ? Math.max(0, o.k - dt * 5) : Math.min(1, o.t / 0.14); if (!o.ya && o.t > 0.25 && !vivo) o.fin(); if (!o.ya && !s.pausa && o.t > 0.5) X.gris(false); if (o.t > 7) o.fin(); },
      fin: () => { X.gris(false); X.auras.forEach(q => X.apaga(q)); X.fondo(false); X.enActo = false; if (!o.va) X.e = X.c; o.ya = true; this.sueltaDobles(); if (this.cine === o) this.cine = null; } };
    this.cine = o; X.t(90).then(() => { if (!this.dead && this.cine === o) X.ui.retrato(v.id, X.s, v.i ? -1 : 1, 560); });
  }
  async acto(a, b, n0) {
    const X = this.X; if (this.cine?.v !== a) this.empiezaCine(a); const o = this.cine; o.ya = o.va = true; X.gris(false); X.colores(a.id); X.e = X.s; X.enActo = true; X.n = n0 || 0; X.auras.forEach(q => X.apaga(q)); X.fondo(true); this.bar.animo = 5; X.ui.blanco(160, 0xffffff, 0.7);
    a.suelto = b.suelto = true; a.y = b.y = 0; a.face = Math.sign(b.x - a.x) || a.face; b.face = -a.face; b.clip('dano', 9e5); let fin = false; const d = a.face;
    try { await PODERES[a.id].acto(X, a, b, n => { if (this.dead || fin) return; X.n++; b.luz = 0.06; b.clip('dano', 420); sfx(n === 3 ? 'boom' : 'hit', az(0.9, 1.1)); if (n === 3) { fin = true; sfx('slam'); } this.sacude(n === 3 ? 14 : 5); this.chispa(b.x + az(-10, 10), b.y - 38 - Math.random() * 28, d, n, X.s); X.ui.combo(X.n, X.s, a.i ? -1 : 1); if (n !== 3) b.x += d * 3; }); }
    catch (err) { if (!this.dead) console.warn('acto', err); } finally { o.va = false; if (!this.dead) { X.e = X.c; if (this.cine === o) o.fin(); } }
  }
  // La cuenta atrás y la escena salen del estado, no de los sucesos: así aparecen también a quien se conecta a mitad o pierde un mensaje
  remate(s) {
    const c = s.acto?.c, hay = s.fase === 'remate' && !c && s.gana >= 0;
    if (hay && !this.cuenta) { this.fin = null; this.hubo = false; this.cuenta = cuentaAtras(this, this.v[s.gana], this.v[1 - s.gana], Math.max(300, (REMATE - s.ft) * 1000 / 60), s.gana === this.ses.lado, tecla('poder')); } else if (!hay && this.cuenta) { this.cuenta.fin(); this.cuenta = null; }
    if (c && !this.escena) this.remata(this.v[s.acto.p], this.v[1 - s.acto.p]); else if (!c && this.escena) this.acabaRemate();
  }
  // CABROTITI: la escena manda sobre los muñecos hasta que el motor diga que ha acabado
  async remata(a, b) {
    if (hayTema('cabrotiti')) play('cabrotiti');
    const X = this.X; this.fin = null; this.sinEscena = false; this.escena = { a, b, t: 0, g: 0 }; this.hubo = true; document.body.classList.add('cabrotiti'); /* franjas de cine y marcador fuera */ /* tras el CABROTITI no se acerca al que baila: el rival sigue en su papelera, su sillón o su nube */
    try { this.escena.hecha = await cabrotiti(this, a, b); } catch (err) { if (!this.dead) console.warn('cabrotiti', err); }
  }
  // El chiste: la cámara entra, el bar se ríe y aplaude
  gag() { const e = this.escena; if (!e || e.gag) return; e.gag = 1; if (!calma) this.golpeZ = 0.14; this.bar.sacude(1, e.b.x); this.bar.animo = Math.max(this.bar.animo || 0, 4); this.son.aplaude(0.45); }
  acabaRemate() { if (!this.escena) return; document.body.classList.remove('cabrotiti'); const X = this.X; const { b, hecha } = this.escena; if (!hecha) this.sinEscena = true; this.escena = null; X.gris(false); X.e = X.c; this.sueltaDobles(hecha && b, hecha); } // si ha terminado, el rival se queda como lo ha dejado el remate
  // El motor ya ha dado el remate: cada muñeco vuelve a su sitio deslizándose
  // queda: tras el remate entero, el que gana baila donde ha acabado la escena, sin cruzar el barril ni la caja
  sueltaDobles(menos, queda) { const s = this.ses?.s; if (!s) return; this.v.forEach((v, i) => { if (!v.suelto || v === menos) return; const x = v.x, y = v.y; v.suelto = false; v.clip(null); v.ang = 0; v.salta(s.a[i]); if (queda) v.fijo = x - v.b.x; else v.off.x = x - v.b.x; v.off.y = y - v.b.y; }); }
  ko(v) { const X = this.X; X.ui.blanco(220, 0xffffff, 0.85); this.fin = { v, t: 0, k: 0 }; if (!v.suelto) this.chispa(v.x, v.y - 50, -v.face, 3, PODERES[this.v[1 - v.i].id].c); this.bar.sacude(1, v.x); this.bar.animo = 4; this.bar.ciudad.fuegos(); this.sacude(14); sfx('ko'); vibra(200, 1); this.time.delayedCall(350, () => !this.dead && this.ui.big('K.O.', 1500)); }

  // ---------- Proyectiles ----------
  dibujaTiros(s, k, dt) {
    this.humareda(s, dt); const hay = new Set(); for (const p of s.pr) { if (p.k === 'humo') continue; hay.add(p.id); let o = this.tiros.get(p.id); const [t, h] = TIRO[p.k], x = p.x / 100, y = -p.y / 100; if (!o) { o = { i: this.X.obj(t, x, y, h), x, y, n: s.n, k: p.k, d: Math.sign(p.vx) }; o.i.setDepth(21); this.tiros.set(p.id, o); }
      const q = p.q || p.hs ? 0 : k - 1; o.i.setPosition(x + p.vx / 100 * q, p.q ? (p.k === 'bloques' ? -13 : -14) : y + -p.vy / 100 * q).setDepth(p.q ? 18 : 21); if (p.k === 'pausa') o.i.setScale(h / o.i.height * (1 + Math.sin(this.now * 18) * 0.08)); else if (p.k === 'coche') o.i.setFlipX(p.vx < 0).setRotation(Math.sin(this.now * 34) * 0.05); else if (p.k === 'bloques' && p.q) o.i.setRotation(0).setVisible(p.t < tiroDe(p).vida - 90 || p.t % 12 < 7); else if (!p.q) o.i.rotation += p.vx / 100 * dt * 1.6; else o.i.rotation = 0;
      this.extra?.tiro(p, o, s);
      if (p.on && !calma && s.n - (o.e || 0) > 2) { o.e = s.n; const col = PODERES[p.c].c, g = this.add.image(o.i.x, o.i.y, o.i.texture.key).setScale(o.i.scaleX).setRotation(o.i.rotation).setTintFill(col[1]).setAlpha(0.5).setDepth(19); this.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() }); } }
    for (const [id, o] of this.tiros) if (!hay.has(id)) { if (o.k === 'patito' || o.k === 'coche') this.X.trozo(TIRO[o.k][0], o.i.x, o.i.y, TIRO[o.k][1]); if (o.k === 'lata') { sfx('drink', 1.4, 0.6); this.X.rompeLata(o.i.x, o.i.y, o.d, 0); } this.extra?.adios(o); o.i.destroy(); this.tiros.delete(id); }
  }

  // El humo de Toño: bolas de cómic donde la ha soltado y el bar a oscuras mientras dura
  humareda(s, dt) {
    const X = this.X, p = s.pr.find(q => q.k === 'humo'), v = p && this.v[p.p], negro = !!p && !this.escena && !this.cine;
    if (negro && !this.noche && !v.suelto && v.y === 0) { X.tinieblas(v); if (X.ti) this.noche = v; } else if (!negro && this.noche) { X.tinieblas(this.noche, false); this.noche = null; }
    if (p && this.nube?.id !== p.id) { this.nube?.fin(); const B = [[-66, -44, 88, 18], [2, -66, 104, 18], [66, -42, 92, 18], [-32, -18, 58, 22], [46, -16, 54, 22]].map(([x, y, r, d], i) => ({ c: X.obj('tono_humo', 0, 0, 10).setDepth(d).setFlipX(!!(i % 2)), x, y, r, i })); let k = 0;
      this.nube = { id: p.id, x: p.x / 100, paso: (dt, t) => { k = Math.min(1, k + dt * 5); const q = k * Math.min(1, (tiroDe(p).vida - t) / 24); for (const b of B) b.c.setPosition(this.nube.x + b.x * (0.4 + 0.6 * k) + Math.sin(this.now * 1.3 + b.i * 2) * 5, b.y + Math.sin(this.now * 1.7 + b.i) * 4).setScale(Math.max(0.01, b.r / 220 * q * (1 + Math.sin(this.now * 2.1 + b.i * 1.4) * 0.05))).setAlpha(b.c.depth > 20 ? 0.78 : 0.96); }, fin: () => { B.forEach(b => b.c.destroy()); } }; }
    if (this.nube) { if (p) { this.nube.x = p.x / 100; this.nube.paso(dt, p.t); } else { this.nube.fin(); this.nube = null; } }
    if (p) { const f = s.a[1 - p.p], r = this.v[1 - p.p], dentro = Math.abs(f.x - p.x) < 10500 && f.y < 13000; if (dentro && !this.tose) this.rotulo(r.x, r.y - 112, '¡COF, COF!', '#dfe5e4'); this.tose = dentro; } else this.tose = false;
  }

  // ---------- Objetos: caen del techo, esperan en el suelo, van en la mano, vuelan o hacen de trampa ----------
  dibujaCosas(s, k, dt) {
    const hay = new Set(); let coger = 0;
    for (const p of s.cs) {
      hay.add(p.id); const T = COSAS[p.k], q = p.e === 1 || p.e === 4 ? 0 : k - 1; let o = this.cosas.get(p.id), x = p.x / 100 + p.vx / 100 * q, y = -(p.y / 100) + T.r - T.h / 2 - p.vy / 100 * q;
      if (!o) { o = { i: this.X.obj('cosa_' + p.k, x, y, T.h), k: 'o_cosa_' + p.k, som: sombraSuave(this, x, 1, T.h * 0.9, 9, 0.4).setDepth(16.4), n: 0 }; o.alto = o.i.height; this.cosas.set(p.id, o); }
      const i = o.i; if (o.e !== p.e) { if (p.e === 4) { o.k = 'o_cosa_cascara'; o.h = 16; o.alto = this.textures.get(o.k).getSourceImage().height; } i.setTexture(o.k); o.e = p.e; o.t0 = this.now; } const h = o.h || T.h, esc = h / o.alto; // sin línea alrededor (lo pidió Rodrigo): lo que se coge brilla y bota; lo lanzado deja estela
      let d = 19, ang = 0, vis = true, sx = 1, G = 1; // G: lo que se coge crece un poco con la cámara lejos (móvil de pie)
      if (p.e === 0) { o.n += dt * (Math.abs(p.vx) + 40) * 0.02; ang = Math.sin(o.n * 6) * 0.25; }
      else if (p.e === 1) { const pop = this.now - o.t0; y -= pop < 0.3 ? 0 : (calma ? 0 : Math.abs(Math.sin(this.now * 4 + p.id)) * 6); vis = p.t < RITMO.espera - 120 || p.t % 12 < 7; sx = 1 + Math.sin(this.now * 4 + p.id) * 0.025; d = 18; G = Math.min(1.35, Math.max(1, 1.5 * innerHeight / 720 / (this.cameras.main.zoom * innerWidth / this.cameras.main.width))); y -= h / 2 * (G - 1); }
      else if (p.e === 4) { y = -h / 2 + 1; d = 21; vis = p.t < T.vida - 120 || p.t % 12 < 7; }
      else if (p.e === 2) { // pegado al cuerpo; al tirarlo, sube por encima de la cabeza
        const f = s.a[p.p], v = this.v[p.p], I = v.im, g = MANOS[p.k]; // las palmas en alto vienen medidas en cada dibujo; al cogerlo sube desde el suelo hasta el pecho
        if (v.pa) { const G = v.cen && T.r >= 17 ? v.cen : [0, 0], X = (v.pa[0] + G[0] * v.q) * I.scaleX, Y = (v.pa[1] + G[1] * v.q) * I.scaleY, c = Math.cos(I.rotation), z = Math.sin(I.rotation); o.pal = [(I.x + X * c - Y * z - v.x) * v.face, I.y + X * z + Y * c - v.y]; if (v.cen || o.pl) { const L = o.pl || o.pal, u = 1 - Math.exp(-dt * 30); o.pl = o.pal = [lerp(L[0], o.pal[0], u), lerp(L[1], o.pal[1], u)]; } } // de la palma a las dos manos, sin salto
        const B = brazos(v, h, f.e === 'anda' || f.e === 'corre' || f.e === 'dash'), P = o.pal || B, u = 1 - Math.exp(-dt * 26); o.cog = lerp(o.cog || 0, 1, u); o.alza = lerp(o.alza || 0, v.pa ? 1 : 0, 1 - Math.exp(-dt * 40)); if (!v.pa && o.alza < 0.05) o.pal = o.pl = null; x = v.x + v.face * lerp(lerp(30, B[0], o.cog), P[0], o.alza); y = v.y + lerp(lerp(-h / 2, B[1], o.cog), P[1] - h / 2 + 3, o.alza); ang = g ? 0 : v.face * 0.12; d = v.im.depth + (o.alza > 0.4 ? 0.3 : -0.04); // siempre entero y por delante del que lo lleva: lo grande sobre la cabeza, lo pequeño en la palma
      } else { const rueda = T.que === 'rueda' && p.y <= T.r * 100 + 50; o.g = (o.g || 0) + (rueda ? p.vx / 100 / (T.h / 2) : Math.sign(p.vx) * 0.24) * dt * 60; ang = o.g; d = 21; if (!calma && s.n - (o.eco || 0) > 2) { o.eco = s.n; const g = this.add.image(i.x, i.y, o.k).setScale(i.scaleX, i.scaleY).setRotation(i.rotation).setTintFill(0xfff0c0).setAlpha(0.4).setDepth(18.9); this.tweens.add({ targets: g, alpha: 0, duration: 150, onComplete: () => g.destroy() }); } if (rueda && s.n % 8 === 0) this.X.humo(x - Math.sign(p.vx) * 18, -4, 14, 0xe8d8cc); }
      i.setPosition(x, y).setRotation(ang).setScale(esc * sx * G, esc / sx * G).setDepth(d).setVisible(vis);
      if (p.e === 1 && vis) (o.luz ||= this.add.image(0, 0, 'e_luz').setTint(0xfff0c8).setBlendMode('ADD').setDepth(16.8)).setPosition(x, y).setScale(T.h / 80 * G).setAlpha(calma ? 0.45 : 0.4 + 0.15 * Math.sin(this.now * 4 + p.id)); o.luz?.setVisible(p.e === 1 && vis);
      const alto = Math.max(0, -y - h / 2); o.som.setVisible(p.e !== 2).setPosition(x, 1).setScale(p.e === 0 && !o.toco ? 1.5 - Math.min(1, alto / 360) * 0.9 : 1 - Math.min(0.6, alto / 300)).setAlpha(p.e === 0 && !o.toco ? 0.75 : 0.4); if (p.e === 1) o.toco = 1;
      // flecha sobre el objeto cuando mi muñeco puede recogerlo
      const yo = s.a[this.ses.lado], mio = p.e === 1 && yo && !yo.ob && s.fase === 'lucha' && !s.acto && (!this.cine || this.cine.ya) && !this.escena && Math.abs(yo.x - p.x) < 4200; if (mio) coger = 1; if (mio) this.letrero(`${tecla('golpe')}: COGER`, '#ffe23a').setVisible(true).setAlpha(1).setScale(0.8).setPosition(x, 20 + Math.sin(this.now * 8) * 2);
    }
    for (const [id, o] of this.cosas) if (!hay.has(id)) { o.i.destroy(); o.som.destroy(); o.luz?.destroy(); this.cosas.delete(id); }
    if (!coger) this.letras.get(`${tecla('golpe')}: COGER#ffe23a`)?.setVisible(false);
  }
  rompeCosa(k, x, y) {
    const X = this.X, col = COLOR[k] || MADERA; X.estrella(x, y, 60, col); if (COLOR[k]) X.salpica(x, y, 1, k === 'botella' ? 60 : 95, col); sfx(COSA[k] || 'madera', az(0.94, 1.06), 0.75); if (k === 'barril' || k === 'vino') sfx('madera', az(0.9, 1), 0.55); this.sacude(k === 'botella' ? 3 : 7); this.bar.sacude(0.3, x);
    if (k === 'botella' || k === 'jamon') return; const n = k === 'barril' ? 5 : 4;
    for (let i = 0; i < n; i++) { const o = X.obj('cosa_tabla', x, y, 11), vx = az(-170, 170), vy = az(-330, -160), g = az(-12, 12); X.cuenta(760, q => { const t = q * 0.76; o.setPosition(x + vx * t, Math.min(-5, y + vy * t + 520 * t * t)).setRotation(g * Math.min(t, 0.55)).setAlpha(q > 0.75 ? (1 - q) * 4 : 1); }).then(() => o.destroy()); }
  }

  // ---------- Cámara ----------
  camara(s, dt) {
    const c = this.cameras.main, W = c.width, H = c.height, alto = H > W * 1.1, dedo = input.control === 'tactil' && !this.escena, [a, b] = this.v, d = Math.abs(a.x - b.x), sube = this.escena || s.acto ? 60 : Math.max(-a.y, -b.y, 0), suelo = alto ? 0.62 : dedo ? 0.76 : 0.83;
    const vuelo = s.acto && !s.acto.c; // el súper sube por el aire: la cámara va detrás
    const E = this.escena; if (E) { E.t += dt; E.g = lerp(E.g, E.gag ? 1 : 0, 1 - Math.exp(-dt * 7)); }
    const cerca = E && !calma ? 1.42 + Math.min(0.1, E.t * 0.03) + E.g * 0.1 : 1; // el CABROTITI se ve de cerca, entrando poco a poco, y del todo en el chiste
    let z = Math.min(W / Math.max((alto ? 390 : 620) / (alto ? (E ? cerca : 1.15) : cerca), d + (alto && E ? 170 : 230)), H / (alto ? 340 : dedo ? 350 : 410) * cerca * 410 / (410 + Math.max(0, sube - 60) * 0.75)) * (s.acto && !s.acto.c && !calma ? 1.32 : 1); if (vuelo) z = Math.min(z, W / (d + 150), H * 0.86 / (Math.abs(a.y - b.y) + 130)); const q = 1 - Math.exp(-dt * (z < this.cam.z ? 9 : 4)); this.cam.z = this.cam.z ? lerp(this.cam.z, z, q) : z; z = this.cam.z;
    const ab = Math.max(0, -Math.max(a.y, b.y)), ar = Math.max(0, -Math.min(a.y, b.y)), sigue = vuelo ? Math.min(Math.max(0, ar - 20) * 0.95, ab + H / z * (1 - suelo) - 34) : 0; // sube con el más alto, sin dejar fuera al que se queda abajo
    for (const v of this.v) for (const k of ['x', 'y']) if (!Number.isFinite(v[k])) { console.error('muñeco sin sitio', v.id, k); v[k] = 0; } // un número roto en una escena no puede dejar la pantalla vacía
    if (!Number.isFinite(this.cam.x + this.cam.y + this.cam.z + z)) { this.cam = { x: 0, y: -90, z: 0 }; z = W / 620; }
    let x = (a.x + b.x) / 2, y = -H / z * (suelo - 0.5) - Math.max(0, sube - 150) * 0.45 - sigue; const m = 1 - Math.exp(-dt * (vuelo ? 16 : 8)); this.cam.x = lerp(this.cam.x, x, m); this.cam.y = lerp(this.cam.y, y, m); x = this.cam.x; y = this.cam.y;
    const C = this.cine, F = this.fin; if (C?.k > 0 && !calma) { z *= 1 + 0.3 * C.k; x = lerp(x, C.v.x + C.v.face * 30, C.k * 0.8); y = lerp(y, C.v.y - 62, C.k * 0.7); }
    if (F) { F.t += dt; F.k = lerp(F.k, F.t < (F.dura || 1.1) ? 1 : 0, 1 - Math.exp(-dt * (F.t < (F.dura || 1.1) ? 12 : 4))); if (F.t > 3) this.fin = null; z *= 1 + (F.z ?? 0.25) * F.k; x = lerp(x, F.v.x, F.k * (F.z ? 0.95 : 0.3)); y = lerp(y, F.v.y - (F.z ? 74 : 55), F.k * (F.z ? 0.9 : 0.4)); }
    this.golpeZ *= Math.exp(-dt * 10); z *= 1 + this.golpeZ; this.libre = this.X.f && !calma ? lerp(this.libre || 0, 1, 1 - Math.exp(-dt * 8)) : lerp(this.libre || 0, 0, 1 - Math.exp(-dt * 22)); const M = ANCHO - 6 + 150 * this.libre; z = Math.max(z, W / (2 * M)); const vw = W / z, vh = H / z; // con el fondo del súper no se ve el decorado: la cámara puede centrar a los dos aunque estén contra la pared
    x = vw < M * 2 ? lim(x, vw / 2 - M, M - vw / 2) : 0; if (!alto) y = Math.min(y, 110 - vh / 2); this.tiembla *= Math.exp(-dt * 11); const T = this.tiembla;
    this.bar.paso(dt, x); c.setVisible(true).setZoom(z).centerOn(x + az(-0.5, 0.5) * T, y + az(-0.5, 0.5) * T); c.preRender(); if (this.X.f) this.X.paso(0, 0); /* el fondo del súper, con la cámara de ahora y no la del fotograma anterior */
  }

  // ---------- Marcador ----------
  marcador(s) {
    const [a, b] = this.orden, p = s.a.map((f, i) => ({ id: this.orden[i], hp: f.hp, mx: CABROS[f.c].vida, s: 0, m: { 13: f.ki / 100 * KI_MAX / 100 }, u: { sub: f.hp > 0 ? f.rojo : 0, wins: f.vic, tr: f.rap > 0 ? Math.ceil(f.rap / 60) : 0 } }));
    this.ui.hud({ p, v: { a, b, m: meta(s), eq: s.eq && s.eq.map((E, i) => ({ c: E.c, f: s.a[i].c, hp: E.hp, rojo: E.rojo, mx: CABROS[E.c].vida, ay: puedeAyuda(s, i), re: puedeRelevo(s, i), z: E.z && { c: E.z.c, hp: E.z.hp, mx: CABROS[E.z.c].vida } })), fijo: 1, t: s.reloj / 60, phase: s.fase === 'intro' ? 'cd' : 'pelea' } }, input.yo, this.pid);
  }
}

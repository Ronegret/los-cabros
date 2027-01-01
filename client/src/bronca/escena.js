// La arena nueva en pantalla, de 2 a 5 cabros. Hereda del duelo impactos, súper y tics; aquí van la cámara para todos, los objetos y las caídas.
import { brazos } from '../lucha/brazos.js';
import { libera } from '../memoria.js';
import { CHARACTERS, KI_MAX } from '../../../shared/config.js';
import { LUCHADOR, ESCENARIOS, COSAS, provisional, tablasEn, tiroDe } from '../../../shared/bronca/datos.js';
import { quedan, FIESTAS } from '../../../shared/bronca/fiesta.js';
import './losas.js';
import { enActo, remateDe, vivo, ACTO_VIVO } from '../../../shared/bronca/motor.js';
import { assets } from '../assets.js';
import { sfx, play } from '../audio.js';
import { input, readButtons, vibra, tecla } from '../input.js';
import { COLOR } from '../comun.js';
import { Espectaculo, PODERES, preload as cargaPoderes } from '../espectaculo.js';
import { ANIM } from '../lucha/anim.js';
import { LuchaScene, TIRO, RASTRO } from '../lucha/escena.js';
import { VistaBronca } from './vista.js';
import { ExtrasBronca } from './extras.js';
import { REMATES, TRAGOS, AVISA } from '../lucha/nueve/index.js';
import { viste, sastre, EQUIPOS } from './trajes.js';
import { Cabrotiti, preload as cargaCabrotiti } from '../lucha/cabrotiti.js';
import { COSA as MAT } from '../lucha/sonido.js';
import { Fiesta } from './fiesta.js';
import { Sucesos } from './sucesos.js';
import { Guia } from './guia.js';
import { Salidas } from './salidas.js';
import { SonidoArena } from './sonido.js';
import { medidor } from '../medidor.js';
import { cargaAgua } from '../agua.js';
import { Escenario, preload as cargaEscenario } from './escenario.js';

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, lim = Phaser.Math.Clamp, az = (a, b) => a + Math.random() * (b - a), hex = c => `#${c.toString(16).padStart(6, '0')}`;
const LIBRES = new Set(['quieto', 'anda', 'corre', 'cubre']), AZUL = [0x1c4bff, 0x8fdcff, 0xffffff], NARANJA = [0xff9a2e, 0xffe08a, 0xffffff], VINO = [0x5a0a20, 0xa81c3c, 0xffb0b8], BIRRA = [0xc87a10, 0xffc43a, 0xfff6d8];
// Objetos: textura, alto y dónde se llevan (en la mano o sobre la cabeza)
const COSA = { jarra: ['sammy_jarra', 34], chupito: ['luis_chupito', 26], petaca: ['rodrigo_petaca', 32], platano: ['cosa_platano', 28, 1], barril: ['cosa_barril', 50], vino: ['cosa_vino', 44], sorpresa: ['cosa_sorpresa', 46], botella: ['cosa_botella', 38, 1], taburete: ['cosa_taburete', 50], jamon: ['cosa_jamon', 40, 1], bocata: ['cosa_bocata', 24] };
const BEBE = { jarra: ['¡LA CUENTA BAJA 30 €!', '#ffe08a'], petaca: ['¡SÚPER LISTO!', '#8dff7a'], bocata: ['¡LA CUENTA BAJA 20 €!', '#8dff7a'], chupito: ['¡ACELERADO!', '#c8e4ff', '¡MÁS FUERTE!', '#ffb27a', '¡MÁS FUERTE!', '#ffb27a', '¡QUÉ MAREO!', '#d8a8ff'] };

// Rótulos que salen en mitad de un golpe: se dibujan todos al montar la pelea
const AVISOS = [['¡BIEN CAÍDO!', '#8fdcff'], ['¡PARADO!', '#8fdcff'], ['¡GUARDIA ROTA!', '#8fdcff'], ['¡CUBIERTO!', '#8fdcff'], ['¡NI SE INMUTA!', '#ffe08a'], ['¡AGARRE!', '#ffe08a'], ['¡PILLADO!', '#ff8a6a'], ['¡GOLPEA PARA TIRARLO!', '#fff6e0'], ['¡RESBALÓN!', '#ffe04a'], ['¡BARRIL!', '#ff8a6a'], ['¡DEVUELTO!', '#ffe08a'], ['¡SORPRESA!', '#ffd45a']];
const SUCEDE = new Set(['suceso', 'cubo', 'chorro', 'mojado', 'coche', 'bote', 'atropello', 'riada', 'empapa']); // lo del escenario, que tampoco entra en el súper de cerca
const CALLA = new Set(['golpe', 'salto', 'dash', 'frena', 'rueda', 'posa', 'planta', 'tecnica', 'cae', 'rebota', 'muro', 'cuelga', 'carga', 'da', 'cubre', 'parada', 'rota', 'aguanta', 'tira', 'clava', 'recoge', 'trago', 'coge', 'devuelve', 'suelta', 'pisa', 'resbala', 'rompe', 'bota', 'mojado', 'cine']);
const SOLO = ['golpe', 'salto']; // botones táctiles que hacen falta en las pruebas de la fiesta
export class BroncaScene extends LuchaScene {
  constructor() { super('bronca'); }
  preload() {
    libera(this, 'bronca', this.levelId);
    if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const pon = (k, f) => { if (!this.textures.exists(k)) this.load.image(k, assets.url(f)); };
    this.elenco = [...new Set((this.room()?.members || []).map(m => viste(this.room().members).get(m.pid)?.id || CHARACTERS[m.ch].id))]; const usan = new Set(this.elenco.map(c => LUCHADOR[c].cuerpo));
    // La cámara está lejos: con la hoja normal sobra nitidez y la tarjeta gráfica carga menos de la mitad
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && ![...usan].some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k); // las hojas de peleas anteriores se sueltan: en el móvil la memoria cuenta
    for (const id of usan) for (let h = 0; h < ANIM[id].hojas; h++) pon(`l_${id}_${h}`, `lucha/${ANIM[id].de || id}-${h}.webp`);
    for (const id of this.elenco) if (ANIM[id]) { if (this.textures.exists(`r_${id}`) && !this.textures.get(`r_${id}`).lucha) this.textures.remove(`r_${id}`); pon(`r_${id}`, `lucha/cara/${id}.webp`); }
    for (const id of this.elenco) if (!ANIM[id]) { const k = `r_${id}`; if (this.textures.exists(k) && !this.textures.get(k).busto) this.textures.remove(k); pon(k, `lucha/busto/${id}.webp`); }
    this.esc = ESCENARIOS[this.levelId] ? this.levelId : 'azotea'; for (const e of input.fiesta ? FIESTAS : [this.esc]) cargaEscenario(this, e); if (this.esc === 'azotea' || input.fiesta) cargaAgua(this); cargaPoderes(this, this.elenco); cargaCabrotiti(this, assets.url); for (const id of this.elenco) for (const k of REMATES[id]?.objetos || []) pon('o_' + k, `poderes/obj/${k}.webp`); for (const k of [...Object.values(COSA).map(q => q[0]), 'cosa_cascara', 'cosa_tabla', 'cosa_botella', 'rodrigo_lata_rota']) pon(`o_${k}`, `poderes/obj/${k}.webp`);
  }
  create() {
    for (const id of this.elenco) this.textures.get(`r_${id}`)[ANIM[id] ? 'lucha' : 'busto'] = 1; this.telita();
    this.bar = new Escenario(this, this.esc); this.son = new SonidoArena(this.esc); this.X = new Espectaculo(this); this.X.ui.limpia(); this.X.combo0(); this.X.tam = 0.5; this.X.cielo = 1700; /* las columnas nacen de cerca y la cámara se aleja: que ni así se les vea el final */
    Object.assign(this, { v: [], tiros: new Map(), cosas: new Map(), cam: { x: 0, y: -150, z: 0 }, acc: 0, now: 0, golpeZ: 0, tiembla: 0, cine: null, fin: null, fie: null, cuenta: null, escena: null, sinEscena: false, tapado: false, enR: 0, pide: null, oyeN: 0, hudT: 1, rastros: [], trozos: [], lento: 0, letras: new Map(), golpes: { m: new Map(), u: 0 } }); this.cuentaGolpes(0);
    input.pelea = true; input.weapon = 1; play(input.fiesta ? ['fiesta', 'arena'] : [`arena_${this.esc}`, 'arena']); this.calienta(); for (const [s, c] of [...AVISOS, ...this.elenco.flatMap(id => (ANIM[id] && AVISA[id]) || [])]) this.letrero(s, c); this.suc = input.fiesta ? null : new Sucesos(this, this.esc); this.cameras.main.setVisible(false);
    const enc = () => this.encuadra(); this.enc = null; this.scale.on('resize', enc); this.events.once('shutdown', () => { this.scale.off('resize', enc); this.son.fin(); this.fie?.fin(); this.guia?.fin(); this.guia = null; this.salidas = null; this.dead = true; input.solo = null; this.lista = false; this.ses = null; }); window.__bronca = this; this.lista = true; if (window.__ARENA__) { window.__mide ||= medidor(this.game) || 1; }
  }
  // Los letreros se dibujan una vez y se reutilizan: crear texto en mitad de un golpe para la imagen un instante
  letra(x, y, s, c, px = 22) { const k = `${s}|${c}`, L = this.letras.get(k) || this.letras.set(k, []).get(k); let t = L.find(q => !q.visible); if (!t) { t = this.add.text(0, 0, s, { fontFamily: 'Anton', fontSize: px, color: c, stroke: '#12060a', strokeThickness: 6, resolution: 2 }).setOrigin(0.5).setDepth(36); L.push(t); } this.tweens.killTweensOf(t); return t.setVisible(true).setAlpha(1).setPosition(x, y); }
  letrero(s, c) { return this.letra(0, 0, s, c).setVisible(false); }
  rotulo(x, y, s, c) { const h = this.time.now, n = this.leer || 1, D = this.dichos = (this.dichos || []).filter(u => h - u.h < 450); if (!s.includes('€') && D.some(u => u.s === s && Math.abs(x - u.x) < 320)) return; for (let k = 0; k < 4 && D.some(u => Math.abs(x - u.x) < 130 * n && Math.abs(y - u.y) < 30 * n); k++) y -= 32 * n; D.push({ s, h, x, y }); const t = D.at(-1).t = this.letra(x, y, s, c).setScale(1.4 * n), cabe = () => { t.x = this.X.dentro(x, t.width * t.scaleX); }; cabe(); this.tweens.add({ targets: t, scale: n, duration: 780, ease: q => Math.min(1, q * 7), onUpdate: cabe }); // la cámara se mueve: que no se corte por un lado
    this.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 520, duration: 260, onComplete: () => t.setVisible(false) }); }
  cuentaGolpes(n, col) {
    const U = this.X.ui, W = U.scale.width, H = U.scale.height, u = W > H ? U.u * 0.55 : W / 80, C = this.golpes; if (C.u !== u) { C.m.forEach(t => t.destroy()); C.m.clear(); C.u = u; }
    const da = (s, px, c1, c2) => C.m.get(s + c2) || C.m.set(s + c2, U.txt(0, 0, s, px, c1, c2)).get(s + c2); if (!n) { for (let i = 2; i < 10; i++) da(String(i), u * 11, '#fff8d0', '#ffb21e').setVisible(false); for (const s of ['GOLPES', 'GOLPE']) da(s, u * 3.6, '#fff', '#ffe0b0').setVisible(false); return; }
    const x = W * (W > H ? 0.09 : 0.16), y = H * (W > H ? (input.control === 'tactil' ? 0.27 : 0.2) : 0.325); C.m.forEach(t => t.setVisible(false)); const a = da(String(n), u * 11, '#fff8d0', '#ffb21e'), L = [a.setPosition(x, y), da(n > 1 ? 'GOLPES' : 'GOLPE', u * 3.6, '#fff', '#ffe0b0').setPosition(x, y + u * 7.4)], pal = n >= 8 ? '¡QUÉ PALIZA!' : n >= 4 ? '¡ASÍ SE HACE!' : ''; if (pal) L.push(da(pal, u * 3.4, '#ffffff', hex(col[1])).setPosition(x, y + u * 11.6));
    U.tweens.killTweensOf(a); L.forEach(t => t.setVisible(true)); a.setScale(1.5).setAngle(-6); U.tweens.add({ targets: a, scale: 1, duration: 110, ease: 'Quad.out' }); C.t?.remove(); C.t = U.time.delayedCall(1100, () => L.forEach(t => t.setVisible(false)));
  }
  // Paracaídas de tela de mantel para lo que cae
  telita() {
    if (this.textures.exists('o_para')) return; const g = this.make.graphics({ add: false }), T = 0x1c0d10, W = 128, p = (a, b, c) => { const P = [{ x: W / 2 + Math.cos(a) * 58, y: 62 + Math.sin(a) * 54 }]; for (let i = 1; i <= 6; i++) { const t = a + (b - a) * i / 6; P.push({ x: W / 2 + Math.cos(t) * 58, y: 62 + Math.sin(t) * 54 }); } P.push({ x: 64, y: 6 }); g.fillStyle(c).fillPoints(P, true); };
    g.lineStyle(3, T); for (const x of [8, 45, 83, 120]) g.lineBetween(x, 62, 64, 124); g.fillStyle(T).slice(64, 64, 63, Math.PI, 0).fillPath(); for (let i = 0; i < 5; i++) { const a = Math.PI + i * Math.PI / 5; g.fillStyle(i % 2 ? 0xf6ead2 : 0xc8372f).slice(64, 62, 57, a, a + Math.PI / 5).fillPath(); } g.lineStyle(3, T); for (let i = 1; i < 5; i++) { const a = Math.PI + i * Math.PI / 5; g.lineBetween(64, 62, 64 + Math.cos(a) * 57, 62 + Math.sin(a) * 57); }
    g.generateTexture('o_para', 128, 126); g.destroy();
  }
  monta() {
    const M = this.room()?.members || [], V = viste(M), sabe = sastre(this.game); this.v = this.ses.s.a.map((f, i) => { const T = V.get(this.orden[i]), v = new VistaBronca(this, i, f.c, sabe && T?.ropa || 0); v.salta(f); const m = M.find(q => q.pid === this.orden[i]), yo = i === this.ses.lado; v.nom = T?.nom || (m && !m.bot ? m.name : CHARACTERS.find(c => c.id === f.c).name); const col = T?.col || COLOR[f.c]; v.tono = col;
      v.tag = this.add.text(0, 0, yo ? `${v.nom}\n▼` : '▼', { fontFamily: 'Anton', fontSize: yo ? 17 : 14, color: yo ? '#ffffff' : col, align: 'center', stroke: '#12060a', strokeThickness: 5, resolution: 3, lineSpacing: -6 }).setOrigin(0.5, 1).setDepth(25); return v; });
    // Por equipos: aro de color a los pies, marcador agrupado y triángulo del color del equipo
    const s = this.ses.s; input.equipos = s.eqs ? new Map(s.a.map((f, i) => [this.orden[i], f.eq])) : null; if (s.eqs) this.v.forEach((v, i) => { const E = EQUIPOS[s.a[i].eq], amigo = this.ses.lado >= 0 && s.a[i].eq === s.a[this.ses.lado].eq; v.aro = this.add.ellipse(0, 0, 74, 17).setStrokeStyle(5, E.c, 1).setFillStyle(E.c, 0.28).setDepth(16.6); v.tag.setColor(E.col); if (amigo && i !== this.ses.lado) v.tag.setText(`${v.nom}\n▼`); });
    // Con tres o más, la cámara se aleja: un aro fino del color de cada uno a los pies, y el tuyo más marcado
    else if (this.v.length > 2) this.v.forEach((v, i) => { const yo = i === this.ses.lado, c = parseInt(v.tono.slice(1), 16); v.aro = this.add.ellipse(0, 0, 70, 16).setStrokeStyle(yo ? 5 : 3, yo ? 0xffffff : c, 1).setFillStyle(c, yo ? 0.6 : 0.3).setDepth(16.6); });
    this.salidas = new Salidas(this); if (this.net.local && this.net.escuela && s.a.length === 2 && !s.fi && !s.eqs) this.guia = new Guia(this);
    if (s.fi) this.fie = new Fiesta(this); this.X.colores(this.ses.s.a[Math.max(0, this.ses.lado)].c); this.extra = this.elenco.some(id => id === 'tono' || REMATES[id]) ? new ExtrasBronca(this) : null;
  }
  // La fiesta cambia de escenario entre prueba y prueba
  muda(esc) { if (esc === this.esc) return; this.bar.fin(); this.son.fin(); this.esc = esc; this.bar = new Escenario(this, esc); this.son = new SonidoArena(esc); this.X.ui.blanco(260, 0x240f08, 1); this.v.forEach((v, i) => v.salta(this.ses.s.a[i])); this.cam = { x: 0, y: -150, z: 0 }; }
  // Alto del suelo (hacia arriba) bajo un cabro, o null si no hay
  suelo(s, f) { const E = ESCENARIOS[s.esc], x = f.x / 100, y = f.y / 100; let h = Math.abs(x) <= E.x && Math.abs(x) >= (E.foso || 0) && y > -4 ? 0 : null; if (h !== null || y > 0) for (const q of tablasEn(s.esc, s.gn)) if (f.x >= q[0] && f.x <= q[1] && f.y >= q[2] - 400 && (h === null || q[2] / 100 > h)) h = q[2] / 100; return h; }
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000), S = this.ses; this.now += dt; if (!S?.s || !this.orden) return; if (!this.v.length) this.monta(); this.acc = Math.min(0.1, this.acc + ms / 1000 * (S.prisa || 1));
    while (this.acc >= TIC) {
      this.acc -= TIC; if (this.ui.paused && this.net.local) continue; this.mando(S);
      this.parado = !S.tic(this.piloto ? this.piloto(S.s, S.lado) : input.active && !this.ui.paused ? readButtons() : 0); if (!this.parado) { this.v.forEach((v, i) => { const f = S.s.a[i]; if (Math.hypot(f.x / 100 - v.b.x, -f.y / 100 - v.b.y) > 70) v.salta(f); else v.toma(f); }); this.mira(S.s); }
    }
    if (S.s.fi) this.muda(S.s.esc); const k = this.parado ? 1 : this.acc / TIC, s = S.s; this.v.forEach((v, i) => { v.dibuja(s, s.a[i], this.suelo(s, s.a[i]), k, dt); const g = s.a[i].e === 'golpe'; if (g !== v.del) { v.del = g; v.im.setDepth((g ? 20.6 : 20) + i * 0.01); } v.aro?.setPosition(v.som.x, v.som.y).setScale(v.som.scaleX, v.som.scaleY).setAlpha(v.som.alpha * (this.escena ? 0 : 1)).setVisible(v.som.visible); }); this.remate(s);
    this.bar.mueve(s, k); if (!this.aparte) this.suc?.paso(s, k, dt); else this.suc?.esconde(); this.dibujaTiros(s, k, dt); this.extra?.paso(s, dt); this.dibujaCosas(s, k, dt); this.fie?.paso(s, dt); this.camara(s, dt); if (this.X.f || this.X.fuera) this.X.paso(0, 0); /* el fondo del súper, con la cámara de este fotograma y no la del anterior */ if (this.aparte || this.oculto) { this.oculto = this.aparte; for (const o of [...this.tiros.values(), ...this.cosas.values()]) { o.i.setVisible(!this.aparte); o.pa?.setVisible(!this.aparte); } } this.salidas.paso(s, dt); this.son.paso(s, dt, this.ses.lado, !!this.escena || (this.cine && this.v.length < 3), this.ui.paused); if (this.cine) this.cine.paso(dt); this.guia?.paso(s); if ((this.hudT += dt) > 0.05) { this.hudT = 0; this.marcador(s); }
    input.solo = s.fi && ['intro', 'lucha', 'corte'].includes(s.fase) ? SOLO : null;
  }
  mando(S) { const f = S.lado >= 0 ? S.s.a[S.lado] : null; input.yo = f && (f.vi > 0 || S.s.hecho && vivo(f)) ? { ki: f.ki / 100, tn: f.tn, gr: f.g > 0 && f.e !== 'golpe', stun: !['lucha', 'remate'].includes(S.s.fase) || S.s.pausa || (S.s.acto && (S.s.a.length < 3 || enActo(S.s, f))) || !(LIBRES.has(f.e) || (f.e === 'golpe' && f.co)) ? 1 : 0, anc: 0, dash: 0, chg: 0, sd: 0, can: 0, pb: f.pb, aire: !f.g, f: f.f, ob: f.lo, da: 0, corre: 0, rem: S.s.fase === 'remate' && S.s.gana === S.lado && !S.s.acto, escudo: 1, tabla: f.g > 1, cae: !f.g && !(f.re & 1) && !S.s.fi && Math.abs(f.x) > ESCENARIOS[S.s.esc].x * 100 && f.e !== 'golpe' ? 1 : 0, fx: [0, 0, 0, 0, 0, 0] } : null; }
  mira(s) {
    s.a.forEach((f, i) => { if (this.aparte && this.v[i].apagado) return; const v = this.v[i], g = f.e === 'golpe' && LUCHADOR[f.c].golpes[f.m], C = PODERES[f.c].c;
      if (g && g.i && g.gs.length && f.t === g.i && f.hs <= 0) { const R = RASTRO[f.sin && g.clip === 'pesazo' ? 'directo' : g.clip]; if (R) this.X.arco(f.x / 100 + f.f * R[3], -f.y / 100 - R[2], R[0] * f.f, R[1] * 0.62, f.f, C); }
      if (g?.clip === 'balanceo' && f.t === 16) this.X.arco(f.x / 100 + f.f * 36, -f.y / 100 - 70, -1.1 * f.f, 105, f.f, C);
      const rapido = f.e === 'vuela' && Math.hypot(f.vx, f.vy) > 900; if (!calma && s.n % 4 === 0 && (rapido || f.e === 'rueda' || (g && (g.mov || g.sube) && g.gs.length && f.t < g.i + g.a))) this.X.eco(this.eco(v), C[0], 130);
      if (rapido && s.n % 5 === 0) this.X.humo(v.x, v.y - 46, 22, 0xe8d8cc); if (f.e === 'corre' && f.t % 14 === 2) this.X.humo(f.x / 100 - f.f * 18, -f.y / 100 - 4, 16, 0xe8d8cc); if (f.ca > 4 && g && s.n % 9 === 0) this.X.onda(v.x, v.y - 50, 46, 200, 1, NARANJA);
    });
  }

  // ---------- Sucesos ----------
  suceso(e, firme) {
    window.__ult = `${e.t}${e.k ? ':' + e.k : ''}`;
    if (!this.lista || !this.v.length || this.dead) return; const s = this.ses.s, X = this.X, v = this.v[e.p], x = e.x / 100, y = -(e.y || 0) / 100, col = v ? PODERES[v.id].c : NARANJA, yo = this.ses.lado, de = this.v[e.de], cde = de ? PODERES[de.id].c : col; if (this.aparte && SUCEDE.has(e.t) || this.aparte && e.t !== 'da' && CALLA.has(e.t) && !this.cine?.par?.some(q => q.i === e.p || q.i === e.q)) return; if (this.suc?.suceso(e, x, y, yo) || this.fie?.suceso(e, v, x, y, yo)) return;
    this.guia?.suceso(e); if (this.aparte && CALLA.has(e.t) && !this.cine?.par?.some(q => q.i === e.p || q.i === e.q)) return; // dentro del súper no se ve la pelea de los demás
    switch (e.t) {
      case 'ya': this.ui.big('¡A PELEAR!', 800); sfx('campana', 1, 0.6); break;
      case 'golpe': { const g = LUCHADOR[v.id].golpes[e.k]; if (g?.gs.length) sfx('swing', az(0.9, 1.1) - (g.gs[0].peso || 0) * 0.12, e.p === yo ? 0.45 : 0.22); this.extra?.golpe(e, v); break; }
      case 'salto': v.sq = -0.1; if (e.n === 2) X.onda(x, y, 40, 220, 0.35, [0xb8a898, 0xffffff, 0xffffff]); else X.humo(x, y - 4, 20, 0xe8d8cc); sfx(e.n === 2 ? 'jump2' : 'jump', 1, e.p === yo ? 0.8 : 0.3); break;
      case 'dash': X.humo(x, y - 4, 24, 0xe8d8cc); if (e.k) X.onda(x, y - 50, 46, 200, 1, AZUL); sfx('dash', az(0.95, 1.1), 0.35); break;
      case 'frena': for (const q of [12, 26]) X.humo(x + e.k * q, y - 4, 18 + q * 0.4, 0xe8d8cc); if (!calma) sfx('resbala', az(1.35, 1.5), e.p === yo ? 0.22 : 0.1); break;
      case 'rueda': X.humo(x, y - 4, 28, 0xe8d8cc); sfx('dash', az(0.8, 0.9), 0.35); break;
      case 'posa': v.sq = 0.08; X.humo(x, y - 3, 14, 0xe8d8cc); break;
      case 'planta': v.sq = 0.12; X.grieta(x, y, 120, col); sfx('slam', 1.05, 0.7); this.sacude(6); break;
      case 'tecnica': X.onda(x, y - 20, 70, 220, 0.6, AZUL); sfx('parry', 1.2, 0.6); if (e.p === yo) this.rotulo(x, y - 110, '¡BIEN CAÍDO!', '#8fdcff'); break;
      case 'cae': v.sq = 0.1; X.humo(x - 18, y - 4, 32, 0xe8d8cc); X.humo(x + 18, y - 4, 32, 0xe8d8cc); sfx('slam', 1.25, 0.5); this.sacude(3); break;
      case 'rebota': X.grieta(x, y, 160, cde); sfx('slam', 1, 0.8); this.sacude(8); break;
      case 'muro': X.onda(x, y, 110, 260, 1.7, cde); X.explota(x, y, 46, cde); sfx('arena-cascotes', az(0.94, 1.06), 0.9); this.sacude(9); break;
      case 'cuelga': X.humo(x, y, 18, 0xe8d8cc); sfx('block', 1.5, 0.35); break;
      case 'carga': X.destello(v.x, v.y - 60, 90, NARANJA); sfx('hyper', 1.5, 0.35); break;
      case 'da': this.pegado(e, x, y); break;
      case 'cubre': { const r = this.v[e.q]; X.onda(x, y, 34 + e.g * 10, 200, 1, AZUL); X.estrella(x, y, 40 + e.g * 14, AZUL); r.sq = 0.06; sfx('block', az(0.92, 1.08) - e.g * 0.06, 0.7); this.sacude(1 + e.g); break; }
      case 'parada': X.onda(x, y, 80, 260, 1, AZUL); X.destello(x, y, 170, AZUL); this.rotulo(x, y - 60, '¡PARADO!', '#8fdcff'); sfx('parry', 1, e.p === yo || e.q === yo ? 1 : 0.4); this.sacude(4); if (e.p === yo) vibra(40, 0.6); break;
      case 'rota': X.golpe(x, y, 1, 2, AZUL); this.rotulo(x, y - 60, '¡GUARDIA ROTA!', '#8fdcff'); sfx('crash'); break;
      case 'aguanta': X.onda(x, y, 60, 220, 1, col); this.rotulo(x, y - 60, '¡NI SE INMUTA!', '#ffe08a'); sfx('block', 0.7); break;
      case 'tira': sfx('throw', e.k in COSAS ? 0.8 : 1, 0.8); X.destello(v.x + v.face * 30, v.y - 58, 90, col); break;
      case 'clava': X.humo(x, y - 4, 24, 0xe8d8cc); sfx('slam', 1.4, 0.35); break;
      case 'recoge': X.destello(v.x, v.y - 40, 70, col); sfx('check', 1.2, 0.4); break;
      case 'trago': X.destello(v.x, v.y - 80, 120, col); this.rotulo(v.x, v.y - 116, v.id === 'charles' ? '¡ACELERADO!' : v.prov ? '¡LA CUENTA BAJA 20 €!' : v.id === 'tono' ? '¡JUGUETES DOBLES!' : TRAGOS[v.id] || '¡LA CUENTA BAJA 20 €!', hex(col[1])); sfx('drink'); break;
      case 'coge': if (COSAS[e.k].usa) { sfx('check', 1.3, 0.5); if (e.p === yo && !this.sabe) { this.sabe = 1; this.rotulo(x, y - 150, '¡GOLPEA PARA TIRARLO!', '#fff6e0'); } } else { const B = BEBE[e.k]; X.destello(x, y - 60, 120, BIRRA); this.rotulo(x, y - 120, B[e.n * 2], B[e.n * 2 + 1]); sfx(e.k === 'bocata' ? 'eat' : 'drink'); } break;
      case 'aviso': this.bar.aviso(e.k, Math.sign(x)); if (e.k === 'barril') { this.rotulo(x * 0.92, y - 20, '¡BARRIL!', '#ff8a6a'); sfx('block', 0.6, 0.6); } else if (s.fase === 'lucha') { this.ui.big('¡LA NORIA SE ACELERA!', 900); sfx('arena-sirena', 1, 0.6); } break;
      case 'suelta': X.humo(x, y, 30, 0xe8d8cc); sfx('barril', 0.9, 0.7); break;
      case 'devuelve': X.golpe(x, y, 1, 2, col); this.rotulo(x, y - 60, '¡DEVUELTO!', '#ffe08a'); sfx('barril', 1.15, 0.8); sfx('parry', 0.8, 0.6); this.sacude(5); if (e.p === yo) vibra(40, 0.6); break;
      case 'llega': sfx('ui', 0.8, 0.6); break;
      case 'rompe': this.rompe(e, x, y); break;
      case 'resbala': X.humo(x, y - 6, 34, 0xffe88a); this.rotulo(x, y - 80, '¡RESBALÓN!', '#ffe04a'); sfx('resbala', az(0.95, 1.1), 0.6); this.son.grita(0.5); this.sacude(3); break;
      case 'cine': this.empiezaCine(v); break;
      case 'acto': this.acto(v, this.v[e.q], e.n); break;
      case 'finacto': if (this.cine) this.cine.fin(); else this.sueltaDobles(); break;
      case 'falla': X.haz(v.x + v.face * 30, v.y - 54, v.face, 300, 56, 420, X.s); sfx('beam'); this.rotulo(this.v[e.q].x, this.v[e.q].y - 118, '¡CUBIERTO!', '#8fdcff'); break;
      case 'ko': this.alVacio(e, x, y); break;
      case 'nace': X.destello(x, y - 40, 200, col); sfx('check', 0.8, 0.5); break;
      case 'tiempo': this.ui.big('¡TIEMPO!', 1300); sfx('down'); break;
      case 'final': X.ui.blanco(220, 0xffffff, 0.8); this.sacude(12); sfx('ko'); if (e.p >= 0) this.time.delayedCall(250, () => !this.dead && this.ui.big('K.O.', 1300)); break;
      case 'gana': this.ui.big(s.eqs ? s.a[Math.max(0, yo)].eq === s.a[e.p].eq && yo >= 0 ? '¡GANÁIS VOSOTROS!' : `¡GANA EL EQUIPO ${EQUIPOS[s.a[e.p].eq].nom}!` : v.nom === 'Tú' ? '¡GANAS TÚ!' : `¡GANA ${v.nom.toUpperCase()}!`, s.a.length > 2 ? 1400 : 2200); this.callan = this.time.now + 1300; X.destello(v.x, v.y - 60, 220, col); this.fin = { v, k: 0 }; sfx('win'); this.son.aplaude(); this.fiesta(v, col); this.bar.gana(); break;
      case 'fin': if (input.control !== 'tactil') setTimeout(() => { const b = document.querySelector('[data-k="otra"]'); if (b && document.activeElement === document.body) b.focus({ preventScroll: true }); }, 2600); break; // con teclado, Intro es la revancha
      case 'jalea': this.jalea(v, this.v[e.q], e.k); break;
      case 'remate': { const b = this.ui.hudEl?.querySelector('.big'); if (b && b.textContent !== 'K.O.') { b.classList.remove('go'); b.textContent = ''; } // sin texto: lo que lo escondía era el final de la animación
      } X.sombra(x, 0, 70, 700); sfx('hyper', 0.7, 0.6); break;
      case 'tarde': this.ui.big('SE TE CALENTÓ LA CERVEZA', 1500); sfx('down'); break;
      case 'adios': this.estalla(x, y, v, 1); break;
      case 'presta': { const q = this.v[e.q]; this.ui.big(e.q === yo ? `¡${v.nom.toUpperCase()} TE PRESTA UNA VIDA!` : `¡${q.nom.toUpperCase()} VUELVE!`, 1300); this.ui.feed(e.q === yo ? `${v.nom} te presta una vida` : e.p === yo ? `Le prestas una vida a ${q.nom}` : `${v.nom} le presta una vida a ${q.nom}`); sfx('check', 0.9); break; }
      case 'bota': X.humo(x, y - 4, 16, 0xe8d8cc); sfx(MAT[e.k] || 'madera', az(1.25, 1.4), 0.3); break;
      case 'pisa': X.golpe(x, y - 10, 1, 1, col); sfx('hit', 1.4, 0.6); break;
      default: this.extra?.suceso(e, v, x, y);
    }
    if (e.p === yo && firme) this.oyeN++;
  }
  // Los que han perdido jalean: abucheo con algo volando hacia el que baila, «¡otra!» o unos pasos
  jalea(v, g, k) {
    const D = [['¡BUUU!', '¡TONGO!', '¡FUERA!'], ['¡OTRA, OTRA!', '¡REVANCHA!'], ['¡TEMAZO!', '¡OLÉ!']][k - 1]; const G = this.gritos = (this.gritos || []).filter(q => this.time.now - q[1] < 900); /* dos gritos seguidos en el mismo sitio se tapaban */ if (this.callan && this.time.now > this.callan && !G.some(q => Math.abs(q[0] - v.x) < 130) && G.push([v.x, this.time.now])) this.rotulo(v.x, v.y - 122, D[Math.floor(Math.random() * D.length)], ['#ff9a7a', '#ffe08a', '#8fdcff'][k - 1]); if (k !== 1) { sfx(k === 2 ? 'jump' : 'check', az(0.9, 1.2), 0.5); return; }
    sfx('dash', az(1.1, 1.3), 0.4); const o = this.X.obj('cosa_bocata', v.x, v.y - 70, 20).setDepth(31), x0 = v.x, y0 = v.y - 70; this.tweens.addCounter({ from: 0, to: 1, duration: 420, onUpdate: t => { const q = t.getValue(); o.setPosition(lerp(x0, g.x, q), lerp(y0, g.y - 74, q) - Math.sin(q * Math.PI) * 46); o.rotation += 0.3; }, onComplete: () => { this.X.pixeles(o.x, o.y, 8, [0xf0c070, 0xd8331f, 0x7ac04a]); sfx('hit', 1.5, 0.4); o.destroy(); } });
  }
  pegado(e, x, y) {
    const X = this.X, r = this.v[e.q], v = this.v[e.p], col = v ? PODERES[v.id].c : NARANJA, n = Math.min(3, e.u ? 3 : e.g), mio = e.p === this.ses.lado, ami = e.q === this.ses.lado, cerca = mio || ami || this.v.length < 3; r.luz = 0.045 + n * 0.012; r.bajo = r.y - y < 42; r.donde = r.y - y < 72 ? 'danobarriga' : 'danocara'; r.sq = -0.05; X.e = col;
    this.bar.sacude(n / 3, x); this.chispa(x, y, e.f, n, col); this.son.golpe(this.ses.s, e, n, cerca ? 1 : 0.5);
    this.sacude((1.5 + n * 3.2) * (cerca ? 1 : 0.5)); if (e.c && cerca && !this.fie) this.rotulo(x, y - 64, '¡PILLADO!', '#ff8a6a'); if (e.a) this.rotulo(x, y - 64, '¡AGARRE!', '#ffe08a'); if (e.u && !this.cine) { X.onda(x, y, 120, 320, 1, col); if (cerca) this.golpeZ = 0.05; }
    this.salidas?.golpe(e, r, col, cerca);
    if (mio && e.n > 1) this.cuentaGolpes(e.n, col); if (ami) vibra(25 + n * 20, 0.3 + n * 0.2); else if (mio) vibra(10 + n * 8, 0.15 + n * 0.1);
  }
  rompe(e, x, y) {
    const X = this.X; if (e.k === 'sorpresa') { X.pixeles(x, y - 20, 22, [0xff5a7a, 0xffd040, 0x5ad0ff, 0x8aff6a]); X.estrella(x, y - 20, 90, NARANJA); this.rotulo(x, y - 60, '¡SORPRESA!', '#ffd45a'); this.son.rompe(e.k); return; }
    if (e.k === 'jamon' || e.k === 'taburete') { X.estrella(x, y - 16, 80, NARANJA); for (let i = 0; i < 4; i++) X.trozo(e.k === 'jamon' ? 'cosa_jamon' : 'cosa_tabla', x, y - 18, 12); this.son.rompe(e.k); return; }
    const vino = e.k === 'vino' || e.k === 'botella', C = vino ? VINO : BIRRA, h = X.dibujo('salpica', x, y - 14, C, 31).setScale(vino ? 0.62 : 0.5); h.last.once('animationcomplete', () => h.destroy()); X.onda(x, y - 12, vino ? 78 : 56, 260, 1, C); X.pixeles(x, y - 16, 10, C);
    if (e.k !== 'botella') for (let i = 0; i < 4; i++) X.trozo('cosa_tabla', x, y - 18, 11); if (e.k === 'vino') for (let i = 0; i < 2; i++) X.trozo('cosa_botella', x, y - 24, 22); this.son.rompe(e.k); sfx('drink', 1.3, 0.4); this.sacude(6);
  }
  // Alguien sale por el borde de la pantalla: estallido donde ha salido, dentro de lo que se ve
  estalla(x, y, v, ult) {
    const X = this.X, V = this.cameras.main.worldView, col = PODERES[v.id].c, abajo = y > 300, arriba = y < -500, cx = lim(x, V.x + 30, V.right - 30), cy = lim(y, V.y + 40, V.bottom - 20);
    if (abajo) X.columna(cx, cy, Math.min(420, V.height * 0.7), 90, 620, col); else if (!arriba) X.haz(cx, cy, x > 0 ? -1 : 1, Math.min(460, V.width * 0.5), 110, 520, col); X.explota(cx, cy, 110, col); X.destello(cx, cy, 300, col); X.onda(cx, cy, 170, 380, 1, col);
    this.son.fuera(abajo, ult); this.sacude(13);
  }
  alVacio(e, x, y) {
    const v = this.v[e.p]; if (!this.aparte) this.salidas?.paga(x, y); if (!this.aparte) { this.estalla(x, y, e.by >= 0 ? this.v[e.by] : v, e.l === 0); this.bar.caido(x); } if (e.p === this.ses.lado) vibra(200, 1);
    const q = this.v[e.by]; const yo = this.ses.lado; this.ui.feed(e.p === yo ? (q ? `${q.nom} te manda a la calle` : 'Te caes tú solo') : e.by === yo ? `Mandas a ${v.nom} a la calle` : q ? `${q.nom} manda a ${v.nom} a la calle` : `${v.nom} se cae solo`); if (e.l === 0 && this.v.length > 2) this.time.delayedCall(200, () => !this.dead && this.ses?.s.fase === 'lucha' && this.ui.big(e.p === yo ? '¡HAS PAGADO!' : `${v.nom.toUpperCase()} HA PAGADO`, 1100));
    this.ui.gesto?.(this.orden[e.p], 'hit');
  }
  // Serpentinas mientras baila el que gana
  fiesta(v, col) { for (let i = 0; i < 7; i++) this.time.delayedCall(i * 430, () => { if (this.dead) return; const x = v.x + az(-90, 90); this.X.pixeles(x, v.y - az(120, 180), 12, [0xff5a7a, 0xffd040, 0x5ad0ff, 0x8aff6a, col[1]]); this.X.onda(v.x, v.y - 2, 70, 300, 0.25, col); }); }

  // ---------- Súper ----------
  // Con más de dos en el tejado el súper no para la pelea. Quien lo da y quien lo recibe no pueden moverse: en su pantalla se ve como en el duelo,
  // con retrato, fondo y cámara encima. Los demás siguen peleando y ven una franja con la cara y el nombre
  mia(...L) { return this.ses.lado >= 0 && L.some(v => v?.i === this.ses.lado) && !calma; }
  empiezaCine(v) {
    if (this.v.length < 3) { super.empiezaCine(v); return; } const X = this.X; this.cine?.fin(); X.colores(v.id); X.aura(v, X.s, 0, 1.4); X.destello(v.x, v.y - 58, 340, X.s); sfx('hyper'); this.sacude(6); if (this.mia(v)) X.t(60).then(() => { if (!this.dead && this.cine === o) X.ui.retrato(v.id, X.s, v.face, 430); }); else this.franja(v);
    const o = { v, t: 0, k: 0, paso: dt => { o.t += dt; const s = this.ses.s, f = s.a[v.i]; if (!o.ya && o.t > 0.25 && !s.acto && !(f.e === 'golpe' && f.m === 'super')) o.fin(); o.k = lim(o.k + dt * (o.par ? 5 : -6), 0, 1); if (o.t > 5) o.fin(); }, fin: () => { X.auras.forEach(q => X.apaga(q)); X.gris(false); if (o.par) { X.fondo(false); if (X.fuera) for (const q of X.fuera.t) { this.tweens.killTweensOf(q); q.destroy(); } X.fuera = null; X.ui.blanco(120, 0xffffff, 0.35); /* corte limpio: al apagarse poco a poco, con la cámara alejándose, se veía el fondo a trozos */ X.enActo = false; this.aparte = false; o.par = null; } if (!o.va) X.e = X.c; o.ya = true; this.sueltaDobles(); if (this.cine === o) this.cine = null; } }; this.cine = o;
  }
  async acto(a, b, n0) {
    const X = this.X, solo = this.v.length > 2; if (this.cine?.v !== a) this.empiezaCine(a); const o = this.cine; o.ya = o.va = true; X.gris(false); X.colores(a.id); X.e = X.s; X.enActo = !solo; X.n = n0 || 0; X.auras.forEach(q => X.apaga(q)); if (!solo) { X.fondo(true); X.ui.blanco(160, 0xffffff, 0.7); this.otros(false, a, b); }
    const dentro = solo && this.mia(a, b); if (solo && !dentro) X.gris = () => {}; // quien sigue peleando no se queda a oscuras
    if (dentro) { o.par = [a, b]; X.fondo(true); X.ui.blanco(140, 0xffffff, 0.6); this.otros(false, a, b); this.aparte = true; }
    if (solo) this.prisa(ACTO_VIVO); // el motor también cuenta más deprisa: los dos relojes van a la par
    a.suelto = b.suelto = true; b.y = a.y; a.face = Math.sign(b.x - a.x) || a.face; b.face = -a.face; b.clip('dano', 9e5); let fin = false; const d = a.face;
    try { await PODERES[a.id].acto(X, a, b, n => { if (this.dead || fin) return; X.n++; b.luz = 0.06; b.clip('dano', 420); sfx(n === 3 ? 'boom' : 'hit', az(0.9, 1.1)); if (n === 3) { fin = true; sfx('slam'); } this.sacude(n === 3 ? 14 : 5); this.chispa(b.x + az(-10, 10), b.y - 38 - Math.random() * 28, d, n, X.s); if (a.i === this.ses.lado || !solo) this.cuentaGolpes(X.n, X.s); if (n !== 3) b.x += d * 3; }); }
    catch (err) { if (!this.dead) console.warn('acto', err); } finally { o.va = false; delete X.gris; if (solo && !this.dead) this.prisa(1); if (!this.dead) { X.e = X.c; if (this.cine === o) o.fin(); } }
  }
  // Franja de quien suelta el súper, para los que siguen peleando: arriba, sin tapar el tejado
  franja(v) {
    const U = this.X.ui, W = U.scale.width, H = U.scale.height, alto = H > W, h = H * (alto ? 0.075 : 0.15), y = H * (alto ? 0.29 : H < 450 ? 0.27 : 0.215), d = v.x > this.cam.x ? 1 : -1, w = Math.min(W * (alto ? 0.8 : 0.36), h * 6.4), C = U.add.container(d > 0 ? W + w : -w, y), S = this.X.s, k = h * 0.35;
    const g = U.add.graphics().fillStyle(0x12060a).fillPoints([[-w / 2 - 6, -h / 2 - 5], [w / 2 + k + 6, -h / 2 - 5], [w / 2 + 6, h / 2 + 5], [-w / 2 - k - 6, h / 2 + 5]].map(([x, y]) => ({ x, y })), true).fillStyle(S[0]).fillPoints([[-w / 2, -h / 2], [w / 2 + k, -h / 2], [w / 2, h / 2], [-w / 2 - k, h / 2]].map(([x, y]) => ({ x, y })), true).fillStyle(S[1], 0.5).fillRect(-w / 2 - k * 0.5, h * 0.18, w + k * 0.4, h * 0.14);
    const r = U.add.image(-w * 0.36, h / 2, `r_${v.id}`).setOrigin(0.5, 1), t = U.txt(w * 0.13, 0, PODERES[v.id].n, h * 0.52, '#fff', '#fff0c8'); r.setScale(h * 1.25 / r.height); t.setScale(Math.min(1, w * 0.66 / t.width)); C.add([g, r, t]); this.fr?.destroy(); this.fr = C;
    U.tweens.add({ targets: C, x: d > 0 ? W - w / 2 - k - W * (alto ? 0.04 : 0.17) : w / 2 + k + W * 0.03, duration: 170, ease: 'Expo.out' }); U.tweens.add({ targets: C, x: d > 0 ? W + w : -w, delay: 1050, duration: 170, ease: 'Quad.in', onComplete: () => { if (this.fr === C) this.fr = null; C.destroy(); } });
  }
  prisa(v) { this.time.timeScale = this.tweens.timeScale = v; }
  otros(on, a, b) { for (const v of this.v) if (v !== a && v !== b) v.apagado = !on; }
  sueltaDobles(menos) { super.sueltaDobles(menos); this.otros(true); }

  // Las cuentas se apartan mientras manda el rótulo
  tapa(si) { if (this.tapado === si) return; const e = this.ui.hudEl.querySelector('.cuentas'); if (e) { this.tapado = si; e.style.opacity = si ? 0 : ''; const q = this.ui.hudEl.querySelector('.feed'); if (q) q.style.opacity = si ? 0 : ''; } }
  // ---------- CABROTITI: la misma escena del duelo, con el último en caer ----------
  remate(s) {
    const c = s.acto?.c, hay = s.fase === 'remate' && !c && s.a[s.reo].e === 'mareo', mio = this.ses.lado >= 0 && s.a[this.ses.lado].eq === s.a[Math.max(0, s.gana)].eq && s.a[this.ses.lado].e !== 'fuera';
    if (hay && !this.cuenta) { this.fin = null; const C = new Cabrotiti(this.X, { son: sfx }); this.cuenta = C.cuenta(mio ? '¡HAZLE UN…' : `${this.v[s.gana].nom.toUpperCase()} PREPARA SU…`, mio ? input.control === 'tactil' ? 'PULSA ESPECIAL' : `PULSA ${tecla('poder')} (ESPECIAL)` : s.a.length > 2 && this.ses.lado >= 0 && vivo(s.a[this.ses.lado]) && this.ses.lado !== s.reo ? `GOLPE: ABUCHEAR · SALTO: PEDIR OTRA${innerHeight > innerWidth ? '\n' : ' · '}ESPECIAL: BAILAR` : ''); this.cuenta.de = remateDe(s) - s.ft; } else if (!hay && this.cuenta) { this.cuenta.fin(); this.cuenta = null; } this.cuenta?.pon(Math.max(0, Math.min(1, (remateDe(s) - s.ft) / this.cuenta.de))); this.tapa(!!(this.cuenta || c));
    if (c && !this.escena) { const a = this.v[s.acto.p], b = this.v[s.acto.q]; for (const v of [a, b]) { v.salta(s.a[v.i]); v.x = v.b.x; v.y = 0; } this.remata(a, b); } else if (!c && this.escena) this.acabaRemate();
  }

  // ---------- Lo que vuela y lo que cae ----------
  dibujaTiros(s, k, dt) {
    const hay = new Set(); for (const p of s.pr) {
      if (p.k === 'humo') continue; hay.add(p.id); let o = this.tiros.get(p.id); const pro = provisional(p.c), [t, h] = pro ? [PODERES[p.c].tiro, 34] : TIRO[p.k], x = p.x / 100, y = -p.y / 100; if (!o) { o = { i: this.X.obj(t, x, y, h), n: s.n, k: pro ? 'x' : p.k, d: Math.sign(p.vx) }; o.i.setDepth(21); this.tiros.set(p.id, o); }
      const q = p.q || p.hs ? 0 : k - 1; o.i.setPosition(x + p.vx / 100 * q, y + (p.q ? 0 : -p.vy / 100 * q)).setDepth(p.q ? 18 : 21); if (o.k === 'pausa') o.i.setScale(h / o.i.height * (1 + Math.sin(this.now * 18) * 0.08)); else if (!p.q) o.i.rotation += p.vx / 100 * dt * 1.6; else o.i.rotation = 0;
      if (!pro) { if (p.k === 'coche') o.i.setFlipX(p.vx < 0).setRotation(Math.sin(this.now * 34) * 0.05); else if (p.k === 'bloques' && p.q) o.i.setVisible(p.t < tiroDe(p).vida - 90 || p.t % 12 < 7); this.extra?.tiro(p, o, s); }
      if (p.on && !calma && s.n - (o.e || 0) > 2) { o.e = s.n; this.sombraDe(o.i, PODERES[p.c].c[1]); }
    }
    for (const [id, o] of this.tiros) if (!hay.has(id)) { if (o.k === 'lata') { sfx('drink', 1.4, 0.5); this.X.rompeLata(o.i.x, o.i.y, o.d, o.i.y + 40); } if (o.k === 'patito' || o.k === 'coche') this.X.trozo(TIRO[o.k][0], o.i.x, o.i.y, TIRO[o.k][1]); if (o.k !== 'x') this.extra?.adios(o); o.i.destroy(); this.tiros.delete(id); }
  }
  sombraDe(i, c) { const g = this.add.image(i.x, i.y, i.texture.key).setScale(i.scaleX).setRotation(i.rotation).setTintFill(c).setAlpha(0.5).setDepth(19); this.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() }); }
  dibujaCosas(s, k, dt) {
    const hay = new Set(); for (const p of s.ob) {
      hay.add(p.id); let o = this.cosas.get(p.id); const [t, h, mano] = COSA[p.k]; if (!o) { o = { i: this.X.obj(t, p.x / 100, -p.y / 100, h), a: 0 }; if (p.pa) sfx('arena-tela', az(0.95, 1.08), 0.5); if (p.pa) o.pa = this.add.image(0, 0, 'o_para').setScale(0.55).setDepth(20.9); this.cosas.set(p.id, o); }
      if (o.pa && !p.pa) { const q = o.pa; o.pa = null; this.tweens.add({ targets: q, alpha: 0, scaleY: 0.1, y: q.y + 46, duration: 260, onComplete: () => q.destroy() }); }
      if (p.k === 'platano' && p.on && p.q && !o.piel) { o.piel = 1; o.i.setScale(20 / this.textures.get('o_cosa_cascara').source[0].height); }
      const K = `o_${o.piel ? 'cosa_cascara' : t}`; if (o.i.texture.key !== K) o.i.setTexture(K); // sin contorno (Rodrigo, 31-12-2026): se distinguen por la luz de detrás, el bote y la estela
      if (p.p >= 0) { o.luz?.setVisible(false); if (o.e0) o.i.setScale(o.e0); const v = this.v[p.p], f = s.a[p.p], I = v.im, z = o.alza = lerp(o.alza || 0, v.pa && !mano ? 1 : 0, 1 - Math.exp(-dt * 40)), B = brazos(v, h, f.e === 'anda' || f.e === 'corre'), u = o.cog = lerp(o.cog || 0, 1, 1 - Math.exp(-dt * 26)); v.carga = mano ? 0 : z * h; o.a = 0;
        // Pegado al cuerpo; lo grande sube sobre las palmas, que vienen medidas en cada dibujo, solo al tirarlo
        if (v.pa) { const X = v.pa[0] * I.scaleX, Y = v.pa[1] * I.scaleY, c = Math.cos(I.rotation), q = Math.sin(I.rotation); o.pal = [(I.x + X * c - Y * q - v.x) * v.face, I.y + X * q + Y * c - v.y]; } const P = o.pal || B;
        o.i.setPosition(v.x + v.face * lerp(lerp(30, B[0], u), P[0], z), v.y + lerp(lerp(-h / 2, B[1], u), P[1] - h / 2 + 3, z)).setRotation(mano ? -0.4 * v.face : 0).setDepth(v.im.depth + (z > 0.4 ? 0.3 : -0.04)).setVisible(!v.fuera); continue; }
      const f = p.q && !(p.on && p.k === 'barril') ? 0 : k - 1, alto = o.piel ? 9 : h / 2, x = p.x / 100 + p.vx / 100 * f, y = -p.y / 100 - p.vy / 100 * (p.q ? 0 : f) - alto; if (p.on && !o.piel) o.a += p.vx / 100 * dt * 60 / (h / 2) * (p.k === 'barril' ? 1 : 0.4); else if (p.pa) o.a = Math.sin(this.now * 2.4) * 0.16; else o.a = 0; o.alza = 0;
      const quedan = (s.fi ? 240 : 900) - p.t, coge = p.q && !p.on, bote = coge && !calma ? Math.abs(Math.sin(this.now * 4 + p.id)) * 9 : 0, G = coge ? Math.min(1.35, Math.max(1, this.leer || 1)) : 1; o.e0 ||= o.i.scaleX; if (!o.piel) o.i.setScale(o.e0 * G); /* lo que se coge bota, brilla y, si la cámara está lejos, crece un poco */ o.luz ||= this.add.image(0, 0, 'e_luz').setTint(0xffd23a).setBlendMode(1).setDepth(16.8); o.luz.setVisible(coge || !!p.on).setTint(p.on ? 0xff4a28 : 0xffd23a).setPosition(x, p.on && !p.q ? y : y + alto - 14).setScale(Math.max(h, 46) / 64 * G).setAlpha(calma ? 0.5 : 0.45 + 0.2 * Math.sin(this.now * 5 + p.id)); o.i.setPosition(x, y - bote - alto * (G - 1)).setRotation(o.a).setDepth(o.piel ? 18 : 21).setVisible(!(p.q && !p.on && quedan < 150 && Math.floor(quedan / 8) % 2)); o.pa?.setPosition(x - Math.sin(o.a) * 40, y - h / 2 - 30).setRotation(o.a);
      if (p.on && !p.q && !calma && s.n - (o.e || 0) > 2) { o.e = s.n; this.sombraDe(o.i, 0xff8a4a); } if (p.on && p.q && p.k === 'barril' && s.n - (o.e || 0) > 7) { o.e = s.n; this.X.humo(x, y + alto - 3, 16, 0xe8d8cc); }
    }
    for (const [id, o] of this.cosas) if (!hay.has(id)) { o.i.destroy(); o.pa?.destroy(); o.luz?.destroy(); this.cosas.delete(id); }
  }

  // ---------- Cámara: caben todos los que siguen en pie ----------
  // El lienzo ha cambiado de puntos a mitad de fotograma: se vuelve a encuadrar antes de pintar
  encuadra() { const m = this.enc, c = this.cameras?.main; if (m && c) { c.setZoom(m.e / this.game.scale.zoom).centerOn(m.x, m.y); c.preRender(); } }
  // Al final, con más de dos: el centro y el ancho en que caben quien gana y todos los que miran. Quien ha salido volando lejos no cuenta
  corro(s, g) { let a = g.x, b = g.x; for (const v of this.v) { const f = s.a[v.i]; if (f.ido || f.e === 'fuera' || f.e === 'ko' || Math.abs(v.x - g.x) > 440) continue; a = Math.min(a, v.x); b = Math.max(b, v.x); } const d = input.control === 'tactil' && this.scale.width > this.scale.height ? 110 : 0; return [(a + b + d) / 2, b - a + 150 + d]; } // tumbado, a la derecha están los botones
  camara(s, dt) {
    const c = this.cameras.main, W = c.width, H = c.height, alto = H > W * 1.1, dedo = input.control === 'tactil', F = ESCENARIOS[s.esc].fuera; let a = 1e9, b = -1e9, t = 1e9, u = -1e9;
    this.v.forEach((v, i) => { const f = s.a[i]; if (f.e === 'fuera' || f.e === 'ko') return; const x = lim(v.x, -F.x + 90, F.x - 90), y = lim(v.y, -F.arriba + 60, 300); a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y - 100); u = Math.max(u, y); }); if (a > b) { a = b = 0; t = -100; u = 0; } if (alto && s.vv && s.esc === 'bodega') { const q = -s.vv.d * (ESCENARIOS.bodega.x + 40); a = Math.min(a, q); b = Math.max(b, q); } // de pie, el caño del vino también tiene que verse
    // Cuantos más quedan, más escenario se ve y más pequeños salen: con 2, como siempre; con 5, un 40 % más de ancho
    const lejos = 1 + 0.135 * lim(s.a.filter(f => f.vi > 0 && !f.ido).length - 2, 0, 3);
    u = Math.max(u, Math.min(0, t + 260)); const fie = this.fie && ['intro', 'lucha', 'corte'].includes(s.fase), todo = fie ? this.fie.ancho(s, alto) : 0; if (todo) { a = -todo; b = todo; u = Math.max(u, 0); } else if (fie && dedo && !alto) b += 160; /* tumbado: nadie detrás de los botones de la derecha, ni al caer con la cuenta encima */ // en la fiesta el suelo va por encima de los botones, y hay pruebas que se ven enteras
    const gran = ESCENARIOS[s.esc].grande, arriba = dedo ? 80 : gran ? 150 : 105, pie = alto ? 0.36 : dedo ? (fie ? 0.2 : 0.1) : 0.17, margen = dedo ? 40 : 50; let z = Math.min(W / Math.max((alto ? 480 : dedo ? 860 : 1040) * lejos, b - a + (todo ? (alto ? 0 : dedo ? 290 : 90) : alto ? 230 : 420)), H / Math.max((alto ? 760 : dedo ? 480 : 570) * lejos, (u - t + arriba + margen) / (1 - pie))); if (alto) z = Math.max(z, W / (todo ? Math.max(970, todo * 2 + 16) : gran ? 940 : 1080));
    if (this.cam.e) this.cam.z = this.cam.e / this.game.scale.zoom; // la nitidez automática cambia los puntos del lienzo, no el encuadre
    const q = 1 - Math.exp(-dt * (z < this.cam.z ? 6 : 2.2)); this.cam.z = this.cam.z ? lerp(this.cam.z, z, q) : z; z = this.cam.z; this.cam.e = z * this.game.scale.zoom; let vh = H / z; const hondo = Math.max(415, alto ? vh * 0.36 : 0); /* de pie, el suelo siempre por encima de los botones */ let x = (a + b) / 2 + (dedo && !alto ? W * (todo ? 0.068 : 0.05) / z : 0), y = u + margen + vh * pie - vh / 2; y = Math.min(y, (t - arriba + u + margen + vh * pie) / 2 + vh); y = Math.min(y, hondo - vh / 2);
    // Con botones en pantalla, tu cabro no puede quedar debajo de ellos: a la derecha están los golpes y a la izquierda la palanca
    const mio = s.a[this.ses.lado]; if (dedo && !alto && !todo && mio && mio.e !== 'fuera' && mio.e !== 'ko') { const r = W / innerWidth, X0 = lim(this.v[this.ses.lado].x, -F.x + 90, F.x - 90), tope = W * 0.17 / z, der = X0 - (W / 2 - 215 * r) / z, izq = X0 + (W / 2 - 95 * r) / z, x0 = x; x = lim(Math.min(Math.max(x, der), izq), x0 - tope, x0 + tope); }
    // De pie, tu cabro nunca queda partido por un lado
    if (alto && !todo && mio && mio.e !== 'fuera' && mio.e !== 'ko') { const X0 = lim(this.v[this.ses.lado].x, -F.x + 90, F.x - 90), q = Math.max(0, W / 2 / z - 74); x = lim(x, X0 - q, X0 + q); }
    const m = this.cam.lista ? 1 - Math.exp(-dt * 5.5) : 1; this.cam.lista = 1; this.cam.x = lerp(this.cam.x, x, m); this.cam.y = Math.min(lerp(this.cam.y, y, m), hondo - vh / 2); x = this.cam.x; y = this.cam.y;
    const C = this.cine, G = this.fin; if (C?.par || C?.va && C.k > 0) {
      if (C.par) { const [p, q] = C.par; C.ojo = [(p.x + q.x) / 2, Math.min(-72, (p.y + q.y) / 2 - 72), Math.min(H / (alto ? 620 : 330), W / Math.max(alto ? 330 : 470, Math.abs(p.x - q.x) + 200))]; }
      if (C.ojo) { const e = C.k * C.k * (3 - 2 * C.k); z = lerp(z, Math.max(z, C.ojo[2]), e); x = lerp(x, C.ojo[0], e); y = lerp(y, C.ojo[1], e); }
    } else if (C?.k > 0 && !calma) { const g = Math.max(1, Math.min(2.2, H / z / 420)); z *= 1 + (g - 1) * C.k; x = lerp(x, C.v.x + C.v.face * 40, C.k * 0.92); y = lerp(y, C.v.y - 70, C.k * 0.92); }
    if (G) { G.k = lerp(G.k, 1, 1 - Math.exp(-dt * 4)); const [gx, ga] = s.a.length > 2 ? this.corro(s, G.v) : [G.v.x, 0]; G.x = G.x === undefined ? gx : lerp(G.x, gx, 1 - Math.exp(-dt * 6)); G.a = G.a ? lerp(G.a, ga, 1 - Math.exp(-dt * 6)) : ga; const g = Math.max(1, s.a.length > 2 ? Math.min(H / z / 400, W / z / Math.max(440, G.a)) : H / z / 400); z *= 1 + (g - 1) * G.k; x = lerp(x, G.x, G.k); y = lerp(y, G.v.y - (s.a.length > 2 ? 88 : 62), G.k); }
    const R = this.escena, fr = s.fase === 'remate' || R; this.enR = lerp(this.enR || 0, fr ? 1 : 0, 1 - Math.exp(-dt * 5)); if (this.enR > 0.01 && s.reo >= 0) { const p = this.v[s.gana], q = this.v[s.reo], [cx, ca] = R || s.a.length < 3 ? [(p.x + q.x) / 2, Math.abs(p.x - q.x) + 240] : this.corro(s, p), g = Math.min(H / (R && !alto ? 345 : 430), W / (R ? 430 : Math.max(430, ca))); if (fr) this.ojo = [cx, Math.min(p.y, 0) / 2 - 92]; const [ox, oy] = this.ojo; z = lerp(z, g, this.enR); x = lerp(x, ox, this.enR); y = lerp(y, oy, this.enR); }
    this.golpeZ *= Math.exp(-dt * 10); if (!calma) z *= 1 + this.golpeZ; vh = H / z; this.tiembla *= Math.exp(-dt * 11); const T = this.tiembla; this.bar.paso(dt, x, y, W / z, vh); c.setVisible(true).setRotation(this.suc?.mundo?.giro || 0).setZoom(z).centerOn(x + az(-0.5, 0.5) * T, y + az(-0.5, 0.5) * T); c.preRender(); this.enc = { x, y, e: z * this.game.scale.zoom };
    this.clarea(s, W, H, z, x, y, alto || dedo);
    // El nombre no crece con la cámara: siempre se lee igual
    const n = lim((this.v.length > 3 ? 1.1 : 0.9) / (z * this.game.scale.zoom), 0.6, 2); for (const v of this.v) v.tag?.setScale(n).setAlpha(this.cine?.k > 0 || G || R || this.cine?.v === v ? 0 : 1); if (G || R || s.fase === 'remate') for (const v of this.v) if (v !== G?.v && v.i !== s.gana && (v.i !== s.reo || G && !R) && Math.abs(v.x - x) > W / z / 2 - 62) for (const o of [v.im, v.som, v.aro, v.pre, v.ant, ...v.borde || []]) o?.setAlpha(0); // al celebrar de cerca, nadie a medias en el borde
    this.leer = lim(n * 1.05, 0.9, 1.7);
  }
  // Quien pelea en lo más alto no queda tapado: el reloj y el rótulo grande se aclaran mientras tenga a alguien detrás
  clarea(s, W, H, z, x, y, movil) {
    let r = 0, g = 0; if (s.fase === 'lucha') for (const v of this.v) { const f = s.a[v.i]; if (!v.im?.visible || f.e === 'fuera' || f.e === 'ko') continue; const px = Math.abs((v.x - x) * z / W), hi = (v.y - 95 - y) * z / H + 0.5, lo = (v.y - y) * z / H + 0.5; if (!movil && px < 0.06 && hi < 0.16 && lo > 0) r = 1; if (px < 0.32 && hi < 0.38 && lo > 0.17) g = 1; }
    if (r !== this.clR) { const e = this.ui.hudEl.querySelector('.posa'); if (e) { this.clR = r; e.style.filter = r ? 'opacity(.35)' : ''; } }
    if (g !== this.clG) { const e = this.ui.hudEl.querySelector('.big'); if (e) { this.clG = g; e.style.filter = g ? 'opacity(.45)' : ''; } }
  }
  // Sin vidas y con un compañero al que le sobran: se le puede pedir una
  fiado(s) {
    const f = s.a[this.ses.lado], q = s.eqs && f && s.fase === 'lucha' && f.e === 'fuera' && f.t > 50 && s.a.filter(r => r !== f && r.eq === f.eq && r.vi > 1).sort((a, b) => b.vi - a.vi || a.i - b.i)[0]; if (!q) { this.pide?.setVisible(false); return; }
    const U = this.X.ui, W = U.scale.width, H = U.scale.height, k = tecla('poder'), T = `${input.control === 'tactil' ? 'PULSA ESPECIAL' : `PULSA ${k}`}: ${this.v[q.i].nom.toUpperCase()} TE PRESTA UNA VIDA`; this.pide ||= U.txt(0, 0, T, 40); this.pide.setText(T).setVisible(true).setPosition(W / 2, H * 0.3); this.pide.setScale(Math.min(1, W * 0.86 / this.pide.width, H * 0.06 / this.pide.height * 1.4));
  }
  marcador(s) {
    const tapa = !!(this.cine || this.escena || s.acto || s.fase === 'remate' || s.fase === 'ko' || s.fase === 'fin'); if (tapa !== this.sinTeclas) { this.sinTeclas = tapa; for (const e of document.querySelectorAll('.chuleta,.facil .pista')) e.classList.toggle('tapa', tapa); } // las teclas no se pintan encima del súper
    if (!this.dado && s.fase === 'lucha') { this.dado = 1; this.time.delayedCall(950, () => document.querySelector('.chuleta')?.classList.add('ya')); } // las teclas salen cuando se va ¡A PELEAR!
    const p = s.a.map((f, i) => ({ id: this.orden[i], s: f.vi > 0 ? 0 : 2, u: { pct: s.fi ? f.deu : f.pc / 10, lives: s.fi ? 0 : f.vi, fi: s.fi ? (f.deu === Math.max(...s.a.map(q => q.deu)) && s.a.some(q => q.deu < f.deu) ? 2 : 1) : 0, tr: f.rap > 0 && s.fi?.de !== i ? Math.ceil(f.rap / 60) : 0 }, m: { 13: f.ki / 100 * KI_MAX / 100 } }));
    if (s.eqs) p.sort((a, b) => input.equipos.get(a.id) - input.equipos.get(b.id)); this.fiado(s);
    this.ui.hud({ p, v: { t: s.fi ? Math.ceil(quedan(s) / 60) : Math.ceil(s.reloj / 60), cd: s.fi && !quedan(s) ? -1 : 0 } }, input.yo, this.pid);
  }
}

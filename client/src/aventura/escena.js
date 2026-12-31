// La aventura en pantalla: cámara, golpes, sonido y marcador. Las reglas y el online están en shared/aventura.
import { libera } from '../memoria.js';
import { CHARACTERS } from '../../../shared/config.js';
import { CABROS, COPAS, ENEMIGOS, LEMAS, OBJETOS, cogible, etapa, zona } from '../../../shared/aventura/motor.js';
import { assets, face } from '../assets.js';
import { sfx, play } from '../audio.js';
import { input, readButtons, tecla, vibra } from '../input.js';
import { Espectaculo, PODERES, preload as cargaPoderes } from '../espectaculo.js';
import { ANIM } from '../lucha/anim.js';
import { TIROS } from '../lucha/nueve/index.js';
import { COMPAS, enCompas } from '../../../shared/lucha/propios.js';
import { ENCARGOS } from '../../../shared/aventura/retos.js';
import { COSAS } from '../../../shared/aventura/objetos.js';
import { MECHA } from '../../../shared/aventura/momentos.js';
import { AZOTEA, FRASES, TIROS_CALLE, caera } from '../../../shared/aventura/calle.js';
import { FRASES as BANDA } from '../../../shared/aventura/banda.js';
import { ALTO, chorro, rompe, vive } from '../agua.js';
import { LEJOS, Cabro, Suelto, capa, sellos, Bicho, POSES, JEFE, dibujado, cosa, pon, talla, giro, pie } from './vistas.js';
import { Mundo, SUELTO, GRANDE, preload as cargaMundo, CARAS } from './mundo.js';
import { Marca } from './marca.js';
import { MUNDOS } from './mundos.js';
import { apuntaPrueba, apuntaDoradas, deprueba } from './mapa.js';
import { cuantas } from '../../../shared/aventura/momentos.js';
import { cierra, cuenta } from './vinetas.js';
// El barril de la calle, sacado de la hoja para poder ponerle borde
const CRUZA = { toro: 2, ola: 2, auto: 6, monedaza: 1, coche: 6 }, dibujaCruce = (p, n) => (p.k === 'monedaza' ? 'monedaza' : p.k === 'auto' ? `auto${p.id % 4}${n}` : CRUZA[p.k] === 6 ? `${p.k}${p.m}${n}` : `${p.k === 'ola' ? 'olon' : p.k}${n}`), AVISA = { coche: '¡COCHE!', toro: '¡CARRETILLA!', ola: '¡OLA!', auto: '¡COCHE DE CHOQUE!', convoy: '¡EL EXPRESO!', expreso: '¡QUE VIENE EL TREN!', monedaza: '¡MONEDÓN!', carro: '¡CARRO!', bafle: '¡CUIDADO, BAFLES!', bolanieve: '¡BOLA DE NIEVE!', balonazo: '¡BALÓN GIGANTE!', contenedor: '¡CONTENEDOR!', cabina: '¡FUNICULAR SIN FRENO!' }, RUEDA = { bolanieve: [58, 62], balonazo: [66, 66] };

const Phaser = window.Phaser, TIC = 1 / 60, calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, lim = Phaser.Math.Clamp, az = (a, b) => a + Math.random() * (b - a), hex = c => `#${c.toString(16).padStart(6, '0')}`, AZUL = [0x1c4bff, 0x8fdcff, 0xffffff], ORO = [0xe07a0c, 0xffcd46, 0xfff6c8];
const GATOS = new Set(['naranja', 'negro', 'gordo']); // van de cara, sin dar vueltas
const ESTELA = new Set(['papel', 'regalo', 'llave', 'cubito', 'plato', 'alioli', 'lazo', 'disco', 'pez', 'multa', 'nota', 'tarjeta', 'calderilla', 'jarra', 'petardo', 'mecha', 'bola', 'corcho']); // lo que tiran los malos deja estela al volar
const TIRO = { pesa: ['rodrigo_pesa', 34], pausa: ['charles_pausa', 40], lata: ['rodrigo_lata', 30], patito: ['tono_patito', 36], bloques: ['tono_bloques', 34], notas: ['migue_notas', 34], zapa: ['migue_onda', 34] };
const NUBE = [[-66, -44, 88], [2, -66, 104], [66, -42, 92], [-32, -18, 58], [46, -16, 54]]; // las bolas del humo de Toño: las tres primeras, detrás de quien esté dentro
const RASTRO = { gancho: [-0.5, 90, 54, 30], pesazo: [0.35, 150, 66, 34], barrido: [0.12, 120, 14, 34], lanza: [-1.35, 140, 86, 24], aire3: [0.95, 130, 56, 28], balanceo: [-0.7, 160, 62, 34], arranque: [-1.35, 180, 92, 20], plomo: [1.25, 130, 40, 18], barrigazo: [0, 120, 48, 34], panzazo: [1.2, 130, 34, 8], panzaire: [1.2, 130, 34, 8], directo: [0, 120, 62, 36], patadagiro: [-0.5, 100, 92, 52], dosmanos: [0.9, 95, 52, 50], picado: [0.9, 80, 24, 26] };

export class EtapaScene extends Phaser.Scene {
  constructor() { super('etapa'); }
  init(d) { Object.assign(this, { net: d.net, pid: d.pid, levelId: d.level, ui: d.ui, room: d.room, ses: d.ses, lista: false, dead: false, E: etapa(d.level) }); }
  preload() {
    libera(this, 'etapas', this.levelId);
    if (window.__ARCHIVOS__) this.load.imageLoadType = 'HTMLImageElement';
    const gl = this.game.renderer.gl, cabe = gl ? gl.getParameter(gl.MAX_TEXTURE_SIZE) : 4096, hd = cabe >= 4096 && input.control !== 'tactil' && this.scale.height > 1000, L = (k, f) => this.textures.exists(k) || this.load.image(k, assets.url(f)), quien = this.quien = this.room().members.map(m => CHARACTERS[m.ch].id);
    for (const k of this.textures.getTextureKeys()) if (/^l_/.test(k) && !quien.some(id => k.startsWith(`l_${id}_`))) this.textures.remove(k); // las hojas de partidas anteriores se sueltan: en un móvil la memoria cuenta
    for (const id of quien) if (dibujado(id)) { for (let h = 0; h < ANIM[id].hojas; h++) L(`l_${id}_${h}`, `lucha/${id}${hd ? '-hd' : ''}-${h}.webp`); if (this.textures.exists(`r_${id}`) && !this.textures.get(`r_${id}`).lucha) this.textures.remove(`r_${id}`); L(`r_${id}`, `lucha/cara/${id}.webp`); } else for (const p of POSES) L(`p_${id}_${p}`, `characters/${id}/${p}.webp`);
    for (const z of this.E.zonas) if (z.jefe) for (const p of JEFE) L(`jefe_${z.jefe}_${p}`, `bosses/${z.jefe}/${p}.webp`); if (this.E.zonas.some(z => z.jefe === 'frigotron')) L('jefe_frigotron_hielo', 'bosses/frigotron/hielo.webp'); cargaMundo(this, this.E); cargaPoderes(this, [...new Set([...quien, 'rodrigo', 'charles'])], true); if (this.E.hondo && this.E.zonas.some(z => z.jefe === 'batidora') && !quien.some(q => q === 'migue' || q === 'sammy')) L('o_migue_notas', 'poderes/obj/migue_notas.webp'); // las notas del corro
  }
  create() {
    cierra();
    for (const id in ANIM) if (this.textures.exists(`r_${id}`)) this.textures.get(`r_${id}`).lucha = 1;
    sellos(this); this.mundo = new Mundo(this, this.E); this.X = new Espectaculo(this); { const X = this.X, G = X.golpe; X.golpe = (...a) => { const n = this.now, U = X.ult = (X.ult || []).filter(t => n - t < 0.22); U.push(n); const t = X.tam; X.tam = t * [1, 1, 0.75, 0.55][Math.min(3, U.length)]; try { return G.apply(X, a); } finally { X.tam = t; } }; } /* varios golpes a la vez: estallidos más pequeños, que se vea quién pelea */ this.X.ui.limpia(); this.X.combo0(); this.X.tam = 0.5; this.X.ui.subeCombo = true; /* de pie, sobre el consejo y el aviso de girar */ this.pista = null; this.marca?.quita(); this.marca = new Marca(this.ui, this.pid, this.levelId);
    Object.assign(this, { v: new Map(), bs: new Map(), tiros: new Map(), obs: new Map(), cosas: new Map(), cam: { x: 200, y: -90, z: 0, a: null, b: null }, acc: 0, now: 0, golpeZ: 0, tiembla: 0, hudT: 1, foco: null, lema: 0, zonaI: -1 });
    this.G = this.add.graphics().setDepth(27); this.S = this.add.graphics().setDepth(16.3); /* lo que se pinta en el suelo, bajo los pies */ input.pelea = true; input.weapon = 1; play([this.levelId, this.E.de, this.E.musica].filter(Boolean)); this.calienta(); this.cameras.main.setVisible(false).setBackgroundColor(MUNDOS[this.E.mundo].fondo);
    this.events.once('shutdown', () => { this.dead = true; this.lista = false; this.ses = null; this.marca?.quita(); this.marca = null; }); window.__etapa = this; this.cuenta = cuenta; this.lista = true;
  }
  calienta() { const L = this.textures.getTextureKeys().filter(k => /^([ero]_|av_|jefe_|p_|l_)/.test(k)).map(k => this.add.image(200, -100, k).setScale(0.02).setAlpha(0.004).setDepth(40)); this.time.delayedCall(500, () => L.forEach(i => i.destroy())); }

  // ---------- Tics ----------
  llega(m) { const S = this.ses; S.llega(m, this.pid); if (this.lista && S.s) this.situa(true); }
  // Cada muñeco a donde diga el motor. corrige: el servidor ha movido algo y se disimula deslizándolo
  situa(corrige) {
    const s = this.ses.s; for (const p of s.a) { let v = this.v.get(p.pid); if (!v || v.id !== p.c) { v?.quita(); if (!dibujado(p.c) && !this.textures.exists(`p_${p.c}_idle`)) { this.pide(p.c); continue; } if (dibujado(p.c) && !this.textures.exists(`l_${p.c}_0`)) { this.pide(p.c); continue; } v = new (dibujado(p.c) ? Cabro : Suelto)(this, this.v.size, p.c); v.pid = p.pid; v.salta(p); this.v.set(p.pid, v); } else if (Math.hypot(p.x / 100 - v.b.x, (-p.y + (p.ho || 0)) / 100 - v.b.y) > (corrige ? LEJOS : 120)) v.salta(p); else v.toma(p, corrige); }
    for (const [id, v] of this.v) if (!s.a.some(p => p.pid === id)) { v.quita(); this.v.delete(id); }
    for (const e of s.en) { const b = this.bs.get(e.id); if (!b) this.bs.set(e.id, new Bicho(this, e)); else b.toma(e, corrige); } for (const [id, b] of this.bs) if (!s.en.some(e => e.id === id)) { b.quita(); this.bs.delete(id); }
  }
  // Alguien ha entrado a mitad de etapa: se cargan sus dibujos sin parar la partida
  pide(id) { this.pidiendo ??= new Set(); if (this.pidiendo.has(id)) return; this.pidiendo.add(id); if (dibujado(id)) { for (let h = 0; h < ANIM[id].hojas; h++) this.load.image(`l_${id}_${h}`, assets.url(`lucha/${id}-${h}.webp`)); } else for (const p of POSES) this.load.image(`p_${id}_${p}`, assets.url(`characters/${id}/${p}.webp`)); cargaPoderes(this, [id]); this.load.once('complete', () => this.pidiendo.delete(id)); this.load.start(); }
  yo(s = this.ses?.s) { return s && (s.a.find(p => p.pid === this.pid) || s.a[0]); }
  update(_, ms) {
    const dt = Math.min(0.05, ms / 1000), S = this.ses; this.now += dt; const vela = this.ui.tapa > performance.now(); if (vela !== this.vela) { this.vela = vela; this.marca?.el.classList.toggle('et-super', vela); } if (vela) for (const o of [...this.X.ui.cb || [], ...this.X.ui.cbv || []]) o.setVisible(false); /* el retrato cruza por encima del contador */ if (!S?.s) return; if (!this.v.size) this.situa();
    this.acc = Math.min(0.1, this.acc + ms / 1000 * (S.prisa || 1));
    while (this.acc >= TIC) { this.acc -= TIC; if (this.ui.paused && this.net.local) continue; this.mando(S.s); const b = input.active && !this.ui.paused ? readButtons() : 0; this.parado = !S.tic(b); if (!this.parado) { this.situa(); this.mira(S.s); } }
    const k = this.parado ? 1 : this.acc / TIC, s = S.s, G = this.G.clear(), HO = this.E.hondo; this.S.clear(); if (!s.a.length) return;
    for (const p of s.a) { const v = this.v.get(p.pid); if (!v) continue; v.dibuja(s, p, k, dt); v.im.setDepth(HO ? capa(p.ho) + 0.03 + v.i * 0.001 : p.pid === this.pid ? 21 : 20 + v.i * 0.1); if (HO && p.pid === this.pid && s.a.length > 1 && p.e !== 'ko') this.S.lineStyle(3.2, PODERES[p.c].c[1], 0.9).strokeEllipse(v.x, pie(this, v.x, v.hv) - 1, 58, 17); if (p.c === 'migue' && p.pid === this.pid && p.e !== 'ko' && s.fase === 'juega') this.compas(s, p, v, HO ? pie(this, v.x, v.hv) - 1 : p.gr ? v.y + 2 : null, HO ? this.S : G); if (p.e === 'ko') this.levanta(G, v, p); if (s.a.length > 1 && p.pid === this.pid && p.e !== 'ko') { const y = v.y - (p.ob ? 166 : 118) + Math.sin(this.now * 4) * 2; G.fillStyle(0x1c0d10).fillTriangle(v.x - 8, y - 7, v.x + 8, y - 7, v.x, y + 6).fillStyle(PODERES[p.c].c[1]).fillTriangle(v.x - 5, y - 5, v.x + 5, y - 5, v.x, y + 2.6); } }
    for (const e of s.en) this.bs.get(e.id)?.dibuja(s, e, k, dt, G);
    this.presenta(s);
    this.dibujaTiros(s, k, dt, G); this.dibujaObjetos(s, k); this.dibujaCosas(s, k, dt); this.mundo.k = k; this.camara(s, dt); for (const t of this.rots || []) if (t.active) t.x = this.cabe(t.rx, t.displayWidth); /* la cámara se mueve y el rótulo se queda dentro */ if ((this.hudT += dt) > 0.05) { this.hudT = 0; this.marca.pinta(s, this.room().members); this.ui.manos.ver(); }
  }
  // El aro de Migue late a su compás: golpear cuando se pone dorado pega más
  compas(s, p, v, y, G) { if (y === null) return; const si = p.cq > 0 || enCompas(s.n), z = si ? 1.25 : 0.8 + s.n % COMPAS / COMPAS * 0.4; G.lineStyle(si ? 4.5 : 2, si ? 0xffcd46 : 0xffffff, si ? 1 : 0.45).strokeEllipse(v.x, y, 66 * z, 20 * z); }
  levanta(G, v, p) { if (p.vi < 1) return; const q = 1 - p.rev / 480; if (this.E.hondo && this.ses.s.a.length > 1) { const y = p.ho / 100, w = 1 + Math.sin(this.now * 7) * 0.06; this.S.fillStyle(0xffcd46, 0.2).fillEllipse(v.x, y, 100 * w, 44 * w).lineStyle(3, 0xffcd46, 0.95).strokeEllipse(v.x, y, 100 * w, 44 * w); } // donde ponerse para levantarlo
    G.lineStyle(7, 0x1c0d10).strokeCircle(v.x, v.y - 44, 15); G.lineStyle(4, 0xffcd46).beginPath().arc(v.x, v.y - 44, 15, -1.57, -1.57 + 6.283 * lim(q, 0, 1)).strokePath(); }
  mando(s) { const f = s.a.find(p => p.pid === this.pid), G = f?.e === 'golpe'; input.yo = f && { ki: f.ki / 100, tn: f.tn, cine: (this.cineT || 0) > performance.now(), gr: f.gr && !G, stun: s.fase !== 'juega' || s.pausa || !['quieto', 'anda', 'corre', 'dash', 'cubre', 'salto', 'golpe'].includes(f.e) || (G && !f.co) || (!f.gr) ? 1 : 0, anc: 0, dash: 0, chg: 0, sd: 0, can: 0, pb: f.pb, guia: 1, hondo: !!this.E.hondo, aire: !f.gr, f: f.f, ob: f.ob || f.lo || (cogible(s, f) ? 1 : 0), da: G && f.co === 1 && f.gr, corre: f.e === 'anda', rem: 0, fx: [0, 0, 0, 0, 0, 0] }; }
  mira(s) {
    for (const f of s.a) { const v = this.v.get(f.pid), g = f.e === 'golpe' && CABROS[f.c].golpes[f.m], c = PODERES[f.c].c; if (!v) continue;
      if (g && g.i && f.t === g.i && f.hs <= 0) { const R = RASTRO[f.sin && g.clip === 'pesazo' ? 'directo' : g.clip]; if (R) this.X.arco(f.x / 100 + f.f * R[3], (-f.y + (f.ho || 0)) / 100 - R[2], R[0] * f.f, R[1] * 0.62, f.f, c); }
      if (g?.carga && f.cg > 0 && f.t <= g.i && s.n % 7 === 0) this.X.destello(v.x + f.f * 12, v.y - 58, 60 + 90 * f.cg / g.carga.max, c);
      if (f.m === 'super' && f.t === 5 && !s.pausa) { const q = PODERES[f.c].s; this.X.haz(v.x + f.f * 30, v.y - 56, f.f, 330, 100, 780, q); this.X.grieta(v.x, v.y, 200, q); this.sacude(9); sfx('beam'); }
      if (f.m === 'super' && f.t === 50) { this.X.columna(v.x + f.f * 150, v.y, 330, 120, 560, PODERES[f.c].s); this.X.ui.blanco(160, 0xffffff, 0.5); this.sacude(14); sfx('boom'); }
      if ((f.e === 'dash' || f.e === 'rueda' || (g && ['hombro', 'desliza', 'ea'].includes(f.m))) && s.n % 4 === 0 && !calma) this.X.eco(v, c[0], 130);
      if (f.gr && (f.e === 'dash' || f.e === 'corre') && f.t % 9 === 2) this.X.humo(v.x - f.f * 18, v.y - 4, 20, 0xe8d8cc);
    }
    for (const e of s.en) if (e.e === 'bajo' && s.n % 6 === 0) this.X.humo(e.x / 100 - e.f * 14, -e.y / 100 - 3, 18, 0xe8c47a); else if ((e.k === 'patinete' || e.k === 'sandia') && e.e === 'ataca' && s.n % 5 === 0) this.X.humo(e.x / 100 - e.f * 26, -e.y / 100 - 5, 22, 0xd8ccc0);
  }

  // ---------- Sucesos ----------
  suceso(e) {
    if (!this.lista || this.dead || !this.ses?.s) return; const s = this.ses.s, X = this.X, v = this.v.get(e.p), b = this.bs.get(e.q ?? e.e), x = (e.x || 0) / 100, y = ((e.ho || 0) - (e.y || 0)) / 100, col = v ? PODERES[v.id].c : ORO, yo = e.p === this.pid, cerca = !e.x || Math.abs(x - this.cam.x) < 420;
    if (e.p !== undefined && !v) return; if (this.mundo.esc?.suceso(e, sfx)) return;
    switch (e.t) {
      case 'etapa': this.ui.big(this.E.nombre.toUpperCase(), 1700); this.dice(this.E.frase); sfx('check'); break;
      case 'zona': this.marca.ve(false); X.ui.bajaCombo = e.j || this.E.zonas[e.k].reto ? (s.a.length > 3 ? .325 : .3) : 0; X.tam = s.a.length > 3 ? 0.4 : 0.5; /* de pie, bajo el contador; con cuatro o cinco, estallidos más pequeños */ if (e.j) { play('boss'); this.ui.big(ENEMIGOS[this.E.zonas[e.k].jefe].nombre, 1800); this.dice(ENEMIGOS[this.E.zonas[e.k].jefe].sub); sfx('rage'); } else { const R = this.E.zonas[e.k].reto; this.ui.big(R ? ENCARGOS[R.k].titulo : '¡EMBOSCADA!', R ? 1500 : 900); sfx('down', 1.3); } this.zonaI = e.k; break;
      case 'ola': if (e.k > 1) { for (const t of this.rots || []) if (t.active) t.setVisible(false); this.ui.big('¡VIENEN MÁS!', 700); sfx('weapon'); } break;
      case 'sigue': this.ui.big(this.E.limpia, 900); this.time.delayedCall(950, () => { if (this.ses?.s.zo < 0) this.marca?.ve(true); }); this.time.delayedCall(4200, () => this.marca?.ve(false)); sfx('win', 1.2, 0.5); break;
      case 'punto': this.mundo.punto(e.k); this.rotulo(x, -80, '¡A SALVO!', '#ffcd46'); X.destello(x + 12, -90, 150, ORO); sfx('check'); break;
      case 'gana': if (window.__ETAPA__ && !this.E.de) apuntaPrueba(this.levelId, s.n / 60, s.se === 2); if (window.__ETAPA__ && this.E.oros) apuntaDoradas(this.levelId, cuantas(s)); this.gana(); break;
      case 'golpe': { const g = CABROS[v.id].golpes[e.k]; if (g?.gs?.length && cerca && Math.abs(v.x - this.cam.x) < 400) sfx('swing', az(0.9, 1.1) - (g.gs[0].peso || 0) * 0.12, yo ? 0.45 : 0.22); if (v.id === 'carreno' && cerca) this.corriente(e.k, v); break; }
      case 'da': this.impacto(e, x, y, v, b, yo); break;
      case 'dale': this.recibe(e, x, y, v, yo); break;
      case 'cubre': X.onda(x, y, 34 + e.g * 10, 200, 1, AZUL); X.estrella(x, y, 40 + e.g * 14, AZUL); v.sq = 0.06; sfx('block', az(0.92, 1.08)); this.sacude(1 + e.g * 1.5); break;
      case 'para': X.golpe(x, y, 1, 2, AZUL); X.destello(x, y, 170, AZUL); this.rotulo(x, y - 60, '¡CLAVADO!', '#8fdcff'); sfx('parry'); this.golpeZ = 0.05; if (yo) vibra(60, 0.5); break;
      case 'aguanta': X.onda(x, y, 60, 220, 1, col); this.rotulo(x, y - 60, '¡NI SE INMUTA!', '#ffe08a'); sfx('block', 0.7); break;
      case 'rota': X.golpe(x, y, 1, 2, AZUL); if (!(this.now - this.rotaT < 0.7)) this.rotaT = this.now, this.rotulo(x, y - 24, '¡ATURDIDO, DALE!', '#8fdcff'); sfx('crash'); this.sacude(6); break;
      case 'cine': this.cine(v, yo); break;
      case 'sinki': if (yo) { this.rotulo(v.x, v.y - 116, 'SIN KI', '#ff8a6a'); sfx('block', 1.5, 0.5); } break;
      case 'salto': v.sq = -0.1; if (e.n === 1) { X.humo(x, y - 4, 20, 0xe8d8cc); sfx('jump', 1, yo ? 0.8 : 0.3); } else if (e.n === 2) { X.onda(x, y, 40, 220, 0.35, [0xb8a898, 0xffffff, 0xffffff]); sfx('jump2', 1.1, yo ? 0.8 : 0.3); } else { X.humo(x, y - 4, 34, 0xe8d8cc); sfx('jump', 1.2); } break;
      case 'dash': X.humo(x, y - 4, 26, 0xe8d8cc); sfx('dash', az(0.95, 1.1), yo ? 0.5 : 0.2); break;
      case 'rueda': X.humo(x, y - 4, 30, 0xe8d8cc); sfx('dash', az(0.8, 0.9), yo ? 0.5 : 0.2); break;
      case 'posa': v.sq = 0.09; X.humo(x, y - 3, 16, 0xe8d8cc); break;
      case 'planta': if (v) v.sq = 0.12; if (!cerca) break; X.grieta(x, y, e.g === 2 ? 190 : 120, v ? col : ORO); X.humo(x - 24, y - 4, 40, 0xe8d8cc); X.humo(x + 24, y - 4, 40, 0xe8d8cc); sfx('slam', e.g === 2 ? 0.85 : 1.05); this.sacude(e.g === 2 ? 10 : 6); break;
      case 'cae': v.sq = 0.1; X.humo(x - 18, y - 4, 34, 0xe8d8cc); X.humo(x + 18, y - 4, 34, 0xe8d8cc); sfx('slam', 1.25, 0.6); this.sacude(3); break;
      case 'caeE': if (cerca) { X.humo(x, y - 4, 30 + e.g * 14, 0xe8d8cc); sfx('slam', 1.35 - e.g * 0.25, 0.4 + e.g * 0.15); if (e.g) this.sacude(5); } break;
      case 'masmegas': this.ui.big('¡TRAEN MÁS!', 800); sfx('beam', 1.3, 0.6); break;
      case 'orosale': X.destello(x, y - 26, 190, ORO); X.estrella(x, y - 26, 80, ORO); this.rotulo(x, y - 74, e.n ? '¡SIN CAÍDAS!' : '¡UNA DORADA!', '#ffcd46'); sfx('chapa', 0.7, 0.8); break;
      case 'dorada': X.destello(x, y, 230, ORO); X.onda(x, y, 90, 340, 1, ORO); if (e.n === 3) { this.ui.big('¡LAS TRES DORADAS!', 1500); X.ui.blanco(160, 0xffffff, 0.5); sfx('win'); } else this.rotulo(x, y - 46, `DORADA ${e.n} DE 3`, '#ffcd46'); sfx('chapa', 0.8, 0.9); sfx('seed', 1.2, 0.6); if (yo) vibra(90, 0.6); break;
      case 'cerrojo': sfx('check', 0.9 + e.k * 0.12, 0.45); break;
      case 'abre': X.onda(x, y, 80, 300, 0.4, ORO); X.humo(x, y, 28, 0xe8d8cc); if (!(this.now - this.abreT < 0.2)) { this.abreT = this.now; this.rotulo(this.cam.x, -120, e.k < 5 ? '¡CLAC! OTRO CERROJO' : '¡ABIERTA!', '#8dff7a'); sfx('slam', 0.9 + e.k * 0.06, 0.7); this.sacude(5); } break;
      case 'dineral': this.ui.big('¡LLUEVE DINERO!', 1200); sfx('chapa', 0.8, 0.9); break;
      case 'cumplido': X.ui.blanco(180, 0xffffff, 0.5); this.ui.big('¡CUMPLIDO!', 1000); sfx('win'); this.sacude(6); break;
      case 'ados': X.golpe(x, y + 30, 1, 2, ORO); if (!(this.now - this.dosT < 1.6)) { this.dosT = this.now; this.rotulo(x, y - 14, '¡A DOS!', '#ffcd46'); } sfx('parry', 1.25, 0.6); this.golpeZ = Math.max(this.golpeZ, 0.03); break;
      case 'tose': this.rotulo(x, y - 12, '¡COF, COF!', '#dfe5e4'); break;
      case 'bombazo': X.onda(x, y, 90, 330, 0.42, ORO); X.humo(x - 40, y, 34, 0xe8d8cc); X.humo(x + 40, y, 34, 0xe8d8cc); X.golpe(x, y - 20, 1, 2, ORO); this.rotulo(x, y - 90, '¡BOMBAZO!', '#ffcd46'); sfx('boom', 1.2); this.sacude(11); v.sq = 0.24; break;
      case 'duo': sfx('hyper', 1.2); break; // el rótulo sale con el golpe, cuando ya se ha ido el retrato
      case 'duopum': this.ui.big('¡SÚPER A DOS!', 1100); X.ui.blanco(140, 0xffffff, 0.5); X.onda(x, y, 160, 760, 0.6, PODERES[v.id].c); X.golpe(x, y - 50, 1, 3, ORO); sfx('boom', 0.8); this.sacude(18); vibra(180, 1); break;
      case 'aupa': { X.onda(x, y, 70, 260, 0.4, ORO); X.humo(x, y, 30, 0xe8d8cc); this.rotulo(x, y - 40, '¡AÚPA!', '#8dff7a'); sfx('bounce', 1.15); v.sq = -0.22; const o = this.v.get(e.q); if (o) o.sq = 0.24; break; }
      case 'calla': X.explota(x, y - 34, 60, ORO); this.rompe('esquirla', x, y - 30, 6); this.rotulo(x, y - 80, '¡A CALLAR!', '#ffcd46'); sfx('crash'); sfx('down', 1.5, 0.5); this.sacude(7); break;
      case 'carga': X.destello(x, y - 40, 150, ORO); this.rotulo(x, y - 90, '¡DENTRO!', '#8dff7a'); sfx('slam', 1.2, 0.6); sfx('check', 1 + e.n * 0.05); break;
      case 'paso': X.estrella(x, y - 50, 70, ORO); this.rotulo(x, y - 122, e.n > 1 ? '¡QUÉ ARTE! +2' : '¡BIEN! +1', e.n > 1 ? '#ffcd46' : '#8dff7a'); sfx('check', e.n > 1 ? 1.4 : 1.1); break;
      case 'compas': if (!e.k) sfx('down', 1.6, 0.35); break;
      case 'mareaviene': this.rotulo(this.cam.x, -170, '¡SUBE LA MAREA, ARRIBA!', '#8fdcff'); sfx('bell', 1.1, 0.7); break;
      case 'marea': sfx('water', 0.6, 0.9); this.sacude(6); break;
      case 'trenviene': if (Math.abs(x - this.cam.x) < 720) { this.rotulo(lim(x, this.cam.x - 200, this.cam.x + 200), -180, '¡QUE VIENE EL TREN!', '#ff8a6a'); sfx('bell', 1.3, 0.8); this.time.delayedCall(420, () => sfx('bell', 1.3, 0.6)); } break;
      case 'tren': if (Math.abs(x - this.cam.x) < 720) { sfx('rocket', 0.45, 0.8); sfx('beam', 0.6, 0.3); this.sacude(6); } break;
      case 'atropella': X.golpe(x, y, 1, 3, ORO); X.explota(x, y, 80, ORO); this.ui.big('¡ATROPELLADO!', 1100); sfx('crash'); sfx('boom', 0.8, 0.7); this.sacude(14); break;
      case 'coscorron': X.golpe(x, y, 1, 1, ORO); this.rotulo(x, y - 30, '¡COCO!', '#ffcd46'); sfx('block', 0.6); break;
      case 'empuja': X.humo(x - 6, -4, 34, 0xe8d8cc); this.rotulo(x + 60, -150, e.n >= 10 ? '¡YA ESTÁ!' : '¡EMPUJA!', '#8dff7a'); sfx('slam', 0.8 + e.n * 0.04, 0.45); break;
      case 'acorde': if (cerca) { X.onda(x, y, 150, 420, 0.8, e.n ? [0x2fa84f, 0x8dff7a, 0xffffff] : [0x8a5ad0, 0xd0a0ff, 0xffffff]); if (e.n) this.rotulo(x, y - 50, '+VIDA A LOS SUYOS', '#8dff7a'); sfx('bell', [1, 1.25, 1.5][e.k % 3], 0.5); } break;
      case 'clac': X.estrella(x, y, 90, ORO); sfx('block', 1.5); sfx('crash', 1.6, 0.4); this.sacude(5); break;
      case 'pita': X.onda(x, y, 200, 380, 1, AZUL); sfx('beam', 2.3, 0.6); this.sacude(6); break;
      case 'toldo': sfx('bounce'); this.mundo.bota(x, y); X.onda(x, y, 60, 240, 0.3, ORO); v.sq = -0.2; break;
      case 'zanja': this.hoyo(x); this.rotulo(lim(x, this.cam.x - 200, this.cam.x + 200), -40, this.E.hoyo, '#ff8a6a'); sfx('down'); if (yo) { this.ui.hurt(); this.sacude(8); } break;
      case 'zanjaE': this.rotulo(x, -30, this.E.hoyo, '#8dff7a'); this.hoyo(x); sfx('down', 1.4); break;
      case 'trago': X.destello(v.x, v.y - 80, 120, col); if (v.id !== 'luis') this.rotulo(v.x, v.y - 116, { rodrigo: '¡AGUANTA MÁS!', charles: '¡ACELERADO!', carreno: '¡CON EMBUDO!', tono: '¡QUÉ CALMA!', migue: '¡SIEMPRE A COMPÁS!', vegano: '¡TODO VERDE!', sammy: '¡CON RITMO!', jano: '¡LOS SAQUES VUELVEN!', polonio: '¡BRAZOS LARGOS!', peter: '¡PEGA MÁS!' }[v.id] || '¡UN TRAGO!', hex(col[1])); sfx('drink'); break;
      case 'cargado': X.destello(v.x, v.y - 60, 150, col); X.onda(v.x, v.y - 56, 70, 220, 1, col); if (yo || cerca) sfx('check', 1.4, 0.5); break;
      case 'sana': X.destello(v.x, v.y - 60, 130, [0x2fa84f, 0x8dff7a, 0xffffff]); if (v.id !== 'vegano') this.rotulo(v.x, v.y - 116, '+VIDA', '#8dff7a'); break;
      case 'contagia': X.destello(v.x, v.y - 60, 120, ORO); if (yo) this.rotulo(v.x, v.y - 116, '¡QUÉ RITMO!', '#ffcd46'); break;
      case 'parado': if (this.now - (this.paradoT || -9) > 0.5) { this.paradoT = this.now; this.rotulo(x, y - 10, e.k === 1 ? '¡A BAILAR!' : e.k === 3 ? '¡DORMIDO!' : '¡COLGADO!', e.k === 1 ? '#ffcd46' : '#8fdcff'); } break;
      case 'charco': X.salpica(x, y - 4, 1, 40, [0x7ab8d0, 0xd8f6ff, 0xffffff]); sfx('hit', 0.7, 0.4); break;
      case 'resbalon': X.estrella(x, y - 10, 50, ORO); if (this.now - (this.resbT || -9) > 0.7) { this.resbT = this.now; this.rotulo(x, y - 60, '¡RESBALÓN!', '#8fdcff'); } sfx('jump', 0.7); break;
      case 'contra': X.golpe(x, y, 1, 2, col); X.destello(x, y, 170, col); this.rotulo(v.x, v.y - 122, '¡QUÉ MODALES!', hex(col[1])); sfx('parry'); this.golpeZ = 0.05; if (yo) vibra(60, 0.5); break;
      case 'brindis': { const L = [['¡MÁS FUERZA!', '#ff8a6a'], ['¡MÁS RÁPIDO!', '#8fdcff'], ['¡MÁS SALTO!', '#8dff7a']][e.k - 1]; X.destello(v.x, v.y - 70, 130, [[0xff5a3a, 0xffb0a0, 0xffffff], [0x3aa8ff, 0x8fdcff, 0xffffff], [0x3ad860, 0x8dff7a, 0xffffff]][e.k - 1]); if (yo) this.rotulo(v.x, v.y - 116, L[0], L[1]); if (yo || !e.n) sfx('drink', 1.15); break; }
      case 'acompas': X.onda(v.x, v.y - 2, 60, 220, 0.3, ORO); if (yo) { sfx('check', 1.3, 0.4); if (this.now - (this.ultimoC || -9) > 1.1) { this.ultimoC = this.now; this.rotulo(v.x, v.y - 116, '¡A COMPÁS!', '#ffcd46'); } } break;
      case 'tira': sfx('throw'); X.destello(v.x + v.face * 30, v.y - 58, 90, col); break;
      case 'clava': X.humo(x, y - 4, 26, 0xe8d8cc); sfx('slam', 1.4, 0.45); break;
      case 'recoge': X.destello(v.x, v.y - 40, 70, col); sfx('check', 1.2, 0.5); break;
      case 'devuelve': X.golpe(x, y, v.face, 1, AZUL); this.rotulo(x, y - 40, '¡DEVUELTO!', '#8fdcff'); sfx('parry', 1.1); break;
      case 'surge': if (cerca) { X.grieta(x, y, 110, ORO); for (const q of [-22, 0, 22]) X.humo(x + q, y - 8, 34, 0xe8c47a); sfx('slam', 1.3, 0.6); this.sacude(4); } break;
      case 'bum': if (e.k === 'mecha') { if (cerca) { X.explota(x, y, 54, ORO); X.humo(x - 18, y, 34, 0x6a6070); X.humo(x + 18, y, 34, 0x6a6070); sfx('boom', az(1.4, 1.7), 0.55); this.sacude(4); } break; } if (cerca) { X.onda(x, y, b?.jefe ? 260 : 106, 300, 0.8, [0xff3a9a, 0x2ad8ff, 0xffffff]); sfx('slam', 0.55, 0.6); this.sacude(b?.jefe ? 7 : 4); } break;
      case 'scratch': sfx('swing', 1.7, 0.5); sfx('throw', 1.2, 0.4); break;
      case 'coletazo': X.arco(x, y - 14, 0, 176, e.f || 1, [0xe07a0c, 0xffcd46, 0xfff6c8]); X.onda(x, y - 8, 170, 280, 0.16, ORO); X.humo(x - 90, y - 4, 40, 0xe8d8cc); X.humo(x + 90, y - 4, 40, 0xe8d8cc); sfx('swing', 0.5); this.sacude(6); break;
      case 'traga': this.ui.big('¡SE ATRAGANTA!', 1000); X.golpe(x, y - 90, 1, 2, ORO); sfx('crash'); sfx('parry', 0.8); this.sacude(8); break;
      case 'chorro': if (cerca) { X.humo(x - 16, y - 6, 26, 0xd8f6ff); X.humo(x + 16, y - 6, 26, 0xd8f6ff); sfx('water', 1.1, lim(0.6 - Math.abs(x - this.cam.x) / 900, 0.1, 0.5)); } break;
      case 'pista': if (Math.abs(x - this.cam.x) < 520) sfx('beam', 1.9, 0.3); break;
      case 'silba': if (e.i === 'ola') sfx('water', 0.6, 0.9); else if (TIROS_CALLE[e.i]?.coche) sfx('rocket', e.i === 'expreso' || e.i === 'convoy' ? 0.45 : 0.55, 0.9); else if (cerca) sfx('rocket', e.i === 'agua' || e.i === 'lejia' ? 1.9 : 1.5, 0.35); break;
      // La calle ancha
      case 'claxon': this.rotulo(lim(x + e.f * 300, this.cam.x - 230, this.cam.x + 230), y - 60, AVISA[e.k], '#ff5a4a'); for (const m of [0, 190]) this.time.delayedCall(m, () => sfx(e.k === 'expreso' || e.k === 'convoy' ? 'bell' : e.k === 'ola' ? 'water' : 'block', e.k === 'coche' || e.k === 'toro' || e.k === 'auto' ? 0.45 : 1.2, 0.7)); break;
      case 'atropello': X.estrella(x, y, 90, ORO); X.humo(x, y, 40, 0xe8d8cc); if (e.e && this.now - (this.ultimoA || -9) > 1.2) { this.ultimoA = this.now; this.rotulo(x, y - 60, '¡ATROPELLADO!', '#8dff7a'); } sfx('crash', 1, 0.7); this.sacude(8); break;
      case 'abuelo': { const a = this.mundo.abuelos[e.k]; if (a && Math.abs(x - this.cam.x) < 420) { if (e.n < 2 && !this.marca.pista && Math.abs(a.q.x - this.cam.x) < (this.cam.w || 420) / 2) { const l = x > this.cam.x ? -1 : 1; this.bocadillo({ x: a.q.x + l * 112, y: a.by + 122, lado: l }, FRASES.abuelos[(e.n + e.k * 2) % FRASES.abuelos.length]); } /* al lado, sin taparle la cara */ sfx('down', 1.7, 0.4); } break; }
      case 'agarra': this.globo?.destroy(); this.globo = null; this.diceT = this.now; X.estrella(x, y, 60, ORO); this.rotulo(x, y - 60, e.p === this.yo(s)?.pid ? '¡MACHACA LOS BOTONES!' : '¡QUÍTASELO DE ENCIMA!', '#ff8a6a'); sfx('slam', 1.3, 0.6); break;
      case 'aprieta': if (cerca) sfx('hit', 0.6, 0.4); break;
      case 'zafa': X.onda(x, y, 70, 240, 0.8, ORO); this.rotulo(x, y - 40, '¡SUELTA!', '#8dff7a'); sfx('parry', 1.1, 0.6); this.sacude(4); break;
      case 'roba': X.estrella(x, y, 70, ORO); if (e.k) this.rotulo(x, y - 40, e.k === 'chapas' ? '¡TUS MONEDAS!' : '¡QUE SE LO LLEVA!', '#ff8a6a'); sfx('dash', 1.3); sfx('down', 1.4, 0.5); break;
      case 'recupera': X.destello(x, y, 110, ORO); this.rotulo(x, y - 50, '¡RECUPERADO!', '#8dff7a'); sfx('chapa', 0.8, 0.8); break;
      case 'escapa': if (e.n || e.k) this.rotulo(lim(x, this.cam.x - 230, this.cam.x + 230), -60, '¡SE HA ESCAPADO!', '#ff8a6a'); sfx('dash', 0.8); break;
      case 'estalla': if (!cerca) break; if (e.k === 'maceta') { X.humo(x, y - 6, 34, 0xc8a890); X.pixeles(x, y - 14, 14, [0xc8623c, 0x4aa84a, 0xffcd46, 0xe05a9a]); sfx('crash', 1.4, 0.5); this.sacude(3); } else if (e.k === 'cartel') { X.grieta(x, y, 110, ORO); X.humo(x, y - 6, 44, 0xe8d8cc); this.rompe('cartel', x, y - 20, 1); sfx('crash', 1.1, 0.6); this.sacude(5); } else if (e.k === 'agua' || e.k === 'lejia') { rompe(this, x, y, e.k, capa(e.ho || 0) + 0.06, 1, e.k === 'agua' ? 1100 : 0); /* la lejía deja su propio charco, que quema */ sfx('water', e.k === 'agua' ? 1 : 1.3, 0.7); this.sacude(3); } else if (e.k === 'jarra') { X.salpica(x, y - 4, 1, 40, [0xe0901c, 0xffc83a, 0xfffaf0]); sfx('hit', 1.7, 0.45); } else if (e.k === 'alioli') { X.salpica(x, y - 4, 1, 40, [0xe0a01c, 0xffd83a, 0xfff6b8]); sfx('hit', 0.7, 0.45); } else if (e.k === 'monedon') { X.grieta(x, y, 100, ORO); X.humo(x, y - 6, 36, 0xe8d8cc); this.rompe('oro1', x, y - 14, 5); sfx('chapa', 0.5, 0.8); sfx('slam', 1.3, 0.5); this.sacude(4); } else if (e.k === 'calderilla') { this.rompe('oro1', x, y - 6, 1); sfx('chapa', 1.4, 0.2); } else if (e.k === 'cubito') { this.rompe('esquirla', x, y - 6, 3); sfx('hit', 1.8, 0.35); } else { X.humo(x, y - 4, e.k === 'regalo' ? 26 : 18, e.k === 'regalo' ? 0xdfe6cc : 0xffffff); sfx('hit', 1.6, 0.3); } break;
      case 'avisa': if (cerca) sfx(e.k === 'patinete' || e.k === 'bombona' ? 'rage' : 'swing', e.k === 'patinete' || e.k === 'bombona' ? 1.8 : 0.6, 0.35); break;
      case 'grita': if (cerca) sfx({ patinete: 'rocket', jamon: 'jump', rata: 'throw', portero: 'swing', paloma: 'dash', croqueta: 'jump', gamba: 'jump', cangrejo: 'dash', pulpo: 'throw', medusa: 'beam', sandia: 'rocket', churro: 'throw', forzudo: 'swing', maleta: 'rocket', senora: 'jump', mochila: 'swing', moneda: 'chapa', corbata: 'swing', hucha: 'rage', borracho: 'throw', ladron: 'dash', rico: 'bell' }[e.k] || 'swing', { jamon: 0.6, portero: 0.6, croqueta: 1.4, gamba: 1.5, medusa: 1.8, sandia: 0.7, forzudo: 0.5, maleta: 1.4, senora: 0.7, mochila: 0.5, corbata: 0.6, hucha: 1.6 }[e.k] || 1, 0.4); break;
      case 'jefe': if (['grito', 'carteles', 'asesores', 'embiste', 'salton', 'helada', 'pez', 'pedido', 'alioli', 'aspira', 'pisoton', 'ronda', 'discos', 'graves', 'pista', 'licua', 'publico', 'multas', 'silbato', 'cuelga', 'esquiva', 'plantilla', 'lengua', 'monedas', 'cobradores', 'cajonazo', 'escote', 'carriles', 'abanico', 'corro'].includes(e.k)) { const o = [...this.bs.values()].find(q => q.jefe), L = o && LEMAS[o.k]; if (o) this.bocadillo(o, { asesores: '¡Asesores, a mí!', pedido: '¡Reparto a domicilio!', pez: '¡Pescado fresco!', ronda: '¡Camarero!', aspira: '¡Eso me lo como!', alioli: '¡Más alioli!', publico: '¡Que suba el público!', pista: '¡Todo el mundo a la pista!', licua: '¡Modo turbo!', graves: '¡Que suenen los graves!', silbato: '¡Piiiii! ¡Todos quietos!', cuelga: '¡Paso, que voy!', esquiva: '¡Mi tren!', plantilla: '¡Seguridad!', lengua: '¡Su ticket!', monedas: '¡Y la propina!', cobradores: '¡Que pasen a cobrar!', escote: '¿Quién paga esto?', abanico: '¡Oferta en pescado!', corro: '¡Esta la bailáis todos!', carriles: o.k === 'gordzilla' ? '¡Marejada!' : '¡Redondeo al alza!' }[e.k] || L[this.lema++ % L.length]); const av = { pez: '¡AGÁCHATE!', aspira: '¡TÍRALE ALGO!', coletazo: '¡SALTA!', silbato: '¡SALTA!', cuelga: '¡AGÁCHATE!', esquiva: '¡FUERA DE LA VÍA!', carriles: '¡BUSCA LA FRANJA LIBRE!', abanico: '¡CUÉLATE ENTRE LOS PECES!' }[e.k]; if (av) this.rotulo(this.cam.x, -150, av, '#8fdcff'); sfx('weapon', 0.8); } break;
      case 'clin': if (cerca) { X.onda(x, y - 4, 30, 200, 0.4, ORO); sfx('chapa', 1.3 - e.n * 0.15, 0.4); } break;
      case 'recibo': if (cerca) { X.destello(x, y, 70, ORO); sfx('throw', 1.5, 0.5); sfx('swing', 1.8, 0.4); } break;
      case 'rayo': if (cerca) { X.destello(x, y, 110, ORO); sfx('beam', 1.7, 0.45); this.sacude(3); } break;
      case 'afila': this.rotulo(lim(x + (b?.im.scaleX < 0 ? -90 : 90), this.cam.x - 200, this.cam.x + 200), -150, this.E.hondo ? '¡CAMBIA DE LÍNEA!' : e.n ? '¡AGÁCHATE!' : '¡SALTA!', '#8fdcff'); sfx('down', e.n ? 1.9 : 1.4, 0.4); break;
      case 'lengua': sfx('swing', 0.55, 0.8); sfx('throw', 0.8, 0.6); this.sacude(5); break;
      case 'sella': X.grieta(x, y, 200, ORO); X.humo(x - 30, y - 4, 44, 0xe8d8cc); X.humo(x + 30, y - 4, 44, 0xe8d8cc); this.rotulo(x, y - 40, '¡IMPAGADO!', '#ff5a4a'); sfx('slam', 0.75); this.sacude(10); break;
      case 'escote': this.ui.big('¡A ESCOTE!', 1100); this.rotulo(lim(x, this.cam.x - 200, this.cam.x + 200), -120, s.a.length > 1 ? 'TODOS AL CÍRCULO' : 'AL CÍRCULO', '#ffcd46'); sfx('bell', 0.9); break;
      case 'paga': if (e.k) { this.ui.big('¡PAGADO ENTRE TODOS!', 1100); X.golpe(x, y - 40, 1, 3, ORO); X.explota(x, y - 30, 80, ORO); sfx('win', 1.1, 0.7); sfx('parry'); } else { this.ui.big('¡CADA UNO LO SUYO!', 1100); X.explota(x, y - 20, 70, [0xb3223a, 0xff7a5a, 0xfff0d0]); sfx('boom', 0.8, 0.7); } this.sacude(9); break;
      case 'laser': if (cerca) sfx('beam', 1.5, 0.22); break;
      case 'frie': if (cerca) { X.estrella(x, y, 70, [0xff2a3a, 0xff9a8a, 0xffffff]); X.humo(x, y, 24, 0x6a6070); sfx('hit', 1.9, 0.5); } break;
      case 'fuera': X.golpe(x, y, 1, 2, ORO); this.rotulo(lim(x, this.cam.x - 220, this.cam.x + 220), y - 40, '¡FUERA!', '#8dff7a'); sfx('down', 1.2); this.sacude(6); break;
      case 'planta10': this.rotulo(this.cam.x, -200, `PLANTA ${e.n}`, '#8dff7a'); sfx('bell', 1 + e.n * 0.04, 0.5); break;
      case 'sobrepeso': if (e.k % 4 === 0) this.rotulo(this.cam.x, -190, '¡NO SUBE!', '#ff8a6a'); sfx('block', 0.6, 0.6); break;
      case 'fruta': if (cerca) { this.rotulo(x, y - 60, e.n < 10 ? `¡SE LLEVAN LA FRUTA! ${e.n} DE 10` : '¡PUESTO VACÍO!', '#ff8a6a'); X.pixeles(x, y - 40, 10, [0xff7a2a, 0xffb23a, 0x8dff7a]); sfx('coin', 0.6, 0.6); } break;
      case 'saque': this.rotulo(x, y - 80, '¡RUEDA EL BALÓN!', '#ffcd46'); sfx('bell', 1.3, 0.6); break;
      case 'chuta': if (cerca) { X.estrella(x, y, 34, ORO); sfx('hit', 0.8, 0.8); } break;
      case 'despeja': if (cerca) { this.rotulo(x, y - 60, '¡DESPEJA!', '#ff8a6a'); sfx('block', 1, 0.6); } break;
      case 'gol': X.explota(x, y - 60, 90, ORO); for (const q of [-60, 0, 60]) X.pixeles(x + q, y - 110, 14, [0xffcd46, 0x2ad8ff, 0xff7a2a, 0xffffff]); this.rotulo(x, y - 170, e.n % 2 ? '¡GOOOL!' : '¡GOLAZO!', '#8dff7a'); sfx('win', 1.3, 0.5); sfx('slam', 1.2, 0.6); this.sacude(8); break;
      case 'alagua': X.salpica(x, y - 6, 1, 90, [0x2f9ccc, 0x8fdcff, 0xffffff]); this.rotulo(x, y - 90, '¡AL AGUA!', '#8fdcff'); sfx('water', 0.9, 0.9); sfx('check', 1 + e.n * 0.05); break;
      case 'revienta': X.explota(x, y - 20, 120, ORO); X.onda(x, y, 170, 380, 0.8, ORO); X.humo(x, y - 30, 60, 0x6a6070); this.rotulo(x, y - 110, '¡BUM!', '#ff8a6a'); sfx('boom', 0.8, 0.9); this.sacude(9); break;
      case 'manivela': X.estrella(x, y, 30, ORO); sfx('block', 1.2 + Math.random() * 0.2, 0.5); break;
      case 'sube': this.rotulo(x, y - 130, e.n >= 10 ? '¡ARRIBA DEL TODO!' : `¡SUBE! ${e.n} DE 10`, '#8dff7a'); sfx('check', 0.9 + e.n * 0.05); break;
      case 'apaga': X.explota(x, y - 30, 80, [0xff3a9a, 0x2ad8ff, 0xffffff]); X.humo(x, y - 60, 40, 0x6a5a88); this.rotulo(x, y - 110, '¡DESENCHUFADO!', '#8dff7a'); sfx('down', 0.6, 0.8); this.sacude(5); break;
      case 'megafono': X.onda(x, y, 150, 420, 1, ORO); sfx('beam', 1.3, 0.6); this.sacude(5); break;
      case 'jefeko': X.ui.blanco(260, 0xffffff, 0.9); this.golpeZ = 0.3; this.sacude(18); sfx('ko'); sfx('boom'); vibra(250, 1); this.ui.big(ENEMIGOS[b?.k]?.ko || '¡K.O.!', 1700); this.foco = { b, t: 0 }; break;
      case 'muere': { const o = this.bs.get(e.e), h = ENEMIGOS[e.k].al; X.explota(x, y - h * 0.4, 34 + h * 0.2, ORO); if (e.k === 'croqueta') this.migas(x, y - 20); sfx('die', az(0.9, 1.15) * (h > 90 ? 0.7 : 1), 0.7); if (o) o.som.setVisible(false); break; }
      case 'rompe': if (this.barril === 'barril') this.rompe('duela1', x, y - 24, 6); else X.explota(x, y - 26, 34, ORO); X.humo(x, y - 10, 40, 0xe8d8cc); X.salpica(x, y - 24, 1, 46); sfx('crash'); this.sacude(3); break;
      case 'boom': if (!cerca) break; X.explota(x, y, 76, ORO); X.destello(x, y, 260, ORO); X.grieta(x, y + 26, 150, ORO); X.humo(x - 34, y, 60, 0x6a6070); X.humo(x + 34, y, 60, 0x6a6070); this.rotulo(x, y - 60, '¡PUM!', '#ffcd46'); sfx('boom', az(0.95, 1.1), 0.8); this.sacude(9); vibra(70, 0.6); break;
      case 'prensa': if (cerca) { X.humo(x - 40, y - 4, 30, 0xb8b4c4); X.humo(x + 40, y - 4, 30, 0xb8b4c4); sfx('slam', 0.8, lim(0.55 - Math.abs(x - this.cam.x) / 900, 0.1, 0.5)); this.sacude(3); } break;
      case 'helada': for (let i = 0; i < 2; i++) X.humo(x + e.f * az(60, 210), y + az(10, 85), az(18, 34), 0xdff5ff); if (s.n % 18 < 6) sfx('water', 0.7, 0.4); break;
      case 'muro': if (cerca) { X.onda(x, y, 80, 260, 1.7, ORO); sfx('slam', 0.9); this.sacude(8); } break;
      case 'bolos': X.golpe(x, y, 1, 1, ORO); this.rotulo(x, y - 40, '¡BOLOS!', '#ffcd46'); sfx('hit', 0.8); this.sacude(4); break;
      case 'rodillo': if (cerca) { this.rotulo(x - 40, y - 4, '¡VA BARRIL!', '#ffcd46'); sfx('throw', 0.7, 0.6); } break;
      case 'cosa': X.onda(x, (e.ho || 0) / 100 - 6, 40, 380, 0.35, ORO); sfx('rocket', 1.7, 0.3); break;
      case 'cogecosa': X.destello(v.x, v.y - 60, 90, ORO); sfx('check', 1.1, 0.5); break;
      case 'lanza': sfx('throw', 0.8); X.destello(v.x + v.face * 24, v.y - 70, 80, col); v.sq = -0.08; break;
      case 'bota': if (cerca) { X.humo(x, y - 4, 16, 0xe8d8cc); sfx('hit', 0.6, 0.25); } break;
      case 'resbala': this.rotulo(x, y - 60, e.k === 'charco' ? '¡RESBALÓN!' : '¡PLÁTANO!', '#ffe23a'); sfx('jump', 0.7); break;
      case 'premio': X.destello(x, y - 30, 130, ORO); this.rotulo(x, y - 60, e.k === 'ki' ? '+KI' : '+VIDA', e.k === 'ki' ? '#8fdcff' : '#8dff7a'); sfx(e.k === 'ki' ? 'seed' : 'eat'); break;
      case 'rompecosa': if (cerca && e.k === 'cohete') { const c = ['oro', 'rojo', 'verde', 'azul'][e.i % 4]; X.explota(x, y, 90, ORO); X.onda(x, y, 170, 320, 0.7, ORO); X.pixeles(x, y, 18, [0xffcd46, 0xff5a4a, 0x5ae0d8, 0xffffff]); if (!calma) this.cohetazo(c, x, y - 26, 0.8); this.rotulo(x, y - 84, '¡PUM!', '#ffe23a'); sfx('boom', 1.25, 0.8); this.sacude(7); }
        else if (cerca && e.k === 'vaso') { X.estrella(x, y, 44, ORO); X.salpica(x, y, 1, 60, [[0xffb21e, 0xfff3cf, 0xffffff], [0x4a2018, 0x8a4a30, 0xffe04a], [0xf4dc9a, 0xe0304a, 0xffffff]][e.i % 3]); X.pixeles(x, y, 8, [0xe8f4ff, 0xffffff, 0xffb21e]); sfx('crash', az(1.3, 1.5), 0.6); this.sacude(3); }
        else if (cerca) { X.estrella(x, y, 56, ORO); X.humo(x, y, 30, 0xe8d8cc); if (e.k === 'vino' || e.k === 'botella') X.salpica(x, y, 1, 60, e.k === 'vino' ? [0x7a1030, 0xc8305a, 0xffb0c0] : undefined); if (e.k !== 'botella' && e.k !== 'jamon') this.rompe(this.barril === 'barril' ? 'duela1' : 'esquirla', x, y, 5); sfx('crash', az(0.95, 1.1), 0.7); this.sacude(5); } break;
      case 'coge': this.coge(e, x, y, v, yo); break;
      case 'cincuenta': this.rotulo(x, y - 50, '¡50 MONEDAS! VIDA PARA TODOS', '#8dff7a'); sfx('seed'); break;
      case 'sobrio': if (yo) this.rotulo(v.x, v.y - 116, 'SOBRIO OTRA VEZ', '#c8e4ff'); break;
      case 'ko': X.ui.blanco(140, 0xff3020, 0.35); this.rotulo(v.x, v.y - 60, `¡${CHARACTERS.find(c => c.id === v.id).name.toUpperCase()} AL SUELO!`, '#ff8a6a'); sfx('down'); this.sacude(8); if (this.E.hondo && this.ses.s.a.length > 1 && e.p !== this.pid) this.time.delayedCall(950, () => { if (!this.dead && this.ses.s.a.find(q => q.pid === e.p)?.e === 'ko') this.rotulo(v.x, v.y - 74, '¡PONTE A SU LADO!', '#ffcd46'); }); break;
      case 'todos': this.ui.big('¡TODOS AL SUELO!', 1900); sfx('ko', 0.9); break;
      case 'otravez': this.ui.big('¡OTRA RONDA!', 1100); this.marca.ve(false); play([this.levelId, this.E.de, this.E.musica].filter(Boolean)); sfx('bell'); this.cam.a = null; break;
      case 'arriba': X.destello(x, y - 50, 170, [0x2fa84f, 0x8dff7a, 0xffffff]); this.rotulo(x, y - 110, '¡ARRIBA!', '#8dff7a'); sfx('seed', 1.1); break;
      case 'vuelve': X.destello(x, y - 50, 170, col); if (e.p === this.pid) this.ui.hudEl.querySelector('.et-dice')?.remove(); if (e.p === this.pid && this.ses.s.fase === 'juega') this.rotulo(x, y + 30, e.n === 1 ? '¡ÚLTIMA VIDA!' : `¡TE QUEDAN ${e.n}!`, '#ffcd46'); break;
      case 'sinvidas': if (e.p === this.pid) { this.ui.big('¡SIN VIDAS!', 1700); this.dice('Mira a tus amigos: vuelves en el próximo punto'); } else this.rotulo(x, y - 74, '¡SIN VIDAS!', '#ff8a6a'); sfx('ko', 0.7); break;
      default:
    }
  }
  impacto(e, x, y, v, b, yo) {
    if (!v || !b) return; const X = this.X, col = PODERES[v.id].c, n = Math.min(3, e.u ? Math.max(2, e.g) : e.g); b.luz = 0.045 + n * 0.012; b.sq = -0.08 - n * 0.02; if (b.jefe) b.duele(n); const cerca = Math.abs(x - this.cam.x) < 420; if (!cerca) return; if (this.now - (this.ultimaCh || 0) > 0.02 || n > 1) { this.chispa(x, y, e.f, n, col); this.ultimaCh = this.now; }
    sfx('hit', az(0.92, 1.1) - n * 0.09, yo ? 0.8 : 0.45); if (n > 1) sfx('slam', az(1.05, 1.2), yo ? 0.5 : 0.25); if (e.z) sfx('block', 0.8, 0.4); if (e.z === 2) { if (b) b.tapa = b.t + 0.35; } if (e.z === 2 && yo && this.now - (this.ultimaT || -9) > 1.4) { this.ultimaT = this.now; this.rotulo(x, y - 44, '¡SE CUBRE! POR DETRÁS', '#8fdcff'); } this.sacude((1 + n * 2.4) * (yo ? 1 : 0.4)); if (yo) this.golpeZ = Math.max(this.golpeZ, n * 0.013); if (e.c) this.rotulo(x, y - 50, '¡PILLADO!', '#ff8a6a'); if (yo && e.n > 1) X.ui.combo(e.n, col, this.scale.width > this.scale.height ? 1 : -1); if (yo) vibra(10 + n * 8, 0.15 + n * 0.1);
  }
  recibe(e, x, y, v, yo) { if (!v) return; v.luz = 0.06; v.bajo = false; v.donde = v.y - y < 72 ? 'danobarriga' : 'danocara'; v.sq = -0.05; this.chispa(x, y, e.f, e.g, [0xb3223a, 0xff7a5a, 0xfff0d0]); sfx('hit', 0.8, yo ? 0.9 : 0.4); if (yo) { sfx('hurt', az(0.9, 1.1), 0.5); this.ui.hurt(); this.sacude(4 + e.g * 3); vibra(45 + e.g * 20, 0.6); if (e.g > 1) this.golpeZ = Math.max(this.golpeZ, 0.03); } }
  chispa(x, y, f, n, col) {
    const X = this.X; X.estrella(x, y, [34, 44, 56, 72][n], col); X.onda(x, y, [22, 34, 52, 78][n], 180 + n * 40, 1, col); const N = [3, 5, 9, 14][n], G = this.add.graphics().setDepth(35);
    const P = Array.from({ length: N }, () => { const a = az(-0.75, 0.75) + (f < 0 ? Math.PI : 0), v = az(0.45, 1) * [150, 220, 300, 380][n]; return [Math.cos(a) * v, Math.sin(a) * v - 30, az(0.6, 1.2)]; });
    X.cuenta(260, q => { G.clear(); for (const [w, c] of [[5, 0x240f08], [2.4, col[2]]]) for (const [vx, vy, g] of P) { const t = q * 0.42, x1 = x + vx * t, y1 = y + vy * t + 240 * t * t; G.lineStyle(w * g * (1 - q), c, 1).lineBetween(x1, y1, x1 - vx * 0.075, y1 - vy * 0.075); } }).then(() => G.destroy());
  }
  cine(v, yo) { const X = this.X, P = PODERES[v.id]; X.colores(v.id); X.aura(v, P.s, 1500, 1.4); X.destello(v.x, v.y - 58, 380, P.s); sfx('hyper'); this.sacude(7); this.foco = { v, t: 0, d: 0.75 }; if (yo || this.ses.s.a.length < 2) { this.cineT = performance.now() + 1500; this.ui.tapaBig(X.ui.retrato(v.id, P.s, 1)); } else this.rotulo(v.x, v.y - 120, P.n, hex(P.s[1])); }
  coge(e, x, y, v, yo) { const X = this.X; if (e.k === 'chapa' || OBJETOS[e.k].vale) { const v = OBJETOS[e.k].vale, i = cosa(this, 'brillo0', x, y - 14, 30, v ? 1.7 : 1); vive(i, ms => { if (ms >= 285) return true; pon(i, `brillo${Math.floor(ms / 72)}`); }); if (v) this.rotulo(x, y - 40, `+${v}`, '#ffcd46'); sfx('chapa', v ? 0.8 : 1, yo ? 0.6 : 0.25); return; } const O = OBJETOS[e.k]; X.destello(x, y - 14, 120, ORO); sfx(e.k === 'semilla' ? 'seed' : e.k === 'agua' ? 'water' : O.trago ? 'drink' : 'eat'); this.rotulo(x, y - 60, (e.n ? COPAS[e.n].nombre : O.txt || O.nombre).toUpperCase(), e.k === 'agua' ? '#8fdcff' : '#fff0a0'); }
  // El Carreño: rayos de los electrodos a los que tenga cerca y el fogonazo del selfi
  corriente(k, v) {
    const X = this.X, c = PODERES.carreno.s, d = v.face; if (k === 'chispa') { const L = [...this.bs.values()].filter(b => (b.x - v.x) * d > -60 && (b.x - v.x) * d < 210 && Math.abs(b.y - v.y) < 120).slice(0, 4); for (const b of L) X.rayo(v.x + d * 26, v.y - 60, b.x, b.y - 40, 4, c); if (!L.length) X.rayo(v.x + d * 26, v.y - 60, v.x + d * 150, v.y - 30, 4, c); sfx('beam', 1.3, 0.6); }
    else if (k === 'e') this.time.delayedCall(200, () => { if (this.dead) return; X.destello(v.x + d * 46, v.y - 84, 200, c); X.haz(v.x + d * 30, v.y - 74, d, 230, 90, 130, [0xc060ff, 0xffffff, 0xffffff]); this.rotulo(v.x + d * 60, v.y - 126, '¡SONRÍE!', '#f0c8ff'); sfx('flash', 1.1, 0.6); });
  }
  hoyo(x) { if (this.mundo.M.agua) { for (const q of [-18, 0, 18]) this.X.humo(x + q, 14, 44, 0xd8f6ff); this.X.salpica(x, 10, 1, 70, [0x2f9ccc, 0x8fdcff, 0xffffff]); sfx('water', 0.8, 0.7); } else this.X.humo(x, 34, 60, 0x9a8f8c); }
  rompe(n, x, y, N) { for (let i = 0; i < N; i++) { const o = cosa(this, i % 3 === 2 && n === 'duela1' ? 'duela2' : n, x, y, 26), vx = az(-190, 190), vy = az(-330, -120), w = az(-9, 9); this.X.cuenta(760, q => { const t = q * 0.76; o.setPosition(x + vx * t, y + vy * t + 520 * t * t).setRotation(w * t).setAlpha(q > 0.7 ? (1 - q) / 0.3 : 1); }).then(() => o.destroy()); } }
  migas(x, y) { for (let i = 0; i < 9; i++) { const vx = az(-170, 170), vy = az(-260, -60), o = this.add.image(x, y, 's_miga').setTint([0xd98a2e, 0xfff3d2, 0xb5661d][i % 3]).setScale(az(0.09, 0.2)).setDepth(26); this.X.cuenta(620, q => { const t = q * 0.62; o.setPosition(x + vx * t, y + vy * t + 480 * t * t).setAlpha(1 - q); }).then(() => o.destroy()); } }
  // Lo que se lee en el mundo no se sale por los lados de lo que se ve
  cabe(x, w) { const m = this.cameras.main.width / this.cam.z / 2 - w / 2 - 6; return m > 0 ? lim(x, this.cam.x - m, this.cam.x + m) : this.cam.x; }
  rotulo(x, y, s, c) { const R = this.rots ??= []; for (let i = R.length - 1; i >= 0; i--) if (!R[i].active || Math.abs(R[i].x - x) < 130 && Math.abs(R[i].ry - y) < 60 || R.length > 3 && i === 0) { if (R[i].active) { this.tweens.killTweensOf(R[i]); R[i].destroy(); } R.splice(i, 1); } /* el aviso nuevo quita al que pisaría */ const t = this.add.text(x, y, s, { fontFamily: 'Anton', fontSize: 20, color: c, stroke: '#12060a', strokeThickness: 6, resolution: 3 }).setOrigin(0.5).setDepth(36); const e = Math.min(1, (this.cameras.main.width / this.cam.z - 16) / (t.width * 1.5)); /* de pie, los largos salen más pequeños para caber */ t.setScale(1.5 * e).setVisible((this.ui.bigFin || 0) < performance.now()); /* con un letrero grande delante no se amontonan */ t.rx = x; t.x = this.cabe(x, t.displayWidth); t.ry = y; R.push(t); this.tweens.add({ targets: t, scale: e, duration: 110 }); this.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 620, duration: 260, onComplete: () => t.destroy() }); }
  // La primera vez que se ve de cerca a uno de los nuevos, suelta su frase; y si ese tipo de malo es nuevo para quien juega, sale cómo se le gana
  presenta(s) {
    if (s.n % 10 || s.fase !== 'juega' || s.pausa) return; const w = this.cameras.main.width / this.cam.z / 2 - 50;
    for (const e of s.en) { const b = this.bs.get(e.id); if (!b || e.hp <= 0 || Math.abs(e.x / 100 - this.cam.x) > w) continue; this.marca.conoce(e.k, s);
      if (BANDA[e.k] && !b.dijo && !this.globo && !this.marca.pista && !(this.now - this.diceT < 5)) { b.dijo = 1; this.diceT = this.now; const F = BANDA[e.k]; this.bocadillo({ get x() { return b.im?.x ?? e.x / 100; }, get y() { return ((e.ho || 0) - e.y) / 100 + 58; } }, F[e.id % F.length]); } }
  }
  bocadillo(o, s) { this.globo?.destroy(); const t = this.add.text(0, 0, s, { fontFamily: 'Anton', fontSize: 15, color: '#1c0d10', resolution: 3, align: 'center', wordWrap: { width: 130 } }).setOrigin(0.5), w = t.width + 22, h = t.height + 14, g = this.add.graphics(); g.fillStyle(0xfff6e2).lineStyle(2.6, 0x1c0d10).fillRoundedRect(-w / 2, -h / 2, w, h, 9).strokeRoundedRect(-w / 2, -h / 2, w, h, 9); if (o.lado) { const m = -o.lado * w / 2, q = m - o.lado * 11; g.fillTriangle(m + o.lado * 2, -6, m + o.lado * 2, 6, q, 2).lineBetween(m, -6, q, 2).lineBetween(m, 6, q, 2); } else g.fillTriangle(-7, h / 2 - 2, 7, h / 2 - 2, 0, h / 2 + 11).lineBetween(-7, h / 2, 0, h / 2 + 11).lineBetween(7, h / 2, 0, h / 2 + 11); const C = this.globo = this.add.container(o.x, o.y - 178, [g, t]).setDepth(37).setScale(0.3); C.o = o; this.tweens.add({ targets: C, scale: 1, duration: 170, ease: 'Back.out' }); this.time.delayedCall(1500, () => { if (this.globo === C) this.globo = null; C.destroy(); }); }
  dice(s) { this.ui.hudEl.querySelector('.et-dice')?.remove(); const d = document.createElement('div'); d.className = 'et-dice'; d.textContent = s; this.marca.el.append(d); setTimeout(() => d.remove(), 3400); }
  // Lo guardado más lo de esta etapa, que en la sala se apunta un poco después
  conSec(sec) { const e = { ...this.room().progress?.etapas, [this.levelId]: 1 }; if (sec) e[`s_${this.E.sec.c}`] = 1; return { etapas: e }; }
  sacude(k) { if (!calma) this.tiembla = Math.max(this.tiembla, k); }
  // Fuegos artificiales en el cielo de la azotea: de uno en uno, por detrás de la gente
  fuegos() { const C = ['oro', 'rojo', 'verde', 'azul']; for (let n = 0; n < 11; n++) this.time.delayedCall(350 + n * 420 + az(0, 160), () => { const c = C[(n * 3 + 1) % 4], w = this.cam.w || 640; this.cohetazo(c, this.cam.x + ((n * 0.37 + 0.12) % 1 - 0.5) * w * 0.86, this.cameras.main.worldView.y + this.cameras.main.worldView.height * az(0.16, 0.34), az(0.6, 1), -9); sfx('boom', az(1.5, 2), 0.22); }); }
  cohetazo(c, x, y, k, d = 21.8) { const i = cosa(this, `fuego_${c}0`, x, y, d, k); vive(i, ms => { if (ms >= 560) return true; pon(i, `fuego_${c}${Math.floor(ms / 62.5)}`); }); }
  gana() { play('victory'); if (this.E.hondo) this.fuegos(); const sec = this.ses.s.se === 2; if (this.E.libera) setTimeout(() => { if (this.ses && !this.dead) cuenta(this.E.de || this.levelId, { pr: window.__ETAPA__ ? deprueba() : this.conSec(sec), sec }); }, 8300); // con la pandilla ya reunida y justo antes de la cuenta
    this.ganada = 0.001; if (!this.E.libera) { this.time.delayedCall(1500, () => { if (this.dead) return; this.ui.big(this.E.fin.toUpperCase(), 2400); sfx('win'); }); return; } this.time.delayedCall(900, () => { if (this.dead) return; this.mundo.libera(Math.max(...[...this.v.values()].map(v => v.x)) + 62); sfx('crash'); }); this.time.delayedCall(1700, () => { if (this.dead) return; const N = CHARACTERS.find(c => c.id === this.E.libera).name; this.ui.big(`¡${N.toUpperCase()} LIBRE!`, 2200); this.dice(`${N} se une a la pandilla`); sfx('win'); for (let i = 0; i < 7; i++) this.time.delayedCall(i * 380, () => { if (this.dead) return; const x = this.cam.x + az(-190, 190), y = az(-250, -150), c = Phaser.Utils.Array.GetRandom([ORO, AZUL, [0xff2a6a, 0xff9ad0, 0xffffff], [0x2fa84f, 0x8dff7a, 0xffffff]]); this.X.pixeles(x, y, 22, c); this.X.estrella(x, y, 90, c); sfx('boom', 1.7, 0.25); }); }); }

  // ---------- Proyectiles y objetos ----------
  nubes(s, dt) {
    const N = this.nub ??= new Map(), hay = new Set(); for (const p of s.pr) { if (p.k !== 'humo') continue; hay.add(p.id); let n = N.get(p.id); const S = (p.ho || 0) / 100, base = this.E.hondo ? capa(p.ho) : 20; if (!n) N.set(p.id, n = { k: 0, B: NUBE.map(([x, y, r], i) => ({ x, y, r, i, c: this.X.obj('tono_humo', 0, 0, 10).setDepth(base + (i < 3 ? -0.2 : 0.2)).setFlipX(!!(i % 2)) })) }); n.k = Math.min(1, n.k + dt * 5); const q = n.k * lim((170 - p.t) / 24, 0, 1); for (const b of n.B) b.c.setPosition(p.x / 100 + b.x * (0.4 + 0.6 * n.k) + Math.sin(this.now * 1.3 + b.i * 2) * 5, -p.y / 100 + S + b.y * 0.85 + Math.sin(this.now * 1.7 + b.i) * 4).setScale(Math.max(0.01, b.r / 220 * q)).setAlpha(b.i < 3 ? 0.68 : 0.45); }
    for (const [id, n] of N) if (!hay.has(id)) { n.B.forEach(b => b.c.destroy()); N.delete(id); }
  }
  dibujaTiros(s, k, dt, G) {
    this.nubes(s, dt); const hay = new Set(); for (const p of s.pr) { if (p.k === 'humo' || p.k === 'balon') continue; hay.add(p.id); let o = this.tiros.get(p.id); const mio = TIRO[p.k] || (p.p && p.m !== 'dev' && TIROS[p.k]), HO = this.E.hondo, S = (p.ho || 0) / 100, x = p.x / 100, y = -p.y / 100 + S, cae = p.k === 'cartel' || p.k === 'monedon' || p.k === 'maceta', w = cae && p.w > 0; if (!o) { o = { i: mio ? this.X.obj(mio[0], x, y, mio[1]) : p.k === 'nota' && this.textures.exists('o_migue_notas') && !this.textures.exists('av_cosas5') ? this.X.obj('migue_notas', x, y, 40).setDepth(21) : SUELTO[p.k] ? this.add.image(x, y, `av_${SUELTO[p.k]}`).setOrigin(0.5, RUEDA[p.k] ? 0.5 : 0.98).setScale(GRANDE) : p.k === 'expreso' || p.k === 'convoy' ? this.add.image(x, y, 'av_tren').setOrigin(0.5, 311 / 316).setScale(1 / 3) : cosa(this, CRUZA[p.k] ? dibujaCruce(p, 0) : p.k === 'rodillo' ? 'barril' : HO && p.k === 'agua' ? 'cubazo' : p.k === 'mecha' ? 'petardo' : p.k, x, y, 21), k: p.k, d: Math.sign(p.vx) || 1, n: s.n }; this.tiros.set(p.id, o); }
      const q = p.q || p.hs || w ? 0 : k - 1; o.i.setPosition(x + p.vx / 100 * q, p.q ? y - 14 : y + ((p.vh || 0) - p.vy) / 100 * q).setVisible(!w); if (HO) { o.i.setDepth(capa(p.ho) + 0.04); this.enSuelo(p, o, x, S, q); }
      if (p.k === 'charco') { o.n0 ??= this.now; const a = Math.min(1, (this.now - o.n0) / 0.12); o.i.setPosition(x, y + 3).setScale(a * 1.15 / 5, a / 5).setDepth(16.2); }
      else if (TIROS_CALLE[p.k]?.coche) this.deCalle(p, o, TIROS_CALLE[p.k]?.coche ? S : pie(this, x, S), dt); else if (HO && ['vomito', 'charcolejia', 'agua', 'lejia', 'jarra', 'petardo', 'mecha', 'bengala', 'bola', 'corcho', 'espuma'].includes(p.k)) this.deCalle(p, o, TIROS_CALLE[p.k]?.coche ? S : pie(this, x, S), dt);
      else if (p.k === 'plato' || p.k === 'nota' || p.k === 'multa' || p.k === 'tarjeta') o.i.setRotation(Math.sin(this.now * 20) * 0.22); else if (p.k === 'lazo' || p.k === 'disco' || p.k === 'alioli') o.i.rotation += dt * (p.k === 'alioli' ? 7 : 16) * (Math.sign(p.vx) || 1);
      else if (p.k === 'onda') { o.i.setScale(o.d / 5 * (1 + Math.sin(this.now * 30) * 0.06), 1 / 5 * (1 + Math.sin(this.now * 24) * 0.14)).setY(y + 13); if (s.n % 4 === 0 && o.e !== s.n) { o.e = s.n; this.X.humo(x - o.d * 12, y + 10, 15, 0xe8d8cc); } }
      else if (cae) { const t = lim(1 - y / -340, 0.25, 1); const Q = HO ? this.S : G; Q.fillStyle(0xb3223a, 0.25 + 0.35 * t).fillEllipse(x, S - 1, 62 * t, 14 * t); Q.lineStyle(2.4, 0xffcd46, 0.9).strokeEllipse(x, S - 1, 62, 14); }
      else if (p.k === 'papel' || p.k === 'llave' || p.k === 'cubito' || p.k === 'calderilla') o.i.rotation += dt * (p.k === 'papel' ? 9 : 13) * (Math.sign(p.vx) || 1); else if (p.k === 'pez') o.i.setFlipX(p.vx < 0).setRotation(Math.sin(this.now * 26) * 0.12); else if (p.k === 'pausa') o.i.setScale(mio[1] / o.i.height * (1 + Math.sin(this.now * 18) * 0.08)); else if (p.k === 'notas') o.i.setY(y + Math.sin(s.n * 0.35 + p.id) * 7).setRotation(Math.sin(s.n * 0.2 + p.id) * 0.2); else if (p.k === 'zapa') o.i.setRotation(0).setFlipX(p.vx < 0).setScale(mio[1] / o.i.height * (1 + Math.sin(this.now * 30) * 0.08), mio[1] / o.i.height); else if (p.k === 'pasta' && p.q) { if (!o.charco) { o.charco = 1; o.i.setTexture('o_peter_charco'); } o.i.setRotation(0).setScale(108 / o.i.width).setPosition(x, y).setDepth(16.6).setVisible(p.t < 210 || p.t % 12 < 7); } else if (p.k === 'azucar') o.i.setFlipX(p.vx < 0).setRotation(0).setScale(mio[1] / o.i.height * (1 + Math.sin(this.now * 22) * 0.1)); else if (p.k === 'ventana') o.i.setRotation(Math.sin(s.n * 0.3 + p.id) * 0.1); else if (mio && GATOS.has(p.k)) o.i.setFlipX(p.vx < 0).setRotation(-Math.sign(p.vx) * lim(p.vy / 1200, -0.6, 0.6)); else if (mio && !p.q) o.i.rotation += p.vx / 100 * dt * 1.6; else if (mio) o.i.rotation = 0;
      if (!mio && ESTELA.has(p.k) && !calma && Math.abs(p.vx) + Math.abs(p.vy) > 120 && s.n - (o.e || 0) > 1) { o.e = s.n; const i = o.i, g = this.add.image(i.x, i.y, i.texture.key, i.frame.name).setOrigin(i.originX, i.originY).setScale(i.scaleX, i.scaleY).setRotation(i.rotation).setFlipX(i.flipX).setTintFill(0xfff0d8).setAlpha(0.42).setDepth(i.depth - 0.01); this.tweens.add({ targets: g, alpha: 0, duration: 190, onComplete: () => g.destroy() }); }
      if (mio && p.on && !(p.k === 'pasta' && p.q) && !calma && s.n - (o.e || 0) > 2) { o.e = s.n; const c = PODERES[p.c].c, g = this.add.image(o.i.x, o.i.y, o.i.texture.key).setScale(o.i.scaleX).setRotation(o.i.rotation).setTintFill(p.k === 'lechuga' ? 0x8dff7a : c[1]).setAlpha(0.45).setDepth(HO ? o.i.depth - 0.01 : 19); this.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() }); } }
    for (const [id, o] of this.tiros) if (!hay.has(id)) { if (o.k === 'lata') { sfx('drink', 1.4, 0.6); this.X.rompeLata(o.i.x, o.i.y, o.d, o.i.y + 50); } o.i.destroy(); o.c?.destroy(); this.tiros.delete(id); }
  }
  // Lo que se marca en el suelo de la calle ancha: por qué línea viene el coche, dónde cae el cubo y la sombra de lo que vuela
  enSuelo(p, o, x, S, q) {
    const G = this.S, f = Math.floor(this.now * 9) % 2;
    const K = TIROS_CALLE[p.k]; if (K?.rueda) { G.fillStyle(0x120a10, 0.4).fillEllipse(x, pie(this, x, S), 46, 12); return; } if (K?.coche) { if (p.w > 0) { const h = K.wh / 100 - 3; const w = this.cameras.main.width / this.cam.z, X = this.cam.x - w / 2, d = Math.sign(p.vx); G.fillStyle(0xff2a2a, f ? 0.4 : 0.22).fillRect(X, S - h, w, h * 2); G.fillStyle(0xffcd46, 0.8).fillRect(X, S - h - 1, w, 2.4).fillRect(X, S + h - 1, w, 2.4); for (let i = 0; i < w / 90 + 1; i++) { const a = X + ((i * 90 + d * this.now * 260) % (w + 90) + w + 90) % (w + 90) - 45; G.fillTriangle(a - d * 12, S - 12, a - d * 12, S + 9, a + d * 14, S - 1.5); } } else G.fillStyle(0x120a10, 0.45).fillEllipse(x, S, K.an * 2.2, 22); return; }
    S = pie(this, x, S); if (p.k === 'agua' || p.k === 'lejia') { const c = caera(p), X = c.x / 100, Y = c.ho / 100, u = p.w > 0 ? 0.2 : 0.2 + 0.8 * c.u, k = p.k === 'agua' ? 0x5ac0f4 : 0xe8ff9a; G.fillStyle(k, 0.24).fillEllipse(X, Y, 84, 46); G.fillStyle(k, 0.5).fillEllipse(X, Y, 84 * u, 46 * u); G.lineStyle(5, 0x1c0d10, 0.8).strokeEllipse(X, Y, 86, 48).lineStyle(2.6, f ? 0xffffff : k).strokeEllipse(X, Y, 86, 48); return; }
    if (p.k === 'mecha') { const u = Math.min(1, p.t / 44), rx = 88, ry = 48; G.fillStyle(0xff2a2a, f ? 0.36 : 0.2).fillEllipse(x, S, rx, ry); G.fillStyle(0xff7a1e, 0.4).fillEllipse(x, S, rx * u, ry * u); G.lineStyle(5, 0x1c0d10, 0.8).strokeEllipse(x, S, rx + 2, ry + 2).lineStyle(2.6, f ? 0xffffff : 0xffcd46).strokeEllipse(x, S, rx + 2, ry + 2); return; }
    if (['espuma', 'vomito', 'charcolejia', 'cartel', 'monedon', 'maceta', 'onda'].includes(p.k) || p.k === 'pasta' && p.q) return; const h = Math.max(0, p.y / 100); G.fillStyle(0x120a10, 0.4 - Math.min(0.25, h / 900)).fillEllipse(x + p.vx / 100 * q, S, 30, 9);
  }
  deCalle(p, o, S, dt) {
    const i = o.i;
    if (p.k === 'rodillo') { i.setOrigin(0.5).setVisible(true).setScale(0.86 * talla('barril')).setRotation(p.w > 0 ? Math.sin(this.now * 34) * 0.12 : i.x / 24); if (!p.w && !calma && this.ses.s.n % 6 === 0 && o.e !== this.ses.s.n) { o.e = this.ses.s.n; this.X.humo(i.x + 18, i.y + 20, 16, 0xe8d8cc); } return; }
    if (p.k !== 'coche' && TIROS_CALLE[p.k]?.coche) { // lo que cruza en cada sitio
      const d = Math.sign(p.vx), n = this.ses.s.n, tren = p.k === 'expreso' || p.k === 'convoy'; i.setVisible(!(p.w > 0)); if (p.k === 'monedaza') i.setY(S - 42).setRotation(i.x / 42); else if (RUEDA[p.k]) i.setY(S - RUEDA[p.k][0]).setRotation(i.x / RUEDA[p.k][1]); else if (p.k === 'contenedor') { /* cuelga de la grúa: el cable sale de la argolla y se pierde por arriba */ const y = S - 9 + Math.sin(this.now * 5) * 3; i.setY(y).setScale(GRANDE); (o.c ??= this.add.rectangle(0, 0, 5, 700, 0x1c0d10).setOrigin(0.5, 1)).setPosition(i.x, y - i.displayHeight + 6).setDepth(i.depth - 0.01).setVisible(i.visible); } else if (SUELTO[p.k]) i.setY(S + 3 + Math.sin(this.now * 60) * 0.8).setScale(d * GRANDE, GRANDE).setRotation(p.k === 'bafle' ? Math.sin(this.now * 21) * 0.03 : 0); else { if (!tren) { const q = dibujaCruce(p, Math.floor(this.now * (p.k === 'ola' ? 6 : 18)) % 2); if (i.frame.name !== q) pon(i, q); } i.setY(S + (tren ? 3 : 2) + Math.sin(this.now * 60) * (p.k === 'ola' ? 0 : 0.8)).setScale(d * (tren ? 1 / 3 : talla(i.frame.name)), tren ? 1 / 3 : talla(i.frame.name)); }
      if (!p.w && !calma && n % 5 === 0 && o.e !== n) { o.e = n; this.X.humo(i.x - d * TIROS_CALLE[p.k].an, S - 6, p.k === 'ola' ? 30 : 20, p.k === 'ola' || p.k === 'bolanieve' ? 0xe4f6ff : 0xb8b4c4); } return;
    }
    if (p.k === 'coche') { const n = `coche${p.m}${Math.floor(this.now * 26) % 3}`; if (i.frame.name !== n) pon(i, n); i.setVisible(!(p.w > 0)).setY(S + 2 + Math.sin(this.now * 60) * 0.8).setScale(Math.sign(p.vx) * talla(n), talla(n)); if (!p.w && !calma && this.ses.s.n % 4 === 0 && o.e !== this.ses.s.n) { o.e = this.ses.s.n; this.X.humo(i.x - Math.sign(p.vx) * 92, S - 8, 24, 0xb8b4c4); } }
    else if (p.k === 'vomito' || p.k === 'charcolejia') { const a = Math.min(1, p.t / 9), z = lim((250 - p.t) / 30, 0.2, 1); i.setY(S).setScale(a * 1.2 / 5, a * 1.2 / 5).setAlpha(z).setDepth(16.2); }
    else if (p.k === 'espuma') { const a = Math.min(1, p.t / 9) * talla('espuma'), z = lim((296 - p.t) / 30, 0.2, 1); i.setY(S).setScale(a * (1 + Math.sin(this.now * 5) * 0.02), a).setAlpha(z).setDepth(16.2); }
    else if (p.k === 'mecha') { i.setY(S - 6 - Math.abs(Math.sin(p.t * 0.5)) * 3).setRotation(Math.sin(this.now * 50) * 0.12); if (!calma && this.ses.s.n % 3 === 0 && o.e !== this.ses.s.n) { o.e = this.ses.s.n; this.X.pixeles(i.x + 14, i.y - 6, 2, ORO); } }
    else if (p.k === 'bengala') { i.setScale(Math.sign(p.vx) * talla('bengala') * (1.25 + Math.sin(this.now * 44) * 0.12), talla('bengala') * 1.25); if (!calma && this.ses.s.n % 3 === 0 && o.e !== this.ses.s.n) { o.e = this.ses.s.n; this.X.humo(i.x - Math.sign(p.vx) * 18, i.y, 13, 0xffb08a); } }
    else if (p.k === 'corcho') i.setFlipX(p.vx < 0); else if (p.k === 'bola') i.rotation += dt * 20 * Math.sign(p.vx);
    else if (p.k === 'petardo') i.rotation += dt * 9 * (Math.sign(p.vx) || 1);
    else if (p.k === 'jarra') i.rotation += dt * 11 * (Math.sign(p.vx) || 1);
    else { const u = p.t / AZOTEA.vuela, cae = (AZOTEA.alto - p.y) / 100, z = 1 - u; i.x += (p.vx < 0 ? -40 : 40) * z; i.y += 26 * z; /* la olla está al final del brazo */ chorro(i, p.k, this.now, Math.min(ALTO * (0.8 + 0.5 * u), 16 + cae), 24 + 19 * Math.min(1, u * 3)).setVisible(!(p.w > 0)); } // sale del cubo y se va alargando
  }
  // Lo que se coge y se tira: cae, espera en el suelo, va en la mano, vuela o hace de trampa
  dibujaCosas(s, k, dt) {
    const hay = new Set(), yo = this.yo(s); let cerca = null;
    for (const p of s.cs) {
      hay.add(p.id); const T = COSAS[p.k], q = p.e === 1 || p.e === 4 ? 0 : k - 1; let o = this.cosas.get(p.id), x = p.x / 100 + p.vx / 100 * q, S = (p.ho || 0) / 100, HO = this.E.hondo, y = S - p.y / 100 + T.r - T.h / 2 + ((p.vh || 0) - p.vy) / 100 * q, d = HO ? capa(p.ho) : 17, r = 0; if (!o) this.cosas.set(p.id, o = { i: this.X.obj(HO && CARAS[p.k] ? 't_' + CARAS[p.k][p.id % CARAS[p.k].length] : 'cosa_' + p.k, x, y, T.h), g: 0 }); const i = o.i; let h = T.h;
      if (p.e === 0) r = Math.sin(this.now * 7) * 0.2; else if (p.e === 1) { y -= calma ? 0 : Math.abs(Math.sin(this.now * 3.4 + p.id)) * 5; if (yo && !yo.ob && cogible(s, yo) && Math.abs(yo.x - p.x) < 4200 && Math.abs(yo.y - p.y) < 5000 && (!HO || Math.abs(yo.ho - p.ho) < 2800)) cerca = [x, HO ? pie(this, x, S) + 15 : y - h / 2 - 13]; }
      else if (p.e === 4) { if (p.k === 'charco') { d = HO ? capa(p.ho - 700) : 16; y = S - p.y / 100 - 2; i.setAlpha(Math.min(1, (T.vida - p.t) / 40)); } else { if (!o.c) { o.c = 1; i.setTexture('o_cosa_cascara'); } h = 16; y = S - p.y / 100 - 7; } }
      else if (p.e === 2) { const f = s.a.find(a => a.pid === p.p), v = this.v.get(p.p); if (!f || !v) continue; const sube = v.A?.clips?.lleva ? (o.alza = lerp(o.alza || 0, f.e === 'quieto' || f.m === 'tira' ? 1 : 0, 1 - Math.exp(-dt * 24))) : 0, a = Math.max(sube, f.e === 'golpe' && f.m.startsWith('tira') ? Math.min(1, f.t / 6) : 0); x = v.x + v.face * lerp(28, 2, a); y = v.y - lerp(54, 112, a) + Math.sin(this.now * 7) * (f.e === 'quieto' ? 1 : 2.4); r = v.face * lerp(0.2, -0.5, a); d = v.im.depth + 0.02; }
      else { o.g += (T.que === 'rueda' && !p.vy ? p.vx / 100 / (T.h / 2) : Math.sign(p.vx) * 0.24) * dt * 60; r = p.k === 'cohete' ? Math.sign(p.vx) * 1.571 - Math.atan2(p.vy, Math.abs(p.vx)) * Math.sign(p.vx) : o.g; if (!HO) d = 21.5; if (p.k === 'cohete' && s.n - (o.e || 0) > 1) this.X.pixeles(x - Math.sign(p.vx) * 24, y, 3, [0xffcd46, 0xff7a2a, 0xffffff]); if (s.n - (o.e || 0) > 5) { o.e = s.n; this.X.humo(x - Math.sign(p.vx) * 14, y, 13, 0xe8d8cc); } }
      if (HO && p.e !== 2 && p.k !== 'charco') this.S.fillStyle(0x120a10, 0.34).fillEllipse(x, pie(this, x, S), h * 0.9, 9);
      i.setPosition(x, y).setRotation(r).setScale(h / i.height).setDepth(d).setVisible(p.e !== 1 || p.t < 1380 || p.t % 12 < 7); if (p.k === 'cohete' && p.e === 3 && p.vx < 0) i.setScale(-i.scaleX, i.scaleY); if (p.k === 'caja') { const u = MECHA - p.u, v = u < 240 && Math.floor(s.n / (u < 110 ? 5 : 10)) % 2; i.setTint(v ? 0xff6a4a : 0xffffff); if (v) i.setScale(i.scaleX * 1.08); if (s.n - (o.ch || 0) > 9) { o.ch = s.n; this.X.pixeles(x + h * 0.3, y - h * 0.55, 3, [0xffcd46, 0xff7a2a, 0xffffff]); } } this.brilla(o, p.e === 1 && i.visible, x, y, h);
    }
    for (const [id, o] of this.cosas) if (!hay.has(id)) { o.i.destroy(); o.i.luz?.destroy(); this.cosas.delete(id); }
    if (cerca && !this.pista) this.pista = this.add.text(0, 0, '', { fontFamily: 'Anton', fontSize: 15, color: '#ffe23a', stroke: '#12060a', strokeThickness: 5, resolution: 3 }).setOrigin(0.5).setDepth(36); if (this.pista) { this.pista.setVisible(!!cerca); if (cerca) { const t = `${tecla('golpe')}: COGER`; if (this.pista.text !== t) this.pista.setText(t); this.pista.setPosition(this.cabe(cerca[0], this.pista.width), cerca[1] + Math.sin(this.now * 8) * 2); } }
  }
  dibujaObjetos(s, k) { const hay = new Set(); for (const o of s.ob) { hay.add(o.id); let i = this.obs.get(o.id); if (!i) this.obs.set(o.id, i = cosa(this, o.k === 'chapa' ? 'oro0' : o.k, 0, 0, 15, o.k === 'chapa' || OBJETOS[o.k].vale ? 1 : 1.15)); const x = o.x / 100, y = ((o.ho || 0) - o.y) / 100 - (o.k === 'chapa' || OBJETOS[o.k].vale ? 13 : 3); if (this.E.hondo) i.setDepth(capa(o.ho)); i.setPosition(i.vis ? lerp(i.x, x, 0.6) : x, i.vis ? lerp(i.y, y, 0.6) : y).setVisible(o.t < 720 || o.t % 10 < 6); i.vis = 1; if (o.k === 'chapa') pon(i, giro(this.now)); else { const b = calma ? 0 : Math.abs(Math.sin(this.now * 3.4 + o.id)) * 4; i.setY(i.y - (b - (i.bote || 0))); i.bote = b; this.brilla({ i }, i.visible, i.x, i.y - i.displayHeight * (i.originY - 0.5), i.displayHeight); } } for (const [id, i] of this.obs) if (!hay.has(id)) { i.luz?.destroy(); i.destroy(); this.obs.delete(id); } }
  // Lo que se coge: un resplandor suave por detrás, sin línea alrededor
  brilla({ i }, ve, x, y, h) { if (!i.luz) { if (!ve) return; i.luz = this.add.image(x, y, 'e_luz').setTint(0xffcf5a).setBlendMode(1); } i.luz.setVisible(ve).setPosition(x, y).setDisplaySize(h * 2.3, h * 2.3).setAlpha(calma ? 0.4 : 0.36 + 0.14 * Math.sin(this.now * 4 + x)).setDepth(i.depth - 0.01); }

  // Cámara de la calle ancha: cuantos más juguéis, más calle se ve y más pequeños salís. Encuadra a todo el grupo y se aleja si se separa
  camaraAncha(s, dt) {
    const c = this.cameras.main, W = c.width, H = c.height, alto = H > W * 1.1, dedo = input.control === 'tactil', C = this.cam, f = this.yo(s), v = this.v.get(f.pid); if (!v) return; const Z = zona(s), E = this.E, n = lim(s.a.length, 1, 5) - 1, pie = dedo && !alto ? 196 : 160;
    const L = s.a.filter(p => p.e !== 'ko' || s.a.length < 2).map(p => this.v.get(p.pid)).filter(Boolean); if (!L.length) L.push(v); const xs = L.map(o => o.x), x0 = Math.min(...xs), x1 = Math.max(...xs), solo = L.length < 2;
    const an = Math.max((alto ? [430, 480, 530, 580, 620] : [640, 700, 770, 840, 900])[n], x1 - x0 + 170), al = Math.max([400, 440, 480, 520, 560][n], Z?.jefe ? 440 : 0) + (pie - 160); let z = Math.min(W / an, H / al); C.z = C.z ? lerp(C.z, z, 1 - Math.exp(-dt * 2.4)) : z; z = C.z; const vw = W / z, vh = H / z;
    let tx = solo ? L[0].x + (Z ? 0 : (s.a.find(p => this.v.get(p.pid) === L[0])?.f || 1) * Math.min(60, vw * 0.1)) : (x0 + x1) / 2; if (Z?.jefe && solo) { const b = [...this.bs.values()].find(q => q.jefe); if (b) tx = (tx * 1.3 + b.x) / 2.3; }
    const ini = C.a === null, m = 1 - Math.exp(-dt * 3.5); let a = Z ? Z.x0 - 24 : -20, b = Z ? Z.x1 + 24 : E.largo + 60; if (dedo && !alto) { tx += vw * 0.08; b += vw * 0.24; if (Z) a -= vw * 0.12; } if (ini) { C.a = a; C.b = b; } if (!Z) { C.a = a; C.b = b; } else { C.a = lerp(Math.max(C.a, C.x - vw / 2 - 80), a, m); C.b = lerp(Math.min(C.b, C.x + vw / 2 + 80), b, m); }
    tx = C.b - C.a > vw ? lim(tx, C.a + vw / 2, C.b - vw / 2) : (C.a + C.b) / 2; if (ini) C.x = tx; C.x = lerp(C.x, tx, 1 - Math.exp(-dt * 5)); if (!solo) C.x = x1 - x0 + 90 < vw ? lim(C.x, x1 + 45 - vw / 2, x0 - 45 + vw / 2) : (x0 + x1) / 2; // nadie se sale
    const ty = alto ? 60 - vh * 0.1 : pie - vh / 2; C.y = ini ? ty : lerp(C.y, ty, 1 - Math.exp(-dt * 5)); this.encuadra(s, dt, C.x, C.y, z, vw, vh);
  }
  // ---------- Cámara: sigue a tu cabro, mira un poco por delante y se cierra en las emboscadas ----------
  camara(s, dt) {
    if (this.E.hondo) { this.camaraAncha(s, dt); return; }
    const c = this.cameras.main, W = c.width, H = c.height, alto = H > W * 1.1, dedo = input.control === 'tactil', C = this.cam, f = this.yo(s), v = this.v.get(f.pid); if (!v) return; const Z = zona(s), E = this.E, suelo = alto ? 0.62 : dedo ? 0.78 : 0.86, jefe = Z?.jefe;
    let z = Math.min(W / (alto ? 420 : 640), H / (jefe ? 440 : 400)); C.z = C.z ? lerp(C.z, z, 1 - Math.exp(-dt * 3)) : z; z = C.z; const vw = W / z, vh = H / z, vivo = s.a.find(p => p.pid === f.pid && p.e !== 'ko') || s.a.find(p => p.e !== 'ko') || f, w = this.v.get(vivo.pid) || v;
    let tx = w.x + (Z ? 0 : vivo.f * Math.min(60, vw * 0.11)); if (jefe) { const b = [...this.bs.values()].find(q => q.jefe); if (b) tx = (w.x * 1.3 + b.x) / 2.3; } const ini = C.a === null; let a = Z ? Z.x0 - 24 : -20, b = (Z ? Z.x1 + 24 : E.largo + 60) + (dedo && !alto ? vw * 0.3 : 0); if (dedo && !alto) { tx += vw * 0.12; if (Z) a -= vw * 0.14; } // sitio para los botones
    if (C.a === null) { C.a = a; C.b = b; } const m = 1 - Math.exp(-dt * 3.5); if (!Z) { C.a = a; C.b = b; } else { C.a = lerp(Math.max(C.a, C.x - vw / 2 - 80), a, m); C.b = lerp(Math.min(C.b, C.x + vw / 2 + 80), b, m); }
    tx = C.b - C.a > vw ? lim(tx, C.a + vw / 2, C.b - vw / 2) : Z ? lim(tx, C.b - vw / 2, C.a + vw / 2) : tx; if (ini) C.x = tx; C.x = lerp(C.x, tx, 1 - Math.exp(-dt * (Math.abs(tx - C.x) > 300 ? 5 : 6.5)));
    // La altura solo se mueve cuando hace falta, para que un salto no maree
    const base = -vh * (suelo - 0.5), sube = Math.max(0, -w.y - 78); if (vivo.gr || sube > 60 || w.y > -40) C.ty = base - sube * (vivo.gr ? 0.92 : 0.8); C.y = lerp(C.y, C.ty ?? base, 1 - Math.exp(-dt * 5)); if (ini) C.y = base;
    this.encuadra(s, dt, C.x, C.y, z, vw, vh);
  }
  // Lo que se añade al encuadre: acercarse al súper, la jaula al ganar, golpes y temblores
  encuadra(s, dt, x, y, z, vw, vh) {
    const c = this.cameras.main, C = this.cam, F = this.foco; if (F) { F.t += dt; const o = F.v || F.b, d = F.d || 1.6, k = o?.im?.scene ? Math.min(1, F.t / 0.12) * lim((d - F.t) / 0.25, 0, 1) : 0; if (F.t > d) this.foco = null; if (!calma) { z *= 1 + 0.32 * k; x = lerp(x, o?.x ?? x, k * 0.75); y = lerp(y, (o?.y ?? 0) - 60, k * 0.6); } }
    if (this.ganada && this.mundo.jx) { const t = this.ganada += dt, k = Math.min(1, t / 0.6) * lim((2.1 - t) / 0.7, 0, 1); x = lerp(x, lim(this.mundo.jx - 30, C.a + vw / 2, C.b - vw / 2), k * k * (3 - 2 * k)); } // primero la jaula y luego la pandilla
    if (this.globo?.active) this.globo.setVisible(!this.marca.pista); // el consejo lo taparía a medias
    this.golpeZ *= Math.exp(-dt * 10); if (!calma) z *= 1 + this.golpeZ; this.tiembla *= Math.exp(-dt * 11); const T = this.tiembla; C.w = vw; const G = this.globo?.o; if (G?.lado) this.globo.setVisible(Math.abs(G.x - G.lado * 112 - x) < vw / 2); /* el del abuelo, solo si se le ve */ if (this.globo) this.globo.setPosition(lim(this.globo.o.x, x - vw / 2 + 80, x + vw / 2 - 80), Math.max(this.globo.o.y - 178, y - vh / 2 + 74));
    this.mundo.paso(s, dt, { x, y, w: vw, h: vh }); c.setVisible(true).setZoom(z).centerOn(x + az(-0.5, 0.5) * T, y + az(-0.5, 0.5) * T); c.preRender();
  }
}

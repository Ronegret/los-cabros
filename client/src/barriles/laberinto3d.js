// Barrilazo en 3D: el laberinto con cajas, pilares, barriles y chorros de verdad, y los cabros y los malos de cómic de pie entre ellos. Las reglas y los avisos los lleva escena.js; aquí solo se enseña.
import { conRuido } from '../tres/particulas3d.js';
import { CHARACTERS } from '../../../shared/config.js';
import { ANCHO, ALTO, MECHA, FUEGO, CAIDO, RESCATA, MALOS, TREN, tren, zona, rondas } from '../../../shared/barriles/motor.js';
import { Vista, foto, lienzo, barril, ponBarril, calma, az } from '../tres/vista.js';
import { COLOR } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { CALLE, BANDA, KP } from '../aventura/hoja.js';
import { PIEL, TALLA, MALA, ICONO, LADOS, BIRRA } from './escena.js';

const C = 2, K = C / 64, PI = Math.PI, MX = ANCHO * C / 2, MZ = ALTO * C / 2, CAJA = 1.5, PILAR = 1.72, FIG = 88 * K, TINTA = '#1c1016', CLIPS = ['reposo', 'anda', 'baile', 'tirado'], DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const X = v => v * C / 1000 - MX, Z = v => v * C / 1000 - MZ, cx = c => (c % ANCHO + 0.5) * C - MX, cz = c => (Math.floor(c / ANCHO) + 0.5) * C - MZ, hex = c => `#${c.toString(16).padStart(6, '0')}`;
// Luz, alrededores y el dibujo de la tapa de cada pieza. marco: las paredes bajas
const SITIO = {
  bodega: { fondo: '#150c12', tinte: '#8a7478', marco: ['#7a5560', '#3c2430'], sol: '#ffdcae', fuerza: 2.5, ambiente: 1.5, cielo: '#ffe8cc', suelo: '#6a4650', luces: ['#ffab4a', '#ffab4a', '#ffab4a', '#ffab4a', '#ffab4a'], caja: 'madera', caja2: 'vino', pilar: 'piedra' },
  metro: { fondo: '#14161e', tinte: '#7c8490', marco: ['#77848e', '#343c46'], sol: '#fff4e0', fuerza: 2.4, ambiente: 1.6, cielo: '#eef4ff', suelo: '#5a6068', luces: ['#ffe0a0', '#ffe0a0', '#ffe0a0'], caja: 'maleta', caja2: 'maleta2', pilar: 'piedra' },
  puerto: { fondo: '#10131e', tinte: '#7a8494', marco: ['#70808e', '#303a46'], sol: '#ffe6c4', fuerza: 2.5, ambiente: 1.5, cielo: '#e0ecff', suelo: '#505868', luces: ['#ffc46a', '#ffc46a'], caja: 'correas', caja2: 'correas2', pilar: 'chapa' },
  disco: { fondo: '#0a0618', tinte: '#6a4aa0', marco: ['#6a3cc0', '#24104e'], sol: '#e0c8ff', fuerza: 1.9, ambiente: 1.7, cielo: '#e8d4ff', suelo: '#4a2a8a', luces: ['#ff3fb0', '#2fd8ff', '#ffb02e', '#a04aff'], baila: true, caja: 'negro', caja2: 'azul', pilar: 'neon' },
  nieve: { fondo: '#6f9ac2', tinte: '#dce8f4', marco: ['#f4fbff', '#9cc4e0'], sol: '#fff0d8', fuerza: 1.7, ambiente: 1.25, cielo: '#dcecff', suelo: '#86aed0', luces: [], nieva: true, caja: 'hielo', caja2: 'tablon', pilar: 'nevada' },
};
const tablas = (g, a, b, n = 4) => { const h = 256 / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * h, 256, h); g.fillStyle = '#00000022'; for (let j = 0; j < 7; j++) g.fillRect(az(0, 120), i * h + az(6, h - 6), az(40, 140), 2); g.fillStyle = '#1c1016cc'; g.fillRect(0, i * h - 2, 256, 4); } };
const canto = (g, c, w = 26) => { g.strokeStyle = TINTA; g.lineWidth = w + 8; g.strokeRect(0, 0, 256, 256); g.strokeStyle = c; g.lineWidth = w; g.strokeRect(0, 0, 256, 256); };
const maleta = (a, b) => g => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff30'; g.lineWidth = 3; g.strokeRect(16, 16, 224, 224); g.fillStyle = b; for (const x of [54, 176]) { g.fillRect(x, 0, 26, 256); g.fillStyle = '#00000050'; g.fillRect(x + 22, 0, 4, 256); g.fillStyle = b; } g.lineWidth = 22; g.strokeStyle = TINTA; g.beginPath(); g.moveTo(92, 128); g.lineTo(164, 128); g.stroke(); g.lineWidth = 13; g.strokeStyle = b; g.stroke(); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.fillStyle = '#9aa0a8'; g.beginPath(); g.arc(x * 256, y * 256, 38, 0, 7); g.fill(); } };
const correas = c => g => { tablas(g, '#d9b48c', '#cda67c'); g.fillStyle = TINTA; g.fillRect(50, 0, 34, 256); g.fillRect(172, 0, 34, 256); g.fillStyle = c; g.fillRect(54, 0, 26, 256); g.fillRect(176, 0, 26, 256); canto(g, '#b98e62', 16); };
const nevada = g => { g.fillStyle = '#e4f0fa'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#c8deef' : '#f6fbff'; g.beginPath(); g.ellipse(az(30, 226), az(30, 226), az(20, 50), az(10, 24), az(0, 3), 0, 7); g.fill(); } };
const TAPA = {
  tablon: g => { tablas(g, '#9a6a44', '#86582f'); g.fillStyle = '#f4faff'; for (const [x, y, a, b] of [[40, 30, 80, 46], [200, 60, 74, 40], [90, 226, 110, 40], [236, 200, 50, 64]]) { g.beginPath(); g.ellipse(x, y, a, b, 0.2, 0, 7); g.fill(); } canto(g, '#6e4626', 12); },
  madera: g => { tablas(g, '#a67a4c', '#96693e'); canto(g, '#7c5230'); }, piedra: g => { g.fillStyle = '#8f8f96'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#7c7c8455' : '#a8a8ae55'; g.beginPath(); g.ellipse(az(0, 256), az(0, 256), az(8, 34), az(6, 20), az(0, 3), 0, 7); g.fill(); } g.strokeStyle = '#3a3a42'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, 0); g.lineTo(70, 60); g.lineTo(52, 110); g.moveTo(256, 90); g.lineTo(200, 120); g.lineTo(170, 190); g.lineTo(190, 256); g.stroke(); },
  vino: g => { g.fillStyle = '#3a1a1a'; g.fillRect(0, 0, 256, 256); for (const x of [72, 128, 184]) for (const y of [72, 128, 184]) { g.fillStyle = '#0e1a10'; g.beginPath(); g.arc(x, y, 25, 0, 7); g.fill(); g.fillStyle = '#4f8a4a'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); g.fillStyle = '#d8a86a'; g.beginPath(); g.arc(x - 1, y - 1, 11, 0, 7); g.fill(); } canto(g, '#b07a48', 44); },
  maleta: maleta('#8a5034', '#5e3220'), maleta2: maleta('#4a8f8f', '#2c5c62'), correas: correas('#2a66c0'), correas2: correas('#2aa83a'), nevada,
  chapa: g => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c05048' : '#a63e38'; g.fillRect(i * 32, 0, 32, 256); g.fillStyle = '#1c101640'; g.fillRect(i * 32, 0, 4, 256); } canto(g, '#8a3a34', 24); },
  negro: g => { g.fillStyle = '#2c2c34'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#383842'; g.fillRect(26, 26, 204, 204); g.fillStyle = '#ffc44a'; g.fillRect(0, 246, 256, 10); g.fillStyle = '#c85aff'; g.fillRect(0, 0, 10, 256); g.fillRect(246, 0, 10, 256); }, azul: g => { g.fillStyle = '#245a74'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2f7390'; g.fillRect(24, 24, 208, 208); for (const x of [56, 104, 152, 200]) { g.fillStyle = '#7dffd8'; g.beginPath(); g.arc(x, 200, 14, 0, 7); g.fill(); } },
  neon: g => { g.fillStyle = '#4a2c92'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6a46c0'; g.fillRect(24, 24, 208, 208); g.fillStyle = '#9a7af0'; g.beginPath(); g.moveTo(40, 150); g.lineTo(150, 40); g.lineTo(190, 40); g.lineTo(40, 190); g.fill(); g.strokeStyle = '#ff5ab8'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); },
  hielo: g => { g.fillStyle = '#b4e0f6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffffd0'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(az(0, 256), 0); g.lineTo(az(60, 200), az(60, 200)); g.lineTo(i % 2 ? 256 : 0, az(0, 256)); g.stroke(); } g.strokeStyle = '#5a9cc4'; g.lineWidth = 6; g.strokeRect(3, 3, 250, 250); },
};

export class Laberinto3D extends Vista {
  constructor(esc) {
    const S = SITIO[esc.es]; super({ ...S, area: 18, reflejo: 0.4 }); this.sol.shadow.mapSize.setScalar(1024); // en el portátil, el doble daba tirones y no se nota
    Object.assign(this, { esc, S, g: null, clave: '', gente: new Map(), ene: new Map(), bar: [], pre: new Map(), obj: {}, cai: [], sinPuerta: 0, px: 0, kits: new Map() });
  }
  async prepara(ids) {
    const es = this.esc.es, B = k => foto(`barriles/${k}.webp`), R = rondas({ es }), malos = new Set([...R.flatMap(r => [...r.m, r.mas]), 'barra', 'ladron']);
    const [fondo, caja, caja2, pilar, hierro, s0, s1, tr] = await Promise.all([B(`fondo-${es}`), B(`caja-${es}`), es === 'bodega' ? null : B(`caja-${es}2`), B(`pilar-${es}`), B('refuerzo'), B('salida0'), B('salida1'), es === 'metro' ? B('tren') : null, this.figuras(ids, CLIPS, this.movil ? 170 : 220), this.bichos(malos), ...Object.values(ICONO).map(async k => { this.obj[k] = await foto(`poderes/obj/${k}.webp`); })]);
    if (!this.r) return; if (!fondo || !caja || !pilar) throw new Error('faltan dibujos del laberinto'); this.im = { fondo, caja, caja2, pilar, hierro, s0, s1, tr }; this.sala(); this.piezas(); this.encaja(); this.g = 1;
  }
  lamb(o) { return new this.T.MeshLambertMaterial(o); }
  // Los malos, recortados de sus láminas en una pequeña para cada uno
  async bichos(L) {
    const es = this.esc.es, jefe = this.esc.jefe, P = ['anda1', 'anda2', 'anda3', 'anda4', 'anda5', 'anda6', 'anda7', 'anda8', 'avisa', 'ataca', 'dano'], F = new Map(), trae = f => F.get(f) || F.set(f, foto(f)).get(f);
    await Promise.all([...L].map(async k => {
      const q = PIEL[es]?.[k], suyo = k === jefe && k !== 'bombo', e0 = this.movil ? 1.7 : 2.3; let z, T; if (suyo) { z = 122 / 570; T = await Promise.all(['andar', 'quieto', 'andar', 'quieto', 'andar', 'quieto', 'andar', 'quieto', 'aviso', 'ataque', 'golpeado'].map(async c => [await trae(`bosses/${k}/${c}.webp`), [0, 0, 700, 700, 350, 632], 700])); }
      else if (q) { const I = await trae(`aventura/banda_${q}.webp`), A = BANDA[`banda_${q}`]; z = 0.86 / KP * 1.06; T = P.map(c => [I, A[`${q}_${c}`] || A[`${q}_ataca`], 0]); } else { const I = await trae('aventura/cosas7.webp'); z = TALLA[k] / KP; T = P.map(c => [I, CALLE[`${k}_${c}`], 2560]); }
      const e = z * e0, m = {}, W = 2048; let x = 2, y = 2, fila = 0; T.forEach(([, a], i) => { const w = Math.ceil(a[2] * e), h = Math.ceil(a[3] * e); if (x + w + 2 > W) { x = 2; y += fila + 4; fila = 0; } m[P[i]] = [[x, y, w, h, a[4] * e, a[5] * e]]; x += w + 4; fila = Math.max(fila, h); });
      const [c, g] = lienzo(W, y + fila + 2); g.imageSmoothingQuality = 'high'; T.forEach(([I, a, r], i) => { if (!I) return; const u = r ? I.width / r : 1, d = m[P[i]][0]; g.drawImage(I, a[0] * u, a[1] * u, a[2] * u, a[3] * u, d[0], d[1], d[2], d[3]); }); if (!this.r) return;
      this.figs.set(`malo_${k}`, { c, m, alto: e0 / K, mat: new this.T.MeshBasicMaterial({ map: this.tex(c), alphaTest: 0.35, transparent: true, side: this.T.DoubleSide }) });
    }));
  }
  // ---------- Escenario: suelo del tablero, paredes bajas, pared del fondo y la calle ----------
  sala() {
    const T = this.T, { fondo: F } = this.im, S = this.S, q = F.width / 1036, corta = (x, y, w, h, W = Math.round(w * q), H = Math.round(h * q)) => { const [c, g] = lienzo(W, H); g.drawImage(F, x * q, y * q, w * q, h * q, 0, 0, W, H); return c; };
    const s = this.pon(new T.PlaneGeometry(ANCHO * C, ALTO * C), this.lamb({ map: this.tex(corta(38, 134, 960, 576)) }), 0, 0, 0); s.rotation.x = -PI / 2; s.castShadow = false;
    const [d, g] = lienzo(512); g.drawImage(F, 76 * q / 2, (134 + 64) * q, 64 * 4 * q, 64 * 1 * q, 0, 0, 512, 128); for (let i = 1; i < 4; i++) g.drawImage(d, 0, 0, 512, 128, 0, i * 128, 512, 128); this.piso(d, 15, -1.3, S.tinte, S.fondo, 42).renderOrder = -3; // suelo, zócalo y pared del fondo se pintan primero: así la pared no corta la cabeza de quien va por la fila de arriba
   
    const losa = this.tex(corta(38, 710, 960, 30)), m1 = this.lamb({ map: losa }), m2 = this.lamb({ color: S.marco[1] }), tapa = [m2, m2, m1, m2, m2, m2], w = 1, alto = 0.62;
    this.pon(new T.BoxGeometry(ANCHO * C + w * 2, alto + 1.3, w), tapa, 0, (alto - 1.3) / 2, MZ + w / 2); const lado = new T.BoxGeometry(ALTO * C, alto + 1.3, w); for (const k of [-1, 1]) { const o = this.pon(lado, tapa, k * (MX + w / 2), (alto - 1.3) / 2, 0); o.rotation.y = k * PI / 2; }
    // La pared del fondo, con copias más oscuras a los lados para las pantallas anchas
    const alta = 134 * K + 0.1, an = 1036 * K, mp = this.tex(corta(0, 0, 1036, 134)), pared = new T.PlaneGeometry(an, alta); for (const k of [-1, 0, 1]) { const p = new T.Mesh(pared, new T.MeshBasicMaterial({ map: mp, color: k ? '#8a8090' : '#ffffff', side: T.DoubleSide, depthWrite: false })); p.renderOrder = -1; p.position.set(k * an, alta / 2 - 0.02, -MZ - 0.05); p.scale.x = k ? -1 : 1; this.e.add(p); const b = new T.Mesh(new T.PlaneGeometry(an, 1.4), new T.MeshBasicMaterial({ color: S.fondo })); b.renderOrder = -2; b.position.set(k * an, -0.7, -MZ - 0.06); this.e.add(b); }
    this.pon(new T.BoxGeometry(an * 3, 0.35, 0.7), m2, 0, alta + 0.1, -MZ - 0.4);
    S.luces.forEach((c, i, L) => { const x = L.length > 1 ? (i / (L.length - 1) - 0.5) * (an - 7) : 0, h = this.halo(c, 7, 0.5); h.position.set(x, 0.05, -MZ + 1.5); h.userData = { x, i }; (this.focos ??= []).push(h); });
    if (S.nieva) { const n = this.movil ? 60 : 130; this.copos = new T.InstancedMesh(new T.SphereGeometry(0.07, 5, 4), new T.MeshBasicMaterial({ color: '#ffffff' }), n); this.copos.frustumCulled = false; this.cp = [...Array(n)].map(() => [az(-20, 20), az(0, 12), az(-10, 11), az(0.8, 2)]); this.e.add(this.copos); }
  }
  // Un cubo con un dibujo para los lados y otro para la tapa, en una sola lámina
  cubo(w, h, d, lado, tapa, r = 0.07) {
    const T = this.T, geo = new T.RoundedBoxGeometry(w, h, d, 2, r), uv = geo.attributes.uv, n = uv.count / 6, [c, g] = lienzo(512, 256); g.save(); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); lado(g); g.restore(); g.save(); g.translate(256, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); tapa(g); g.restore();
    for (let i = 0; i < uv.count; i++) { const t = Math.floor(i / n) === 2; uv.setX(i, (t ? 0.5 : 0) + (0.01 + uv.getX(i) * 0.98) / 2); } geo.clearGroups(); geo.translate(0, h / 2, 0); return [geo, this.lamb({ map: this.tex(c) })];
  }
  tropa([geo, mat], n, sombra = true) { const m = new this.T.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = sombra; this.e.add(m); return m; }
  piezas() {
    const T = this.T, I = this.im, S = this.S, N = ANCHO * ALTO, es = this.esc.es, cara = (im, a = 100, m = 0) => g => g.drawImage(im, m, a, 256 - m * 2, 296 - a - m, 0, 0, 256, 256), raro = es === 'disco' || es === 'nieve';
    const vino = g => { tablas(g, '#a8683c', '#98592f'); canto(g, '#7a4322', 20); g.font = '78px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5c1420'; g.fillText('VINO', 128, 134); };
    this.cajas = [this.tropa(this.cubo(1.86, CAJA, 1.86, cara(I.caja), TAPA[S.caja]), N), this.tropa(this.cubo(1.86, CAJA, 1.86, I.caja2 ? cara(I.caja2, raro ? 92 : 100, raro ? 14 : 0) : vino, TAPA[S.caja2]), N)];
    this.pilares = this.tropa(this.cubo(1.94, PILAR, 1.94, cara(I.pilar, es === 'nieve' ? 110 : 100, es === 'disco' ? 14 : 0), TAPA[S.pilar], es === 'nieve' ? 0.2 : 0.09), N);
    { const fl = g => { g.drawImage(I.hierro, 0, 40, 256, 252, 0, 0, 256, 256); }, [geo, mat] = this.cubo(1.94, CAJA + 0.07, 1.94, fl, g => { for (const x of [34, 176]) { g.fillStyle = TINTA; g.fillRect(x, 0, 44, 256); g.fillStyle = '#8b96a1'; g.fillRect(x + 6, 0, 32, 256); g.fillStyle = '#c8d0d8'; for (const y of [40, 128, 216]) { g.beginPath(); g.arc(x + 22, y, 9, 0, 7); g.fill(); } } g.fillStyle = TINTA; g.fillRect(0, 106, 256, 44); g.fillStyle = '#a4aeb8'; g.fillRect(0, 112, 256, 32); }, 0.05); mat.alphaTest = 0.5; this.hierros = this.tropa([geo, mat], N); }
    // Chorro: tres capas, de la cerveza oscura a la espuma, más burbujas
    const tubo = new T.CylinderGeometry(1, 1, C, 14, 1).rotateZ(PI / 2), bola = new T.SphereGeometry(1, 14, 10), luz = () => new T.MeshBasicMaterial({ color: '#ffffff' }), birra = () => conRuido(this, luz(), 'float n = texture2D(ruido, vR.xz * 0.21 + uT * vec2(0.5, 0.33)).r, m = texture2D(ruido, vR.zx * 0.37 - uT * vec2(0.42, 0.61)).g; diffuseColor.rgb *= 0.66 + 0.75 * n * m + 0.25 * smoothstep(0.55, 0.75, n); diffuseColor.rgb += smoothstep(0.62, 0.8, m) * 0.22;'); this.chorro = [0, 1, 2].map(() => [this.tropa([tubo, birra()], N, false), this.tropa([bola, birra()], N * 2, false)]); this.espuma = this.tropa([new T.SphereGeometry(1, 7, 6), luz()], 400, false);
    const pl = () => new T.PlaneGeometry(1, 1).rotateX(-PI / 2); this.marcas = this.tropa([pl(), new T.MeshBasicMaterial({ transparent: true, opacity: 0.55, depthWrite: false })], N * 2, false); this.brasas = this.tropa([pl(), new T.MeshBasicMaterial({ map: this.luzTex, transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending })], N, false);
    // Trampilla: cerrada o abierta con su luz
    const P = this.puerta = new T.Group(), hoja = im => { const [c, g] = lienzo(256); g.drawImage(im, 12, 52, 232, 232, 0, 0, 256, 256); const o = this.pon(new T.BoxGeometry(1.8, 0.14, 1.8), [0, 0, 1, 0, 0, 0].map(t => (t ? this.lamb({ map: this.tex(c) }) : (this.acero ??= this.lamb({ color: '#8b96a1' })))), 0, 0.07, 0, P); return o; }; this.p0 = hoja(I.s0); this.p1 = hoja(I.s1);
    { const [c, g] = lienzo(4, 64), q = g.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#0000'); q.addColorStop(1, '#9dff7a'); g.fillStyle = q; g.fillRect(0, 0, 4, 64); this.haz = new T.Mesh(new T.CylinderGeometry(1.15, 0.8, 4.4, 24, 1, true), new T.MeshBasicMaterial({ map: this.tex(c), transparent: true, opacity: 0.6, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); this.haz.position.y = 2.3; P.add(this.haz); } this.verde = this.halo('#6dff5a', 5, 0.7, P); this.verde.position.y = 0.16; { const o = this.flecha = this.pinta2(96, 96, 1.3), g = o.g2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(12, 22); g.lineTo(84, 22); g.lineTo(48, 82); g.closePath(); g.lineWidth = 14; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#9dff7a'; g.fill(); o.material.map.needsUpdate = true; P.add(o); } P.visible = false; this.e.add(P);
    this.B3 = barril(this); if (I.tr) this.vagon(); if (es === 'puerto') this.cintas();
    this.disco = (c, w, al) => { const m = new T.Mesh(this.plano, new T.MeshBasicMaterial({ map: this.luzTex, color: c, transparent: true, opacity: al, depthWrite: false })); m.rotation.x = -PI / 2; m.scale.set(w, w, 1); this.e.add(m); return m; };
  }
  vagon() {
    const T = this.T, I = this.im.tr, L = TREN.largo * C, G = this.tren = new T.Group(), M = [new T.Plane(new T.Vector3(1, 0, 0), MX), new T.Plane(new T.Vector3(-1, 0, 0), MX)], [c, g] = lienzo(1024, 232); this.r.localClippingEnabled = true; g.fillStyle = '#b8bcc4'; g.fillRect(0, 0, 1024, 232); g.drawImage(I, 10, 60, 1400, 288, 0, 0, 1024, 232);
    const [d, h] = lienzo(512, 64); h.fillStyle = '#c4c8d0'; h.fillRect(0, 0, 512, 64); h.fillStyle = '#9aa0aa'; for (let i = 0; i < 6; i++) { h.fillRect(i * 88 + 16, 16, 58, 32); } h.fillStyle = '#c83228'; h.fillRect(0, 0, 512, 5); h.fillRect(0, 59, 512, 5);
    const lado = this.lamb({ map: this.tex(c), clippingPlanes: M }), techo = this.lamb({ map: this.tex(d), clippingPlanes: M }), frente = this.lamb({ color: '#d23a2e', clippingPlanes: M }); this.pon(new T.BoxGeometry(L, 2.3, 1.72), [frente, frente, techo, lado, lado, lado], 0, 1.3, 0, G); this.pon(new T.BoxGeometry(0.08, 0.9, 1.3), new T.MeshBasicMaterial({ color: '#dff4ff', clippingPlanes: M }), L / 2 + 0.02, 1.75, 0, G); for (const z of [-0.55, 0.55]) this.pon(new T.SphereGeometry(0.17, 10, 8), new T.MeshBasicMaterial({ color: '#fff6c0', clippingPlanes: M }), L / 2 + 0.03, 0.7, z, G); this.faro = this.halo('#ffe9a0', 5, 0.8, G); this.faro.position.set(L / 2 + 1.8, 0.06, 0); G.visible = false; this.e.add(G);
    for (const k of [-1, 1]) { const z = cz(TREN.fila * ANCHO); this.pon(new T.BoxGeometry(1.1, 3.3, 2.5), this.lamb({ color: '#5c6670' }), k * (MX + 0.56), 1.65, z); const b = this.pon(new T.PlaneGeometry(1.9, 2.7), new T.MeshBasicMaterial({ color: '#08080c' }), k * (MX - 0.001), 1.35, z); b.rotation.y = -k * PI / 2; b.castShadow = false; }
  }
  cintas() { const T = this.T; this.cin = [[2, 1], [6, -1]].map(([f, v]) => { const [c, g] = lienzo(128); g.fillStyle = '#2e323c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#232730'; g.fillRect(0, 0, 8, 128); g.fillStyle = '#ffc62e'; g.beginPath(); if (v > 0) { g.moveTo(44, 30); g.lineTo(92, 64); g.lineTo(44, 98); g.lineTo(62, 64); } else { g.moveTo(84, 30); g.lineTo(36, 64); g.lineTo(84, 98); g.lineTo(66, 64); } g.fill(); const t = this.tex(c, [ANCHO, 1]), m = this.pon(new T.PlaneGeometry(ANCHO * C, 1.62), this.lamb({ map: t }), 0, 0.02, cz(f * ANCHO)); m.rotation.x = -PI / 2; m.castShadow = false; return [t, v]; }); }
  encaja() {
    const W = innerWidth, H = innerHeight, ancha = W > H, cab = ancha ? H < 460 ? 34 : 54 : 96, pie = ancha ? 4 : 0.27 * H, x = MX + 0.7, hz = 2.9; this.sigue = !ancha && W < 900; const vx = this.sigue ? Math.min(x, 7.9) : x, P = [[-vx, 0.3, MZ + 0.7], [vx, 0.3, MZ + 0.7], [-vx, hz, -MZ], [vx, hz, -MZ], [-vx, 0, -MZ], [vx, 0, -MZ]]; this.cabe(P, (ancha ? 60 : 62) * PI / 180, [cab, 4, pie, 4]); this.tope0 = Math.max(0, x - vx); this.alumbra(18.5); this.talla = `${W}x${H}`;
  }
  // ---------- Cajas: caen del techo al empezar ----------
  tablero(s, dt) {
    const k = s.g.join(''); if (k !== this.clave) { const nuevo = !this.clave || s.fase === 'intro', A = this.vg || []; this.clave = k; s.g.forEach((v, i) => { const hay = v >= 2, o = this.cai[i]; if (!hay) this.cai[i] = null; else if (!o || nuevo && !(A[i] >= 2)) this.cai[i] = { t: nuevo && !calma ? -(i % ANCHO * 0.026 + Math.floor(i / ANCHO) * 0.02) : 1, k: ((i % ANCHO + 3) * 7 + (Math.floor(i / ANCHO) * 2 + 1) * 13) % 5 / 5 > 0.5 ? 1 : 0 }; }); this.vg = [...s.g]; this.sucio = true; const M = this.mudo; let n = 0; s.g.forEach((v, i) => { if (v !== 1) return; M.position.set(cx(i), 0, cz(i)); M.rotation.set(0, 0, 0); M.scale.setScalar(1); M.updateMatrix(); this.pilares.setMatrixAt(n++, M.matrix); }); this.pilares.count = n; this.pilares.instanceMatrix.needsUpdate = true; }
    const P = s.pu, v = !!P?.v && s.fase !== 'intro'; this.sinPuerta = P && !v && !s.en.length && s.fase === 'juega' ? this.sinPuerta + dt : 0; const tiembla = this.sinPuerta > 12 && this.t % 1.6 < 0.45; if (!this.sucio && !tiembla && !this.tembló) return; this.tembló = tiembla; this.sucio = false;
    const M = this.mudo, n = [0, 0]; let h = 0; s.g.forEach((g, i) => { const d = this.cai[i]; if (!d) return; d.t += dt; if (d.t < 0.55) this.sucio = true; const u = Math.min(1, Math.max(0, d.t / 0.36)), y = d.t < 0 ? 30 : d.t < 0.36 ? 11 * (1 - u * u) : d.t < 0.52 ? Math.sin((d.t - 0.36) / 0.16 * PI) * 0.28 : 0, q = tiembla && P?.c === i ? Math.sin(this.t * 60) * 0.1 : 0; M.position.set(cx(i) + q, y, cz(i)); M.rotation.set(0, 0, q * 0.4); M.scale.setScalar(1); M.updateMatrix(); this.cajas[d.k].setMatrixAt(n[d.k]++, M.matrix); if (g === 3) this.hierros.setMatrixAt(h++, M.matrix); });
    this.cajas.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); this.hierros.count = h; this.hierros.instanceMatrix.needsUpdate = true; M.rotation.set(0, 0, 0);
  }
  salida(s) { const P = s.pu, v = !!P?.v && s.fase !== 'intro', o = this.puerta; o.visible = v; if (!v) return; o.position.set(cx(P.c), 0, cz(P.c)); const a = !!P.ab; this.p0.visible = !a; this.p1.visible = this.haz.visible = this.verde.visible = this.flecha.visible = a; if (a) { this.flecha.position.y = 2.7 + Math.sin(this.t * 5) * 0.3; this.haz.material.opacity = 0.5 + Math.sin(this.t * 4) * 0.14; } }
  // ---------- Chorros, avisos y trampas ----------
  fuego(s) {
    const M = this.mudo, N = this.chorro.map(() => [0, 0]), q3 = this.col, A = [[0.84, 0.34], [0.64, 0.5], [0.34, 0.62]], BIR = ['#d9780e', '#ffc02e', '#fff3c4'], MAL = MALA[this.esc.es].map(hex); let e = 0, b = 0;
    const pone = (m, i, c) => { M.updateMatrix(); m.setMatrixAt(i, M.matrix); m.setColorAt(i, q3.set(c)); };
    for (const q of s.fu) {
      const u = Math.min(1, (FUEGO - q.t + 4) / 5, q.t / 9), x = cx(q.c), z = cz(q.c), [dx, dz] = DIRS[q.d] || [0, 0], cor = q.m ? MAL : BIR, o = Math.sin(this.t * 30 + q.c * 2) * 0.05; if (u <= 0) continue;
      M.rotation.set(0, 0, 0); M.position.set(x, 0.04, z); M.scale.set(4.4, 1, 4.4); if (b < this.brasas.instanceMatrix.count) pone(this.brasas, b++, q.m ? MAL[1] : '#ff9a1e');
      A.forEach(([r, h], i) => { const L = this.chorro[i], k = (r + o) * u; M.rotation.set(0, 0, 0); if (q.d < 0 || q.m) { const g = q.m ? 0.98 : 1.2; M.position.set(x, 0.12 + i * 0.16, z); M.scale.set(k * g, h * u, k * g); pone(L[1], N[i][1]++, cor[i]); } if (q.d >= 0 && !q.m) { const f = q.fin ? 0.28 : 0; M.position.set(x - dx * f, 0.12 + i * 0.16, z - dz * f); M.rotation.y = dx ? 0 : PI / 2; M.scale.set(q.fin ? 0.74 : 1.02, h * u, k); pone(L[0], N[i][0]++, cor[i]); if (q.fin) { M.rotation.y = 0; M.position.set(x + dx * (0.16 - i * 0.1), 0.12 + i * 0.16, z + dz * (0.16 - i * 0.1)); M.scale.set(k, h * u, k); pone(L[1], N[i][1]++, cor[i]); } } });
      for (let j = 0; j < 3 && e < 400; j++) { const a = q.c * 1.7 + j * 2.1 + Math.floor(this.t * 9) * 1.3, w = 0.55 + 0.25 * Math.sin(a * 3); M.rotation.set(0, 0, 0); M.position.set(x + Math.cos(a) * w, 0.45 + 0.35 * Math.abs(Math.sin(a * 2)), z + Math.sin(a) * w); M.scale.setScalar((0.1 + 0.07 * Math.abs(Math.sin(a * 5))) * u); pone(this.espuma, e++, cor[2]); }
    }
    this.chorro.forEach((L, i) => L.forEach((m, j) => this.cierra(m, N[i][j]))); this.cierra(this.espuma, e); this.cierra(this.brasas, b);
    let n = 0; const losa = (c, w, col, y = 0.03) => { if (n >= this.marcas.instanceMatrix.count) return; M.rotation.set(0, 0, 0); M.position.set(cx(c), y, cz(c)); M.scale.set(w, 1, w); pone(this.marcas, n++, col); };
    for (const en of s.en) if (en.e === 'avisa') { const on = Math.sin(en.t * 0.5) > -0.2; for (const [c] of zona(s, en)) losa(c, 1.86, on ? '#ff3a20' : '#a02a18'); }
    if (s.zo) { const t = s.zo.t, on = t > 40 || Math.floor(t / 6) % 2; for (const c of s.zo.c) if (!s.g[c]) { losa(c, 1.86, on ? '#ff3fb0' : '#ffffff'); losa(c, 1.6 * Math.max(0, t / 110), '#ffffff', 0.04); } }
    const V = tren(s); if (this.tren) { this.tren.visible = !!V && !V.falta; if (V?.falta) { const on = Math.floor(V.falta / 9) % 2; for (let x = 0; x < ANCHO; x++) losa(TREN.fila * ANCHO + x, x % 2 === Math.floor(this.t * 8) % 2 ? 1.9 : 1.5, on ? '#ff3a20' : '#ffd23e'); } else if (V) { const L = TREN.largo * C, x = V.va > 0 ? V.p * C - L / 2 + C - MX : MX - V.p * C + L / 2 - C; this.tren.position.set(x, 0, cz(TREN.fila * ANCHO)); this.tren.rotation.y = V.va > 0 ? 0 : PI; this.faro.visible = Math.abs(x + V.va * (L / 2 + 1.8)) < MX - 1.5; } }
    this.cierra(this.marcas, n); for (const [t, v] of this.cin || []) t.offset.x = -(v * this.t * 69 / 64) % 1;
  }
  cierra(m, n) { m.count = n; if (!n) return; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  // ---------- Cabros y malos ----------
  // Siempre de cara a quien mira, pero inclinados hacia la cámara lo justo para no clavarse en la caja de detrás. Devuelve hacia dónde queda la cabeza
  planta(m, c, n, alto, lado, x, y, z, gira = 0) {
    const C = this.cam, P = C.position, V = this.ejes ??= [0, 1, 2, 3].map(() => new this.T.Vector3()), [R, U, A, N] = V; this.pose(m, c, n, alto, lado); R.set(1, 0, 0).applyQuaternion(C.quaternion); U.set(0, 1, 0).applyQuaternion(C.quaternion); A.set(P.x - x, P.y - y, P.z - z).normalize(); U.addScaledVector(A, Math.max(0, (-U.z - 0.75 * U.y) / (A.z + 0.75 * A.y)));
    N.crossVectors(R, U).normalize(); const M = m.matrix, co = Math.cos(gira), si = Math.sin(gira), X0 = (this.e1 ??= new this.T.Vector3()).copy(R).multiplyScalar(co).addScaledVector(U, si).multiplyScalar(alto * lado), Y0 = (this.e2 ??= new this.T.Vector3()).copy(U).multiplyScalar(co).addScaledVector(R, -si).multiplyScalar(alto); m.matrixAutoUpdate = false; M.makeBasis(X0, Y0, N).setPosition(x, y, z); m.matrixWorldNeedsUpdate = true; return U;
  }
  cabeza(o, U, h, x, y, z) { o.position.set(x + U.x * h, y + U.y * h, z + U.z * h); }
  sombra(m) { const s = m.userData.s ??= (() => { const q = new this.T.Mesh(m.geometry, m.material.clone()); q.material.colorWrite = q.material.depthWrite = false; q.castShadow = true; q.frustumCulled = false; q.userData = { F: 1 }; m.castShadow = false; this.e.add(q); return q; })(); return s; }
  proyecta(m, alto, lado, x, y, z, ver) { const s = this.sombra(m); s.visible = ver; if (ver) { s.position.set(x, y, z); s.scale.set(alto * lado, alto, 1); } }
  echa(v) { for (const o of [v.im?.userData.s, v.im, v.tag, v.pie, v.esc, v.aro, v.vida]) if (o) { o.parent?.remove(o); o.isSprite && o.material.map?.dispose(); [o.material].flat().forEach(m => m?.dispose()); if (o === v.im) o.geometry.dispose(); } }
  sigue1(o, x, z, dt, k) { if (o.x === undefined || Math.hypot(x - o.x, z - o.z) > 3.4) { o.x = x; o.z = z; } else { const q = Math.min(1, dt * k); o.x += (x - o.x) * q; o.z += (z - o.z) * q; } }
  pinta2(w, h, alto) { const T = this.T, [c, g] = lienzo(w, h), s = new T.Sprite(new T.SpriteMaterial({ map: this.tex(c), depthTest: false, transparent: true })); s.scale.set(alto * w / h, alto, 1); s.renderOrder = 18; this.e.add(s); return Object.assign(s, { g2: g, k: '' }); }
  personas(s, dt) {
    const E = this.esc, M = E.room()?.members || []; for (const [k, v] of this.gente) if (!s.a.some(f => f.pid === k)) { this.echa(v); this.gente.delete(k); }
    for (const f of s.a) {
      const F = this.figs.get(f.c), yo = f.pid === E.pid, tum = f.e === 'caido' || f.e === 'fuera'; if (!F) { if (!this.kits.has(f.c)) this.kits.set(f.c, this.figuras([f.c], CLIPS, this.movil ? 170 : 220).catch(() => {})); continue; } const m = M.find(u => u.pid === f.pid); let v = this.gente.get(f.pid);
      if (!v) { const col = s.vs === 2 ? LADOS[f.eq] : COLOR[f.c]; v = { fa: 0, mov: 0, im: this.cabro(f.c), tag: this.texto(yo ? 'TÚ' : m && !m.bot ? m.name : CHARACTERS.find(c => c.id === f.c).name, s.vs === 2 ? f.eq ? '#9cc8ff' : '#ffc08a' : yo ? '#ffe08a' : '#fff', 0.62), pie: this.disco(col, 2.5, yo ? 1 : 0.75) }; this.gente.set(f.pid, v); }
      const ax = v.x, az0 = v.z; this.sigue1(v, X(f.x), Z(f.y), dt, yo ? 32 : 18); const paso = ax === undefined ? 0 : Math.hypot(v.x - ax, v.z - az0); v.mov = f.anda > 0 ? 6 : v.mov - 1; const L = F.m, A = ANIM[f.c].clips; let c = 'reposo', n;
      if (tum) { c = 'tirado'; n = 0; } else if (s.fase === 'gana' && (!s.vs || (s.vs === 2 ? s.ge === f.eq : s.gan === f.pid)) || s.fase === 'corte' && !s.vs) { c = 'baile'; n = Math.floor(E.now * 2.4 + f.i) % L[c].length; } else if (v.mov > 0) { c = 'anda'; v.fa += paso / K / 96; const P = A.anda.ph, w = v.fa % 1; n = P ? Math.max(0, P.findLastIndex(u => u <= w)) : Math.floor(w * L[c].length); } else n = Math.floor(E.now / A.reposo.d * L[c].length + f.i) % L[c].length;
      const ver = !(f.e === 'fuera' && f.t > 50), z = v.z + 0.35, al = f.e === 'fuera' ? 76 * K : FIG, U = this.planta(v.im, c, n, al, f.f, v.x, 0.02, z); this.proyecta(v.im, al, f.f, v.x, 0, z, ver && !tum); v.im.visible = ver; v.im.material.opacity = f.e === 'fuera' ? Math.max(0.36, 1 - f.t / 50) : f.inv > 0 && f.e === 'pie' && Math.floor(E.now * 12) % 2 ? 0.45 : 1;
      v.pie.visible = ver; v.pie.position.set(v.x, 0.035, z); if (z < -MZ + 2.2) v.tag.position.set(v.x, 0, z + 1); else this.cabeza(v.tag, U, tum ? 1.3 : FIG + 0.08, v.x, 0, z); // en la fila de arriba el nombre va a los pies: encima lo taparía el marcador
      v.tag.visible = ver && f.e !== 'caido' && (yo ? s.fase === 'intro' || s.t < 240 : s.vs === 2 && s.fase === 'intro' || !!m && !m.bot);
      if (f.esc && !tum) { if (!v.esc && this.obj.cosa_bocata) { v.esc = this.cartel(this.obj.cosa_bocata, 0.75, 0, 0, 0); v.esc.renderOrder = 15; } if (v.esc) { v.esc.visible = true; this.cabeza(v.esc, U, FIG * 0.8 + Math.sin(this.t * 5) * 0.1, v.x + 0.8, 0, z + 0.1); } } else if (v.esc) v.esc.visible = false;
      if (f.e === 'caido') { const o = v.aro ??= this.pinta2(96, 96, 1.5), q = f.res / RESCATA, t = Math.max(0, 1 - f.t / CAIDO), kk = `${q > 0}${Math.round((q > 0 ? q : t) * 40)}`; o.visible = true; this.cabeza(o, U, 2, v.x, 0, z); if (o.k !== kk) { o.k = kk; const g = o.g2; g.clearRect(0, 0, 96, 96); g.fillStyle = '#1c1016d9'; g.beginPath(); g.arc(48, 48, 46, 0, 7); g.fill(); g.lineWidth = 13; g.strokeStyle = q > 0 ? '#6fe08a' : '#ff6a4a'; g.beginPath(); g.arc(48, 48, 36, -PI / 2, -PI / 2 + PI * 2 * (q > 0 ? q : t)); g.stroke(); g.fillStyle = '#fff'; g.fillRect(42, 29, 12, 38); g.fillRect(29, 42, 38, 12); o.material.map.needsUpdate = true; } } else if (v.aro) v.aro.visible = false;
    }
  }
  malos(s, dt) {
    const E = this.esc; for (const [k, v] of this.ene) if (!s.en.some(e => e.id === k)) { this.echa(v); this.ene.delete(k); }
    for (const e of s.en) {
      if (!this.figs.has(`malo_${e.k}`)) continue; let v = this.ene.get(e.id); if (!v) this.ene.set(e.id, v = { fa: e.id * 0.3, alza: 0, im: this.cabro(`malo_${e.k}`), pie: this.disco('#0a0408', 2.1, 0.55) }); const ax = v.x, a2 = v.z; this.sigue1(v, X(e.x), Z(e.y), dt, 18); if (ax !== undefined) v.fa += Math.hypot(v.x - ax, v.z - a2) / K / (E.vuelta(e.k) * 1.7);
      const sube = s.g[Math.floor(e.y / 1000) * ANCHO + Math.floor(e.x / 1000)] >= 2, z = v.z + 0.35, c = e.e === 'dano' ? 'dano' : e.e === 'avisa' ? 'avisa' : e.e === 'pega' ? 'ataca' : `anda${1 + Math.floor(v.fa % 1 * 8)}`; v.alza += ((sube ? CAJA : 0) - v.alza) * Math.min(1, dt * 12);
      const U = this.planta(v.im, c, 0, 1, e.f, v.x, v.alza + 0.02, z); this.proyecta(v.im, 1, e.f, v.x, v.alza, z, true); v.im.material.color.set(e.ra ? '#ff9a88' : '#ffffff'); v.im.material.opacity = e.inv > 0 && Math.floor(E.now * 14) % 2 ? 0.5 : 1; v.pie.position.set(v.x, v.alza + 0.035, z);
      if (e.mx > 1) { const o = v.vida ??= this.pinta2(140, 28, 0.42), h = `${e.hp}/${e.mx}`; this.cabeza(o, U, (MALOS[e.k].jefe ? 128 : 98) * K, v.x, v.alza, z); if (o.k !== h) { o.k = h; const g = o.g2; g.clearRect(0, 0, 140, 28); g.fillStyle = TINTA; g.beginPath(); g.roundRect(0, 0, 140, 28, 13); g.fill(); g.fillStyle = '#e2402b'; g.beginPath(); g.roundRect(6, 6, Math.max(14, 128 * e.hp / e.mx), 16, 8); g.fill(); o.material.map.needsUpdate = true; } }
    }
  }
  // ---------- Barriles y premios ----------
  nuevoBarril() {
    const T = this.T, g = new T.Group(), B = this.B3, mc = B.mc.clone(), mt = B.mt.clone(), o = ponBarril(this, { ...B, mc, mt }, 1.52, g); mc.color.set('#cfae98'); mt.color.set('#b8947c'); o.position.y = 0; const p = new T.Group(); this.pon(new T.CylinderGeometry(0.3, 0.3, 1.1, 14), this.mat({ color: '#e0301e', roughness: 0.4 }), 0, 0.55, 0, p); this.pon(new T.CylinderGeometry(0.31, 0.31, 0.16, 14), this.mat({ color: '#ffd23e' }), 0, 0.55, 0, p); g.add(p);
    const cabo = this.pon(new T.CylinderGeometry(0.045, 0.045, 0.4, 6), this.mat({ color: '#d8c8a0' }), 0, 1.66, 0, g), chispa = this.pon(new T.SphereGeometry(0.14, 8, 6), new T.MeshBasicMaterial({ color: '#fff0a0' }), 0, 1.9, 0, g); cabo.castShadow = chispa.castShadow = false; const brillo = new T.Sprite(new T.SpriteMaterial({ map: this.luzTex, color: '#ff8a1f', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); g.add(brillo); const m = this.disco('#0a0408', 2.5, 0.6); this.e.add(g); const v = { g, o, p, cabo, chispa, brillo, m, mc, mt, id: 0, gira: 0, alto: 0 }; this.bar.push(v); return v;
  }
  barriles(s, dt) {
    for (const v of this.bar) if (v.id && !s.ba.some(b => b.id === v.id)) { v.id = 0; v.g.visible = v.m.visible = false; }
    for (const b of s.ba) {
      let v = this.bar.find(q => q.id === b.id); if (!v) { v = this.bar.find(q => !q.id) || this.nuevoBarril(); Object.assign(v, { id: b.id, gira: 0, alto: b.c ? 11 : 0, x: undefined, nace: 0 }); v.g.visible = v.m.visible = true; v.o.visible = !b.m; v.p.visible = !!b.m; }
      this.sigue1(v, X(b.x), Z(b.y), dt, 30); v.nace += dt; v.alto = Math.max(0, v.alto - dt * 26); const u = b.t / MECHA, prisa = u < 0.35, r = (1 + Math.sin(this.t * (prisa ? 30 : 11)) * (prisa ? 0.1 : 0.045)) * Math.min(1, 0.5 + v.nace * 5), rojo = prisa && Math.sin(this.t * 30) > 0 ? 0.55 : 0, h = b.m ? 1.1 : 1.52;
      v.mc.emissive.setRGB(rojo, rojo * 0.15, 0); v.mt.emissive.copy(v.mc.emissive); const rueda = b.d >= 0; v.g.rotation.set(0, 0, 0); if (rueda) { v.gira += dt * 12; const [dx, dz] = DIRS[b.d]; v.g.rotation.order = 'YXZ'; v.g.rotation.y = dx ? 0 : PI / 2; v.g.rotation.x = PI / 2; v.o.rotation.y = v.gira * (dx || -dz); v.g.position.set(v.x - (dz ? h / 2 : 0), 0.62, v.z - (dx ? h / 2 : 0)); } else { v.o.rotation.y = b.id; v.g.position.set(v.x, v.alto, v.z); }
      v.g.scale.set(r, 2 - r, r); v.cabo.visible = v.chispa.visible = v.brillo.visible = !rueda; v.cabo.position.y = h + 0.16; v.chispa.position.y = v.brillo.position.y = h + 0.4; v.chispa.scale.setScalar(az(0.7, 1.3)); v.brillo.scale.setScalar(az(0.7, 1.1)); if (!rueda && !v.alto && !calma && Math.random() < dt * (prisa ? 34 : 12)) this.pt.chispa(v.x, h + 0.4, v.z, 1, ['#ffd23e', '#ff8a2a'], 0.45, 0.17); v.m.position.set(v.x + 0.1, 0.03, v.z + 0.1);
    }
  }
  premios(s) {
    const k = p => `${p.c}${p.k}`; for (const [q, v] of this.pre) if (!s.po.some(p => k(p) === q)) { this.echa({ im: v.im, pie: v.luz, tag: v.som }); this.pre.delete(q); }
    for (const p of s.po) { let v = this.pre.get(k(p)); const im = this.obj[ICONO[p.k]]; if (!im) continue; if (!v) { const e = 1.5 * Math.min(1, im.height / im.width); v = { im: this.cartel(im, e, cx(p.c), 0, cz(p.c) + 0.2), som: this.disco('#0a0408', 1.3, 0.5), luz: this.halo(p.k === 'resaca' ? '#c04aff' : p.k === 'vida' ? '#8dff7a' : '#ffcd46', 3, 0.9) }; v.luz.position.set(cx(p.c), 0.05, cz(p.c)); v.som.position.set(cx(p.c), 0.04, cz(p.c) + 0.2); this.pre.set(k(p), v); } v.im.position.y = 0.3 + Math.sin(this.t * 4 + p.c) * 0.14; }
  }
  // ---------- Cada fotograma ----------
  ve(s, dt) {
    if (!this.g || !this.r) return; if (this.talla !== `${innerWidth}x${innerHeight}`) { this.encaja(); this.px = 0; }
    this.tablero(s, dt); this.salida(s); this.fuego(s); this.personas(s, dt); this.malos(s, dt); this.barriles(s, dt); this.premios(s);
    if (this.copos) { const M = this.mudo; M.rotation.set(0, 0, 0); this.cp.forEach((c, i) => { c[1] -= dt * c[3]; if (c[1] < 0) c[1] = 12; M.position.set(c[0] + Math.sin(this.t + i) * 0.5, c[1], c[2]); M.scale.setScalar(1); M.updateMatrix(); this.copos.setMatrixAt(i, M.matrix); }); this.copos.instanceMatrix.needsUpdate = true; }
    if (this.S.baila) for (const h of this.focos) { const { x, i } = h.userData, a = this.t * (0.5 + i * 0.13) + i * 2; h.position.set(x * 0.6 + Math.sin(a) * 6, 0.05, Math.cos(a * 1.3) * 6); h.scale.set(9, 9, 1); }
    if (this.sigue) { const yo = this.gente.get(this.esc.pid); if (yo) { const x = Math.max(-this.tope0, Math.min(this.tope0, yo.x)); this.px = this.ido ? this.px + (x - this.px) * Math.min(1, dt * 7) : x; this.ido = true; } this.base.x = this.px; } else this.base.x = 0;
    this.sacude = Math.max(this.sacude, Math.min(1.5, this.esc.tiembla / 6)); this.pinta(dt);
  }
  // Lo que pide la escena, en sus medidas (64 por casilla)
  pos(x, y) { return [x * K - MX, y * K - MZ]; }
  salta(x, y, d, L = BIRRA, alto = 0.5) { const [a, b] = this.pos(x, y); this.estalla(a, alto, b, L.map(c => (typeof c === 'number' ? hex(c) : c)), Math.round(d / 6), Math.max(0.5, Math.min(1.7, d / 110)), L === BIRRA); }
  letrero(x, y, t, c) { const [a, b] = this.pos(x, y); this.rotulo(t, Math.max(-MX + 3, Math.min(MX - 3, a)), 1.6, b, c, 0.95); }
  vuela(k, x, y, f) { if (!this.figs.has(`malo_${k}`)) return; const [a, b] = this.pos(x, y), m = this.cabro(`malo_${k}`), d = a < 0 ? 1 : -1; m.castShadow = false; this.anima(0.75, u => { const q = 1 - (1 - u) ** 2; this.planta(m, 'dano', 0, 1, f, a + d * q * 3, 0.4 + q * 6, b + 0.35, -d * u * 3.6); m.material.opacity = Math.max(0.36, 1 - u); }, () => this.echa({ im: m })); }
}

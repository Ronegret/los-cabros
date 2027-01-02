// La mesa de Cabrochís en 3D (three.js): tablero de ludo, fichas, dado y efectos. No sabe de reglas: escena.js le dice qué enseñar.
import { brazos, brazo, largo, vuelta, meta, casilla, salida, abs, PASILLO, FICHAS } from '../../../shared/parchis/motor.js';
import { assets, has } from '../assets.js';

const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, TINTA = '#2a1610', CREMA = '#fff3d9', LIBRE = '#a8937a', PI = Math.PI, az = (a, b) => a + Math.random() * (b - a);
const foto = url => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
const lienzo = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const mezcla = (h, b, k) => { const n = q => [1, 3, 5].map(i => parseInt(q.slice(i, i + 2), 16)), A = n(h), B = n(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join()})`; }, claro = (c, k) => mezcla(c, '#ffffff', k), oscuro = (c, k) => mezcla(c, '#1a0a06', k);
const RAYO = [[.1, -.36], [-.24, .07], [-.03, .07], [-.1, .36], [.24, -.09], [.03, -.09]];
// Color de cada sitio. No es el del cabro: así dos jugadores nunca se parecen y en el tablero el color solo dice de quién es cada cosa
export const SITIOS = [['#1e73f0', 'azul', 'azules'], ['#e62e2a', 'rojo', 'rojas'], ['#ffb400', 'amarillo', 'amarillas'], ['#18a84b', 'verde', 'verdes'], ['#9a3fe0', 'morado', 'moradas']];
const ESPECIAL = '#3a2a4c';
// Dibujo de cada casilla especial, centrado y de una casilla de ancho. Lo usan el tablero y la guía
function icono(g, t, C = ESPECIAL) {
  g.lineJoin = 'round'; const P = L => { g.beginPath(); L.forEach(([X, Z], i) => g[i ? 'lineTo' : 'moveTo'](X, Z)); g.closePath(); };
  if (t === '?') { g.font = '0.78px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd23c'; g.fillText('?', 0, 0.03); }
  if (t === 'r') { P(RAYO); g.fillStyle = '#5fe0ff'; g.fill(); }
  if (t === '$') { g.beginPath(); g.arc(0, 0, 0.31, 0, 7); g.fillStyle = '#ffc62e'; g.fill(); g.beginPath(); g.arc(0, 0, 0.21, 0, 7); g.fillStyle = '#e39a10'; g.fill(); g.font = '0.34px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6d0'; g.fillText('C', 0, 0.02); }
  if (t === 'm') { g.beginPath(); g.moveTo(0, -0.34); g.quadraticCurveTo(0.16, -0.22, 0.29, -0.22); g.quadraticCurveTo(0.3, 0.18, 0, 0.35); g.quadraticCurveTo(-0.3, 0.18, -0.29, -0.22); g.quadraticCurveTo(-0.16, -0.22, 0, -0.34); g.fillStyle = '#6b7686'; g.fill(); P([[-0.14, 0], [-0.04, 0.1], [0.15, -0.11]]); g.beginPath(); g.moveTo(-0.13, 0); g.lineTo(-0.03, 0.1); g.lineTo(0.14, -0.1); g.lineWidth = 0.08; g.lineCap = 'round'; g.strokeStyle = '#fff'; g.stroke(); }
  if (t === 's') { P([[-0.3, -0.12], [0.02, -0.12], [0.02, -0.3], [0.34, 0], [0.02, 0.3], [0.02, 0.12], [-0.3, 0.12]]); g.fillStyle = '#fff'; g.fill(); }
}
const fondo = (t, libre, color) => (t === 's' ? color : '?r$'.includes(t) ? ESPECIAL : libre);
export function muestra(t, color) { const [c, g] = lienzo(96); g.scale(96, 96); g.fillStyle = fondo(t, CREMA, color); g.beginPath(); g.roundRect(0.02, 0.02, 0.96, 0.96, 0.16); g.fill(); g.translate(0.5, 0.5); icono(g, t); return c.toDataURL(); }
// Cada tablero: suelo, marco, base, casilla normal, luz y cosas alrededor
const TEMAS = {
  mesa: { marco: ['#8a4b20', '50,20,5', '220,140,70'], base: '#e9cfa0', veta: '#7a4a20', losa: CREMA, sol: '#fff0d8', fuerza: 2.1, ambiente: 0.55, cosas: ['sammy_jarra', 'cosa_jamon', 'cosa_vino', 'luis_chupito'] },
  terraza: { marco: ['#b4532c', '90,30,10', '250,170,120'], base: '#f4ead6', veta: '#c9a878', losa: '#ffffff', sol: '#ffe6bd', fuerza: 2.3, ambiente: 0.55, cosas: ['vegano_maceta', 'cosa_bocata', 'sammy_jarra', 'vegano_flor'] },
  playa: { marco: ['#f3ead8', '120,150,150', '255,255,255'], base: '#57c3c9', veta: '#ffffff', losa: '#fff1c9', sol: '#fffbe8', fuerza: 2.4, ambiente: 0.6, cosas: ['jano_pelota', 'tono_patito', 'cosa_platano', 'vegano_regadera'] },
  club: { marco: ['#3a1d66', '10,0,30', '170,90,255'], base: '#21123f', veta: '#a050ff', losa: '#cfc2ff', sol: '#e6d4ff', fuerza: 1.8, ambiente: 0.6, cosas: ['sammy_bola', 'cosa_botella', 'luis_chupito_fuego', 'migue_notas'] },
};
let T = null; // three.js se baja solo al entrar en este juego

export class Mesa {
  // j: [{ c, color, nombre }]; yo: mi asiento, que siempre queda abajo
  static async trae() { T ??= await import(new URL('vendor/tres.js', document.baseURI).href); }
  static async abre(caja, n, j, yo, tb) { await Mesa.trae(); const m = new Mesa(); m.tb = TEMAS[tb] ? tb : 'mesa'; await m.monta(caja, n, j, yo); return m; }
  async monta(caja, n, j, yo) {
    Object.assign(this, { caja, n, j, yo, B: brazos(n), L: largo(n), fx: [], t: 0, golpe: 0, lentos: 0, suelta: [] }); this.A = 1.5 / Math.tan(PI / this.B); this.R = this.B === 4 ? 7.5 : Math.hypot(this.A + 6, 1.5) + 0.15;
    const [mesa, barril, ...caras] = await Promise.all([foto(assets.url('sala/mesa.webp')), foto(assets.url('poderes/obj/cosa_barril.webp')), ...j.map(q => foto(assets.url([`lucha/cara/${q.c}.webp`, `lucha/busto/${q.c}.webp`, `sala/${q.c}.webp`].find(has) || `sala/${q.c}.webp`)))]); await document.fonts.load('40px Anton').catch(() => {});
    const r = this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.pr = Math.min(devicePixelRatio || 1, 1.75); r.setPixelRatio(this.pr); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.domElement.className = 'pc-3d'; caja.prepend(r.domElement);
    const E = this.e = new T.Scene(), Q = TEMAS[this.tb]; E.background = new T.Color('#120a14'); const pm = new T.PMREMGenerator(r), luz = new T.RoomEnvironment(); E.environment = pm.fromScene(luz, 0.04).texture; E.environmentIntensity = 0.32; pm.dispose();
    this.cam = new T.PerspectiveCamera(28, 1, 1, 200); E.add(new T.HemisphereLight('#fff4e0', '#5a3a4a', Q.ambiente)); const s = new T.DirectionalLight(Q.sol, Q.fuerza); s.position.set(-9, 20, 5); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 5, far: 40 }); s.shadow.radius = 4; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; E.add(s);
    { let t; if (this.tb === 'mesa' && mesa) t = this.tex(mesa); else { t = this.tex(this.suelo()); t.wrapS = t.wrapT = 1000; t.repeat.set(16, 9); } const p = new T.Mesh(this.tb === 'mesa' ? new T.PlaneGeometry(64, 36) : new T.PlaneGeometry(128, 72), new T.MeshStandardMaterial({ map: t, roughness: 0.75, color: this.tb === 'mesa' ? '#d8c8d0' : '#ffffff' })); p.rotation.x = -PI / 2; p.position.y = -0.95; p.receiveShadow = true; E.add(p); }
    Q.cosas.forEach(async (k, i) => { const im = await foto(assets.url(`poderes/obj/${k}.webp`)); if (!im || !this.r) return; const h = 3, w = Math.min(4, h * im.width / im.height), x = (i % 2 ? 1 : -1) * (this.R + 3.1 + (i > 1 ? 0.5 : 0)), z = i === 3 ? 0.6 : i > 1 ? 4.6 : -4.4, v = new T.Sprite(new T.SpriteMaterial({ map: this.tex(im), alphaTest: 0.2 })), b = new T.Mesh(new T.PlaneGeometry(w * 1.1, 1.5), new T.MeshBasicMaterial({ map: this.mancha(), transparent: true, depthWrite: false })); v.scale.set(w, w * im.height / im.width, 1); v.center.set(0.5, 0.04); v.position.set(x, -0.9, z); b.rotation.x = -PI / 2; b.position.set(x + 0.25, -0.93, z); E.add(v, b); });
    this.tablero(barril, caras); this.hazFichas(); this.hazDado(); this.hazMarcas(); this.cabe();
  }
  mancha() { const [c, g] = lienzo(64), q = g.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, '#000000a0'); q.addColorStop(1, '#00000000'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return this.tex(c); }
  suelo() { // un azulejo que se repite: baldosa de Barcelona, arena con toalla o pista de baile
    const [c, g] = lienzo(512);
    if (this.tb === 'terraza') { g.fillStyle = '#8d8577'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { const X = i % 2 * 256 + 128, Y = (i >> 1) * 256 + 128; g.fillStyle = '#b9b0a0'; g.fillRect(X - 124, Y - 124, 248, 248); g.strokeStyle = '#968d7e'; g.lineWidth = 9; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; g.beginPath(); g.arc(X + Math.cos(a) * 54, Y + Math.sin(a) * 54, 44, 0, 7); g.stroke(); } g.beginPath(); g.arc(X, Y, 18, 0, 7); g.fillStyle = '#968d7e'; g.fill(); g.beginPath(); g.arc(X, Y, 112, 0, 7); g.stroke(); } }
    else if (this.tb === 'playa') { g.fillStyle = '#ecd29a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? '#c99f5c55' : '#fff3cf77'; g.fillRect(az(0, 512), az(0, 512), 3, 3); } g.lineWidth = 10; g.strokeStyle = '#d6b574'; for (let y = 32; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(128, y - 30, 128, y + 30, 256, y); g.bezierCurveTo(384, y - 30, 384, y + 30, 512, y); g.stroke(); } }
    else { g.fillStyle = '#0d0820'; g.fillRect(0, 0, 512, 512); ['#7a1fa8', '#1d3fb0', '#a81f6a', '#16808f'].forEach((C, i) => { const X = i % 2 * 256, Y = (i >> 1) * 256, q = g.createRadialGradient(X + 128, Y + 128, 10, X + 128, Y + 128, 170); q.addColorStop(0, C); q.addColorStop(1, oscuro(C, 0.7)); g.fillStyle = q; g.beginPath(); g.roundRect(X + 8, Y + 8, 240, 240, 18); g.fill(); }); }
    return c;
  }
  tex(c) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); return t; }
  // ---------- Dónde cae cada cosa, en casillas desde el centro ----------
  en(k, r, v) { const a = PI / 2 + (k - brazo(this.n, this.yo)) * 2 * PI / this.B, u = this.A + 0.5 + r; return [Math.cos(a) * u - Math.sin(a) * v, Math.sin(a) * u + Math.cos(a) * v]; }
  giro(k) { return (k - brazo(this.n, this.yo)) * 2 * PI / this.B; }
  losa(c) { const k = Math.floor(c / 13), q = c % 13; return q < 5 ? [k, 4 - q, 1] : q < 11 ? [k + 1, q - 5, -1] : [k + 1, 5, q - 11]; }
  patio(k) { const a = PI / 2 + this.giro(k) + PI / this.B, d = this.B === 4 ? 4.5 * Math.SQRT2 : this.R * 0.735; return [Math.cos(a) * d, Math.sin(a) * d]; }
  punto(i, f, p) {
    const n = this.n, k = brazo(n, i); if (p < 0) { const [x, z] = this.patio(k), q = this.B === 4 ? 1.24 : 0.8; return [x + (f % 2 ? q : -q), z + (f > 1 ? q : -q)]; }
    if (p < vuelta(n)) return this.en(...this.losa(abs(n, i, p))); if (p < meta(n)) return this.en(k, 4 - (p - vuelta(n)), 0);
    return this.en(k, -0.95, (f - 1.5) * 0.42);
  }
  // ---------- Tablero ----------
  tablero(barril, caras) {
    const Q = TEMAS[this.tb], S = 2048, W = this.R * 2, u = S / W, [c, g] = lienzo(S), B = this.B, n = this.n, dueno = k => this.j.find((_, i) => brazo(n, i) === k), col = k => dueno(k)?.color || LIBRE, q4 = B === 4; g.scale(u, u); g.translate(W / 2, W / 2); g.lineJoin = 'round';
    const caja = (x, z, w, h, r) => { g.beginPath(); g.roundRect(x - w / 2, z - h / 2, w, h, r); }, grad = (z, h, a, b) => { const q = g.createLinearGradient(0, z - h / 2, 0, z + h / 2); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
    g.fillStyle = Q.base; g.fillRect(-W / 2, -W / 2, W, W); g.globalAlpha = 0.1; g.strokeStyle = Q.veta; for (let i = 0; i < 90; i++) { const z = az(-W / 2, W / 2); g.lineWidth = az(0.01, 0.05); g.beginPath(); g.moveTo(-W / 2, z); g.bezierCurveTo(-3, z + az(-0.3, 0.3), 3, z + az(-0.3, 0.3), W / 2, z); g.stroke(); } g.globalAlpha = 1;
    for (let k = 0; k < B; k++) { // casas
      const [x, z] = this.patio(k), C = col(k), d = dueno(k), forma = (r, e) => { if (q4) caja(x, z, r * 2, r * 2, e); else { g.beginPath(); g.arc(x, z, r * 0.68, 0, 7); } }; forma(2.9, 0.5); g.fillStyle = grad(z, 5.8, claro(C, 0.18), oscuro(C, 0.16)); g.fill(); g.lineWidth = 0.07; g.strokeStyle = oscuro(C, 0.55); g.stroke(); forma(2.72, 0.4); g.lineWidth = 0.05; g.strokeStyle = claro(C, 0.5); g.stroke();
      forma(q4 ? 1.95 : 2.05, 0.6); g.fillStyle = grad(z, 4, '#f0d8aa', CREMA); g.fill(); g.lineWidth = 0.07; g.strokeStyle = oscuro(C, 0.5); g.stroke(); const s = q4 ? 1.24 : 0.8, rr = q4 ? 0.56 : 0.45; for (let f = 0; f < FICHAS; f++) { const X = x + (f % 2 ? s : -s), Z = z + (f > 1 ? s : -s); g.beginPath(); g.arc(X, Z, rr, 0, 7); g.fillStyle = grad(Z, rr * 2, oscuro(C, 0.3), claro(C, 0.1)); g.fill(); g.lineWidth = 0.06; g.strokeStyle = oscuro(C, 0.55); g.stroke(); }
      if (d) { const im = caras[this.j.indexOf(d)], R = q4 ? 0.95 : 0.6; g.save(); g.beginPath(); g.arc(x, z, R, 0, 7); g.fillStyle = claro(C, 0.55); g.fill(); g.clip(); if (im) { const w = Math.max(R * 2, R * 2 * im.width / im.height), h = w * im.height / im.width; g.drawImage(im, x - w / 2, z - R * 0.94, w, h); } g.restore(); }
      if (d && q4) { g.font = '0.66px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ab = z > 0, Z = ab ? z + 2.36 : z - 2.3; g.lineWidth = 0.16; g.strokeStyle = oscuro(C, 0.65); const t = d.nombre.toUpperCase(); g.strokeText(t, x, Z, 4.8); g.fillStyle = '#fff'; g.fillText(t, x, Z, 4.8); }
    }
    const losa = (x, z, a, C) => { g.save(); g.translate(x, z); g.rotate(a); caja(0, 0, 0.94, 0.94, 0.13); g.fillStyle = oscuro(C, 0.5); g.fill(); caja(0, -0.02, 0.87, 0.84, 0.11); g.fillStyle = C; g.fill(); g.restore(); const q = g.createLinearGradient(0, z - 0.4, 0, z + 0.42); q.addColorStop(0, '#ffffff66'); q.addColorStop(0.45, '#ffffff00'); q.addColorStop(1, '#3a180022'); g.save(); g.translate(x, z); g.rotate(a); caja(0, -0.02, 0.87, 0.84, 0.11); g.rotate(-a); g.translate(-x, -z); g.fillStyle = q; g.fill(); g.restore(); };
    for (let k = 0; k < B; k++) { const a = this.giro(k), [x, z] = this.en(k, 2.5, 0); g.save(); g.translate(x, z); g.rotate(a); caja(0, 0, 3.06, 6.06, 0.2); g.fillStyle = oscuro(Q.marco[0], 0.45); g.fill(); g.restore(); }
    for (let c2 = 0; c2 < this.L; c2++) {
      const [k, r, v] = this.losa(c2), [x, z] = this.en(k, r, v), t = casilla(this.tb, c2), a = this.giro(k), C = fondo(t, Q.losa, t === 's' ? col(Math.floor(c2 / 13)) : ''); losa(x, z, a, C); g.save(); g.translate(x, z); if (t === 's') g.rotate(a - PI / 2); icono(g, t); g.restore();
    }
    for (let k = 0; k < B; k++) for (let p = 0; p < PASILLO; p++) { const [x, z] = this.en(k, p, 0); losa(x, z, this.giro(k), col(k)); g.save(); g.translate(x, z); g.rotate(this.giro(k)); g.beginPath(); g.moveTo(-0.2, 0.12); g.lineTo(0, -0.12); g.lineTo(0.2, 0.12); g.lineWidth = 0.1; g.lineCap = 'round'; g.strokeStyle = '#ffffffaa'; g.stroke(); g.restore(); }
    for (let k = 0; k < B; k++) { const a = PI / 2 + this.giro(k), r = this.A / Math.cos(PI / B), P = [a - PI / B, a + PI / B].map(q => [Math.cos(q) * r, Math.sin(q) * r]); g.beginPath(); g.moveTo(0, 0); g.lineTo(...P[0]); g.lineTo(...P[1]); g.closePath(); const q = g.createRadialGradient(0, 0, 0.3, 0, 0, r); q.addColorStop(0, claro(col(k), 0.35)); q.addColorStop(1, oscuro(col(k), 0.1)); g.fillStyle = q; g.fill(); g.lineWidth = 0.08; g.strokeStyle = TINTA; g.stroke(); }
    if (barril) { const q = g.createRadialGradient(0, 0, 0.1, 0, 0, 0.9); q.addColorStop(0, '#fff8d0'); q.addColorStop(1, '#fff8d000'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.drawImage(barril, -0.52, -0.6, 1.04, 1.2); }
    const arriba = new T.MeshStandardMaterial({ map: this.tex(c), roughness: 0.42, envMapIntensity: 0.6 }), [mc, mg] = lienzo(512, 128); mg.fillStyle = Q.marco[0]; mg.fillRect(0, 0, 512, 128); for (let i = 0; i < 70; i++) { mg.fillStyle = `rgba(${Q.marco[i % 2 + 1]},.16)`; mg.fillRect(0, az(0, 128), 512, az(1, 5)); } const madera = new T.MeshStandardMaterial({ map: this.tex(mc), roughness: 0.35 });
    const pon = (geo, mat, y) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.receiveShadow = true; m.castShadow = true; this.e.add(m); return m; }; if (q4) { pon(new T.RoundedBoxGeometry(W + 1, 0.9, W + 1, 4, 0.28), madera, -0.5); } else pon(new T.CylinderGeometry(this.R + 0.5, this.R + 0.62, 0.9, 72), madera, -0.5);
    if (q4) { const p = pon(new T.PlaneGeometry(W, W), arriba, 0); p.rotation.x = -PI / 2; p.castShadow = false; } else { const geo = new T.CylinderGeometry(this.R, this.R, 0.06, 72); pon(geo, [madera, arriba, madera], -0.03); const uv = geo.attributes.uv, P = geo.attributes.position, N = geo.attributes.normal; for (let i = 0; i < uv.count; i++) if (N.getY(i) > 0.5) uv.setXY(i, 0.5 + P.getX(i) / W, 0.5 - P.getZ(i) / W); }
  }
  // ---------- Fichas: un peón alto y liso, del color de su dueño ----------
  hazFichas() {
    const P = [[0, 0], [0.37, 0], [0.4, 0.04], [0.4, 0.12], [0.34, 0.18], [0.27, 0.24], [0.2, 0.4], [0.15, 0.6], [0.14, 0.72], [0.24, 0.76], [0.24, 0.8], [0.15, 0.84]]; for (let i = 1; i < 11; i++) { const a = -0.98 + i / 10 * (PI / 2 + 0.98); P.push([Math.max(0, Math.cos(a) * 0.27), 1.07 + Math.sin(a) * 0.27]); } const geo = new T.LatheGeometry(P.map(p => new T.Vector2(...p)), 32);
    this.v = this.j.map(q => { const mat = new T.MeshStandardMaterial({ color: q.color, roughness: 0.2, metalness: 0.02 }); return [...Array(FICHAS)].map(() => { const G = new T.Group(), b = new T.Mesh(geo, mat); b.castShadow = true; b.scale.setScalar(1.12); G.add(b); this.e.add(G); return { g: G, x: 0, z: 0, y: 0, cola: [], t: 0, gira: 0, k: 1 }; }); });
    foto(assets.url('poderes/obj/cosa_bocata.webp')).then(im => { if (!im || !this.r) return; const t = this.tex(im), m = new T.SpriteMaterial({ map: t, alphaTest: 0.3 }); this.v.forEach(L => L.forEach(v => { v.bo = new T.Sprite(m); v.bo.scale.set(0.8, 0.8 * im.height / im.width, 1); v.bo.position.set(0.45, 1.55, 0.3); v.bo.visible = false; v.g.add(v.bo); })); });
  }
  // ---------- El dado de diez caras: del 0 al 9, con el número siempre de frente al caer ----------
  hazDado() {
    const [c, g] = lienzo(1280, 512), V = [], U = [], N = []; this.cara = []; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ring = i => { const a = i * PI / 5; return new T.Vector3(Math.cos(a), (i % 2 ? -1 : 1) * 0.1056 * 1.05, Math.sin(a)); }, H = 1.05;
    for (let n = 0; n < 10; n++) { // las cinco de arriba, pares; las de abajo, impares
      const ar = n % 2 === 0, k = (n - n % 2), p = ar ? [new T.Vector3(0, H, 0), ring(k), ring(k + 1), ring(k + 2)] : [new T.Vector3(0, -H, 0), ring(k + 1), ring(k + 2), ring(k + 3)], nor = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize(); if (nor.dot(p[2]) < 0) nor.negate();
      const punta = p[0].clone().sub(p[2]).normalize(), der = punta.clone().cross(nor).normalize(), cen = p[2].clone().lerp(p[0], 0.42), u0 = n % 5 * 256 + 128, v0 = Math.floor(n / 5) * 256 + 128, uv = q => { const d = q.clone().sub(cen); return [(u0 + d.dot(der) * 150) / 1280, 1 - (v0 - d.dot(punta) * 150) / 512]; };
      for (const t of [[0, 1, 2], [0, 2, 3]]) { const o = p[t[1]].clone().sub(p[t[0]]).cross(p[t[2]].clone().sub(p[t[0]])).dot(nor) > 0 ? t : [t[0], t[2], t[1]]; for (const i of o) { V.push(p[i].x, p[i].y, p[i].z); N.push(nor.x, nor.y, nor.z); U.push(...uv(p[i])); } }
      const bueno = n === 0 || n === 9; g.fillStyle = bueno ? '#ffcf3a' : '#fff6e2'; g.fillRect(u0 - 128, v0 - 128, 256, 256); g.fillStyle = bueno ? '#8a1408' : '#2a1610'; g.font = '128px Anton'; g.fillText(n, u0, v0 + 6); if (n === 6 || n === 9) g.fillRect(u0 - 32, v0 + 70, 64, 9);
      this.cara[n] = { nor, punta, der }; }
    const geo = new T.BufferGeometry(), A = (k, L, n) => geo.setAttribute(k, new T.BufferAttribute(new Float32Array(L), n)); A('position', V, 3); A('normal', N, 3); A('uv', U, 2); const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: this.tex(c), roughness: 0.22 })); m.castShadow = true; m.visible = false; this.e.add(m); this.dado = { m, t: 9, k: 0, kk: 0 };
    this.alto = this.cara[0].nor.dot(ring(1)); // del centro a una cara
  }
  tira(n, i) { // sale del sitio de quien tira y rueda hasta el centro
    const d = this.dado, a = PI / 2 + this.giro(brazo(this.n, i)) + az(-0.3, 0.3), f = this.cara[n], M = (x, y, z) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); d.fin = [az(-0.1, 0.1), az(-0.1, 0.1)]; d.ini = [Math.cos(a) * 8.5, Math.sin(a) * 8.5]; d.q = M(f.der, f.nor, f.punta.clone().negate()).invert(); d.q.premultiply(new T.Quaternion().setFromEuler(new T.Euler(0, az(-0.15, 0.15), 0)));
    const dx = d.fin[0] - d.ini[0], dz = d.fin[1] - d.ini[1]; d.eje = new T.Vector3(dz, az(-3, 3), -dx).normalize(); d.v = az(13, 17); d.t = 0; d.dur = calma ? 0.05 : 1.05; d.k = d.kk = 1; d.m.visible = true; d.bota = 0;
  }
  recoge() { this.dado.kk = 0; }
  // ---------- Anillos: qué se puede tocar y adónde iría ----------
  hazMarcas() {
    const geo = new T.RingGeometry(0.4, 0.56, 40); this.aros = [...Array(24)].map(() => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = 0.03; m.visible = false; this.e.add(m); return m; });
    const [c, g] = lienzo(128); g.fillStyle = TINTA; g.beginPath(); g.moveTo(10, 24); g.lineTo(118, 24); g.lineTo(64, 116); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = TINTA; g.stroke(); g.fillStyle = '#ffd83c'; g.fill(); this.flecha = new T.Sprite(new T.SpriteMaterial({ map: this.tex(c), depthTest: false })); this.flecha.scale.set(0.8, 0.8, 1); this.flecha.visible = false; this.flecha.renderOrder = 9; this.e.add(this.flecha);
    this.conf = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.16, 0.05), new T.MeshStandardMaterial({ roughness: 0.5 }), 220); this.conf.frustumCulled = false; this.conf.count = 0; this.e.add(this.conf); this.trozos = []; this.mudo = new T.Object3D();
  }
  // op: [[asiento, ficha]], sel: cuál; ruta: puntos por los que pasaría, el último es donde cae; malo: apuntando a un rival
  marca(op, sel, ruta, malo) { this.op = op; this.sel = sel; this.malo = malo; let k = 0; for (const m of this.aros) m.visible = false; for (const [i, f] of op) { const m = this.aros[k]; m.userData.v = this.v[i][f]; m.userData.paso = false; m.userData.sel = k === sel; m.material.color.set(malo ? '#ff3a20' : '#ffffff'); m.visible = true; k++; } (ruta || []).forEach((a, i, L) => { const m = this.aros[k++]; if (!m) return; m.userData.v = null; m.userData.paso = i < L.length - 1; m.position.set(a[0], 0.035, a[1]); m.material.color.set(m.userData.paso ? '#ff8a00' : '#ff2f6a'); m.visible = true; }); }
  // ---------- Cámara: la mesa inclinada, entera en el hueco libre de la pantalla ----------
  cabe() {
    const W = this.caja.clientWidth, H = this.caja.clientHeight, h = this.caja.parentNode.querySelector('.pc-tab').getBoundingClientRect(), b = this.caja.getBoundingClientRect(); if (!W || !H) return; this.r.setSize(W, H, false); const C = this.cam, alto = h.height > h.width; C.aspect = W / H; C.clearViewOffset(); const el = (alto ? 74 : 60) * PI / 180, E = this.R + 0.5, P = this.B === 4 ? [[-E, -E], [E, -E], [-E, E], [E, E]] : [...Array(16)].map((_, i) => [Math.cos(i * PI / 8) * E, Math.sin(i * PI / 8) * E]), w = new T.Vector3();
    let D = 30, lim; for (let k = 0; k < 14; k++) { C.position.set(0, Math.sin(el) * D, Math.cos(el) * D); C.lookAt(0, 0, 0); C.updateProjectionMatrix(); C.updateMatrixWorld(); lim = [9e9, -9e9, 9e9, -9e9]; for (const [x, z] of P) for (const y of [-0.9, z < 0 ? 1.5 : 0]) { w.set(x, y, z).project(C); const X = w.x * W / 2, Y = -w.y * H / 2; lim = [Math.min(lim[0], X), Math.max(lim[1], X), Math.min(lim[2], Y), Math.max(lim[3], Y)]; } D *= Math.max((lim[1] - lim[0]) / h.width, (lim[3] - lim[2]) / h.height); }
    C.setViewOffset(W, H, (lim[0] + lim[1]) / 2 + W / 2 - (h.left - b.left + h.width / 2), (lim[2] + lim[3]) / 2 + H / 2 - (h.top - b.top + h.height / 2), W, H); this.base = C.position.clone(); this.W = W; this.H = H;
  }
  pantalla(x, y, z) { const w = new T.Vector3(x, y, z).project(this.cam); return [(w.x + 1) * this.W / 2, (1 - w.y) * this.H / 2]; }
  // La ficha de entre las que se pueden tocar más cercana al dedo
  toca(x, y) { let m = null, d = 1e9; for (const [i, f] of this.op || []) { const v = this.v[i][f], [X, Y] = this.pantalla(v.x + (v.dx || 0), 0.9, v.z + (v.dz || 0)), q = Math.hypot(X - x, (Y - y) * 0.85); if (q < d) { d = q; m = [i, f]; } } const c = this.pantalla(1, 0, 0)[0] - this.pantalla(0, 0, 0)[0]; return d < Math.max(34, c * 1.3) ? m : null; }
  // ---------- Efectos ----------
  estalla(x, y, z, colores, n = 26, f = 1) { if (calma) return; for (let i = 0; i < n && this.trozos.length < 220; i++) { const a = az(0, 7), v = az(1.5, 5) * f; this.trozos.push({ p: [x, y, z], v: [Math.cos(a) * v, az(3, 8) * f, Math.sin(a) * v], r: [az(0, 6), az(0, 6)], t: az(0.7, 1.3) * (f > 1 ? 1.8 : 1), c: colores[i % colores.length] }); } }
  async lanza(url, de, a, seg, fin) { const im = await foto(url); if (!this.r) return; const m = new T.SpriteMaterial({ map: this.tex(im || lienzo(4)[0]), depthTest: false }), s = new T.Sprite(m); const k = im ? im.height / im.width : 1; s.renderOrder = 8; this.e.add(s); this.fx.push({ t: 0, d: seg, f: u => { s.position.set(de.x + (a.x - de.x) * u, 1 + Math.sin(u * PI) * 5, de.z + (a.z - de.z) * u); const z = 1.3 + Math.sin(u * PI) * 1.4; s.scale.set(z / Math.max(1, k), z * Math.min(1, k) * (k > 1 ? 1 : 1), 1); if (k > 1) s.scale.set(z / k, z, 1); else s.scale.set(z, z * k, 1); m.rotation = u * 12; }, fin: () => { this.e.remove(s); m.map.dispose(); m.dispose(); this.golpe = 1; fin(); } }); }
  // ---------- Un fotograma ----------
  pinta(dt, junta, alSaltar) {
    if (!this.r) return; this.t += dt; const t = this.t;
    for (const f of [...this.fx]) { f.t += dt; const u = Math.min(1, f.t / f.d); f.f(u); if (u === 1) { this.fx.splice(this.fx.indexOf(f), 1); f.fin(); } }
    this.v.forEach((L, i) => L.forEach((v, f) => {
      if (v.cola.length > 40) { const q = v.cola.at(-1); v.cola = []; v.x = q[0]; v.z = q[1]; } let h = 0, tiempo = dt;
      while (v.cola.length && tiempo > 0) { const q = v.cola[0]; if (!v.t) { v.ox = v.x; v.oz = v.z; } const falta = q[2] - v.t, pasa = Math.min(falta, tiempo); v.t += pasa; tiempo -= pasa; const u = Math.min(1, v.t / q[2]); v.x = v.ox + (q[0] - v.ox) * u; v.z = v.oz + (q[1] - v.oz) * u; h = calma ? 0 : Math.sin(u * PI) * q[3]; if (u >= 0.9999) { v.cola.shift(); v.t = 0; alSaltar(q); } }
      const c = v.cola.length ? null : junta(i, f), [dx, dz, k] = c || [0, 0, 1]; v.dx = (v.dx || 0) + (dx - (v.dx || 0)) * Math.min(1, dt * 12); v.dz = (v.dz || 0) + (dz - (v.dz || 0)) * Math.min(1, dt * 12); v.k += (k - v.k) * Math.min(1, dt * 12); const o = this.op?.findIndex(l => l[0] === i && l[1] === f) ?? -1; if (o >= 0 || v.baila) h += calma ? 0 : Math.abs(Math.sin(t * (v.baila ? 9 : 6) + f)) * (v.baila ? 0.7 : o === this.sel ? 0.38 : 0.16);
      v.g.position.set(v.x + v.dx, h, v.z + v.dz); v.g.scale.setScalar(v.k * (o >= 0 && o === this.sel ? 1.14 : 1)); if (v.gira > 0) { v.gira -= dt; v.g.rotation.z = v.gira > 0 ? v.gira * 16 : 0; } if (v.bo) v.bo.visible = !!v.conBo;
    }));
    for (const m of this.aros) if (m.visible) { const v = m.userData.v, s = v ? (m.userData.sel ? 1.25 : 1.05) + Math.sin(t * 7) * 0.08 : m.userData.paso ? 0.3 : 0.98 + Math.sin(t * 7) * 0.1; if (v) m.position.set(v.x + v.dx, 0.03, v.z + v.dz); m.scale.setScalar(s); m.material.opacity = v && !m.userData.sel ? 0.65 : 1; }
    const w = this.op?.length ? this.v[this.op[this.sel]?.[0]]?.[this.op[this.sel][1]] : null; this.flecha.visible = !!w; if (w) this.flecha.position.set(w.x + w.dx, 2.35 + Math.sin(t * 7) * 0.14, w.z + w.dz);
    const d = this.dado; if (d.m.visible) { d.t += dt; if (d.fin) { const u = Math.max(0, Math.min(1, d.t / d.dur)), e = 1 - (1 - u) ** 2.2, y = this.alto * 1.05 + 0.02 + (1 - u) * 0.25 + (u < 0.5 ? Math.abs(Math.cos(u / 0.5 * PI / 2)) * 3.4 : u < 0.8 ? Math.sin((u - 0.5) / 0.3 * PI) * 1.1 : Math.sin((u - 0.8) / 0.2 * PI) * 0.25); d.m.position.set(d.ini[0] + (d.fin[0] - d.ini[0]) * e, y, d.ini[1] + (d.fin[1] - d.ini[1]) * e); d.m.quaternion.setFromAxisAngle(d.eje, -(1 - e) * d.v).multiply(d.q); const b = u < 0.5 ? 0 : u < 0.8 ? 1 : 2; if (b > d.bota) { d.bota = b; this.alDado?.(b); } } d.k += (d.kk - d.k) * Math.min(1, dt * 9); d.m.scale.setScalar(Math.max(0.001, d.k * 1.05)); if (d.k < 0.02) d.m.visible = false; }
    if (this.trozos.length || this.conf.count) { const M = this.mudo, C = new T.Color(); this.trozos = this.trozos.filter(q => (q.t -= dt) > 0); this.conf.count = this.trozos.length; this.trozos.forEach((q, i) => { q.v[1] -= 15 * dt; for (let a = 0; a < 3; a++) q.p[a] += q.v[a] * dt; if (q.p[1] < 0.08) { q.p[1] = 0.08; q.v = q.v.map(v => v * 0.4); } M.position.set(...q.p); M.rotation.set(q.r[0] + q.t * 9, q.r[1] + q.t * 7, 0); M.scale.setScalar(Math.min(1, q.t * 4)); M.updateMatrix(); this.conf.setMatrixAt(i, M.matrix); this.conf.setColorAt(i, C.set(q.c)); }); this.conf.instanceMatrix.needsUpdate = true; if (this.conf.instanceColor) this.conf.instanceColor.needsUpdate = true; }
    this.golpe = Math.max(0, this.golpe - dt * 3); const g = calma ? 0 : this.golpe * 0.22; if (this.base) this.cam.position.set(this.base.x + az(-g, g), this.base.y + az(-g, g), this.base.z);
    this.lentos = dt > 0.028 ? this.lentos + 1 : Math.max(0, this.lentos - 2); if (this.lentos > 60 && this.pr > 0.8) { this.pr = Math.max(0.8, this.pr * 0.75); this.lentos = 0; this.r.setPixelRatio(this.pr); this.cabe(); } // si el aparato no llega, baja la resolución
    this.r.render(this.e, this.cam);
  }
  quita() { const r = this.r; if (!r) return; this.r = null; this.e.traverse(o => { o.geometry?.dispose?.(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } }); this.e.environment?.dispose(); r.dispose(); r.forceContextLoss(); r.domElement.remove(); }
}

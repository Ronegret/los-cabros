// Lo común de los modos en 3D (three.js): lienzo, luz, sombras, cabros de cómic recortados en la escena, chispas y calidad que baja sola. Cada modo pone encima su escenario.
import { assets } from '../assets.js';
import { ANIM } from '../lucha/anim.js';
import { Nube, conRuido, texRuido } from './particulas3d.js';

export const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, az = (a, b) => a + Math.random() * (b - a), PI = Math.PI, TINTA = '#1c1016';
export const foto = f => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = assets.url(f); });
export const lienzo = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const css = c => typeof c === 'number' ? `#${c.toString(16).padStart(6, '0')}` : c;

let T = null, mal = false, hay; // mal: aquí no va el 3D y el modo se ve con su dibujo plano de siempre
export function puede() { if (hay === undefined) { try { const g = document.createElement('canvas').getContext('webgl2'); hay = !!g; g?.getExtension('WEBGL_lose_context')?.loseContext(); } catch { hay = false; } } return hay && !mal && !/[?&]plano\b/.test(location.search); }
export const falla = () => { mal = true; };
export async function trae() { return T ??= await import(new URL('vendor/tres.js', document.baseURI).href); }

// Los dibujos que hacen falta de un cabro, en una sola lámina pequeña: las hojas enteras del duelo llenarían la memoria de un móvil
async function lamina(id, clips, alto) {
  const A = ANIM[id], H = await Promise.all([...Array(A.hojas)].map((_, h) => foto(`lucha/${id}-${h}.webp`))), e = alto / A.alto, W = 2048, m = {}, L = []; let x = 2, y = 2, fila = 0;
  for (const c of clips) m[c] = (A.clips[c]?.f || []).map(a => { const w = Math.ceil(a[2] * e), h = Math.ceil(a[3] * e); if (x + w + 2 > W) { x = 2; y += fila + 4; fila = 0; } const q = [x, y, w, h, a[4] * e, a[5] * e]; L.push([a, q]); x += w + 4; fila = Math.max(fila, h); return q; });
  const [c, g] = lienzo(W, y + fila + 2); g.imageSmoothingQuality = 'high'; for (const [a, q] of L) { const im = H[a[8]]; if (!im) throw new Error(`sin dibujos de ${id}`); const k = im.width / A.w; g.drawImage(im, a[0] * k, a[1] * k, a[2] * k, a[3] * k, q[0], q[1], q[2], q[3]); } return { c, m, alto };
}

export class Vista {
  constructor(op = {}) {
    const r = this.r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }), E = this.e = new T.Scene(), tactil = matchMedia('(pointer: coarse)').matches; this.T = T; this.movil = tactil; this.t = 0; this.fx = []; this.trozos = []; this.figs = new Map(); this.sacude = 0; this.nivel = 0; this.med = [0, 0, -2, 0]; // tiempo, cuántos, espera y segundos malos
    this.tope = Math.min(devicePixelRatio || 1, tactil ? 1.5 : 1.75); r.setPixelRatio(this.tope); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.domElement.className = 'lienzo3d'; document.getElementById('juego').append(r.domElement); document.body.classList.add('en3d'); r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (this.r) this.alFallar?.(); });
    E.background = new T.Color(op.fondo || '#120a14'); const pm = new T.PMREMGenerator(r); E.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture; E.environmentIntensity = op.reflejo ?? 0.35; pm.dispose(); this.cam = new T.PerspectiveCamera(28, 1, 1, 300);
    E.add(new T.HemisphereLight(op.cielo || '#fff4e0', op.suelo || '#5a3a4a', op.ambiente ?? 0.6)); const s = this.sol = new T.DirectionalLight(op.sol || '#fff0d8', op.fuerza ?? 2.1); s.castShadow = true; s.shadow.mapSize.setScalar(tactil ? 1024 : 2048); s.shadow.radius = op.blanda ?? 5; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; E.add(s); this.alumbra(op.area || 14);
    const [c, g] = lienzo(64), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, '#fff'); q.addColorStop(0.35, '#ffffff88'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); this.luzTex = this.tex(c); this.plano = new T.PlaneGeometry(1, 1); this.manchaMat = new T.MeshBasicMaterial({ map: this.luzTex, color: '#0a0408', transparent: true, opacity: 0.5, depthWrite: false });
    this.uT = { value: 0 }; this.ruidoTex = texRuido(this); this.pt = new Nube(this);
    this.conf = new T.InstancedMesh(new T.SphereGeometry(0.5, 7, 5), new T.MeshStandardMaterial({ roughness: 0.4 }), 260); this.conf.frustumCulled = false; this.conf.count = 0; E.add(this.conf); this.mudo = new T.Object3D(); this.col = new T.Color();
  }
  alumbra(R, x = 0, z = 0) { const s = this.sol, C = s.shadow.camera; s.position.set(x - R * 0.6, R * 1.5, z + R * 0.45); s.target.position.set(x, 0, z); if (!s.target.parent) this.e.add(s.target); Object.assign(C, { left: -R, right: R, top: R, bottom: -R, near: 1, far: R * 3.4 }); C.updateProjectionMatrix(); }
  tex(c, rep) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return t; }
  mat(o) { return new T.MeshStandardMaterial({ roughness: 0.5, ...o }); }
  pon(geo, mat, x = 0, y = 0, z = 0, en = this.e) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; en.add(m); return m; }
  // Suelo que llena la pantalla: un dibujo repetido que se apaga hacia los lados. Sin luz calculada a propósito: en una gráfica floja costaba tanto como todo lo demás junto
  // El ruido que lleva encima son sombras de nubes y humo que pasan despacio
  piso(c, veces, y, tinte, fondo, R = 32) {
    const T = this.T, geo = new T.PlaneGeometry(120, 120, 40, 40), P = geo.attributes.position, C = new Float32Array(P.count * 3), a = new T.Color(tinte), b = new T.Color(fondo), q = new T.Color(), [d, g] = lienzo(1); g.drawImage(c, 0, 0, 1, 1); const m = new T.Color(`rgb(${[...g.getImageData(0, 0, 1, 1).data].slice(0, 3).join()})`); b.r = Math.min(2, b.r / m.r); b.g = Math.min(2, b.g / m.g); b.b = Math.min(2, b.b / m.b);
    for (let i = 0; i < P.count; i++) { const u = Math.min(1, Math.max(0, (Math.hypot(P.getX(i), P.getY(i)) - 5) / (R - 5))); q.copy(a).lerp(b, u * u * (3 - 2 * u)); C.set([q.r, q.g, q.b], i * 3); } geo.setAttribute('color', new T.BufferAttribute(C, 3)); const t = this.tex(c, [veces, veces]); t.anisotropy = 4; const s = new T.Mesh(geo, conRuido(this, new T.MeshBasicMaterial({ map: t, vertexColors: true }), 'diffuseColor.rgb *= 0.74 + 0.95 * texture2D(ruido, vR.xz * 0.031 + uT * vec2(0.008, 0.003)).r * texture2D(ruido, vR.xz * 0.047 - uT * vec2(0.006, -0.005)).g;')); s.rotation.x = -PI / 2; s.position.y = y; this.e.add(s); return s;
  }
  mancha(w, h = w, en = this.e) { const m = new T.Mesh(this.plano, this.manchaMat); m.rotation.x = -PI / 2; m.scale.set(w, h, 1); en.add(m); return m; }
  halo(c, w, al = 1, en = this.e) { const m = new T.Mesh(this.plano, new T.MeshBasicMaterial({ map: this.luzTex, color: css(c), transparent: true, opacity: al, depthWrite: false, blending: T.AdditiveBlending })); m.rotation.x = -PI / 2; m.scale.set(w, w, 1); en.add(m); return m; }
  // Un dibujo de pie, siempre de cara a quien mira
  cartel(im, h, x, y, z, en = this.e) { const s = new T.Sprite(new T.SpriteMaterial({ map: this.tex(im), alphaTest: 0.3 })); s.center.set(0.5, 0.03); s.scale.set(h * im.width / im.height, h, 1); s.position.set(x, y, z); en.add(s); return s; }
  texto(t, c = '#fff', h = 0.7) { const [l, g] = lienzo(8), F = '64px Anton'; g.font = F; l.width = Math.ceil(g.measureText(t).width) + 28; l.height = 92; g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = TINTA; g.strokeText(t, l.width / 2, 48); g.fillStyle = c; g.fillText(t, l.width / 2, 48); const s = new T.Sprite(new T.SpriteMaterial({ map: this.tex(l), depthTest: false, transparent: true })); s.renderOrder = 20; s.center.set(0.5, 0); s.scale.set(h * l.width / 92, h, 1); this.e.add(s); return s; }
  rotulo(t, x, y, z, c, h) { const s = this.texto(t, c, h); this.anima(1, u => { s.position.set(x, y + u * 0.9, z); s.material.opacity = Math.min(1, 2.4 - u * 2.4); }, () => this.fuera(s)); }
  // ---------- Cabros ----------
  async figuras(ids, clips, alto = this.movil ? 190 : 250) { await Promise.all([...new Set(ids)].filter(i => !this.figs.has(i)).map(async id => { const L = await lamina(id, clips, alto); if (this.r) this.figs.set(id, { ...L, mat: new T.MeshBasicMaterial({ map: this.tex(L.c), alphaTest: 0.35, transparent: true, side: T.DoubleSide }) }); })); }
  cabro(id) { const F = this.figs.get(id), G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); G.setAttribute('uv', new T.BufferAttribute(new Float32Array(8), 2)); G.setIndex([0, 2, 1, 1, 2, 3]); const m = new T.Mesh(G, F.mat.clone()); m.castShadow = true; m.frustumCulled = false; m.userData = { F, k: '' }; this.e.add(m); return m; }
  pose(m, c, n, alto, lado = 1, gira = 0) {
    const { F } = m.userData, k = `${c}${n}`, q = F.m[c][n]; if (m.userData.k !== k) { m.userData.k = k; const e = 1 / F.alto, l = -q[4] * e, r = (q[2] - q[4]) * e, a = q[5] * e, b = (q[5] - q[3]) * e, W = F.c.width, H = F.c.height, P = m.geometry.attributes; P.position.array.set([l, a, 0, r, a, 0, l, b, 0, r, b, 0]); P.uv.array.set([q[0] / W, 1 - q[1] / H, (q[0] + q[2]) / W, 1 - q[1] / H, q[0] / W, 1 - (q[1] + q[3]) / H, (q[0] + q[2]) / W, 1 - (q[1] + q[3]) / H]); P.position.needsUpdate = P.uv.needsUpdate = true; }
    m.quaternion.copy(this.cam.quaternion); if (gira) m.rotateZ(gira); m.scale.set(alto * lado, alto, 1);
  }
  // ---------- Efectos ----------
  anima(d, f, fin) { this.fx.push({ t: 0, d, f, fin }); }
  fuera(o) { o.parent?.remove(o); o.traverse(q => { if (q.geometry && q.geometry !== this.plano && !q.isSprite) q.geometry.dispose(); for (const m of [q.material].flat()) if (m && m !== this.manchaMat) { if (m.map && m.map !== this.luzTex && !q.userData.F) m.map.dispose(); m.dispose(); } }); }
  estalla(x, y, z, C, n = 20, f = 1, liquido) {
    const k = calma ? 0.3 : 1, P = this.pt, V = C.map(css), viva = V.slice(-2); P.humo(x, y, z, 0.55 + f * 0.55, liquido ? '#fff2da' : '#b9aab2', Math.round((2 + 2.5 * f) * k), 0.55); P.chispa(x, y, z, Math.round((4 + 6 * f) * k), viva, 0.8 + f * 0.5); if (liquido) P.gota(x, y, z, Math.round(9 * f * k), V, 0.6 + f * 0.5); else P.brasa(x, y, z, Math.round(5 * f * k), viva[0]);
    if (calma) n = Math.min(n, 5); for (let i = 0; i < n && this.trozos.length < 260; i++) { const a = az(0, 7), v = az(1.5, 5) * f; this.trozos.push({ p: [x, y, z], v: [Math.cos(a) * v, az(2, 7) * f, Math.sin(a) * v], e: az(0.1, 0.26) * Math.sqrt(f), t: az(0.4, 0.9) * Math.max(1, f), c: css(C[i % C.length]) }); }
    const h = this.halo(C[Math.min(1, C.length - 1)], 1, 1), g = new T.Mesh(this.aroG ??= new T.RingGeometry(0.42, 0.5, 40), new T.MeshBasicMaterial({ color: css(C.at(-1)), transparent: true, depthWrite: false })); g.rotation.x = -PI / 2; g.userData.fijo = 1; this.e.add(g); h.position.set(x, y + 0.06, z); g.position.set(x, y + 0.07, z); const R = 1.6 + f * 1.6;
    this.anima(0.34, u => { h.scale.setScalar(R * (1.2 + u)); h.material.opacity = 1 - u; g.scale.setScalar(R * (0.3 + u * 1.5)); g.material.opacity = 1 - u; }, () => { for (const o of [h, g]) { this.e.remove(o); o.material.dispose(); } });
  }
  // ---------- Cámara: que quepan los puntos P en el hueco libre de la pantalla (márgenes en píxeles de página) ----------
  cabe(P, el, [arr, der, aba, izq]) {
    const W = innerWidth, H = innerHeight, C = this.cam, w = new T.Vector3(), anc = W - izq - der, alt = H - arr - aba; this.W = W; this.H = H; this.r.setSize(W, H, false); C.aspect = W / H; C.clearViewOffset(); const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cz = P.reduce((a, p) => a + p[2], 0) / P.length; let D = 40, L;
    for (let k = 0; k < 16; k++) { C.position.set(cx, Math.sin(el) * D, cz + Math.cos(el) * D); C.lookAt(cx, 0, cz); C.updateProjectionMatrix(); C.updateMatrixWorld(); L = [9e9, -9e9, 9e9, -9e9]; for (const p of P) { w.set(...p).project(C); const X = w.x * W / 2, Y = -w.y * H / 2; L = [Math.min(L[0], X), Math.max(L[1], X), Math.min(L[2], Y), Math.max(L[3], Y)]; } D *= Math.max((L[1] - L[0]) / anc, (L[3] - L[2]) / alt); }
    C.setViewOffset(W, H, (L[0] + L[1]) / 2 + W / 2 - (izq + anc / 2), (L[2] + L[3]) / 2 + H / 2 - (arr + alt / 2), W, H); this.base = C.position.clone(); this.D = D;
  }
  // Si el aparato no llega: menos puntos, luego sin sombras, luego menos puntos aún y, al final, el modo vuelve a su dibujo plano
  mide(dt) {
    const m = this.med; if (document.hidden || dt > 0.4) return; if (m[2] < 0) { m[2] += dt; return; } m[0] += dt; if (++m[1], m[0] < 1) return; const fps = m[1] / m[0]; this.fps = fps; m[0] = m[1] = 0; if (fps > 46) { m[3] = 0; return; } if (++m[3] < 2 || window.__PRUEBA__) return; m[3] = 0; m[2] = -1; this.baja();
  }
  baja() { const n = ++this.nivel, r = this.r; this.pt.parte = n === 1 ? 0.6 : 0.3; if (n === 1) r.setPixelRatio(Math.min(this.tope, this.tope * 0.75)); else if (n === 2) { this.sol.castShadow = false; } else if (n === 3) r.setPixelRatio(this.tope * 0.55); else if (this.fps < 28) { this.alFallar?.(); return; } r.setSize(this.W, this.H, false); }
  pinta(dt) {
    if (!this.r) return; this.t += dt; this.uT.value = calma ? 0 : this.t % 1000; this.pt.paso(dt); for (const f of [...this.fx]) { f.t += dt; const u = Math.min(1, f.t / f.d); f.f(u); if (u === 1) { this.fx.splice(this.fx.indexOf(f), 1); f.fin?.(); } }
    if (this.trozos.length || this.conf.count) { const M = this.mudo; this.trozos = this.trozos.filter(q => (q.t -= dt) > 0); this.conf.count = this.trozos.length; this.trozos.forEach((q, i) => { q.v[1] -= 16 * dt; for (let a = 0; a < 3; a++) q.p[a] += q.v[a] * dt; if (q.p[1] < 0.08) { q.p[1] = 0.08; q.v = q.v.map(v => v * 0.5); } M.position.set(...q.p); M.scale.setScalar(q.e * Math.min(1, q.t * 5)); M.updateMatrix(); this.conf.setMatrixAt(i, M.matrix); this.conf.setColorAt(i, this.col.set(q.c)); }); this.conf.instanceMatrix.needsUpdate = true; if (this.conf.instanceColor) this.conf.instanceColor.needsUpdate = true; }
    this.sacude = Math.max(0, this.sacude - dt * 3); const g = calma ? 0 : this.sacude * 0.25; if (this.base) this.cam.position.set(this.base.x + az(-g, g), this.base.y, this.base.z + az(-g, g)); this.r.render(this.e, this.cam); const n = performance.now(); if (this.ya) this.mide((n - this.ya) / 1000); this.ya = n;
  }
  quita() { const r = this.r; if (!r) return; this.r = null; document.body.classList.remove('en3d'); this.e.traverse(o => { o.geometry?.dispose?.(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } }); this.e.environment?.dispose(); this.ruidoTex.dispose(); r.dispose(); r.forceContextLoss(); r.domElement.remove(); }
}

// ---------- Piezas que comparten varios modos ----------
export function madera(c, v1, v2, w = 512, h = 256) { const [l, g] = lienzo(w, h); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 110; i++) { g.globalAlpha = az(0.08, 0.3); g.fillStyle = i % 2 ? v1 : v2; g.fillRect(0, az(0, h), w, az(1, 4)); } g.globalAlpha = 1; return l; }
// Un barril de duelas con aros, de alto 1 y con la base en el suelo
export function barril(v, o = {}) {
  const T = v.T, [c, g] = lienzo(512, 256); for (let i = 0; i < 16; i++) { const k = i * 32; g.fillStyle = ['#a8642e', '#96552a', '#b46f36', '#8c4e24'][(i * 3) % 4]; g.fillRect(k, 0, 32, 256); for (let j = 0; j < 7; j++) { g.fillStyle = j % 2 ? '#5a2c1040' : '#e0a06038'; g.fillRect(k + az(2, 28), 0, az(1, 3), 256); } g.fillStyle = '#3a1a0acc'; g.fillRect(k, 0, 3, 256); }
  for (const y of [22, 74, 166, 218]) { const q = g.createLinearGradient(0, y, 0, y + 20); q.addColorStop(0, '#f6d47a'); q.addColorStop(0.5, '#c8902c'); q.addColorStop(1, '#6e430e'); g.fillStyle = '#3a1a0a'; g.fillRect(0, y - 3, 512, 26); g.fillStyle = q; g.fillRect(0, y, 512, 20); }
  const [d, h] = lienzo(128); h.fillStyle = '#c98a4a'; h.fillRect(0, 0, 128, 128); for (let i = 0; i < 6; i++) { h.fillStyle = '#5a2c10aa'; h.fillRect(i * 22 + 4, 0, 3, 128); } h.lineWidth = 12; h.strokeStyle = '#c8902c'; h.beginPath(); h.arc(64, 64, 58, 0, 7); h.stroke(); h.fillStyle = '#3a1a0a'; h.beginPath(); h.arc(64, 64, 9, 0, 7); h.fill();
  const P = [[0.33, 0], [0.39, 0.18], [0.42, 0.5], [0.39, 0.82], [0.33, 1]].map(p => new T.Vector2(...p)); return { cuerpo: new T.LatheGeometry(P, 20), tapa: new T.CircleGeometry(0.335, 20), mc: v.mat({ map: v.tex(c), roughness: 0.45, ...o }), mt: v.mat({ map: v.tex(d), roughness: 0.5, ...o }) };
}
export function ponBarril(v, B, e, en) { const G = new v.T.Group(); v.pon(B.cuerpo, B.mc, 0, 0, 0, G); const t = v.pon(B.tapa, B.mt, 0, 0.985, 0, G); t.rotation.x = -PI / 2; t.castShadow = false; G.scale.setScalar(e); (en || v.e).add(G); return G; }

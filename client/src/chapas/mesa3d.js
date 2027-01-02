// Chapazo en 3D: la mesa de aire con su marco, porterías con red, la chapa de metal y los cabros de cómic subidos a su mazo. Las reglas y las posiciones las lleva escena.js; aquí solo se enseñan.
import { CHARACTERS } from '../../../shared/config.js';
import { barriles, corre, RM, RC, RB, V0, VMAX, DESCANSO } from '../../../shared/chapas/motor.js';
import { Vista, foto, lienzo, madera, barril, ponBarril, calma, az } from '../tres/vista.js';
import { TEMA } from './escena.js';

const K = 1 / 40, PI = Math.PI, ALTO = 2.75, PISO = -1.5, MARCO = 30;
// La luz, el suelo y las cosas de alrededor de cada cancha
const SITIO = {
  mesa: { fondo: '#1a1424', sol: '#ffe9c8', fuerza: 2.2, ambiente: 0.7, cosas: ['cosa_taburete', 'sammy_jarra', 'cosa_bocata', 'charles_lata'], suelo: (g, a) => { g.fillStyle = '#3c3444'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const q = a(0, 1); g.fillStyle = q > 0.6 ? '#6b6174' : q > 0.3 ? '#5f5568' : '#574e62'; g.beginPath(); g.roundRect(x * 64 - (y % 2) * 32 + 3, y * 64 + 3, 58, 58, 12); g.fill(); g.fillStyle = '#ffffff12'; g.beginPath(); g.roundRect(x * 64 - (y % 2) * 32 + 8, y * 64 + 6, 46, 14, 7); g.fill(); } } },
  bar: { fondo: '#170d0c', sol: '#ffdca8', fuerza: 2.2, ambiente: 0.6, cosas: ['cosa_taburete', 'cosa_vino', 'cosa_vino', 'sammy_jarra'], suelo: g => { for (let i = 0; i < 16; i++) { const x = i % 4 * 128, y = (i >> 2) * 128; g.fillStyle = (i + (i >> 2)) % 2 ? '#8c3a2c' : '#d9c8a8'; g.fillRect(x, y, 128, 128); g.strokeStyle = '#00000040'; g.lineWidth = 4; g.strokeRect(x, y, 128, 128); g.fillStyle = '#ffffff14'; g.fillRect(x + 8, y + 8, 112, 30); } } },
  glaciar: { fondo: '#5d86ae', sol: '#f4fbff', fuerza: 1.9, ambiente: 0.9, cosas: ['cosa_sorpresa', 'charles_lata', 'cosa_taburete', 'cosa_botella'], suelo: (g, a) => { g.fillStyle = '#dcebf6'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 26; i++) { const x = a(40, 470), y = a(40, 470), r = a(20, 60); g.fillStyle = i % 2 ? '#c2d8ea70' : '#ffffff90'; g.beginPath(); g.ellipse(x, y, r, r * 0.4, a(-0.3, 0.3), 0, 7); g.fill(); } } },
  neones: { fondo: '#08051a', sol: '#c8b4ff', fuerza: 1.5, ambiente: 0.55, cosas: ['cosa_botella', 'sammy_bola', 'luis_chupito_fuego', 'cosa_botella'], luces: ['#ff3fb0', '#2fd8ff'], suelo: (g, a) => { g.fillStyle = '#140d2c'; g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { g.fillStyle = a(0, 1) > 0.5 ? '#1f1542' : '#1a1138'; g.beginPath(); g.roundRect(x * 64 - (y % 2) * 32 + 2, y * 64 + 2, 60, 60, 8); g.fill(); } } },
  isla: { fondo: '#1d7f93', sol: '#fff3d0', fuerza: 2.4, ambiente: 0.75, cosas: ['jano_pelota', 'cosa_platano', 'cosa_sorpresa', 'vegano_maceta'], suelo: (g, a) => { g.fillStyle = '#e6c888'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2400; i++) { g.fillStyle = i % 2 ? '#c99f5c55' : '#fff3cf77'; g.fillRect(a(0, 512), a(0, 512), 3, 3); } g.lineWidth = 9; g.strokeStyle = '#d2ae6c'; for (let y = 32; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(128, y - 26, 128, y + 26, 256, y); g.bezierCurveTo(384, y - 26, 384, y + 26, 512, y); g.stroke(); } } },
};

export class Mesa3D extends Vista {
  constructor(esc) { const S = SITIO[esc.levelId] || SITIO.mesa; super(S); this.esc = esc; this.S = S; this.Q = TEMA[esc.levelId] || TEMA.mesa; this.g = null; this.maz = new Map(); this.cha = new Map(); this.sala(); }
  async prepara(ids) { const [cosas] = await Promise.all([Promise.all(this.S.cosas.map(k => foto(`poderes/obj/${k}.webp`))), this.figuras(ids, ['reposo', 'anda', 'baile'])]); if (!this.r) return; this.ims = cosas; this.B3 = barril(this); this.colocaCosas(); }
  // ---------- Alrededor: suelo con viñeta y luces de la calle ----------
  sala() {
    const [c, g] = lienzo(512); this.S.suelo(g, az); this.piso(c, 13, PISO, '#a096a0', this.S.fondo);
    (this.S.luces || []).forEach((C, i) => { for (const z of [-7, 6]) { const a = this.halo(C, 17, 0.5); a.position.set((i ? 1 : -1) * 15, PISO + 0.04, z * (i ? -1 : 1)); } });
  }
  colocaCosas() { if (!this.ims || !this.caja) return; for (const o of this.cosas || []) this.fuera(o); const [x, z] = this.caja; this.cosas = this.ims.map((im, i) => { if (!im) return null; const o = new this.T.Group(), lado = i % 2 ? 1 : -1; this.cartel(im, 2.7 + (i % 3) * 0.3, 0, 0, 0, o); const m = this.mancha(3, 1.5, o); m.position.set(0.3, 0.03, 0); o.position.set(lado * (x + 2.3 + (i > 1 ? 0.8 : 0)), PISO, i > 1 ? z * 0.45 : -z * 0.6); this.e.add(o); const w = new this.T.Vector3(); o.visible = !(this.movil && i > 1) && [-1.9, 1.9].every(d => Math.abs(w.copy(o.position).setX(o.position.x + d).project(this.cam).x) < 1); return o; }).filter(Boolean); }
  // ---------- La mesa: se rehace al empezar y cada vez que cae un lado ----------
  monta(s, M, nueva) {
    const T = this.T, E = this.esc, Q = this.Q, ve = (x, y) => E.ve(x, y).map(v => v * K), borde = m => M.planos.map((p, i) => { const q = M.planos[(i + 1) % M.planos.length], D = p.x * q.y - p.y * q.x, a = p.d + m, b = q.d + m; return ve((a * q.y - p.y * b) / D, (p.x * b - a * q.x) / D); });
    if (this.g) this.fuera(this.g); const G = this.g = new T.Group(); this.e.add(G); this.M = M; for (const m of this.maz.values()) { this.fuera(m.g); this.fuera(m.im); this.fuera(m.tag); } this.maz.clear();
    const traza = (P, C = new T.Shape()) => { P.forEach(([x, z], i) => C[i ? 'lineTo' : 'moveTo'](x, -z)); C.closePath(); return C; }, echa = (geo, mat, y) => { const m = this.pon(geo, mat, 0, y, 0, G); m.rotation.x = -PI / 2; return m; };
    const V = M.V.map(p => E.ve(...p)), xs = V.map(p => p[0]), ys = V.map(p => p[1]), B = { x: Math.min(...xs) - 4, y: Math.min(...ys) - 4 }; B.w = Math.max(...xs) + 4 - B.x; B.h = Math.max(...ys) + 4 - B.y;
    { const e = Math.min(2, 2000 / Math.max(B.w, B.h)), [c, g] = lienzo(Math.ceil(B.w * e), Math.ceil(B.h * e)); g.scale(e, e); g.translate(-B.x, -B.y); g.lineJoin = g.lineCap = 'round'; let sem = 7; E.pintaDentro(s, M, B, g, (a, b) => { sem = (sem * 16807) % 2147483647; return a + sem / 2147483647 * (b - a); });
      const geo = new T.ShapeGeometry(traza(borde(2))), uv = geo.attributes.uv, P = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (P.getX(i) / K - B.x) / B.w, 1 - (-P.getY(i) / K - B.y) / B.h); const t = echa(geo, this.mat({ map: this.tex(c), roughness: s.e === 'bar' ? 0.35 : 0.22, envMapIntensity: 0.9, ...(Q.brilla ? { emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 } : {}) }), 0); t.castShadow = false; if (Q.brilla) { t.material.emissiveMap = t.material.map; t.material.emissiveIntensity = 0.75; } }
    const aro = (fuera, dentro, alto, bisel, mat, y) => { const C = traza(borde(fuera)); C.holes.push(traza(borde(dentro), new T.Path())); return echa(new T.ExtrudeGeometry(C, { depth: alto, bevelEnabled: !!bisel, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 3, curveSegments: 1 }), mat, y); };
    const frio = s.e === 'glaciar', w = this.tex(madera(Q.marco[0], Q.marco[2], '#ffffff', 256, 256), [0.16, 0.16]), claro = this.mat({ map: w, roughness: frio ? 0.12 : 0.34 }), canto = this.mat({ color: Q.marco[1], roughness: 0.45 }); aro(MARCO, 4, 0.34, 0.1, [claro, canto], -0.16); aro(MARCO - 9, -1, 1.1, 0, this.mat({ color: Q.marco[2], roughness: 0.7 }), PISO + 0.2);
    if (Q.brilla) aro(17, 13, 0.02, 0, new T.MeshBasicMaterial({ color: Q.raya }), 0.285);
    const oro = this.mat({ color: '#f0bc4c', roughness: 0.18, metalness: 0.35 }), bola = new T.SphereGeometry(0.17, 14, 10); for (const [x, z] of borde(15)) { const b = this.pon(bola, oro, x, 0.28, z, G); b.scale.y = 0.6; }
    { const m = this.mancha(B.w * K * 1.35, B.h * K * 1.35, G); m.position.set(0.5, PISO + 0.05, 0.6); }
    // Porterías: boca oscura con red, labio y arco del color de su cabro
    this.met = M.planos.filter(p => p.k !== undefined).map(p => {
      const c = E.lado(s, p.k), g = new T.Group(), A = M.G * K, [x, z] = ve(p.x, p.y); g.rotation.y = Math.atan2(x, z); G.add(g); const [l, d] = lienzo(256, 64); d.fillStyle = '#0c0812'; d.fillRect(0, 0, 256, 64); d.strokeStyle = '#ffffff5a'; d.lineWidth = 2.5; for (let i = -64; i < 256; i += 20) { d.beginPath(); d.moveTo(i, 0); d.lineTo(i + 64, 64); d.moveTo(i + 64, 0); d.lineTo(i, 64); d.stroke(); }
      const boca = this.pon(new T.BoxGeometry(A * 2, 0.5, 0.82), this.mat({ color: '#0c0812' }), 0, 0.055, 0.44, g), red = this.pon(new T.PlaneGeometry(A * 2, 0.8), new T.MeshBasicMaterial({ map: this.tex(l) }), 0, 0.312, 0.44, g); red.rotation.x = -PI / 2; boca.castShadow = red.castShadow = false;
      const luz = new T.MeshBasicMaterial({ color: c }), labio = this.pon(new T.BoxGeometry(A * 2, 0.03, 0.14), luz, 0, 0.325, 0.1, g); labio.castShadow = false; const tubo = this.mat({ color: c, roughness: 0.2, emissive: c, emissiveIntensity: 0.25 }), arco = this.pon(new T.TorusGeometry(A, 0.1, 8, 28, PI), tubo, 0, 0.28, 0.78, g); arco.scale.y = 0.34; for (const q of [-A, A]) this.pon(new T.CylinderGeometry(0.16, 0.2, 0.34, 14), tubo, q, 0.42, 0.06, g);
      const h = this.halo(c, 1, 0.35, g); h.position.set(0, 0.03, -0.4); h.scale.set(A * 3, 2.4, 1); return { p, g, tubo, h, k: p.k, pid: s.eq ? null : s.l[p.k], golpe: 0 }; });
    this.bar = barriles(s).map(p => { const [x, z] = ve(...p), o = ponBarril(this, this.B3 || barril(this), 1, G); o.scale.set(RB * K / 0.42, 1.7, RB * K / 0.42); o.position.set(x, 0, z); const m = this.mancha(2.2, 2.2, G); m.position.set(x + 0.15, 0.02, z + 0.1); return { o, p, t: 0 }; });
    if (s.e === 'isla') this.volcan(G);
    const L = borde(MARCO + 4), ancha = innerWidth > innerHeight, cab = ancha ? innerHeight < 460 ? 34 : 54 : 96, X = Math.max(...L.map(p => Math.abs(p[0]))), Z = Math.max(...L.map(p => Math.abs(p[1]))); this.caja = [X, Z]; this.alumbra(Math.max(X, Z) + 3); this.cabe([...L.map(p => [p[0], 0.3, p[1]]), ...L.map(p => [p[0] * 0.97, -0.7, p[1] * 0.97]), ...L.filter(p => p[1] < 0).map(p => [p[0] * 0.8, 1.2, p[1]])], (ancha ? 52 : 64) * PI / 180, [cab + 4, 8, ancha ? 10 : 0.19 * innerHeight, 8]); this.colocaCosas(); if (nueva && !calma) this.sacude = 1;
  }
  volcan(G) {
    const T = this.T, geo = new T.LatheGeometry([[1.55, 0], [1.3, 0.1], [1.12, 0.26], [1, 0.34], [0.92, 0.3], [0.8, 0.12]].map(p => new T.Vector2(...p)), 26), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + Math.sin(a * 5) * 0.05 + Math.sin(a * 9 + 1) * 0.04; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } geo.computeVertexNormals(); this.pon(geo, this.mat({ color: '#8a5540', roughness: 0.85, side: T.DoubleSide }), 0, 0, 0, G);
    const [c, g] = lienzo(256), q = g.createRadialGradient(128, 128, 8, 128, 128, 128); q.addColorStop(0, '#fff6b0'); q.addColorStop(0.4, '#ffb62e'); q.addColorStop(0.8, '#f2541b'); q.addColorStop(1, '#a31d12'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); const l = this.pon(new T.CircleGeometry(0.98, 30), new T.MeshBasicMaterial({ map: this.tex(c) }), 0, 0.14, 0, G); l.rotation.x = -PI / 2; l.castShadow = false; this.lava = this.halo('#ff7a1a', 4.4, 0.6, G); this.lava.position.y = 0.36;
  }
  // ---------- La chapa y los mazos ----------
  chapa() {
    const T = this.T, g = new T.Group(), geo = new T.CylinderGeometry(1, 1.06, 0.26, 84, 1), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); if (r < 0.5) continue; const k = 1 + Math.cos(Math.atan2(z, x) * 21) * (P.getY(i) < 0 ? 0.075 : 0.03); P.setX(i, x * k); P.setZ(i, z * k); } geo.computeVertexNormals();
    this.cT ??= this.tex(this.esc.textures.get('cz_chapa').getSourceImage()); this.pon(geo, this.cM ??= this.mat({ color: '#ffc53a', roughness: 0.16, metalness: 0.45 }), 0, 0.17, 0, g); const t = this.pon(new T.CircleGeometry(1.04, 36), this.cC ??= this.mat({ map: this.cT, roughness: 0.25, alphaTest: 0.5 }), 0, 0.303, 0, g); t.rotation.x = -PI / 2; t.castShadow = false; g.scale.setScalar(RC * K); g.scale.y = 1; this.e.add(g);
    const luz = this.halo('#ffb02e', 2.6, 0); luz.position.y = 0.04; const cola = new T.InstancedMesh(this.cola0 ??= new T.CircleGeometry(RC * K, 18).rotateX(-PI / 2), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false }), 14); cola.frustumCulled = false; cola.count = 0; this.e.add(cola); return { g, luz, cola, c: [] };
  }
  mazo(f, yo, s) {
    const T = this.T, c = this.esc.color(f), g = new T.Group(), r = RM * K; this.pon(new T.LatheGeometry([[0, 0.02], [r * 0.97, 0.02], [r, 0.1], [r * 0.99, 0.34], [r * 0.91, 0.46], [r * 0.82, 0.46], [r * 0.76, 0.38], [0, 0.38]].map(p => new T.Vector2(...p)), 36), this.mat({ color: c, roughness: 0.18 }), 0, 0, 0, g); const m = this.mancha(r * 2.7, r * 2.7, g); m.position.set(0.08, 0.012, 0.08); this.e.add(g);
    let aro = null; if (yo) { aro = new T.Mesh(new T.RingGeometry(r + 0.06, r + 0.2, 48, 1, PI / 2, PI * 2), new T.MeshBasicMaterial({ color: '#fff6e2', transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide })); aro.rotation.x = -PI / 2; aro.position.y = 0.03; g.add(aro); }
    const M = this.esc.room()?.members.find(u => u.pid === f.pid), im = this.cabro(f.c), tag = this.texto(yo ? 'TÚ' : M && !M.bot ? M.name : CHARACTERS.find(q => q.id === f.c).name, yo ? '#ffe08a' : '#fff', 0.62); return { g, aro, im, tag, fa: 0, lado: 1, in: 0 };
  }
  ve(s, dt) {
    const E = this.esc; if (!this.g) return;
    for (const q of this.met) { const o = corre(s, this.M), p = q.p, [x, z] = E.ve(p.x * this.M.A - p.y * o, p.y * this.M.A + p.x * o); q.g.position.set(x * K, 0, z * K); q.golpe = Math.max(0, q.golpe - dt); q.tubo.emissiveIntensity = (this.Q.brilla ? 0.9 : 0.25) + (q.golpe ? 1.2 * Math.abs(Math.sin(this.t * 18)) : 0); q.h.material.opacity = (this.Q.brilla ? 0.55 : 0.28) + (q.golpe ? 0.6 : 0); }
    for (const b of this.bar) if (b.t > 0) { b.t = Math.max(0, b.t - dt); const k = calma ? 0 : Math.sin(b.t * 40) * b.t * 0.5, r = RB * K / 0.42; b.o.scale.set(r * (1 + k), 1.7 * (1 - k), r * (1 + k)); }
    if (this.lava) this.lava.material.opacity = 0.55 + Math.sin(this.t * 3) * 0.18;
    // Chapas
    for (const [k, v] of this.cha) if (!s.d.some(d => d.id === k)) { for (const o of [v.g, v.luz, v.cola]) this.e.remove(o); v.luz.material.dispose(); v.cola.material.dispose(); v.cola.dispose(); this.cha.delete(k); }
    for (const d of s.d) {
      let v = this.cha.get(d.id); if (!v) this.cha.set(d.id, v = { ...this.chapa(), pos: {} }); E.pos(v.pos, d, dt); const x = v.pos.x * K, z = v.pos.y * K, u = Math.max(0, (d.v - V0) / (VMAX - V0)), y = this.lava ? Math.max(0, 0.34 - Math.max(0, Math.hypot(x, z) - 0.95) * 0.6) : 0; v.g.position.set(x, y, z); v.g.rotation.y -= dt * (2 + d.v * 0.9);
      const C = u > 0.7 ? '#ff5a2a' : u > 0.35 ? '#ffb02e' : '#fff0c8'; v.luz.position.set(x, 0.05, z); v.luz.material.color.set(C); v.luz.material.opacity = 0.25 + u * 0.7; v.luz.scale.setScalar(2.4 + u * 2.4); v.c.unshift([x, z]); v.c.length = Math.min(v.c.length, 5 + Math.round(u * 9)); v.cola.count = v.c.length; const M = this.mudo; M.rotation.set(0, 0, 0); v.c.forEach(([a, b], i) => { const q = 1 - i / v.c.length; M.position.set(a, 0.06, b); M.scale.setScalar(0.35 + q * 0.65); M.updateMatrix(); v.cola.setMatrixAt(i, M.matrix); v.cola.setColorAt(i, this.col.set(C).multiplyScalar(0.16 * q)); }); v.cola.instanceMatrix.needsUpdate = true; if (v.cola.instanceColor) v.cola.instanceColor.needsUpdate = true;
    }
    // Cabros
    for (const [k, v] of this.maz) if (!s.l.includes(k)) { this.fuera(v.g); this.fuera(v.im); this.fuera(v.tag); this.maz.delete(k); }
    for (const pid of s.l) {
      const f = s.a.find(q => q.pid === pid), yo = pid === E.pid; if (!this.figs.has(f.c)) { this.figuras([f.c], ['reposo', 'anda', 'baile']).catch(() => {}); continue; } let v = this.maz.get(pid); if (!v) this.maz.set(pid, v = this.mazo(f, yo, s)); let p = E.v.get(pid); if (!p) E.v.set(pid, p = {}); E.pos(p, f, dt);
      const vel = Math.hypot(f.vx, f.vy), [hx] = E.ve(f.vx, f.vy), x = p.x * K, z = p.y * K, A = this.figs.get(f.c).m; if (Math.abs(hx) > 1.2) v.lado = Math.sign(hx); else if (vel < 0.5 && Math.abs(x) > 1.5) v.lado = x > 0 ? -1 : 1; v.in += (Math.max(-9, Math.min(9, hx)) * -0.022 - v.in) * Math.min(1, dt * 10);
      let c = 'reposo', n; if (s.fase === 'gana' || s.fase === 'fin') { c = 'baile'; n = Math.floor(E.now * 2.4) % A[c].length; } else if (vel > 1) { c = 'anda'; v.fa += vel * dt * 60 / 130; n = E.paso(f.c, v.fa); } else n = E.quieto(f.c, f.i);
      const tapa = s.d.some(d => { const q = this.cha.get(d.id)?.pos; return q && Math.abs(q.x - p.x) < 40 && q.y < p.y - 14 && q.y > p.y - 120; }); v.g.position.set(x, 0, z); v.im.position.set(x, 0.4, z + 0.2); this.pose(v.im, c, n, ALTO, v.lado, calma ? 0 : v.in); v.im.material.opacity = tapa ? 0.5 : 1; if (v.aro) { v.aro.visible = f.cd > 0; if (f.cd) v.aro.geometry.setDrawRange(0, 6 * Math.round(48 * (1 - f.cd / DESCANSO))); }
      v.tag.position.set(0, ALTO + 0.1, 0).applyQuaternion(this.cam.quaternion).add(v.im.position); v.tag.visible = ['intro', 'cambia'].includes(s.fase) || s.fase === 'saca' && yo;
    }
    this.sacude = Math.max(this.sacude, Math.min(1.4, E.tiembla / 7)); E.tiembla = 0; this.pinta(dt);
  }
  salta(x, y, d, C) { this.estalla(x * K, 0.3, y * K, C, Math.round(d / 7), Math.max(0.5, Math.min(1.7, d / 120))); }
  tambor(x, y) { const b = this.bar.find(q => Math.hypot(q.p[0] - x, q.p[1] - y) < 2); if (b) b.t = 0.35; }
  gol(pid, k) { const q = this.met.find(m => (k != null ? m.k === k : m.pid === pid)); if (!q) return; q.golpe = 1.3; const { x, z } = q.g.position; if (!calma) this.estalla(x, 0.6, z, [this.Q.raya, '#ffcd46', '#ff5a2a', '#58c48a', '#4aa3ff'], 90, 1.9); }
}

// Partículas y ruido de los modos en 3D. Humo, chispas, brasas y gotas salen de una sola nube de puntos: una única orden de dibujo para todo.
import { loseta } from '../ruido.js';
const az = (a, b) => a + Math.random() * (b - a), PI = Math.PI, HUMO = 0, LUZ = 1, GOTA = 2;
const VER = `attribute vec4 dato; attribute vec4 tinte; uniform float esc; varying vec4 vC; varying vec3 vD;
void main() { vec4 m = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = min(400.0, dato.x * esc / -m.z); vC = tinte; vD = dato.yzw; }`;
const FRA = `uniform sampler2D ruido; varying vec4 vC; varying vec3 vD;
void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p), u = vD.x, s = vD.y; if (r > 1.0) discard;
  if (vD.z > 1.5) { float a = (1.0 - smoothstep(0.7, 1.0, r)) * vC.a; gl_FragColor = vec4((vC.rgb + (1.0 - smoothstep(0.1, 0.45, length(p + vec2(0.3, 0.35)))) * 0.5) * a, a); }
  else if (vD.z > 0.5) { float a = 1.0 - r; gl_FragColor = vec4(mix(vC.rgb, vec3(1.0), a * a * 0.6) * a * a * 1.6 * vC.a, 0.0); }
  else { float g = s * 6.28 + u * (s - 0.5) * 2.5; vec2 q = mat2(cos(g), -sin(g), sin(g), cos(g)) * p * 0.2 + s * 7.0; float n = texture2D(ruido, q + vec2(0.0, u * 0.12)).r * 0.65 + texture2D(ruido, q * 2.3).g * 0.35, a = (1.0 - smoothstep(0.3, 0.95, r + (0.5 - n) * 0.7)) * smoothstep(u * 0.85 - 0.12, u * 0.85 + 0.24, n) * vC.a; gl_FragColor = vec4(vC.rgb * (0.68 + 0.34 * smoothstep(-0.7, 0.9, -p.y + (n - 0.5) * 1.4)) * a, a); } }`; // el humo se deshace por donde el ruido es más flojo

export class Nube {
  constructor(v) {
    const T = this.T = v.T, N = this.N = v.movil ? 170 : 340, G = new T.BufferGeometry(); this.v = v; this.l = []; this.parte = 1; this.c = new T.Color(); G.setAttribute('position', this.p = new T.BufferAttribute(new Float32Array(N * 3), 3)); G.setAttribute('dato', this.d = new T.BufferAttribute(new Float32Array(N * 4), 4)); G.setAttribute('tinte', this.q = new T.BufferAttribute(new Float32Array(N * 4), 4)); G.setDrawRange(0, 0);
    this.m = new T.Points(G, new T.ShaderMaterial({ vertexShader: VER, fragmentShader: FRA, uniforms: { esc: { value: 1 }, ruido: { value: v.ruidoTex } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.m.frustumCulled = false; this.m.renderOrder = 6; v.e.add(this.m);
  }
  echa(k, x, y, z, o) { if (this.l.length >= this.N || this.parte < 1 && Math.random() > this.parte) return; const c = this.c.set(o.c).getRGB({}, this.T.SRGBColorSpace); this.l.push({ k, x, y, z, vx: 0, vy: 0, vz: 0, g: 0, r: 0.5, a: 1, t: 0, d: 1, s: Math.random(), ...o, c }); }
  humo(x, y, z, r, c, n = 3, a = 0.6) { for (let i = 0; i < n; i++) { const w = az(0, 7), q = az(0.2, 1) * r; this.echa(HUMO, x + Math.cos(w) * q * 0.4, y + az(0, 0.3) * r, z + Math.sin(w) * q * 0.4, { c, r: r * az(1, 1.7), a, vx: Math.cos(w) * q * 0.8, vz: Math.sin(w) * q * 0.8, vy: az(0.5, 1.4), d: az(0.8, 1.5), roza: 1.6 }); } }
  chispa(x, y, z, n, C, f = 1, r = 0.26) { for (let i = 0; i < n; i++) { const w = az(0, 7), q = az(1, 5) * f; this.echa(LUZ, x, y, z, { c: C[i % C.length], r: r * az(0.6, 1.3), vx: Math.cos(w) * q, vz: Math.sin(w) * q, vy: az(2, 7) * f, g: 12, d: az(0.3, 0.8) }); } }
  brasa(x, y, z, n, c, r = 0.2) { for (let i = 0; i < n; i++) this.echa(LUZ, x + az(-0.5, 0.5), y, z + az(-0.5, 0.5), { c, r: r * az(0.6, 1.3), vx: az(-0.5, 0.5), vz: az(-0.5, 0.5), vy: az(0.5, 1.8), d: az(0.9, 2), sube: 1 }); }
  gota(x, y, z, n, C, f = 1) { for (let i = 0; i < n; i++) { const w = az(0, 7), q = az(1, 4.5) * f; this.echa(GOTA, x, y, z, { c: C[i % C.length], r: az(0.12, 0.3), a: 0.95, vx: Math.cos(w) * q, vz: Math.sin(w) * q, vy: az(3, 8) * f, g: 18, d: az(0.4, 0.9) }); } }
  paso(dt) {
    const L = this.l, { p, d, q } = this; let n = 0; for (const o of L) { if ((o.t += dt) >= o.d) continue; const u = o.t / o.d, f = o.roza ? Math.exp(-o.roza * dt) : 1; o.vx *= f; o.vz *= f; o.vy = o.vy * f - o.g * dt; if (o.sube) o.vx += Math.sin(o.t * 6 + o.s * 9) * dt * 1.6; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.g && o.y < 0.06) { o.y = 0.06; o.vy *= -0.3; o.vx *= 0.5; o.vz *= 0.5; }
      const r = o.k ? o.r * (1 - u * u) : o.r * (0.5 + 0.8 * (1 - (1 - u) * (1 - u))), a = o.k ? 1 - u * u : Math.min(1, u * 10) * (1 - u * u); p.setXYZ(n, o.x, o.y, o.z); d.setXYZW(n, r, u, o.s, o.k); q.setXYZW(n, o.c.r, o.c.g, o.c.b, a * o.a); L[n++] = o; }
    L.length = n; this.m.visible = n > 0; if (!n) return; this.m.geometry.setDrawRange(0, n); for (const b of [p, d, q]) { b.clearUpdateRanges(); b.addUpdateRange(0, n * b.itemSize); b.needsUpdate = true; } this.m.material.uniforms.esc.value = this.v.r.domElement.height / 2 / Math.tan(this.v.cam.fov * PI / 360);
  }
}
// Mete ruido que se mueve en un material normal. glsl recibe vR (sitio en el mundo), uT (segundos) y ruido, y cambia diffuseColor
export function conRuido(v, m, glsl) {
  m.onBeforeCompile = s => { s.uniforms.ruido = { value: v.ruidoTex }; s.uniforms.uT = v.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 vR4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nvR4 = instanceMatrix * vR4;\n#endif\nvR = (modelMatrix * vR4).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform sampler2D ruido; uniform float uT;').replace('#include <color_fragment>', `#include <color_fragment>\n${glsl}`); };
  m.customProgramCacheKey = () => glsl; return m;
}
export function texRuido(v) { const T = v.T, t = new T.CanvasTexture(loseta()); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }

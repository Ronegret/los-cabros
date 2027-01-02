// Luz de cine para los modos dibujados con Phaser: lo que brilla desprende luz, las esquinas se apagan un poco y las explosiones empujan el aire.
// Va en la cámara de cada modo, sin tocar sus dibujos. Si el aparato no llega, fluidez.js lo quita antes de perder nitidez.
const Phaser = window.Phaser, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, CAB = '#define SHADER_NAME LUCES\nprecision mediump float; uniform sampler2D uMainSampler; varying vec2 outTexCoord;';
// Cada modo: cuánta luz desprende, desde qué claridad y cuánto se apagan las esquinas
const MODO = { lucha: [1.05, 0.55, 0.4], bronca: [1.7, 0.52, 0.36], etapa: [1.6, 0.55, 0.34], burbujas: [0.95, 0.66, 0.34], barriles: [1, 0.66, 0.24] };
const CLARO = `${CAB} uniform vec2 paso; uniform float corte;
void main() { vec3 c = vec3(0.0); for (int i = 0; i < 4; i++) { vec2 d = vec2(i < 2 ? -1.0 : 1.0, (i == 0 || i == 2) ? -1.0 : 1.0); c += texture2D(uMainSampler, outTexCoord + d * paso).rgb; } c *= 0.25;
  float m = max(c.r, max(c.g, c.b)), n = min(c.r, min(c.g, c.b)), color = m - n; gl_FragColor = vec4(c * smoothstep(corte, 1.0, m) * (0.15 + 1.1 * color), 1.0); }`; // lo blanco (camisetas, dientes, zapatillas) brilla mucho menos que el fuego o el neón
const BORRA = `${CAB} uniform vec2 paso;
void main() { vec3 c = texture2D(uMainSampler, outTexCoord).rgb * 0.227; c += (texture2D(uMainSampler, outTexCoord + paso * 1.385).rgb + texture2D(uMainSampler, outTexCoord - paso * 1.385).rgb) * 0.316; c += (texture2D(uMainSampler, outTexCoord + paso * 3.231).rgb + texture2D(uMainSampler, outTexCoord - paso * 3.231).rgb) * 0.0705; gl_FragColor = vec4(c, 1.0); }`;
const JUNTA = `${CAB} uniform sampler2D luz; uniform float fuerza; uniform float esquina; uniform float ancho; uniform vec4 onda0; uniform vec4 onda1;
vec2 empuja(vec2 p, vec4 o) { if (o.w <= 0.0) return vec2(0.0); vec2 d = (p - o.xy) * vec2(ancho, 1.0); float r = length(d), k = 1.0 - smoothstep(0.0, 0.05, abs(r - o.z)); return r > 0.001 ? d / r * k * o.w / vec2(ancho, 1.0) : vec2(0.0); }
void main() { vec2 p = outTexCoord; p -= empuja(p, onda0) + empuja(p, onda1); vec4 b = texture2D(uMainSampler, p); vec3 l = texture2D(luz, p).rgb * fuerza, c = b.rgb + l * (1.0 - b.rgb * 0.6); vec2 v = (outTexCoord - 0.5) * vec2(1.0, 0.9); float e = smoothstep(0.25, 0.75, length(v));
  c = mix(c, c * vec3(0.52, 0.46, 0.66), e * esquina * 1.6); gl_FragColor = vec4(c, b.a); }`;

class Luces extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game) { const q = { width: game.renderer.width >> 2 || 1, height: game.renderer.height >> 2 || 1 }; super({ game, name: 'Luces', renderTarget: [{ scale: 1, autoResize: true }, q, { ...q }], shaders: [{ name: 'claro', fragShader: CLARO }, { name: 'borra', fragShader: BORRA }, { name: 'junta', fragShader: JUNTA }] }); this.modo = MODO.bronca; this.ondas = []; }
  // El resplandor va a un cuarto de tamaño. Phaser, al cambiar la ventana, lo pondría entero y costaría un tercio del fotograma
  onResize(w, h) { for (const q of (this.renderTargets || []).slice(1)) { q.autoResize = true; q.resize(w >> 2 || 1, h >> 2 || 1); q.autoResize = false; } }
  onDraw(rt) {
    const [A, B, C] = this.shaders, [, q1, q2] = this.renderTargets, [fuerza, corte, esquina] = this.modo, W = q1.width, H = q1.height, gl = this.gl, t = performance.now();
    this.set2f('paso', 1 / rt.width, 1 / rt.height, A); this.set1f('corte', corte, A); this.bindAndDraw(rt, q1, true, true, A);
    for (const k of [1, 2.2]) { this.set2f('paso', k / W, 0, B); this.bindAndDraw(q1, q2, true, true, B); this.set2f('paso', 0, k / H, B); this.bindAndDraw(q2, q1, true, true, B); }
    this.ondas = this.ondas.filter(o => t - o.t < o.d); const cam = this.gameObject, V = cam?.worldView; for (let i = 0; i < 2; i++) { const o = this.ondas[i]; if (!o || !V?.width) { this.set4f(`onda${i}`, 0, 0, 0, 0, C); continue; } const u = (t - o.t) / o.d; this.set4f(`onda${i}`, (o.x - V.x) / V.width, 1 - (o.y - V.y) / V.height, (0.03 + u * 1.5 * o.r) / V.height * 1, 0.016 * (1 - u) * (1 - u) * o.k, C); }
    this.set1f('fuerza', fuerza, C); this.set1f('esquina', esquina, C); this.set1f('ancho', rt.width / rt.height, C); this.set1i('luz', 1, C); this.bind(C); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q1.texture.webGLTexture); this.bindAndDraw(rt, undefined, true, true, C); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  }
  onda(x, y, r) { if (calma || r < 60) return; if (this.ondas.length > 1) this.ondas.shift(); this.ondas.push({ x, y, r: Math.min(260, r), k: Math.min(1, r / 130), t: performance.now(), d: 260 + Math.min(260, r) }); }
}

let fuera = /[?&]plano\b/.test(location.search), puestas = new Set();
// Se llama una vez al arrancar: cada vez que se abre uno de estos modos, su cámara lleva la luz
export function luces(game) {
  if (!game.scene.isBooted) { game.events.once('ready', () => luces(game)); return; }
  if (game.renderer.type !== Phaser.WEBGL) return; for (const k in MODO) { const g = game.scene.getScene(k); if (!g) continue;
    g.sys.events.on('create', () => { if (fuera || g.d3) return; try { game.renderer.pipelines.postPipelineClasses.has('Luces') || game.renderer.pipelines.addPostPipeline('Luces', Luces); const c = g.cameras.main; c.setPostPipeline('Luces'); const p = [c.getPostPipeline('Luces')].flat()[0]; p.modo = MODO[k]; g.luces = p; puestas.add(g); } catch (e) { console.warn('Luces', e); fuera = true; } });
    g.sys.events.on('shutdown', () => { g.luces = null; puestas.delete(g); });
  }
}
// Devuelve si había algo que quitar
export function sinLuces() { if (!puestas.size || window.__PRUEBA__) return false; fuera = true; for (const g of puestas) { g.cameras.main.removePostPipeline('Luces'); g.luces = null; } puestas.clear(); return true; }

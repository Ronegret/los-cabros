// En la página de prueba solo salen Rodrigo y Charles, repetidos con otra ropa, hasta que los demás tengan dibujos.
// La ropa se cambia al pintar (un sombreador que reconoce la camiseta gris y la chaqueta marrón): no gasta más memoria ni más imágenes.
import { CHARACTERS } from '../../../shared/config.js';
import { LUCHADOR } from '../../../shared/bronca/datos.js';
import { input } from '../input.js';
import { COLOR } from '../comun.js';
// Ninguno repite el color de otro cabro que pueda salir a la vez
const ROPA = { rodrigo: [['', 0], ['Rojo', 0xe03a2c], ['Amarillo', 0xf2b21e], ['Naranja', 0xf07a1e]], charles: [['', 0], ['Turquesa', 0x1cc4bc], ['Rosa', 0xf07ab0], ['Blanco', 0xe8e4da]] };
export const EQUIPOS = [{ nom: 'NARANJA', c: 0xff8a1f, col: '#ff9a3c' }, { nom: 'AZUL', c: 0x2f8fff, col: '#5aaeff' }];
const hex = c => `#${c.toString(16).padStart(6, '0')}`;
// miembros de la sala -> Map pid: { id, nom, ropa, col }. Fuera de la página de prueba cada uno es quien es
export function viste(M) { const n = {}; input.trajes = window.__DEMO__ ? new Map(M.map(m => { const id = LUCHADOR[CHARACTERS[m.ch].id].cuerpo, R = ROPA[id] || [['', 0]], [t, c] = R[n[id] = (n[id] ?? -1) + 1] || R.at(-1); return [m.pid, { id, nom: m.bot ? t || CHARACTERS.find(q => q.id === id).name : m.name, ropa: c, col: c ? hex(c) : COLOR[id] }]; })) : new Map(); return input.trajes; }
// Sombreador: con teñido normal, el color no tiñe todo el dibujo, solo la ropa
export function sastre(game) {
  const r = game.renderer; if (!r.pipelines) return false; if (r.pipelines.has('ropa')) return true; const P = r.pipelines.MULTI_PIPELINE, base = P?.config.fragShader || Phaser.Renderer?.WebGL?.Shaders?.MultiFrag, F = `
  if (outTintEffect == 0.0 && texture.a > 0.0) {
    vec3 c = texture.rgb / texture.a; float mx = max(c.r, max(c.g, c.b)), mn = min(c.r, min(c.g, c.b)), s = (mx - mn) / max(mx, 0.001), q = (c.g - c.b) / max(c.r - c.b, 0.001), l = dot(c, vec3(0.3, 0.59, 0.11));
    float gris = (1.0 - smoothstep(0.13, 0.20, s)) * smoothstep(0.13, 0.17, mx) * (1.0 - smoothstep(0.36, 0.42, mx));
    float chaq = c.r > c.b ? smoothstep(0.40, 0.46, q) * (1.0 - smoothstep(0.62, 0.68, q)) * smoothstep(0.40, 0.46, s) * (1.0 - smoothstep(0.62, 0.68, s)) * smoothstep(0.30, 0.36, mx) * (1.0 - smoothstep(0.62, 0.68, mx)) : 0.0;
    float m = max(gris, chaq), k = gris > chaq ? l * 2.6 + 0.05 : l * 1.75; color = vec4(mix(c, clamp(outTint.bgr * k, 0.0, 1.0), m), 1.0) * texture.a * outTint.a;
  }
  gl_FragColor = color;`;
  if (!base) return false; const M = Phaser.Renderer.WebGL.Pipelines.MultiPipeline; r.pipelines.add('ropa', new M({ game, name: 'ropa', fragShader: base.replace('gl_FragColor = color;', F) })); return true;
}
const Phaser = window.Phaser;

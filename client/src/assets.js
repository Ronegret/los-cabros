// Recursos opcionales (fondos, música, efectos y poses). El juego funciona sin ellos: lo que exista sustituye a lo dibujado por código.
import { CHARACTERS } from '../../shared/config.js';
export const assets = { files: new Set(), base: 'assets/', url: f => (window.__ARCHIVOS__?.[f]) || assets.base + f };
export const POSES = ['idle', 'run1', 'run2', 'jump', 'attack', 'special', 'hurt', 'win'];
export const has = f => assets.files.has(f);
export async function loadManifest() {
  if (window.__ARCHIVOS__) { Object.keys(window.__ARCHIVOS__).forEach(f => assets.files.add(f)); return; }
  try { const r = await fetch('assets.json'); if (r.ok) (await r.json()).forEach(f => assets.files.add(f)); } catch { /* sin recursos extra */ }
}
const img = f => window.__ARCHIVOS__?.[f] || f;
export function preload(scene) {
  if (window.__ARCHIVOS__) scene.load.imageLoadType = 'HTMLImageElement';
  for (const c of CHARACTERS) {
    if (scene.textures.exists(`cara_${c.id}`)) continue;
    scene.load.image(`cara_${c.id}`, img(`img/cara-${c.id}.webp`));
    if (POSES.every(p => has(`characters/${c.id}/${p}.png`))) for (const p of POSES) scene.load.image(`pose_${c.id}_${p}`, assets.url(`characters/${c.id}/${p}.png`));
  }
}
export const face = id => img(`img/cara-${id}.webp`);
export const card = id => img(`img/ficha-${id}.webp`);
// Carga perezosa del fondo del escenario
export function loadBg(scene, id, done) {
  const f = `backgrounds/${id}.jpg`, key = `bg_${id}`; if (!has(f)) return;
  if (scene.textures.exists(key)) { done(key); return; }
  scene.load.image(key, assets.url(f)); scene.load.once(`filecomplete-image-${key}`, () => done(key)); scene.load.start();
}

// Recursos opcionales (fondos, música, efectos y poses). El juego funciona sin ellos: lo que exista sustituye a lo dibujado por código.
import { CHARACTERS } from '../../shared/config.js';
import { ANIM } from './anim/index.js';
export const assets = { files: new Set(), base: 'assets/', url: f => (window.__ARCHIVOS__?.[f]) || assets.base + f };
export const POSES = ['idle', 'run1', 'run2', 'jump', 'attack', 'special', 'hurt', 'win'];
// Dibujos que mejoran el movimiento si existen; sin ellos se usan los de arriba
export const EXTRA = ['run3', 'run4', 'run5', 'run6', 'charge', 'fly'], GESTOS = ['furia', 'susto', 'risa'];
export const BOSS_POSES = ['idle', 'attack', 'special', 'hurt'];
export const has = f => assets.files.has(f);
export async function loadManifest() {
  if (window.__ARCHIVOS__) { Object.keys(window.__ARCHIVOS__).forEach(f => assets.files.add(f)); return; }
  try { const r = await fetch('assets.json'); if (r.ok) (await r.json()).forEach(f => assets.files.add(f)); } catch { /* sin recursos extra */ }
}
const img = f => window.__ARCHIVOS__?.[f] || f;
// ids: personajes cuyas poses hacen falta ahora (5 por partida como mucho; cargar los 12 pesa demasiado en un móvil)
export function preload(scene, ids = [], boss, poses = POSES) {
  if (window.__ARCHIVOS__) scene.load.imageLoadType = 'HTMLImageElement';
  for (const c of CHARACTERS) {
    if (!scene.textures.exists(`cara_${c.id}`)) scene.load.image(`cara_${c.id}`, img(`img/cara-${c.id}.webp`));
    if (ids.includes(c.id) && poses === POSES && ANIM[c.id] && has(`characters/${c.id}/anim.webp`)) {
      const hd = scene.nitido?.has(c.id) && has(`characters/${c.id}/anim-hd.webp`); add(scene, `${hd ? 'animhd' : 'anim'}_${c.id}`, `characters/${c.id}/anim${hd ? '-hd' : ''}.webp`); continue;
    }
    if (ids.includes(c.id) && POSES.every(p => has(`characters/${c.id}/${p}.webp`))) for (const p of poses) add(scene, `pose_${c.id}_${p}`, `characters/${c.id}/${p}.webp`);
    if (ids.includes(c.id) && poses === POSES) for (const p of [...EXTRA, ...GESTOS]) if (has(`characters/${c.id}/${p}.webp`)) add(scene, `pose_${c.id}_${p}`, `characters/${c.id}/${p}.webp`);
  }
  if (boss && hasBoss(boss)) for (const p of BOSS_POSES) add(scene, `jefe_${boss}_${p}`, `bosses/${boss}/${p}.webp`);
}
const add = (scene, key, f) => { if (!scene.textures.exists(key)) scene.load.image(key, assets.url(f)); };
export const hasBoss = id => BOSS_POSES.every(p => has(`bosses/${id}/${p}.webp`));
export const face = (id, g) => (g && has(`characters/${id}/${g}.webp`) ? assets.url(`characters/${id}/${g}.webp`) : img(`img/cara-${id}.webp`));
// Dibujo de cuerpo entero para el lobby; sin poses, la ficha de siempre
export const pose = (id, p) => (has(`characters/${id}/${p}.webp`) ? assets.url(`characters/${id}/${p}.webp`) : img(`img/ficha-${id}.webp`));
export const bgUrl = id => (has(`backgrounds/${id}.jpg`) ? assets.url(`backgrounds/${id}.jpg`) : '');
export const preloadBg = (scene, id) => { if (has(`backgrounds/${id}.jpg`)) add(scene, `bg_${id}`, `backgrounds/${id}.jpg`); };
export const titulo = id => (has(`titulos/${id}.webp`) ? assets.url(`titulos/${id}.webp`) : '');

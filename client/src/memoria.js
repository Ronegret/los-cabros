// En un móvil la memoria cuenta: al entrar en un modo se sueltan los dibujos de los otros. Se llama al principio de preload, con la escena anterior ya cerrada.
// Los que se repiten en todos los modos (letreros, chispas, caras) y los que tienen animación hecha se quedan.
import { MODES } from '../../shared/modes.js';
import { ESCENARIOS } from '../../shared/bronca/datos.js';
const SITIOS = new Set([...MODES.lucha.stages.map(e => e.id), ...Object.getOwnPropertyNames(ESCENARIOS)]), FONDOS = { test: k => SITIOS.has(k.split('_')[0]) }, CALLE = /^(av_|jefe_)/, SIEMPRE = new Set(['av_agua']); // el agua la usan la aventura y la arena
let ultimo, calle = null; // la última calle cargada: repetirla no obliga a cargar otra vez
export function libera(g, modo, sitio) {
  if (modo !== 'chapas') for (const k of g.textures.getTextureKeys()) if (k.startsWith('cz_')) g.textures.remove(k);
  if (modo !== 'barriles' && modo !== 'burbujas') for (const k of g.textures.getTextureKeys()) if (k.startsWith('bz_')) g.textures.remove(k);
  if (modo !== 'burbujas') for (const k of g.textures.getTextureKeys()) if (k.startsWith('pz_')) g.textures.remove(k);
  const misma = modo === 'etapas' && calle === sitio; calle = modo === 'etapas' ? sitio : null;
  // Los fuegos de la arena y del duelo se llaman igual y miden distinto: al cambiar de modo se van con su animación
  if (ultimo !== modo) for (const k of g.textures.getTextureKeys()) if (k.startsWith('fuego_')) { g.anims.remove(k); g.textures.remove(k); } ultimo = modo;
  for (const k of g.textures.getTextureKeys()) if (!SIEMPRE.has(k) && (CALLE.test(k) ? !misma : FONDOS.test(k) && !(modo !== 'etapas' && k.startsWith(`${sitio}_`)))) g.textures.remove(k);
}

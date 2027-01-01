// Clips que solo tienen los nueve y el dibujo que hace sus veces mientras no llegue el suyo.
import { NUEVE } from '../../../../shared/lucha/nueve.js';
export const SUPLE = {
  rasca: 'jab', guirazo: 'directo', rasguea: 'jab', zapateado: 'patadabaja', vueltacapa: 'patadagiro', taconazo: 'picado',
  caderazo: 'hombro', teclea: 'punobajo', salsa: 'agarre', portatilazo: 'aire3',
  apio: 'directo', lanzalechuga: 'directo', berenjenazo: 'dosmanos', conejo: 'patadafrontal', zanahoria: 'picado',
  pistola: 'jab', selfi: 'lanza', electrodos: 'directo', descarga: 'dosmanos', crujido: 'lanza',
  bofetada: 'gancho', chupito: 'trago', pose: 'cubregolpe',
  zarpazo: 'gancho', escudazo: 'hombro', sueltagato: 'patadabaja', zarpazoalto: 'lanza', panzazo: 'aire3',
  derecha: 'directo', reves: 'gancho', remate: 'dosmanos', saque: 'dosmanos', globo: 'lanza', remateaire: 'aire3',
  pincha: 'jab', lanzaconsulta: 'directo', anestesia: 'directo', tropiezo: 'cabezazo', siesta: 'picado', cremallera: 'mareo',
  pasito: 'patada', azucar: 'dosmanos', vueltaymedia: 'patadagiro', girosalsa: 'patadagiro', derrama: 'mareo', baile: 'victoria',
  camara: 'directo', plancha: 'picado', llora: 'mareo', podcast: 'directo', volador: 'picado',
};
// Figurín solo para pruebas (window.__PROV__): las hojas de otro cabro con los nombres de clip de los nueve. Nunca se enseña
export function figurin(de, A) { const clips = { ...A.clips }; for (const k in SUPLE) clips[k] ||= A.clips[SUPLE[k]]; return { ...A, clips, de }; }
export { NUEVE };

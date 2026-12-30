// Lo que la sala necesita saber de la aventura por etapas: quién puede jugar, qué se guarda y qué se gana al terminar.
import { CHARACTERS } from '../config.js';
import { ETAPAS } from './etapas.js';
import { INICIALES } from './cabros.js';

const num = id => CHARACTERS.findIndex(c => c.id === id);
export const jugables = pr => CHARACTERS.map((_, i) => i).filter(i => INICIALES.includes(CHARACTERS[i].id) || ETAPAS.some(e => e.libera === CHARACTERS[i].id && pr.etapas?.[e.id]));
// Apunta la etapa superada y devuelve lo que cambia: récord y cabros nuevos
export function apunta(pr, id, time) { const antes = pr.etapas[id], had = jugables(pr); pr.etapas[id] = antes ? Math.min(antes, time) : time; return { record: !antes || time < antes, unlocked: jugables(pr).filter(c => !had.includes(c)) }; }
export const lee = (d, n) => Object.fromEntries(ETAPAS.filter(e => d?.[e.id]).map(e => [e.id, n(d[e.id], 1e6)]));
// Etapas a las que ya se puede jugar: la primera y la que sigue a cada una superada
export const abiertas = pr => ETAPAS.filter((e, i) => !i || pr.etapas?.[ETAPAS[i - 1].id]).map(e => e.id);
export const siguiente = id => ETAPAS[ETAPAS.findIndex(e => e.id === id) + 1]?.id || null;
export { num };

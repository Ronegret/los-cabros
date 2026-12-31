// Lo que la sala necesita saber de la aventura por etapas: quién puede jugar, qué se guarda y qué se gana al terminar.
import { CHARACTERS } from '../config.js';
import { ETAPAS, ANCHAS } from './etapas.js';
import { INICIALES } from './cabros.js';

const num = id => CHARACTERS.findIndex(c => c.id === id);
// Estrellas de una etapa: una por terminarla, dos por bajar de la marca de plata y tres por bajar de la de oro. Salen del mejor tiempo, así que no hay nada más que guardar
export const MARCAS = { plata: 420, oro: 270 };
export const estrellas = (pr, id) => { const t = pr.etapas?.[id], e = ETAPAS.find(q => q.id === id); return !t || !e ? 0 : t <= (e.oro || MARCAS.oro) ? 3 : t <= (e.plata || MARCAS.plata) ? 2 : 1; };
export const todas = pr => ETAPAS.reduce((n, e) => n + estrellas(pr, e.id), 0);
// Los escondidos: uno en cada etapa que tiene secreto. Se guardan con las etapas, como s_ y el cabro
export const ESCONDIDOS = ETAPAS.filter(e => e.sec).map(e => ({ id: e.sec.c, etapa: e.id, k: e.sec.k }));
export const hallado = (pr, id) => !!pr.etapas?.[`s_${id}`];
const DEPRESTADO = INICIALES.filter(id => ESCONDIDOS.some(q => q.id === id));
// Los que ya son vuestros, y con los que se puede jugar: si sois más que cabros tenéis, los que falten vienen de prestado aunque no los hayáis encontrado
export const vuestros = pr => CHARACTERS.map((_, i) => i).filter(i => { const id = CHARACTERS[i].id; return INICIALES.includes(id) && !DEPRESTADO.includes(id) || hallado(pr, id) || [...ETAPAS, ...ANCHAS].some(e => e.libera === id && pr.etapas?.[e.id]); });
export function jugables(pr, n = 5) { const L = vuestros(pr); for (const id of DEPRESTADO) if (L.length < n && !L.includes(num(id))) L.push(num(id)); return L.sort((a, b) => a - b); }
// Apunta la etapa superada y devuelve lo que cambia: récord y cabros nuevos, primero el del jefe. sec: habéis encontrado al escondido. oro: chapas doradas de esta vez; se guarda la mejor, como d_ y la etapa
export function apunta(pr, id, time, sec = false, oro = 0) { const antes = pr.etapas[id], had = vuestros(pr), E = [...ETAPAS, ...ANCHAS].find(e => e.id === id); if (oro > doradas(pr, id)) pr.etapas[`d_${id}`] = oro; pr.etapas[id] = antes ? Math.min(antes, time) : time; if (sec && E?.sec) pr.etapas[`s_${E.sec.c}`] = 1; const j = num(E?.libera); return { record: !antes || time < antes, unlocked: vuestros(pr).filter(c => !had.includes(c)).sort((a, b) => (b === j) - (a === j)) }; }
export const doradas = (pr, id) => pr.etapas?.[`d_${id}`] || 0;
export const lee = (d, n) => Object.fromEntries([...[...ETAPAS, ...ANCHAS].filter(e => d?.[e.id]).map(e => [e.id, n(d[e.id], 1e6)]), ...ANCHAS.filter(e => d?.[`d_${e.id}`]).map(e => [`d_${e.id}`, n(d[`d_${e.id}`], 3)]), ...ESCONDIDOS.filter(q => d?.[`s_${q.id}`]).map(q => [`s_${q.id}`, 1])]);
// Etapas a las que ya se puede jugar: la primera y la que sigue a cada una superada
// Las etapas a lo ancho están siempre abiertas: no dependen del mapa
export const abiertas = pr => [...ETAPAS.filter((e, i) => !i || pr.etapas?.[ETAPAS[i - 1].id]), ...ANCHAS].map(e => e.id);
export const siguiente = id => { for (const L of [ETAPAS, ANCHAS]) { const i = L.findIndex(e => e.id === id); if (i >= 0) return L[i + 1]?.id || null; } return null; };
export { num };

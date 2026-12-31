// Mapa de la aventura: dónde está cada etapa, qué lleváis hecho, las estrellas y a quién habéis liberado. Lo usan la página de prueba y la sala.
import { CHARACTERS } from '../../../shared/config.js';
import { ETAPAS, etapa } from '../../../shared/aventura/etapas.js';
import { ENEMIGOS } from '../../../shared/aventura/motor.js';
import { ENCARGOS } from '../../../shared/aventura/retos.js';
import { abiertas, apunta, estrellas, todas, hallado, lee, vuestros, ESCONDIDOS, MARCAS } from '../../../shared/aventura/sala.js';
import { assets, face } from '../assets.js';
import { COLOR, clock } from '../comun.js';
import { store } from '../net.js';

export const SITIOS = [[11, 77], [29, 85], [45, 63], [62, 84], [78, 68], [90, 86]]; // pie de cada lugar en tanto por ciento; la misma lista que en arte/aventura_mapa.py
const nom = id => CHARACTERS.find(c => c.id === id).name, EST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.6 7.200 .9-5.300 5 1.400 7.100L12 17.900l-6.400 3.500L7 14.300l-5.300-5 7.200-.9z"/></svg>', CANDADO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V7a6 6 0 0 1 12 0v3h1.500v12h-15V10zm3 0h6V7a3 3 0 0 0-6 0z"/></svg>';
const tres = n => `<span class="ma-est" role="img" aria-label="${n} de 3 estrellas">${[0, 1, 2].map(i => EST.replace('<svg', `<svg class="${i < n ? 'on' : ''}"`)).join('')}</span>`;
// pr: la partida ({ etapas }). libre: se puede jugar a todas, estén abiertas o no
export function mapa({ pr, elegida, libre = false }) {
  const A = libre ? ETAPAS.map(e => e.id) : abiertas(pr);
  return `<div class="mapa"><div class="ma-lienzo" style="background-image:url(${assets.url('aventura/mapa.webp')})">${ETAPAS.map((e, i) => { const t = pr.etapas?.[e.id], ab = A.includes(e.id), [x, y] = SITIOS[i]; return `<button class="ma-sitio${t ? ' hecha' : ''}${ab ? '' : ' cerrada'}" data-k="etapa" data-v="${e.id}" role="radio" aria-checked="${e.id === elegida}" ${ab ? '' : 'disabled'} style="left:${x}%;top:${y}%;--k:${COLOR[e.libera]}" aria-label="Etapa ${i + 1}, ${e.nombre}${t ? ', superada' : ab ? '' : ', cerrada'}"><i class="cx">${ab ? i + 1 : CANDADO}</i>${t ? `<img src="${face(e.libera)}" alt="">` : ''}<b class="cx">${e.nombre}</b>${t ? tres(estrellas(pr, e.id)) : ''}</button>`; }).join('')}</div></div>`;
}
export function ficha(id, pr) {
  const e = etapa(id), J = e.zonas.find(z => z.jefe)?.jefe, R = e.zonas.find(z => z.reto)?.reto, t = pr.etapas?.[id];
  return `<div class="ma-ficha"><h2 class="cx">${e.de ? '' : `${ETAPAS.indexOf(e) + 1}. `}${e.nombre}</h2><p>${e.frase}</p>${J ? `<div class="ma-quien"><figure><img src="${assets.url(`bosses/${J}/quieto.webp`)}" alt=""><figcaption>Jefe<b>${ENEMIGOS[J].nombre}</b></figcaption></figure><figure class="${t ? '' : 'preso'}" style="--k:${COLOR[e.libera]}"><img src="${face(e.libera)}" alt=""><figcaption>${t ? 'Liberado' : 'Hay que liberar a'}<b>${nom(e.libera)}</b></figcaption></figure></div>` : ''}
    <p class="ma-marca">${t ? `${tres(estrellas(pr, id))} Vuestro mejor tiempo: <b>${clock(t)}</b>` : `Tres estrellas si bajáis de <b>${clock(e.oro || MARCAS.oro)}</b>`}${R ? `<br>Encargo: <b>${ENCARGOS[R.k].corto}</b>` : ''}${e.sec ? `<br>${hallado(pr, e.sec.c) ? `Secreto: <b>encontrasteis a ${nom(e.sec.c)}</b>` : 'Secreto: <b>aquí se esconde alguien</b>'}` : ''}</p></div>`;
}
// Los doce, en fila: en color los que ya están, a oscuras los que faltan
export function pandilla(pr) {
  const L = vuestros(pr), n = todas(pr), T = ETAPAS.length * 3, falta = c => { const e = ETAPAS.find(q => q.libera === c.id), h = ESCONDIDOS.find(q => q.id === c.id); return e ? `Se libera en ${e.nombre}` : h ? `Está escondido en ${ETAPAS.find(q => q.id === h.etapa).nombre}` : 'Todavía no se sabe dónde está'; };
  return `<div class="ma-pandilla"><b class="cx">La pandilla ${L.length}/${CHARACTERS.length}</b><ul>${[...CHARACTERS].map(c => { const si = L.includes(CHARACTERS.indexOf(c)); return `<li class="${si ? 'on' : ''}" style="--k:${COLOR[c.id]}" title="${c.name}${si ? '' : `. ${falta(c)}`}"><img src="${face(c.id)}" alt="${c.name}${si ? '' : `, falta. ${falta(c)}`}"></li>`; }).join('')}</ul><span class="ma-total">${EST.replace('<svg', '<svg class="on"')}<b class="cx">${n}/${T}</b></span></div>`;
}
// En vertical el mapa es más ancho que la pantalla: se coloca en la etapa elegida
export function centra(raiz, suave) { const M = raiz.querySelector('.mapa'), b = M?.querySelector('[aria-checked=true]'); if (b) M.scrollTo({ left: b.offsetLeft - M.clientWidth / 2, behavior: suave ? 'smooth' : 'auto' }); }
// La página de prueba guarda lo suyo en el navegador, aparte de las partidas de verdad
export const deprueba = () => ({ etapas: lee(store.get('etapas-prueba'), (v, m) => Math.max(0, Math.min(m, +v || 0))) });
// Las chapas doradas de las etapas a lo ancho: el mejor intento, solo en este navegador
export const doradasDe = () => { const L = store.get('doradas-prueba'); return L && typeof L === 'object' ? L : {}; };
export function apuntaDoradas(id, n) { const L = doradasDe(); if (n > (+L[id] || 0)) store.set('doradas-prueba', { ...L, [id]: n }); }
export function apuntaPrueba(id, t, sec) { const pr = deprueba(); apunta(pr, id, Math.round(t), sec); store.set('etapas-prueba', pr.etapas); }

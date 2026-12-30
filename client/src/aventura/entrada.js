// Entrada directa a la aventura para la página de prueba: eliges etapa, dificultad y cabro, con compañero o sin él, y a la calle.
import { CHARACTERS } from '../../../shared/config.js';
import { ETAPAS } from '../../../shared/aventura/etapas.js';
import { NIVELES } from '../../../shared/aventura/dificultad.js';
import { assets } from '../assets.js';

const FRASE = { rodrigo: ['Pesa, puño y petaca', '#c8502a'], charles: ['Panzazo, trucos y energética', '#2c5fa8'] }, E = { etapa: ETAPAS[0].id, dif: 'normal', con: 1 };
const fila = (k, n, L) => `<div class="nivel" role="radiogroup" aria-label="${n}">${L.map(([v, t]) => `<button class="btn${String(E[k]) === String(v) ? ' pri' : ''}" role="radio" aria-checked="${String(E[k]) === String(v)}" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
export function entrada(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title'; const cuento = () => ETAPAS.find(e => e.id === E.etapa).frase;
  ui.scr.innerHTML = `<main class="eligeduelo eligeetapa" style="--bar:url(${assets.url('backgrounds/barrio.jpg')})"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1>${fila('etapa', 'Etapa', ETAPAS.map((e, i) => [e.id, `${i + 1}. ${e.nombre}`]))}<p class="et-cuento">${cuento()}</p>
    <div class="dos">${Object.keys(FRASE).map(id => `<button data-c="${id}" style="--c:${FRASE[id][1]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS.find(c => c.id === id).name}</b><span>${FRASE[id][0]}</span></button>`).join('')}</div>
    <div class="et-ops">${fila('dif', 'Dificultad', Object.entries(NIVELES).map(([k, n]) => [k, n.nombre]))}${fila('con', 'Compañía', [[0, 'Voy solo'], [1, 'Con mi compañero']])}</div></main>`;
  ui.scr.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; E[k] = b.dataset.v; ui.scr.querySelectorAll(`[data-k=${k}]`).forEach(q => { q.classList.toggle('pri', q === b); q.setAttribute('aria-checked', q === b); }); ui.scr.querySelector('.et-cuento').textContent = cuento(); }));
  let ya = 0; ui.scr.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { if (ya) return; ya = 1; const n = id => CHARACTERS.findIndex(c => c.id === id), yo = b.dataset.c; act(n(yo), +E.con ? n(yo === 'rodrigo' ? 'charles' : 'rodrigo') : -1, E.etapa, E.dif); }));
}

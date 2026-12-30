// Entrada directa a la arena para la página de prueba: tu cabro, cuántos rivales y dificultad.
import { CHARACTERS } from '../../../shared/config.js';
import { LISTOS as CABROS } from '../../../shared/lucha/golpes.js';
import { assets } from '../assets.js';
import { COLOR } from '../comun.js';
import { ESCENARIOS } from '../../../shared/bronca/datos.js';

const FRASE = { rodrigo: 'Pesa, puño y petaca', charles: 'Panzazo, trucos y energética' }, NIVEL = ['Fácil', 'Normal', 'Difícil'], RIVALES = ['tono', 'vegano', 'jano', 'sammy'], num = id => CHARACTERS.findIndex(c => c.id === id);
const LUGAR = { azotea: 'La azotea', noria: 'La noria', bodega: 'La bodega' }, QUE = { azotea: 'Tejado con tres tablas', noria: 'Las cabinas dan vueltas', bodega: 'Ruedan barriles: salta o devuélvelos' };
// Peleas por equipos: rivales y compañeros que pone la máquina, y equipo de cada uno (tú, el primero)
const DE = { 5: [0, 0, 1, 1], 6: [0, 0, 0, 1, 1], 7: [0, 0, 1, 1, 1] };
let lugar = 'azotea', nivel = 1, cuantos = 1, resto = -1e4;
export function entradaArena(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title'; const fila = (t, k, L, v) => `<div class="fila" role="radiogroup" aria-label="${t}"><span>${t}</span>${L.map((n, i) => `<button class="btn${i + 1 === v ? ' pri' : ''}" role="radio" aria-checked="${i + 1 === v}" data-${k}="${i + 1}">${n}</button>`).join('')}</div>`;
  ui.scr.innerHTML = `<main class="eligeduelo eligearena" style="--bar:url(${assets.url('lucha/azotea/cielo.webp')})"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1><h2 class="cx">Elige a tu cabro</h2>
    <div class="dos">${Object.keys(CABROS).map(id => `<button data-c="${id}" style="--c:${COLOR[id]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS[num(id)].name}</b><span>${FRASE[id] || ''}</span></button>`).join('')}</div>
    <div class="lugares" role="radiogroup" aria-label="Escenario">${Object.keys(ESCENARIOS).map(e => `<button role="radio" aria-checked="${e === lugar}" class="${e === lugar ? 'pri' : ''}" data-e="${e}"><img src="${assets.url(`lucha/${e}/mini.webp`)}" alt=""><b class="cx">${LUGAR[e]}</b><span>${QUE[e]}</span></button>`).join('')}</div>
    <div class="filas">${fila('Rivales', 'r', [1, 2, 3, 4], cuantos).replace('</div>', '')}<span class="eqs">Equipos</span>${['2 vs 2', '3 vs 2', '2 vs 3'].map((n, i) => `<button class="btn${i + 5 === cuantos ? ' pri' : ''}" role="radio" aria-checked="${i + 5 === cuantos}" data-r="${i + 5}">${n}</button>`).join('')}</div>${fila('Dificultad', 'n', NIVEL, nivel)}</div></main>`;
  for (const [k, pon] of [['r', v => { cuantos = v; }], ['n', v => { nivel = v; }], ['e', v => { lugar = v; }]]) { const L = ui.scr.querySelectorAll(`[data-${k}]`); L.forEach(b => b.addEventListener('click', () => { pon(k === 'e' ? b.dataset.e : +b.dataset[k]); L.forEach(q => { q.classList.toggle('pri', q === b); q.setAttribute('aria-checked', q === b); }); })); }
  // Primero los que ya tienen dibujos; el resto sale en silueta
  ui.scr.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { if (performance.now() - resto < 600) return; resto = performance.now(); const yo = b.dataset.c, L = [...Object.keys(CABROS), ...RIVALES].filter((c, i, T) => c !== yo && T.indexOf(c) === i).slice(0, DE[cuantos] ? DE[cuantos].length - 1 : cuantos); act(num(yo), L.map(num), nivel, lugar, DE[cuantos]); }));
}

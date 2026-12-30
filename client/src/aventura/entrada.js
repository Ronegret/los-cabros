// Entrada directa a la aventura para la página de prueba: eliges cabro, con compañero o sin él, y a la calle.
import { CHARACTERS } from '../../../shared/config.js';
import { assets } from '../assets.js';

const FRASE = { rodrigo: ['Pesa, puño y petaca', '#c8502a'], charles: ['Panzazo, trucos y energética', '#2c5fa8'] }; let con = 1;
export function entrada(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title';
  ui.scr.innerHTML = `<main class="eligeduelo eligeetapa" style="--bar:url(${assets.url('backgrounds/barrio.jpg')})"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1><h2 class="cx">La penúltima</h2><p class="et-cuento">Don Promesas se ha llevado a Toño para su mitin. Cruza el barrio y tráelo de vuelta.</p>
    <div class="dos">${Object.keys(FRASE).map(id => `<button data-c="${id}" style="--c:${FRASE[id][1]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS.find(c => c.id === id).name}</b><span>${FRASE[id][0]}</span></button>`).join('')}</div>
    <div class="nivel" role="radiogroup" aria-label="Compañía">${['Voy solo', 'Con mi compañero'].map((n, i) => `<button class="btn${i === con ? ' pri' : ''}" role="radio" aria-checked="${i === con}" data-n="${i}">${n}</button>`).join('')}</div></main>`;
  ui.scr.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { con = +b.dataset.n; ui.scr.querySelectorAll('[data-n]').forEach(q => { q.classList.toggle('pri', q === b); q.setAttribute('aria-checked', q === b); }); }));
  let ya = 0; ui.scr.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { if (ya) return; ya = 1; const n = id => CHARACTERS.findIndex(c => c.id === id), yo = b.dataset.c; act(n(yo), con ? n(yo === 'rodrigo' ? 'charles' : 'rodrigo') : -1); }));
}

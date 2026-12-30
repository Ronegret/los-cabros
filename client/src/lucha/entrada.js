// Entrada directa al duelo para la página de prueba: eliges cabro y dificultad y a pelear.
import { CHARACTERS } from '../../../shared/config.js';
import { LISTOS } from '../../../shared/lucha/golpes.js';
import { MODES } from '../../../shared/modes.js';
import { assets } from '../assets.js';

import { FRASES } from './nueve/index.js';
const FRASE = { ...FRASES, rodrigo: ['Pesa, puño y petaca', '#c8502a'], charles: ['Panzazo, trucos y energética', '#2c5fa8'], tono: ['Humo, juguetes y mucha calma', '#12A5A0'] }, NIVEL = ['Aprender', 'Fácil', 'Normal', 'Difícil', 'Imposible'], FORMA = ['Uno contra uno', 'Por parejas', 'Torneo de 4'];
let nivel = 1, donde = 'bar', resto = -1, par = 0;
const fondo = id => `url(${new URL(assets.url(`lucha/${id}/fondo.webp`), document.baseURI)})`;
export function entrada(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title';
  ui.scr.innerHTML = `<main class="eligeduelo" style="--bar:${fondo(donde)}"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1><h2 class="cx">Elige a tu cabro</h2>
    <div class="dos">${Object.keys(LISTOS).map(id => `<button data-c="${id}" style="--c:${FRASE[id][1]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS.find(c => c.id === id).name}</b><span>${FRASE[id][0]}</span></button>`).join('')}</div>
    <div class="ajustes">${['Pelea', 'Dificultad', 'Escenario'].map((n, i) => `<button class="btn" data-a="${i}"><small>${n}</small><b class="cx"></b></button>`).join('')}</div></main>`;
  // Tres ajustes, cada toque pasa al siguiente valor. Las lecciones son solo de uno contra uno
  const S = MODES.lucha.stages, pinta = () => { if (par && !nivel) nivel = 1; ui.scr.querySelector('.eligeduelo').style.setProperty('--bar', fondo(donde)); [FORMA[par], NIVEL[nivel], S.find(e => e.id === donde).name].forEach((t, i) => { ui.scr.querySelector(`[data-a="${i}"] b`).textContent = t; }); };
  ui.scr.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { const a = +b.dataset.a; if (a === 0) par = (par + 1) % 3; else if (a === 1) nivel = (nivel + 1) % 5 || (par ? 1 : 0); else donde = S[(S.findIndex(e => e.id === donde) + 1) % S.length].id; pinta(); }));
  ui.scr.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { if (performance.now() - resto < 600) return; resto = performance.now(); act(CHARACTERS.findIndex(c => c.id === b.dataset.c), nivel, donde, par); })); pinta();
}

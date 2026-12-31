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
  ui.scr.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { const a = +b.dataset.a; if (a === 0) par = (par + 1) % 3; else if (a === 1) nivel = (nivel + 1) % 5 || (par ? 1 : 0); else { lugares(); return; } pinta(); }));
  // Escenarios: una reja de miniaturas (30 KB cada una) donde caben muchos. El dibujo grande solo se carga del elegido
  const lugares = () => {
    ui.layer(`<h2 class="cx">¿Dónde os pegáis?</h2><div class="reja lugares">${S.map(e => `<button data-l="${e.id}" aria-pressed="${e.id === donde}"><img src="${assets.url(`lucha/${e.id}/mini.webp`)}" alt=""><b class="cx">${e.name}</b><span>${e.donde}</span></button>`).join('')}</div><div class="acc"><button class="btn" data-l="azar">Al azar</button><button class="btn" data-k="no">Volver</button></div>`);
    const C = ui.top.querySelector('.capa'), cierra = () => { ui.layer(); pinta(); }; C.classList.add('ancha'); C.querySelector('[data-k=no]').onclick = cierra; C.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
    C.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.l, O = S.filter(e => e.id !== donde); donde = id === 'azar' ? O[Math.floor(Math.random() * O.length)].id : id; cierra(); }));
  };
  ui.scr.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { if (performance.now() - resto < 600) return; resto = performance.now(); act(CHARACTERS.findIndex(c => c.id === b.dataset.c), nivel, donde, par); })); pinta();
}

// Entrada directa al duelo para la página de prueba: eliges cabro y dificultad y a pelear.
import { CHARACTERS } from '../../../shared/config.js';
import { LISTOS } from '../../../shared/lucha/golpes.js';
import { MODES } from '../../../shared/modes.js';
import { assets } from '../assets.js';

import { FRASES } from './nueve/index.js';
const FRASE = { ...FRASES, rodrigo: ['Pesa, puño y petaca', '#c8502a'], charles: ['Panzazo, trucos y energética', '#2c5fa8'], tono: ['Humo, juguetes y mucha calma', '#12A5A0'] }, NIVEL = ['Aprender', 'Fácil', 'Normal', 'Difícil', 'Imposible'], FORMA = ['Uno contra uno', 'Por parejas'];
let nivel = 1, donde = 'bar', resto = -1, par = false;
const fondo = id => `url(${new URL(assets.url(`lucha/${id}/fondo.webp`), document.baseURI)})`;
export function entrada(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title';
  ui.scr.innerHTML = `<main class="eligeduelo" style="--bar:${fondo(donde)}"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1><h2 class="cx">Elige a tu cabro</h2>
    <div class="dos">${Object.keys(LISTOS).map(id => `<button data-c="${id}" style="--c:${FRASE[id][1]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS.find(c => c.id === id).name}</b><span>${FRASE[id][0]}</span></button>`).join('')}</div>
    <div class="nivel forma" role="radiogroup" aria-label="Forma de pelear">${FORMA.map((n, i) => `<button class="btn${!!i === par ? ' pri' : ''}" role="radio" aria-checked="${!!i === par}" data-p="${i}">${n}</button>`).join('')}</div>
    <div class="nivel" role="radiogroup" aria-label="Dificultad">${NIVEL.map((n, i) => `<button class="btn${i === nivel ? ' pri' : ''}" role="radio" aria-checked="${i === nivel}" data-n="${i}">${n}</button>`).join('')}</div>
    <div class="nivel sitios" role="radiogroup" aria-label="Escenario">${MODES.lucha.stages.map(e => `<button class="btn${e.id === donde ? ' pri' : ''}" role="radio" aria-checked="${e.id === donde}" data-e="${e.id}">${e.name}</button>`).join('')}</div></main>`;
  ui.scr.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => { donde = b.dataset.e; ui.scr.querySelector('.eligeduelo').style.setProperty('--bar', fondo(donde)); ui.scr.querySelectorAll('[data-e]').forEach(q => { q.classList.toggle('pri', q === b); q.setAttribute('aria-checked', q === b); }); }));
  // Las lecciones son de uno contra uno
  const formas = () => { const a = ui.scr.querySelector('[data-n="0"]'); a.hidden = par; if (par && nivel === 0) ui.scr.querySelector('[data-n="1"]').click(); };
  ui.scr.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { par = b.dataset.p === '1'; ui.scr.querySelectorAll('[data-p]').forEach(q => { q.classList.toggle('pri', q === b); q.setAttribute('aria-checked', q === b); }); formas(); }));
  ui.scr.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { nivel = +b.dataset.n; ui.scr.querySelectorAll('[data-n]').forEach(q => { q.classList.toggle('pri', q === b); q.setAttribute('aria-checked', q === b); }); }));
  ui.scr.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { if (performance.now() - resto < 600) return; resto = performance.now(); act(CHARACTERS.findIndex(c => c.id === b.dataset.c), nivel, donde, par); })); formas();
}

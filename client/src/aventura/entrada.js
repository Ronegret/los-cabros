// Entrada directa a la aventura para la página de prueba: el mapa, la etapa elegida, dificultad y cabro, con compañero o sin él, y a la calle.
import { CHARACTERS } from '../../../shared/config.js';
import { ETAPAS, ANCHAS, etapa } from '../../../shared/aventura/etapas.js';
import { ENEMIGOS } from '../../../shared/aventura/motor.js';
import { MODES } from '../../../shared/modes.js';
import { NIVELES } from '../../../shared/aventura/dificultad.js';
import { assets } from '../assets.js';
import { cuenta } from './vinetas.js';
import { mapa, ficha, pandilla, centra, deprueba, doradasDe } from './mapa.js';

// Las etapas a lo ancho solo están en la página de prueba hasta que gusten
for (const e of ANCHAS) if (!MODES.etapas.stages.some(q => q.id === e.id)) MODES.etapas.stages.push({ id: e.id, name: e.nombre });
const CORTO = { calle: 'Barrio', poligono2: 'Polígono', paseo2: 'Paseo', feria2: 'Feria', metro2: 'Metro', torre2: 'Torre', mercado2: 'Mercado', disco2: 'Discoteca', nieve2: 'Nieve' }, SIN_JEFE = { mercado2: 'Maleantes', disco2: 'Pijos', nieve2: 'Esquiadores' };
const FRASE = { rodrigo: ['Pesa, puño y petaca', '#c8502a'], charles: ['Panzazo y energética', '#2c5fa8'], carreno: ['Corriente y selfi', '#7d2ab0'], isa: ['Escudo y gatos', '#e02080'], tono: ['Humo y juguetes', '#12A5A0'], migue: ['Güiro, tacón y compás', '#c65a12'], luis: ['Contras y chupitos', '#3a5a8c'], vegano: ['Lechuga y berenjena', '#2f8a3a'], sammy: ['Salsa y azúcar', '#c23a4a'], jano: ['Pelotas y saques', '#1f8fae'], polonio: ['Ventanas y salsa', '#5a4ab0'], peter: ['Pasta, sueño y copas', '#157f97'] }, E = { etapa: ANCHAS[0].id, dif: 'normal', con: 1 };
const JEFE = Object.fromEntries(ANCHAS.map(e => [e.id, ENEMIGOS[e.zonas.find(z => z.jefe)?.jefe]?.nombre || SIN_JEFE[e.id]])), CON = [[0, 'Solo'], [1, 'Con 1'], [2, 'Con 2'], [4, 'Con 4']];
const fila = (k, n, L) => `<div class="nivel" role="radiogroup" aria-label="${n}">${L.map(([v, t]) => `<button class="btn${String(E[k]) === String(v) ? ' pri' : ''}" role="radio" aria-checked="${String(E[k]) === String(v)}" data-k="${k}" data-v="${v}">${t}</button>`).join('')}</div>`;
export function entrada(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title'; const pr = deprueba(), DO = doradasDe(); if (!ANCHAS.some(e => e.id === E.etapa)) E.etapa = (ETAPAS.find(e => !pr.etapas[e.id]) || ETAPAS.find(e => e.id === E.etapa) || ETAPAS[0]).id;
  ui.scr.innerHTML = `<main class="eligeetapa" data-paso="1"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1><div class="ee-mapa" role="radiogroup" aria-label="Etapa"><div class="ee-ancha"><b class="cx">Nuevas: a lo ancho</b><span>Subes, bajas y peleáis en toda la calle</span><div>${ANCHAS.map((e, i) => `<button class="btn" data-k="etapa" data-v="${e.id}" role="radio" aria-checked="${e.id === E.etapa}">${i + 1}. ${CORTO[e.id]}<span class="et-oro" role="img" aria-label="Chapas doradas: ${+DO[e.id] || 0} de 3">${[0, 1, 2].map(j => `<u${j < DO[e.id] ? ' class="on"' : ''}></u>`).join('')}</span><small>${JEFE[e.id]}</small></button>`).join('')}</div></div><button class="btn ee-antes" aria-expanded="false">Las seis de antes</button>${mapa({ pr, elegida: E.etapa, libre: true })}</div>${pandilla(pr)}<div class="ee-ficha" aria-live="polite">${ficha(E.etapa, pr)}</div>
    <div class="ee-cabeza"><button class="btn" data-vuelve>‹ Etapa</button><b class="cx"></b><button class="btn" data-opciones aria-expanded="false"></button></div><div class="ee-ops">${fila('dif', 'Dificultad', Object.entries(NIVELES).map(([k, n]) => [k, n.nombre]))}${fila('con', 'Compañeros que lleva la máquina', CON)}</div>
    <div class="ee-dos"><p class="cx">Toca a tu cabro para empezar</p>${Object.keys(FRASE).map(id => `<button data-c="${id}" aria-label="Jugar con ${CHARACTERS.find(c => c.id === id).name}" style="--c:${FRASE[id][1]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS.find(c => c.id === id).name}</b><span>${FRASE[id][0]}</span></button>`).join('')}</div></main>`;
  const S = ui.scr; centra(S);
  // En el móvil, una decisión por pantalla: primero la etapa y luego el cabro. En el ordenador está todo a la vista (aventura.css)
  const M = S.querySelector('main'), paso = n => { M.dataset.paso = n; M.scrollTop = 0; }, abre = v => { M.toggleAttribute('data-ops', v); S.querySelector('[data-opciones]').setAttribute('aria-expanded', v); };
  const resume = () => { S.querySelector('.ee-cabeza b').textContent = etapa(E.etapa).nombre.replace(/,? a lo ancho$/i, ''); S.querySelector('[data-opciones]').textContent = M.hasAttribute('data-ops') ? 'Listo' : `${NIVELES[E.dif].nombre} · ${CON.find(q => q[0] === +E.con)[1]}`; }; resume();
  S.querySelector('[data-vuelve]').addEventListener('click', () => { abre(false); resume(); paso(1); }); S.querySelector('[data-opciones]').addEventListener('click', () => { abre(!M.hasAttribute('data-ops')); resume(); });
  S.querySelector('.ee-antes').addEventListener('click', e => { const si = M.toggleAttribute('data-antes'); e.currentTarget.setAttribute('aria-expanded', si); centra(S); if (si) S.querySelector('.mapa').scrollIntoView({ block: 'nearest' }); });
  // Lo que llevan todas las calles se va trayendo mientras se elige: así se entra antes
  if (!E.trae) E.trae = setTimeout(() => { E.trae = ['cosas', 'cosas7', 'malos'].map(k => Object.assign(new Image(), { src: assets.url(`aventura/${k}.webp`) })); }, 700);
  S.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; E[k] = b.dataset.v; S.querySelectorAll(`[data-k=${k}]`).forEach(q => { q.classList.toggle('pri', q === b && k !== 'etapa'); q.setAttribute('aria-checked', q === b); }); if (k === 'etapa') { S.querySelector('.ee-ficha').innerHTML = ficha(E.etapa, pr); centra(S, true); paso(2); } resume(); }));
  let ya = 0; S.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', async () => { if (ya) return; ya = 1; if (E.etapa === 'barrio' && !pr.etapas.barrio) await cuenta('prologo'); const n = id => CHARACTERS.findIndex(c => c.id === id), yo = b.dataset.c; const L = ['charles', 'rodrigo', 'carreno', 'isa', 'migue'].filter(id => id !== yo).slice(0, +E.con).map(n); act(n(yo), L[0] ?? -1, E.etapa, E.dif, L.slice(1)); }));
}

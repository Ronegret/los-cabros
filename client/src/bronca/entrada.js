// Entrada directa a la arena para la página de prueba: a qué se juega, tu cabro y a pelear. Lo demás va detrás de «Cambiar».
import { CHARACTERS } from '../../../shared/config.js';
import { LISTOS as CABROS } from '../../../shared/lucha/golpes.js';
import { assets } from '../assets.js';
import { store } from '../net.js';
import { COLOR } from '../comun.js';
import { ESCENARIOS, EN_OBRAS } from '../../../shared/bronca/datos.js';
import { MODES } from '../../../shared/modes.js';

// Lo que está sin pintar solo se puede jugar en la página de prueba de la arena
if (window.__ARENA__) for (const id of EN_OBRAS) MODES.bronca.stages.push({ id, name: ESCENARIOS[id].name });

const FRASE = { rodrigo: 'Pesa, puño y petaca', charles: 'Panzazo, trucos y energética', carreno: 'Masaje, corriente y selfi', isa: 'Gatos, escudo y carácter', tono: 'Humo, juguetes y sombras', migue: 'Güiro, rancheras y tacón', luis: 'Chupitos, poses y bofetón', vegano: 'Lechugas, berenjenas y conejo', sammy: 'Salsa, azúcar y cerveza', jano: 'Raqueta, pelotas y red', polonio: 'Portátil, código y salsa', peter: 'Muelas, torno y siesta', marcial: 'Boxeo, carteras y flash', luchin: 'Micros, anime y juguetes' }, NIVEL = ['Fácil', 'Normal', 'Difícil', 'Imposible'], RIVALES = ['tono', 'vegano', 'jano', 'sammy'], num = id => CHARACTERS.findIndex(c => c.id === id);
const LUGAR = { azotea: 'La azotea', noria: 'La noria', bodega: 'La bodega', mirador: 'El mirador (sin pintar)', tren: 'El tren bala (sin pintar)', luna: 'La base lunar', cubos: 'El mundo de cubos (sin pintar)', galeon: 'El galeón maldito (sin pintar)', glaciar: 'El glaciar del sur', club: 'Club La Ola', santiago: 'Patio Buena Vista', isla: 'La isla del volcán', neon: 'Callejón de neón', obra: 'La obra en las alturas', templo: 'El templo de arena' };
// Por equipos: cuántos sois y equipo de cada uno (tú, el primero)
const EQUIPO = [['2 contra 2', [0, 0, 1, 1]], ['3 contra 2', [0, 0, 0, 1, 1]], ['2 contra 3', [0, 0, 1, 1, 1]]];
const JUEGO = { pelea: ['Pelea', 'Todos contra todos', 'azotea'], equipos: ['Equipos', 'Tú y un compañero', 'bodega'], fiesta: ['Fiesta', 'Tres pruebas locas', 'noria'] };
const E = { juego: 'pelea', lugar: 'azotea', nivel: 1, rivales: 2, eq: 0 }; let paso = 1, resto = -1e4, guiar = false; // guiar: ha pedido la partida guiada
const sigue = (L, v) => L[(L.indexOf(v) + 1) % L.length], FLECHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4.500 7.500 12 15 19.500"/></svg>';
export function entradaArena(ui, act) {
  ui.game(false); ui.layer(); ui.view = 'title'; const F = E.juego === 'fiesta', Q = E.juego === 'equipos', gente = Q ? EQUIPO[E.eq][0] : `${E.rivales} ${E.rivales > 1 ? 'rivales' : 'rival'}`, pinta = n => { paso = n; entradaArena(ui, act); (ui.scr.querySelector('[data-foco]') || ui.scr.querySelector('button')).focus({ preventScroll: true }); };
  const atras = `<button class="atras" data-v aria-label="Atrás">${FLECHA}</button>`, dentro = paso === 1
    ? `<h2 class="cx">¿A qué jugamos?</h2><div class="juegos">${Object.entries(JUEGO).map(([k, [n, q, l]]) => `<button data-j="${k}"><img src="${assets.url(`lucha/${l}/mini.webp`)}" alt=""><b class="cx">${n}</b><span>${q}</span></button>`).join('')}</div><button class="como" data-g>¿Es tu primera vez?<b>Aprende en un minuto</b></button>`
    : paso === 2 ? `${atras}<h2 class="cx">Elige a tu cabro</h2><div class="dos">${Object.keys(CABROS).map((id, i) => `<button ${i ? '' : 'data-foco '}data-c="${id}" style="--c:${COLOR[id]}"><img src="${assets.url(`lucha/cara/${id}.webp`)}" alt=""><b class="cx">${CHARACTERS[num(id)].name}</b><span>${FRASE[id] || ''}</span></button>`).join('')}</div>${guiar ? '' : `<button class="como" data-o>${[gente, NIVEL[E.nivel - 1], !F && LUGAR[E.lugar]].filter(Boolean).join(', ')}<b>Cambiar</b></button>`}`
      : `${atras}<h2 class="cx">${JUEGO[E.juego][0]}</h2><div class="ajuste"><button data-a="gente" data-foco>${Q ? 'Equipos' : 'Rivales'}<b class="cx">${Q ? gente : E.rivales}</b></button><button data-a="nivel">Dificultad<b class="cx">${NIVEL[E.nivel - 1]}</b></button>${F ? '' : `<button data-a="lugar">Lugar<b class="cx">${LUGAR[E.lugar]}</b></button>`}</div><button class="btn pri gor listo" data-v>Listo</button>`;
  ui.scr.innerHTML = `<main class="eligeduelo eligearena p${paso}" style="--bar:url(${assets.url('lucha/azotea/cielo.webp')})"><h1><img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt="Los Cabros"></h1>${dentro}</main>`;
  const al = (s, f) => ui.scr.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b.dataset)));
  al('[data-g]', () => { E.juego = 'pelea'; guiar = true; pinta(2); }); al('[data-j]', d => { E.juego = d.j; guiar = false; pinta(2); }); al('[data-v]', () => pinta(paso - 1)); al('[data-o]', () => pinta(3));
  al('[data-a]', d => { if (d.a === 'nivel') E.nivel = E.nivel % NIVEL.length + 1; else if (d.a === 'lugar') E.lugar = sigue([...Object.keys(ESCENARIOS), ...EN_OBRAS], E.lugar); else if (Q) E.eq = (E.eq + 1) % 3; else E.rivales = E.rivales % 4 + 1; pinta(3); ui.scr.querySelector(`[data-a="${d.a}"]`).focus({ preventScroll: true }); });
  // Primero los que ya tienen dibujos; el resto sale repetido con otra ropa
  al('[data-c]', d => { if (performance.now() - resto < 600) return; resto = performance.now(); const eq = Q ? EQUIPO[E.eq][1] : null, n = eq ? eq.length - 1 : E.rivales, L = [...Object.keys(CABROS), ...RIVALES].filter((c, i, T) => c !== d.c && T.indexOf(c) === i).slice(0, n), va = () => act(num(d.c), L.map(num), E.nivel, F ? 'azotea' : E.lugar, eq, F ? 1 : 0);
    // La primera pelea de cada navegador es la guiada; «Saltar» lleva a la que se había elegido. Si el navegador no guarda nada, solo cuando se pide
    if (guiar || (E.juego === 'pelea' && !store.get('arena-guia') && store.set('arena-guia', 1))) { guiar = false; store.set('arena-guia', 1); act(num(d.c), [num(d.c === 'charles' ? 'rodrigo' : 'charles')], 1, 'azotea', null, 0, va); } else va(); });
}

import { esc } from './comun.js';
import { trailer } from './trailer.js';
const R = f => window.__ARCHIVOS__?.[`portada/${f}`] ?? `portada/${f}`;

const CARAS = '#2FA84F #FF7A1A #FF6FA5 #2447D8 #5B8DEF #FFC21A #9BD21C #12A5A0 #A93BE0 #3CC8E8 #FF5A4A #E0202E'.split(' ').map((c, i) => `<li style="background-color:${c};background-image:url(${R('a/doce.webp')});background-position:${i * 100 / 11}% 0"></li>`).join('');

// Portada: dibujo de fondo, título y botones. `ir` recibe la acción, el nombre y el código de sala.
export function portada(ui, { name, saves, code }, act) {
  const demo = ui.demo, cont = saves.solo || !demo;
  ui.scr.innerHTML = `<main class="cubre"><picture><source media="(orientation:portrait)" srcset="${R('v.jpg')}"><img src="${R('h.jpg')}" alt=""></picture><canvas aria-hidden="true"></canvas><i class="sombra"></i>
    <form><h1><img src="${R('logo.webp')}" alt="Los Cabros"></h1>
      <div class="menu">${demo ? '<button class="oro" data-a="solo">Jugar</button>' : code ? `<button class="oro" data-a="unir">Entrar en la sala</button><button data-a="crear" type="button">Crear otra sala</button><button data-a="solo" type="button">Jugar solo</button>`
        : `<button class="oro" data-a="crear">Crear sala</button><button data-a="codigo" type="button">Unirse con código</button><button data-a="solo" type="button">Jugar solo</button>`}
        ${cont ? `<button class="fino" data-a="${demo || saves.solo ? 'seguirsolo' : 'cargar'}" type="button">${demo || saves.solo ? 'Continuar mi aventura' : 'Continuar una partida guardada'}</button>` : ''}
        ${!demo && saves.solo ? '<button class="fino" data-a="cargar" type="button">Continuar una partida guardada</button>' : ''}</div>
      <label class="p-nombre">Juegas como<input name="n" maxlength="14" autocomplete="nickname" value="${esc(name || '')}" placeholder="Tu nombre"></label><ul class="doce" aria-hidden="true">${CARAS}</ul></form>
    ${demo ? '<p class="demo">Versión de prueba para un jugador, contra la máquina.</p>' : ''}</main>`;
  const raiz = ui.q('.cubre'), f = ui.q('.cubre form'), nombre = () => f.n.value.trim();
  const codigo = () => { ui.layer(`<h2 class="cx">Unirse a una sala</h2><p>Escribe las 4 letras que te ha pasado quien creó la sala.</p><input class="txt cod" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Código de sala" placeholder="CÓDIGO"><div class="acc"><button class="btn pri" data-k="ok">Entrar</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { if (k === 'no') { ui.layer(); return; } const c = ui.top.querySelector('.cod').value.trim(); if (c.length !== 4) { ui.note('El código de sala tiene 4 letras.'); return; } act('unir', { name: nombre(), code: c }); });
    const i = ui.top.querySelector('.cod'); i.focus(); i.addEventListener('keydown', e => e.key === 'Enter' && ui.top.querySelector('[data-k=ok]').click()); };
  const ir = a => (a === 'codigo' ? codigo() : a === 'cargar' ? ui.askLoad(nombre(), saves.online) : act(a, { name: nombre(), code: code || '' }));
  f.addEventListener('submit', e => { e.preventDefault(); ir(e.submitter?.dataset.a || f.querySelector('.oro').dataset.a); });
  f.querySelectorAll('button[type=button]').forEach(b => b.addEventListener('click', () => ir(b.dataset.a)));
  fondo(raiz);
}

// Dibujo quieto según la orientación y, en cuanto carga, la pelea animada encima. Se apaga sola al salir de la portada.
async function fondo(raiz) {
  const c = raiz.querySelector('canvas'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  try { await trailer(c, f => R('a/' + f), { quieto }); raiz.classList.add('ya'); } catch { /* sin animación se queda el dibujo */ }
}

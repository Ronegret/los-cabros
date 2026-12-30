import { esc } from './comun.js';
import { trailer } from './trailer.js';
const R = f => window.__ARCHIVOS__?.[`portada/${f}`] ?? `portada/${f}`;

const CARAS = '#2FA84F #FF7A1A #FF6FA5 #2447D8 #5B8DEF #FFC21A #9BD21C #12A5A0 #A93BE0 #3CC8E8 #FF5A4A #E0202E'.split(' ').map((c, i) => `<li style="background-color:${c};background-image:url(${R('a/doce.webp')});background-position:${i * 100 / 11}% 0"></li>`).join('');

// Portada: dibujo de fondo, título y botones. `ir` recibe la acción, el nombre y el código de sala.
export function portada(ui, { name, saves, code }, act) {
  const demo = ui.demo;
  ui.scr.innerHTML = `<main class="cubre"><picture><source media="(orientation:portrait)" srcset="${R('v.jpg')}"><img src="${R('h.jpg')}" alt=""></picture><canvas aria-hidden="true"></canvas><i class="sombra"></i>
    <form><h1><img src="${R('logo.webp')}" alt="Los Cabros"></h1>
      <div class="menu">${demo ? '<button class="oro" data-a="solo">Jugar</button>' : `<button class="oro" data-a="${code ? 'unir' : 'jugar'}">${code ? 'Entrar en la sala' : 'Jugar'}</button>`}
        ${demo && saves.solo ? '<button class="fino" data-a="seguirsolo" type="button">Seguir mi aventura</button>' : code ? '<button class="fino" data-a="jugar" type="button">Jugar otra partida</button>' : ''}</div>
      <label class="p-nombre"><input aria-label="Tu nombre" name="n" maxlength="14" autocomplete="nickname" value="${esc(name || '')}" placeholder="Pon tu nombre"></label><ul class="doce" aria-hidden="true">${CARAS}</ul></form>
    ${demo ? '<p class="demo">Versión de prueba para un jugador, contra la máquina.</p>' : ''}</main>`;
  const raiz = ui.q('.cubre'), f = ui.q('.cubre form'), nombre = () => f.n.value.trim();
  const codigo = () => { ui.layer(`<h2 class="cx">Unirse a una sala</h2><p>Escribe las 4 letras que te ha pasado quien creó la sala.</p><input class="txt cod" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Código de sala" placeholder="CÓDIGO"><div class="acc"><button class="btn pri" data-k="ok">Entrar</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { if (k === 'no') { ui.layer(); return; } const c = ui.top.querySelector('.cod').value.trim(); if (c.length !== 4) { ui.note('El código de sala tiene 4 letras.'); return; } act('unir', { name: nombre(), code: c }); });
    const i = ui.top.querySelector('.cod'); i.focus(); i.addEventListener('keydown', e => e.key === 'Enter' && ui.top.querySelector('[data-k=ok]').click()); };
  // Con quién se juega: la única pregunta antes de elegir cabro
  const quien = () => { ui.layer(`<div class="hoja"><h2 class="cx">¿Con quién juegas?</h2><button class="btn gor pri" data-k="crear">Con amigos</button><button class="btn gor" data-k="solo">Yo solo</button><button class="op" data-k="codigo">Tengo un código</button>${saves.solo ? '<button class="op" data-k="seguirsolo">Seguir mi aventura</button>' : ''}<button class="op" data-k="cargar">Abrir una partida guardada</button><button class="op" data-k="no">Volver</button></div>`, k => { if (k === 'no') { ui.layer(); return; } if (!['codigo', 'cargar'].includes(k)) ui.layer(); ir(k); }); };
  const ir = a => (a === 'jugar' ? quien() : a === 'codigo' ? codigo() : a === 'cargar' ? ui.askLoad(nombre(), saves.online) : act(a, { name: nombre(), code: code || '' }));
  f.addEventListener('submit', e => { e.preventDefault(); ir(e.submitter?.dataset.a || f.querySelector('.oro').dataset.a); });
  f.querySelectorAll('button[type=button]').forEach(b => b.addEventListener('click', () => ir(b.dataset.a)));
  fondo(raiz);
}

// Dibujo quieto según la orientación y, en cuanto carga, la pelea animada encima. Se apaga sola al salir de la portada.
async function fondo(raiz) {
  const c = raiz.querySelector('canvas'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
  try { await trailer(c, f => R('a/' + f), { quieto }); raiz.classList.add('ya'); } catch { /* sin animación se queda el dibujo */ }
}

import { esc } from './comun.js';
import { intro, T } from './intro.js';
import { play, sfx } from './audio.js';
const R = f => window.__ARCHIVOS__?.[`portada/${f}`] ?? `portada/${f}`;

// Portada: dibujo de fondo, título y botones. `ir` recibe la acción, el nombre y el código de sala.
export function portada(ui, { name, saves, code }, act) {
  const demo = ui.demo;
  ui.scr.innerHTML = `<main class="cubre"><picture><source media="(orientation:portrait)" srcset="${R('v.jpg')}"><img src="${R('h.jpg')}" alt=""></picture><canvas aria-hidden="true"></canvas><i class="sombra"></i>
    <form><h1><img src="${R('logo.webp')}" alt="Los Cabros"></h1>
      <div class="menu">${demo ? '<button class="oro" data-a="solo">Jugar</button>' : `<button class="oro" data-a="${code ? 'unir' : 'jugar'}">${code ? 'Entrar en la sala' : 'Jugar'}</button>`}
        ${demo && saves.solo ? '<button class="fino" data-a="seguirsolo" type="button">Seguir mi aventura</button>' : code ? '<button class="fino" data-a="jugar" type="button">Jugar otra partida</button>' : demo ? '' : '<button class="fino" data-a="codigo" type="button">Tengo un código</button>'}</div>
      <label class="p-nombre"><input aria-label="Tu nombre" name="n" maxlength="14" autocomplete="nickname" value="${esc(name || '')}" placeholder="Pon tu nombre"></label></form>
    ${demo ? '<p class="demo">Versión de prueba para un jugador, contra la máquina.</p>' : ''}<button class="saltar" type="button" data-foco="atras">Saltar</button></main>`;
  const raiz = ui.q('.cubre'), f = ui.q('.cubre form'), nombre = () => f.n.value.trim();
  const codigo = () => { ui.layer(`<h2 class="cx">Unirse a una sala</h2><p>Escribe las 4 letras que te ha pasado quien creó la sala.</p><input class="txt cod" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Código de sala" placeholder="CÓDIGO"><div class="acc"><button class="btn pri" data-k="ok">Entrar</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { if (k === 'no') { ui.layer(); return; } const c = ui.top.querySelector('.cod').value.trim(); if (c.length !== 4) { ui.note('El código de sala tiene 4 letras.'); return; } act('unir', { name: nombre(), code: c }); });
    const i = ui.top.querySelector('.cod'); i.focus(); i.addEventListener('keydown', e => e.key === 'Enter' && ui.top.querySelector('[data-k=ok]').click()); };
  // Con quién se juega: la única pregunta antes de elegir cabro
  const quien = () => { ui.layer(`<div class="hoja"><h2 class="cx">¿Con quién juegas?</h2><button class="btn gor pri" data-k="crear">Con amigos</button><button class="btn gor" data-k="solo">Yo solo</button><button class="btn gor" data-k="codigo">Tengo un código</button>${saves.solo ? '<button class="op" data-k="seguirsolo">Seguir mi aventura</button>' : ''}<button class="op" data-k="cargar">Abrir una partida guardada</button><button class="op" data-k="no">Volver</button></div>`, k => { if (k === 'no') { ui.layer(); return; } if (!['codigo', 'cargar'].includes(k)) ui.layer(); ir(k); }); };
  const ir = a => (a === 'jugar' ? quien() : a === 'codigo' ? codigo() : a === 'cargar' ? ui.askLoad(nombre(), saves.online) : act(a, { name: nombre(), code: code || '' }));
  f.addEventListener('submit', e => { e.preventDefault(); ir(e.submitter?.dataset.a || f.querySelector('.oro').dataset.a); });
  f.querySelectorAll('.menu button[type=button]').forEach(b => b.addEventListener('click', () => ir(b.dataset.a)));
  ui.amigos?.boton(); fondo(raiz, !!code);
}

// La intro se ve entera la primera vez de cada visita; con invitación, o al volver a la portada, se entra directamente por el final: los doce en la azotea.
// Si tarda en llegar o falla, se queda el dibujo quieto con sus botones.
async function fondo(raiz, directo) {
  const c = raiz.querySelector('canvas'), b = raiz.querySelector('.saltar'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let vista = directo || quieto, api = null, listo = false;
  try { vista ||= sessionStorage.getItem('cabros.intro') === '1'; sessionStorage.setItem('cabros.intro', '1'); } catch { /* sin almacenamiento */ }
  const acaba = () => { if (listo) return; listo = true; clearTimeout(reloj); raiz.classList.remove('en-intro'); if (!raiz.isConnected) return; removeEventListener('keydown', tecla, true); if (document.body.classList.contains('nav')) raiz.querySelector('.oro').focus({ preventScroll: true }); if (!vista) play('menu'); };
  // Mientras no ha llegado se ve la portada quieta y ya se puede jugar: tocar algo entonces la da por vista. Cuando corre, cualquier toque la salta
  const salta = () => { api?.salta(); acaba(); }, antes = () => { if (!api && !listo) { raiz.classList.add('sin-intro'); acaba(); } }, tecla = e => { if (!raiz.isConnected) { removeEventListener('keydown', tecla, true); return; } if (!api) { antes(); return; } if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); salta(); } };
  const reloj = vista ? 0 : setTimeout(antes, 8000);
  if (vista) acaba(); else { raiz.classList.add('en-intro'); addEventListener('keydown', tecla, true); raiz.addEventListener('pointerdown', antes); raiz.addEventListener('click', () => { if (api && !listo) salta(); }); }
  try {
    const q = await intro(c, f => R('a/' + f), { quieto, botones: () => { const m = raiz.querySelector('.menu'); return m?.offsetHeight ? m.offsetTop : 0; }, desde: vista ? T.logo : 0, alBoton: acaba, alFin: () => raiz.classList.add('ya'), sonar: (n, v) => raiz.isConnected && !listo && sfx(n, 1, v) });
    if (!q) return; if (!raiz.isConnected) { q.fin(); return; } api = q; if (listo && !vista) api.salta(); /* llegó tarde: sigue el dibujo quieto hasta que se pueda pintar el final */ else { raiz.classList.add('ya'); if (!vista) play('arena_azotea'); }
    new MutationObserver((_, o) => { if (!raiz.isConnected) { q.fin(); removeEventListener('keydown', tecla, true); o.disconnect(); } }).observe(raiz.parentNode, { childList: true });
  } catch { acaba(); }
}

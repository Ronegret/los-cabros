// La historia en viñetas: el prólogo, lo que pasa al acabar cada etapa y el final. Se montan con los dibujos del juego y no paran la partida: van por encima.
import { CHARACTERS } from '../../../shared/config.js';
import { ESCONDIDOS, vuestros } from '../../../shared/aventura/sala.js';
import { assets, has } from '../assets.js';
import { sfx } from '../audio.js';
import { esc } from '../comun.js';
import { MUNDOS } from './mundos.js';
import { ANIM } from '../lucha/anim.js';
import { input } from '../input.js';

// Viñeta: [mundo, casa del fondo, narración, figuras, bocadillo]. Figura: [quién, postura, sitio en %, tamaño en %, girado]. Bocadillo: [texto, sitio en %, arriba en %, qué figura habla]; coloca() lo pone donde no tape la cara y apunta a quien habla
const J = k => `bosses/${k}`, C = k => `characters/${k}`;
const PROLOGO = [
  ['barrio', 'bar', 'Esa noche, en el bar de siempre.', [[C('sammy'), 'win', 19, 60], [C('isa'), 'win', 39, 60], [C('charles'), 'win', 62, 68], [C('rodrigo'), 'win', 82, 72, 1]], ['¡La última y nos vamos!', 48, 4, 3]],
  ['torre', 'banco', 'Y entonces llegó la cuenta.', [[J('dolorosa'), 'quieto', 72, 92]], ['8.888 €. ¿Quién paga?', 32]],
  ['barrio', 'portal', 'Nadie pagó. La Dolorosa se lo cobró en amigos.', [[C('charles'), 'idle', 30, 60], [C('rodrigo'), 'idle', 70, 64, 1]], ['¿Dónde está todo el mundo?', 36]],
];
const FIN = {
  barrio: [['barrio', 'plaza', '', [[J('promesas'), 'golpeado', 72, 90]], ['¡Prometo que me rindo!', 32]], ['barrio', 'bar', 'Toño, libre.', [[C('tono'), 'win', 72, 84]], ['Tranqui, que ya estoy.', 32]], ['poligono', 'camara', 'Mientras, en el polígono…', [[J('frigotron'), 'quieto', 72, 92], [C('carreno'), 'hurt', 26, 64]], ['¡Un selfi antes de congelarme!', 42, 0, 1]]],
  poligono: [['poligono', 'camara', '', [[J('frigotron'), 'golpeado', 72, 90]], ['Error. Demasiado calor.', 32]], ['poligono', 'nave', 'El Carreño, descongelado.', [[C('carreno'), 'win', 72, 84]], ['¿He salido bien?', 32]], ['paseo', 'terraza', 'Mientras, en la playa…', [[J('gordzilla'), 'quieto', 80, 94], [C('jano'), 'hurt', 24, 68]], ['¡Camarero! ¡Más bravas!', 40]]],
  paseo: [['paseo', 'terraza', '', [[J('gordzilla'), 'golpeado', 72, 92]], ['¿Me lo ponéis para llevar?', 32]], ['paseo', 'casetas', 'Jano deja la bandeja.', [[C('jano'), 'win', 72, 84]], ['Juego, set y partido.', 32]], ['feria', 'escenario', 'Mientras, en la feria…', [[J('batidora'), 'quieto', 80, 92], [C('sammy'), 'hurt', 26, 70]], ['¡De aquí no se va nadie!', 40]]],
  feria: [['feria', 'escenario', '', [[J('batidora'), 'golpeado', 72, 90]], ['¡Que alguien me desenchufe!', 32]], ['feria', 'churreria', 'Tres días bailando.', [[C('sammy'), 'win', 72, 84]], ['¡Y ni una gota derramada!', 32]], ['metro', 'cocheras', 'Mientras, en el metro…', [[J('revisor'), 'quieto', 72, 92], [C('luis'), 'hurt', 26, 70]], ['¿Se puede pagar en chupitos?', 40, 0, 1]]],
  metro: [['metro', 'cocheras', '', [[J('revisor'), 'golpeado', 72, 90]], ['Fin de trayecto…', 32]], ['metro', 'boca', 'Luis Alfredo, sin multa.', [[C('luis'), 'win', 72, 84]], ['Yo siempre viajo en primera.', 32]], ['torre', 'atico', 'Y en lo más alto del banco…', [[J('dolorosa'), 'quieto', 80, 94], [C('isa'), 'hurt', 24, 68]], ['La ronda de todos. Y el pan.', 40]]],
  torre: [['torre', 'atico', '', [[J('dolorosa'), 'golpeado', 72, 90]], ['Vale, vale. Invita la casa.', 32]], ['torre', 'hall', 'Isa, con la cuenta saldada.', [[C('isa'), 'win', 72, 84]], ['¿Y ahora adónde vamos?', 32]]],
};
const HALLA = { migue: ['barrio', 'tejas', '¡Y dice así!'], vegano: ['poligono', 'fabrica', 'Pura clorofila.'], peter: ['paseo', 'casetas', '¿Ya es de día?'], polonio: ['feria', 'tiro', '¿Bailas o cobras?'] };
const nom = id => CHARACTERS.find(c => c.id === id).name, junta = L => L.join(', ').replace(/, ([^,]*)$/, ' y $1');
// El final cuenta con quién habéis llegado: los que falten salen en sombra
export function paneles(id, pr, sec) {
  if (id === 'prologo') return PROLOGO; const L = [...FIN[id]], q = sec && ESCONDIDOS.find(q => q.etapa === id); if (q) { const [m, k, t] = HALLA[q.id]; L.splice(2, 0, [m, k, 'Y no viene solo.', [[C(q.id), 'win', 72, 84]], [t, 32]]); }
  if (id === 'torre') { const V = vuestros(pr).map(i => CHARACTERS[i].id), F = CHARACTERS.map(c => c.id).filter(c => !V.includes(c)), T = [...V, ...F].map((c, i) => [c, i]).sort((a, b) => (b[1] > 5) - (a[1] > 5) || a[1] - b[1]); L.push(['barrio', 'bar', F.length ? `De vuelta al bar. En la mesa ${F.length > 1 ? 'faltan' : 'falta'} ${F.length > 3 ? F.length : junta(F.map(nom))}.` : 'De vuelta al bar. Los doce, por fin.', T.map(([c, i]) => [C(c), 'win', i > 5 ? 18 + (i % 6) * 13 : 11 + (i % 6) * 15.6, 56, i % 2, F.includes(c) ? 'sombra' : '', i > 5 ? 15 : -1]), ['¡La última y nos vamos!', 84, 3, T.length - 7 + Math.min(6, V.length)], 'cuatro']);
    L.push(['barrio', 'bar', 'Y entonces llegó la cuenta.', [[C('charles'), 'hurt', 26, 56], [C('rodrigo'), 'hurt', 72, 59, 1]], null, 'dos', F.length ? 'CONTINUARÁ' : 'EL QUE PIERDE, PAGA']); }
  return L;
}
// Rodrigo y Charles, con sus dibujos buenos
const SALA = { rodrigo: { hurt: 'rodrigo-golpe' }, charles: {} }, bueno = f => SALA[f.split('/')[1]] && f.split('/')[1];
const ruta = (f, p) => { const b = bueno(f); if (b) return assets.url(`sala/${SALA[b][p] || b}.webp`); for (const q of [p, 'win', 'idle']) if (has(`${f}/${q}.webp`)) return assets.url(`${f}/${q}.webp`); return assets.url(`${f}/idle.webp`); };
// Fondos pintados de una pieza (aventura/vineta-<nombre>.webp). Las casas sin lámina propia usan la del sitio más parecido
const PINTADA = { bar: 'bar', portal: 'plaza', plaza: 'plaza', camara: 'camara', nave: 'nave', fabrica: 'nave', terraza: 'terraza', casetas: 'casetas', escenario: 'escenario', churreria: 'churreria', tiro: 'churreria', cocheras: 'cocheras', boca: 'boca', atico: 'atico', hall: 'hall', banco: 'hall', tejas: 'tejas' };
const DUELO = casa => `sala/lugar-${casa}.webp`;
// Figura sacada de los dibujos de la pelea: «duelo/<cabro>» con el nombre del clip, y el fotograma detrás de dos puntos
const recorte = (f, p) => { const id = f.slice(6), A = ANIM[id], [c, n = 0] = p.split(':'); return [id, A, (A.clips[c] || A.clips.reposo).f[+n] || A.clips.reposo.f[0]]; };
function corta(c) { const [id, A, f] = recorte(c.dataset.f, c.dataset.p), hd = input.control !== 'tactil' && has(`lucha/${A.de || id}-hd-${f[8]}.webp`), i = new Image(); i.onload = () => { const q = i.width / A.w; c.width = Math.round(f[2] * q); c.height = Math.round(f[3] * q); c.getContext('2d').drawImage(i, f[0] * q, f[1] * q, f[2] * q, f[3] * q, 0, 0, c.width, c.height); }; i.src = assets.url(`lucha/${A.de || id}${hd ? '-hd' : ''}-${f[8]}.webp`); }
const figura = (f, p, x, h, g, s, y) => { const [, A, r] = recorte(f, p); return `<canvas class="vi-f ${s}" data-f="${f}" data-p="${p}" width="${r[2]}" height="${r[3]}" style="left:${x}%;height:${h * r[3] / A.alto}%;bottom:${3 + y}%;--g:${g ? -1 : 1}"></canvas>`; };
const fondo = (m, casa) => m === 'duelo' ? `<img class="vi-pintada duelo" src="${assets.url(DUELO(casa))}" alt="">` : PINTADA[casa] ? `<img class="vi-pintada ${PINTADA[casa]}" src="${assets.url(`aventura/vineta-${PINTADA[casa]}.webp`)}" alt="">` : `<img class="vi-casa" src="${assets.url(`aventura/casa_${casa}.webp`)}" alt=""><i class="vi-suelo" style="background:#${MUNDOS[m].calle.toString(16).padStart(6, '0')}"></i>`;
const html = ([m, casa, voz, F, B, clase = '', sello], i) => `<figure class="vi ${clase}" style="--i:${i};background-image:url(${m === 'duelo' ? '' : assets.url(MUNDOS[m].cielo)})">${fondo(m, casa)}${F.map(([f, p, x, h, g, s = '', y = 0]) => f.startsWith('duelo/') ? figura(f, p, x, h, g, s, y) : `<img class="vi-f ${s}" src="${ruta(f, p)}" alt="" style="left:${x}%;height:${bueno(f) ? h * 0.86 : /^bosses/.test(f) ? h * 1.07 : h}%;bottom:${(bueno(f) ? 5 : /^bosses/.test(f) ? 3 - h * 0.07 : 3) + y}%;--g:${g ? -1 : 1}">`).join('')}${voz ? `<figcaption>${esc(voz)}</figcaption>` : ''}${B ? `<p class="vi-b${B[2] ? ' alto' : ''}" style="left:${B[1]}%${B[2] ? `;top:${B[2]}%` : ''}">${esc(B[0])}</p>` : ''}${sello ? `<b class="vi-s cx">${sello}</b>` : ''}</figure>`;
// El bocadillo, al lado de quien habla si cabe; si no, encima de su cabeza, y entonces quien habla se encoge lo justo
async function coloca(v, b, h) {
  const F = [...v.querySelectorAll('.vi-f')], f = F[h] || F[0]; if (!b || !f) return; await Promise.all(F.map(q => q.decode?.().catch(() => 0))); if (!v.isConnected) return;
  const W = v.clientWidth, H = v.clientHeight, m = W * 0.03, c = v.querySelector('figcaption'), cy = c ? c.offsetTop + c.offsetHeight + 5 : H * 0.04; for (const q of F) q.style.maxHeight = ''; const x = f.offsetLeft - f.offsetWidth / 2, r = x + f.offsetWidth, cx = f.offsetLeft, otros = F.filter(q => q !== f).map(q => [q.offsetLeft - q.offsetWidth / 2, q.offsetLeft + q.offsetWidth / 2]); let cola;
  if (b.classList.contains('alto')) cola = cx - (b.offsetLeft - (getComputedStyle(b).translate === 'none' ? 0 : b.offsetWidth / 2));
  else {
    const iz = cx > W / 2, a = iz ? Math.max(m, ...otros.filter(o => o[1] < cx).map(o => o[1])) : r, z = iz ? x : Math.min(W - m, ...otros.filter(o => o[0] > cx).map(o => o[0])), hueco = z - a + f.offsetWidth * 0.1; Object.assign(b.style, { translate: 'none', left: '0' });
    if (hueco > Math.max(150, W * 0.36)) { b.style.maxWidth = `${hueco}px`; const w = b.offsetWidth, l = iz ? Math.max(a, z + f.offsetWidth * 0.1 - w) : r - f.offsetWidth * 0.1; b.style.left = `${l}px`; b.style.top = `${Math.max(cy, H * 0.17)}px`; cola = iz ? w : 0; }
    else if (f.offsetHeight > H * 0.75 && iz) { b.style.maxWidth = `${z - m + f.offsetWidth * 0.12}px`; const w = b.offsetWidth; b.style.left = `${z + f.offsetWidth * 0.12 - w}px`; b.style.top = `${cy}px`; for (const q of F) if (q !== f) q.style.maxHeight = `${H * 0.97 - cy - b.offsetHeight - 6}px`; cola = w; } // habla un jefe: se encoge quien está al lado
    else { const tope = Math.min(W - m, ...otros.filter(o => o[0] > cx).map(o => o[0] + 14)), min = Math.max(m, ...otros.filter(o => o[1] < cx).map(o => o[1] - 14)); b.style.maxWidth = `${Math.max(150, tope - min)}px`; const w = b.offsetWidth, l = Math.max(m, Math.min(cx - w / 2, tope - w)); b.style.left = `${l}px`; b.style.top = `${cy}px`; f.style.maxHeight = `${H * 0.97 - cy - b.offsetHeight - 10}px`; cola = cx - l; }
  }
  const w = b.offsetWidth, q = Math.max(16, Math.min(w - 34, cola - 8)); b.style.setProperty('--cola', `${q}px`); b.style.setProperty('--hacia', cola > q + 14 ? '100% 100%' : cola < q - 4 ? '0 100%' : '50% 100%'); b.classList.add('puesto');
}
let abierta = null;
export const cierra = () => abierta?.();
// Enseña las viñetas de una en una. Un toque, Golpe o Intro pasan a la siguiente. Se cumple al cerrarlas
export function cuenta(id, { pr = { etapas: {} }, sec = false, L: dadas, botones = ['Saltar', 'Seguir'] } = {}) {
  cierra(); const L = dadas || paneles(id, pr, sec), el = document.createElement('div'), calma = matchMedia('(prefers-reduced-motion: reduce)').matches; el.className = `vinetas n${L.length}`; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'La historia');
  el.innerHTML = `<div class="vi-hoja">${L.map(html).join('')}</div><button class="btn vi-ya">${botones[0]}</button>`; document.body.append(el); el.querySelectorAll('canvas').forEach(corta);
  return new Promise(ok => {
    const V = [...el.querySelectorAll('.vi')], ya = el.querySelector('.vi-ya'); let n = 0, reloj = 0, raf = 0, antes = true; const pon = i => coloca(V[i], V[i].querySelector('.vi-b'), L[i][4]?.[3] || 0), gira = () => { for (let i = 0; i < n; i++) pon(i); };
    const fuera = () => { if (abierta !== fuera) return; abierta = null; clearTimeout(reloj); cancelAnimationFrame(raf); removeEventListener('keydown', tecla, true); removeEventListener('resize', gira); el.classList.add('se-va'); setTimeout(() => el.remove(), calma ? 0 : 220); ok(); };
    const pasa = () => { clearTimeout(reloj); if (n >= V.length) { fuera(); return; } const v = V[n++]; v.classList.add('on'); pon(n - 1); sfx('swing', 0.9 + n * 0.08, 0.35); if (el.scrollHeight > el.clientHeight + 4) v.scrollIntoView({ behavior: calma ? 'auto' : 'smooth', block: 'center' }); if (n < V.length) reloj = setTimeout(pasa, 2100); else { ya.textContent = botones[1]; ya.classList.add('pri'); } };
    const tecla = e => { if (['Enter', 'Space', 'KeyJ', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) (e.code === 'Escape' ? fuera : pasa)(); } };
    const mando = () => { const b = [...(navigator.getGamepads?.() || [])].some(g => g?.buttons.slice(0, 4).some(q => q.pressed)); if (b && !antes) pasa(); antes = b; if (abierta === fuera) raf = requestAnimationFrame(mando); };
    abierta = fuera; addEventListener('resize', gira); addEventListener('keydown', tecla, true); el.addEventListener('click', e => (e.target === ya ? fuera() : pasa())); mando(); pasa();
  });
}

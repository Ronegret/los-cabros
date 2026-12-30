import { esc } from './comun.js';
const R = f => window.__ARCHIVOS__?.[`portada/${f}`] ?? `portada/${f}`;

// Portada: vídeo en bucle, título y botones. `ir` recibe la acción, el nombre y el código de sala.
export function portada(ui, { name, saves, code }, act) {
  const demo = ui.demo, cont = saves.solo || !demo;
  ui.scr.innerHTML = `<main class="cubre"><video muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video><i class="sombra"></i><canvas aria-hidden="true"></canvas>
    <form><h1><img src="${R('logo.webp')}" alt="Los Cabros"></h1>
      <div class="menu">${demo ? '<button class="oro" data-a="solo">Jugar</button>' : code ? `<button class="oro" data-a="unir">Entrar en la sala</button><button data-a="crear" type="button">Crear otra sala</button><button data-a="solo" type="button">Jugar solo</button>`
        : `<button class="oro" data-a="crear">Crear sala</button><button data-a="codigo" type="button">Unirse con código</button><button data-a="solo" type="button">Jugar solo</button>`}
        ${cont ? `<button class="fino" data-a="${demo || saves.solo ? 'seguirsolo' : 'cargar'}" type="button">${demo || saves.solo ? 'Continuar mi aventura' : 'Continuar una partida guardada'}</button>` : ''}
        ${!demo && saves.solo ? '<button class="fino" data-a="cargar" type="button">Continuar una partida guardada</button>' : ''}</div>
      <label class="p-nombre">Juegas como<input name="n" maxlength="14" autocomplete="nickname" value="${esc(name || '')}" placeholder="Tu nombre"></label></form>
    ${demo ? '<p class="demo">Versión de prueba para un jugador, contra la máquina.</p>' : ''}</main>`;
  const raiz = ui.q('.cubre'), f = ui.q('.cubre form'), nombre = () => f.n.value.trim();
  const codigo = () => { ui.layer(`<h2 class="cx">Unirse a una sala</h2><p>Escribe las 4 letras que te ha pasado quien creó la sala.</p><input class="txt cod" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Código de sala" placeholder="CÓDIGO"><div class="acc"><button class="btn pri" data-k="ok">Entrar</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { if (k === 'no') { ui.layer(); return; } const c = ui.top.querySelector('.cod').value.trim(); if (c.length !== 4) { ui.note('El código de sala tiene 4 letras.'); return; } act('unir', { name: nombre(), code: c }); });
    const i = ui.top.querySelector('.cod'); i.focus(); i.addEventListener('keydown', e => e.key === 'Enter' && ui.top.querySelector('[data-k=ok]').click()); };
  const ir = a => (a === 'codigo' ? codigo() : a === 'cargar' ? ui.askLoad(nombre(), saves.online) : act(a, { name: nombre(), code: code || '' }));
  f.addEventListener('submit', e => { e.preventDefault(); ir(e.submitter?.dataset.a || f.querySelector('.oro').dataset.a); });
  f.querySelectorAll('button[type=button]').forEach(b => b.addEventListener('click', () => ir(b.dataset.a)));
  fondo(raiz);
}

// Vídeo según la orientación y brasas por encima. Se apaga solo al salir de la portada.
function fondo(raiz) {
  const v = raiz.querySelector('video'), B = raiz.querySelector('canvas'), b = B.getContext('2d'), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, alto = matchMedia('(orientation:portrait)'), fin = new AbortController(), s = { signal: fin.signal };
  const pon = () => { const n = alto.matches ? 'v' : 'h'; v.poster = R(`${n}.jpg`); if (window.__ARCHIVOS__) return; v.src = R(`${n}.mp4`); if (!quieto) v.play().catch(() => {}); };
  let W, H; const mide = () => { const d = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight; B.width = W * d; B.height = H * d; b.setTransform(d, 0, 0, d, 0, 0); };
  alto.addEventListener('change', pon, s); addEventListener('resize', mide, s); addEventListener('pointerdown', () => !quieto && v.paused && v.play().catch(() => {}), s); pon(); mide(); if (quieto) return;
  const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffa030'); g.addColorStop(1, '#ffa03000'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const r = Math.random, P = [...Array(34)].map(() => ({ x: r(), y: r(), v: .04 + .1 * r(), s: .8 + 2.2 * r(), f: r() * 6 }));
  const pinta = n => { if (!raiz.isConnected) { fin.abort(); v.removeAttribute('src'); v.load(); return; } const T = n / 1000; b.clearRect(0, 0, W, H); b.globalCompositeOperation = 'lighter';
    for (const p of P) { const q = p.s * H * .006; b.globalAlpha = .3 + .5 * Math.abs(Math.sin(T * 3 + p.f)); b.drawImage(k, (p.x + .03 * Math.sin(T * 1.3 + p.f)) * W - q, (1.05 - (p.y + T * p.v) % 1.1) * H - q, q * 2, q * 2); } requestAnimationFrame(pinta); };
  requestAnimationFrame(pinta);
}

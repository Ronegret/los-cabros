// Menús sin ratón: flechas o mando recorren cualquier <button> o <input> que se vea, sin que cada pantalla tenga que saberlo.
import { input, usa, alCambiar, tecla } from './input.js';
import { sondea, pad } from './mandos.js';

const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
const firma = e => `${e.tagName}|${JSON.stringify(e.dataset)}|${e.getAttribute('aria-label') || e.name || ''}`;

export function setupNavega(ui) {
  const body = document.body, scr = ui.scr, top = ui.top; let ult = null, raizUlt = null, vistaUlt = null, calma = 0, antes = {}, rep = 0;
  const enMenu = () => !document.querySelector('.vinetas') && (!input.active || ui.paused); // las viñetas llevan sus propias teclas y no dejan tocar lo de debajo
  const raiz = () => top.querySelector('.capa') || top.querySelector('.final') || scr.querySelector('.selector') || scr;
  const lista = (r = raiz()) => [...ui.root.querySelectorAll('.invita button'), ...r.querySelectorAll('button, input')].filter(e => !e.disabled && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden');
  const elige = e => { if (!e) return; e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const r = e.getBoundingClientRect(); ult = { f: firma(e), x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const principal = l => l.find(e => e.getAttribute('aria-pressed') === 'true' && e.closest('.reja')) || l.find(e => e.matches('.pri, .oro, .juega') && !e.closest('.invita')) || l.find(e => e.tagName === 'BUTTON' && !e.matches('[data-foco=atras]')) || l[0];
  const actual = () => { const a = document.activeElement; return a && a !== body && (raiz().contains(a) || a.closest('.invita')) && a.matches('button, input') ? a : null; };

  const junto = (a, b) => Math.max(6, Math.min(a.width, b.width) * .3); // los carteles inclinados se pisan un poco por las esquinas
  function mueve([dx, dy]) {
    body.classList.add('nav'); const l = lista(), a = actual(); if (!l.length) return; if (!a) { elige(principal(l)); return; }
    const c = a.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2; let m = Infinity, q = null;
    for (const e of l) {
      if (e === a) continue; const r = e.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy, av = dx ? x * dx : y * dy; if (av < 5 || (dx && (Math.abs(y) > Math.max(c.height, r.height) / 2 || (dx > 0 ? r.left < c.right - junto(c, r) : r.right > c.left + junto(c, r))))) continue; // de lado solo se va a lo que está en la misma fila
      const hueco = dx ? Math.max(0, r.top - c.bottom, c.top - r.bottom) : Math.max(0, r.left - c.right, c.left - r.right), p = av + hueco * 3 + Math.abs(dx ? y : x) * (dx ? 0.9 : 0.35);
      if (p < m) { m = p; q = e; }
    }
    elige(q);
  }
  function acepta() {
    if (performance.now() < calma) return; const a = actual(); if (!a) { mueve([0, 1]); return; }
    if (a.matches('.cab[aria-pressed=true]')) { raiz().querySelector('[data-foco=hecho]')?.click(); return; } // elegir dos veces al mismo cabro es quedárselo
    if (a.tagName === 'INPUT') mueve([0, 1]); else a.click();
  }
  function atras() {
    const r = raiz(); if (ui.paused) { ui.resume(); return; }
    const b = r.querySelector('[data-k=no], [data-k=ok], [data-foco=hecho], [data-foco=atras]'); if (b && !b.disabled && b.dataset.a !== 'salir') b.click(); else elige(r.querySelector('[data-a=salir]')); // salir de la sala nunca es de un solo toque
  }
  addEventListener('keydown', e => {
    if (!enMenu() || e.ctrlKey || e.metaKey || e.altKey) return; const a = document.activeElement, escribe = a?.tagName === 'INPUT', d = DIR[e.code];
    if (d && !(escribe && (d[0] || e.code.startsWith('Key')))) { usa('teclado'); e.preventDefault(); e.stopImmediatePropagation(); mueve(d); }
    else if (e.code === 'Escape' && !e.repeat) { e.stopImmediatePropagation(); atras(); }
    else if (e.code === 'Enter' && !e.repeat && a?.matches('.cab[aria-pressed=true]')) { usa('teclado'); e.preventDefault(); acepta(); }
    else if (e.code === 'Enter' && !actual() && lista().length) { usa('teclado'); e.preventDefault(); mueve([0, 1]); } else if (ui.paused) e.stopImmediatePropagation();
  }, true);
  addEventListener('pointerdown', () => body.classList.remove('nav'), true); addEventListener('pointermove', e => { if (Math.hypot(e.movementX, e.movementY) > 3) body.classList.remove('nav'); });

  // Al repintarse una pantalla el foco se pierde: vuelve al mismo botón o, si ya no está, al más cercano
  const rotula = () => { for (const k of ui.root.querySelectorAll('[data-ctl]')) { const t = k.dataset.ctl.split('+').map(q => tecla(q)).join(' + '); if (k.textContent !== t) k.textContent = t; } };
  const repinta = () => {
    rotula(); const r = raiz(), vista = r === scr ? scr.firstElementChild?.classList[1] || ui.view : r.className, nueva = vista !== vistaUlt || (r !== raizUlt && r !== scr); vistaUlt = vista; if (nueva) calma = performance.now() + (r.matches('.final') ? 1200 : 250); raizUlt = r;
    if (!body.classList.contains('nav') || !enMenu() || actual()) return; const l = lista(r); if (!l.length) return;
    const igual = !nueva && ult && (l.find(e => firma(e) === ult.f) || l.reduce((p, e) => { const q = e.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - ult.x, q.top + q.height / 2 - ult.y); return !p || d < p.d ? { e, d } : p; }, null)?.e); elige(igual || principal(l));
  };
  const ob = new MutationObserver(repinta); ob.observe(scr, { childList: true, subtree: true }); ob.observe(top, { childList: true, subtree: true }); alCambiar(rotula);
  addEventListener('gamepadconnected', () => { sondea(); ui.note(`Mando conectado. ${pad.tecla('salto')} para elegir y ${pad.tecla('esquiva')} para volver.`, 1); });
  addEventListener('gamepaddisconnected', () => { if (input.control !== 'mando') return; usa(matchMedia('(pointer: coarse)').matches ? 'tactil' : 'teclado'); if (input.active && !ui.paused) ui.pause(); ui.note('Mando desconectado.'); });

  const bucle = () => {
    requestAnimationFrame(bucle); const p = sondea(); if (!p) { antes = {}; return; } const a = antes, t = performance.now(); antes = p;
    if (p.pausa && !a.pausa) { usa('mando'); if (input.active && !enMenu()) { body.classList.add('nav'); ui.pause(); return; } if (ui.paused) { ui.resume(); return; } const b = lista().find(e => e.matches('.gor')); if (b && t > calma) b.click(); return; }
    if (!enMenu()) return;
    if (p.dir) { if (p.dir !== a.dir || t > rep) { rep = t + (p.dir !== a.dir ? 380 : 130); usa('mando'); const d = p.dir; mueve(d & 1 ? [-1, 0] : d & 2 ? [1, 0] : d & 4 ? [0, -1] : [0, 1]); } }
    if (p.ok && !a.ok) { usa('mando'); acepta(); } else if (p.atras && !a.atras) { usa('mando'); atras(); }
  };
  bucle();
}

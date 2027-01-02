// Mandos en pantalla. La palanca nace donde cae el pulgar y los botones aceptan dedos imprecisos y deslizarse de uno a otro.
import { BTN } from '../../shared/config.js';
import { direcciones } from './mandos.js';
import { input, pulsa, pideGesto, cycle, burla, vibra, superListo, ajustes, gestos } from './input.js';
import { poder } from './gestos.js';
import { store } from './net.js';

const T = (d, extra = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/>${extra}</svg>`;
const DIBU = {
  salto: T('M12 20V5M5.500 11 12 4.500 18.500 11'), golpe: T('M12 2.500l2.200 5.300 5.300-2.300-2.300 5.300L22 13l-5 1.800 1.300 5.200-5-2.600L10 22l-1.300-5.200L3 17l2.700-4.500L2 8.500l5.500.2L7.500 3.500z'),
  poder: T('M13.500 2.500 5 13.500h6l-1.500 8 9-12h-6z'), esquiva: T('M5 6l6 6-6 6M12.500 6l6 6-6 6'), super: T('M12 2.500l2.900 6.200 6.600.8-4.900 4.600 1.300 6.700L12 17.500l-5.900 3.300 1.300-6.700L2.500 9.500l6.600-.8z'),
  colega: T('M2.5 20c0-4.500 2.500-7 6-7s6 2.500 6 7M5.200 7.500a3.300 3.300 0 1 0 6.600 0 3.300 3.300 0 1 0-6.600 0M19 7v7M15.500 10.500h7'),
  compa: T('M2.500 20c0-4.500 2.500-7 6-7s6 2.500 6 7M5.200 7.500a3.300 3.300 0 1 0 6.600 0 3.300 3.300 0 1 0-6.600 0M16 6h6l-2.500-2.500M22 11h-6l2.500 2.500'),
  trago: T('M5 5h11l-1.200 15H6.200zM16 8.500h3.500v6h-4M5.500 10h10'), cubre: T('M12 2.500 20 5.500v6c0 5-3.400 8.400-8 10-4.600-1.600-8-5-8-10v-6z'), burla: T('M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M8 9v.2M16 9v.2M7.500 13.500h9c-.6 3-2.300 4.500-4.500 4.500s-3.900-1.500-4.500-4.500z'), arma: T('M4 9h14l-4-4M20 15H6l4 4'),
};
const BOTON = [['salto', 'Salto'], ['golpe', 'Golpe'], ['poder', 'Especial'], ['esquiva', 'Esquiva'], ['super', 'Súper'], ['trago', 'Trago'], ['cubre', 'Cubre'], ['burla', 'Burla'], ['arma', 'Arma'], ['colega', 'Colega'], ['compa', 'Compa']];
const FIJO = { salto: BTN.JUMP, golpe: BTN.ATK, poder: BTN.SPEC, esquiva: BTN.DASH, cubre: BTN.D, colega: BTN.COLEGA };
// input.solo = ['golpe', 'salto'] deja a la vista solo esos (las pruebas de la fiesta); null, los de siempre.
// Los modos nuevos usan los mandos fáciles: tres botones y el Especial cambia de cara según lo que toque
const CARA = { poder: ['poder', 'Especial'], super: ['super', 'Súper'], trago: ['trago', 'Trago'], remate: ['super', 'Cabrotiti'], cae: ['salto', 'Sálvate'] }, ahora = () => performance.now(), facil = () => !!input.sinColega;
const PISTAS = ['Palanca abajo: te cubres', 'Mantén Golpe para el golpe fuerte', 'Dos empujones de palanca: esquivar'];
export const htmlTactil = () => `<div class="tactil" aria-hidden="true"><p class="pista"></p><div id="palanca"><i></i></div>${BOTON.map(([k, n]) => `<div class="tb b-${k}" data-tb="${k}">${DIBU[k]}<span>${n}</span></div>`).join('')}</div>`;

export function setupTactil(capa) {
  const pad = capa.querySelector('#palanca'), knob = pad.firstChild, bot = [...capa.querySelectorAll('.tb')], dedos = new Map(); let cajas = null, libre = 0;
  const R = () => pad.offsetWidth * 0.42;
  const mide = () => { cajas = bot.filter(b => b.offsetWidth).map(b => { const r = b.getBoundingClientRect(); return { b, x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2 }; }); };
  // Botón cuyo borde queda más cerca del dedo, con un margen de error alrededor
  const cerca = (x, y, margen) => { let q = null, m = margen; for (const c of cajas) { const d = Math.hypot(x - c.x, y - c.y) - c.r; if (d < m) { m = d; q = c.b; } } return q; };
  const baja = b => { const k = b.dataset.tb; b.classList.add('on'); vibra(8, 0.2); if (facil()) gestos.baja(k, input.yo, ahora()); else if (FIJO[k]) pulsa.baja(FIJO[k]); else if (k === 'super' || k === 'trago') pideGesto(k); else if (k === 'arma') cycle(1); else burla(); };
  const mueve = d => (facil() ? gestos.mueve(d, input.yo, ahora()) : pulsa.mueve(d));
  const sube = b => { b.classList.remove('on'); const k = b.dataset.tb; if (facil()) { if (![...dedos.values()].some(d => d.b === b)) gestos.sube(k); } else if (FIJO[k] && ![...dedos.values()].some(d => d.b === b)) pulsa.sube(FIJO[k]); };
  const palanca = (d, x, y) => {
    const r = R(); let dx = x - d.x, dy = y - d.y; const l = Math.hypot(dx, dy);
    if (l > r * 1.35) { const s = 1 - r * 1.35 / l; d.x += dx * s; d.y += dy * s; dx = x - d.x; dy = y - d.y; pon(d.x, d.y); } // si el pulgar se va lejos, la palanca lo sigue: girar cuesta siempre lo mismo
    const k = Math.min(1, r / (Math.hypot(dx, dy) || 1)); knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; mueve(d.ya = direcciones(dx, dy, 11, input.yo?.hondo, d.ya));
  };
  const pon = (x, y) => { const q = capa.getBoundingClientRect(); pad.style.left = `${x - q.left - pad.offsetWidth / 2}px`; pad.style.top = `${y - q.top - pad.offsetHeight / 2}px`; pad.style.bottom = 'auto'; };
  // input.arrastre = { baja, mueve, sube }: sin palanca, el dedo arrastra directamente (Chapazo). Un toque corto, o tocar con otro dedo mientras, es el golpe
  const lleva = () => [...dedos.values()].some(d => d.m), toque = () => { pulsa.baja(BTN.ATK); setTimeout(() => pulsa.sube(BTN.ATK), 60); vibra(8, 0.2); };
  const agarra = (d, x, y) => { if (d.b) { sube(d.b); d.b = null; } d.m = 1; input.arrastre.baja(x, y); };
  const suelta = (id, fin) => { const d = dedos.get(id); if (!d) return; dedos.delete(id); if (d.m) { input.arrastre?.sube(); if (fin && d.toca && fin - d.t < 220) toque(); } if (d.b) sube(d.b); if (d.p) { mueve(0); knob.style.transform = pad.style.left = pad.style.top = pad.style.bottom = ''; pad.classList.remove('on'); } };
  capa.addEventListener('pointerdown', e => {
    e.preventDefault(); if (e.pointerType === 'mouse' && e.button) return; mide(); try { capa.setPointerCapture(e.pointerId); } catch { /* el dedo ya no está */ }
    if (input.arrastre) { const x = e.clientX, y = e.clientY, b = cerca(x, y, 8), d = { b, x, y, t: e.timeStamp, toca: !b }; dedos.set(e.pointerId, d); if (b) baja(b); else if (lleva()) toque(); else agarra(d, x, y); return; }
    const b = cerca(e.clientX, e.clientY, 20); if (b) { dedos.set(e.pointerId, { b }); baja(b); return; }
    if (e.clientX < innerWidth * 0.5 && ![...dedos.values()].some(d => d.p)) { const d = { p: 1, x: e.clientX, y: e.clientY }; dedos.set(e.pointerId, d); pad.classList.add('on'); pon(d.x, d.y); palanca(d, d.x, d.y); } else { dedos.set(e.pointerId, {}); if (facil() && e.clientX > innerWidth * 0.5) { if (ahora() - libre < 320) { gestos.burla(); libre = 0; } else libre = ahora(); } }
  });
  capa.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId); if (!d) return;
    if (input.arrastre) { const x = e.clientX, y = e.clientY; if (Math.hypot(x - d.x, y - d.y) > 12) { d.toca = false; if (!d.m && !lleva()) { agarra(d, x, y); return; } } if (d.m) input.arrastre.mueve(x, y); return; }
    if (d.p) { palanca(d, e.clientX, e.clientY); return; }
    const b = cerca(e.clientX, e.clientY, 4); if (!b || b === d.b) return; const a = d.b; d.b = b; if (a) sube(a); baja(b);
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) capa.addEventListener(ev, e => suelta(e.pointerId, ev === 'pointerup' && e.timeStamp));
  for (const ev of ['contextmenu', 'touchstart']) capa.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  const todo = () => { for (const id of [...dedos.keys()]) suelta(id); }; addEventListener('blur', todo); addEventListener('resize', todo);
  // Solo se enseñan los botones que ahora sirven para algo
  const bp = capa.querySelector('.b-poder'), pista = capa.querySelector('.pista'); let cara = '', veces = 0, jugando = false;
  const verFacil = () => {
    const si = capa.classList.contains('si'), m = input.yo, k = poder(m, gestos.d);
    if (si && !jugando) { veces = store.get('dedo-peleas') || 0; store.set('dedo-peleas', veces + 1); if (veces < 2) PISTAS.forEach((t, i) => setTimeout(() => { if (jugando && !input.yo?.guia && !input.barril) pista.textContent = t; /* la aventura ya lleva sus consejos */ }, 1600 + i * 3600)); setTimeout(() => { pista.textContent = ''; }, 12400); } jugando = si;
    if (k !== cara) { cara = k; const [d, n] = CARA[k]; bp.innerHTML = `${DIBU[d]}<span>${n}</span>`; }
    const c = ['tactil facil', si ? 'si' : '', input.mira ? 'mira' : '', input.arrastre ? 'arrastra' : '', m?.cine ? 'cine' : '', veces < 3 ? 'letras' : '', k === 'poder' ? '' : 'ambar', m?.co > 0 ? 'con-compa' : '', ...(input.solo ? ['golpe', 'salto', 'poder', 'compa'].filter(b => !input.solo.includes(b)).map(b => `sin-${b}`) : []), ajustes.botones].filter(Boolean).join(' '); if (capa.className !== c) capa.className = c;
  };
  const col = capa.querySelector('.b-colega'), cuenta = col.querySelector('span'); let ultimo = ''; const ver = () => {
    if (facil()) { verFacil(); return; } if (cara) { cara = ''; bp.innerHTML = `${DIBU.poder}<span>Especial</span>`; }
    const as = input.colega || 0, t = as > 0 ? `${as} s` : 'Colega'; if (cuenta.textContent !== t) { cuenta.textContent = t; col.classList.toggle('gastado', as > 0); }
    const m = input.yo, c = ['tactil', capa.classList.contains('si') ? 'si' : '', input.modo === 'duelo' ? 'duelo' : '', input.pelea ? 'pelea' : '', input.pelea && superListo(m) ? 'con-super' : '', input.pelea && m?.tn > 0 ? 'con-trago' : '', m?.cine ? 'cine' : '', input.weapons.some(w => w > 1) ? 'con-arma' : '', ajustes.botones].filter(Boolean).join(' ');
    if (c !== ultimo || capa.className !== c) capa.className = ultimo = c;
  };
  return { ver, suelta: todo };
}

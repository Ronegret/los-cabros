// Controles de la partida. Teclado, mando y pantalla táctil acaban en los mismos botones (BTN), así que las reglas no distinguen entre ellos.
import { BTN, KI_MAX } from '../../shared/config.js';
import { sondea, pad, vibraPad } from './mandos.js';
import { store } from './net.js';
import { Gestos } from './gestos.js';

const KEYS = { KeyA: BTN.L, ArrowLeft: BTN.L, KeyD: BTN.R, ArrowRight: BTN.R, KeyW: BTN.U, ArrowUp: BTN.U, KeyS: BTN.D, ArrowDown: BTN.D, Space: BTN.JUMP, KeyJ: BTN.ATK, KeyX: BTN.ATK, KeyK: BTN.DASH, KeyU: BTN.COLEGA, KeyH: BTN.ATK | BTN.PATADA, KeyE: BTN.COMPA, KeyQ: BTN.COMPA, KeyL: BTN.SPEC, KeyC: BTN.SPEC, ShiftLeft: BTN.DASH, ShiftRight: BTN.DASH };
const PIDE = { KeyI: 'super', KeyV: 'super', KeyO: 'trago', KeyB: 'trago' };
// yo: el muñeco propio tal y como lo predice el cliente. control: con qué se está jugando ahora mismo
export const input = { btn: 0, tap: 0, weapon: 1, active: false, arrastre: null, onSay: null, onPause: null, onSinKi: null, weapons: [0, 1], yo: null, control: 'teclado' };
const dedo = { btn: 0 }, abajo = new Set(); let mouse = 0, mando = 0, antes = null, lado = 0, suelta = 0, pide = null;
const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');

const oyentes = [];
export const alCambiar = f => oyentes.push(f);
export function usa(c) { if (input.control === c) return; input.control = c; document.body.dataset.control = c; for (const f of oyentes) f(c); }

// Nombre de cada acción con el control que se está usando
const TECLAS = { mover: 'A D', salto: 'Espacio', golpe: 'J', poder: 'L', esquiva: 'K', super: 'I', trago: 'O', cubre: 'S', arma: 'Q E', burla: 'T', colega: 'U', patada: 'U', sello: 'H', compa: 'E', pausa: 'Esc', apunta: 'W' };
const DEDO = { mover: 'Palanca', salto: 'SALTO', golpe: 'GOLPE', poder: 'ESPECIAL', esquiva: 'ESQUIVA', super: 'SÚPER', trago: 'TRAGO', cubre: 'CUBRE', arma: 'ARMA', burla: 'BURLA', colega: 'COLEGA', patada: 'PATADA', sello: 'ÚNICO', compa: 'COMPA', pausa: 'Pausa', apunta: 'Palanca arriba' };
// Con los mandos fáciles, casi todo sale de la palanca y de Golpe
const FACIL = { patada: 'GOLPE', sello: 'mantener GOLPE', esquiva: 'dos empujones de palanca', cubre: 'palanca abajo', super: 'ESPECIAL en ámbar', trago: 'palanca abajo + ESPECIAL', burla: 'dos toques en la pantalla' };
export const tecla = (k, c = input.control) => (c === 'tactil' ? (input.sinColega && FACIL[k]) || DEDO[k] : c === 'mando' ? pad.tecla(k) || { mover: 'Palanca', apunta: 'Palanca arriba' }[k] : TECLAS[k]);

export const ajustes = { vibra: true, botones: 'normal', ...store.get('ajustes') };
export function ajusta(k, v) { ajustes[k] = v; store.set('ajustes', ajustes); }
export function vibra(ms, fuerza = 0.6) {
  if (!ajustes.vibra) return;
  if (input.control === 'mando') vibraPad(ms * 2.5, fuerza); else if (input.control === 'tactil') navigator.vibrate?.(ms);
}

// Súper y trago con un solo botón: esperan un instante a que se pueda, para no perder la pulsación
export function pideGesto(k) { pide = { k, t: performance.now() + 420 }; }
export const gestos = new Gestos(pideGesto); // mandos fáciles del móvil en los modos nuevos
export const superListo = m => !!m && m.ki >= KI_MAX - 0.5;
function gesto(b) {
  if (!pide) return b; const m = input.yo, tarde = performance.now() > pide.t, es = pide.k === 'super';
  if (!input.pelea || !m || tarde) { if (tarde && input.pelea && es && !superListo(m)) input.onSinKi?.(); pide = null; return b; }
  const libre = m.stun <= 0 && m.anc <= 0 && m.dash <= 0 && !(m.pb & BTN.SPEC);
  if (es ? !(superListo(m) && libre && (m.sd <= 0 || m.can > 0)) : !(m.tn > 0 && m.gr && libre && m.chg <= 0)) return b;
  const v = es ? BTN.U : BTN.D; if (m.hondo && m.pb & v) return b & ~v; // andando ya hacia ahí: se suelta un tic para que cuente como recién pulsado
  pide = null; return es ? (b & ~BTN.D) | BTN.U | BTN.SPEC : (b & ~(BTN.U | BTN.JUMP)) | BTN.D | BTN.SPEC;
}

// tap recuerda pulsaciones más cortas que un fotograma para no perderlas
export function readButtons() {
  leeMando(); let k = 0; for (const c of abajo) k |= KEYS[c]; if ((k & 3) === 3) k = (k & ~3) | lado; // con las dos direcciones pulsadas manda la última
  suelta &= mando; const b = k | dedo.btn | (input.sinColega ? gestos.lee(input.yo, performance.now()) : 0) | mouse | (mando & ~suelta) | input.tap; input.tap = 0; return gesto((b & 3) === 3 ? b & ~3 | (lado || 0) : b);
}
export function cycle(d = 1) { const w = [...input.weapons].sort(), i = w.indexOf(input.weapon); input.weapon = w[(i + d + w.length) % w.length]; }
// Al cerrar un menú: lo que siga apretado no cuenta hasta soltarlo
export function limpia() { abajo.clear(); dedo.btn = mouse = input.tap = 0; pide = null; gestos.limpia(); suelta = mando = sondea()?.btn || 0; }

// En las peleas la burla es un movimiento más; en la aventura solo se dice la frase
export const burla = () => { if (input.pelea) input.tap |= BTN.BURLA; else input.onSay?.(); };

function leeMando() {
  const p = sondea(input.active && input.yo?.hondo); if (!p) { mando = 0; antes = null; return; }
  const a = antes || p; antes = p; if (p.btn & ~a.btn) usa('mando');
  input.tap |= p.btn & ~a.btn & ~suelta & ~15; mando = p.btn; if (p.btn & 3) lado = p.btn & 3;
  // Por parejas, el gatillo del trago es el compañero: el trago sigue en abajo + especial
  if (input.parejas) { if (p.trago) { mando |= BTN.COMPA; if (!a.trago) { usa('mando'); if (!(suelta & BTN.COMPA)) input.tap |= BTN.COMPA; } } }
  for (const k of input.parejas ? ['super'] : ['super', 'trago']) if (p[k] && !a[k]) { usa('mando'); pideGesto(k); }
  if (input.modo === 'duelo' || input.sinColega) { if (p.arma) { mando |= BTN.COLEGA; if (!a.arma) { usa('mando'); if (!(suelta & BTN.COLEGA)) input.tap |= BTN.COLEGA; } } } else if (p.arma && !a.arma) cycle(1);
  if (p.burla && !a.burla) burla();
}

export function setupInput() {
  usa(matchMedia('(pointer: coarse)').matches ? 'tactil' : 'teclado'); document.body.dataset.control = input.control;
  addEventListener('keydown', e => {
    if (typing() || !input.active || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { if (!e.repeat) input.onPause?.(); return; }
    const k = (e.code === 'KeyH' && !input.sinColega) || (KEYS[e.code] === BTN.COMPA && !input.parejas) ? 0 : KEYS[e.code]; if (k || PIDE[e.code]) { usa('teclado'); e.preventDefault(); }
    if (e.repeat) return;
    if (k) { abajo.add(e.code); input.tap |= k & ~3; if (k & 3) lado = k; }
    if (PIDE[e.code]) pideGesto(PIDE[e.code]);
    const n = /^Digit([1-5])$/.exec(e.code); if (n && input.weapons.includes(n[1] - 1)) input.weapon = n[1] - 1;
    if (e.code === 'KeyE') cycle(1); if (e.code === 'KeyQ') cycle(-1); if (e.code === 'KeyT') burla();
  });
  addEventListener('keyup', e => abajo.delete(e.code));
  addEventListener('blur', () => { abajo.clear(); dedo.btn = mouse = 0; gestos.limpia(); });
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') usa('tactil'); }, true);
  const cv = document.getElementById('juego');
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && input.active) { usa('teclado'); const b = e.button === 2 ? BTN.DASH : BTN.ATK; mouse |= b; input.tap |= b; } });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') mouse = 0; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
}
export const pulsa = { mueve(d) { dedo.btn = (dedo.btn & ~15) | d; if (d & 3) lado = d & 3; }, baja(b) { dedo.btn |= b; input.tap |= b; }, sube(b) { dedo.btn &= ~b; } };

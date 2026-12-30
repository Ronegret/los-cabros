import { BTN } from '../../shared/config.js';

const KEYS = { KeyA: BTN.L, ArrowLeft: BTN.L, KeyD: BTN.R, ArrowRight: BTN.R, KeyW: BTN.U, ArrowUp: BTN.U, KeyS: BTN.D, ArrowDown: BTN.D, Space: BTN.JUMP, KeyJ: BTN.ATK, KeyX: BTN.ATK, KeyK: BTN.DASH, KeyL: BTN.SPEC, KeyC: BTN.SPEC, ShiftLeft: BTN.DASH, ShiftRight: BTN.DASH };
export const input = { btn: 0, tap: 0, weapon: 1, active: false, onSay: null, onPause: null, weapons: [0, 1] };
let keys = 0, touch = 0, mouse = 0;
const typing = () => /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');

// tap recuerda pulsaciones más cortas que un fotograma para no perderlas
export function readButtons() { const b = keys | touch | mouse | input.tap; input.tap = 0; return b; }
export function cycle(d = 1) { const w = [...input.weapons].sort(), i = w.indexOf(input.weapon); input.weapon = w[(i + d + w.length) % w.length]; }

// En las peleas la burla es un movimiento más; en la aventura solo se dice la frase
const burla = () => { if (input.pelea) input.tap |= BTN.BURLA; else input.onSay?.(); };

export function setupInput(root) {
  addEventListener('keydown', e => {
    if (typing() || !input.active) return;
    if (e.code === 'Escape') { input.onPause?.(); return; }
    if (KEYS[e.code]) { keys |= KEYS[e.code]; input.tap |= e.repeat ? 0 : KEYS[e.code]; e.preventDefault(); }
    if (e.repeat) return;
    const n = /^Digit([1-5])$/.exec(e.code); if (n && input.weapons.includes(n[1] - 1)) input.weapon = n[1] - 1;
    if (e.code === 'KeyE') cycle(1); if (e.code === 'KeyQ') cycle(-1); if (e.code === 'KeyT') burla();
  });
  addEventListener('keyup', e => { if (KEYS[e.code]) keys &= ~KEYS[e.code]; });
  addEventListener('blur', () => { keys = touch = mouse = 0; });
  const cv = document.getElementById('juego');
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && input.active) { const b = e.button === 2 ? BTN.DASH : BTN.ATK; mouse |= b; input.tap |= b; } });
  addEventListener('pointerup', e => { if (e.pointerType === 'mouse') mouse = 0; });
  cv.addEventListener('contextmenu', e => e.preventDefault());

  // Táctil: palanca a la izquierda y botones a la derecha, cada dedo por separado
  const pad = root.querySelector('#palanca'), knob = pad.querySelector('i'); let pid = null, ox = 0, oy = 0;
  const move = e => {
    let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), m = 44; if (d > m) { dx *= m / d; dy *= m / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    touch = (touch & ~15) | (dx > 13 ? BTN.R : 0) | (dx < -13 ? BTN.L : 0) | (dy < -24 ? BTN.U : 0) | (dy > 30 ? BTN.D : 0);
  };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; pad.setPointerCapture(pid); const r = pad.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; move(e); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === pid) move(e); });
  const end = e => { if (e.pointerId !== pid) return; pid = null; touch &= ~15; knob.style.transform = ''; };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  for (const el of root.querySelectorAll('[data-btn]')) {
    const b = BTN[el.dataset.btn];
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); touch |= b; input.tap |= b; el.classList.add('on'); });
    for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => { touch &= ~b; el.classList.remove('on'); });
  }
  root.querySelector('#t-arma').addEventListener('pointerdown', e => { e.preventDefault(); cycle(1); });
  root.querySelector('#t-frase').addEventListener('pointerdown', e => { e.preventDefault(); burla(); });
}

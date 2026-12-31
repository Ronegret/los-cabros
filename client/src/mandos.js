// Mando de consola: lectura, nombres de sus botones y vibración. No toca la pantalla: lo usan input.js (pelea) y navega.js (menús).
import { BTN } from '../../shared/config.js';

// Palanca (dedo o mando) a direcciones. Manda el ángulo: andar con el pulgar algo torcido no bloquea ni agacha.
// ya: lo que estaba puesto. Soltar una dirección pide girar algo más que ponerla, para que el temblor del pulgar no la encienda y apague
export function direcciones(x, y, min, hondo, ya = 0) {
  const d = Math.hypot(x, y); if (d < min) return 0;
  const a = Math.abs(x) / d, v = y / d; const u = b => (ya & b ? 0.3 : ya ? 0.44 : 0.38); if (hondo) return (a > u(x > 0 ? BTN.R : BTN.L) ? (x > 0 ? BTN.R : BTN.L) : 0) | (v < -u(BTN.U) ? BTN.U : v > u(BTN.D) ? BTN.D : 0); // calle con profundidad: ocho direcciones iguales
  return (a > 0.38 ? (x > 0 ? BTN.R : BTN.L) : 0) | (v < -0.55 ? BTN.U : 0) | (v > 0.68 ? BTN.D : 0);
}

// Distribución estándar del navegador: 0 abajo, 1 derecha, 2 izquierda, 3 arriba, 4-5 superiores, 6-7 gatillos, 8 vista, 9 menú, 12-15 cruceta
const PELEA = { 0: BTN.JUMP, 1: BTN.DASH, 2: BTN.ATK, 3: BTN.SPEC };
const on = b => !!b && (b.pressed || b.value > 0.45);
export function leePad(p, hondo) {
  const b = p.buttons, x = p.axes[0] || 0, y = p.axes[1] || 0; let btn = 0, dir = direcciones(x, y, 0.42, hondo);
  for (const [i, v] of [[12, BTN.U], [13, BTN.D], [14, BTN.L], [15, BTN.R]]) if (on(b[i])) dir |= v;
  if ((dir & 3) === 3) dir &= ~3;
  for (const i in PELEA) if (on(b[i])) btn |= PELEA[i];
  if (on(b[4]) && !hondo) btn |= BTN.D; // cubrirse sin soltar la palanca
  return { btn: btn | dir, dir, super: on(b[7]), trago: on(b[6]), arma: on(b[5]), burla: on(b[8]) || on(b[11]), pausa: on(b[9]), ok: on(b[0]), atras: on(b[1]) };
}
const marca = id => (/054c|sony|dualsense|dualshock|playstation|^wireless controller/i.test(id) ? 'play' : /057e|nintendo|joy-?con|pro controller/i.test(id) ? 'switch' : 'xbox');
const NOMBRES = {
  xbox: { salto: 'A', esquiva: 'B', golpe: 'X', poder: 'Y', super: 'RT', trago: 'LT', cubre: 'LB', arma: 'RB', burla: 'Vista', pausa: 'Menú' },
  play: { salto: '✕', esquiva: '○', golpe: '□', poder: '△', super: 'R2', trago: 'L2', cubre: 'L1', arma: 'R1', burla: 'Create', pausa: 'Options' },
  switch: { salto: 'B', esquiva: 'A', golpe: 'Y', poder: 'X', super: 'ZR', trago: 'ZL', cubre: 'L', arma: 'R', burla: '−', pausa: '+' },
};
export const pad = { hay: false, tipo: 'xbox', idx: -1, tecla: k => (k === 'sello' ? `${NOMBRES[pad.tipo].golpe} + ${NOMBRES[pad.tipo].arma}` : NOMBRES[pad.tipo][k === 'colega' || k === 'patada' ? 'arma' : k === 'compa' ? 'trago' : k]) };

// Con varios mandos enchufados manda el último que se tocó
export function sondea(hondo) {
  let l; try { l = navigator.getGamepads?.() || []; } catch { return null; } // hay páginas incrustadas que lo prohíben
  let q = null, hay = false;
  for (const p of l) { if (!p?.connected) continue; hay = true; if (p.index === pad.idx || !q) q = p; }
  for (const p of l) if (p?.connected && p !== q && (p.buttons.some(on) || Math.hypot(p.axes[0] || 0, p.axes[1] || 0) > 0.6)) q = p;
  pad.hay = hay; if (!q) return null;
  if (pad.idx !== q.index) { pad.idx = q.index; pad.tipo = marca(q.id); }
  return leePad(q, hondo);
}
export function vibraPad(ms, fuerza) {
  const p = navigator.getGamepads?.()[pad.idx]; p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: fuerza, weakMagnitude: fuerza * 0.7 })?.catch?.(() => {});
}

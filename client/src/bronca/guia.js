// Primera partida guiada de la arena: cuatro pasos contra un rival que espera y, al acabar, la pelea sigue de verdad con el rival a punto de caer.
// Solo se juega contra la máquina en el propio navegador: toca la simulación directamente (BroncaSim.guia, en shared/bronca/red.js).
// Se enciende con net.escuela = true antes de 'start'. net.salta (opcional): qué hacer si se omite; sin ella, la pelea sigue desde donde está
import { BTN } from '../../../shared/config.js';
import { ESCENARIOS } from '../../../shared/bronca/datos.js';
import { sfx } from '../audio.js';
import { input, tecla } from '../input.js';

// Quien está subido a un toldo o a una tabla baja al suelo: en el primer paso es fácil acabar encima del rival
const baja = (s, q) => { q.y = (q.g > 1 ? Math.max(1, q.y - 600) : q.y); q.g = 0; q.vy = -200; q.e = 'salto'; q.t = 0; q.m = null; };
const k = q => `<kbd>${tecla(q)}</kbd>`, borde = s => ESCENARIOS[s.esc].x * 100, EN = new Set(['cuelga', 'trepa']), LLENA = 10000;
// ver(e, s, yo, G): lo que cuenta, por sucesos. mira(s, f, G): lo mismo, mirando el estado. Un texto solo vale una vez. prep(s, f, r): deja la escena lista
export const PASOS = [
  { t: 'Muévete y salta', d: () => `${k('mover')} para correr y ${k('salto')} para saltar. En el aire puedes saltar otra vez.`, n: 2, ver: (e, s, yo) => e.t === 'salto' && e.p === yo && 'salto', mira: (s, f, G) => { G.x0 ??= f.x; return Math.abs(f.x - G.x0) > 12000 && 'anda'; } },
  { t: 'Pégale', d: () => `Acércate y ${input.control === 'tactil' ? 'toca' : 'pulsa'} ${k('golpe')} seguido. Cada golpe le sube la cuenta: cuanto más debe, más lejos sale.`, n: 3, ver: (e, s, yo) => e.t === 'da' && e.p === yo },
  { t: '¡Vuelve al tejado!', d: () => `Te han echado. ${k('salto')} hacia el tejado y, si no llegas, arriba + ${k('poder')}.`, dedo: () => `Te han echado. ${k('salto')} con la palanca hacia el tejado y, si no llegas, toca <kbd>SÁLVATE</kbd>.`, n: 1, fuera: 1,
    prep: (s, f, r) => { for (const q of [f, r]) Object.assign(q, { hs: 0, st: 0, vx: 0, vy: 0, m: null, t: 0 }); Object.assign(r, { x: -16000, y: 0, g: 1, e: 'quieto', f: 1 }); Object.assign(f, { x: borde(s) + 11000, y: 3000, g: 0, e: 'salto', f: -1, vx: 160, vy: 120, sa: 0, da: 0, re: 0, li: 0, di: 0, inv: 60, ay: 0, bJ: 0, bE: 0 }); s.acto = null; s.lenta = 0; } },
  { t: 'Suelta el súper', d: () => `Barra llena: acércate y pulsa ${k('super')}.`, dedo: () => `Barra llena: acércate y toca <kbd>SÚPER</kbd>.`, n: 1, llena: 1, ver: (e, s, yo) => e.t === 'finacto' && e.p === yo },
  { t: '¡Ya sabes jugar!', d: () => 'Le queda una vida y debe 90 €. Échalo del tejado y ganas.', n: 1, final: 1 },
];

export class Guia {
  constructor(g) {
    this.g = g; this.sim = g.net.room.sim; this.yo = g.ses.lado; this.i = -1; this.cola = []; this.sim.guia = this; for (const e of g.ui.hudEl.querySelectorAll('.chuleta')) e.remove();
    this.el = document.createElement('section'); this.el.className = 'escuela guiada'; this.el.setAttribute('aria-live', 'polite'); g.ui.hudEl.append(this.el);
    this.el.addEventListener('click', e => { if (e.target.closest('button')) this.salta(); }); this.sigue();
  }
  get L() { return PASOS[this.i]; }
  sigue() {
    this.i++; this.va = 0; this.hechos = new Set(); this.x0 = undefined; this.suelto = false; this.fallos = 0; this.espera = 0; this.bien = false; const L = this.L; if (L.prep) this.cola.push(L.prep); this.pinta();
    if (L.final) { this.cola.push((s, f, r) => { r.vi = 1; r.pc = 900; f.vi = 3; f.pc = 0; f.ay = 1; s.mt = 0; s.sig = 540; }); this.reloj = setTimeout(() => { this.ido = true; }, 6500); }
  }
  salta() { const f = this.g.net.salta; this.fin(); this.g.net.escuela = false; if (f) f(); else this.sim.pide = true; }
  pinta() {
    const L = this.L, tactil = input.control === 'tactil'; this.control = input.control; this.el.classList.toggle('bien', this.bien);
    this.el.innerHTML = `<b class="cx">${this.bien ? '¡Bien hecho!' : L.t}</b><p>${(tactil && L.dedo || L.d)()}</p>${L.final ? '' : `<span class="puntos">${PASOS.slice(0, -1).map((q, j) => `<i class="${j < this.i || j === this.i && this.bien ? 'si' : j === this.i ? 'va' : ''}"></i>`).join('')}</span><button class="btn min">Omitir${tactil ? '' : ` <kbd>${tecla('burla')}</kbd>`}</button>`}`;
  }
  cuenta(v) {
    if (!v || this.bien || (typeof v === 'string' && this.hechos.has(v))) return; this.hechos.add(v); this.va++; sfx('check', 0.9 + this.va * 0.15);
    if (this.va >= this.L.n) { this.bien = true; this.pinta(); this.reloj = setTimeout(() => this.sigue(), 1100); }
  }
  suceso(e) {
    const s = this.g.ses.s; if (this.muerta || s.fase !== 'lucha' || this.L.final) return; if (e.t === 'golpe' && e.p === this.yo && e.k === 'burla' && input.control !== 'tactil') { this.salta(); return; }
    this.cuenta(this.L.ver?.(e, s, this.yo, this));
  }
  paso(s) {
    if (this.muerta) return; if (input.yo) input.yo.guia = true; this.el.hidden = s.fase !== 'lucha' || !!s.acto || !!this.ido || !!this.g.cine; if (this.control !== input.control) this.pinta(); if (s.fase === 'fin') { this.fin(); this.g.net.escuela = false; return; } // la revancha ya es de verdad
    if (s.fase === 'lucha' && !this.bien) this.cuenta(this.L.mira?.(s, s.a[this.yo], this));
  }

  // ---------- Dentro de la simulación ----------
  // Lo que hace el rival: esperar cerca del centro. null: que juegue la máquina
  boton(s, i) { const r = s.a[i]; if (s.fase !== 'lucha' || this.L.final || !r.g) return null; return Math.abs(r.x) > 26000 && r.e !== 'golpe' ? (r.x > 0 ? BTN.L : BTN.R) : 0; }
  // Después de cada tic. Devuelve true si ha tocado el estado: hay que mandarlo entero
  tras(s) {
    let toca = false; const f = s.a[this.yo], r = s.a[1 - this.yo], L = this.L, pon = (o, c, v) => { if (o[c] !== v) { o[c] = v; toca = true; } }; if (s.fase !== 'lucha') return false;
    if (!s.acto) for (const q of this.cola.splice(0)) { q(s, f, r); toca = true; } if (L.final) return toca;
    if (s.mt >= 0) pon(s, 'mt', -6e5); if (s.sig < 1e5) pon(s, 'sig', 1e6); if (s.reloj < 239 * 60) pon(s, 'reloj', 240 * 60); // ni objetos ni sucesos hasta que empiece de verdad
    for (const q of [f, r]) { pon(q, 'vi', 3); if (q.pc > 250) pon(q, 'pc', 250); } if (s.acto) return toca;
    if (!L.fuera && this.i && f.e === 'golpe' && f.t < 3 && Math.abs(r.x - f.x) < 14000) pon(f, 'f', r.x < f.x ? -1 : 1); // al pegar, siempre mirando al rival
    if (this.i && !L.fuera) for (const q of [f, r]) if (q.g > 1 && q.t > 40 && ['quieto', 'anda', 'corre'].includes(q.e)) { baja(s, q); toca = true; }
    if (L.llena && !this.bien && f.ki < LLENA && f.e !== 'golpe') pon(f, 'ki', LLENA); if (!L.llena && f.ki > 9000) pon(f, 'ki', 9000);
    if (L.fuera && !this.bien) {
      if (f.g || EN.has(f.e)) { if (this.suelto && !this.llega) { this.llega = true; pon(s, 'lenta', 0); setTimeout(() => this.cuenta(true)); } }
      else if (!this.suelto) { if (f.bJ > 0 || f.bE > 0) { this.suelto = true; pon(s, 'pausa', 0); } else if (++this.espera > 480) { this.suelto = true; this.espera = 0; pon(f, 'ay', 1); pon(s, 'pausa', 0); } // si no da con el botón, a los ocho segundos se le ayuda a volver
        else if (s.pausa < 4) pon(s, 'pausa', 12); } // parado en el aire hasta que pulse: da tiempo a leer
      else if (f.y < -26000 || !['salto', 'golpe'].includes(f.e)) { this.suelto = false; this.fallos++; this.cola.push(L.prep, (_, q) => { q.ay = this.fallos > 1 ? 1 : 0; }); }
      else if (s.lenta <= 0) pon(s, 'lenta', 60);
    } else if (f.ay !== 1) pon(f, 'ay', 1);
    return toca;
  }
  fin() { if (this.muerta) return; this.muerta = true; clearTimeout(this.reloj); this.el.remove(); if (this.sim.guia === this) this.sim.guia = null; const s = this.sim.s; if (s && s.mt < 0) { s.mt = 0; s.sig = 540; this.sim.pide = true; } }
}

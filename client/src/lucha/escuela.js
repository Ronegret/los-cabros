// Entrenamiento: el rival hace solo lo que pide cada lección y el combate no se acaba hasta la última, que termina con un CABROTITI.
// Solo se juega contra la máquina en el propio navegador: toca la simulación directamente (LuchaSim.guia, en shared/lucha/red.js).
import { BTN } from '../../../shared/config.js';
import { CABROS } from '../../../shared/lucha/golpes.js';
import { sfx } from '../audio.js';
import { input, tecla } from '../input.js';

const k = (...L) => L.map(q => `<kbd>${tecla(q)}</kbd>`).join(' + '), dist = s => Math.abs(s.a[0].x - s.a[1].x) / 100, hacia = (s, i) => (s.a[1 - i].x > s.a[i].x ? BTN.R : BTN.L);
// Se acerca y repite b durante 3 tics cada cierto tiempo
const pega = (b, cada, lejos = 52) => (s, i, E) => { const f = s.a[i]; if (!['quieto', 'anda', 'gira', 'golpe'].includes(f.e)) return 0; if (dist(s) > lejos && f.e !== 'golpe') return hacia(s, i); const q = (s.n - E.desde) % cada; return q < 3 ? b(s, i) : 0; };
const ESP = new Set(['e', 'ea', 'eb', 'eA', 'sin', 'lata']);
// d: el texto; dedo: el del móvil, con sus mandos fáciles
// ver(e, s, yo, E): lo que cuenta. Devuelve true (vale una vez) o un texto (solo vale una vez cada texto distinto). prep(s, f, r): deja la escena lista
export const LECCIONES = [
  { t: 'Muévete', dedo: () => `${k('mover')} para andar. Ahora salta con ${k('salto')} y corre: dos empujones seguidos de palanca hacia el mismo lado.`, d: () => `${k('mover')} para andar. Ahora salta con ${k('salto')} y corre con ${k('esquiva')}.`, n: 2, ver: (e, s, yo) => e.p === yo && ['salto', 'dash'].includes(e.t) && e.t },
  { t: 'Encadena puños y patadas', dedo: () => `Acércate y toca ${k('golpe')} tres veces seguidas: puño y patada se alternan solos.`, d: () => `Acércate y pulsa ${k('golpe')} tres veces seguidas. Puedes mezclar con ${k('patada')}.`, n: 1, ver: (e, s, yo) => e.t === 'da' && e.p === yo && e.n >= 3 },
  { t: 'Mándalo al aire', dedo: () => `Palanca arriba + ${k('golpe')} lo levanta. Después ${k('salto')} y pégale en el aire.`, d: () => `Arriba + ${k('golpe')} lo levanta. Después ${k('salto')} y pégale en el aire.`, n: 1, ver: (e, s, yo) => e.t === 'da' && e.p === yo && !e.l && s.a[yo].y > 0 && s.a[1 - yo].la },
  { t: 'Persíguelo', dedo: () => `Acierta un golpe y empuja la palanca hacia él enseguida: sales detrás y sigues pegando.`, d: () => `Acierta un puño y pulsa ${k('esquiva')} enseguida: sales detrás de él y sigues pegando.`, n: 1, ver: (e, s, yo, E) => { if (e.t === 'engancha' && e.p === yo) E.nota = s.n; return e.t === 'da' && e.p === yo && E.nota && s.n - E.nota < 70; } },
  { t: 'Rompe su guardia', dedo: () => `Se cubre agachado. Dale desde arriba: palanca hacia atrás y mantén ${k('golpe')}.`, d: () => `Se cubre agachado. Dale desde arriba: hacia atrás + ${k('sello')}. Si se cubre de pie, pégale por abajo.`, n: 1, boton: () => BTN.D, ver: (e, s, yo) => (e.t === 'da' && e.p === yo && e.v === 2) || (e.t === 'rota' && e.p !== yo) },
  { t: 'Cúbrete', dedo: () => 'Va a pegarte. Mantén la palanca hacia atrás o hacia abajo y para dos golpes.', d: () => `Va a pegarte. Mantén hacia atrás, o ${k('cubre')}, y para dos golpes.`, n: 2, boton: pega(() => BTN.ATK, 75), ver: (e, s, yo) => e.t === 'cubre' && e.q === yo },
  { t: 'Haz una parada', d: () => 'Cuando levante las dos manos, da un toque hacia delante: ni te toca y se queda vendido. Aquí va a cámara lenta; en la pelea, tócalo justo antes del golpe.', n: 1, boton: pega((s, i) => (hacia(s, i) ^ 3) | BTN.ATK | BTN.PATADA, 130, 56), margen: 1, ver: (e, s, yo) => e.t === 'parada' && e.p === yo },
  { t: '¡Quítatelo de encima!', dedo: () => `Deja que te pegue y mantén ${k('golpe')} en plena paliza. Gasta media barra de energía.`, d: () => `Deja que te pegue y pulsa ${k('sello')} en plena paliza. Gasta media barra de energía.`, n: 1, llena: 5000, boton: pega(() => BTN.ATK, 9), ver: (e, s, yo) => e.t === 'quita' && e.p === yo },
  { t: 'Usa los especiales', dedo: () => `${k('poder')} solo, o empujando la palanca hacia delante o hacia atrás: cada uno es distinto. Haz dos.`, d: () => `${k('poder')} solo, hacia delante o hacia atrás: cada uno es distinto. Haz dos.`, n: 2, ver: (e, s, yo) => e.t === 'golpe' && e.p === yo && ESP.has(e.k) && e.k },
  { t: 'Tírale un barril', dedo: () => `Ponte encima, cógelo con ${k('golpe')} y vuelve a tocar para tirarlo.`, d: () => `Ponte encima, cógelo con ${k('golpe')} y vuelve a pulsar para tirarlo.`, n: 1, cosa: 'barril', ver: (e, s, yo) => e.t === 'lanza' && e.p === yo },
  { t: 'Suelta el súper', dedo: () => `Con la energía llena, ${k('poder')} se pone en ámbar: tócalo cerca del rival.`, d: () => `Con la barra de energía llena, pulsa ${k('super')} cerca del rival.`, n: 1, llena: 10000, ver: (e, s, yo) => e.t === 'finacto' && e.p === yo },
  { t: 'Acaba con él', d: () => `Está a punto de caer. Túmbalo y, cuando salga el aviso, pulsa ${k('poder')} para hacerle un CABROTITI.`, n: 1, final: 1, ver: () => false },
];

export class Escuela {
  constructor(g) {
    this.g = g; this.sim = g.net.room.sim; this.yo = g.ses.lado; this.i = -1; this.hechos = new Set(); this.cola = []; this.sim.guia = this; g.ui.hudEl.querySelector('.chuleta')?.remove();
    this.el = document.createElement('section'); this.el.className = 'escuela'; this.el.setAttribute('aria-live', 'polite'); g.ui.hudEl.append(this.el);
    this.el.addEventListener('click', e => { if (e.target.closest('button')) this.pasa(); }); this.pasa();
  }
  get L() { return LECCIONES[this.i]; }
  pasa() {
    clearTimeout(this.reloj); if (this.i >= LECCIONES.length - 1) return; this.i++; this.va = 0; this.hechos.clear(); this.nota = 0; this.bien = false; this.desde = this.sim.s?.n || 0; this.pinta();
    const L = this.L; this.cola.push(s => { const f = s.a[this.yo], r = s.a[1 - this.yo]; s.cs = s.cs.filter(p => p.e === 2); if (L.final) { f.vic = 1; r.hp = r.rojo = 160; } });
  }
  pinta() {
    const L = this.L, n = LECCIONES.length; this.control = input.control; this.el.classList.toggle('bien', this.bien);
    this.el.innerHTML = `<small>${this.i + 1} de ${n}</small><b class="cx">${this.bien ? '¡Bien hecho!' : L.t}</b><p>${(input.control === 'tactil' && L.dedo || L.d)()}</p>${L.n > 1 ? `<span class="puntos">${Array.from({ length: L.n }, (_, j) => `<i class="${j < this.va ? 'si' : ''}"></i>`).join('')}</span>` : ''}${L.final ? '' : `<button class="btn min">Saltar${input.control === 'tactil' ? '' : ` <kbd>${tecla('burla')}</kbd>`}</button>`}`;
  }
  suceso(e) {
    const s = this.g.ses.s; if (this.bien || s.fase !== 'lucha') return; if (e.t === 'golpe' && e.p === this.yo && e.k === 'burla') { this.pasa(); return; }
    const v = this.L.ver(e, s, this.yo, this); if (!v || (typeof v === 'string' && this.hechos.has(v))) return; this.hechos.add(v); this.va++;
    sfx('check', 0.9 + this.va * 0.15); if (this.va >= this.L.n) { this.bien = true; this.reloj = setTimeout(() => this.pasa(), 1300); } this.pinta();
  }
  paso(s) { this.el.hidden = s.fase !== 'lucha' || !!s.acto || s.pausa > 0; if (this.control !== input.control) this.pinta(); if (s.fase === 'fin') this.g.net.escuela = false; } // la revancha ya es de verdad

  // ---------- Dentro de la simulación ----------
  boton(s, i) { return s.fase === 'lucha' && !s.acto && !this.bien && this.L.boton ? this.L.boton(s, i, this) : 0; }
  // Después de cada tic. Devuelve true si ha tocado el estado: hay que mandarlo entero
  tras(s) {
    let toca = false; const f = s.a[this.yo], r = s.a[1 - this.yo], L = this.L, pon = (o, c, v) => { if (o[c] !== v) { o[c] = v; toca = true; } };
    if (s.fase !== 'lucha') return false; for (const q of this.cola.splice(0)) { q(s); toca = true; }
    if (s.reloj < 79 * 60) pon(s, 'reloj', 80 * 60); if (s.prox < 1000) pon(s, 'prox', 1e6); if (s.acto) return toca;
    for (const q of L.final ? [f] : [f, r]) { const m = CABROS[q.c].vida; if (q.hp < 420 || (q.hp < m && q.e === 'quieto' && q.t > 40)) { pon(q, 'hp', m); pon(q, 'rojo', m); } }
    if (L.llena && f.ki < L.llena && f.e !== 'golpe') pon(f, 'ki', L.llena); if (f.tn < 1) pon(f, 'tn', 1);
    // La parada, a cámara lenta y valiendo el toque en cualquier momento del amago. El navegador repite varios tics
    // por paquete sin el guía: con menos margen que un paquete, él ve el golpe y no la parada
    if (L.margen && r.e === 'golpe' && r.m === 'mano2') { if (r.t === 1 && s.lenta <= 0) { this.toque = false; pon(s, 'lenta', 36); } if (f.pc > 20) this.toque = true; if (this.toque && f.pa < 7) pon(f, 'pa', 8); } else this.toque = false;
    if (L.cosa && !this.bien && !s.cs.length && !f.ob) { const d = Math.sign(r.x - f.x) || 1, x = f.x - d * 7000; s.cs.push({ id: s.pid++, k: L.cosa, x: Math.abs(x) > 56000 ? f.x + d * 7000 : x, y: 26000, vx: 0, vy: 0, e: 0, t: 0, p: -1, u: 0 }); toca = true; }
    return toca;
  }
  fin() { clearTimeout(this.reloj); this.el.remove(); if (this.sim.guia === this) this.sim.guia = null; }
}

// El cuadro del torneo: se ve entre pelea y pelea, con quién va contra quién, quién ha caído y a quién le toca.
import { CHARACTERS } from '../../../shared/config.js';
import { assets, has } from '../assets.js';
import { COLOR, esc } from '../comun.js';
import { sfx } from '../audio.js';
import { input } from '../input.js';

const char = c => CHARACTERS.find(q => q.id === c);
// Las máquinas no tienen nombre propio: si hay dos con el mismo cabro, se numeran
export function rotula(miembros, pid) {
  const m = miembros.find(q => q.pid === pid); if (!m) return 'Se ha ido'; if (!m.bot) return m.name;
  const L = miembros.filter(q => q.bot && q.ch === m.ch), n = CHARACTERS[m.ch].name; return L.length > 1 || miembros.some(q => !q.bot && q.name === n) ? `${n} ${L.indexOf(m) + 1}` : `${n} (máquina)`;
}
export class Cuadro {
  constructor(ui) { this.ui = ui; this.nombres = {}; }
  // t: estado del torneo (shared/lucha/torneo.js)
  pon(t, r, yo) {
    this.t = t; for (const m of r.members) this.nombres[m.pid] = rotula(r.members, m.pid); const nom = p => this.nombres[p] || 'Se ha ido', P = t.p, cur = P[t.j]; if (t.x || !cur) this.quita(); else this.espera(); this.etiqueta(t.x ? '' : cur, nom, yo); if (!t.x || !cur) return;
    const persona = p => typeof p === 'number', turnos = P.map((m, i) => (m.a === yo || m.b === yo ? i : -1)).filter(i => i >= 0), miro = !turnos.includes(t.j), cae = P.some(m => m.h && m.g !== yo && (m.a === yo || m.b === yo)), toca = P.findIndex((m, i) => i > t.j && (m.a === yo || m.b === yo));
    const rival = cur.a === yo ? cur.b : cur.a, frase = !miro ? `Te toca. Vas contra ${nom(rival)}` : cae ? 'Ya te ha tocado pagar. Ahora, a mirar' : toca > 0 ? `Miras esta pelea. Después te toca a ti, en la ${P[toca].n.toLowerCase()}` : `Miras: ${nom(cur.a)} contra ${nom(cur.b)}`;
    const quien = (p, m) => { const ok = persona(p), c = ok ? t.c[p] : null, f = m.h && m.g === p, k = m.h && m.g !== p; return `<div class="q${f ? ' gana' : ''}${k ? ' cae' : ''}${p === yo && nom(p) !== 'Tú' ? ' eres' : ''}" style="--c:${c ? COLOR[c] : '#5a4a52'}">${c ? `<img src="${assets.url(`lucha/cara/${c}.webp`)}" alt="">` : '<i></i>'}<span>${ok ? esc(nom(p)) : p ? `Quien gane la ${P[p.de].n.toLowerCase()}${P.filter(z => z.n === P[p.de].n).length > 1 ? ` ${P.slice(0, p.de + 1).filter(z => z.n === P[p.de].n).length}` : ''}` : 'Nadie'}</span>${f ? '<b>✓</b>' : ''}</div>`; };
    const fases = ['Previa', 'Semifinal', 'Final'].filter(n => P.some(m => m.n === n)), titulo = n => (n === 'Semifinal' && P.filter(m => m.n === n).length > 1 ? 'Semifinales' : n);
    const d = this.el = document.createElement('div'); d.className = 'cuadro'; d.setAttribute('role', 'status');
    d.innerHTML = `<h2 class="cx">Torneo de duelos</h2><p class="fr">${esc(frase)}</p><div class="fases" style="--n:${fases.length}">${fases.map(n => `<section><h3 class="cx">${titulo(n)}</h3>${P.map((m, i) => (m.n === n ? `<div class="pt${i === t.j ? ' ahora' : ''}">${quien(m.a, m)}<em>contra</em>${quien(m.b, m)}</div>` : '')).join('')}</section>`).join('')}</div><p class="ct cx">${t.o ? `Se la juegan ${esc(nom(cur.a))} y ${esc(nom(cur.b))}…` : `Empieza en <b>${t.s}</b>`}</p>`;
    this.ui.hudEl.append(d); sfx('ui'); let s = t.s; if (!t.o) this.reloj = setInterval(() => { s--; const b = d.querySelector('.ct b'); if (b && s > 0) b.textContent = s; }, 1000);
  }
  // Quien mira tiene abajo una línea que dice qué se juega
  etiqueta(m, nom, yo) { const H = this.ui.hudEl; H.querySelector('.ronda-t')?.remove(); if (!m) return; input.mira = m.a !== yo && m.b !== yo; if (!input.mira) return; const e = document.createElement('p'); e.className = 'ronda-t'; e.textContent = `${m.n}: miras a ${nom(m.a)} y ${nom(m.b)}`; H.append(e); }
  // El cuadro no se va hasta que la pelea está pintada debajo
  espera() { const e = this.el, t0 = Date.now(), f = () => { if (this.el !== e) return; if (this.pintada?.() || Date.now() - t0 > 11000) this.quita(); else setTimeout(f, 60); }; if (e) f(); }
  quita() { clearInterval(this.reloj); const e = this.el; this.el = null; if (e) { e.classList.add('sale'); setTimeout(() => e.remove(), 260); } }
}

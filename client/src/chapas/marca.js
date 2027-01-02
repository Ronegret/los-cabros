// Marcador de Chapazo: las vidas de cada cabro y lo que corre la chapa.
import { V0, CANCHAS } from '../../../shared/chapas/motor.js';
import { CHARACTERS } from '../../../shared/config.js';
import { assets, has, face } from '../assets.js';
import { COLOR, esc } from '../comun.js';
import { input, tecla } from '../input.js';
import { store } from '../net.js';

const cara = id => { const f = ['cara', 'busto'].map(q => `lucha/${q}/${id}.webp`).find(has); return f ? assets.url(f) : face(id); };
const COR = no => `<svg class="${no ? 'no' : ''}" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 19 15 12 21z"/></svg>`;
export class Marca {
  constructor(ui, pid) { this.ui = ui; this.pid = pid; this.el = document.createElement('div'); this.el.className = 'bz cz'; this.el.innerHTML = '<div class="bz-gente"></div><div class="bz-medio cx"></div><div class="bz-pista" role="status"></div>'; ui.hudEl.prepend(this.el); this.veces = store.get('chapa-veces') || 0; store.set('chapa-veces', this.veces + 1); }
  pon(c, h) { const k = `_${c}`; if (this[k] !== h) { this[k] = h; this.el.querySelector(c).innerHTML = h; } }
  pinta(s, M) {
    const mio = s.a.find(f => f.pid === this.pid)?.q; this.pon('.bz-gente', [...s.a].sort((a, b) => (b.pid === this.pid) - (a.pid === this.pid) || s.eq && (b.q === mio) - (a.q === mio)).map(f => { const m = M.find(q => q.pid === f.pid); return `<div class="${f.e === 'juega' ? '' : 'ko'} ${f.pid === this.pid ? 'es-tu' : ''}" style="--k:${s.eq ? ['#ff7a1a', '#2f8cff'][f.q] : COLOR[f.c]}"><img class="c" src="${cara(f.c)}" alt=""><span><b class="cx">${m && !m.bot && m.name !== 'Cabro' ? esc(m.name) : CHARACTERS.find(c => c.id === f.c).name}</b><i role="img" aria-label="Vidas: ${f.vi}">${COR().repeat(f.vi)}${COR(1).repeat(Math.max(0, f.tot - f.vi))}</i></span></div>`; }).join(''));
    const v = Math.max(V0, ...s.d.map(d => d.v)) / V0; this.pon('.bz-medio', `<span>Velocidad</span><b class="${v > 2.2 ? 'ya' : ''}">x ${v.toFixed(1).replace('.', ',')}</b>`);
    const yo = s.a.find(f => f.pid === this.pid), K = k => `<kbd>${tecla(k)}</kbd>`, b = input.control === 'tactil' ? '<kbd>Empujón</kbd>' : input.control === 'mando' ? K('salto') : '<kbd>Espacio</kbd>', mueve = input.control === 'teclado' ? '<kbd>W A S D</kbd>' : K('mover');
    this.pon('.bz-pista', yo && s.fase !== 'gana' && s.fase !== 'fin' ? yo.e !== 'juega' ? 'Sin vidas: ahora te toca mirar' : this.veces < 3 && s.n < 900 ? s.n < 420 ? input.control === 'tactil' ? 'Arrastra el dedo por donde quieras: tu mazo va con él. Un toque da un empujón' : `${mueve} mueve tu mazo. ${b} da un empujón a la chapa` : s.e !== 'mesa' && s.n > 660 ? `${CANCHAS.find(c => c.id === s.e)?.donde}` : s.eq ? 'Defended entre todos la portería de vuestro color' : 'Tapa tu portería, la de tu color, y mete la chapa en las demás' : '' : '');
  }
  quita() { this.el.remove(); }
}

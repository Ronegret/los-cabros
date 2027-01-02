// Marcador de Pompazo: reutiliza el de Barrilazo (.bz, client/src/barriles/barriles.css)
import { ETAPAS, LIMITE, JEFE, TOTAL, PALABRA, numero, meta, marcador } from '../../../shared/pompas/motor.js';
import { LADOS, BANDO } from '../barriles/escena.js';
import { CHARACTERS } from '../../../shared/config.js';
import { assets, has, face } from '../assets.js';
import { COLOR, esc } from '../comun.js';
import { input, tecla } from '../input.js';
import { COLORES } from './dibujo.js';
import { store } from '../net.js';

const cara = id => { const f = ['cara', 'busto'].map(q => `lucha/${q}/${id}.webp`).find(has); return f ? assets.url(f) : face(id); }, obj = k => assets.url(`poderes/obj/${k}.webp`);
const CORAZON = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 19 15 12 21z"/></svg>';
export class Marca {
  constructor(ui, pid) { this.ui = ui; this.pid = pid; this.el = document.createElement('div'); this.el.className = 'bz pz'; this.el.innerHTML = '<div class="bz-gente"></div><div class="bz-medio cx"></div><div class="bz-pista" role="status"></div>'; ui.hudEl.prepend(this.el); this.veces = store.get('pompa-veces') || 0; store.set('pompa-veces', this.veces + 1); }
  pon(c, h) { const k = `_${c}`; if (this[k] !== h) { this[k] = h; this.el.querySelector(c).innerHTML = h; } }
  pinta(s, M) {
    this.pon('.bz-gente', [...s.a].sort((a, b) => (b.pid === this.pid) - (a.pid === this.pid) || a.eq - b.eq).map(f => { const m = M.find(q => q.pid === f.pid); return `<div class="${f.e === 'pie' ? '' : 'ko'} ${f.pid === this.pid ? 'es-tu' : ''}" style="--k:${s.vs === 2 ? LADOS[f.eq] : COLOR[f.c]}"><img class="c" src="${cara(f.c)}" alt=""><span><b class="cx">${m && !m.bot && m.name !== 'Cabro' ? esc(m.name) : CHARACTERS.find(c => c.id === f.c).name}</b><i><em>${s.vs ? f.gan : f.pts}</em>${f.vel ? `<img src="${obj('charles_lata')}" alt="Más rápido">` : ''}${f.alc ? `<img src="${obj('vegano_regadera')}" alt="Sopla más lejos">` : ''}${f.tri ? `<img src="${obj('sammy_maracas')}" alt="Tres pompas">` : ''}${f.esc ? `<img src="${obj('cosa_bocata')}" alt="Aguanta un golpe">` : ''}</i></span></div>`; }).join(''));
    const q = Math.max(0, Math.ceil((LIMITE - s.t) / 60)), E = marcador(s);
    this.pon('.bz-medio', s.vs ? `${s.vs === 2 ? `<strong style="color:${LADOS[0]}">${E[0] || 0}</strong><strong style="color:${LADOS[1]}">${E[1] || 0}</strong>` : ''}<span>A ${meta(s)}</span><b>${q ? `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}` : '¡Último punto!'}</b>` : `<span>${numero(s)}<small>/${TOTAL}</small></span><strong class="pz-pal" role="img" aria-label="Letras conseguidas: ${[...PALABRA].filter((_, i) => s.pal >> i & 1).join(' ') || 'ninguna'}">${[...PALABRA].map((l, i) => `<u style="--c:${COLORES[i]}"${s.pal >> i & 1 ? ' class="si"' : ''}>${l}</u>`).join('')}</strong><em role="img" aria-label="Vidas del grupo: ${s.vi}">${s.vi > 3 ? `${CORAZON}<b>${s.vi}</b>` : CORAZON.repeat(s.vi)}</em>`);
    const yo = s.a.find(f => f.pid === this.pid), t = input.control === 'tactil', K = k => `<kbd>${k}</kbd>`, sopla = t ? K('Pompa') : K(tecla('golpe')), salta = t ? K('Salto') : K(tecla('salto')), J = s.en.find(e => e.j); let p = '';
    if (yo && s.fase === 'juega') {
      if (yo.e === 'pompa') p = s.vs ? `¡Pulsa ${sopla} muchas veces para soltarte!` : s.a.some(f => f.e === 'pie') ? 'Aguanta: si un compañero toca tu pompa, te libera' : s.vi ? 'Vuelves a entrar gastando una vida del grupo' : '';
      else if (!s.vs && s.a.some(f => f.e === 'pompa') && yo.e !== 'pompa') p = 'Toca la pompa de tu compañero para liberarlo'; else if (J) p = J.e === 'preso' ? '¡Salta y toca al jefe para reventarlo!' : s.t < 420 ? `Sopla pompas al jefe hasta llenarlo de espuma` : '';
      else if (s.fa?.length) p = 'La Dolorosa no se puede encerrar: ¡huye y acaba con los malos!'; else if (s.bu.some(b => b.k === 'letra') && this.veces < 6) p = `Coge las letras: con ${PALABRA} ganáis una vida`; else if (!s.vs && this.veces < 3 && s.ro === 1 && s.t < 420) p = 'Revienta varios malos a la vez: más puntos y mejores bebidas'; else if (this.veces < 3 && (s.vs || !s.ro)) p = s.t < 330 ? s.vs === 2 ? `Vas con los ${BANDO[yo.eq].toLowerCase()}. ${sopla} sopla y ${salta} salta` : `${sopla} sopla una pompa. ${salta} salta` : s.t < 720 ? s.vs ? 'Encierra a un rival y toca su pompa: es un punto' : 'Encierra a los malos y toca la pompa para reventarlos' : s.t < 1080 ? `Mantén ${sopla} para una pompa gigante` : s.t < 1400 ? `${t ? 'Palanca abajo' : K(input.control === 'mando' ? 'Abajo' : 'S')} + ${salta}: bajar de una tabla` : s.t < 1700 && ETAPAS[s.es].donde !== 'Sin trampas' ? ETAPAS[s.es].donde : '';
      else if (this.veces >= 3 && !s.ro && s.t < 220) p = s.vs === 2 ? `Vas con los ${BANDO[yo.eq].toLowerCase()}` : ETAPAS[s.es].donde === 'Sin trampas' ? '' : ETAPAS[s.es].donde;
    }
    this.pon('.bz-pista', p);
  }
  quita() { this.el.remove(); }
}

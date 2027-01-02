// Marcador de Barrilazo: un cabro por ficha, las vidas del grupo y lo que queda. La apariencia está en barriles.css.
import { rondas, LIMITE, RELOJ, GANAR, ETAPAS } from '../../../shared/barriles/motor.js';
import { LADOS, BANDO } from './escena.js';
import { CHARACTERS } from '../../../shared/config.js';
import { assets, has, face } from '../assets.js';
import { COLOR, esc } from '../comun.js';
import { input, tecla } from '../input.js';
import { store } from '../net.js';

const cara = id => { const f = ['cara', 'busto'].map(q => `lucha/${q}/${id}.webp`).find(has); return f ? assets.url(f) : face(id); }, obj = k => assets.url(`poderes/obj/${k}.webp`);
const CORAZON = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 19 15 12 21z"/></svg>';
export class Marca {
  constructor(ui, pid) { this.ui = ui; this.pid = pid; this.el = document.createElement('div'); this.el.className = 'bz'; this.el.innerHTML = '<div class="bz-gente"></div><div class="bz-medio cx"></div><div class="bz-pista" role="status"></div>'; ui.hudEl.prepend(this.el); this.veces = store.get('barril-veces') || 0; store.set('barril-veces', this.veces + 1); }
  pon(c, h) { const k = `_${c}`; if (this[k] !== h) { this[k] = h; this.el.querySelector(c).innerHTML = h; } }
  pinta(s, M) {
    this.pon('.bz-gente', [...s.a].sort((a, b) => (b.pid === this.pid) - (a.pid === this.pid) || a.eq - b.eq).map(f => { const m = M.find(q => q.pid === f.pid); return `<div class="${f.e === 'pie' ? '' : 'ko'} ${f.pid === this.pid ? 'es-tu' : ''}" style="--k:${s.vs === 2 ? LADOS[f.eq] : COLOR[f.c]}"><img class="c" src="${cara(f.c)}" alt=""><span><b class="cx">${m && !m.bot && m.name !== 'Cabro' ? esc(m.name) : CHARACTERS.find(c => c.id === f.c).name}</b><i><img src="${obj('cosa_barril')}" alt="Barriles">${f.max}<img src="${obj('jarra_cerveza')}" alt="Chorro">${f.alc}${f.vel ? `<img src="${obj('charles_lata')}" alt="Rapidez">${f.vel}` : ''}${f.ma > 0 ? `<img src="${obj('cosa_botella')}" alt="Con resaca">${Math.ceil(f.ma / 60)}` : ''}${f.pat ? `<img src="${obj('jano_pelota')}" alt="Patea barriles">` : ''}${f.esc ? `<img src="${obj('cosa_bocata')}" alt="Aguanta un golpe">` : ''}</i></span>${s.vs ? `<u aria-label="Rondas ganadas">${'●'.repeat(f.gan)}${'○'.repeat(Math.max(0, GANAR - f.gan))}</u>` : ''}</div>`; }).join(''));
    const q = Math.max(0, Math.ceil(((s.vs ? LIMITE : RELOJ) - s.t) / 60)), hora = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`, nm = s.fase === 'intro' ? rondas(s)[s.ro].m.length + Math.max(0, s.a.length - 1) : s.en.length; this.pon('.bz-medio', s.vs ? `<span>Ronda ${s.ro + 1}</span><b>${q ? hora : '¡Llueven barriles!'}</b>` : `<span>${rondas(s)[s.ro].n}</span><b class="${q < 20 ? 'prisa' : ''}">${hora}</b><b>${nm ? `${nm} ${nm > 1 ? 'malos' : 'malo'}` : 'A la salida'}</b><em role="img" aria-label="Vidas del grupo: ${s.vi}">${CORAZON.repeat(s.vi)}</em>`);
    const yo = s.a.find(f => f.pid === this.pid), K = k => `<kbd>${tecla(k)}</kbd>`, b = input.control === 'tactil' ? '<kbd>Barril</kbd>' : input.control === 'mando' ? K('salto') : '<kbd>Espacio</kbd>', mueve = input.control === 'teclado' ? '<kbd>W A S D</kbd>' : K('mover');
    let p = ''; if (yo && s.fase === 'juega') { if (yo.e === 'caido') p = s.a.some(f => f.e === 'pie' && (!s.vs || f.eq === yo.eq)) ? 'Aguanta: si un compañero se pone a tu lado, te levanta' : s.vi ? 'Vuelves a entrar gastando una vida del grupo' : ''; else if (yo.e === 'pie' && s.a.some(f => f.e === 'caido' && (!s.vs || f.eq === yo.eq))) p = 'Ponte al lado del que ha caído para levantarlo'; else if (!s.vs && !s.en.length && s.pu) p = s.pu.v ? 'Entra en la trampilla para pasar de pantalla' : 'La salida está escondida debajo de una caja. ¡Búscala!'; else if (this.veces >= 3 && !s.ro && s.t < 260) p = s.vs === 2 ? `Vas con los ${BANDO[yo.eq].toLowerCase()}. ${ETAPAS[s.es].donde}` : s.es === 'bodega' ? '' : ETAPAS[s.es].donde; else if (this.veces < 3 && !s.ro) p = s.vs === 2 && s.t < 200 ? `Vas con los ${BANDO[yo.eq].toLowerCase()}` : s.t < 420 ? `${mueve} te mueves. ${b} deja un barril: ponlo y aléjate` : s.t < 840 ? s.vs === 2 ? 'Las cajas esconden mejoras. Gana el equipo que quede en pie' : s.vs ? 'Las cajas esconden mejoras. Gana el último en pie' : 'Bajo las cajas hay mejoras y una salida. Echa a todos los malos para abrirla' : s.t < 1200 && s.es !== 'bodega' ? `Ojo: ${ETAPAS[s.es].donde.toLowerCase()}` : ''; }
    this.pon('.bz-pista', p);
  }
  quita() { this.el.remove(); }
}

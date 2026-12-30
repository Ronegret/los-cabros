// Marcador de la aventura: tu cabro, los compañeros, el jefe, las pistas y el final. Todo en HTML; la apariencia está en aventura.css.
import { CHARACTERS } from '../../../shared/config.js';
import { CABROS, COPAS, ENEMIGOS, etapa } from '../../../shared/aventura/motor.js';
import { ENCARGOS, pide } from '../../../shared/aventura/retos.js';
import { assets, face, pose, has } from '../assets.js';
import { input, tecla } from '../input.js';
import { COLOR, esc, clock } from '../comun.js';

export const cara = id => (has(`lucha/cara/${id}.webp`) ? assets.url(`lucha/cara/${id}.webp`) : face(id));
const nom = id => CHARACTERS.find(c => c.id === id).name, T = k => `<kbd>${tecla(k)}</kbd>`;
const PISTA = {
  mover: () => `${T('mover')} te mueves. ${T('salto')} saltas y, otra vez en el aire, doble salto`, golpe: () => `${T('golpe')} puño y ${T('patada')} patada. Junto a un barril o un taburete, ${T('golpe')} lo coge y lo tira`,
  salto: () => `Zanjas a la vista: ${T('salto')} y otra vez en el aire. Los andamios se suben saltando desde abajo`, poder: () => `${T('poder')} especial, gasta Ki. ${T('cubre')} justo antes del golpe y se lo devuelves`, super: () => `Con el Ki lleno, ${T('super')} suelta el súper. A Don Promesas pégale cuando se quede sin aliento`,
  bombona: () => 'Las bombonas explotan. Dales antes de que se pongan rojas y revientan encima de los malos', portero: () => `El portero para los golpes de frente. Pégale por detrás, con ${T('sello')}, o cuando falle el puñetazo`,
  prensa: () => 'Espera a que caiga la prensa y pasa corriendo. Las flechas dicen hacia dónde tira la cinta', frio: () => `Si Frigotrón saca pescado, agáchate con ${T('cubre')}. Si sopla frío, salta o ponte detrás`,
  cangrejo: () => 'El cangrejo se entierra y va a por ti. Cuando tiemble la arena, apártate y dale al salir', chorro: () => 'Cuando la rejilla burbujea, viene un chorro. Súbete a él y te deja en la pérgola',
  medusa: () => 'Si la medusa se enciende, no la toques. Espera a que se apague', barca: () => `Salta a la barca y va contigo. ${T('salto')} otra vez en el aire para llegar`, gordzilla: () => `Cuando Gordzilla aspire, tírale algo y se atraganta. El coletazo se salta. Súper con ${T('super')}`,
  aupa: () => `Si uno se agacha con ${T('cubre')} y otro le cae encima, ¡aúpa! Así se llega a esas chapas`,
  megafonos: () => `Tres megáfonos llaman a más gente. Rompedlos entre todos y se acabó. Sus ondas se saltan con ${T('salto')}`, camion: () => `Coge los bultos con ${T('golpe')} y llévalos al camión, o tíralos desde lejos. Mientras uno carga, que otro lo cubra`,
  marea: () => 'Cuando avise la marea, subid a una sombrilla. El agua también se lleva a los malos', concurso: () => `Poneos cada uno en una baldosa dorada antes de que acabe el compás. Bailando con ${T('burla')} vale doble`,
  pista: () => 'Las baldosas que parpadean van a dar calambre. Pasa a las otras o salta', altavoz: () => 'El altavoz suelta tres golpes de sonido. Salta los tres o aléjate, y luego dale', noria: () => 'Las cabinas dan la vuelta. Espera en el borde y salta a la que pase por delante', batidora: () => `Los discos van y vuelven: unos se saltan y otros se esquivan agachado con ${T('cubre')}. Tras el turbo se marea: dale entonces`,
  maleta: () => `La maleta suelta pasa, da la vuelta y vuelve. Sáltala con ${T('salto')}. Si la señora ve asiento, salta encima: apártate`, mecanica: () => 'La escalera mecánica te sube sola. Arriba hay premio',
  musico: () => 'El músico cura a los suyos mientras toca. Ve a por él el primero', tren: () => `Si las luces se ponen rojas, sal de la vía. El tren también se lleva a los malos. Con ${T('salto')} dos veces te subes al techo`,
  vagon: () => `Salta de vagón en vagón. Bajo las señales amarillas, agáchate con ${T('cubre')}`, empuja: () => 'Poneos detrás del vagón y andad hacia delante para empujarlo. Mientras unos empujan, que otro quite a los malos de en medio',
  moneda: () => 'Las monedas dan tres botes y se cansan. Déjalas pasar y dales después', datafono: () => `El datáfono dispara el recibo a la cara. Agáchate con ${T('cubre')} y ve a por él mientras cambia el papel`,
  laser: () => 'Los láseres parpadean antes de encenderse. Pasa cuando se apaguen, o tira a los malos contra ellos', hucha: () => 'La hucha salta y suelta calderilla al caer. Apártate, dale cuando se siente y suelta un dineral',
  corbata: () => `El asesor se tapa con el maletín y tarda en girarse. Pégale por detrás o con ${T('sello')}`, ascensor: () => 'Los ascensores suben y bajan. Espera a que el siguiente baje y salta',
  peso: () => 'Con mucho peso, el montacargas no sube. Los grandes pesan por tres: échalos por los lados de un buen golpe', dolorosa: () => `La cuenta alta se pasa agachado con ${T('cubre')}; la baja, saltando. Si grita «¡a escote!», todos al círculo y se queda tonta`,
  revisor: () => `Si el Revisor se cuelga de la barra, agáchate con ${T('cubre')}. El silbato se salta. Cánsalo en la vía y que se lo lleve el tren`,
};
export class Marca {
  constructor(ui, pid, id) { this.ui = ui; this.pid = pid; this.E = etapa(id); this.el = document.createElement('div'); this.el.className = 'etapa'; this.el.innerHTML = '<div class="et-gente"></div><div class="et-jefe" hidden><b class="cx"></b><i><u></u></i></div><div class="et-ch cx"><i></i><b>0</b></div><div class="et-reto" hidden><b class="cx"></b><span></span></div><div class="et-pista" role="status"></div><div class="et-ve cx" hidden>¡ADELANTE!<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M3 11h17V3l17 12-17 12v-8H3z"/></svg></div>'; ui.hudEl.append(this.el); this.q = c => this.el.querySelector(c); this.gente = ''; this.pista = ''; }
  pinta(s, mb) {
    const L = [...s.a].sort((a, b) => (b.pid === this.pid) - (a.pid === this.pid)), k = L.map(p => p.pid + p.c).join(); if (k !== this.gente) { this.gente = k; this.q('.et-gente').innerHTML = L.map(p => { const m = mb.find(q => q.pid === p.pid); return `<div class="et-p ${p.pid === this.pid ? 'et-yo' : ''}" style="--k:${COLOR[p.c]}"><img src="${cara(p.c)}" alt=""><div><b class="cx">${p.pid === this.pid || !m || m.bot ? nom(p.c) : esc(m.name)}</b><i class="v"><s></s><u></u></i><i class="ki"><u></u></i><small></small></div></div>`; }).join(''); this.f = [...this.el.querySelectorAll('.et-p')]; }
    L.forEach((p, i) => { const e = this.f[i], v = p.hp / CABROS[p.c].vida; e.querySelector('.v u').style.width = e.querySelector('.v s').style.width = `${v * 100}%`; e.querySelector('.ki u').style.width = `${p.ki / 100}%`; e.classList.toggle('lleno', p.ki >= 10000); e.classList.toggle('mal', v < 0.25 && p.hp > 0); e.classList.toggle('ko', p.e === 'ko'); const t = p.e === 'ko' ? (s.a.length > 1 ? `Levantadle: ${Math.ceil(p.rev / 60)}` : 'K.O.') : p.al ? COPAS[p.al].nombre : p.pid === this.pid && p.ki >= 10000 ? '¡Súper listo!' : ''; const q = e.querySelector('small'); if (q.textContent !== t) q.textContent = t; });
    const c = this.q('.et-ch b'); if (c.textContent !== `${s.ch}`) { c.textContent = s.ch; const h = c.parentNode; h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); }
    const B = s.en.find(e => ENEMIGOS[e.k].jefe), J = this.q('.et-jefe'); J.hidden = !B; if (B) { J.querySelector('b').textContent = ENEMIGOS[B.k].nombre; J.querySelector('u').style.width = `${Math.max(0, B.hp / B.mx * 100)}%`; J.classList.toggle('blando', B.e === 'cansado' || B.e === 'mareo'); }
    const Z = s.zo >= 0 && this.E.zonas[s.zo], R = this.q('.et-reto'), on = !!(Z?.reto && s.ze < 0); R.hidden = !on; if (on) { const N = pide(s, Z), v = Math.min(N, s.rt), k = `${s.zo}/${N}/${v}`; if (k !== this.reto) { this.reto = k; R.querySelector('b').textContent = `${ENCARGOS[Z.reto.k].txt} ${v}/${N}`; R.querySelector('span').innerHTML = Array.from({ length: N }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join(''); R.classList.remove('go'); void R.offsetWidth; R.classList.add('go'); } }
    const yo = s.a.find(p => p.pid === this.pid), t = yo && s.zo < 0 && !s.pausa && s.fase === 'juega' && this.E.carteles.find(q => Math.abs(q.x - yo.x / 100) < 230), h = t ? PISTA[t.t]() : ''; if (h !== this.pista) { this.pista = h; const e = this.q('.et-pista'); if (h) e.innerHTML = h; e.classList.toggle('on', !!h); }
  }
  ve(on) { this.q('.et-ve').hidden = !on; }
  quita() { this.el.remove(); }
}
// Pantalla final de la etapa
export function finEtapa(ui, R, host) {
  const E = etapa(R.level), nuevo = R.unlocked?.[0], n = v => Math.round(v || 0);
  ui.top.innerHTML = `<div class="capa et-fin"><div class="panel" role="dialog" aria-modal="true" aria-label="Etapa superada"><h2 class="cx">${E.fin}</h2><p>${E.nombre}, en ${clock(R.time)}${R.record ? '. Récord' : ''}</p>
    <div class="et-res">${nuevo !== undefined ? `<div class="et-nuevo" style="--k:${COLOR[CHARACTERS[nuevo].id]}"><img src="${pose(CHARACTERS[nuevo].id, 'win')}" alt=""><b class="cx">¡${CHARACTERS[nuevo].name} se une a la pandilla!</b></div>` : ''}
    <div class="et-filas">${R.rows.map(r => `<div style="--k:${COLOR[CHARACTERS[r.ch].id]}"><img src="${cara(CHARACTERS[r.ch].id)}" alt=""><b class="cx">${esc(r.bot ? CHARACTERS[r.ch].name : r.name)}</b><span><b>${n(r.kills)}</b> tumbados</span><span><b>${n(r.maxCombo)}</b> mejor combo</span><span><b>${n(r.chapas)}</b> chapas</span></div>`).join('')}</div></div>
    <div class="acc">${host ? `${R.next ? '<button class="btn pri" data-k="sigue">Siguiente etapa</button>' : ''}<button class="btn ${R.next ? '' : 'pri'}" data-k="otra">Jugar otra vez</button>${window.__ETAPA__ ? '' : '<button class="btn" data-k="guardar">Guardar partida</button>'}<button class="btn" data-k="lobby">${window.__ETAPA__ ? 'Elegir etapa' : 'Volver a la sala'}</button>` : '<p>El anfitrión decide qué viene ahora.</p>'}</div></div></div>`;
  ui.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => ui.act(['otra', 'sigue'].includes(b.dataset.k) ? 'empezar' : b.dataset.k, b.dataset.k === 'sigue' ? R.next : R.level)));
}

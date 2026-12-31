// Marcador de la aventura: tu cabro, los compañeros, el jefe, las pistas y el final. Todo en HTML; la apariencia está en aventura.css.
import { CHARACTERS } from '../../../shared/config.js';
import { CABROS, COPAS, ENEMIGOS, etapa } from '../../../shared/aventura/motor.js';
import { cuantas } from '../../../shared/aventura/momentos.js';
import { ENCARGOS, pide } from '../../../shared/aventura/retos.js';
import { assets, face, pose, has } from '../assets.js';
import { input, tecla } from '../input.js';
import { COLOR, esc, clock } from '../comun.js';
import { ANIM } from '../lucha/anim.js';
import { finalEtapa } from '../marcador.js';
import { store } from '../net.js';

export const cara = id => { const f = (ANIM[id] ? ['cara', 'busto'] : ['busto', 'cara']).map(q => `lucha/${q}/${id}.webp`).find(has); return f ? assets.url(f) : face(id); };
const nom = id => CHARACTERS.find(c => c.id === id).name, T = k => `<kbd>${tecla(k)}</kbd>`;
const LEE = 6500; // ms que se queda cada consejo: luego deja ver los balcones
const PISTA = {
  ancha: () => `${tecla('mover') === 'A D' ? '<kbd>W A S D</kbd>' : T('mover')} te mueves también hacia el fondo y hacia ti. Dos empujones en cualquier dirección esquivan`, linea: () => `Solo das a quien está en tu misma línea. Súbete o bájate hasta la suya, y ${T('golpe')}`,
  balcon: () => 'Los abuelos tiran cubos desde el balcón. Sal del redondel. La lejía deja charco', ladron: () => 'El de la capucha te quita lo que lleves en la mano y sale corriendo. Dale antes de que se escape y lo suelta',
  coches: () => 'La franja roja es un coche que viene por ahí. Apártate hacia arriba o hacia abajo: también atropella a los malos',
  toro: () => 'Carretillas sin conductor. Cuando se pinte la franja roja, cambia de línea y deja que atropelle a los malos', ola: () => 'Las olas barren la orilla. Cuando se pinte la franja, sube a la arena seca',
  auto: () => 'Coches de choque sueltos. Mira la franja roja y quítate de en medio, o salta por encima', convoy: () => 'Abajo está la vía. Cuando suene la campana, sube al andén: el tren se lleva todo lo que pille, malos incluidos',
 carro: () => 'Carros de fruta sin freno. Cuando se pinte la franja roja, cambia de línea o salta', bafle: () => 'Torres de sonido con ruedas. Sal de la franja roja y que atropellen a los pijos', bolanieve: () => 'Bajan bolas de nieve gigantes. Sal de la franja roja cuanto antes', hielo: () => 'El suelo resbala: cuesta arrancar y pararse. Los golpes y las esquivas van como siempre',
  balonazo: () => 'Rueda un balón gigante. Sal de la franja roja y que se lleve a la barra', contenedor: () => 'La grúa pasea contenedores a ras de suelo. Sal de la franja roja', cabina: () => 'El funicular baja sin freno por la calle. Cambia de línea en cuanto veas la franja roja',
  gol: () => `Ponte detrás del balón, mirando a la portería, y ${T('golpe')}. Andando lo llevas pegado. Si un malo lo toca, lo despeja`, agua: () => `Coge las cajas con ${T('golpe')} y llévalas al borde del muelle antes de que se acabe la mecha. También puedes tirárselas a un malo`, manivela: () => `Pega a la manivela con ${T('golpe')} para subir el funicular. Que no la toquen los malos, y ojo a las macetas`,
  puesto: () => 'Que nadie llegue al puesto de fruta. El tiempo solo corre mientras no haya nadie metiendo mano', altavoces: () => 'Quédate junto al altavoz que suena hasta desenchufarlo. Entre varios se tarda menos', avalancha: () => 'Bajan dos bolas a la vez y siempre queda una franja libre. Corred a ella',
  monedaza: () => 'Ruedan monedas de dos metros. Sal de la franja roja y que aplasten a los de corbata', revisor2: () => 'El Revisor pita y pasa el expreso por tu línea. Muévete y, si se queda en medio, también se lo lleva', batidora2: () => 'Los discos y las ondas van por su línea: sube o baja. Tras el turbo se marea y ahí duele',
  dolorosa2: () => 'La cuenta sale por la franja roja: cambia de línea. Si grita «¡a escote!», todos al círculo y se queda tonta',
  mover: () => `${T('mover')} te mueves. ${T('salto')} saltas y, otra vez en el aire, doble salto`, golpe: () => `${tecla('golpe') === tecla('patada') ? `${T('golpe')} pega, y si repites encadena puños y patadas` : `${T('golpe')} puño y ${T('patada')} patada`}. Junto a un barril o un taburete, ${T('golpe')} lo coge y lo tira`,
  salto: () => `Zanjas a la vista: ${T('salto')} y otra vez en el aire. Los andamios se suben saltando desde abajo`, poder: () => `${T('poder')} especial, gasta Ki. ${T('cubre')} justo antes del golpe y se lo devuelves`, frigotron2: () => `Frigotrón lanza pescado y frío por su línea: sube o baja. Pégale cuando se quede sin aliento. Súper con ${T('super')}`, super: () => `Con el Ki lleno, ${T('super')} suelta el súper. A Don Promesas pégale cuando se quede sin aliento`,
  bombona: () => 'Las bombonas explotan. Dales antes de que se pongan rojas y revientan encima de los malos', portero: () => `El portero para los golpes de frente. Pégale por detrás, con ${T('sello')}, o cuando falle el puñetazo`,
  prensa: () => 'Espera a que caiga la prensa y pasa corriendo. Las flechas dicen hacia dónde tira la cinta', frio: () => `Si Frigotrón saca pescado, agáchate con ${T('cubre')}. Si sopla frío, salta o ponte detrás`,
  cangrejo: () => 'El cangrejo se entierra y va a por ti. Cuando tiemble la arena, apártate y dale al salir', chorro: () => 'Cuando la rejilla burbujea, viene un chorro. Súbete a él y te deja en la pérgola',
  medusa: () => 'Si la medusa se enciende, no la toques. Espera a que se apague', barca: () => `Salta a la barca y va contigo. ${T('salto')} otra vez en el aire para llegar`, gordzilla: () => `Cuando Gordzilla aspire, tírale algo y se atraganta. El coletazo se salta. Súper con ${T('super')}`,
  campanas: () => 'Suena un güiro ahí arriba. Sube por el toldo y el balcón hasta el tejado', lechugas: () => 'Alguien tirita al final del polígono. Busca las cinco lechugas: están en alto, donde hay que saltar dos veces',
  siesta: () => '¿Oyes esos ronquidos? Súbete al chorro y mira quién duerme en la pérgola', pasos: () => 'Arriba suena bachata. Con la cama elástica llegas al techo de la carpa',
  aupa2: () => `Cáele encima a un compañero con ${T('salto')} apretado y sales disparado: al caer tumbas a todo el corro`, duo: () => `Si dos sueltan el súper casi a la vez, el segundo barre la pantalla. Y si cae alguien, poneos a su lado: se levanta antes`,
  aupa: () => `Si uno se agacha con ${T('cubre')} y otro le cae encima, ¡aúpa! Así se llega a esas monedas`,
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
  doradas: () => 'Hay tres chapas doradas: una en lo alto, otra dentro de algo que se rompe y la última si cumplís el encargo sin que caiga nadie',
  megas: () => `Dos tandas de megáfonos llaman a más gente. Repartíos y rompedlos. Las ondas van por su línea: cambia o ${T('salto')}`, carga: () => `Coge los bultos con ${T('golpe')} y llévalos al cuadro del camión, o tíralos desde su misma línea. Mientras uno carga, que otro lo cubra`,
  orilla: () => 'Cuando el suelo parpadee en azul, corred hacia las casas. A los malos que se queden abajo se los lleva el agua', tablero: () => `Poneos cada uno en una baldosa dorada antes de que se cierre el marco. Bailando con ${T('burla')} vale doble`,
  remolca: () => 'Bajad a la vía, poneos detrás del vagón y andad hacia la derecha. Mientras unos empujan, que otro quite a los malos de delante', placas: () => 'Pisad todas las placas a la vez y aguantad hasta que se llenen. Son tantas como vosotros, tres como mucho',
  revisor: () => `Si el Revisor se cuelga de la barra, agáchate con ${T('cubre')}. El silbato se salta. Cánsalo en la vía y que se lo lleve el tren`,
};
// Cómo se le gana a cada malo de la calle: sale la primera vez que lo ves en tu vida, uno cada vez y sin tapar los encargos
const MALO = {
  borracho: () => 'De lejos tira la jarra; de cerca vomita y deja charco. No lo pises', barra: () => 'La barra brava ataca en grupo con el palo. Que no te rodeen: sube o baja',
  rico: () => 'El rico no pelea: llama a su coche. Sal de la franja roja y ve a por él', bombo: () => `Cuando levante la maza, ${T('salto')}: el suelo tiembla tres veces`,
  maton: () => 'Dos puñetazos y uno gordo. Cuando eche el brazo atrás, sube o baja y dale al fallar', cadena: () => 'La cadena llega lejos por su línea, y si te pegas la gira. Entra en cuanto falle',
  petardos: () => 'Sal del círculo rojo antes de que explote el petardo. La bengala va recta: cambia de línea', guardaespaldas: () => 'De frente se cubre. Rodéalo por arriba o por abajo, o pégale cuando falle la embestida',
  jefa: () => 'Carga con el bate y no sabe girar. Cambia de línea y dale mientras coge aire', cogotero: () => `Se te cuelga del cuello por la espalda. Machaca ${T('golpe')}, o que te lo quite un compañero`,
  heredero: () => 'Tira dos pelotas de golf por su línea. Cambia de línea y acércate, con cuidado del palo', pituca: () => 'Gira con el bolso y se marea sola. Apártate y dale entonces',
  esquiador: () => `Baja lanzado por su línea. Sáltalo con ${T('salto')} o quítate`, capitan: () => 'Tira dos corchos y luego espuma. Quien pisa la espuma, al suelo',
};
export class Marca {
  constructor(ui, pid, id) { this.ui = ui; this.pid = pid; this.leido = {}; this.visto = new Set(store.get('malos') || []); this.E = etapa(id); this.el = document.createElement('div'); this.el.className = 'etapa'; this.el.innerHTML = `<div class="et-gente"></div><div class="et-jefe" hidden><b class="cx"></b><i><u></u></i></div><div class="et-ch cx"><i></i><b>0</b>${this.E.oros ? '<span class="et-oro" role="img"><u></u><u></u><u></u></span>' : ''}</div><div class="et-reto" hidden><b class="cx"></b><span></span></div><div class="et-pista" role="status"></div><div class="et-ve cx" hidden>¡ADELANTE!<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M3 11h17V3l17 12-17 12v-8H3z"/></svg></div>`; ui.hudEl.append(this.el); this.q = c => this.el.querySelector(c); this.gente = ''; this.pista = ''; }
  pinta(s, mb) {
    const L = [...s.a].sort((a, b) => (b.pid === this.pid) - (a.pid === this.pid)), k = L.map(p => p.pid + p.c).join(); if (k !== this.gente) { this.gente = k; this.q('.et-gente').innerHTML = L.map(p => { const m = mb.find(q => q.pid === p.pid); return `<div class="et-p ${p.pid === this.pid ? 'et-yo' : ''}" style="--k:${COLOR[p.c]}"><img src="${cara(p.c)}" alt=""><div><b class="cx">${p.pid === this.pid || !m || m.bot ? nom(p.c).replace(/^El (?=Carr)/, "") : esc(m.name)}</b><i class="v"><s></s><u></u></i><i class="ki"><u></u></i><small></small></div></div>`; }).join(''); this.f = [...this.el.querySelectorAll('.et-p')]; }
    L.forEach((p, i) => { const e = this.f[i], v = p.hp / CABROS[p.c].vida; e.querySelector('.v u').style.width = e.querySelector('.v s').style.width = `${v * 100}%`; e.querySelector('.ki u').style.width = `${p.ki / 100}%`; e.classList.toggle('lleno', p.ki >= 10000); e.classList.toggle('mal', v < 0.25 && p.hp > 0); e.classList.toggle('ko', p.e === 'ko'); const fuera = mb.some(q => q.pid === p.pid && !q.bot && q.on === false), t = p.e === 'ko' ? (s.a.length > 1 ? `Levantadle: ${Math.ceil(p.rev / 60)}` : 'K.O.') : fuera ? 'Sin conexión: juega la máquina' : p.al ? COPAS[p.al].nombre : p.pid === this.pid && p.ki >= 10000 ? '¡Súper listo!' : ''; const q = e.querySelector('small'); if (q.textContent !== t) q.textContent = t; });
    const c = this.q('.et-ch b'); if (c.textContent !== `${s.ch}`) { c.textContent = s.ch; const h = c.parentNode; h.classList.remove('go'); void h.offsetWidth; h.classList.add('go'); }
    if (this.E.oros && s.oro !== this.oro) { this.oro = s.oro; const o = this.q('.et-oro'), n = cuantas(s); o.setAttribute('aria-label', `Chapas doradas: ${n} de 3`); [...o.children].forEach((u, i) => u.classList.toggle('on', i < n)); }
    const B = s.en.find(e => ENEMIGOS[e.k].jefe), J = this.q('.et-jefe'); J.hidden = !B; if (B) { J.querySelector('b').textContent = ENEMIGOS[B.k].nombre; J.querySelector('u').style.width = `${Math.max(0, B.hp / B.mx * 100)}%`; J.classList.toggle('blando', B.e === 'cansado' || B.e === 'mareo'); }
    const Z = s.zo >= 0 && this.E.zonas[s.zo], R = this.q('.et-reto'), on = !!(Z?.reto && s.ze < 0); R.hidden = !on; if (on) { const N = pide(s, Z), v = Math.min(N, s.rt), k = `${s.zo}/${N}/${v}`; if (k !== this.reto) { this.reto = k; R.querySelector('b').textContent = `${ENCARGOS[Z.reto.k].txt} ${v}/${N}`; R.querySelector('span').innerHTML = Array.from({ length: N }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join(''); R.classList.remove('go'); void R.offsetWidth; R.classList.add('go'); } }
    if (this.va) this.ve(true); const yo = s.a.find(p => p.pid === this.pid), t = yo && s.zo < 0 && !s.pausa && s.fase === 'juega' && this.E.carteles.find(q => (s.a.length > 1 || !['aupa2', 'duo'].includes(q.t)) && Math.abs(q.x - yo.x / 100) < 230 && !(q.t === this.E.sec?.k && yo.y > 14000) && !(this.E.sec && Math.abs(this.E.sec.x - yo.x / 100) < 260 && Math.abs(this.E.sec.y - yo.y / 100) < 70)), h = t && !this.ui.pend && performance.now() > Math.max(this.ui.bigFin || 0, this.ui.tapa || 0) && (this.leido[t.t] ??= performance.now()) > performance.now() - LEE ? PISTA[t.t]() : !t && !on && !B && s.fase === 'juega' && !s.pausa && this.malo > performance.now() ? this.maloTxt : ''; /* el consejo espera a que se vayan el rótulo grande y el retrato del súper */ if (h !== this.pista) { this.pista = h; const e = this.q('.et-pista'); if (h) e.innerHTML = h; e.classList.toggle('on', !!h); }
  }
  conoce(k, s) {
    const n = performance.now(); if (!MALO[k] || this.visto.has(k) || this.pista || this.malo > n - 2500 || s.fase !== 'juega' || Math.max(this.ui.bigFin || 0, this.ui.tapa || 0) > n || s.zo >= 0 && this.E.zonas[s.zo].reto && s.ze < 0 || s.en.some(e => ENEMIGOS[e.k].jefe)) return;
    this.visto.add(k); store.set('malos', [...this.visto]); this.malo = n + 5000; this.maloTxt = `<b>${ENEMIGOS[k].nombre}.</b> ${MALO[k]()}`;
  }
  ve(on) { this.va = on; this.q('.et-ve').hidden = !on || (this.ui.tapa || 0) > performance.now(); } // detrás del retrato del súper, no encima
  quita() { this.el.remove(); }
}
// Pantalla final de la etapa
export function finEtapa(ui, R, host) {
  ui.top.innerHTML = finalEtapa(R, etapa(R.level), clock(R.time), host);
  ui.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => ui.act(['otra', 'sigue'].includes(b.dataset.k) ? 'empezar' : b.dataset.k, b.dataset.k === 'sigue' ? R.next : R.level)));
}

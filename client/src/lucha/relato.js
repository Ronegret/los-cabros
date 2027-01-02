// El modo historia y Aguante en pantalla: las viñetas entre pelea y pelea, la presentación del rival y el final.
import { CHARACTERS } from '../../../shared/config.js';
import { MODES } from '../../../shared/modes.js';
import { debe, PELEAS } from '../../../shared/lucha/historia.js';
import { cuenta, cierra } from '../aventura/vinetas.js';
import { presenta } from '../lobby.js';
import { COLOR, esc } from '../comun.js';
import { assets, has } from '../assets.js';
import { sfx } from '../audio.js';
import { input } from '../input.js';
import { store } from '../net.js';
import { DICE, PARADA, DUENA } from './guion.js';

const nom = id => CHARACTERS.find(c => c.id === id).name, D = c => `duelo/${c}`, eur = n => `${n.toLocaleString('es-ES', { useGrouping: 'always' })} €`;
const JEFA = 'bosses/dolorosa', VS = 2300;
// Lo guardado en este navegador: por dónde va cada cabro y con qué dificultad lo ha acabado
export const guardado = () => store.get('historia') || {};
export const llega = (id, nivel) => { const g = guardado()[id]; return g && g.i > 0 && g.n === nivel ? g.i : 0; };
function guarda(id, d) { const G = guardado(); G[id] = { ...G[id], ...d }; store.set('historia', G); }
export const deCero = id => guarda(id, { i: 0 });
export const marca = () => store.get('aguante') || { n: 0 };

// Las viñetas que tocan antes de la pelea t.i
export function escenas(t) {
  const yo = t.c, r = t.r, Y = DICE[yo], R = DICE[r], L = [], de = 'duelo';
  if (t.paso === 'pierde') return [[de, t.l, `Esta la pagas tú. Ya debes ${eur(debe(t.i, t.pierde))}`, [[D(r), 'victoria:1', 70, 74, 1, t.jefe ? 'deuda' : ''], [D(yo), 'tirado', 30, 74]], [t.jefe ? 'Te conozco demasiado bien.' : '¿Otra ronda o te rindes?', 48, 0, 0]]];
  if (t.i === 0) L.push([de, 'bar', 'La última en el bar de siempre.', [[D('charles' === yo ? 'sammy' : 'charles'), 'trago:2', 22, 60], [D(yo), 'burla:2', 50, 70], [D('rodrigo' === yo ? 'isa' : 'rodrigo'), 'baile:1', 80, 62, 1]], ['¡La última y nos vamos!', 40, 4, 1]], ['torre', 'banco', 'Y llegó La Dolorosa con la cuenta.', [[JEFA, 'quieto', 72, 92]], ['8.888 €. Cada cabro que tumbes, un pico menos.', 32]], [de, 'bar', '', [[D(yo), 'reposo', 70, 88, 1]], [Y.quiere, 32]]);
  else if (t.paso === 'gana') L.push([de, t.la, `Quedan ${eur(debe(t.i, t.pierde))}`, [[D(t.antes), 'tirado', 66, 78, 1], [D(yo), 'victoria:2', 26, 74]], [DICE[t.antes].cae, 60, 0, 0]]);
  if (t.i === 4) L.push(['torre', 'hall', DUENA.media[0], [[JEFA, 'quieto', 72, 92]], [DUENA.media[1], 32]]);
  if (t.jefe) L.push(['torre', 'atico', DUENA.jefe[0], [[JEFA, 'quieto', 72, 92]], [DUENA.jefe[1], 32]], [de, t.l, `${PARADA[t.l]} Y ahí está: tu deuda.`, [[D(yo), 'reposo', 25, 70], [D(yo), 'burla:3', 74, 92, 1, 'deuda']], ['Soy todo lo que no has pagado.', 30, 0, 1]]);
  else if (t.rival) L.push([de, t.l, PARADA[t.l], [[D(r), 'burla:2', 72, 84, 1]], [R.pique, 32]], [de, t.l, '', [[D(yo), 'burla:2', 28, 84]], [Y.pique, 60]]);
  else L.push([de, t.l, PARADA[t.l], [[D(yo), 'reposo', 24, 72], [D(r), 'burla:2', 74, 76, 1]], [R.reta, 40, 0, 1]]);
  return L;
}
const ultimo = (id, pierde) => [
  ['torre', 'atico', '', [[JEFA, 'golpeado', 72, 90]], [pierde ? 'Cuenta a cero. Las rondas extra, sí.' : 'Ni una ronda perdida. Invita la casa.', 32]],
  ['duelo', 'isla', DICE[id].fin[1], [[D(id), 'victoria:2', 68, 88]], [DICE[id].fin[0], 32]],
  ['duelo', 'bar', 'Al día siguiente, en el bar de siempre…', [[D(id === 'charles' ? 'isa' : 'charles'), 'baile:1', 20, 44], [D(id), 'burla:2', 50, 54], [D(id === 'rodrigo' ? 'sammy' : 'rodrigo'), 'trago:2', 82, 45, 1]], null, '', 'EL QUE PIERDE, PAGA']];

export class Relato {
  constructor(ui, red, sala) { this.ui = ui; this.red = red; this.sala = sala; this.visto = ''; }
  // t: estado del modo (shared/lucha/historia.js). pinta(): dice si la pelea ya está en pantalla
  async pon(t, r, yo) {
    this.t = t; const H = t.tipo === 'historia', red = this.red, clave = `${t.j}${t.x}`; this.etiqueta(t);
    if (H) { if (t.fin) guarda(t.c, { i: 0, hecho: Math.max(guardado()[t.c]?.hecho || 0, r.botLevel) }); else if (t.i || guardado()[t.c]) guarda(t.c, { i: t.i, n: r.botLevel }); }
    if (!t.x || t.fin || this.visto === clave) return; this.visto = clave; const vale = () => this.visto === clave && !this.cerrado && red.room?.state !== 'lobby';
    if (H) { const mal = t.paso === 'pierde'; await cuenta('', { L: escenas(t), botones: mal ? ['Otra ronda', 'Otra ronda'] : ['Saltar', 'A pelear'] }); } if (!vale()) return;
    for (let n = 0; n < 300 && !this.lista?.(); n++) { await new Promise(s => setTimeout(s, 60)); if (!vale()) return; }
    presenta(this.ui, this.sala(), 'historia', this.rotulo(t), VS, t.l); sfx('hyper'); let ms = VS; while (ms > 0) { await new Promise(s => setTimeout(s, 100)); if (!vale()) return; if (!this.ui.paused) ms -= 100; }
    red.emit('in', 'S');
  }
  rotulo(t) { const l = MODES.lucha.stages.find(e => e.id === t.l).name; return t.tipo === 'historia' ? t.jefe ? `La última ronda. ${l}` : `Pelea ${t.i + 1} de ${PELEAS}. ${l}` : `Rival ${t.i + 1}. ${l}`; }
  etiqueta(t) { const H = this.ui.hudEl; H.querySelector('.ronda-t')?.remove(); if (t.fin) return; const e = document.createElement('p'); e.className = 'ronda-t relato'; e.textContent = t.tipo === 'historia' ? `Pelea ${t.i + 1} de ${PELEAS}. Debes ${eur(debe(t.i, t.pierde))}` : `Aguante: ${t.i} ${t.i === 1 ? 'tumbado' : 'tumbados'}. Récord: ${marca().n}`; H.append(e); }
  quita() { this.cerrado = true; cierra(); }
}
export const desenlace = R => cuenta('', { L: ultimo(CHARACTERS[R.rows.find(q => q.pid === R.winner).ch].id, R.perdidas), botones: ['Saltar', 'Terminar'] });

// La torre: a quién has tumbado ya y quién viene. Los que faltan salen en sombra
export function torre(de, i) { return `<ol class="torre" aria-label="Peleas">${de.map((c, k) => { const jefe = k === de.length - 1; return `<li class="${k < i ? 'cae' : k === i ? 'toca' : 'falta'}${jefe ? ' deuda' : ''}" style="--c:${COLOR[c]}"><img src="${assets.url(`lucha/cara/${c}.webp`)}" alt="${k > i ? 'Rival por descubrir' : jefe ? 'Tu Deuda' : nom(c)}"></li>`; }).join('')}</ol>`; }

// Final de los dos modos: el retrato, lo que has hecho y qué más se puede hacer
export function finalRelato(R, marco) {
  const m = R.rows.find(q => q.pid !== undefined && !q.bot) || R.rows[0], id = CHARACTERS[m.ch].id, H = R.tipo === 'historia', G = guardado(), faltan = CHARACTERS.length - Object.values(G).filter(g => g.hecho).length, antes = marca().n, rec = !H && R.ganadas > antes; if (rec) store.set('aguante', { n: R.ganadas, c: id });
  const f = [`lucha/cara/${id}-gana.webp`, `sala/${id}.webp`].find(has), min = Math.max(1, Math.round(R.time / 60)), linea = (n, t, eu) => ({ cara: assets.url(`lucha/cara/${id}.webp`), nombre: n, txt: t, eu, color: COLOR[id] });
  return marco({ color: COLOR[id], clase: 'relato', izq: `<h1>${H ? '¡Cuenta saldada!' : rec ? '¡Récord!' : 'Hasta aquí'}</h1><img class="pj${f?.startsWith('lucha') ? ' busto' : ''}" src="${assets.url(f)}" alt=""><div class="placa"><p>${H ? `${nom(id)} ha acabado su historia${faltan ? `. ${faltan === 1 ? 'Queda 1' : `Quedan ${faltan}`} por contar` : '. ¡Las tienes todas!'}` : `${R.ganadas} ${R.ganadas === 1 ? 'rival tumbado' : 'rivales tumbados'} con una sola vida${rec ? '' : `. Tu récord: ${antes}`}`}</p></div>`,
    donde: `${H ? 'Modo historia' : 'Aguante'}. ${min} ${min === 1 ? 'minuto' : 'minutos'}.`, filas: [linea(H ? 'Rivales tumbados' : 'Has tumbado a', String(R.ganadas), ''), linea('Mejor combo', `${m.maxCombo} golpes`, ''), ...(H ? [linea('Rondas repetidas', String(R.perdidas), `${R.cuenta} €`)] : [])], total: H ? R.cuenta : 0, sello: H ? R.cuenta ? 'PAGADO' : 'INVITA LA CASA' : '',
    botones: `<button class="btn pri gor" data-k="${H ? 'otrocabro' : 'otra'}">${H ? 'Otra historia' : 'Otra vez'}</button><button class="btn" data-k="modalidad">Otro juego</button>` });
}

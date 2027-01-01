// Qué hace cada botón: hoja completa en la pausa y recordatorio corto al empezar a pelear. También la pantalla completa del móvil.
import { input, tecla, alCambiar } from './input.js';
import { pad } from './mandos.js';
import { GUIA } from './gestos.js';
import { store } from './net.js';

const NOMBRE = { teclado: 'Teclado', mando: 'Mando', tactil: 'Móvil' };
const LUCHA = [['mover', 'Moverse. Hacia atrás te cubres de pie. Un toque adelante justo antes de un golpe lo para y deja vendido al rival'], ['salto', 'Saltar. Otra vez en el aire: doble salto. También desde la pared y después de acertar un golpe'], ['golpe', 'Puños. Repite para encadenar. Arriba lanza, abajo pega agachado y pegado al rival agarra. Encima de un objeto lo coges, y otra vez lo tiras (con arriba, por alto)'], ['patada', 'Patadas. Se mezclan con los puños. Arriba, alta; abajo, a los tobillos; en el aire y abajo, en picado'], ['sello', 'Golpe único: cabezazo. Con adelante, a dos pies; con atrás, a dos manos. Si te están pegando y tienes media barra de Ki, te los quitas de encima'], ['poder', 'Especial. Cambia con adelante, con atrás y en el aire. Al ganar el combate, es el CABROTITI'], ['esquiva', 'Correr: mantén adelante. Justo después de acertar un golpe, persigues al rival y sigues el combo. Corriendo, puño da con el hombro y patada se desliza. Con abajo, rodar. Hacia atrás, esquivar'], ['super', 'Súper, con el Ki lleno'], ['trago', 'Echar un trago, una vez por ronda'], ['cubre', 'Agacharse y cubrirse. Los golpes de arriba se paran de pie y los bajos, agachado'], ['burla', 'Burlarse: da Ki, pero te quedas vendido']];
const BRONCA = [['mover', 'Moverse. Si sigues, corres'], ['salto', 'Saltar. Otra vez en el aire: doble salto. Contra la pared, rebotas'], ['golpe', 'Puños. Arriba, abajo y en el aire cambian. Encima de un objeto lo coges, y otra vez lo tiras'], ['patada', 'Patadas. Se mezclan con los puños'], ['sello', 'Golpe único: el que más lejos manda. Mantén para cargarlo. Con un lado, a dos pies; con abajo, a dos manos'], ['poder', 'Especial. Con un lado cambia y con arriba te sube: úsalo para volver al tejado'], ['esquiva', 'Cubrirse. Justo antes del golpe, lo paras y el rival se queda vendido. Cubierto y Puño: agarrar, y lanzas hacia donde apuntes. Con un lado, rodar; en el aire, esquivar. Al caer despedido, te levantas al momento'], ['super', 'Súper, con el Ki lleno'], ['trago', 'Echar un trago: baja tu cuenta'], ['cubre', 'Agacharse, o bajar de una tabla'], ['burla', 'Burlarse: da Ki, pero te quedas vendido']];
const ETAPA = LUCHA.map(([k, t]) => [k, { mover: 'Moverse', golpe: 'Puños. Repite para encadenar. Arriba lanza, abajo pega agachado y pegado al rival agarra', poder: 'Especial. Cambia con adelante, con atrás y en el aire', trago: 'Echar un trago. Se recupera en cada bandera', cubre: 'Agacharse y cubrirse. Justo antes del golpe, lo devuelves. Con salto, bajar de una plataforma' }[k] || t]);
const BARRIL = [['mover', 'Moverse por los pasillos: arriba, abajo y a los lados'], ['golpe', 'Dejar un barril. Explota en cruz a los dos segundos y medio: ponlo y aléjate'], ['salto', 'También deja un barril']];
const CHAPA = [['mover', 'Mover tu mazo por tu lado de la mesa. Arriba siempre es hacia el centro'], ['golpe', 'Empujón: sales disparado a por la chapa y le das más fuerte'], ['salto', 'También da el empujón']];
const PARCHIS = [['salto', 'Tirar el dado, o confirmar la ficha o el rival elegido'], ['mover', 'Cambiar de ficha o de rival. Con el ratón, pulsa directamente encima'], ['poder', 'Preparar tu ataque cuando esté cargado, antes de tirar']];
const REGLAS = '<p class="pc-reglas">Da la vuelta y mete tus dos fichas en la barra antes que nadie. Si caes encima de un rival, vuelve a su casa y tú tiras otra vez. Con un 6 también repites. De casa se sale con un 5 o un 6, o con cualquier número si no te queda ninguna en juego. En los taburetes y en las salidas nadie te come.</p>';
const filas = modo => { if (modo === 'chapas') return CHAPA; if (modo === 'parchis') return PARCHIS; if (modo === 'barriles') return BARRIL; if (modo === 'etapas') return ETAPA; if (input.bronca) return BRONCA; if (modo === 'duelo' && input.sinColega) return input.parejas ? [['compa', 'Compañero. Un toque: entra, pega y se va. Mantenerlo: le das el relevo, y mientras descansas recuperas parte de la vida. Tras acertar un golpe, alarga el combo'], ...LUCHA.map(([k, t]) => (k === 'trago' ? ['cubre', `${tecla('poder')} estando agachado: echar un trago, una vez por cabro`] : [k, t]))] : LUCHA; const V = modo !== 'aventura'; return [
  ['mover', 'Moverse'], ['salto', 'Saltar. Otra vez en el aire: doble salto; sigue pulsando para volar'], ['golpe', V ? 'Golpear' : 'Golpear o disparar'],
  ['poder', V ? 'Golpe especial. Mantén para cargarlo y suelta' : 'Especial, gasta Ki. Mantén para cargarlo y suelta'], ['esquiva', 'Esquivar'],
  ...(V ? [['super', 'Súper, con el Ki lleno'], ['trago', 'Echar un trago: cada cabro tiene el suyo']] : []),
  ['cubre', modo === 'duelo' ? 'Cubrirse mientras lo mantienes' : 'Bajar de una plataforma'], ...(modo === 'duelo' ? [['colega', 'Llamar a tu compañero: entra, pega y se va. Tarda en volver']] : []), ['burla', V ? 'Burlarse: da Ki, pero te quedas vendido' : 'Burlarse'], ...(modo === 'duelo' ? [] : [['apunta', 'Apuntar hacia arriba'], ['arma', 'Cambiar de arma']])]; };
export function ayuda(modo, c) {
  const ver = ['teclado', 'mando', 'tactil'].filter(q => q === c || q === input.control || (q === 'mando' && pad.hay) || (q === 'teclado' && !matchMedia('(pointer: coarse)').matches) || q === 'mando');
  return `${modo === 'parchis' ? REGLAS : ''}<div class="pestanas">${ver.map(q => `<button class="btn min" data-k="ver-${q}" aria-pressed="${q === c}">${NOMBRE[q]}</button>`).join('')}</div>
    <div class="teclas">${c === 'tactil' && modo === 'chapas' ? '<kbd>Palanca</kbd><span>Mover tu mazo por tu lado de la mesa</span><kbd>Empujón</kbd><span>Sales disparado a por la chapa y le das más fuerte</span>' : c === 'tactil' && modo === 'parchis' ? '<kbd>Tirar</kbd><span>Lanzar el dado. Después toca la ficha que quieras mover</span><kbd>Ataque</kbd><span>Cuando esté cargado, púlsalo antes de tirar y toca a un rival</span>' : c === 'tactil' && modo === 'barriles' ? '<kbd>Palanca</kbd><span>Moverse por los pasillos</span><kbd>Barril</kbd><span>Dejar un barril. Explota en cruz: ponlo y aléjate</span>' : c === 'tactil' && (input.sinColega || modo === 'etapas') ? GUIA(modo === 'etapas' ? modo : input.bronca ? 'arena' : 'duelo', input.parejas).map(([k, t]) => `<kbd>${k}</kbd><span>${t}</span>`).join('') : filas(modo).filter(([k]) => !(c === 'tactil' && k === 'cubre' && !['duelo', 'etapas'].includes(modo))).map(([k, t]) => `<kbd>${tecla(k, c)}</kbd><span>${t}</span>`).join('')}${c === 'tactil' && !input.sinColega && !['duelo', 'etapas', 'parchis'].includes(modo) ? '<kbd>Palanca abajo</kbd><span>Bajar de una plataforma</span>' : ''}</div>`;
}

// Las dos primeras peleas con cada control se recuerdan los botones durante la cuenta atrás
const nom = q => q.split('+').map(k => tecla(k)).join(' + ');
export function chuleta(ui) {
  if (!ui.versus || ['etapas', 'barriles', 'chapas', 'parchis'].includes(ui.mode) || input.control === 'tactil') return; const k = `visto-${input.control}`, n = store.get(k) || 0; if (n >= 2) return; store.set(k, n + 1);
  const d = document.createElement('div'); d.className = 'chuleta'; d.innerHTML = (input.sinColega ? [['mover', 'Mover'], ['salto', 'Saltar'], ['golpe', 'Puño'], ['patada', 'Patada'], ['poder', 'Especial'], ...(input.bronca ? [['esquiva', 'Cubrirse']] : []), ['super', 'Súper'], ...(input.parejas ? [['compa', 'Compañero']] : [])] : [['mover', 'Mover'], ['salto', 'Saltar'], ...(input.sinColega ? [['golpe', 'Puño'], ['patada', 'Patada'], ['sello', 'Golpe único'], ['poder', 'Especial'], ['esquiva', 'Correr'], ['cubre+esquiva', 'Rodar']] : [['golpe', 'Golpe'], ['poder', 'Especial'], ['esquiva', 'Esquivar']]), ...(input.parejas ? [['compa', 'Compañero (mantener: relevo)']] : []), ['super', 'Súper'], ...(input.parejas ? [] : [['trago', 'Trago']]), ...(ui.mode === 'duelo' ? [['cubre', input.sinColega ? 'Agacharse' : 'Cubrirse'], ...(input.sinColega ? [] : [['colega', 'Compañero']])] : [])]).map(([q, t]) => `<span><kbd data-ctl="${q}">${nom(q)}</kbd>${t}</span>`).join('');
  ui.hudEl.append(d); setTimeout(() => d.remove(), 9000);
}
alCambiar(() => { for (const k of document.querySelectorAll('.chuleta [data-ctl]')) k.textContent = nom(k.dataset.ctl); });

// ---------- Pantalla completa y giro ----------
const raiz = document.documentElement;
export const puedeLlenar = () => !!raiz.requestFullscreen && document.fullscreenEnabled && !document.fullscreenElement;
export async function llena(gira) {
  try { await raiz.requestFullscreen({ navigationUI: 'hide' }); } catch { return false; }
  if (gira) try { await screen.orientation.lock('landscape'); } catch { return false; }
  return true;
}
// En el móvil se llena la pantalla al elegir modo o empezar. Si alguien sale a propósito no se insiste
let salio = false; document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) salio = true; });
export const llenaMovil = () => { if (!salio && input.control === 'tactil' && !window.__DEMO__ && puedeLlenar() && Math.min(screen.width, screen.height) < 600) llena(); };
export function giraMovil(ui) {
  if (!ui.versus || ui.mode === 'chapas' || ui.mode === 'parchis' || input.control !== 'tactil' || innerWidth > innerHeight || ui.girado) return; ui.girado = true;
  const d = document.createElement('div'); d.className = 'gira'; d.innerHTML = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="17" width="38" height="21" rx="4"/><path d="M14 10q10-7 20 0M34 4v6h-6"/></svg><span>Con el móvil tumbado se ve más grande</span>${puedeLlenar() && screen.orientation?.lock ? '<button class="btn min pri">Tumbar</button>' : ''}`;
  d.querySelector('button')?.addEventListener('click', async () => { d.remove(); if (!await llena(true)) ui.note('Gira el móvil con la rotación automática activada.', 1); }); ui.hudEl.append(d); setTimeout(() => d.remove(), 8800);
}

// La pantalla no se apaga a mitad de pelea
let vela = null;
export async function despierta(si) { try { if (si && !vela) { vela = await navigator.wakeLock?.request('screen'); vela?.addEventListener('release', () => { vela = null; }); } else if (!si) { await vela?.release(); vela = null; } } catch { vela = null; } }

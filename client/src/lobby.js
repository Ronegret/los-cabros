// Lobby del grupo. Una sola decisión por pantalla: cabro, quién juega, a qué y dónde. Todo lo demás va en una hoja que se abre con los tres puntos o tocando a un cabro.
// Aquí solo va la estructura; toda la apariencia está en lobby.css.
import { abiertas, estrellas, jugables } from '../../shared/aventura/sala.js';
import { NIVELES } from '../../shared/aventura/dificultad.js';
import { PELEA } from '../../shared/pelea/index.js';
import { INICIALES } from '../../shared/aventura/cabros.js';
import { CHARACTERS, MAX_PLAYERS } from '../../shared/config.js';
import { MODES, MENU } from '../../shared/modes.js';
import { LISTOS } from '../../shared/lucha/golpes.js';
import { bandos } from '../../shared/lucha/red.js';
import { camino, debe } from '../../shared/lucha/historia.js';
import { llega, guardado, marca, torre, deCero } from './lucha/relato.js';
import { LEVELS, levelIndex } from '../../shared/levels.js';
import { assets, face, pose, titulo, has } from './assets.js';
import { sfx, sound, toggleSound } from './audio.js';
import { COLOR, esc, I } from './comun.js';
import { store } from './net.js';
import { elige, celebra, toque, refresca, hueco as eligiendo } from './elige.js';

const CARTEL = {
  bronca: { who: [['rodrigo', '-golpe'], ['jano', ''], ['charles', '-golpe']], tag: 'Todos contra todos', mas: 'Hasta cinco. Quien más debe, más lejos vuela' },
  lucha: { who: [['rodrigo', ''], ['charles', '']], tag: 'Uno contra uno', mas: 'Poderes, combos y remate final. Al mejor de tres' },
  etapas: { who: [['migue', ''], ['rodrigo', ''], ['polonio', ''], ['charles', ''], ['vegano', '']], tag: 'Todos juntos', mas: 'Un barrio tras otro, con sus jefes y cabros por encontrar' },
  barriles: { who: [['isa', ''], ['rodrigo', ''], ['sammy', '']], tag: 'De uno a cinco', mas: 'Pon el barril, corre y levanta al que caiga' },
  burbujas: { who: [['tono', ''], ['charles', '-golpe'], ['isa', '']], tag: 'De uno a cinco', mas: 'Encierra a los malos en pompas y reviéntalos de golpe' },
  chapas: { who: [['charles', ''], ['isa', ''], ['luis', '']], tag: 'Air hockey', mas: 'De dos a cinco. La chapa corre más a cada golpe' },
  parchis: { who: [['luis', ''], ['rodrigo', ''], ['jano', '']], tag: 'De dos a cinco', mas: 'Un dado de diez caras: cómete al de delante y lanza tu ataque' },
};
const TITULO = { burbujas: 'burbujas', barriles: 'barriles', chapas: 'chapas', parchis: 'parchis', bronca: 'arena', lucha: 'duelo', etapas: 'aventura' };
export const retrato = id => { const f = ['busto', 'cara'].map(q => `lucha/${q}/${id}.webp`).find(has); return f ? assets.url(f) : face(id); };
// Cabro de cuerpo entero en cómic (arte/sala.py). p: '', '-golpe' o '-gana', si existe
const cuerpo = (id, p = '') => { const f = [`sala/${id}${p}.webp`, `sala/${id}.webp`].find(has); return f ? assets.url(f) : pose(id, 'idle'); };
// El cartel enseña el escenario elegido si tiene dibujo propio (sala/lugar-<id>.webp)
const foto = id => [`lucha/${id}/arena.webp`, `lucha/${id}/mini.webp`].find(has); // arena.webp: la foto de la arena donde el duelo ya usa ese nombre de sitio
const vista = (modo, id) => assets.url([modo === 'chapas' || modo === 'parchis' ? `sala/lugar-${modo}-${id}.webp` : modo === 'burbujas' ? `sala/lugar-p-${id}.webp` : modo === 'barriles' ? `sala/lugar-b-${id}.webp` : modo === 'bronca' ? id !== 'azotea' && foto(id) : modo === 'etapas' ? `sala/lugar-etapa-${id}.webp` : `sala/lugar-${id}.webp`].find(q => q && has(q)) || `sala/cartel-${modo === 'parejas' ? 'lucha' : modo}.webp`);
const chica = (modo, id) => { const f = modo === 'bronca' ? foto(id) : modo === 'barriles' ? `barriles/mini-${id}.webp` : `lucha/${id}/mini.webp`; return !['etapas', 'chapas', 'burbujas', 'parchis'].includes(modo) && f && has(f) ? assets.url(f) : vista(modo, id); };
const liso = (modo, id) => { const f = `sala/lugar-etapa-${id}-liso.webp`; return modo === 'etapas' && has(f) ? assets.url(f) : vista(modo, id); };
const MAS = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12v76M12 50h76" stroke="currentColor" stroke-width="22" stroke-linecap="round"/></svg>';
const FLE = d => `<svg viewBox="0 0 20 30" aria-hidden="true"><path d="${d < 0 ? 'M15 4 5 15l10 11' : 'M5 4l10 11L5 26'}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const OK = '<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M4 16 13 25 30 5" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PUNTOS = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.6"/><circle cx="12" cy="12" r="2.6"/><circle cx="19" cy="12" r="2.6"/></svg>';
const LAPIZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>';
const COR = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M5 39 2 10l16 12L30 4l12 18 16-12-3 29z" fill="currentColor"/></svg>';
const col = m => COLOR[CHARACTERS[m.ch].id], nom = m => esc(m.mote || (m.bot ? CHARACTERS[m.ch].name : m.name));
const rot = (id, txt, c = '') => `<h1 class="rot ${c}" aria-label="${txt}">${titulo(id) ? `<img src="${titulo(id)}" alt="">` : txt}</h1>`;

const atras = (d, txt) => `<button class="redondo ei" ${d} data-foco="atras" aria-label="${txt}">${FLE(-1)}</button>`;
const puntos = '<button class="redondo ed" data-hoja="ops" data-foco="ops" aria-label="Opciones">' + PUNTOS + '</button>';

export function lobby(ui, r, pid, local) {
  const me = r.members.find(m => m.pid === pid); if (!me) return;
  // Con el dedo puesto no se cambia nada: si el botón desaparece a mitad de la pulsación, el móvil la pierde
  if (ui.view === 'lobby' && performance.now() - (ui.dedo || -1e9) < 1200) { ui.r = r; ui.pend = () => lobby(ui, ui.r, pid, local); return; }
  dedos(ui);
  const entra = ui.view !== 'lobby'; if (entra) { ui.layer(); ui.game(false); ui.vistos = new Set(); ui.listos = new Set(); ui.frases = {}; ui.hoja = null; ui.fase = false; ui.eligiendo = !ui.elegido && r.step === 'grupo'; }
  ui.view = 'lobby'; ui.r = r; ui.pid = pid; const host = r.host === pid, vota = r.step === 'modo' && (host || me.ready), solo = r.members.filter(m => !m.bot).length === 1; if (vota) { ui.eligiendo = false; ui.elegido = true; if (ui.tras) { ui.tras = false; ui.fase = true; } } else ui.fase = false; if (!host) ui.fase = false;
  ui.stage[r.mode] ??= MODES[r.mode].versus || MODES[r.mode].etapas ? MODES[r.mode].stages[0].id : LEVELS[r.progress.unlocked].id;
  const html = vota ? (ui.fase ? r.mode === 'lucha' && ui.formas ? formas(ui, r, local) : fase(ui, r, local, me) : modo(ui, r, me, host, solo, local)) : ui.eligiendo ? eligiendo : grupo(ui, r, me, host, local);
  if (entra || ui.htmlSala !== html) {
    const f = document.activeElement?.dataset?.foco; const ya = ui.q('.sala.modo'); ui.scr.innerHTML = html; ui.htmlSala = html;
    const M = ui.q('.sala.modo'); if (M) { if (!ya) { M.classList.add('entra'); ui.crecido = null; } const c = ui.crecido && M.querySelector(`.cartel.m-${ui.crecido}`); if (c) { M.querySelector('.cartel.va')?.classList.remove('va'); c.classList.add('va'); } } // los carteles entran una vez; al votar alguien no vuelven a moverse
    if (f && f !== 'atras') ui.q(`[data-foco="${f}"]`)?.focus({ preventScroll: true });
    ui.vistos = new Set(r.members.map(m => m.pid)); ui.listos = new Set(r.members.filter(m => m.ready).map(m => m.pid));
  }
  if (ui.eligiendo && !vota) elige(ui, r, me, local, host, { sitio, OK, titulo: titulo('elige-tu-cabro') });
  for (const k in ui.frases) bocadillo(ui, +k); if (!local) { miradas(ui); avisa(ui, ui.eligiendo && !vota ? ui.para ? null : me.ch : null); }
  const otra = () => lobby(ui, ui.r, pid, local), abre = h => { ui.hoja = h; hoja(ui, r, me, host, local, toca); };
  const mueve = n => { const L = lugares(r, r.mode); ui.stage[r.mode] = L[(L.findIndex(q => q.id === ui.stage[r.mode]) + n + L.length) % L.length].id; otra(); };
  // Quien elige el rival desde la misma pantalla (alLado) sigue como si hubiera elegido el suyo
  const hecho = () => { const primera = !ui.elegido, para = ui.alLado ? null : ui.para; ui.elegido = true; ui.eligiendo = false; ui.para = null; ui.alLado = false; if (local && !para && (primera || ui.r.step === 'grupo' && !ui.rivales)) ui.act('step', 'modo'); else { if (!local && !host && !para) ui.act('ready', true); otra(); } }; // quien entra con invitación ya está listo al elegir cabro
  // Lo mismo sirve para la pantalla y para la hoja de opciones
  function toca(b) {
    const d = b.dataset, a = d.a, cierra = () => { ui.hoja = null; ui.layer(); };
    if (d.hoja) abre(d.hoja);
    else if (d.ch) { const q = toque(ui, b); if (q === 'elige') ui.act('char', ui.para ? { ch: +d.ch, pid: ui.para } : +d.ch); else if (q === 'hecho') celebra(ui, hecho); }
    else if (d.lado) { const x = ui.r.members.find(m => m.pid !== pid); if (d.lado === 'yo') ui.para = null; else if (x) ui.para = x.pid; else { ui.act('bot'); return; } ui.alLado = !!ui.para; otra(); }
    else if (d.abre !== undefined) { cierra(); ui.alLado = false; ui.para = +d.abre && +d.abre !== pid ? +d.abre : null; ui.eligiendo = true; otra(); }
    else if (d.voto) { sfx('puno', 1, .7); if (host) { ui.fase = true; ui.formas = d.voto === 'lucha'; if (!local) ui.r = { ...ui.r, mode: d.voto }; ui.act(local ? 'vote' : 'mode', d.voto); if (!local || r.votes[pid] === d.voto) otra(); } else { ui.act('vote', d.voto); ui.note(`Has propuesto ${MODES[d.voto].name}. Lo abre ${ui.r.members.find(m => m.pid === ui.r.host)?.name}.`, 1); } } // quien manda entra al juego que toca; los demás lo proponen
    else if (d.mapa) mueve(+d.mapa);
    else if (d.lugar) { const L = lugares(r, r.mode).filter(q => q.id !== ui.stage[r.mode]); cierra(); ui.stage[r.mode] = d.lugar === 'azar' ? L[Math.floor(Math.random() * L.length)].id : d.lugar; otra(); }
    else if (d.cuantos) ui.act('plazas', { n: +d.cuantos, maquina: local || ui.r.huecos }); else if (d.hueco) ui.act('plazas', { n: Math.max(ui.r.plazas || 0, ui.r.members.length, 2), maquina: d.hueco === 'si' }); else if (d.rival) { if ((d.rival === 'maquina') !== local) ui.act('rival', d.rival); }
    else if (d.barril) ui.act('barril', d.barril); else if (d.meter) ui.act('meter', +d.meter); else if (d.pareja) ui.act('duos', d.pareja === 'si'); else if (d.chapa) ui.act('chapa', d.chapa); else if (d.reparto) ui.act('reparto', d.reparto); else if (d.doble) { const ya = ui.formas; ui.formas = false; if (ya) sfx('puno', 1, .6); ui.act('doble', { no: false, si: true }[d.doble] ?? d.doble); if (ya) otra(); }
    else if (d.colega) { const n = me.eq?.length || 1, L = me.eq || []; if (!L.includes(d.colega)) ui.act('equipo', { eq: [...L, d.colega].slice(-n) }); } else if (d.dureza) ui.act('dif', d.dureza); else if (d.nivel) ui.act('bot', { level: +d.nivel });
    else if (d.quitar) { cierra(); ui.act('bot', { del: +d.quitar }); } else if (d.echar) echar(ui, +d.echar);
    else if (a === 'hecho') (d.foco === 'hecho' ? celebra(ui, hecho) : hecho());
    else if (a === 'fase') { ui.fase = true; otra(); } else if (a === 'nofase') { if (r.mode === 'lucha' && !ui.formas) ui.formas = true; else ui.fase = false; otra(); }
    else if (a === 'formas') { cierra(); ui.formas = true; otra(); } else if (a === 'subenivel') ui.act('bot', { level: r.botLevel % 4 + 1 }); else if (a === 'nuevahistoria') { deCero(CHARACTERS[me.ch].id); cierra(); otra(); }
    else if (a === 'cierra') cierra();
    else if (a === 'rivales') { cierra(); ui.rivales = true; ui.act('step', 'grupo'); }
    else if (a === 'cabro') { cierra(); ui.tras = ui.fase; ui.rivales = false; ui.para = null; ui.alLado = false; if (host) { ui.eligiendo = true; ui.act('step', 'grupo'); } else { ui.eligiendo = true; ui.act('ready', false); } }
    else if (a === 'listo') ui.act('ready', !me.ready); else if (a === 'grupo') ui.act('step', 'grupo'); else if (a === 'modo') { ui.rivales = false; ui.act('step', 'modo'); }
    else if (a === 'aprender') { cierra(); ui.act('aprender', ui.stage.lucha); }
    else if (a === 'empezar') ui.act('empezar', ui.stage[r.mode] + (vaPor(ui, r) ? `:${vaPor(ui, r)}` : historiaVa(r, me) ? `:${historiaVa(r, me)}` : '')); else if (a === 'decero') { store.set(`bz-${ui.stage.barriles}`, 0); cierra(); otra(); } else if (a === 'sonido') { toggleSound(); abre(ui.hoja); } else if (a) { cierra(); ui.act(a); }
  }
  ui.scr.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) toca(b); };
  if (!ui.crece) { // el cartel que señalas con el ratón, las flechas o el mando se abre y los demás se encogen
    ui.crece = true; const f = e => { if (e.type === 'pointerover' ? e.pointerType !== 'mouse' : !document.body.classList.contains('nav')) return; const c = e.target.closest?.('.cartel'); if (c) ui.crecido = c.querySelector('.tapa').dataset.voto; if (!c || c.classList.contains('va')) return; ui.scr.querySelectorAll('.cartel.va').forEach(q => q.classList.remove('va')); c.classList.add('va'); sfx('ui', 1.2, .3); setTimeout(() => c.isConnected && c.classList.contains('va') && sfx('swing', 1, .3), 160); }; ui.scr.addEventListener('pointerover', f); ui.scr.addEventListener('focusin', f); }
  if (!local && !ui.oye) { // el cursor, el mando o el teclado sobre un cabro se ven en las demás pantallas
    ui.oye = true; const f = e => { const b = ui.view === 'lobby' && ui.eligiendo && !ui.para && !ui.hoja && e.target.closest?.('.cab'); if (b) avisa(ui, +b.dataset.ch); }; ui.scr.addEventListener('pointerover', f); ui.scr.addEventListener('focusin', f); }
  const v = ui.fase && ui.q('.vista'); if (v) { let x = null; v.onpointerdown = e => { x = e.clientX; }; v.onpointerup = e => { const d = x === null ? 0 : e.clientX - x; x = null; if (Math.abs(d) > 36 && lugares(r, r.mode).length > 1) mueve(d < 0 ? 1 : -1); }; v.onpointercancel = () => { x = null; }; }
  if (ui.hoja) hoja(ui, r, me, host, local, toca);
}
function dedos(ui) {
  if (ui.dedos) return; ui.dedos = true; const suelta = () => { ui.dedo = 0; const f = ui.pend; ui.pend = null; if (f && ui.view === 'lobby') f(); };
  ui.root.addEventListener('pointerdown', () => { if (ui.view === 'lobby') ui.dedo = performance.now(); }, true);
  ui.root.addEventListener('click', () => { ui.dedo = 0; }, true); // lo que haga el propio botón se pinta al momento
  for (const e of ['pointerup', 'pointercancel']) ui.root.addEventListener(e, () => setTimeout(suelta, 80), true);
}
const invita = (r, local) => (local ? '' : `<button class="codigo an" data-a="compartir" data-foco="invita" aria-label="Invitar amigos. Código ${[...r.code].join(' ')}">${I.gente}<span>${r.members.length < MAX_PLAYERS ? 'Invitar' : 'Sala'}</span><b class="cod">${r.code}</b></button>`);
const lugares = (r, id) => (MODES[id].etapas ? MODES[id].stages.filter(e => r.libre || abiertas(r.progress).includes(e.id)) : MODES[id].versus ? MODES[id].stages : LEVELS.filter(l => levelIndex(l.id) <= r.progress.unlocked).map(l => ({ id: l.id, name: `${l.id} ${l.name}` })));
function echar(ui, id) {
  const m = ui.r.members.find(q => q.pid === id); if (!m) return;
  ui.hoja = null; ui.layer(`<h2 class="cx">¿Sacar a ${esc(m.name)}?</h2><p>Su sitio queda libre. Podrá volver a entrar con el código.</p><div class="acc"><button class="btn pri" data-k="si">Sacar de la sala</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { ui.hoja = null; ui.layer(); if (k === 'si') ui.act('kick', id); });
}
// ---------- Lo que elige cada uno, en directo ----------
// Cada persona tiene su color de sitio, que no cambia aunque cambie de cabro
const SITIO = ['#ffcd46', '#4be0ff', '#ff6fa8', '#8dff7a', '#ffa04a'], sitio = (r, pid) => SITIO[r.members.findIndex(m => m.pid === pid) % 5];
function avisa(ui, ch) { const yo = ui.r.members.find(m => m.pid === ui.pid), t = performance.now(); if (ui.mirada === ch && ((yo.mira == null) === (ch == null) || t - (ui.tmira || 0) < 1500)) return; ui.mirada = ch; ui.tmira = t; ui.act('mira', ch); }
export function mira(ui, d) { const m = ui.r?.members.find(q => q.pid === d.pid); if (m) m.mira = d.ch; if (m && ui.view === 'lobby') { miradas(ui); if (ui.eligiendo) refresca(ui); } }
function miradas(ui) {
  ui.scr.querySelectorAll('.mirilla').forEach(e => e.remove());
  if (ui.eligiendo) for (const m of ui.r.members) { // las etiquetas van sobre el cabro que está mirando cada uno
    if (m.pid === ui.pid || m.bot || !m.on || m.mira == null || m.mira === m.ch) continue; const b = ui.scr.querySelector(`.cab[data-ch="${m.mira}"]`); if (!b) continue;
    let c = b.querySelector('.miran'); if (!c) { c = document.createElement('span'); c.className = 'miran mirilla'; b.append(c); } const e = document.createElement('i'); e.style.setProperty('--s', sitio(ui.r, m.pid)); e.textContent = m.name; c.append(e);
  }
}
export function frase(ui, pid, s) { if (ui.view !== 'lobby') return; ui.frases[pid] = { s, fin: performance.now() + 3200 }; bocadillo(ui, pid); }
function bocadillo(ui, pid) {
  const f = ui.frases[pid], el = ui.scr.querySelector(`[data-pid="${pid}"]`), falta = f.fin - performance.now(); if (falta <= 0) { delete ui.frases[pid]; return; } if (!el) return;
  el.querySelector('.bocadillo')?.remove(); const d = document.createElement('div'); d.className = 'bocadillo'; d.textContent = f.s; el.append(d); setTimeout(() => d.remove(), falta);
}

// ---------- La hoja: lo que no hace falta para jugar ----------
const luces = n => (n ? '★'.repeat(n) + '☆'.repeat(3 - n) : '');
const REPARTE = { todos: 'Todos contra todos', azar: 'Equipos al azar', maquina: 'Contra la máquina', fiesta: 'La fiesta: tres pruebas' };
const CHAPA = { todos: 'Cada uno por su cuenta', equipos: 'Por equipos', maquina: 'Contra la máquina' };
const NIVEL = ['Fácil', 'Normal', 'Difícil', 'Imposible'];
const dos = r => !!r.duos && r.members.length === 4; // parejas de Cabrochís
const repartos = r => Object.keys(REPARTE).filter(k => k === 'todos' || k === 'fiesta' || r.members.length > 2 && (k !== 'maquina' || r.members.some(m => m.bot)));
// Por qué pantalla va el mundo de Barrilazo elegido: el botón de jugar sigue por ahí
const vaPor = (ui, r) => (r.mode === 'barriles' && comoBarril(r) === 'juntos' && store.get(`bz-${ui.stage.barriles}`)) || 0;
// Por qué pelea va la historia del cabro elegido, con la dificultad elegida
const historiaVa = (r, me) => (r.mode === 'lucha' && r.doble === 'historia' ? llega(CHARACTERS[me.ch].id, r.botLevel) : 0);
const enPompa = m => m === 'barriles' || m === 'burbujas'; // comparten las tres formas de jugar
const BARRIL = { juntos: 'Todos juntos', equipos: 'Por equipos', todos: 'Individual' }, comoBarril = r => (r.members.length > (r.barril === 'equipos' ? 2 : 1) ? r.barril : 'juntos');
const forma = r => r.mode === 'chapas' ? r.members.length > 2 ? r.chapa : 'todos' : enPompa(r.mode) ? r.barril : (r.mode === 'bronca' ? REPARTE[r.reparto] && repartos(r).includes(r.reparto) ? r.reparto : 'todos' : r.mode === 'lucha' ? (r.doble === 'torneo' ? r.doble : r.doble ? 'si' : 'no') : r.dif);
function hoja(ui, r, me, host, local, toca) {
  const fila = (d, txt, on) => `<button class="op" ${d} ${on === undefined ? '' : `aria-pressed="${on}"`}>${txt}</button>`, grupo4 = (t, L) => `<h3>${t}</h3><div class="trozos">${L.join('')}</div>`, niveles = n => grupo4('Nivel de la máquina', NIVEL.slice(0, n).map((t, i) => fila(`data-nivel="${i + 1}"`, t, Math.min(r.botLevel, n) === i + 1)));
  const son = fila('data-a="sonido"', `Sonido: ${sound.on ? 'sí' : 'no'}`); let t = '', h = '';
  if (ui.hoja === 'ops') {
    t = 'Opciones'; const M = MODES[r.mode], hay = r.members.some(m => m.bot);
    if (ui.fase && host) {
      if (r.mode === 'bronca') h += `<h3>Cómo se juega</h3>${repartos(r).map(k => fila(`data-reparto="${k}"`, REPARTE[k], forma(r) === k)).join('')}`;
      if (enPompa(r.mode)) h += grupo4('Cómo se juega', Object.entries(BARRIL).map(([k, t]) => fila(`data-barril="${k}"`, t, r.barril === k)));
      if (vaPor(ui, r)) h += fila('data-a="decero"', 'Empezar este mundo desde el principio');
      if (r.mode === 'parchis') h += grupo4('Cómo se juega', [fila('data-pareja="no"', 'Cada uno por su cuenta', !dos(r)), fila('data-pareja="si"', 'Por parejas', dos(r))]) + grupo4('Duración', [fila('data-meter="2"', 'Rápida: dos fichas', r.meter !== 4), fila('data-meter="4"', 'Completa: las cuatro', r.meter === 4)]);
      if (r.mode === 'chapas') h += grupo4('Cómo se juega', Object.entries(CHAPA).map(([k, t]) => fila(`data-chapa="${k}"`, t, forma(r) === k)));
      if (r.mode === 'lucha' && !ui.formas) { h += fila('data-a="formas"', 'Cambiar de duelo'); if (historiaVa(r, me)) h += fila('data-a="nuevahistoria"', 'Empezar esta historia de cero'); }
      if (M.etapas) h += grupo4('Dificultad', Object.entries(NIVELES).map(([k, q]) => fila(`data-dureza="${k}"`, q.nombre, r.dif === k)));
      if (M.versus && hay) h += niveles(M.niveles || 3);
      h += '<hr>'; if ((r.mode === 'lucha' || r.mode === 'bronca') && local) h += fila('data-a="aprender"', 'Aprender a pelear'); if (M.etapas && r.dirty) h += fila('data-a="guardar"', 'Guardar partida'); if (local) h += fila('data-a="rivales"', 'Quién juega');
    } else { if (!local) h += fila('data-a="compartir"', `Invitar a la sala ${r.code}`) + fila('data-a="say"', 'Decir una frase'); if (r.step === 'modo') h += fila('data-a="cabro"', 'Cambiar de cabro'); if (me.eq) h += fila('data-hoja="equipo"', 'Elegir a tus compañeros'); }
    h += son; if (r.step === 'grupo' || !local) h += fila('data-a="salir"', 'Salir de la sala');
  } else if (ui.hoja === 'lugares') { // todos los sitios de una vez, con su foto: con las flechas solas habría que pasar uno a uno
    t = r.mode === 'parchis' ? 'Elige el tablero' : 'Elige el sitio'; h = `<div class="lugares">${lugares(r, r.mode).map(e => `<button data-lugar="${e.id}" aria-pressed="${e.id === ui.stage[r.mode]}"><img src="${chica(r.mode, e.id)}" alt="" loading="lazy"><b class="cx">${e.name}</b>${e.donde ? `<span>${e.donde}</span>` : ''}</button>`).join('')}</div>` + fila('data-lugar="azar"', 'Al azar');
  } else if (ui.hoja === 'equipo') { const n = me.eq?.length || 1; t = n > 1 ? 'Tus dos compañeros' : 'Tu compañero';
    h = `<div class="lugares socios">${CHARACTERS.filter(c => LISTOS[c.id] && c.id !== CHARACTERS[me.ch].id).map(c => `<button data-colega="${c.id}" aria-pressed="${!!me.eq?.includes(c.id)}"><img src="${retrato(c.id)}" alt="" loading="lazy"><b class="cx">${c.name}</b></button>`).join('')}</div>`;
  } else if (ui.hoja === 'libre') { t = 'Sitio libre'; h = fila('data-a="compartir"', 'Invitar a un amigo') + fila('data-a="bot"', 'Añadir máquina'); }
  else {
    const m = r.members.find(q => q.pid === +ui.hoja); if (!m) { ui.hoja = null; ui.layer(); return; } t = nom(m);
    if (m === me || m.bot) h += fila(`data-abre="${m.pid}"`, 'Cambiar de cabro'); if (m === me && !local) h += fila('data-a="say"', 'Decir una frase');
    if (host && m !== me) h += (m.bot ? niveles(MODES[r.mode].niveles || 3) + '<hr>' : '') + fila(`${m.bot ? 'data-quitar' : 'data-echar'}="${m.pid}"`, 'Quitar de la sala');
  }
  const f = document.activeElement?.closest?.('.op') ? JSON.stringify(document.activeElement.dataset) : '';
  ui.layer(`<div class="hoja"><h2 class="cx">${t}</h2>${h}<button class="btn pri" data-a="cierra" data-k="no">${ui.hoja === 'lugares' ? 'Volver' : 'Listo'}</button></div>`);
  const c = ui.top.querySelector('.capa'); c.classList.toggle('ya', ui.hoja === ui.hojaAntes); c.classList.toggle('sitios', ['lugares', 'equipo'].includes(ui.hoja)); ui.hojaAntes = ui.hoja; if (f) [...c.querySelectorAll('.op')].find(e => JSON.stringify(e.dataset) === f)?.focus({ preventScroll: true });
  c.onclick = e => { const b = e.target.closest('button'); if (b) toca(b); else if (e.target === c) { ui.hoja = null; ui.layer(); } if (!ui.hoja) ui.hojaAntes = null; };
}

// ---------- Quién juega: una franja por cabro. Se toca la franja para cambiar algo ----------
function grupo(ui, r, me, host, local) {
  const libres = MAX_PLAYERS - r.members.length;
  const franja = (m, i) => { const q = CHARACTERS[m.ch], w = r.wins[m.pid], mirando = m !== me && m.on && m.mira != null, salta = m.ready && !ui.listos.has(m.pid) && ui.vistos.has(m.pid), va = m === me || host;
    return `<article class="franja ${m.on ? '' : 'off'} ${ui.vistos.has(m.pid) ? '' : 'nueva'} ${salta ? 'salta' : ''} ${i > 2 ? 'espejo' : ''}" data-pid="${m.pid}" style="--k:${COLOR[q.id]};--i:${i}">
      <img class="pj" src="${cuerpo(q.id, m.ready && m.pid !== r.host && !m.bot ? '-gana' : '')}" alt="">
      ${va ? `<button class="tapa" ${m === me && local ? 'data-abre="0"' : `data-hoja="${m.pid}"`} data-foco="p${m.pid}" aria-label="${m === me ? 'Cambiar tu cabro' : `Opciones de ${nom(m)}`}"></button>` : ''}
      <div class="nom"><b class="an">${nom(m)}</b><span class="est ${m.on && (!m.ready || mirando) ? 'no' : ''}">${!m.on ? 'Reconectando' : mirando ? 'Eligiendo' : m.bot ? `Máquina, ${NIVEL[r.botLevel - 1].toLowerCase()}` : m.pid === r.host ? `${COR}${local || m === me ? 'Tú' : 'Anfitrión'}` : m.ready ? `${OK}Listo` : 'Eligiendo'}</span>${w ? `<small>${w} ${w === 1 ? 'victoria' : 'victorias'}</small>` : ''}</div>${va ? `<i class="lapiz">${LAPIZ}</i>` : ''}</article>`; };
  const hueco = i => `<article class="franja vacia">${i ? '' : `<button class="tapa" ${local ? 'data-a="bot"' : host ? 'data-hoja="libre"' : 'data-a="compartir"'} data-foco="mas" aria-label="${local ? 'Añadir máquina' : 'Invitar'}"></button><i class="mas">${MAS}</i><div class="nom"><b class="an">${local ? 'Añadir' : 'Invitar'}</b></div>`}</article>`;
  return `<div class="sala grupo mesa" style="--mesa:url(${new URL(assets.url('sala/mesa.webp'), document.baseURI).href})"><header class="cabeza">${atras(local ? 'data-a="modo"' : 'data-a="salir"', local ? 'Volver' : 'Salir')}${rot('estamos-todos', '¿Estamos todos?')}${puntos}</header>${invita(r, local)}
    <main class="franjas" aria-label="Grupo">${r.members.map(franja).join('')}${Array.from({ length: libres }, (_, i) => hueco(i)).join('')}</main>
    <footer class="bajo">${host ? `<button class="btn pri gor" data-a="modo" data-foco="ok" >Elegir juego</button>` : `<button class="btn gor ${me.ready ? '' : 'pri'}" data-a="listo" data-foco="ok" aria-pressed="${me.ready}">${me.ready ? 'Esperad, no estoy' : 'Estoy listo'}</button>`}</footer></div>`;
}
// ---------- A qué se juega: los carteles y nada más ----------
// Dos filas que llenan el ancho con cualquier número de juegos: 6 son 3 y 3; 7, 4 y 3
const rejilla = n => { const a = Math.ceil(n / 2), b = Math.max(1, n - a); return { cols: a * b, s: i => (i < a ? b : a) }; };
const dibujo = (id, lugar, who) => { const k = { who: who || CARTEL[id].who }; return `<div class="dibu n${k.who.length}" style="--f:url('${new URL(vista(id, lugar), document.baseURI)}');--liso:url('${new URL(liso(id, lugar), document.baseURI)}')">${k.who.map(([w, p]) => `<img src="${cuerpo(w, p)}" alt="">`).join('')}</div>`; };
const letras = id => (titulo(TITULO[id]) ? `<img class="tit" src="${titulo(TITULO[id])}" alt="${MODES[id].name}">` : `<b class="an tit">${MODES[id].name}</b>`);
function modo(ui, r, me, host, solo, local) {
  const gente = r.members.filter(m => !m.bot), jefe = gente.find(m => m.pid === r.host);
  const R = rejilla(MENU.length), carta = (id, i) => { const v = gente.filter(q => r.votes[q.pid] === id); return `<article class="cartel m-${id} ${!solo && r.mode === id ? 'on' : ''} ${r.mode === id ? 'va' : ''}" style="--s:${R.s(i)}"><button class="tapa" data-voto="${id}" data-foco="v${id}" aria-pressed="${r.votes[me.pid] === id}" aria-label="${host ? 'Jugar' : 'Proponer'} ${MODES[id].name}"></button>${dibujo(id)}
      <div class="inf">${letras(id)}<b class="an sub">${CARTEL[id].tag}</b><span class="lema">${CARTEL[id].mas}</span></div>${solo ? '' : `<div class="votos">${v.map(q => `<i style="--k:${col(q)}"><img src="${retrato(CHARACTERS[q.ch].id)}" alt="${nom(q)}"></i>`).join('')}</div>`}</article>`; };
  return `<div class="sala modo ${solo ? 'solo' : ''} m-${r.mode}" style="--noche:url(${new URL(assets.url('sala/noche.webp'), document.baseURI).href})"><header class="cabeza">${atras(host && !local ? 'data-a="grupo"' : 'data-a="cabro"', 'Volver')}${rot('a-que-jugamos', '¿A qué jugamos?')}${local ? '' : puntos}</header>${invita(r, local)}<main class="carteles" style="--cols:${R.cols}">${MENU.map(carta).join('')}</main>
    ${solo ? '' : `<footer class="bajo"><span class="espera">${host ? 'Toca un juego para entrar' : r.votes[me.pid] ? `Has propuesto ${MODES[r.votes[me.pid]].name}. ${nom(jefe)} elige y empieza` : `Toca el que te apetezca. ${nom(jefe)} elige y empieza`}</span></footer>`}</div>`;
}

// ---------- Contra quién y cuántos: a la vista, sin entrar en las opciones ----------
// En los juegos de pelea de todos contra todos. El duelo y las aventuras tienen sus propias formas
const conCupo = r => r.mode === 'chapas' || r.mode === 'parchis' || r.mode === 'bronca' && r.reparto !== 'fiesta' || enPompa(r.mode) && r.barril === 'todos';
function rivales(r, local) {
  const gente = r.members.filter(m => !m.bot).length, n = Math.max(r.plazas || 0, r.members.length, 2), maq = local || r.huecos && (!!r.plazas || r.members.some(m => m.bot)), b = (d, t, on, no) => `<button class="op" ${d} data-foco="${d.replace(/\W/g, '')}" aria-pressed="${!!on}" ${no ? 'disabled' : ''}>${t}</button>`, g = (t, L) => `<div role="group" aria-label="${t}"><h3>${t}</h3><div class="trozos">${L.join('')}</div></div>`;
  return `<div class="quienes">${window.__DEMO__ ? '' : local || gente === 1 ? g('¿Contra quién?', [b('data-rival="maquina"', 'La máquina', local), b('data-rival="amigos"', 'Amigos', !local)]) : ''}${g('¿Cuántos jugáis?', [2, 3, 4, 5].map(k => b(`data-cuantos="${k}"`, k, k === n, k < gente)))}${local || gente >= n ? '' : g(`${n - gente === 1 ? 'El sitio libre' : `Los ${n - gente} sitios libres`}`, [b('data-hueco="si"', 'La máquina', maq), b('data-hueco="no"', 'Solo amigos', !maq)])}${r.mode === 'parchis' && r.members.length === 4 ? g('¿Cómo?', [b('data-pareja="no"', 'Individual', !dos(r)), b('data-pareja="si"', 'Por parejas', dos(r))]) : ''}</div>`;
}

// ---------- Dónde: el sitio a toda pantalla y a jugar ----------
const FORMAS = {
  historia: { n: 'Modo historia', t: 'Contra todos, y Rodd al final', who: [['rodrigo', '']], l: 'neones' },
  no: { n: 'Uno contra uno', t: 'Al mejor de tres', who: [['charles', ''], ['isa', '']], l: 'bar' },
  si: { n: 'Equipos', t: 'De dos o tres cabros', who: [['jano', ''], ['luis', ''], ['peter', '']], l: 'playa' },
  dos: { n: 'Dos contra dos', t: 'Cada jugador, un cabro', who: [['polonio', ''], ['sammy', ''], ['marcial', ''], ['luchin', '']], l: 'club' },
  torneo: { n: 'Torneo', t: 'De tres a cinco cabros', who: [['carreno', ''], ['vegano', '']], l: 'santiago' },
  aguante: { n: 'Aguante', t: 'Rivales sin fin', who: [['tono', '']], l: 'isla' },
};
const cualForma = r => (r.doble === true || r.doble === 'tres' ? 'si' : r.doble || 'no');
// ---------- Qué duelo: las seis formas, a la vista ----------
function formas(ui, r, local) {
  const solo = r.members.filter(m => !m.bot).length === 1, L = Object.entries(FORMAS).filter(([k]) => solo || !['historia', 'aguante'].includes(k)), hechas = Object.values(guardado()).filter(g => g.hecho).length, rec = marca().n;
  const nota = k => (k === 'historia' && hechas ? `${hechas} de ${CHARACTERS.length} historias acabadas` : k === 'aguante' && rec ? `Tu récord: ${rec}` : FORMAS[k].t);
  return `<div class="sala formas"><header class="cabeza">${atras('data-a="nofase"', 'Volver')}${letras('lucha')}${puntos}</header>${invita(r, local)}<main class="tipos n${L.length}">${L.map(([k, f], i) => `<button class="tipo ${cualForma(r) === k ? 'on' : ''}" data-doble="${k}" data-foco="t${k}" style="--i:${i};--f:url('${new URL(assets.url(`sala/lugar-${f.l}.webp`), document.baseURI)}')"><span class="gente n${f.who.length}">${f.who.map(([w, p]) => `<img src="${cuerpo(w, p)}" alt="">`).join('')}</span><span class="pie"><b class="an">${f.n}</b><small>${nota(k)}</small></span></button>`).join('')}</main></div>`;
}
// Lo que se decide en cada duelo sin abrir ninguna hoja: el equipo y el nivel de la máquina
function mandos(r, me) {
  const cara = (c, d, t) => `<button class="cara" ${d} aria-label="${t}"><img src="${retrato(c)}" alt=""></button>`, nivel = r.members.some(m => m.bot) ? `<button class="op" data-a="subenivel" data-foco="nivel">Nivel: ${NIVEL[r.botLevel - 1].toLowerCase()}</button>` : '';
  const eq = me.eq ? `<div class="tuyos">${cara(CHARACTERS[me.ch].id, 'data-a="cabro"', 'Cambiar de cabro')}${me.eq.map(c => cara(c, 'data-hoja="equipo" data-foco="eq"', 'Elegir a tus compañeros')).join('')}</div><button class="op" data-doble="${r.doble === 'tres' ? 'si' : 'tres'}" data-foco="tam">${r.doble === 'tres' ? 'Tres cabros' : 'Dos cabros'}</button>` : ['historia', 'aguante'].includes(r.doble) ? '<button class="op" data-a="cabro" data-foco="cab">Cambiar de cabro</button>' : '';
  return `<div class="mandos">${eq}${nivel}</div>`;
}
function fase(ui, r, local, me) {
  if (r.mode === 'lucha' && r.doble === 'aguante') return `<div class="sala fase m-lucha historia"><div class="vista">${dibujo('lucha', 'isla', [[CHARACTERS[me.ch].id, '']])}</div><header class="cabeza">${atras('data-a="nofase"', 'Volver')}${letras('lucha')}${puntos}</header>${mandos(r, me)}
    <div class="cual"><b class="an">Aguante</b></div><p class="resumen">${marca().n ? `Una sola vida. Tu récord: ${marca().n}` : 'Un asalto por rival y una sola vida'}</p>
    <footer class="bajo"><button class="btn pri gor juega" data-a="empezar" data-foco="ok">Empezar</button></footer></div>`;
  if (r.mode === 'lucha' && r.doble === 'historia' && LISTOS[CHARACTERS[me.ch].id]) {
    const id = CHARACTERS[me.ch].id, i = historiaVa(r, me), P = camino(id);
    return `<div class="sala fase m-lucha historia"><div class="vista">${dibujo('lucha', P[i].l, [[id, '']])}</div><header class="cabeza">${atras('data-a="nofase"', 'Volver')}${letras('lucha')}${puntos}</header>${torre(P.map(q => q.c), i, id)}${mandos(r, me)}
    <div class="cual"><b class="an">La cuenta de ${esc(CHARACTERS[me.ch].name)}</b></div><p class="resumen">${i ? `Vas por la pelea ${i + 1} de ${P.length}. Quedan ${debe(i, 0, P.length).toLocaleString('es-ES', { useGrouping: 'always' })} €` : 'Debes 8.888 €. Túmbalos y debes menos'}</p>
    <footer class="bajo"><button class="btn pri gor juega" data-a="empezar" data-foco="ok">${i ? `Seguir en la pelea ${i + 1}` : 'Empezar'}</button></footer></div>`;
  }
  const M = MODES[r.mode], id = r.mode, gente = r.members.filter(m => !m.bot), faltan = gente.filter(m => m.on && !m.ready), L = lugares(r, id), st = L.find(q => q.id === ui.stage[id]) || L[M.versus || r.libre ? 0 : L.length - 1], sin = M.versus && !M.solo && r.members.length < 2, fi = id === 'bronca' && r.reparto === 'fiesta'; ui.stage[id] = st.id;
  const turno = M.turnos ? r.turno.map(p => r.members.find(m => m.pid === p)).filter(Boolean) : [], cambia = (M.turnos ? turno.slice(0, 2) : gente).filter(m => !m.bot && m.want !== m.ch), con = m => `${nom(m)}${!m.bot && m.want !== m.ch ? ` (con ${CHARACTERS[m.ch].name})` : ''}`;
  const quienes = id === 'lucha' ? (r.doble === 'torneo' ? r.members : turno.slice(0, r.doble === 'dos' ? 4 : 2)).map(m => [CHARACTERS[m.ch].id, '']) : null;
  const nota = id === 'lucha' && r.doble === 'dos' ? '' : r.doble === 'torneo' && id === 'lucha' ? `${r.members.length} cabros` : turno.length > 2 || turno.length && cambia.length ? `Pelean ${turno.slice(0, 2).map(con).join(' y ')}` : cambia.length ? cambia.map(m => `${nom(m)} jugará con ${CHARACTERS[m.ch].name}`).join(', ') : '';
  const resumen = id === 'chapas' ? CHAPA[forma(r)] : id === 'parchis' ? `${dos(r) ? 'Por parejas. ' : ''}Gana quien antes meta ${r.meter === 4 ? 'todas sus' : dos(r) ? 'cuatro' : 'dos'} fichas en el barril` : enPompa(id) ? { juntos: id === 'burbujas' ? 'Todos juntos contra los malos' : 'Ocho pantallas: echad a los malos y buscad la salida', equipos: 'Por equipos: naranjas contra azules', todos: id === 'burbujas' ? 'Individual: gana quien más encierre' : 'Individual: gana el último en pie' }[comoBarril(r)] : id === 'bronca' ? fi ? 'La fiesta' : REPARTE[forma(r)] : id === 'lucha' ? ({ torneo: 'Torneo', dos: 'Dos contra dos, con relevos', tres: 'Equipos de tres, con relevos' }[r.doble] || (r.doble ? 'Equipos de dos, con relevos' : 'Uno contra uno')) : `Dificultad: ${NIVELES[r.dif].nombre.toLowerCase()}`;
  return `<div class="sala fase m-${id} ${conCupo(r) && r.host === ui.pid ? 'con-q' : ''}"><div class="vista">${dibujo(id, st.id, quienes)}</div><header class="cabeza">${atras('data-a="nofase"', 'Volver')}${letras(id)}${puntos}</header>${invita(r, local)}${conCupo(r) && r.host === ui.pid ? rivales(r, local) : ''}
    ${id === 'lucha' ? mandos(r, me) : ''}<div class="cual">${fi ? '<b class="an">Tres pruebas seguidas</b>' : `${L.length > 1 ? `<button data-mapa="-1" data-foco="menos" aria-label="Anterior">${FLE(-1)}</button>` : ''}${L.length > 3 ? '<button class="todos" data-hoja="lugares" data-foco="todos" aria-haspopup="dialog">' : ''}<b class="an">${st.name}${M.etapas && estrellas(r.progress, st.id) ? `<small>${luces(estrellas(r.progress, st.id))}</small>` : ''}</b>${L.length > 3 ? `<span>${st.donde ? `${st.donde}. ` : ''}Ver los ${L.length} ${id === 'parchis' ? 'tableros' : 'sitios'}</span></button>` : ''}${L.length > 1 ? `<button data-mapa="1" data-foco="mas" aria-label="Siguiente">${FLE(1)}</button>` : ''}`}</div>
    <p class="resumen">${resumen}${nota ? `. ${nota}` : ''}${faltan.length ? `. ${faltan.map(nom).join(' y ')} aún elige cabro` : ''}</p>
    <footer class="bajo">${sin ? '<button class="btn pri gor" data-a="bot" data-foco="ok">Añadir un rival</button>' : `<button class="btn pri gor juega" data-a="empezar" data-foco="ok">${vaPor(ui, r) ? `Seguir en la pantalla ${vaPor(ui, r) + 1}` : 'Jugar'}</button>`}</footer></div>`;
}

// ---------- Presentación antes de pelear ----------
// El sitio al fondo y los rivales encima. Al acabar se abren y dejan ver la pelea. Igual para los tres modos.
const EQUIPO = ['#ff8a1f', '#2f8fff'];
const TIPO = { duelo: 'duelo', lucha: 'duelo', parejas: 'duelo', historia: 'duelo', etapas: 'etapa', aventura: 'etapa' };
export function presenta(ui, r, mode, lugar, ms, id, fija) {
  const tipo = TIPO[mode] || 'arena', duel = tipo === 'duelo', T = r.turno?.length ? r.turno.map(p => r.members.find(m => m.pid === p)).filter(Boolean) : r.members, D2 = duel && r.doble === 'dos' && T.length > 3 ? bandos(T) : null, L = D2 ? D2.map(l => l[0]) : duel ? T.slice(0, 2) : r.eqs && mode === 'bronca' ? [...r.members].sort((a, b) => r.eqs[a.pid] - r.eqs[b.pid]) : r.members, E = !duel && mode === 'bronca' && r.eqs, cola = duel && !D2 && mode !== 'historia' ? T.slice(2) : [], d = document.createElement('div');
  const lado = (m, i) => { const c = CHARACTERS[m.ch], f = `lucha/cara/${c.id}.webp`, grande = duel && LISTOS[c.id] && has(f);
    return `<div class="lado${m.mote ? ' deuda' : ''}" style="--k:${m.mote ? '#5b2a7a' : E ? EQUIPO[E[m.pid]] : col(m)};--i:${i}"><i class="vel"></i><img class="${grande ? 'busto' : 'cuerpo'}" src="${grande ? assets.url(f) : cuerpo(c.id)}" alt=""><div class="placa"><b class="an">${D2 ? D2[i].map(nom).join(' y ') : nom(m)}</b><small>${PELEA[c.id].nombres.especial}</small></div></div>`; };
  const t = titulo(duel ? 'vs' : tipo === 'arena' ? 'a-pelear' : 'aventura');
  d.className = `presenta v-${tipo} de${L.length}`; d.style.setProperty('--ms', `${ms}ms`); d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<div class="sitio" style="--f:url('${new URL(vista(mode, id), document.baseURI)}')"></div>${L.map(lado).join('')}<i class="fogonazo"></i><div class="golpe">${t ? `<img src="${t}" alt="">` : duel ? 'VS' : '¡A pelear!'}</div><p class="rotulo"><b class="an">${esc(lugar)}</b><span>${mode === 'parejas' ? D2 ? 'Dos contra dos, con relevos' : r.doble === 'tres' ? 'Equipos de tres, con relevos' : 'Equipos de dos, con relevos' : mode === 'historia' && r.doble === 'aguante' ? 'A un asalto' : duel ? 'Al mejor de 3' : mode === 'chapas' ? CHAPA[forma(r)] : mode === 'parchis' && dos(r) ? 'Por parejas' : E ? 'Naranjas contra azules' : enPompa(mode) ? BARRIL[comoBarril(r)] : tipo === 'arena' ? 'Todos contra todos' : 'Todos juntos'}${cola.length ? `. Después: ${cola.map(nom).join(', ')}` : ''}</span></p>`;
  ui.hudEl.append(d); if (!fija) { setTimeout(() => d.remove(), ms); return null; }
  const t0 = performance.now(); d.style.setProperty('--sale', '999s'); return () => { if (d.ido) return; d.ido = 1; d.style.setProperty('--sale', `${Math.round(performance.now() - t0)}ms`); setTimeout(() => d.remove(), 320); }; // fija: se queda hasta que quien la pide la suelta
}

import { GameScene, MenuScene } from './game.js';
import { LuchaScene } from './lucha/escena.js';
import { Sesion } from '../../shared/lucha/red.js';
import { BroncaScene } from './bronca/escena.js';
import { Sesion as SesionBronca } from '../../shared/bronca/red.js';
import { entradaArena } from './bronca/entrada.js';
import { EtapaScene } from './aventura/escena.js';
import { SesionEtapa } from '../../shared/aventura/red.js';
import { entrada as entraEtapa } from './aventura/entrada.js';
import { BarrilScene } from './barriles/escena.js';
import { PompaScene } from './pompas/escena.js';
import { SesionPompa } from '../../shared/pompas/red.js';
import { SesionBarril } from '../../shared/barriles/red.js';
import { luces, sinLuces } from './luces.js';
import { menosParticulas } from './particulas.js';
import { ChapaScene } from './chapas/escena.js';
import { SesionChapa } from '../../shared/chapas/red.js';
import { ParchisScene } from './parchis/escena.js';
import { SesionParchis } from '../../shared/parchis/red.js';
import { UI } from './ui.js';
import { Online, Local, store } from './net.js';
import { Amigos } from './amigos.js';
import { esLucha, MODES } from '../../shared/modes.js';
import { loadManifest, assets, has } from './assets.js';
import { ANIM } from './lucha/anim.js';
import { CHARACTERS } from '../../shared/config.js';
import { unlock, play, sfx } from './audio.js';
import { input } from './input.js';
import { Fluidez } from './fluidez.js';
import { llenaMovil, despierta } from './ayuda.js';
import { Cuadro } from './lucha/cuadro.js';
import { Relato, desenlace } from './lucha/relato.js';
import { cuenta, cierra } from './aventura/vinetas.js';
import { entrada } from './lucha/entrada.js';

const Phaser = window.Phaser, params = new URLSearchParams(location.search);
let guiada = false, net = null, ses = null, pid = 0, room = null, result = null, cuadro = null, prologo = false, contado = '';
await loadManifest();
await Promise.all(['20px Anton', '700 20px "Barlow Semi Condensed"'].map(f => document.fonts.load(f).catch(() => {})));

// El lienzo se dibuja a la densidad real de la pantalla (hasta x2) y se escala por CSS. Si el aparato no llega, baja sola
// Modos con motor propio: su pantalla y su sesión online
const NUEVOS = { lucha: ['lucha', LuchaScene, Sesion], parejas: ['lucha', LuchaScene, Sesion], torneo: ['lucha', LuchaScene, Sesion], historia: ['lucha', LuchaScene, Sesion], bronca: ['bronca', BroncaScene, SesionBronca], etapas: ['etapa', EtapaScene, SesionEtapa], barriles: ['barriles', BarrilScene, SesionBarril], burbujas: ['burbujas', PompaScene, SesionPompa], chapas: ['chapas', ChapaScene, SesionChapa], parchis: ['parchis', ParchisScene, SesionParchis] };
const PELEAS = ['juego', ...new Set(Object.values(NUEVOS).map(q => q[0]))], fluidez = new Fluidez(window.devicePixelRatio || 1), dpr = () => fluidez.densidad;
const game = new Phaser.Game({
  type: Phaser.AUTO, parent: 'juego', backgroundColor: '#0f1b2e', width: innerWidth * dpr(), height: innerHeight * dpr(), banner: false, disableContextMenu: true,
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() }, render: { pixelArt: false, roundPixels: false, antialias: true, antialiasGL: false, mipmapFilter: 'LINEAR_MIPMAP_LINEAR', powerPreference: 'high-performance' }, input: { keyboard: false, mouse: false, touch: false }, audio: { noAudio: true }, scene: [],
});
// pixelArt en falso a propósito: con densidad mayor que 1 Phaser lo enciende solo, mueve la cámara a saltos de un punto y quita el suavizado
// El tamaño en pantalla se escribe siempre a mano: Phaser no lo toca cuando la densidad es 1 y dejaba el lienzo más grande que la ventana
const resize = () => {
  const a = dpr(), g = game.scene.getScene('juego'), l = PELEAS.slice(1).filter(k => game.scene.isActive(k)).map(k => game.scene.getScene(k))[0]; fluidez.pantalla(window.devicePixelRatio || 1); if (g?.zoomNow) g.zoomNow *= dpr() / a; if (l?.cam) l.cam.z *= dpr() / a;
  game.scale.setZoom(1 / dpr()); game.scale.resize(Math.round(innerWidth * dpr()), Math.round(innerHeight * dpr())); Object.assign(game.canvas.style, { width: `${innerWidth}px`, height: `${innerHeight}px` });
};
fluidez.alAligerar = () => (menosParticulas(), sinLuces()) || game.scene.isActive('lucha') && !!game.scene.getScene('lucha').bar?.aligera();
fluidez.alCambiar = k => { resize(); const g = game.scene.getScene('juego'); if (g?.zoomNow) g.zoomNow *= k; }; game.events.on('poststep', (_, ms) => { if (PELEAS.some(k => game.scene.isActive(k)) && !document.hidden) fluidez.mide(ms); }); window.__fluidez = fluidez;
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
for (const e of ['pointerdown', 'keydown']) addEventListener(e, unlock, { passive: true });
game.scene.add('menu', MenuScene, true); game.scene.add('juego', GameScene, false); for (const [k, S] of new Map(Object.values(NUEVOS))) game.scene.add(k, S, false); luces(game);

const ui = new UI(document.getElementById('ui'), act), amigos = window.__DEMO__ ? null : new Amigos(ui, act, () => (net && !net.local && room?.code) || null);
// Mientras se mira la portada llegan las caras y los rótulos de las dos pantallas siguientes: si no, salen de color liso
setTimeout(() => vienen.set('caras', ['sala/rodrigo', ...CHARACTERS.map(c => `sala/cab-${c.id}`), 'titulos/elige-tu-cabro', 'titulos/a-que-jugamos', 'titulos/arena', 'titulos/duelo', 'titulos/aventura', 'titulos/barriles', 'titulos/burbujas', 'titulos/chapas', 'titulos/parchis'].filter(k => has(`${k}.webp`)).map(k => trae(`${k}.webp`))), 300);
const scene = (on, d) => { game.anims.resumeAll(); // salir de un duelo en pausa dejaba paradas las animaciones de los otros modos
  for (const k of ['menu', ...PELEAS]) if (k !== on || on !== 'menu') game.scene.stop(k); game.scene.start(on, d); };
const inGame = () => PELEAS.some(k => game.scene.isActive(k) || game.scene.getScene(k)?.sys.settings.status === Phaser.Scenes.LOADING);

function home(msg) { cierra();
  net?.close(); net = null; room = null; result = null; amigos?.enSala(null); play('menu'); despierta(false);
  if (!game.scene.isActive('menu')) scene('menu');
  ui.offline(false); if (window.__DUELO__) { entrada(ui, duelo); return; } if (window.__ARENA__) { entradaArena(ui, arena); return; } if (window.__ETAPA__) { entraEtapa(ui, etapa); return; } ui.title({ name: store.get('nombre'), saves: { solo: !!store.get('solo'), online: store.get('codigo') }, code: params.get('sala') }); if (msg) ui.note(msg);
}
// Prepara la escena para una pelea. En un torneo se hace una vez por duelo, detrás del cuadro
function pelea(n, l) {
  const N = NUEVOS[l.mode], g = N && game.scene.getScene(N[0]); ses = N ? new N[2]({ manda: m => n.emit('in', m), suceso: (e, f) => g.suceso(e, f), retraso: n.local ? 0 : 1 }) : null; if (g && !['etapas', 'barriles', 'burbujas', 'chapas', 'parchis'].includes(l.mode)) g.v = [];
  if (ses) { ses.suave = !n.local; if (n.local) { const S = ses, tic = S.tic.bind(S); S.tic = b => { const r = tic(b); n.paso(); return r; }; } } // jugando solo, la sala da un paso por cada paso de la pantalla: dos relojes sueltos se corregían el uno al otro y todo temblaba
  if (ses) ses.escena = g; scene(N ? N[0] : 'juego', { net: n, pid, level: l.id, mode: l.mode, ui, room: () => room, ses }); return g;
}
// Mientras el grupo elige a qué jugar, el móvil ya va bajando los dibujos de quienes están en la sala
const vienen = new Map();
const trae = f => { const i = new Image(); i.src = assets.url(f); return i; };
function adelanta(r) {
  if (r.step !== 'modo') { if (!vienen.has('carteles')) { vienen.set('carteles', 1); setTimeout(() => { vienen.set('carteles', ['noche', 'cartel-bronca', 'cartel-lucha', 'cartel-etapas', 'cartel-barriles', 'cartel-burbujas', 'cartel-chapas', 'cartel-parchis'].map(k => trae(`sala/${k}.webp`))); window.__PIDE__?.().catch(() => {}); }, 1500); } return; }
  if (input.control === 'tactil') setTimeout(() => { for (const m of r.members) { const id = CHARACTERS[m.ch].id; if (ANIM[id] && !vienen.has(id)) vienen.set(id, [...Array(ANIM[id].hojas)].map((_, h) => trae(`lucha/${ANIM[id].de || id}-${h}.webp`))); } }, 1500); // un respiro para que la pantalla de modos salga entera antes
}
function wire(n) {
  net = window.__red = n;
  n.on('room', r => { const was = room?.state, jefe = room?.host, antes = room?.members || []; room = r; if (!pid) return; ui.ficha(r, pid); if (was === 'playing' && r.state === was) for (const m of r.members) if (!m.bot && !m.elige && m.pid !== pid && antes.every(q => q.pid !== m.pid || q.elige)) ui.note(`${m.name} entra a jugar`, 1); if (r.state === 'lobby') { result = null; if (was !== 'lobby' || inGame()) { if (inGame()) scene('menu'); } play('select'); ui.lobby(r, pid, n.local); adelanta(r); } else { ui.r = r; ui.espera(); if (jefe !== r.host && result && ui.view === 'result') ui.result(result, pid); } const m = game.scene.getScene('menu'), me = r.members.find(q => q.pid === pid); if (m && me) { m.pick = me.ch; m.chosen = true; } });
  n.on('level', l => {
    if (l.pid) pid = l.pid; // al entrar con la partida empezada llega antes que la respuesta de la sala
    result = null; despierta(true); ui.r = room; ui.pid = pid; ui.game(true, l.mode); cuadro?.quita(); cuadro = MODES[l.mode].torneo ? new Cuadro(ui) : MODES[l.mode].relato ? new Relato(ui, n, () => room) : null; if (cuadro) { cuadro.modo = l.mode; cuadro.lista = () => ses?.escena?.lista && ses.escena.ses === ses; cuadro.pintada = () => cuadro?.lista?.() && ses.s && ses.escena.v.length > 0; } if (!cuadro) ui.present(l.mode, MODES[l.mode].versus || MODES[l.mode].etapas ? MODES[l.mode].stages.find(q => q.id === l.id).name : '', l.id, () => { const g = ses?.escena; return !ses || !!g && g.lista && g.ses === ses && (!esLucha(l.mode) || g.v.length > 0); }); fluidez.nueva();
    input.fiesta = l.fiesta || 0; const g = pelea(n, l);
    // La historia se cuenta una vez, antes de la primera etapa, con la pantalla ya cargada. Si alguien se queda leyendo, la partida empieza igual pasado el tiempo de espera
    let historia = l.mode === 'etapas' && l.id === 'barrio' && !l.pid && !room?.progress?.etapas?.barrio && contado !== (room?.code || 1);
    // La pelea no empieza hasta que todos la tienen en pantalla
    const S = ses, listo = () => { if (net !== n || ses !== S) return; if (g && !(g.lista && g.ses === S)) { setTimeout(listo, 60); return; } if (historia) { historia = false; contado = room?.code || 1; prologo = true; cuenta('prologo').then(() => { prologo = false; listo(); }); return; } n.emit('cargado'); }; listo(); ui.espera(true);
  });
  n.on('l', m => { if (!ses || !m) return; if (prologo) cierra(); if (m.z !== undefined) ui.espera(true, m); else ui.espera(false);
    // Torneo: cada pelea del cuadro empieza de cero, y mientras se ve el cuadro no hay nada que pintar
    if (cuadro) { if (m.t) { cuadro.pon(m.t, room, pid); if (m.t.j !== ses.j && (m.t.p ? m.t.j < m.t.p.length : !m.t.fin)) { if (ses.j !== undefined) pelea(n, { id: m.t.l || room.level, mode: cuadro.modo }); ses.j = m.t.j; } } if (m.j !== undefined && ses.j === undefined) n.emit('in', 'E'); if (!m.o || m.j !== ses.j) return; }
    const g = ses.escena; if (g.lista && g.ses === ses) g.llega(m); else { ses.llega(m, pid); g.orden = m.o; } });
  n.on('s', s => { ui.espera(false); const g = game.scene.getScene('juego'); if (g && g.L && g.sys.isActive()) g.onSnap(s); });
  n.on('result', r => { result = r; cuadro?.quita(); if (r.logro !== 0) play('victory'); setTimeout(async () => { if (r.tipo === 'historia' && r.logro && result === r) await desenlace(r); if (result === r) ui.result(r, pid); }, r.mode === 'aventura' ? 300 : 900); });
  n.on('lost', () => ui.offline(true)); n.on('back', () => ui.offline(false)); n.on('gone', m => home(m)); n.on('frase', d => ui.phrase(d)); n.on('mira', d => ui.mira(d)); n.on('fuera', m => { params.delete('sala'); history.replaceState(null, '', location.pathname); home(m); });
}
async function enter(Kind, ev, data) {
  if (Kind === Online && !(await amigos.despierto())) return false;
  net?.close(); amigos?.enSala(null); const n = new Kind(); pid = 0; wire(n); const r = await n.ask(ev, data);
  if (r.error) { n.close(); net = null; ui.note(r.error); return false; }
  pid = r.pid; if (!n.local) { amigos?.enSala(n.seat); history.replaceState(null, '', `?sala=${r.code}`); }
  if (n.local && ev === 'create') await n.ask('bot', {});
  if (room?.state === 'lobby') { ui.lobby(room, pid, n.local); } else if (room) ui.ficha(room, pid);
  return true;
}
// Página de prueba del duelo nuevo: sin lobby, de la elección a la pelea
async function duelo(ch, level, donde = 'bar', forma = 0) {
  net?.close(); const n = new Local(); pid = 0; wire(n); const r = await n.ask('create', { name: 'Tú' }); await n.ask('mode', ['lucha', 'parejas', 'torneo'][forma]); await n.ask('char', ch); for (let k = forma === 2 ? 3 : 1; k--;) await n.ask('bot', {}); await n.ask('bot', { level: level || 1 }); n.escuela = level === 0 && !forma; pid = r.pid; const q = await n.ask('start', donde); if (q?.error) ui.note(q.error);
}
// Página de prueba de la arena nueva: tu cabro, los rivales y a pelear
async function arena(ch, rivales, level, esc = 'azotea', eq = null, fiesta = 0, guia = null) { // guia: la primera partida guiada; si se salta, se llama a guia()
  // eq: equipo de cada uno, tú el primero. fiesta: las tres pruebas en vez de la pelea
  net?.close(); const n = new Local(); pid = 0; wire(n); n.escuela = !!guia; n.salta = guia; const r = await n.ask('create', { name: 'Tú' }); await n.ask('mode', 'bronca'); await n.ask('char', ch); pid = r.pid;
  for (const c of rivales) { await n.ask('bot', {}); await n.ask('char', { pid: n.room.members.at(-1).pid, ch: c }); } await n.ask('bot', { level }); if (fiesta) await n.ask('reparto', 'fiesta'); if (eq) { const R = n.room, va = R.start.bind(R); R.start = id => { va(id); R.sim.o.eq = Object.fromEntries(R.members.map((m, i) => [m.pid, eq[i]])); }; } const q = await n.ask('start', esc); if (q?.error) ui.note(q.error);
}
// Página de prueba de la aventura nueva
async function etapa(ch, con, cual = 'barrio', dif = 'normal', mas = []) {
  net?.close(); const n = new Local(); pid = 0; wire(n); const r = await n.ask('create', { name: 'Tú' }); n.room.libre = true; const los = n.room.chars.bind(n.room); n.room.chars = () => [...new Set([...los(), ch, ...(con >= 0 ? [con, ...mas] : [])])]; /* para probar a quien aún no se ha liberado */ await n.ask('mode', 'etapas'); await n.ask('dif', dif); await n.ask('char', ch); if (con >= 0) { await n.ask('bot', {}); for (const _ of mas) await n.ask('bot', {}); /* primero todos y luego cada uno con su cabro */ const L = [con, ...mas], B = room.members.filter(m => m.bot).map(m => m.pid); for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) { const b = room.members.find(m => m.pid === B[j]); if (b.ch !== L[j] && !room.members.some(m => m.ch === L[j])) await n.ask('char', { pid: b.pid, ch: L[j] }); } } pid = r.pid; const q = await n.ask('start', cual); if (q?.error) ui.note(q.error);
}
// Jugando solo, la aventura empieza sin nadie más: quien quiera a la máquina de compañera la añade en «Quién juega». Para pelear sí hace falta un rival
const enPompa = m => m === 'barriles' || m === 'burbujas';
async function aSolas(antes) {
  const M = MODES[room.mode], libre = M.etapas || M.solo, n = store.get(`cuantos-${room.mode}`) || (room.mode === 'parchis' ? 4 : 0); // cuántos se eligió la última vez; en el ludo, cuatro
  if (n && (!enPompa(room.mode) || room.barril === 'todos')) { await net.ask('plazas', { n, maquina: true }); return; }
  if (store.get(`cuantos-${antes}`) || antes === 'parchis' && !libre) for (const m of room.members.filter(q => q.bot).slice(1)) await net.ask('bot', { del: m.pid });
  if (!libre) { if (room.members.length < 2) await net.ask('bot', {}); return; }
  if (!MODES[antes].etapas && !MODES[antes].solo) for (const m of room.members.filter(q => q.bot)) await net.ask('bot', { del: m.pid });
}
// Quien juega solo deja entrar a los demás: su aventura pasa a una sala de verdad y sigue desde el último punto. Si no se puede, no pierde nada
async function abre() {
  const L = net, suya = room, yo = pid, s = L.room.sim?.s, f = s?.a.find(p => p.pid === pid); if (s?.fase !== 'juega' || !f) return ui.note('Espera un momento a que empiece la etapa.');
  const d = { cp: s.cp, zh: s.zh, ev: s.ev, ev2: s.ev2, oro: s.oro, n: s.n }, M = L.room.members, vuelve = m => { if (net !== L) { net?.close(); net = window.__red = L; pid = yo; room = suya; } L.paused = false; if (m) ui.note(m); };
  Object.assign(d, { id: L.room.levelId, dif: L.room.dif, chapas: s.ch, vi: f.vi, ch: M.find(m => m.pid === pid).ch, maquinas: M.filter(m => m.bot).map(m => m.ch), etapas: L.room.progress.etapas });
  L.paused = true; if (!(await amigos.despierto())) return vuelve(); if (net !== L) return;
  const n = new Online(), r = await n.ask('create', { name: store.get('nombre') || 'Cabro' }); if (r.error) { n.close(); return vuelve(r.error); }
  wire(n); pid = r.pid; const q = await n.ask('traslado', d); if (q.error) return vuelve(q.error);
  L.close(); amigos.enSala(n.seat); history.replaceState(null, '', `?sala=${r.code}`); ui.pause();
}
async function act(a, d) {
  if ((window.__DUELO__ || window.__ARENA__ || window.__ETAPA__) && ['lobby', 'modalidad'].includes(a)) return home();
  if (d?.name !== undefined) store.set('nombre', d.name);
  const name = d?.name || 'Cabro'; if (['solo', 'ready', 'vote', 'empezar'].includes(a)) llenaMovil();
  switch (a) {
    case 'solo': return enter(Local, 'create', { name });
    case 'seguirsolo': if (await enter(Local, 'load', { name })) { await net.ask('mode', 'etapas'); ui.fase = true; ui.lobby(room, pid, true); } return;
    case 'crear': return enter(Online, 'create', { name });
    case 'unir': return enter(Online, 'join', { name, code: d.code });
    case 'cargar': if (await enter(Online, 'load', { name, saveCode: d.saveCode, copia: store.get('copia') ?? undefined })) { store.set('codigo', d.saveCode); await net.ask('mode', 'etapas'); } return;
    case 'equipo': { const r = await net.ask(a, d); if (r?.error) ui.note(r.error); return; }
    case 'otrocabro': { await net.ask('lobby', 'modo'); ui.tras = true; ui.rivales = false; ui.para = null; ui.alLado = false; ui.eligiendo = true; await net.ask('step', 'grupo'); return; } // otra historia: se elige cabro y se vuelve a su torre
    case 'modalidad': { const r = await net.ask('lobby', 'modo'); if (r?.error) ui.note(r.error); return; }
    case 'entra': { const r = await net.ask('entra', d); if (r?.error) ui.note(r.error); return; }
    case 'invitar': return abre();
    case 'say': net.emit('say'); return;
    case 'mira': net.emit('mira', d); return;
    case 'salir': params.delete('sala'); if (!window.__DEMO__) history.replaceState(null, '', location.pathname); return home();
    case 'pausa': if (net?.local) net.paused = d && !ui.hudEl.querySelector('.esperando'); return; // mientras carga no se para: no terminaría nunca
    case 'cerrado': ui.layer(); if (result) ui.result(result, pid); return;
    // Con un amigo de la lista: entrar en su sala, desde donde esté uno, o crear una e invitarle
    case 'conamigo': { const habia = !!net; if (inGame()) { ui.resume(); scene('menu'); } if (!(await enter(Online, 'join', { name: d.name || store.get('nombre') || 'Cabro', code: d.code })) && habia) { params.delete('sala'); history.replaceState(null, '', location.pathname); home('Ya no se puede entrar en esa sala.'); } return; }
    case 'coninvitado': if (await enter(Online, 'create', { name: store.get('nombre') || 'Cabro' })) setTimeout(() => amigos.invita(d.id), 400); return;
    case 'compartir': { if (amigos && !d?.enlace) { ui.hoja = null; amigos.abre(); return; } const url = `${location.origin}${location.pathname}?sala=${room.code}`; try { if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Los Cabros', text: `Sala ${room.code}. Entra y elige a tu cabro.`, url }); else { await navigator.clipboard.writeText(url); ui.note('Enlace copiado. Pásalo por el grupo.', 1); } } catch (e) { if (e.name !== 'AbortError') ui.note(`Pasa este código a tus amigos: ${room.code}`, 1); } return; }
    case 'guardar': { const r = await net.ask('save'); if (r.error) return ui.note(r.error); if (!net.local) { store.set('codigo', r.saveCode); if (r.copia) store.set('copia', r.copia); } return ui.saved(r.saveCode, net.local); }
    case 'aprender': { const arena = room.mode === 'bronca'; if (arena) { await net.ask('reparto', 'todos'); store.set('arena-guia', 1); for (const m of room.members.filter(q => q.bot).slice(1)) await net.ask('kick', m.pid); } else { await net.ask('mode', 'lucha'); await net.ask('doble', false); } if (room.members.length < 2) await net.ask('bot', {}); if (arena) await net.ask('bot', { level: 1 }); net.escuela = true; const r = await net.ask('start', arena ? 'azotea' : d || 'bar'); if (r?.error) { net.escuela = false; ui.note(r.error); } return; }
    case 'chapa': { const r = await net.ask(a, d); if (r?.error) { ui.note(r.error); return; } const n = d === 'equipos' ? 4 : d === 'maquina' ? Math.max(4, Math.min(5, room.members.filter(m => !m.bot).length * 2)) : 2; while (room.members.length < n && !(await net.ask('bot', {}))?.error); return; } // los equipos se completan con la máquina
    case 'barril': { const r = await net.ask(a, d); if (r?.error) { ui.note(r.error); return; } if (d !== 'juntos') while (room.members.length < (net.local || d === 'equipos' ? 4 : 2) && !(await net.ask('bot', {}))?.error); return; } // todos contra todos necesita rivales
    case 'plazas': { const r = await net.ask(a, d); if (r?.error) { ui.note(r.error); return; } if (net.local) store.set(`cuantos-${room.mode}`, d.n); return; }
    // De jugar contra la máquina a una sala con amigos, o al revés, sin perder el juego ni el cabro elegidos
    case 'rival': { const { mode, duos, meter, chapa, barril, reparto, plazas } = room, ch = room.members.find(m => m.pid === pid)?.ch, am = d === 'amigos', n = Math.max(2, plazas || room.members.length); if (!(await enter(am ? Online : Local, 'create', { name: store.get('nombre') || 'Cabro' }))) return; if (!am) history.replaceState(null, '', location.pathname);
      await net.ask('char', ch); ui.fase = true; ui.elegido = true; ui.eligiendo = false; await net.ask('mode', mode); for (const [k, v] of Object.entries({ meter, chapa, barril, reparto, duos })) await net.ask(k, v); await net.ask('plazas', { n, maquina: !am }); ui.lobby(room, pid, !am); if (am) ui.note('Sala abierta. Pulsa Invitar y pasa el código a tus amigos.', 1); return; }
    case 'duos': { const r = await net.ask(a, d); if (r?.error) { ui.note(r.error); return; } if (d) { while (room.members.length < 4 && !(await net.ask('bot', {}))?.error); const b = room.members.filter(m => m.bot); if (room.members.length > 4 && b.length) await net.ask('bot', { del: b.at(-1).pid }); } return; } // por parejas se juega con cuatro justos
    case 'doble': { const r = await net.ask(a, d); if (r?.error) { ui.note(r.error); return; } if (d === 'torneo' || d === 'dos') while (room.members.length < 4 && !(await net.ask('bot', {}))?.error); else if (net.local) { for (const m of room.members.filter(q => q.bot).slice(1)) await net.ask('bot', { del: m.pid }); if (room.members.length < 2) await net.ask('bot', {}); } return; } // el torneo y el dos contra dos se completan con la máquina
    case 'empezar': // la primera arena contra una máquina en la azotea sale guiada, y se puede saltar
      net.escuela = !!(net.local && room.mode === 'bronca' && room.reparto === 'todos' && room.members.length === 2 && room.botLevel === 1 && d === 'azotea' && !guiada && !store.get('arena-guia')); if (net.escuela) { guiada = true; store.set('arena-guia', 1); } // sin interrupción: sigue abajo
    case 'lobby': case 'mode': case 'dif': case 'reparto': case 'meter': case 'char': case 'bot': case 'ready': case 'step': case 'vote': case 'kick': { const antes = room.mode, r = await net.ask(a === 'empezar' ? 'start' : a, d); if (r?.error) ui.note(r.error); else if (net?.local && ['vote', 'mode'].includes(a)) await aSolas(antes); return; }
  }
}

// Recarga de página a mitad de partida: se intenta volver al mismo sitio
const seat = store.get('sitio');
if (!window.__DEMO__ && seat && seat.code === params.get('sala')) {
  home(); if (await amigos.despierto()) { const n = new Online(); wire(n); const r = await n.ask('rejoin', seat);
  if (r.error) { n.close(); net = null; store.set('sitio', null); } else { pid = r.pid; amigos?.enSala(n.seat); if (room?.state === 'lobby') ui.lobby(room, pid, false); else await n.ask('rejoin', seat); } }
} else home();

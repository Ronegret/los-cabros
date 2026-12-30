// Lobby del grupo. Paso 1: se reúne la pandilla, cada cual elige cabro y se prepara. Paso 2: se vota la modalidad y el Host arranca.
// Aquí solo va la estructura; toda la apariencia está en lobby.css.
import { abiertas, estrellas, jugables } from '../../shared/aventura/sala.js';
import { NIVELES } from '../../shared/aventura/dificultad.js';
import { PELEA } from '../../shared/pelea/index.js';
import { INICIALES } from '../../shared/aventura/cabros.js';
import { CHARACTERS, MAX_PLAYERS } from '../../shared/config.js';
import { MODES, MENU } from '../../shared/modes.js';
import { LISTOS } from '../../shared/lucha/golpes.js';
import { LEVELS, levelIndex } from '../../shared/levels.js';
import { assets, face, pose, titulo, has } from './assets.js';
import { sound, toggleSound } from './audio.js';
import { COLOR, esc, I } from './comun.js';

const CARTEL = {
  bronca: { who: [['rodrigo', '-golpe'], ['jano', ''], ['charles', '-golpe']], tag: 'Todos contra todos', txt: 'Sube la cuenta de los demás y mándalos a la calle', n: '2 a 5' },
  lucha: { who: [['rodrigo', ''], ['charles', '']], tag: 'Uno contra uno', txt: 'Combos, súper y remate. Quien gana se queda', n: '2 a 5, por turnos' },
  etapas: { who: [['migue', ''], ['rodrigo', ''], ['polonio', ''], ['charles', ''], ['vegano', '']], tag: 'Todos juntos', txt: 'Cruzad la ciudad y rescatad a los vuestros', n: '1 a 5' },
};
const TITULO = { bronca: 'arena', lucha: 'duelo', etapas: 'aventura' };
const retrato = id => { const f = ['busto', 'cara'].map(q => `lucha/${q}/${id}.webp`).find(has); return f ? assets.url(f) : face(id); };
// Cabro de cuerpo entero en cómic (arte/sala.py). p: '', '-golpe' o '-gana', si existe
const cuerpo = (id, p = '') => { const f = [`sala/${id}${p}.webp`, `sala/${id}.webp`].find(has); return f ? assets.url(f) : pose(id, 'idle'); };
// El cartel enseña el escenario elegido si tiene dibujo propio (sala/lugar-<id>.webp)
const vista = (modo, id) => assets.url([modo === 'bronca' ? id !== 'azotea' && `lucha/${id}/mini.webp` : `sala/lugar-${id === 'paseo' ? 'playa' : id}.webp`].find(q => q && has(q)) || `sala/cartel-${modo === 'parejas' ? 'lucha' : modo}.webp`);
const MAS = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12v76M12 50h76" stroke="currentColor" stroke-width="22" stroke-linecap="round"/></svg>';
const FLE = d => `<svg viewBox="0 0 20 30" aria-hidden="true"><path d="${d < 0 ? 'M15 4 5 15l10 11' : 'M5 4l10 11L5 26'}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const OK = '<svg viewBox="0 0 34 30" aria-hidden="true"><path d="M4 16 13 25 30 5" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const COR = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M5 39 2 10l16 12L30 4l12 18 16-12-3 29z" fill="currentColor"/></svg>';
const col = m => COLOR[CHARACTERS[m.ch].id], nom = m => esc(m.bot ? CHARACTERS[m.ch].name : m.name);
const rot = (id, txt, c = '') => `<h1 class="rot ${c}" aria-label="${txt}">${titulo(id) ? `<img src="${titulo(id)}" alt="">` : txt}</h1>`;

export function lobby(ui, r, pid, local) {
  const me = r.members.find(m => m.pid === pid); if (!me) return;
  const entra = ui.view !== 'lobby'; if (entra) { ui.layer(); ui.game(false); ui.vistos = new Set(); ui.listos = new Set(); ui.frases = {}; ui.eligiendo = false; }
  ui.view = 'lobby'; ui.r = r; ui.pid = pid; const host = r.host === pid, vota = r.step === 'modo' && (host || me.ready); if (vota) ui.eligiendo = false;
  ui.stage[r.mode] ??= MODES[r.mode].versus || MODES[r.mode].etapas ? MODES[r.mode].stages[0].id : LEVELS[r.progress.unlocked].id;
  const html = vota ? modo(ui, r, me, host, local) : grupo(ui, r, me, host, local);
  if (entra || ui.htmlSala !== html) {
    const f = document.activeElement?.dataset?.foco, y = ui.q('.carteles')?.scrollTop;
    ui.scr.innerHTML = html; ui.htmlSala = html; if (y) ui.q('.carteles')?.scrollTo(0, y);
    if (f) ui.q(`[data-foco="${f}"]`)?.focus({ preventScroll: true });
    ui.vistos = new Set(r.members.map(m => m.pid)); ui.listos = new Set(r.members.filter(m => m.ready).map(m => m.pid));
  }
  for (const k in ui.frases) bocadillo(ui, +k);
  ui.scr.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, otra = () => lobby(ui, ui.r, pid, local);
    if (d.ch) { ui.act('char', ui.para ? { ch: +d.ch, pid: ui.para } : +d.ch); }
    else if (d.abre !== undefined) { ui.eligiendo = !ui.eligiendo; ui.para = +d.abre && +d.abre !== pid ? +d.abre : null; otra(); }
    else if (d.voto) ui.act('vote', d.voto);
    else if (d.mapa) { const L = lugares(r, d.modo); ui.stage[d.modo] = L[(L.findIndex(q => q.id === ui.stage[d.modo]) + +d.mapa + L.length) % L.length].id; if (r.mode !== d.modo) ui.act('vote', d.modo); otra(); }
    else if (d.quitar) ui.act('bot', { del: +d.quitar }); else if (d.echar) echar(ui, +d.echar); else if (d.dureza) { const K = Object.keys(NIVELES); ui.act('dif', K[(K.indexOf(r.dif) + 1) % K.length]); } else if (d.aprende) ui.act('aprender', ui.stage.lucha); else if (d.doble) ui.act('doble', d.doble === 'si'); else if (d.reparto) ui.act('reparto', d.reparto); else if (d.dif) ui.act('bot', { level: r.botLevel % (MODES[r.mode].niveles || 3) + 1 });
    else if (d.a === 'listo') ui.act('ready', !me.ready); else if (d.a === 'grupo') ui.act('step', 'grupo'); else if (d.a === 'modo') ui.act('step', 'modo'); else if (d.a === 'cambiar') ui.act('ready', false);
    else if (d.a === 'empezar') ui.act('empezar', ui.stage[r.mode]); else if (d.a === 'sonido') { b.innerHTML = toggleSound() ? I.son : I.mudo; ui.htmlSala = ''; } else if (d.a) ui.act(d.a);
  };
}
const lugares = (r, id) => (MODES[id].etapas ? MODES[id].stages.filter(e => r.libre || abiertas(r.progress).includes(e.id)) : MODES[id].versus ? MODES[id].stages : LEVELS.filter(l => levelIndex(l.id) <= r.progress.unlocked).map(l => ({ id: l.id, name: `${l.id} ${l.name}` })));
function echar(ui, id) {
  const m = ui.r.members.find(q => q.pid === id); if (!m) return;
  ui.layer(`<h2 class="cx">¿Sacar a ${esc(m.name)}?</h2><p>Su sitio queda libre. Podrá volver a entrar con el código.</p><div class="acc"><button class="btn pri" data-k="si">Sacar de la sala</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { ui.layer(); if (k === 'si') ui.act('kick', id); });
}
export function frase(ui, pid, s) { if (ui.view !== 'lobby') return; ui.frases[pid] = { s, fin: performance.now() + 3200 }; bocadillo(ui, pid); }
function bocadillo(ui, pid) {
  const f = ui.frases[pid], el = ui.scr.querySelector(`[data-pid="${pid}"]`), falta = f.fin - performance.now(); if (falta <= 0) { delete ui.frases[pid]; return; } if (!el) return;
  el.querySelector('.bocadillo')?.remove(); const d = document.createElement('div'); d.className = 'bocadillo'; d.textContent = f.s; el.append(d); setTimeout(() => d.remove(), falta);
}
const sonido = () => `<button class="eti ico-s" data-a="sonido" data-foco="son" aria-label="Sonido">${sound.on ? I.son : I.mudo}</button>`;

// ---------- Paso 1: el grupo, una franja por cabro ----------
function grupo(ui, r, me, host, local) {
  const faltan = r.members.filter(m => m.on && !m.ready), libres = MAX_PLAYERS - r.members.length, n = r.members.length;
  const franja = (m, i) => { const q = CHARACTERS[m.ch], w = r.wins[m.pid], salta = m.ready && !ui.listos.has(m.pid) && ui.vistos.has(m.pid);
    return `<article class="franja ${m.on ? '' : 'off'} ${ui.vistos.has(m.pid) ? '' : 'nueva'} ${salta ? 'salta' : ''} ${i > 2 ? 'espejo' : ''}" data-pid="${m.pid}" style="--k:${COLOR[q.id]};--i:${i}">
      <img class="pj" src="${cuerpo(q.id, m.ready && m.pid !== r.host && !m.bot ? '-gana' : '')}" alt="">
      ${host && m !== me ? `<button class="quita" ${m.bot ? 'data-quitar' : 'data-echar'}="${m.pid}" aria-label="Quitar a ${nom(m)}">×</button>` : ''}
      <div class="nom"><b class="an">${nom(m)}</b>${w ? `<small>${w} ${w === 1 ? 'victoria' : 'victorias'}</small>` : ''}
      ${m.bot && host ? '' : `<span class="est ${m.on && !m.ready ? 'no' : ''}">${!m.on ? 'Reconectando' : m.bot ? 'Máquina' : m.pid === r.host ? `${COR}${local ? 'Tú' : 'Anfitrión'}` : m.ready ? `${OK}Listo` : 'Eligiendo'}</span>`}
      ${m.bot && host ? `<span class="par"><button class="est no" data-abre="${m.pid}">Cambiar</button><button class="est no" data-dif="1" aria-label="Dificultad: cambiar">${['Fácil', 'Normal', 'Difícil', 'Imposible'][r.botLevel - 1]}</button></span>` : ''}</div></article>`; };
  const hueco = i => `<article class="franja vacia">${i ? '' : `<button class="mas" data-a="${local ? 'bot' : 'compartir'}" data-foco="mas" aria-label="${local ? 'Añadir máquina' : 'Invitar'}">${MAS}</button>`}<div class="nom"><b class="an">Libre</b>${i ? '' : `<span class="par">${local ? '' : '<button class="est si" data-a="compartir" data-foco="inv">Invitar</button>'}${host ? '<button class="est no" data-a="bot" data-foco="bot">Máquina</button>' : ''}</span>`}</div></article>`;
  return `<div class="sala grupo"><main class="franjas" aria-label="Grupo">${r.members.map(franja).join('')}${Array.from({ length: libres }, (_, i) => hueco(i)).join('')}</main>
    <header class="alto">${rot('estamos-todos', '¿Estamos todos?')}${local ? '' : `<div class="codigo"><span class="an">Sala <b class="cod">${r.code}</b></span><button class="btn min" data-a="compartir" data-foco="cod">Invitar</button></div>`}</header>
    <div class="ei"><button class="eti" data-a="salir" data-foco="salir">Salir</button></div><div class="ed"><span class="eti">${n} de ${MAX_PLAYERS}</span>${sonido()}</div>
    <footer class="bajo"><button class="btn min" data-abre="0" data-foco="abre">Cambiar cabro</button>
    ${host ? `<button class="btn pri gor" data-a="modo" data-foco="ok" ${faltan.length ? 'disabled' : ''}>${faltan.length ? `Falta${faltan.length > 1 ? 'n' : ''} ${faltan.length}` : 'Elegir modalidad'}</button>` : `<button class="btn gor ${me.ready ? '' : 'pri'}" data-a="listo" data-foco="ok" aria-pressed="${me.ready}">${me.ready ? 'Esperad, no estoy' : 'Estoy listo'}</button>`}
    <button class="btn min" data-a="say" data-foco="say">Frases</button></footer>${ui.eligiendo ? selector(ui, r, me) : ''}</div>`;
}
function selector(ui, r, me) {
  const t = r.members.find(m => m.bot && m.pid === ui.para) || me, c = CHARACTERS[t.ch], P = PELEA[c.id];
  return `<section class="selector" style="--k:${COLOR[c.id]}" role="dialog" aria-label="Elegir cabro">${rot('elige-tu-cabro', 'Elige a tu cabro')}
    <figure class="grande" aria-hidden="true"><img src="${cuerpo(c.id)}" alt=""><b class="an">${c.name}</b></figure>
    <div class="reja">${CHARACTERS.map((q, i) => { const o = r.members.find(m => m.ch === i && m !== t && !m.bot), no = !r.chars.includes(i);
      return `<button class="cab" data-ch="${i}" data-foco="ch${i}" style="--k:${COLOR[q.id]}" aria-pressed="${t.ch === i}" ${o || no ? 'disabled' : ''}><img src="${cuerpo(q.id)}" alt=""><b class="an">${q.name}</b>${o || no ? `<small>${no ? 'Bloqueado' : nom(o)}</small>` : ''}</button>`; }).join('')}</div>
    <div class="dato"><img src="${cuerpo(c.id, '-golpe')}" alt=""><p><b class="an">${c.name}: ${P.nombres.especial}</b>${P.desc}. <i class="golpes">${[['poder', P.nombres.especial], ['poder', `Mantener: ${P.nombres.cargado}`], ['trago', P.trago.nombre], ['super', P.nombres.super]].map(([k, n]) => `<span><kbd data-ctl="${k}"></kbd>${n}</span>`).join(' ')}</i>${!INICIALES.includes(c.id) && !t.bot && !jugables(r.progress).includes(t.ch) ? ` En la aventura se une más adelante.` : ''}${LISTOS[c.id] ? '' : ' Su duelo aún se está dibujando: allí te tocará Rodrigo o Charles.'}</p><button class="btn pri" data-abre="0" data-foco="hecho">Me lo quedo</button></div></section>`;
}

// ---------- Paso 2: la modalidad ----------
// Arena: todos contra todos, equipos al azar o las personas contra la máquina
const luces = n => (n ? ` · ${'★'.repeat(n)}${'☆'.repeat(3 - n)}` : '');
const REPARTE = { todos: 'Todos contra todos', azar: 'Equipos al azar', maquina: 'Contra la máquina', fiesta: 'Fiesta' };
const equipos = r => { const K = Object.keys(REPARTE).filter(k => k === 'todos' || k === 'fiesta' || r.members.length > 2 && (k !== 'maquina' || r.members.some(m => m.bot))), i = Math.max(0, K.indexOf(r.reparto)); return `<button class="est no dureza" data-reparto="${K[(i + 1) % K.length]}" data-foco="reparto" aria-label="Forma de jugar: cambiar">${REPARTE[K[i]]}</button>`; };
function modo(ui, r, me, host, local) {
  const M = MODES[r.mode], gente = r.members.filter(m => !m.bot), solo = gente.length === 1, faltan = gente.filter(m => m.on && !m.ready), turno = M.turnos ? r.turno.map(p => r.members.find(m => m.pid === p)).filter(Boolean) : [], cambia = (M.turnos ? turno.slice(0, 2) : gente).filter(m => !m.bot && m.want !== m.ch), sin = M.versus && r.members.length < 2, jefe = gente.find(m => m.pid === r.host);
  const carta = m => { const v = gente.filter(q => r.votes[q.pid] === m.id), k = CARTEL[m.id], L = lugares(r, m.id), st = L.find(q => q.id === ui.stage[m.id]) || L[m.versus || r.libre ? 0 : L.length - 1]; ui.stage[m.id] = st.id; const fi = m.id === 'bronca' && r.reparto === 'fiesta';
    return `<article class="cartel m-${m.id} ${r.mode === m.id ? 'on' : ''}"><button class="tapa" data-voto="${m.id}" data-foco="v${m.id}" aria-pressed="${r.votes[me.pid] === m.id}" aria-label="${solo ? 'Jugar' : 'Votar'} ${m.name}"></button>
      <div class="dibu n${k.who.length}" style="--f:url(\'${new URL(vista(m.id, st.id), document.baseURI)}\')">${k.who.map(([w, p]) => `<img src="${cuerpo(w, p)}" alt="">`).join('')}<span class="n">${k.n}${m.etapas ? luces(estrellas(r.progress, st.id)) : ''}</span></div>
      <div class="inf">${titulo(TITULO[m.id]) ? `<img class="tit" src="${titulo(TITULO[m.id])}" alt="${m.name}">` : `<b class="an tit">${m.name}</b>`}<b class="an sub">${fi ? 'La fiesta' : m.id === 'bronca' && r.reparto !== 'todos' && r.members.length > 2 ? 'Por equipos' : m.id === 'lucha' && r.doble ? 'Dos contra dos' : k.tag}</b><p>${fi ? 'Tres pruebas cortas. Quien más debe, paga' : m.id === 'lucha' && r.doble ? 'Cada uno lleva dos cabros y los releva' : k.txt}</p>
      ${host && fi ? '<div class="lugar"><span>Tres pruebas seguidas</span></div>' : host ? `<div class="lugar"><button data-mapa="-1" data-modo="${m.id}" data-foco="a${m.id}" aria-label="Anterior">${FLE(-1)}</button><span>${st.name}</span><button data-mapa="1" data-modo="${m.id}" data-foco="s${m.id}" aria-label="Siguiente">${FLE(1)}</button></div>` : ''}<div class="ops">${host && m.etapas ? `<button class="est no dureza" data-dureza="1" data-foco="dureza" aria-label="Dificultad: cambiar">Dificultad: ${NIVELES[r.dif].nombre}</button>` : ''}${host && m.id === 'bronca' ? equipos(r) : ''}${host && m.id === 'lucha' ? `<button class="est no dureza" data-doble="${r.doble ? 'no' : 'si'}" data-foco="doble" aria-label="Forma de duelo: cambiar">${r.doble ? 'Por parejas' : '1 contra 1'}</button>` : ''}${local && m.id === 'lucha' ? '<button class="est no dureza" data-aprende="1" data-foco="aprende" aria-label="Aprender a pelear">Aprender</button>' : ''}</div>
      <div class="votos">${v.map(q => `<i style="--k:${col(q)}"><img src="${retrato(CHARACTERS[q.ch].id)}" alt="${nom(q)}"></i>`).join('') || (solo ? '' : '<em>Sin votos</em>')}</div></div></article>`; };
  const nota = sin ? 'Hace falta un rival. Vuelve a la sala e invita a alguien o añade una máquina.' : faltan.length ? `Esperando a ${faltan.map(nom).join(', ')}` : M.turnos ? `Pelean ${turno.slice(0, 2).map(m => `${nom(m)}${m.bot || m.want === m.ch ? '' : ` (con ${CHARACTERS[m.ch].name})`}`).join(' y ')}${turno.length > 2 ? `. Después: ${turno.slice(2).map(nom).join(', ')}` : ''}` : cambia.length ? `Cabros por rescatar: ${cambia.map(m => `${nom(m)} jugará con ${CHARACTERS[m.ch].name}`).join(', ')}` : solo ? '' : host ? 'Gana la más votada. Si hay empate, decides tú' : `Gana la más votada. Empieza ${nom(jefe)}`;
  return `<div class="sala modo m-${r.mode}"><header class="alto">${rot('a-que-jugamos', '¿A qué jugamos?')}</header><main class="carteles">${MENU.map(k => carta(MODES[k])).join('')}</main>
    <footer class="bajo">${host ? '<button class="btn min" data-a="grupo" data-foco="atras">Volver a la sala</button>' : '<button class="btn min" data-a="cambiar" data-foco="atras">Cambiar cabro</button>'}
    ${host ? `<button class="btn gor juega" data-a="empezar" data-foco="ok" ${sin || faltan.length ? 'disabled' : ''}>Jugar ${M.name}</button>` : `<span class="btn gor juega quieto">Va ganando ${M.name}</span>`}
    <span class="nota">${nota}${!M.versus && host && r.dirty ? ' <button class="btn min" data-a="guardar" data-foco="guardar">Guardar partida</button>' : ''}</span></footer></div>`;
}

// ---------- Presentación antes de pelear ----------
// El sitio al fondo y los rivales encima. Al acabar se abren y dejan ver la pelea. Igual para los tres modos.
const EQUIPO = ['#ff8a1f', '#2f8fff'];
const TIPO = { duelo: 'duelo', lucha: 'duelo', parejas: 'duelo', etapas: 'etapa', aventura: 'etapa' };
export function presenta(ui, r, mode, lugar, ms, id) {
  const tipo = TIPO[mode] || 'arena', duel = tipo === 'duelo', T = r.turno?.length ? r.turno.map(p => r.members.find(m => m.pid === p)).filter(Boolean) : r.members, L = duel ? T.slice(0, 2) : r.eqs && mode === 'bronca' ? [...r.members].sort((a, b) => r.eqs[a.pid] - r.eqs[b.pid]) : r.members, E = !duel && mode === 'bronca' && r.eqs, cola = duel ? T.slice(2) : [], d = document.createElement('div');
  const lado = (m, i) => { const c = CHARACTERS[m.ch], f = `lucha/cara/${c.id}.webp`, grande = duel && ['rodrigo', 'charles'].includes(c.id) && has(f);
    return `<div class="lado" style="--k:${E ? EQUIPO[E[m.pid]] : col(m)};--i:${i}"><i class="vel"></i><img class="${grande ? 'busto' : 'cuerpo'}" src="${grande ? assets.url(f) : cuerpo(c.id)}" alt=""><div class="placa"><b class="an">${nom(m)}</b><small>${PELEA[c.id].nombres.especial}</small></div></div>`; };
  const t = titulo(duel ? 'vs' : tipo === 'arena' ? 'a-pelear' : 'aventura');
  d.className = `presenta v-${tipo} de${L.length}`; d.style.setProperty('--ms', `${ms}ms`); d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<div class="sitio" style="--f:url('${new URL(vista(mode, id), document.baseURI)}')"></div>${L.map(lado).join('')}<i class="fogonazo"></i><div class="golpe">${t ? `<img src="${t}" alt="">` : duel ? 'VS' : '¡A pelear!'}</div><p class="rotulo"><b class="an">${esc(lugar)}</b><span>${mode === 'parejas' ? 'Por parejas, con relevo' : duel ? 'Al mejor de 3' : E ? 'Naranjas contra azules' : tipo === 'arena' ? 'Todos contra todos' : 'Todos juntos'}${cola.length ? `. Después: ${cola.map(nom).join(', ')}` : ''}</span></p>`;
  ui.hudEl.append(d); setTimeout(() => d.remove(), ms);
}

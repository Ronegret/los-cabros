// Marcador de las peleas («El que pierde, paga») y tique final. La apariencia está en marcador.css
import { CHARACTERS, KI_MAX, FX } from '../../shared/config.js';
import { CABROS } from '../../shared/cabros/index.js';
import { COLEGA } from '../../shared/duel.js';
import { MODES, esLucha } from '../../shared/modes.js';
import { LISTOS } from '../../shared/lucha/golpes.js';
import { pose, titulo, has, assets, face } from './assets.js';
import { COLOR, esc } from './comun.js';
import { input, tecla } from './input.js';

const cara = id => { const f = [`lucha/busto/${id}.webp`, `lucha/cara/${id}.webp`, `marcador/c-${id}.webp`].find(has); return f ? assets.url(f) : face(id); }; // primero los retratos de cómic
// En la arena nueva, el retrato de cómic de quien ya lo tiene
const dibujada = id => { const f = input.bronca && ['busto', 'cara'].map(q => `lucha/${q}/${id}.webp`).find(has); return f && assets.url(f); };
const cid = m => input.bronca && input.trajes?.get(m.pid)?.id || CHARACTERS[m.ch].id;
const mote = m => input.bronca && input.trajes?.get(m.pid)?.nom || m.mote || (m.bot ? CHARACTERS[m.ch].name : m.name), tono = m => input.bronca && input.trajes?.get(m.pid)?.col || COLOR[cid(m)];
const eq = m => input.bronca && input.equipos?.get(m.pid), EQ = ['#ff8a1f', '#2f8fff'], EQN = ['NARANJA', 'AZUL'];
const chapas = (n, t) => Array.from({ length: t }, (_, i) => `<span class="chapa${i < n ? '' : ' no'}"></span>`).join('');
const txt = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
const x = (el, v) => { const t = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(3)})`; if (el && el.dataset.v !== t) { el.dataset.v = t; el.style.transform = t; } };
const MIO = '<div class="mio"><b class="t1"></b><b class="t2"></b><b class="t3"></b><div class="fx"></div></div>';

export function marcaArena(who, s, pid) {
  return `<div class="mk${input.bronca ? ' bronca' : ''}"><div class="posa min"></div>${MIO}<div class="cuentas">${s.p.map((p, i) => { const q = who(p.id), e = q && eq(q), corte = i && e !== undefined && e !== null && e !== eq(who(s.p[i - 1].id) || q) ? '<i class="corte cx">VS</i>' : ''; return q ? `${corte}<div class="cuenta${p.id === pid ? ' yo-soy' : ''}" data-a="${p.id}" style="--c:${EQ[e] || tono(q)}"><img class="cara" src="${dibujada(cid(q)) || cara(cid(q))}" alt=""><div class="n">${esc(mote(q))}</div><div class="e"></div><div class="vidas"></div><span class="trg"></span><div class="ki"><i></i></div></div>` : ''; }).join('')}</div></div><div class="arma cx"></div>`;
}
export function pintaArena(ui, mk, s, clock) {
  txt(mk.querySelector('.posa'), s.v.cd ? '' : clock(s.v.t)); mk.querySelector('.posa').style.visibility = s.v.cd < 0 ? 'hidden' : '';
  for (const p of s.p) {
    const el = mk.querySelector(`[data-a="${p.id}"]`); if (!el) continue;
    const n = Math.round(p.u.pct), ki = p.m[13], c = el.classList, e = el.querySelector('.e');
    if (n > (el.n || 0)) { c.remove('sube'); void e.offsetWidth; c.add('sube'); } el.n = n;
    txt(e, p.s === 2 ? 'PAGADO' : `${n} €`); c.toggle('m2', !p.u.fi && n >= 60 && n < 110); c.toggle('m3', p.u.fi ? p.u.fi === 2 : n >= 110 && p.s !== 2); c.toggle('fi', !!p.u.fi); c.toggle('fuera', p.s === 2);
    if (el.v !== p.u.lives) { el.v = p.u.lives; el.querySelector('.vidas').innerHTML = p.u.fi ? '' : chapas(p.u.lives, 3); }
    x(el.querySelector('.ki i'), ki / KI_MAX); el.querySelector('.ki').classList.toggle('lleno', ki >= 99.5);
    trago(el.querySelector('.trg'), ui.r.members.find(m => m.pid === p.id), p);
  }
}
export function marcaDuelo(who, s, pid) {
  const B = d => (s.v?.eq ? `<div class="banca ${d}"><img alt=""><span class="vaso"><i class="pierde"></i><i class="birra"></i></span><em></em>${s.v.eq[0].z || s.v.eq[1].z ? '<span class="ter"><img alt=""><i></i></span>' : ''}</div>` : '');
  const L = (id, d) => { const q = who(id); return q ? `<div class="jarra ${d}" data-j="${id}"><div class="asa"></div><div class="vaso"><i class="pierde"></i><i class="birra"></i><span class="espuma"></span></div></div><div class="duelista ${d}${q.mote ? ' deuda' : ''}" data-l="${id}" data-ch="${q.ch}" style="--c:${COLOR[cid(q)]}"><img class="cara" src="${has(`lucha/cara/${cid(q)}.webp`) ? assets.url(`lucha/cara/${cid(q)}.webp`) : cara(cid(q))}" alt=""><span class="n">${esc(nom(q))}</span><span class="rondas"></span><span class="trg"></span></div><div class="kid ${d}${id === pid ? ' mia' : ''}" data-k2="${id}" style="--c:${COLOR[cid(q)]}"><i></i><em>SÚPER</em></div>` : ''; };
  return `<div class="mk duelo${s.v?.eq ? ' par' : ''}">${B('i')}${B('d')}${L(s.v?.a, 'i')}${L(s.v?.b, 'd')}<div class="posa"></div>${MIO}</div>`;
}
export function pintaDuelo(mk, s) {
  if (s.v.eq) s.v.eq.forEach((E, i) => pintaBanca(mk, E, i));
  const v = s.v; txt(mk.querySelector('.posa'), v.phase === 'cd' && !v.fijo ? '' : String(Math.ceil(v.t)));
  for (const id of [v.a, v.b]) {
    const p = s.p.find(q => q.id === id), j = mk.querySelector(`[data-j="${id}"]`); if (!p || !j) continue;
    const hp = p.hp / p.mx, d = mk.querySelector(`[data-l="${id}"]`), k = mk.querySelector(`[data-k2="${id}"]`);
    x(j.querySelector('.pierde'), (p.u.sub || p.hp) / p.mx); x(j.querySelector('.birra'), hp); j.querySelector('.espuma').style.left = `${hp * 100}%`; j.classList.toggle('poca', hp < 0.25);
    if (d.v !== p.u.wins) { d.v = p.u.wins; d.querySelector('.rondas').innerHTML = chapas(p.u.wins, v.m || 2); }
    x(k.firstChild, p.m[13] / KI_MAX); k.classList.toggle('lleno', p.m[13] >= 99.5); trago(d.querySelector('.trg'), { ch: +d.dataset.ch }, p);
  }
}
// Por parejas: el retrato grande es quien pelea y el pequeño quien espera, con su vida y si puede salir ya
const retrato = c => (has(`lucha/cara/${c}.webp`) ? assets.url(`lucha/cara/${c}.webp`) : cara(c));
function pintaBanca(mk, E, i) {
  const el = mk.querySelectorAll('.banca')[i], d = mk.querySelectorAll('.duelista')[i], k = mk.querySelectorAll('.kid')[i]; if (!el || !d) return;
  if (el.c !== E.c) { el.c = E.c; el.firstChild.src = retrato(E.c); d.querySelector('.cara').src = retrato(E.f); const n = CHARACTERS.findIndex(c => c.id === E.f); d.dataset.ch = n; for (const q of [d, k]) q?.style.setProperty('--c', COLOR[E.f]); el.style.setProperty('--c', COLOR[E.c]); txt(d.querySelector('.n'), CHARACTERS[n].name); }
  x(el.querySelector('.pierde'), (E.hp > 0 ? E.rojo : 0) / E.mx); x(el.querySelector('.birra'), E.hp / E.mx); el.classList.toggle('fuera', E.hp <= 0); el.classList.toggle('lista', E.ay || E.re); const T = el.querySelector('.ter'); if (T && E.z) { if (T.c !== E.z.c) { T.c = E.z.c; T.firstChild.src = retrato(E.z.c); } x(T.lastChild, E.z.hp / E.z.mx); T.classList.toggle('fuera', E.z.hp <= 0); } txt(el.querySelector('em'), E.hp <= 0 ? 'FUERA' : E.ay ? 'LISTO' : '');
}
const trago = (el, m, p) => txt(el, p.u.tr > 0 && m ? `${CABROS[cid(m)].pelea?.trago.nombre || ''} ${p.u.tr}` : '');
// Lo que solo le importa a quien juega: su trago disponible, el súper y los efectos del alcohol
export function pintaMio(mk, m, me, P) {
  input.colega = P?.u.as || 0; if (!m) return; const T = CABROS[me.cab || cid(m)].pelea?.trago, dedo = input.control === 'tactil'; // en el móvil ya lo dicen los propios botones
  txt(mk.querySelector('.t1'), !dedo && T && me.tn > 0 && P?.s === 0 ? `${tecla('trago')}: ${T.nombre.toLowerCase()}${me.tn > 1 ? ` x${me.tn}` : ''}` : '');
  txt(mk.querySelector('.t2'), !dedo && me.ki >= 99.5 ? `${tecla('super')}: ¡súper listo!` : '');
  if (me.co >= 0) { txt(mk.querySelector('.t3'), dedo || !me.co ? '' : [me.co & 1 && `${tecla('compa')}: ayuda`, me.co & 2 && `mantén ${tecla('compa')}: relevo`].filter(Boolean).join(' · ')); return; }
  txt(mk.querySelector('.t3'), P?.u.as !== undefined && P.s === 0 && !dedo ? `${CHARACTERS.find(c => c.id === COLEGA[cid(m)]).name} ${P.u.as > 0 ? `vuelve en ${P.u.as}` : `te ayuda: ${tecla('colega') || 'RB'}`}` : '');
  const fx = mk.querySelector('.fx'), h = me.fx.map((v, i) => (v > 0 ? `<span style="--c:${FX[i].color}">${FX[i].name} ${Math.ceil(v)}</span>` : '')).join(''); if (fx && fx.dataset.h !== h) { fx.dataset.h = h; fx.innerHTML = h; }
}

// ---------- Final ----------
const gano = (modo, c) => (modo === 'bronca' && has(`lucha/busto/${c}.webp`) ? assets.url(`lucha/busto/${c}.webp`) : (esLucha(modo) || modo === 'bronca') && has(`lucha/cara/${c}-gana.webp`) ? assets.url(`lucha/cara/${c}-gana.webp`) : pose(c, 'win'));
const nom = m => (input.bronca && m.bot && input.trajes?.get(m.pid)?.nom || m.mote || (m.bot ? CHARACTERS[m.ch].name : m.name)), n1 = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const linea = m => { const t = CABROS[cid(m)].pelea?.trago; return `${t && m.drinks ? n1(Math.round(m.drinks), ...(t.cuenta || ['trago', 'tragos'])) : n1(Math.round(m.drinks || 0), 'trago', 'tragos')}, ${n1(Math.round(m.deaths || 0), 'caída', 'caídas')}`; };
function datos(R) {
  const lugar = R.rows[0]?.fiesta ? 'La fiesta' : MODES[R.mode].stages.find(q => q.id === R.level)?.name || '', min = Math.max(1, Math.round(R.time / 60)), filas = [...R.rows].reverse(), gana = R.rows.find(q => q.pid === R.winner), paga = R.rows.find(q => q.pid === R.paga);
  return { sub: `${lugar}. ${n1(R.rows.length, 'cabro', 'cabros')}. ${n1(min, 'minuto', 'minutos')}.`, filas, gana, paga, eq: gana && gana.eq !== undefined ? gana.eq : null, sello: paga && (MODES[R.mode].torneo && paga.bot ? 'LA MÁQUINA' : nom(paga).toUpperCase()), total: R.rows.reduce((a, r) => a + Math.round(r.paga || 0), 0) };
}
// Por parejas gana quien está peleando al final, no el primero que se eligió
const remata = m => m.acaba || cid(m);
// Quien gana, en cómic: retrato con la jarra si lo tiene y, si no, de cuerpo entero
const heroe = c => { const f = [`lucha/cara/${c}-gana.webp`, `sala/${c}-gana.webp`, `sala/${c}.webp`].slice(LISTOS[c] ? 0 : 1).find(has); return `<img class="pj${f?.startsWith('lucha') ? ' busto' : ''}" src="${f ? assets.url(f) : pose(c, 'win')}" alt="">`; };
const GOTAS = '<svg class="gotas" viewBox="0 0 60 60" aria-hidden="true"><g fill="#8fdcff" stroke="#240F08" stroke-width="3"><path d="M12 6c5 8 7 11 7 15a7 7 0 0 1-14 0c0-4 2-7 7-15z"/><path d="M48 14c4 7 6 9 6 13a6 6 0 0 1-12 0c0-4 2-6 6-13z"/></g></svg>';
// Marco común de los tres modos: a la izquierda los protagonistas y a la derecha el tique
export function marco({ color, clase = '', izq, donde, filas, total, sello, pagador, botones }) {
  return `<div class="mk final ${clase}${filas.length > 4 ? ' n5' : ''}" style="--k:${color}"><i class="rayos"></i><i class="suelo"></i><div class="escena"><div class="gan">${izq}</div>
    <div class="tique"><h4>LA CUENTA</h4><p class="donde">${donde}</p>${filas.map((f, i) => `<div class="f${f.paga ? ' debe' : ''}" style="--i:${i};--c:${f.color}"><img src="${f.cara}" alt=""><span><b>${esc(f.nombre)}</b>${f.txt}</span><span class="eu">${f.eu}</span></div>`).join('')}<div class="tot"><span>TOTAL</span><span data-suma="${total}">${total} €</span></div>
      ${pagador ? `<div class="moroso" aria-hidden="true"><img src="${pagador}" alt="">${GOTAS}</div>` : ''}${sello ? `<div class="sello cae" style="--z:${Math.min(1, 12 / sello.length).toFixed(2)}">${sello}</div>` : ''}</div></div>
    <div class="bajo">${botones}</div></div>`;
}
// El total sube mientras caen las líneas. Si se pide menos movimiento, sale ya sumado
export function suma(raiz) {
  const e = raiz.querySelector('[data-suma]'), n = +e?.dataset.suma; if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t0 = performance.now() + 1700; e.textContent = '0 €';
  const f = t => { if (!e.isConnected) return; const k = Math.max(0, Math.min(1, (t - t0) / 800)); txt(e, `${Math.round(n * k)} €`); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
// Lo que casi nunca se usa va detrás de los tres puntos
const otras = L => { L = L.filter(Boolean); return L.length ? `<button class="btn puntos" data-mas aria-label="Más opciones"><svg viewBox="0 0 24 24" width="24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.6"/><circle cx="12" cy="12" r="2.6"/><circle cx="19" cy="12" r="2.6"/></svg></button><div class="otras" hidden>${L.map(([k, t]) => `<button class="op" data-k="${k}">${t}</button>`).join('')}</div>` : ''; };
export function final(R, host) {
  const D = datos(R), g = D.gana, c = g && remata(g), premio = R.awards[0], quien = premio && R.rows.find(q => q.pid === premio.pid), rt = m => dibujada(cid(m)) || cara(cid(m));
  const eq = D.eq, tit = eq !== null ? `<h1 class="eqt">Gana el equipo ${EQN[eq].toLowerCase()}</h1>` : c ? (titulo(`gana-${c}`) ? `<h1 aria-label="Gana ${esc(nom(g))}"><img src="${titulo(`gana-${c}`)}" alt=""></h1>` : `<h1>Gana ${esc(nom(g))}</h1>`) : '<h1>Empate</h1>', otro = g && !g.bot && g.name !== CHARACTERS[g.ch].name;
  return marco({
    color: eq !== null ? EQ[eq] : c ? COLOR[c] : '#7a4a9a', izq: `${tit}${c ? heroe(c) : ''}<div class="placa">${eq !== null ? `<p>${R.rows.filter(q => q.eq === eq).map(q => esc(mote(q))).join(', ').replace(/, ([^,]*)$/, ' y $1')}</p>` : otro ? `<b>${esc(g.name)}</b>` : ''}${g && MODES[R.mode].torneo ? '<p class="campeon">Campeón del torneo</p>' : premio ? `<p>${premio.title}: ${esc(nom(quien))}, ${premio.text}</p>` : ''}${R.sigue ? `<p>Ahora: ${R.sigue.map(esc).join(' contra ')}</p>` : ''}</div>`,
    donde: esc(D.sub), filas: D.filas.map(m => ({ cara: rt(m), nombre: nom(m), txt: linea(m), eu: `${Math.round(m.paga || 0)} €`, paga: m === D.paga, color: COLOR[cid(m)] })), total: D.total, sello: D.paga ? `PAGA ${eq !== null ? `EL ${EQN[1 - eq]}` : esc(D.sello)}` : '', pagador: D.paga && D.paga !== g ? rt(D.paga) : '',
    botones: host ? `<button class="btn pri gor" data-k="otra">${R.sigue ? 'Siguiente duelo' : 'Revancha'}</button><button class="btn" data-k="modalidad">Otro juego</button>${otras([!window.__DEMO__ && ['foto', 'Guardar foto'], ['lobby', 'Volver a la sala']])}` : `<span class="nota">El anfitrión decide qué viene ahora</span>${window.__DEMO__ ? '' : '<button class="btn" data-k="foto">Guardar foto</button>'}`,
  });
}
// La aventura se gana entre todos: la misma cuenta, pero esta vez invita la casa
export function finalEtapa(R, E, reloj, host) {
  const U = (R.unlocked || []).map(i => CHARACTERS[i]), N = U[0], n = v => Math.round(v || 0), cuerpo = (id, i) => `<img style="--i:${i}" src="${has(`sala/${id}.webp`) ? assets.url(`sala/${id}.webp`) : pose(id, 'win')}" alt="">`;
  return marco({
    color: N ? COLOR[N.id] : '#12a5a0', clase: 'coop', izq: `<h1>${E.fin}</h1><div class="panda de${R.rows.length}">${R.rows.map((r, i) => cuerpo(cid(r), i)).join('')}</div><div class="placa">${N ? `<b>¡${U.map(c => c.name).join(' y ')} se ${U.length > 1 ? 'unen' : 'une'} a la pandilla!</b>` : ''}<p>${E.nombre}, en ${reloj}${R.record ? '. ¡Récord!' : ''}</p></div>`,
    donde: esc(E.nombre), filas: R.rows.map(r => ({ cara: cara(cid(r)), nombre: nom(r), txt: `${n1(n(r.kills), 'tumbado', 'tumbados')}, ${n1(n(r.chapas), 'moneda', 'monedas')}`, eu: '0 €', color: COLOR[cid(r)] })), total: 0, sello: 'INVITA LA CASA',
    botones: host ? `<button class="btn pri gor" data-k="${R.next ? 'sigue' : 'otra'}">${R.next ? 'Siguiente etapa' : 'Jugar otra vez'}</button><button class="btn" data-k="modalidad">${window.__ETAPA__ ? 'Elegir etapa' : 'Otro juego'}</button>${otras([R.next && ['otra', 'Repetir esta etapa'], !window.__ETAPA__ && ['guardar', 'Guardar partida'], !window.__ETAPA__ && ['lobby', 'Volver a la sala']])}` : '<span class="nota">El anfitrión decide qué viene ahora</span>',
  });
}
// Barrilazo: entre todos contra la bodega, o todos contra todos
export function finalBarril(R, reloj, host) {
  const g = R.rows.find(r => r.pid === R.winner), bien = R.logro, eq = R.todos === 2 && g ? ['naranjas', 'azules'][R.eq] : '', pj = eq ? R.rows.filter(r => r.eq === R.eq) : g ? [g] : R.rows, L = R.rows.at(-1), cuerpo = (id, i) => `<img style="--i:${i}" src="${has(`sala/${id}.webp`) ? assets.url(`sala/${id}.webp`) : pose(id, 'win')}" alt="">`;
  return marco({
    color: !bien ? '#6a3a4a' : eq ? ['#d9691a', '#2b6bd0'][R.eq] : g ? COLOR[cid(g)] : '#c8601c', clase: 'coop', izq: `<h1>${eq ? `Ganan los ${eq}` : R.todos ? g ? `Gana ${esc(nom(g))}` : 'Empate' : bien ? '¡Mundo superado!' : 'Os han echado'}</h1><div class="panda de${pj.length}">${pj.map((r, i) => cuerpo(cid(r), i)).join('')}</div><div class="placa"><p>${R.todos ? `${eq ? 'El equipo que aguantó' : 'El último en pie'}, en ${reloj}` : bien ? `Ocho pantallas en ${reloj}` : `Habéis llegado a la pantalla ${R.ronda + 1} de 8`}</p></div>`,
    donde: MODES.barriles.stages.find(e => e.id === R.level)?.name || 'La bodega', filas: R.rows.map(r => ({ cara: cara(cid(r)), nombre: nom(r), txt: R.todos ? `${n1(r.wins, 'ronda', 'rondas')}, ${n1(r.cajas, 'caja', 'cajas')}` : `${n1(r.kills, 'tumbado', 'tumbados')}, ${n1(r.salva, 'rescate', 'rescates')}`, eu: `${r.paga} €`, color: COLOR[cid(r)], paga: R.todos && (eq ? r.eq !== R.eq : r === L && r !== g) })), total: R.rows.reduce((t, r) => t + r.paga, 0), sello: eq ? `PAGAN LOS ${['AZULES', 'NARANJAS'][R.eq]}` : R.todos ? `PAGA ${esc(nom(L)).toUpperCase()}` : bien ? 'INVITA LA CASA' : 'A FREGAR',
    botones: host ? bien && R.sig ? `<button class="btn pri gor" data-k="sig">Siguiente mundo</button><button class="btn" data-k="otra">Repetir</button>${otras([['modalidad', 'Otro juego'], ['lobby', 'Volver a la sala']])}` : `${!bien && R.ronda ? `<button class="btn pri gor" data-k="desde">Seguir en la pantalla ${R.ronda + 1}</button><button class="btn" data-k="otra">Empezar de cero</button>` : `<button class="btn pri gor" data-k="otra">${bien ? 'Jugar otra vez' : 'Intentarlo otra vez'}</button>`}<button class="btn" data-k="modalidad">Otro juego</button>${otras([['lobby', 'Volver a la sala']])}` : '<span class="nota">El anfitrión decide qué viene ahora</span>',
  });
}
// Pompazo: entre todos contra los malos, por equipos o individual
export function finalPompa(R, reloj, host) {
  const g = R.rows.find(r => r.pid === R.winner), bien = R.logro, eq = R.todos === 2 && g ? ['naranjas', 'azules'][R.eq] : '', pj = eq ? R.rows.filter(r => r.eq === R.eq) : g ? [g] : R.rows, L = R.rows.at(-1), cuerpo = (id, i) => `<img style="--i:${i}" src="${has(`sala/${id}.webp`) ? assets.url(`sala/${id}.webp`) : pose(id, 'win')}" alt="">`;
  return marco({
    color: !bien ? '#6a3a4a' : eq ? ['#d9691a', '#2b6bd0'][R.eq] : g ? COLOR[cid(g)] : '#c8601c', clase: 'coop', izq: `<h1>${eq ? `Ganan los ${eq}` : R.todos ? g ? `Gana ${esc(nom(g))}` : 'Empate' : bien ? '¡Juego pasado!' : 'Os han encerrado'}</h1><div class="panda de${pj.length}">${pj.map((r, i) => cuerpo(cid(r), i)).join('')}</div><div class="placa"><p>${R.todos ? `${eq ? 'El equipo que' : 'Quien'} más rivales encerró, en ${reloj}` : bien ? `Las ${R.de} pantallas, en ${reloj}` : `Habéis llegado a la pantalla ${R.ronda} de ${R.de}`}</p></div>`,
    donde: MODES.burbujas.stages.find(e => e.id === R.level)?.name || 'Pompazo', filas: R.rows.map(r => ({ cara: cara(cid(r)), nombre: nom(r), txt: R.todos ? `${n1(r.wins, 'punto', 'puntos')}, ${n1(r.deaths, 'vez', 'veces')} dentro de una pompa` : `${r.puntos.toLocaleString('es-ES')} puntos, ${n1(r.kills, 'malo', 'malos')}`, eu: `${r.paga} €`, color: COLOR[cid(r)], paga: R.todos && (eq ? r.eq !== R.eq : r === L && r !== g) })), total: R.rows.reduce((t, r) => t + r.paga, 0), sello: eq ? `PAGAN LOS ${['AZULES', 'NARANJAS'][R.eq]}` : R.todos ? `PAGA ${esc(nom(L)).toUpperCase()}` : bien ? 'INVITA LA CASA' : 'A FREGAR',
    botones: host ? R.sig ? `<button class="btn pri gor" data-k="sig">Seguir desde esta etapa</button><button class="btn" data-k="otra">Desde el principio</button>${otras([['modalidad', 'Otro juego'], ['lobby', 'Volver a la sala']])}` : `<button class="btn pri gor" data-k="otra">${bien ? 'Jugar otra vez' : 'Intentarlo otra vez'}</button><button class="btn" data-k="modalidad">Otro juego</button>${otras([['lobby', 'Volver a la sala']])}` : '<span class="nota">El anfitrión decide qué viene ahora</span>',
  });
}
// Cabrochís: quien gana, las fichas que metió cada uno y quien paga
export function finalParchis(R, reloj, host) {
  const g = R.rows.find(r => r.pid === R.winner), L = R.rows.at(-1), G = R.parejas ? R.rows.filter(r => r.bando) : g ? [g] : [], P = R.rows.filter(r => !r.bando), figura = r => `<img src="${has(`sala/${cid(r)}-gana.webp`) ? assets.url(`sala/${cid(r)}-gana.webp`) : has(`sala/${cid(r)}.webp`) ? assets.url(`sala/${cid(r)}.webp`) : pose(cid(r), 'win')}" alt="">`;
  return marco({
    color: g ? COLOR[cid(g)] : '#7a4a9a', clase: 'coop', izq: `<h1>${g ? `Gana${G.length > 1 ? 'n' : ''} ${G.map(r => esc(nom(r))).join(' y ')}` : 'Empate'}</h1><div class="panda de${G.length || 1}">${G.map(figura).join('')}</div><div class="placa"><p>${R.todas ? `${R.me === 4 ? 'Todas sus' : R.parejas ? 'Cuatro' : 'Dos'} fichas en el barril, en ${reloj}` : `Iba${G.length > 1 ? 'n' : ''} por delante al cerrar el bar, en ${reloj}`}</p></div>`,
    donde: MODES.parchis.stages.find(q => q.id === R.level)?.name || 'La mesa del bar', filas: R.rows.map(r => ({ cara: cara(cid(r)), nombre: nom(r), txt: `${n1(r.metas || 0, 'ficha', 'fichas')} en el barril, ${n1(r.kills || 0, 'comida', 'comidas')}`, eu: `${r.paga} €`, color: COLOR[cid(r)], paga: R.parejas ? !r.bando : r === L && r !== g })), total: R.rows.reduce((t, r) => t + r.paga, 0), sello: R.parejas ? `PAGAN ${P.map(r => esc(nom(r)).toUpperCase()).join(' Y ')}` : L && L !== g ? `PAGA ${esc(nom(L)).toUpperCase()}` : '',
    botones: host ? `<button class="btn pri gor" data-k="otra">Revancha</button><button class="btn" data-k="modalidad">Otro juego</button>${otras([['lobby', 'Volver a la sala']])}` : '<span class="nota">El anfitrión decide qué viene ahora</span>',
  });
}
const carga = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
// Foto de recuerdo: el mismo tique dibujado en un lienzo de 1080 x 1350
export async function foto(R) {
  const D = datos(R), W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'), k = D.gana && remata(D.gana); c.width = W; c.height = H;
  const bg = g.createRadialGradient(W / 2, 380, 60, W / 2, 380, 900); bg.addColorStop(0, k ? COLOR[k] : '#7a3a5a'); bg.addColorStop(0.75, '#2C0C12'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const T = (s, px, x0, y, col, al = 'left', max) => { g.font = `${px}px Anton, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(s, x0, y, max); };
  const [tit, pj, ...caras] = await Promise.all([k && D.eq === null && titulo(`gana-${k}`) ? carga(titulo(`gana-${k}`)) : null, k ? carga(gano(R.mode, k)) : null, ...D.filas.map(m => carga(dibujada(cid(m)) || cara(cid(m))))]);
  if (pj) { const h = 520; g.drawImage(pj, W / 2 - h * pj.width / pj.height / 2, 190, h * pj.width / pj.height, h); }
  if (tit) g.drawImage(tit, 190, 24, 700, 700 * tit.height / tit.width); else T(D.eq !== null ? `GANA EL ${EQN[D.eq]}` : k ? `GANA ${nom(D.gana).toUpperCase()}` : 'EMPATE', 110, W / 2, 150, '#FFF6E2', 'center', 980);
  const alto = 78, n = D.filas.length, y0 = 700, h = 170 + n * alto + 160, x0 = 150, x1 = W - 150; g.fillStyle = '#FFF6E2'; g.beginPath(); g.moveTo(x0, y0); for (let i = 0, p = (x1 - x0) / 30; i < 30; i++) { g.lineTo(x0 + (i + 0.5) * p, y0 - 14); g.lineTo(x0 + (i + 1) * p, y0); } g.lineTo(x1, y0 + h); for (let i = 30, p = (x1 - x0) / 30; i > 0; i--) { g.lineTo(x0 + (i - 0.5) * p, y0 + h + 14); g.lineTo(x0 + (i - 1) * p, y0 + h); } g.fill();
  T('LA CUENTA', 58, W / 2, y0 + 70, '#2C0C12', 'center'); g.font = '600 26px ui-monospace, Menlo, Consolas, monospace'; g.fillText(D.sub, W / 2, y0 + 112);
  D.filas.forEach((m, i) => { const y = y0 + 140 + i * alto; g.fillStyle = '#2C0C1244'; g.fillRect(x0 + 36, y, x1 - x0 - 72, 2); if (caras[i]) g.drawImage(caras[i], x0 + 36, y + 7, 66, 66); T(nom(m).toUpperCase(), 34, x0 + 118, y + 38, '#2C0C12', 'left', 400); g.font = '600 22px ui-monospace, Menlo, Consolas, monospace'; g.fillText(linea(m), x0 + 118, y + 66); T(`${Math.round(m.paga || 0)} €`, 42, x1 - 40, y + 54, '#2C0C12', 'right'); });
  const yt = y0 + 140 + n * alto; g.fillRect(x0 + 36, yt, x1 - x0 - 72, 5); T('TOTAL', 42, x0 + 40, yt + 58, '#2C0C12'); T(`${D.total} €`, 42, x1 - 40, yt + 58, '#2C0C12', 'right');
  if (D.paga) { const s = `PAGA ${D.eq !== null ? `EL ${EQN[1 - D.eq]}` : D.sello}`; g.save(); g.translate(x1 - 200, y0 + h - 62); g.rotate(-0.14); g.font = '62px Anton, sans-serif'; const w = Math.min(560, g.measureText(s).width) + 50; g.fillStyle = '#FFF6E2'; g.fillRect(-w / 2, -48, w, 96); g.strokeStyle = '#C2181C'; g.lineWidth = 9; g.strokeRect(-w / 2, -48, w, 96); T(s, 62, 0, 24, '#C2181C', 'center', 560); g.restore(); }
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) return;
  const f = new File([blob], 'los-cabros-la-cuenta.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Chapazo: gana quien conserva vidas; paga la primera que salió de la mesa
export function finalChapa(R, reloj, host) {
  const g = R.rows.find(r => r.pid === R.winner), L = R.rows.at(-1), id = g && cid(g), E = R.eq, V = g ? E ? R.rows.filter(r => E[r.pid] === E[g.pid]) : [g] : [], C = (r, c) => (E ? E[r.pid] ? '#2f8cff' : '#ff7a1a' : c);
  return marco({
    color: g ? C(g, COLOR[id]) : '#14708a', clase: 'coop', izq: `<h1>${!g ? 'Empate' : E ? E[g.pid] ? 'Ganan los azules' : 'Ganan los naranjas' : `Gana ${esc(nom(g))}`}</h1><div class="panda de${V.length || 1}">${V.map((r, i) => `<img style="--i:${i}" src="${has(`sala/${cid(r)}.webp`) ? assets.url(`sala/${cid(r)}.webp`) : pose(cid(r), 'win')}" alt="">`).join('')}</div><div class="placa"><p>${E ? 'Cuatro goles a favor' : 'La última portería en pie'}, en ${reloj}</p></div>`,
    donde: MODES.chapas.stages.find(e => e.id === R.level)?.name || 'La mesa de las chapas', filas: R.rows.map(r => ({ cara: cara(cid(r)), nombre: nom(r), txt: `${n1(r.kills, 'gol', 'goles')}, ${n1(r.golpes, 'golpe', 'golpes')}`, eu: `${r.paga} €`, color: C(r, COLOR[cid(r)]), paga: E ? !V.includes(r) : r === L && r !== g })), total: R.rows.reduce((t, r) => t + r.paga, 0), sello: E && g ? E[g.pid] ? 'PAGAN LOS NARANJAS' : 'PAGAN LOS AZULES' : `PAGA ${esc(nom(L)).toUpperCase()}`,
    botones: host ? `<button class="btn pri gor" data-k="otra">Jugar otra vez</button><button class="btn" data-k="modalidad">Otro juego</button>${otras([['lobby', 'Volver a la sala']])}` : '<span class="nota">El anfitrión decide qué viene ahora</span>',
  });
}

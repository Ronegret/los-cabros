// Marcador de las peleas («El que pierde, paga») y tique final. La apariencia está en marcador.css
import { CHARACTERS, KI_MAX, FX } from '../../shared/config.js';
import { CABROS } from '../../shared/cabros/index.js';
import { COLEGA } from '../../shared/duel.js';
import { MODES, esLucha } from '../../shared/modes.js';
import { pose, titulo, has, assets, face } from './assets.js';
import { COLOR, esc } from './comun.js';
import { input, tecla } from './input.js';

const cara = id => { const f = [`lucha/busto/${id}.webp`, `lucha/cara/${id}.webp`, `marcador/c-${id}.webp`].find(has); return f ? assets.url(f) : face(id); }; // primero los retratos de cómic
const cid = m => CHARACTERS[m.ch].id;
const chapas = (n, t) => Array.from({ length: t }, (_, i) => `<span class="chapa${i < n ? '' : ' no'}"></span>`).join('');
const txt = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
const x = (el, v) => { const t = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(3)})`; if (el && el.dataset.v !== t) { el.dataset.v = t; el.style.transform = t; } };
const MIO = '<div class="mio"><b class="t1"></b><b class="t2"></b><b class="t3"></b><div class="fx"></div></div>';

export function marcaArena(who, s, pid) {
  return `<div class="mk"><div class="posa min"></div>${MIO}<div class="cuentas">${s.p.map(p => { const q = who(p.id); return q ? `<div class="cuenta${p.id === pid ? ' yo-soy' : ''}" data-a="${p.id}" style="--c:${COLOR[cid(q)]}"><img class="cara" src="${cara(cid(q))}" alt=""><div class="n">${esc(q.name)}</div><div class="e"></div><div class="vidas"></div><span class="trg"></span><div class="ki"><i></i></div></div>` : ''; }).join('')}</div></div><div class="arma cx"></div>`;
}
export function pintaArena(ui, mk, s, clock) {
  txt(mk.querySelector('.posa'), s.v.cd > 0 ? '' : clock(s.v.t));
  for (const p of s.p) {
    const el = mk.querySelector(`[data-a="${p.id}"]`); if (!el) continue;
    const n = Math.round(p.u.pct), ki = p.m[13], c = el.classList, e = el.querySelector('.e');
    if (n > (el.n || 0)) { c.remove('sube'); void e.offsetWidth; c.add('sube'); } el.n = n;
    txt(e, p.s === 2 ? 'PAGADO' : `${n} €`); c.toggle('m2', n >= 60 && n < 110); c.toggle('m3', n >= 110 && p.s !== 2); c.toggle('fuera', p.s === 2);
    if (el.v !== p.u.lives) { el.v = p.u.lives; el.querySelector('.vidas').innerHTML = chapas(p.u.lives, 3); }
    x(el.querySelector('.ki i'), ki / KI_MAX); el.querySelector('.ki').classList.toggle('lleno', ki >= 99.5);
    trago(el.querySelector('.trg'), ui.r.members.find(m => m.pid === p.id), p);
  }
}
export function marcaDuelo(who, s, pid) {
  const B = d => (s.v?.eq ? `<div class="banca ${d}"><img alt=""><span class="vaso"><i class="pierde"></i><i class="birra"></i></span><em></em></div>` : '');
  const L = (id, d) => { const q = who(id); return q ? `<div class="jarra ${d}" data-j="${id}"><div class="asa"></div><div class="vaso"><i class="pierde"></i><i class="birra"></i><span class="espuma"></span></div></div><div class="duelista ${d}" data-l="${id}" data-ch="${q.ch}" style="--c:${COLOR[cid(q)]}"><img class="cara" src="${has(`lucha/cara/${cid(q)}.webp`) ? assets.url(`lucha/cara/${cid(q)}.webp`) : cara(cid(q))}" alt=""><span class="n">${esc(q.bot ? CHARACTERS[q.ch].name : q.name)}</span><span class="rondas"></span><span class="trg"></span></div><div class="kid ${d}${id === pid ? ' mia' : ''}" data-k2="${id}" style="--c:${COLOR[cid(q)]}"><i></i><em>SÚPER</em></div>` : ''; };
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
  x(el.querySelector('.pierde'), (E.hp > 0 ? E.rojo : 0) / E.mx); x(el.querySelector('.birra'), E.hp / E.mx); el.classList.toggle('fuera', E.hp <= 0); el.classList.toggle('lista', E.ay || E.re); txt(el.lastChild, E.hp <= 0 ? 'FUERA' : E.ay ? 'LISTO' : '');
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
const gano = (modo, c) => (esLucha(modo) && has(`lucha/cara/${c}-gana.webp`) ? assets.url(`lucha/cara/${c}-gana.webp`) : pose(c, 'win'));
const nom = m => (m.bot ? CHARACTERS[m.ch].name : m.name), n1 = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const linea = m => { const t = CABROS[cid(m)].pelea?.trago; return `${t && m.drinks ? n1(Math.round(m.drinks), ...(t.cuenta || ['trago', 'tragos'])) : n1(Math.round(m.drinks || 0), 'trago', 'tragos')}, ${n1(Math.round(m.deaths || 0), 'caída', 'caídas')}`; };
function datos(R) {
  const lugar = MODES[R.mode].stages.find(q => q.id === R.level)?.name || '', min = Math.max(1, Math.round(R.time / 60)), filas = [...R.rows].reverse(), gana = R.rows.find(q => q.pid === R.winner), paga = R.rows.find(q => q.pid === R.paga);
  return { sub: `${lugar}. ${n1(R.rows.length, 'cabro', 'cabros')}. ${n1(min, 'minuto', 'minutos')}.`, filas, gana, paga, sello: paga && (MODES[R.mode].torneo && paga.bot ? 'LA MÁQUINA' : nom(paga).toUpperCase()), total: R.rows.reduce((a, r) => a + Math.round(r.paga || 0), 0) };
}
export function final(R, host) {
  const D = datos(R), g = D.gana, c = g && cid(g), premio = R.awards[0], quien = premio && R.rows.find(q => q.pid === premio.pid);
  const tit = c ? (titulo(`gana-${c}`) ? `<h1 aria-label="Gana ${esc(nom(g))}"><img src="${titulo(`gana-${c}`)}" alt=""></h1>` : `<h1>Gana ${esc(nom(g))}</h1>`) : '<h1>Empate</h1>';
  return `<div class="mk final${R.rows.length > 3 ? ' n5' : ''}" style="--k:${c ? COLOR[c] : '#3a2a4a'}"><i class="rayos"></i><div class="escena">
    <div class="gan">${tit}${c ? `<img class="pj" src="${gano(R.mode, c)}" alt="">` : ''}${g && !g.bot && g.name !== CHARACTERS[g.ch].name ? `<p>${esc(g.name)}</p>` : ''}${g && MODES[R.mode].torneo ? '<p class="campeon cx">Campeón del torneo</p>' : ''}${premio && !MODES[R.mode].torneo ? `<p>${premio.title}: ${esc(nom(quien))}, ${premio.text}</p>` : ''}</div>
    <div class="tique"><h4>LA CUENTA</h4><p class="donde">${esc(D.sub)}</p>${D.filas.map(m => `<div class="f"><img src="${cara(cid(m))}" alt=""><span><b>${esc(nom(m))}</b>${linea(m)}</span><span class="eu">${Math.round(m.paga || 0)} €</span></div>`).join('')}<div class="tot"><span>TOTAL</span><span>${D.total} €</span></div>${D.paga ? `<div class="sello cae">PAGA ${esc(D.sello)}</div>` : ''}</div></div>
    <div class="bajo">${host ? '<button class="btn pri gor" data-k="otra">Revancha</button>' : ''}<button class="btn" data-k="foto">Guardar foto</button>${host ? '<button class="btn" data-k="lobby">Volver al lobby</button><button class="btn" data-k="modalidad">Otro modo</button>' : '<span class="nota">El anfitrión decide qué viene ahora</span>'}</div></div>`;
}
const carga = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
// Foto de recuerdo: el mismo tique dibujado en un lienzo de 1080 x 1350
export async function foto(R) {
  const D = datos(R), W = 1080, H = 1350, c = document.createElement('canvas'), g = c.getContext('2d'), k = D.gana && cid(D.gana); c.width = W; c.height = H;
  const bg = g.createRadialGradient(W / 2, 380, 60, W / 2, 380, 900); bg.addColorStop(0, k ? COLOR[k] : '#7a3a5a'); bg.addColorStop(0.75, '#2C0C12'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const T = (s, px, x0, y, col, al = 'left', max) => { g.font = `${px}px Anton, sans-serif`; g.textAlign = al; g.fillStyle = col; g.fillText(s, x0, y, max); };
  const [tit, pj, ...caras] = await Promise.all([k && titulo(`gana-${k}`) ? carga(titulo(`gana-${k}`)) : null, k ? carga(gano(R.mode, k)) : null, ...D.filas.map(m => carga(cara(cid(m))))]);
  if (pj) { const h = 520; g.drawImage(pj, W / 2 - h * pj.width / pj.height / 2, 190, h * pj.width / pj.height, h); }
  if (tit) g.drawImage(tit, 190, 24, 700, 700 * tit.height / tit.width); else T(k ? `GANA ${nom(D.gana).toUpperCase()}` : 'EMPATE', 110, W / 2, 150, '#FFF6E2', 'center', 980);
  const alto = 78, n = D.filas.length, y0 = 700, h = 170 + n * alto + 160, x0 = 150, x1 = W - 150; g.fillStyle = '#FFF6E2'; g.beginPath(); g.moveTo(x0, y0); for (let i = 0, p = (x1 - x0) / 30; i < 30; i++) { g.lineTo(x0 + (i + 0.5) * p, y0 - 14); g.lineTo(x0 + (i + 1) * p, y0); } g.lineTo(x1, y0 + h); for (let i = 30, p = (x1 - x0) / 30; i > 0; i--) { g.lineTo(x0 + (i - 0.5) * p, y0 + h + 14); g.lineTo(x0 + (i - 1) * p, y0 + h); } g.fill();
  T('LA CUENTA', 58, W / 2, y0 + 70, '#2C0C12', 'center'); g.font = '600 26px ui-monospace, Menlo, Consolas, monospace'; g.fillText(D.sub, W / 2, y0 + 112);
  D.filas.forEach((m, i) => { const y = y0 + 140 + i * alto; g.fillStyle = '#2C0C1244'; g.fillRect(x0 + 36, y, x1 - x0 - 72, 2); if (caras[i]) g.drawImage(caras[i], x0 + 36, y + 7, 66, 66); T(nom(m).toUpperCase(), 34, x0 + 118, y + 38, '#2C0C12', 'left', 400); g.font = '600 22px ui-monospace, Menlo, Consolas, monospace'; g.fillText(linea(m), x0 + 118, y + 66); T(`${Math.round(m.paga || 0)} €`, 42, x1 - 40, y + 54, '#2C0C12', 'right'); });
  const yt = y0 + 140 + n * alto; g.fillRect(x0 + 36, yt, x1 - x0 - 72, 5); T('TOTAL', 42, x0 + 40, yt + 58, '#2C0C12'); T(`${D.total} €`, 42, x1 - 40, yt + 58, '#2C0C12', 'right');
  if (D.paga) { const s = `PAGA ${D.sello}`; g.save(); g.translate(x1 - 200, y0 + h - 62); g.rotate(-0.14); g.font = '62px Anton, sans-serif'; const w = Math.min(560, g.measureText(s).width) + 50; g.fillStyle = '#FFF6E2'; g.fillRect(-w / 2, -48, w, 96); g.strokeStyle = '#C2181C'; g.lineWidth = 9; g.strokeRect(-w / 2, -48, w, 96); T(s, 62, 0, 24, '#C2181C', 'center', 560); g.restore(); }
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); if (!blob) return;
  const f = new File([blob], 'los-cabros-la-cuenta.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

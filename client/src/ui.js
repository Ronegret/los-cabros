import { CHARACTERS, FX, WEAPONS, MAX_PLAYERS, KI_MAX, UNLOCKS } from '../../shared/config.js';
import { MODES } from '../../shared/modes.js';
import { WORLDS, LEVELS, levelIndex } from '../../shared/levels.js';
import { DUELO } from '../../shared/duel.js';
import { face, card } from './assets.js';
import { setupInput, input } from './input.js';
import { sfx, sound, toggleSound } from './audio.js';

export const TEAM = ['#ffce3d', '#7be0a1', '#8fdcff', '#ff8fc0', '#ff9a5a'];
const colorOf = pid => TEAM[(pid - 1) % 5];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const MCOL = { arena: '#dd3a26', duelo: '#2458a6', aventura: '#3f9a5a' }, WCOL = [['#c8703a', '#7a2f3a'], ['#d8452e', '#5a1a2c'], ['#4f8a5e', '#1c4a4c']];
const I = { son: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8q4 4 0 8M18.500 5q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>', mudo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 9l6 6M22 9l-6 6" fill="none" stroke="currentColor" stroke-width="2.600"/></svg>', pausa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>' };
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export class UI {
  constructor(root, act) {
    this.root = root; this.act = act; this.paused = false; this.stage = {}; this.demo = !!window.__DEMO__;
    root.innerHTML = `<div class="hud" hidden></div><div class="tactil"><div id="palanca"><i></i></div>
      <button class="tb g" data-btn="JUMP" style="right:calc(18px + var(--sa-r));bottom:calc(22px + var(--sa-b))">SALTO</button>
      <button class="tb g" data-btn="ATK" style="right:calc(108px + var(--sa-r));bottom:calc(16px + var(--sa-b))">GOLPE</button>
      <button class="tb" data-btn="SPEC" style="right:calc(94px + var(--sa-r));bottom:calc(106px + var(--sa-b));background:#ffce3de6">ESPECIAL</button>
      <button class="tb" data-btn="DASH" style="right:calc(16px + var(--sa-r));bottom:calc(112px + var(--sa-b))">ESQUIVA</button>
      <button class="tb p" id="t-arma" style="right:calc(172px + var(--sa-r));bottom:calc(104px + var(--sa-b))">ARMA</button>
      <button class="tb p" id="t-frase" style="right:calc(200px + var(--sa-r));bottom:calc(30px + var(--sa-b))">FRASE</button></div>
      <div class="pantalla"></div><div class="encima"></div>`;
    this.q = s => root.querySelector(s); this.hudEl = this.q('.hud'); this.scr = this.q('.pantalla'); this.top = this.q('.encima'); this.touch = this.q('.tactil');
    setupInput(root); input.onPause = () => (this.paused ? this.resume() : this.pause());
    root.addEventListener('click', e => { if (e.target.closest('button')) sfx('ui'); });
  }
  note(s, ok) { this.top.querySelector('.aviso')?.remove(); const d = document.createElement('div'); d.className = `aviso${ok ? ' ok' : ''}`; d.setAttribute('role', 'status'); d.textContent = s; this.top.append(d); setTimeout(() => d.remove(), 4000); }

  // ---------- Portada ----------
  title({ name, saves, code }) {
    this.view = 'title'; this.game(false); this.layer();
    this.scr.innerHTML = `<main class="portada"><h1 class="logo cx">LOS<br>CABROS</h1><p class="lema">Arena, duelo y aventura para pegaros con vuestros amigos. O contra ellos.</p>
      <form><label class="campo">Tu nombre<input class="txt" name="n" maxlength="14" autocomplete="nickname" value="${esc(name || '')}" placeholder="Como te llaman"></label>
      ${this.demo ? '<button class="btn pri gor" data-a="solo">Jugar</button>' : `
      <div class="fila"><button class="btn pri gor" data-a="crear">Crear sala</button><button class="btn gor" data-a="solo" type="button">Jugar solo</button></div>
      <div class="fila"><input class="txt cod" name="c" maxlength="4" autocomplete="off" autocapitalize="characters" aria-label="Código de sala" placeholder="CÓDIGO" value="${esc(code || '')}"><button class="btn" data-a="unir" type="button">Unirse a una sala</button></div>`}
      ${saves.solo ? '<button class="btn min" data-a="seguirsolo" type="button">Continuar mi aventura en solitario</button>' : ''}
      ${this.demo ? '<p class="nota">Versión de prueba para un jugador, contra la máquina. El juego completo tiene salas online para cinco.</p>' : `<button class="btn min" data-a="cargar" type="button">Continuar una partida guardada</button>`}</form></main>`;
    const f = this.q('form'), go = a => { const n = f.n.value.trim(); if (a === 'unir' && f.c.value.trim().length !== 4) { this.note('El código de sala tiene 4 letras.'); f.c.focus(); return; } if (a === 'cargar') this.askLoad(n, saves.online); else this.act(a, { name: n, code: f.c?.value }); };
    f.addEventListener('submit', e => { e.preventDefault(); go(e.submitter?.dataset.a || (code ? 'unir' : f.querySelector('[data-a]').dataset.a)); });
    f.querySelectorAll('button[type=button]').forEach(b => b.addEventListener('click', () => go(b.dataset.a)));
  }
  askLoad(name, last) {
    this.layer(`<h2 class="cx">Partida guardada</h2><p>Escribe el código que recibiste al guardar. Tiene 12 letras y números.</p><input class="txt cod" maxlength="14" autocomplete="off" aria-label="Código de partida" placeholder="XXXX-XXXX-XXXX" value="${esc(last || '')}"><div class="acc"><button class="btn pri" data-k="ok">Continuar partida</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { if (k === 'no') this.layer(); else this.act('cargar', { name, saveCode: this.top.querySelector('input').value }); });
  }

  // ---------- Sala ----------
  lobby(r, pid, local) {
    this.r = r; this.pid = pid; const host = r.host === pid, me = r.members.find(m => m.pid === pid); if (!me) return;
    const keep = this.view === 'lobby' ? this.q('.cuerpo')?.scrollTop : 0; if (this.view !== 'lobby') { this.layer(); this.game(false); } this.view = 'lobby';
    const M = MODES[r.mode], st = this.stage[r.mode] ??= M.versus ? M.stages[0].id : LEVELS[r.progress.unlocked].id, c = CHARACTERS[me.ch], hostName = r.members.find(m => m.pid === r.host)?.name;
    const mine = this.forBot && r.members.find(m => m.pid === this.forBot && m.bot); if (!mine) this.forBot = null; const tgt = mine || me, tc = CHARACTERS[tgt.ch];
    this.scr.innerHTML = `<div class="sala"><header class="barra"><h1 class="cx">${local ? 'Los Cabros' : `Sala <span class="cod">${r.code}</span>`}</h1>${local ? '' : '<button class="btn min" data-a="compartir">Invitar</button>'}<button class="ico" data-a="sonido" aria-label="Sonido">${sound.on ? I.son : I.mudo}</button><button class="btn min" data-a="salir">Salir</button></header>
    <main class="cuerpo">
      <section><h2 class="cx">Modo</h2><div class="modos">${Object.values(MODES).map(m => `<button class="modo" style="--c:${MCOL[m.id]}" data-modo="${m.id}" aria-pressed="${m.id === r.mode}" ${host ? '' : 'disabled'}><b>${m.name}</b><span>${m.tag}</span></button>`).join('')}</div><p style="margin-top:11px;max-width:65ch">${M.desc}</p></section>
      <section><h2 class="cx">Jugadores <small>${r.members.length} de ${MAX_PLAYERS}</small></h2><div class="equipo">${r.members.map(m => `<div class="ficha ${m.on ? '' : 'off'}" style="--c:${colorOf(m.pid)}"><img src="${face(CHARACTERS[m.ch].id)}" alt=""><div>${esc(m.bot ? CHARACTERS[m.ch].name : m.name)}<small>${m.bot ? 'Máquina' : !m.on ? 'Reconectando' : m.pid === r.host ? 'Host' : CHARACTERS[m.ch].name}${r.wins[m.pid] ? ` · ${r.wins[m.pid]} ${r.wins[m.pid] > 1 ? 'victorias' : 'victoria'}` : ''}</small></div>${m.bot && host ? `<button data-quitar="${m.pid}" aria-label="Quitar rival">×</button>` : ''}</div>`).join('')}
        ${M.versus && host ? `${r.members.length < MAX_PLAYERS ? '<button class="btn min" data-a="bot">Añadir rival</button>' : ''}${r.members.some(m => m.bot) ? `<div class="dif" role="group" aria-label="Dificultad">${['Fácil', 'Normal', 'Difícil'].map((n, i) => `<button data-dif="${i + 1}" aria-pressed="${r.botLevel === i + 1}">${n}</button>`).join('')}</div>` : ''}` : ''}</div></section>
      <section><h2 class="cx">${mine ? 'Personaje del rival' : 'Tu personaje'}</h2>${host && r.members.some(m => m.bot) ? `<div class="dif" style="margin-bottom:10px"><button data-para="0" aria-pressed="${!mine}">Yo</button>${r.members.filter(m => m.bot).map((m, i) => `<button data-para="${m.pid}" aria-pressed="${mine?.pid === m.pid}">Rival ${i + 1}</button>`).join('')}</div>` : ''}
        <div class="reja">${CHARACTERS.map((q, i) => { const o = r.members.find(m => m.ch === i && m !== tgt && !m.bot), lock = !r.chars.includes(i), at = Object.entries(UNLOCKS).find(([, v]) => v === i)?.[0]; return `<button class="pj" data-ch="${i}" aria-pressed="${tgt.ch === i}" aria-label="${q.name}" ${o || lock ? 'disabled' : ''}><img src="${card(q.id)}" alt="" loading="lazy">${lock ? `<em>Supera el ${at}</em>` : o ? `<em>${esc(o.name)}</em>` : ''}</button>`; }).join('')}</div>
        <div class="elegido"><img src="${face(tc.id)}" alt=""><b class="cx">${tc.name}: ${tc.spec.call}</b><p>${tc.spec.desc}. ${tc.perk}.</p></div></section>
      <section><h2 class="cx">${M.versus ? 'Escenario' : 'Nivel'}</h2>${M.versus ? `<div class="mapas">${M.stages.map(s => this.map(s.id, s.name, s.sub, s.world, st === s.id, host)).join('')}</div>` : WORLDS.map(w => `<div class="mundo"><h3>${w.name}. ${w.sub}</h3><div class="mapas">${LEVELS.filter(l => l.world === w.id).map(l => { const i = levelIndex(l.id), t = r.progress.clears[l.id]; return this.map(l.id, `${l.id} ${l.name}`, i > r.progress.unlocked ? 'Bloqueado' : t ? `Superado en ${clock(t)}` : l.arena ? 'Jefe' : 'Sin superar', w.id, st === l.id, host && i <= r.progress.unlocked); }).join('')}</div></div>`).join('')}
        ${!M.versus && host ? `<div class="equipo"><button class="btn min" data-a="guardar">Guardar partida</button><span>${r.dirty ? 'Hay progreso sin guardar.' : r.savedAt ? 'Todo guardado.' : 'Solo el Host puede guardar.'}</span></div>` : ''}</section>
    </main><footer class="pie"><p>${host ? (M.versus && r.members.length < 2 ? 'Añade un rival o invita a alguien.' : `${M.name}: ${esc(M.versus ? M.stages.find(s => s.id === st).name : `${st} ${M.level(st).name}`)}`) : `Esperando a que ${esc(hostName)} empiece.`}</p>${host ? `<button class="btn pri gor" data-a="empezar">¡A jugar!</button>` : ''}</footer></div>`;
    this.q('.cuerpo').scrollTop = keep || 0;
    this.scr.onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
      if (d.modo) this.act('mode', d.modo); else if (d.ch) this.act('char', mine ? { ch: +d.ch, pid: mine.pid } : +d.ch); else if (d.mapa) { this.stage[r.mode] = d.mapa; this.lobby(this.r, pid, local); } else if (d.quitar) this.act('bot', { del: +d.quitar }); else if (d.dif) this.act('bot', { level: +d.dif }); else if (d.para !== undefined) { this.forBot = +d.para || null; this.lobby(this.r, pid, local); }
      else if (d.a === 'empezar') this.act('empezar', this.stage[r.mode]); else if (d.a === 'sonido') { b.innerHTML = toggleSound() ? I.son : I.mudo; } else if (d.a) this.act(d.a);
    };
  }
  map(id, n, sub, w, on, ok) { return `<button class="mapa" data-mapa="${id}" style="--a:${WCOL[w][0]};--b:${WCOL[w][1]}" aria-pressed="${on}" ${ok ? '' : 'disabled'}><b>${n}</b><span>${sub}</span></button>`; }

  // ---------- Partida ----------
  game(on, mode) {
    this.mode = mode; this.scr.onclick = null; if (on) { this.scr.innerHTML = ''; this.view = 'game'; this.layer(); }
    this.hudEl.hidden = !on; this.touch.classList.toggle('si', !!on); input.active = !!on; this.paused = false; if (!on) return;
    this.cache = {}; this.hudEl.innerHTML = `<div class="golpeado"></div><div class="hyper"><img alt=""><b class="cx"></b></div><div class="marcador"></div><div class="feed"></div><div class="toast"><b class="cx"></b><span></span></div><div class="big cx"></div><div class="combo cx"></div><div class="dcha"><span class="chapas cx"></span><button class="ico" aria-label="Pausa">${I.pausa}</button></div>`;
    this.hudEl.querySelector('.ico').onclick = () => this.pause();
  }
  // Reescribe solo si algo ha cambiado
  put(sel, html) { if (this.cache[sel] !== html) { this.cache[sel] = html; this.hudEl.querySelector(sel).innerHTML = html; } }
  go(el, d) { el.classList.remove('go'); void el.offsetWidth; if (d) el.style.setProperty('--d', `${d}ms`); el.classList.add('go'); }
  hud(s, me, pid, boss) {
    if (this.hudEl.hidden || !this.r) return; const who = id => this.r.members.find(m => m.pid === id), P = s.p.find(p => p.id === pid), ki = me ? me.ki : 0, key = `${this.mode}`;
    const bar = (cls, v, c, t, red) => `<div class="bar ${cls}">${red !== undefined ? `<i class="roja" style="transform:scaleX(${red})"></i>` : ''}<i style="--c:${c};transform:scaleX(${v})"></i><span>${t}</span></div>`;
    // La estructura se crea una vez y luego solo se tocan valores, para que las barras se animen
    const need = `${key}|${s.p.map(p => p.id).join()}|${s.v?.a},${s.v?.b}|${boss?.id || ''}`; const mk = this.hudEl.querySelector('.marcador');
    if (this.cache.need !== need) {
      this.cache = { need }; const m = who(pid);
      let h = ''; const myKi = m ? `<div class="yo"><img src="${face(CHARACTERS[m.ch].id)}" alt=""><div>${this.mode === 'aventura' ? bar('hp', 1, '#e2402b', '') : ''}${bar('ki', 1, '#ffce3d', '')}</div><div class="fx"></div></div>` : '';
      if (this.mode === 'duelo') {
        const L = (id, d) => { const q = who(id); return q ? `<div class="l ${d}" data-l="${id}"><img src="${face(CHARACTERS[q.ch].id)}" alt=""><div>${bar('hp', 1, '#ffb52e', '', 1)}${bar('ki', 1, '#35b8e8', '')}<small></small></div></div>` : '<div></div>'; };
        h = `<div class="vs">${L(s.v?.a, 'i')}<div class="rel cx"></div>${L(s.v?.b, 'd')}</div>`;
      } else if (this.mode === 'arena') h = `${myKi}<div class="reloj cx"></div><div class="arena">${s.p.map(p => { const q = who(p.id); return q ? `<div style="--c:${colorOf(p.id)}" data-a="${p.id}"><img src="${face(CHARACTERS[q.ch].id)}" alt=""><span><b class="cx"></b><small>${esc(q.name)}</small><span class="vd"></span></span></div>` : ''; }).join('')}</div><div class="arma cx"></div>`;
      else h = `${myKi}<div class="colegas">${s.p.filter(p => p.id !== pid).map(p => { const q = who(p.id); return q ? `<div data-c="${p.id}"><img src="${face(CHARACTERS[q.ch].id)}" alt=""><span>${esc(q.name)}${bar('hp', 1, '#e2402b', '')}</span></div>` : ''; }).join('')}</div>${boss ? `<div class="jefe"><b class="cx">${this.bossName || ''}</b>${bar('hp', 1, '#dd3a26', '')}</div>` : ''}<div class="arma cx"></div>`;
      mk.innerHTML = h;
    }
    const $ = q => mk.querySelector(q), set = (el, v, t, full) => { if (!el) return; const i = el.querySelectorAll('i'); i[i.length - 1].style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; if (t !== undefined) el.lastElementChild.textContent = t; el.classList.toggle('llena', !!full); };
    if (this.mode !== 'duelo') { set($('.yo .ki'), ki / KI_MAX, `Ki ${Math.floor(ki)}`, this.mode === 'arena' && ki >= 99.5); if (P && $('.yo .hp')) set($('.yo .hp'), P.hp / P.mx, P.s === 1 ? `Vuelves en ${P.b}` : `Vida ${P.hp}`); const w = $('.arma'); if (w) { const id = input.weapon, a = P?.u?.ammo?.[id]; const c = CHARACTERS[who(pid)?.ch ?? 0], t = `${id === 1 ? c.arma : WEAPONS[id].name}${a > 0 ? ` x${a}` : ''}`; if (w.textContent !== t) w.textContent = t; } }
    const fx = $('.fx'); if (fx && me) { const h = me.fx.map((v, i) => (v > 0 ? `<span style="--c:${FX[i].color}">${FX[i].name} ${Math.ceil(v)}</span>` : '')).join(''); if (fx.dataset.h !== h) { fx.dataset.h = h; fx.innerHTML = h; } }
    this.put('.chapas', this.mode === 'aventura' ? `${s.c} chapas` : '');
    if (this.mode === 'aventura') { for (const p of s.p) set($(`[data-c="${p.id}"] .bar`), p.hp / p.mx, ''); if (boss) set($('.jefe .bar'), boss.hp / boss.mx, ''); }
    if (this.mode === 'arena') { const r = $('.reloj'); if (r) r.textContent = s.v.cd > 0 ? '' : clock(s.v.t); for (const p of s.p) { const el = $(`[data-a="${p.id}"]`); if (!el) continue; const pct = Math.round(p.u.pct), b = el.querySelector('b'); b.textContent = `${pct}%`; b.style.color = `hsl(${Math.max(0, 48 - pct * 0.36)} 100% ${Math.max(52, 88 - pct * 0.2)}%)`; el.querySelector('.vd').textContent = '●'.repeat(Math.max(0, p.u.lives)); el.classList.toggle('out', p.s === 2); } if (s.v.cd !== this.cd) { this.cd = s.v.cd; if (s.v.cd > 0) { this.big(String(Math.ceil(s.v.cd)), 850); sfx('ui'); } } }
    if (this.mode === 'duelo' && s.v) { const v = s.v; $('.rel').textContent = v.phase === 'cd' ? '' : Math.ceil(v.t); for (const id of [v.a, v.b]) { const p = s.p.find(q => q.id === id), el = $(`[data-l="${id}"]`); if (!p || !el) continue; const hp = el.querySelector('.hp'), i = hp.querySelectorAll('i'); i[0].style.transform = `scaleX(${(p.u.sub || p.hp) / p.mx})`; i[1].style.transform = `scaleX(${p.hp / p.mx})`; const k = p.m[13]; set(el.querySelector('.ki'), k / KI_MAX, k >= 99.5 ? 'SÚPER' : '', k >= 99.5); el.querySelector('small').innerHTML = `${esc(who(id)?.name || '')} <i>${'★'.repeat(p.u.wins)}${'☆'.repeat(Math.max(0, 2 - p.u.wins))}</i>${s.v.queue.length ? ` · ${v.score[id] || 0} ganados` : ''}`; } }
    if (s.z >= 0 && this.mode === 'aventura' && s.z !== this.z) { this.z = s.z; if (s.z > 0 && s.z <= 9 && s.p.length > 1) this.feed(`Cierran en ${s.z}`); }
  }
  noKi() { const b = this.hudEl.querySelector('.ki'); if (b && !(this.kT > performance.now())) { this.kT = performance.now() + 900; b.classList.remove('vacia'); void b.offsetWidth; b.classList.add('vacia'); } }
  hurt() { this.go(this.hudEl.querySelector('.golpeado')); }
  toast(a, b, c) { const t = this.hudEl.querySelector('.toast'); if (!t) return; t.style.setProperty('--c', c); t.firstChild.textContent = a; t.lastChild.textContent = b; this.go(t); }
  big(s, ms) { const b = this.hudEl.querySelector('.big'); if (!b) return; b.textContent = s; this.go(b, ms); }
  feed(s) { const f = this.hudEl.querySelector('.feed'); if (!f) return; const e = document.createElement('span'); e.textContent = s; f.append(e); while (f.children.length > 4) f.firstChild.remove(); setTimeout(() => e.remove(), 4000); }
  combo(p, n, v) { const c = this.hudEl.querySelector('.combo'); if (!c || !v) return; c.className = `combo cx ${p === v.a ? 'i' : 'd'}`; c.textContent = `${n} GOLPES`; this.go(c); clearTimeout(this.cT); this.cT = setTimeout(() => { c.textContent = ''; }, 1300); }
  hyper(c, col) { const h = this.hudEl.querySelector('.hyper'); h.style.setProperty('--c', col); h.firstChild.src = face(c.id); h.lastChild.textContent = c.spec.call; this.go(h); }
  intro(a, b) { this.hudEl.querySelector('.entrada')?.remove(); const d = document.createElement('div'); d.className = 'entrada'; d.innerHTML = `<b class="cx"></b><span></span>`; d.firstChild.textContent = a; d.lastChild.textContent = b; this.hudEl.append(d); setTimeout(() => d.remove(), 4200); }
  levelIntro(L) { this.intro(`${L.id} ${L.name}`, L.intro); }
  bossIntro(d) { this.bossName = d.name; this.intro(d.name, d.sub); }

  // ---------- Capas ----------
  layer(html, fn) { this.top.innerHTML = html ? `<div class="capa"><div class="panel" role="dialog" aria-modal="true">${html}</div></div>` : ''; if (fn) this.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => fn(b.dataset.k))); }
  pause() {
    if (this.view !== 'game') return; this.paused = true; this.act('pausa', true); const host = this.r.host === this.pid, k = [['A D', 'Moverse'], ['Espacio', 'Saltar; otra vez en el aire, doble salto'], ['J o clic', 'Golpear o disparar'], ['L', `Especial. ${this.mode === 'aventura' ? 'Gasta Ki' : 'Con el Ki lleno, W + L lanza el súper'}`], ['K o Mayús', 'Esquivar'], ['W', 'Apuntar arriba'], ['S', this.mode === 'duelo' ? 'Bloquear' : 'Bajar de plataformas'], ['Q E', 'Cambiar de arma'], ['T', 'Soltar una frase']];
    this.layer(`<h2 class="cx">Pausa</h2>${matchMedia('(pointer:coarse)').matches ? `<p>Palanca para moverte; hacia arriba apunta y hacia abajo ${this.mode === 'duelo' ? 'bloquea' : 'baja de plataformas'}.${this.mode === 'aventura' ? '' : ' Con el Ki lleno, palanca arriba y ESPECIAL lanza el súper.'}</p>` : `<div class="teclas">${k.map(([a, b]) => `<kbd>${a}</kbd><span>${b}</span>`).join('')}</div>`}<div class="acc"><button class="btn pri" data-k="seguir">Seguir jugando</button><button class="btn" data-k="son">Sonido: ${sound.on ? 'sí' : 'no'}</button>${host ? '<button class="btn" data-k="sala">Volver a la sala</button>' : ''}<button class="btn" data-k="salir">Salir</button></div>`, a => { if (a === 'son') { toggleSound(); this.pause(); } else { this.resume(); if (a !== 'seguir') this.act(a === 'sala' ? 'lobby' : 'salir'); } });
  }
  resume() { this.paused = false; this.layer(); this.act('pausa', false); }
  result(R, pid) {
    this.view = 'result'; input.active = false; this.touch.classList.remove('si'); const host = this.r.host === pid, V = R.mode !== 'aventura', win = V && R.rows.find(r => r.pid === R.winner), nm = r => esc(r.name), n = v => Math.round(v || 0);
    const cols = R.mode === 'duelo' ? [['Combates', 'wins'], ['Rondas', 'rounds'], ['Mejor combo', 'maxCombo'], ['Daño', 'dmg']] : R.mode === 'arena' ? [['KO', 'kills'], ['Caídas', 'deaths'], ['Daño', 'dmg', 1]] : [['Bajas', 'kills'], ['Daño', 'dmg'], ['Copas', 'drinks'], ['Caídas', 'deaths', 1]];
    this.layer(`<h2 class="cx">${V ? (win ? `Gana ${nm(win)}` : 'Empate') : `${R.level} superado`}</h2>${V ? '' : `<p>Tiempo: ${clock(R.time)}${R.record ? '. ¡Récord de la sala!' : ''}</p>`}
      ${R.unlocked?.length ? `<div class="elegido">${R.unlocked.map(i => `<img src="${face(CHARACTERS[i].id)}" alt=""><b class="cx">¡${CHARACTERS[i].name} se une a la pandilla!</b><p>${CHARACTERS[i].spec.desc}.</p>`).join('')}</div>` : ''}
      <table class="tabla"><tr><th>Jugador</th>${cols.map(c => `<th class="${c[2] ? 'op' : ''}">${c[0]}</th>`).join('')}</tr>${R.rows.map(r => `<tr><td><img src="${face(CHARACTERS[r.ch].id)}" alt="">${nm(r)}</td>${cols.map(c => `<td class="${c[2] ? 'op' : ''}">${n(r[c[1]])}</td>`).join('')}</tr>`).join('')}</table>
      <div class="premios">${R.awards.map(a => { const r = R.rows.find(q => q.pid === a.pid); return `<div><img src="${face(CHARACTERS[r.ch].id)}" alt=""><span><b class="cx">${a.title}</b>${nm(r)}: ${a.text}</span></div>`; }).join('')}</div>
      <div class="acc">${host ? `${V ? '<button class="btn pri" data-k="otra">Revancha</button>' : R.next ? '<button class="btn pri" data-k="sig">Siguiente nivel</button>' : ''}${V ? '' : '<button class="btn" data-k="guardar">Guardar partida</button>'}<button class="btn" data-k="lobby">Volver a la sala</button>` : '<p>El Host decide qué viene ahora.</p>'}</div>`, a => this.act(a === 'otra' ? 'empezar' : a === 'sig' ? 'empezar' : a, a === 'otra' ? R.level : R.next));
    if (R.next) this.stage.aventura = R.next;
  }
  saved(code, local) { this.layer(`<h2 class="cx">Partida guardada</h2>${local ? '<p>Se ha guardado en este navegador. La encontrarás en la portada.</p>' : `<p>Este es el código para continuar otro día. Guárdalo y ábrela desde este mismo navegador.</p><p class="cx" style="font-size:36px;user-select:text;-webkit-user-select:text">${esc(code)}</p>`}<div class="acc">${local ? '' : '<button class="btn pri" data-k="copiar">Copiar código</button>'}<button class="btn" data-k="ok">Cerrar</button></div>`, k => { if (k === 'copiar') navigator.clipboard?.writeText(code).then(() => this.note('Código copiado.', 1), () => this.note('Cópialo a mano: el navegador no lo permite.')); else this.act('cerrado'); }); }
  offline(on) { this.root.querySelector('.red')?.remove(); if (on) { const d = document.createElement('div'); d.className = 'red'; d.textContent = 'Conexión perdida. Reconectando, tu sitio está guardado.'; this.root.append(d); } }
}

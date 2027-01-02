import { esLucha } from '../../shared/modes.js';
import { CHARACTERS, FX, WEAPONS, KI_MAX } from '../../shared/config.js';
import { RACHA } from './racha.js';
import { face } from './assets.js';
import { lobby, frase, mira, presenta, retrato } from './lobby.js';
import { marcaArena, marcaDuelo, pintaArena, pintaDuelo, pintaMio, final, finalBarril, finalPompa, finalChapa, finalParchis, foto, suma, marco } from './marcador.js';
import { finalRelato } from './lucha/relato.js';
import { finEtapa } from './aventura/marca.js';
import { portada } from './portada.js';
import { esc, clock, I, COLOR } from './comun.js';
import { jugables } from '../../shared/aventura/sala.js';
import { CABROS } from '../../shared/cabros/index.js';
import { setupInput, input, limpia, vibra, ajustes, ajusta } from './input.js';
import { htmlTactil, setupTactil } from './tactil.js';
import { setupNavega } from './navega.js';
import { ayuda, chuleta, llena, puedeLlenar, giraMovil } from './ayuda.js';
import { sfx, sound, toggleSound } from './audio.js';


export class UI {
  constructor(root, act) {
    this.root = root; this.act = act; this.paused = false; this.stage = {}; this.demo = !!window.__DEMO__;
    root.innerHTML = `<div class="hud" hidden></div>${htmlTactil()}
      <div class="pantalla"></div><div class="encima"></div>`;
    this.q = s => root.querySelector(s); this.hudEl = this.q('.hud'); this.scr = this.q('.pantalla'); this.top = this.q('.encima'); this.touch = this.q('.tactil');
    setupInput(); this.manos = setupTactil(this.touch); setupNavega(this); input.onPause = () => (this.paused ? this.resume() : this.pause());
    root.addEventListener('click', e => { e.target.closest('[data-mas]')?.nextElementSibling.toggleAttribute('hidden'); if (e.target.closest('button')) sfx('ui'); });
  }
  note(s, ok) { this.top.querySelector('.aviso')?.remove(); const d = document.createElement('div'); d.className = `aviso${ok ? ' ok' : ''}`; d.setAttribute('role', 'status'); d.textContent = s; this.top.append(d); setTimeout(() => d.remove(), 4000); }

  // Pantalla de carga propia mientras se abre la sala; sin nada, se quita
  cargando(vuelve) {
    this.root.querySelector('.arranca')?.remove(); if (!vuelve) return; const d = document.createElement('div'); d.className = 'arranca capa'; d.setAttribute('role', 'status');
    d.innerHTML = `<img src="${window.__ARCHIVOS__?.['portada/logo.webp'] ?? 'portada/logo.webp'}" alt=""><i></i><b class="an">Abriendo la sala</b><span>La primera vez puede tardar un minuto</span><button class="btn" data-k="no">Volver</button>`; this.top.append(d); d.querySelector('button').onclick = vuelve;
  }

  // ---------- Portada ----------
  title(d) { this.view = 'title'; this.elegido = false; this.rivales = false; this.hoja = null; this.eligiendo = false; this.game(false); this.layer(); portada(this, d, this.act); }
  askLoad(name, last) {
    this.layer(`<h2 class="cx">Partida guardada</h2><p>Escribe el código que recibiste al guardar. Tiene 12 letras y números.</p><input class="txt cod" maxlength="14" autocomplete="off" aria-label="Código de partida" placeholder="XXXX-XXXX-XXXX" value="${esc(last || '')}"><div class="acc"><button class="btn pri" data-k="ok">Continuar partida</button><button class="btn" data-k="no">Cancelar</button></div>`, k => { if (k === 'no') this.layer(); else this.act('cargar', { name, saveCode: this.top.querySelector('input').value }); });
  }

  // ---------- Sala ----------
  lobby(r, pid, local) { lobby(this, r, pid, local); }
  phrase(d) { frase(this, d.pid, d.s); }
  mira(d) { mira(this, d); }
  // Se queda puesta hasta que la partida está pintada debajo (pintada). Si la carga se alarga mucho, deja ver el aviso de espera, que tiene salida
  present(mode, lugar, id, pintada) {
    if (!(this.r?.wait > 300)) return; const ms = this.r.wait, suelta = presenta(this, this.r, mode, lugar, ms, id, true), t0 = performance.now(), H = this.hudEl; sfx('hyper');
    const mira = () => { const t = performance.now() - t0; if (t > 11000 || t > ms - 300 && (document.querySelector('.vinetas') || !H.querySelector('.esperando') && pintada())) suelta(); else setTimeout(mira, 60); }; setTimeout(mira, 120);
  }

  // Mientras alguien carga: a quién se espera. on: true al empezar, false cuando ya se mueve; sin nada, repasa la lista
  espera(on, para) {
    if (on !== undefined) this.para = para; para = this.para;
    let e = this.hudEl.querySelector('.esperando'); if (on === false) { if (e) { clearTimeout(this.tarda); e.remove(); if (this.paused) this.act('pausa', true); } return; }
    if (on && !e) { e = document.createElement('div'); e.className = 'esperando'; e.setAttribute('role', 'status'); e.innerHTML = '<b class="an"></b><span></span><i></i>'; this.hudEl.prepend(e); clearTimeout(this.tarda); this.tarda = setTimeout(() => { if (!e.isConnected) return; const b = document.createElement('button'), host = this.r?.host === this.pid; b.className = 'btn'; b.textContent = host ? 'Volver a los juegos' : 'Salir de la sala'; b.onclick = () => this.act(host ? 'modalidad' : 'salir'); e.append(b); }, 12000); } if (!e) return;
    if (para) { e.firstChild.textContent = `Esperando a ${this.r?.members.find(m => m.pid === para.q)?.name || 'tu rival'}`; e.children[1].textContent = `Se ha ido la conexión. Seguimos en ${para.z}`; return; }
    const F = (this.r?.cargan || []).filter(p => p !== this.pid).map(p => this.r.members.find(m => m.pid === p)?.name).filter(Boolean), yo = this.r?.cargan?.includes(this.pid);
    e.firstChild.textContent = yo || !F.length ? 'Cargando' : 'Esperando'; e.children[1].textContent = !yo && F.length ? `Falta${F.length > 1 ? 'n' : ''} ${F.join(', ')}` : 'Un momento';
  }

  // ---------- Partida ----------
  game(on, mode) {
    this.mode = { lucha: 'duelo', parejas: 'duelo', torneo: 'duelo', historia: 'duelo', bronca: 'arena' }[mode] || mode; document.body.dataset.modo = esLucha(mode) ? 'lucha' : mode || ''; input.sinColega = esLucha(mode) || ['bronca', 'etapas', 'barriles', 'burbujas', 'chapas', 'parchis'].includes(mode); input.parejas = mode === 'parejas'; input.bronca = mode === 'bronca'; this.versus = mode !== 'aventura'; this.scr.onclick = null; if (on) { this.scr.innerHTML = ''; this.view = 'game'; this.layer(); }
    this.hudEl.hidden = !on; this.hudEl.classList.remove('acabado'); this.hudEl.classList.toggle('pelea', this.mode !== 'aventura'); this.touch.classList.toggle('si', !!on); input.active = !!on; input.mira = false; this.paused = false; limpia(); if (!on) { input.yo = null; return; } input.modo = mode === 'etapas' ? 'duelo' : this.mode; input.onSinKi = () => this.noKi();
    this.cache = {}; this.hudEl.innerHTML = `<div class="golpeado"></div><div class="hyper"><img alt=""><b class="cx"></b></div><div class="marcador"></div><div class="feed"></div><div class="toast"><b class="cx"></b><span></span></div><div class="impacto"></div><div class="big cx"></div><div class="combo cx"></div><div class="dcha"><span class="chapas cx"></span><button class="ico" aria-label="Pausa">${I.pausa}</button></div>`;
    this.hudEl.querySelector('.ico').onclick = () => this.pause(); chuleta(this); giraMovil(this);
  }
  // Reescribe solo si algo ha cambiado
  put(sel, html) { if (this.cache[sel] !== html) { this.cache[sel] = html; this.hudEl.querySelector(sel).innerHTML = html; } }
  go(el, d) { el.classList.remove('go'); void el.offsetWidth; if (d) el.style.setProperty('--d', `${d}ms`); el.classList.add('go'); }
  hud(s, me, pid, boss) {
    this.manos.ver(); if (this.hudEl.hidden || !this.r) return; const who = id => this.r.members.find(m => m.pid === id), P = s.p.find(p => p.id === pid), ki = me ? me.ki : 0, key = `${this.mode}`;
    const bar = (cls, v, c, t, red) => `<div class="bar ${cls}">${red !== undefined ? `<i class="roja" style="transform:scaleX(${red})"></i>` : ''}<i style="--c:${c};transform:scaleX(${v})"></i><span>${t}</span></div>`;
    // La estructura se crea una vez y luego solo se tocan valores, para que las barras se animen
    const need = `${key}|${s.p.map(p => p.id + (this.mode === 'duelo' ? `:${who(p.id)?.ch}` : '')).join()}|${s.v?.a},${s.v?.b}|${boss?.id || ''}`; const mk = this.hudEl.querySelector('.marcador');
    if (this.cache.need !== need) {
      this.cache = { need }; const m = who(pid);
      let h = ''; const myKi = m ? `<div class="yo"><img src="${face(CHARACTERS[m.ch].id)}" alt=""><div>${this.mode === 'aventura' ? bar('hp', 1, '#e2402b', '') : ''}${bar('ki', 1, '#ffce3d', '')}</div><div class="fx"></div></div>` : '';
      if (this.mode === 'duelo') h = marcaDuelo(who, s, pid);
      else if (this.mode === 'arena') h = marcaArena(who, s, pid);
      else h = `${myKi}<div class="colegas">${s.p.filter(p => p.id !== pid).map(p => { const q = who(p.id); return q ? `<div data-c="${p.id}"><img src="${face(CHARACTERS[q.ch].id)}" alt=""><span>${esc(q.name)}${bar('hp', 1, '#e2402b', '')}</span></div>` : ''; }).join('')}</div>${boss ? `<div class="jefe"><b class="cx">${this.bossName || ''}</b>${bar('hp', 1, '#dd3a26', '')}</div>` : ''}<div class="arma cx"></div>`;
      mk.innerHTML = h;
    }
    const $ = q => mk.querySelector(q), set = (el, v, t, full) => { if (!el) return; const i = el.querySelectorAll('i'); i[i.length - 1].style.transform = `scaleX(${Math.max(0, Math.min(1, v))})`; if (t !== undefined) el.lastElementChild.textContent = t; el.classList.toggle('llena', !!full); };
    if (this.mode !== 'duelo') { if (this.mode === 'aventura') set($('.yo .ki'), ki / KI_MAX, `Ki ${Math.floor(ki)}`); if (P && $('.yo .hp')) set($('.yo .hp'), P.hp / P.mx, P.s === 1 ? `Vuelves en ${P.b}` : `Vida ${P.hp}`); const w = $('.arma'); if (w) { const id = input.weapon, a = P?.u?.ammo?.[id]; const c = CHARACTERS[who(pid)?.ch ?? 0], t = `${id === 1 ? c.arma : WEAPONS[id].name}${a > 0 ? ` x${a}` : ''}`; if (w.textContent !== t) w.textContent = t; } }
    const fx = $('.fx'); if (fx && me) { const h = me.fx.map((v, i) => (v > 0 ? `<span style="--c:${FX[i].color}">${FX[i].name} ${Math.ceil(v)}</span>` : '')).join(''); if (fx.dataset.h !== h) { fx.dataset.h = h; fx.innerHTML = h; } }
    this.hudEl.classList.toggle('sin-arma', this.versus && !input.weapons.some(w => w > 1));
    this.put('.chapas', this.mode === 'aventura' ? `${s.c} chapas` : '');
    if (this.mode === 'aventura') { for (const p of s.p) set($(`[data-c="${p.id}"] .bar`), p.hp / p.mx, ''); if (boss) set($('.jefe .bar'), boss.hp / boss.mx, ''); }
    if (this.mode === 'arena') { pintaArena(this, mk, s, clock); if (s.v.cd !== this.cd) { this.cd = s.v.cd; if (s.v.cd > 0) { this.big(String(Math.ceil(s.v.cd)), 850); sfx('ui'); } } }
    if (this.mode === 'duelo' && s.v) pintaDuelo(mk, s);
    if (this.versus && me) pintaMio(mk, who(pid), me, P);
    if (s.z >= 0 && this.mode === 'aventura' && s.z !== this.z) { this.z = s.z; if (s.z > 0 && s.z <= 9 && s.p.length > 1) this.feed(`Cierran en ${s.z}`); }
  }
  noKi() { const b = this.hudEl.querySelector('.yo-soy .ki,.kid.mia,.yo .ki'); if (b && !(this.kT > performance.now())) { this.kT = performance.now() + 900; b.classList.remove('vacia'); void b.offsetWidth; b.classList.add('vacia'); } }
  impact() { vibra(160, 1); this.go(this.hudEl.querySelector('.impacto')); }
  hurt() { vibra(35, 0.55); this.go(this.hudEl.querySelector('.golpeado')); }
  toast(a, b, c) { const t = this.hudEl.querySelector('.toast'); if (!t) return; t.style.setProperty('--c', c); t.firstChild.textContent = a; t.lastChild.textContent = b; this.go(t); }
  big(s, ms) { const b = this.hudEl.querySelector('.big'); if (!b) return; clearTimeout(this.luego); const q = (this.tapa || 0) - performance.now(); if (q > 0) { this.pend = [s, ms]; this.luego = setTimeout(() => { if (b.isConnected) this.big(s, ms); }, q); return; } this.pend = null; this.bigFin = performance.now() + ms; b.textContent = s; b.classList.toggle('larga', s.length > 16); this.go(b, ms); const p = document.querySelector('.pista'); if (p) { p.style.visibility = 'hidden'; clearTimeout(this.tp); this.tp = setTimeout(() => { p.style.visibility = ''; }, ms + 250); } } // el consejo del móvil espera a que se vaya el rótulo
  // Mientras el retrato del súper cruza la pantalla no sale ningún rótulo grande encima: espera a que pase
  tapaBig(fin) { const yo = this.tapa = performance.now() + 2500, b = this.hudEl.querySelector('.big'); if (b) b.textContent = ''; fin?.then(() => { if (this.tapa === yo) this.tapa = 0; const p = this.pend; if (p && !this.tapa) this.big(...p); }); }
  feed(s) { const f = this.hudEl.querySelector('.feed'); if (!f) return; const e = document.createElement('span'); e.textContent = s; f.append(e); while (f.children.length > 4) f.firstChild.remove(); setTimeout(() => e.remove(), 4000); }
  combo(p, n, v) { const c = this.hudEl.querySelector('.combo'); if (!c || !v) return; c.className = `combo cx ${p === v.a ? 'i' : 'd'}`; const R = RACHA.find(q => n >= q[0]); c.innerHTML = `<b>${n}</b> GOLPES${R ? `<i>${R[1]}</i>` : ''}`; c.style.setProperty('--n', Math.min(1.5, 1 + n * 0.035)); this.go(c); clearTimeout(this.cT); this.cT = setTimeout(() => { c.textContent = ''; }, 1300); }
  // Reacción del retrato del marcador
  gesto(pid, k) { const i = this.hudEl.querySelector(`[data-c="${pid}"] img`) || (pid === this.pid && this.hudEl.querySelector('.yo img')), m = this.r.members.find(q => q.pid === pid); if (!i || !m) return; i.src = face(CHARACTERS[m.ch].id, k); i.dataset.g = k; clearTimeout(i.t); i.t = setTimeout(() => { delete i.dataset.g; i.src = face(CHARACTERS[m.ch].id); }, 900); }
  hyper(c, col) { const h = this.hudEl.querySelector('.hyper'); h.style.setProperty('--c', col); h.firstChild.src = face(c.id); h.lastChild.textContent = CABROS[c.id].pelea?.nombres.super || c.spec.call; this.go(h); }
  intro(a, b) { this.hudEl.querySelector('.entrada')?.remove(); const d = document.createElement('div'); d.className = 'entrada'; d.innerHTML = `<b class="cx"></b><span></span>`; d.firstChild.textContent = a; d.lastChild.textContent = b; this.hudEl.append(d); setTimeout(() => d.remove(), 4200); }
  levelIntro(L) { this.intro(`${L.id} ${L.name}`, L.intro); }
  bossIntro(d) { this.bossName = d.name; this.intro(d.name, d.sub); }

  // ---------- Capas ----------
  layer(html, fn) { this.top.innerHTML = html ? `<div class="capa"><div class="panel" role="dialog" aria-modal="true">${html}</div></div>` : ''; if (fn) this.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => fn(b.dataset.k))); }
  // ver: nada, 'como' (o el control que se quiere ver), 'ajustes' o 'salir'
  pause(ver) {
    if (this.view !== 'game') return; this.paused = true; this.act('pausa', true); this.manos.suelta(); const host = this.r.host === this.pid, solo = this.r.code === 'SOLO', abre = this.mode === 'etapas' && !window.__DEMO__ && this.r.members.length < 5, C = ['teclado', 'mando', 'tactil'], op = (k, t) => `<button class="op" data-k="${k}">${t}</button>`, vuelve = '<button class="btn" data-k="menu">Volver</button>';
    const html = ver === 'como' || C.includes(ver) ? `<h2 class="cx p-pausa">Cómo se juega</h2>${ayuda(this.mode, C.includes(ver) ? ver : input.control)}${vuelve}`
      : ver === 'ajustes' ? `<div class="hoja p-menu"><h2 class="cx">Ajustes</h2>${op('son', `Sonido: ${sound.on ? 'sí' : 'no'}`)}${input.control === 'teclado' ? '' : op('vib', `Vibración: ${ajustes.vibra ? 'sí' : 'no'}`)}${input.control === 'tactil' ? op('tam', `Botones: ${{ chico: 'pequeños', normal: 'normales', grande: 'grandes' }[ajustes.botones]}`) : ''}${puedeLlenar() ? op('llena', 'Pantalla completa') : ''}${vuelve}</div>`
      : ver === 'salir' ? `<div class="hoja p-menu"><h2 class="cx">¿Lo dejamos aquí?</h2>${host ? '<button class="btn gor pri" data-k="modalidad">Elegir otro juego</button>' : ''}<button class="btn gor" data-k="salir">${host ? 'Salir a la portada' : 'Salir de la sala'}</button>${op('menu', 'Volver')}</div>`
      : `<div class="hoja p-menu p-pral"><h2 class="cx">${solo ? 'Pausa' : 'Menú'}</h2><button class="btn gor pri" data-k="seguir">Seguir jugando</button>
        ${solo ? (abre ? '<button class="btn dentro" data-k="invitar">Jugar con más gente</button>' : '') : `<div class="dentro invi"><span>${this.r.members.length < 5 ? 'Código para entrar' : 'Partida completa'}</span><b class="cod" aria-label="${[...this.r.code].join(' ')}">${esc(this.r.code)}</b>${this.r.members.length < 5 ? '<button class="btn" data-k="enlace">Compartir</button>' : ''}</div>`}
        <div class="trozos"><button class="op" data-k="son" aria-pressed="${!sound.on}">${sound.on ? I.son : I.mudo}<span>${sound.on ? 'Quitar sonido' : 'Poner sonido'}</span></button><button class="op" data-k="como">${I.duda}<span>Cómo se juega</span></button><button class="op" data-k="ajustes">${I.ruedas}<span>Ajustes</span></button></div><button class="op fuera" data-k="dejar">Salir</button></div>`;
    this.layer(html, a => {
      const otra = () => this.pause(ver); if (a === 'son') { toggleSound(); otra(); } else if (a === 'vib') { ajusta('vibra', !ajustes.vibra); vibra(40); otra(); } else if (a === 'tam') { ajusta('botones', { chico: 'normal', normal: 'grande', grande: 'chico' }[ajustes.botones]); this.manos.ver(); otra(); }
      else if (a === 'enlace') this.act('compartir', { enlace: 1 }); else if (a === 'menu') this.pause(); else if (a === 'dejar') this.pause('salir'); else if (['como', 'ajustes'].includes(a)) this.pause(a);
      else if (a.startsWith('ver-')) this.pause(a.slice(4)); else { this.resume(); if (a === 'llena') llena(); else if (a !== 'seguir') this.act(a); }
    });
  }
  // Entrar con la partida empezada: un cabro libre y a la calle. Si se acaba la cuenta, entra con el que toque
  ficha(r, pid) {
    const me = r.members.find(m => m.pid === pid), va = this.top.querySelector('.p-ficha'); if (!me?.elige || r.state !== 'playing') { if (va) this.layer(); clearInterval(this.cuenta); return; }
    const L = jugables(r.progress, r.members.length), de = c => r.members.find(m => m !== me && !m.elige && m.ch === c), clave = L.map(c => `${c}${de(c) ? 'x' : ''}`).join(); if (va?.dataset.v === clave) return;
    const fin = va ? this.fin : this.fin = Date.now() + me.elige * 1000; clearInterval(this.cuenta);
    this.layer(`<div class="hoja p-menu p-ficha" data-v="${clave}"><h2 class="cx">Elige y entra</h2><p>La partida ya ha empezado. Entras en <b></b></p><div class="fichas">${L.map(c => `<button data-k="${c}" style="--k:${COLOR[CHARACTERS[c].id]}" ${de(c) ? 'disabled' : ''}><img src="${retrato(CHARACTERS[c].id)}" alt=""><span>${de(c) ? esc(de(c).name) : CHARACTERS[c].name}</span></button>`).join('')}</div><button class="op" data-k="salir">Volver a la portada</button></div>`, k => this.act(...(k === 'salir' ? ['salir'] : ['entra', +k])));
    const b = this.top.querySelector('.p-ficha p b'), di = () => { if (!b.isConnected) return clearInterval(this.cuenta); b.textContent = `${Math.max(0, Math.ceil((fin - Date.now()) / 1000))} s`; }; di(); this.cuenta = setInterval(di, 250);
  }
  resume() { this.paused = false; this.layer(); limpia(); this.act('pausa', false); }
  result(R, pid) {
    this.view = 'result'; input.active = false; this.touch.classList.remove('si'); if (['barriles', 'burbujas', 'chapas', 'parchis'].includes(R.mode)) { this.hudEl.classList.add('acabado'); this.top.innerHTML = (R.mode === 'chapas' ? finalChapa : R.mode === 'parchis' ? finalParchis : R.mode === 'burbujas' ? finalPompa : finalBarril)(R, clock(R.time), this.r.host === pid); this.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (k === 'sig') this.stage[R.mode] = R.sig; this.act(['otra', 'sig', 'desde'].includes(k) ? 'empezar' : k, k === 'sig' ? R.sig : k === 'desde' ? `${R.level}:${R.ronda}` : R.level); })); return; }
    if (R.mode === 'historia') { this.hudEl.classList.add('acabado'); this.top.innerHTML = finalRelato(R, marco); suma(this.top); this.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => (b.dataset.k === 'otra' ? this.act('empezar', 'bar') : this.act(b.dataset.k)))); return; }
    if (R.mode === 'etapas') { finEtapa(this, R, this.r.host === pid); return; } const host = this.r.host === pid, V = R.mode !== 'aventura', win = V && R.rows.find(r => r.pid === R.winner), nm = r => esc(r.name), n = v => Math.round(v || 0);
    const cols = R.mode !== 'arena' && V ? [['Combates', 'wins'], ['Rondas', 'rounds'], ['Mejor combo', 'maxCombo'], ['Daño', 'dmg']] : R.mode === 'arena' ? [['KO', 'kills'], ['Caídas', 'deaths'], ['Daño', 'dmg', 1]] : [['Bajas', 'kills'], ['Daño', 'dmg'], ['Copas', 'drinks'], ['Caídas', 'deaths', 1]];
    if (V) { this.hudEl.classList.add('acabado'); this.top.innerHTML = final(R, host); suma(this.top); this.top.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => (b.dataset.k === 'foto' ? foto(R) : this.act({ otra: 'empezar' }[b.dataset.k] || b.dataset.k, R.level)))); return; }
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

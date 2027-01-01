// Amigos sin registrarse: quien comparte sala contigo queda apuntado en este navegador, y se ve si está conectado.
import { store } from './net.js';
import { esc } from './comun.js';

// En la web pública la lista no sale hasta que se dé por buena; lo demás (saber si el servidor responde) funciona igual
const SIN = !!window.__SIN_AMIGOS__, OCULTA = 5 * 60e3, X = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/></svg>';
const azar = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');

export class Amigos {
  // act: unirse, invitar o mandar el enlace. sala: código de la sala en la que estoy, o nada
  constructor(ui, act, sala) {
    Object.assign(this, { ui, act, sala, L: (!SIN && store.get('amigos')) || {}, on: {}, sitio: null, fuera: {}, dichos: {} }); ui.amigos = this;
    let yo = store.get('yo'); if (!/^[0-9a-f]{32}$/.test(yo || '')) { yo = azar(); store.set('yo', yo); }
    const s = this.s = window.io(`${window.__SERVIDOR__ || ''}/amigos`, { transports: ['websocket', 'polling'] });
    s.on('connect', () => s.emit('yo', { secreto: yo, lista: Object.keys(this.L), sitio: this.sitio }));
    s.on('disconnect', () => { this.on = {}; this.pinta(); }); s.on('amigos', d => { this.on = d; this.pinta(); });
    if (!SIN) { s.on('conoce', d => this.conoce(d)); s.on('invita', d => this.llega(d)); }
    // Una pestaña olvidada no cuenta como conectada, salvo que tenga una sala
    document.addEventListener('visibilitychange', () => { clearTimeout(this.t); if (document.hidden) this.t = setTimeout(() => { if (!this.sitio) s.disconnect(); }, OCULTA); else if (!s.connected) s.connect(); });
    addEventListener('storage', e => { if (!SIN && e.key === 'cabros.amigos') { this.L = store.get('amigos') || {}; this.manda(); this.pinta(); } }); // otra pestaña del mismo navegador
  }
  // El servidor gratis se duerme: la portada no lo espera, pero para jugar con amigos hay que darle hasta un minuto y medio
  async despierto() {
    const s = this.s; if (s.connected) return true; if (!s.active) s.connect(); if (window.__SERVIDOR__) fetch(`${window.__SERVIDOR__}/salud`, { mode: 'no-cors' }).catch(() => {});
    let quita; const ok = await new Promise(si => { const va = () => si(true), T = [setTimeout(() => this.ui.cargando(() => si(false)), 500), setTimeout(() => { this.ui.note('El servidor no responde. Comprueba tu conexión.'); si(false); }, 95000)]; s.once('connect', va); quita = () => { s.off('connect', va); T.forEach(clearTimeout); }; });
    quita(); this.ui.cargando(); return ok;
  }
  get ids() { return Object.keys(this.L).sort((a, b) => !!this.on[b] - !!this.on[a] || this.L[b].t - this.L[a].t); }
  get conectados() { return this.ids.filter(id => this.on[id]).length; }
  manda() { if (this.s.connected) this.s.emit('lista', { lista: Object.keys(this.L) }); }
  enSala(q) { if (this.sitio?.token === q?.token) return; this.sitio = q ? { code: q.code, token: q.token } : null; this.dichos = {}; if (this.s.connected) this.s.emit('sitio', { sitio: this.sitio }); }
  conoce({ id, n, code }) {
    if (this.fuera[id] === code) return; const nueva = !this.L[id]; this.L[id] = { n: String(n).slice(0, 14), t: Date.now() };
    const viejos = this.ids; while (viejos.length > 100) delete this.L[viejos.pop()]; store.set('amigos', this.L); if (nueva) { this.manda(); if (this.ui.view === 'lobby') this.ui.note(`${n} ya está en tu lista de amigos.`, 1); } this.pinta();
  }
  quita(id) { this.fuera[id] = this.sala(); delete this.L[id]; delete this.on[id]; store.set('amigos', this.L); this.manda(); this.pinta(); }
  async invita(id) {
    let r; try { r = await this.s.timeout(6000).emitWithAck('invita', { id }); } catch { r = { error: 'El servidor no responde. Comprueba tu conexión.' }; }
    if (r.error) this.ui.note(r.error); else { this.dichos[id] = 1; this.ui.note(`Invitación enviada a ${this.L[id]?.n || 'tu amigo'}.`, 1); setTimeout(() => { delete this.dichos[id]; this.pinta(); }, 20000); } this.pinta();
  }
  // Aviso pequeño arriba: no para la pelea ni tapa a quien juega
  llega({ id, code }) {
    const q = this.L[id]; if (!q || this.sala() === code) return; const R = this.ui.root; R.querySelector('.invita')?.remove(); const d = document.createElement('div'); d.className = 'invita'; d.setAttribute('role', 'status');
    d.innerHTML = `<span><b>${esc(q.n)}</b> te invita a jugar</span><button class="btn min pri" data-i="si">Unirme</button><button class="btn min" data-i="no">Ahora no</button>`; R.append(d);
    const t = setTimeout(() => d.remove(), 20000); d.onclick = e => { const b = e.target.closest('button'); if (!b) return; clearTimeout(t); d.remove(); if (b.dataset.i === 'si') this.act('conamigo', { code }); };
  }
  // ---------- La lista ----------
  pinta() { this.boton(); if (this.ui.top.querySelector('.p-amigos')) this.abre(this.confirma); }
  boton() {
    const m = this.ui.scr.querySelector('.cubre .menu'); if (!m) return; let b = m.querySelector('.b-amigos'); if (!this.ids.length) { b?.remove(); return; }
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'fino b-amigos'; b.onclick = () => this.abre(); m.append(b); }
    const n = this.conectados, t = n ? `Amigos: ${n} conectado${n > 1 ? 's' : ''}` : 'Amigos'; if (b.textContent !== t) b.textContent = t; b.classList.toggle('hay', !!n);
  }
  abre(confirma) {
    this.confirma = confirma; const mia = this.sala(), ids = this.ids, foco = document.activeElement?.closest?.('.p-amigos') && document.activeElement.dataset.k;
    const fila = id => { const o = this.on[id], n = esc(this.L[id].n), aqui = o?.code && o.code === mia;
      const que = !o ? 'No está conectado' : aqui ? 'Está en tu sala' : o.llena ? 'En una sala llena' : o.code ? 'Está en una sala' : 'Conectado', b = !o || aqui ? '' : !mia && o.code ? (o.llena ? '' : `<button class="btn min pri" data-k="un-${id}">Unirme</button>`) : `<button class="btn min pri" data-k="in-${id}" ${this.dichos[id] ? 'disabled' : ''}>${this.dichos[id] ? 'Invitado' : 'Invitar'}</button>`;
      return `<li class="${o ? 'on' : ''}"><i></i><span><b>${n}</b>${que}</span>${confirma === id ? `<button class="btn min" data-k="fu-${id}">¿Quitar?</button>` : `${b}<button class="quita" data-k="qu-${id}" aria-label="Quitar a ${n}">${X}</button>`}</li>`; };
    const ya = !!this.ui.top.querySelector('.p-amigos'), y = this.ui.top.querySelector('.panel')?.scrollTop || 0;
    this.ui.layer(`<div class="hoja p-amigos"><h2 class="cx">${mia ? 'Invitar amigos' : 'Amigos'}</h2>${mia ? `<div class="invi"><span>Código de la sala</span><b class="cod" aria-label="${[...mia].join(' ')}">${esc(mia)}</b><button class="btn pri" data-k="enlace">Enviar enlace</button></div><p>Tu amigo abre el enlace, o pulsa «Tengo un código» en la portada.</p>` : ''}${ids.length ? `${mia ? '<h3>Tus amigos</h3>' : ''}<ul>${ids.map(fila).join('')}</ul>` : mia ? '' : '<p>Quien juegue contigo saldrá aquí.</p>'}<button class="btn" data-k="no">Volver</button></div>`, k => {
      const id = k.slice(3); if (k === 'no') this.ui.layer(); else if (k === 'enlace') { this.ui.layer(); this.act('compartir', { enlace: 1 }); } else if (k.startsWith('qu-')) this.abre(id); else if (k.startsWith('fu-')) { this.confirma = null; this.quita(id); }
      else if (k.startsWith('un-')) { this.ui.layer(); this.act('conamigo', { code: this.on[id]?.code }); } else if (mia) this.invita(id); else { this.ui.layer(); this.act('coninvitado', { id }); }
    });
    const c = this.ui.top.querySelector('.capa'); c.classList.toggle('ya', ya); c.querySelector('.panel').scrollTop = y; if (foco) c.querySelector(`[data-k="${foco}"]`)?.focus({ preventScroll: true }); c.addEventListener('click', e => { if (e.target === c) this.ui.layer(); });
  }
}

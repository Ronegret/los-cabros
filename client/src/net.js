import { FIESTAS } from '../../shared/bronca/fiesta.js';
import { Room } from '../../shared/room.js';
import { TICK } from '../../shared/config.js';

class Bus { constructor() { this.h = {}; } on(e, f) { (this.h[e] ??= []).push(f); return this; } fire(e, d) { for (const f of this.h[e] || []) f(d); } }

// Partida online: Socket.io con reconexión automática al mismo sitio.
export class Online extends Bus {
  constructor() {
    super(); this.local = false; this.seat = null;
    this.s = window.io(window.__SERVIDOR__, { transports: ['websocket', 'polling'] });
    for (const e of ['room', 'level', 's', 'l', 'result', 'frase', 'mira', 'fuera']) this.s.on(e, d => this.fire(e, d));
    this.s.on('disconnect', () => { if (!this.closed) this.fire('lost'); });
    this.s.on('connect', async () => {
      if (!this.seat) return;
      const r = await this.ask('rejoin', this.seat);
      if (r.error) this.fire('gone', r.error); else this.fire('back');
    });
  }
  async ask(ev, d) {
    try { const r = await this.s.timeout(6000).emitWithAck(ev, d); if (r?.token) { this.seat = { code: r.code, token: r.token }; store.set('sitio', this.seat); } return r; }
    catch { return { error: 'El servidor no responde. Comprueba tu conexión.' }; }
  }
  emit(ev, d) { this.s.connected && this.s.emit(ev, d); }
  close() { this.closed = true; this.emit('leave'); store.set('sitio', null); this.seat = null; setTimeout(() => this.s.close(), 100); }
}

// Partida en solitario: la MISMA sala y simulación del servidor, corriendo dentro del navegador.
export class Local extends Bus {
  constructor() {
    super(); this.local = true; this.ata = -1e9;
    const saves = { save: async (code, data) => { if (!store.set('solo', data)) throw new Error('almacenamiento bloqueado'); return code || 'SOLO'; } };
    this.room = new Room('SOLO', (_, ev, d) => this.fire(ev, d), saves); this.room.esperaCarga = true; this.room.libre = !!window.__DEMO__; // en la página de prueba, todas las etapas abiertas
    let last = performance.now(), acc = 0;
    this.timer = setInterval(() => { const n = performance.now(); acc = Math.min(120, acc + n - last); last = n; while (acc >= 1000 / TICK) { acc -= 1000 / TICK; if (!this.paused && !document.hidden && n - this.ata > 250) this.room.tick(); } }, 8);
  }
  // La pelea en pantalla marca el paso; el reloj de arriba solo lleva la sala, las cargas y las esperas
  paso() { this.ata = performance.now(); queueMicrotask(() => { if (!this.paused) this.room.tick(); }); }
  async ask(ev, d) {
    if (ev === 'create') return this.room.join('yo', d.name, 'solo');
    if (ev === 'load') { const s = store.get('solo'); if (!s) return { error: 'No hay partida guardada en este navegador.' }; this.room.restore('SOLO', s); return this.room.join('yo', d.name, 'solo'); }
    if (ev === 'start' && window.__PIDE__) { try { for (const e of this.room.fiesta ? FIESTAS : [d?.level ?? d]) await window.__PIDE__(this.room.mode, e); } catch { return { error: 'No se han podido descargar los dibujos. Mira la conexión y prueba otra vez.' }; } } // página de prueba: lo de las peleas llega mientras se elige
    return (await this.room.handle('yo', ev, d)) || { ok: true };
  }
  emit(ev, d) { this.room.handle('yo', ev, d); }
  close() { clearInterval(this.timer); }
}

export const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('cabros.' + k)); } catch { return null; } },
  set(k, v) { try { if (v == null) localStorage.removeItem('cabros.' + k); else localStorage.setItem('cabros.' + k, JSON.stringify(v)); return true; } catch { return false; } },
};

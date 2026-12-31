// Amigos conectados, sin cuentas: cada navegador tiene un secreto al azar y los demás solo ven un identificador sacado de él.
// Aquí no se guarda nada: la lista vive en cada navegador. Dos personas solo se ven si se tienen la una a la otra.
import { createHash } from 'node:crypto';
import { MAX_PLAYERS } from '../shared/config.js';

const MAX = 100, ESPERA = 8000, ES = /^[0-9a-f]{32}$/;
export const publico = secreto => createHash('sha256').update(`cabros:${secreto}`).digest('hex').slice(0, 32);

export function amigos(io, rooms) {
  const gente = new Map(); // identificador -> conexiones abiertas (una por pestaña)
  const de = id => [...(gente.get(id) || [])], seTienen = (a, b) => de(a).some(s => s.data.lista.has(b)) && de(b).some(s => s.data.lista.has(a));
  // La sala vale mientras siga abierta y esa persona conserve su sitio
  const sitio = s => { const q = s.data.sitio, r = q && rooms.get(q.code), m = r?.members.find(x => !x.bot && x.token === q.token); return m ? { r, m } : null; };
  const sala = id => { for (const s of de(id)) { const q = sitio(s); if (q) return q.r; } return null; };
  const cabe = r => r.size < MAX_PLAYERS || r.members.some(m => m.bot);
  const mira = s => {
    const L = {}; for (const id of s.data.lista) if (seTienen(s.data.id, id)) { const r = sala(id); L[id] = r ? { code: r.code, llena: !cabe(r) } : {}; }
    const t = JSON.stringify(L); if (t !== s.data.ult) { s.data.ult = t; s.emit('amigos', L); }
  };
  const avisa = id => { const L = new Set(de(id)); for (const s of [...L]) for (const q of s.data.lista) for (const x of de(q)) L.add(x); for (const s of L) mira(s); };
  // Al coincidir en una sala, cada uno apunta a los demás
  const presenta = s => {
    const yo = sitio(s); if (!yo) return;
    for (const L of gente.values()) for (const x of L) { const q = x.data.id !== s.data.id && sitio(x); if (!q || q.r !== yo.r) continue; s.emit('conoce', { id: x.data.id, n: q.m.name, code: q.r.code }); x.emit('conoce', { id: s.data.id, n: yo.m.name, code: q.r.code }); }
  };
  const n = io.of('/amigos');
  n.on('connection', s => {
    let vales = 30; const rellena = setInterval(() => { vales = Math.min(30, vales + 3); }, 1000), veces = new Map(); Object.assign(s.data, { id: null, lista: new Set(), sitio: null, ult: '' });
    const on = (ev, f) => s.on(ev, (d, ack) => { const di = typeof ack === 'function' ? ack : () => {}; if (vales-- <= 0) { vales = 0; di({ error: 'Vas muy rápido. Espera un momento.' }); return; } if (ev !== 'yo' && !s.data.id) { di({ error: 'Prueba otra vez.' }); return; } try { di(f(d ?? {}) ?? { ok: true }); } catch (e) { console.error(e); di({ error: 'Error del servidor.' }); } });
    const lista = L => { s.data.lista = new Set((Array.isArray(L) ? L : []).filter(x => ES.test(x) && x !== s.data.id).slice(0, MAX)); }, ponSitio = q => { s.data.sitio = q && typeof q.code === 'string' && typeof q.token === 'string' ? { code: q.code, token: q.token } : null; };
    on('yo', d => {
      if (!ES.test(d.secreto) || s.data.id) return { error: 'No vale.' };
      const id = s.data.id = publico(d.secreto); if (!gente.has(id)) gente.set(id, new Set()); gente.get(id).add(s); lista(d.lista); ponSitio(d.sitio); presenta(s); avisa(id);
    });
    on('lista', d => { const antes = [...s.data.lista]; lista(d.lista); avisa(s.data.id); for (const q of antes) for (const x of de(q)) mira(x); });
    on('sitio', d => { ponSitio(d.sitio); presenta(s); avisa(s.data.id); });
    on('invita', d => {
      const q = sitio(s), id = d.id; if (!q) return { error: 'Primero crea una sala.' }; if (!ES.test(id) || !seTienen(s.data.id, id)) return { error: 'Ahora no está conectado.' };
      if (sala(id) === q.r) return { error: 'Ya está en tu sala.' }; if (Date.now() - (veces.get(id) || 0) < ESPERA) return { error: 'Ya tiene tu invitación.' }; veces.set(id, Date.now());
      for (const x of de(id)) x.emit('invita', { id: s.data.id, code: q.r.code });
    });
    s.on('disconnect', () => { clearInterval(rellena); const { id, lista: L } = s.data; if (!id) return; const G = gente.get(id); G?.delete(s); if (!G?.size) gente.delete(id); avisa(id); for (const q of L) for (const x of de(q)) mira(x); });
  });
  // Las salas se llenan, se vacían y se cierran sin avisar: se repasa cada poco y solo se manda lo que cambia
  const reloj = setInterval(() => { for (const L of gente.values()) for (const s of L) mira(s); }, 3000);
  return () => clearInterval(reloj);
}

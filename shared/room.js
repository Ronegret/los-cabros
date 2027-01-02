import { cuantas } from './aventura/momentos.js';
import { BTN, TICK, SNAP_EVERY, MAX_PLAYERS, CHARACTERS, WEAPONS, STARTERS, UNLOCKS } from './config.js';
import { LEVELS, levelIndex } from './levels.js';
import { newStats } from './sim.js';
import { MODES } from './modes.js';
import { jugables, apunta, lee, abiertas, siguiente } from './aventura/sala.js';
import { NIVELES } from './aventura/dificultad.js';
import { LISTOS } from './lucha/golpes.js';
import { equipo } from './lucha/parejas.js';
import { INICIALES } from './aventura/cabros.js';

const PRESENTA = Math.round(2.6 * TICK); // presentación antes de una pelea
const CARGA = 20 * TICK, RELEVO = 8 * TICK; // espera máxima a que carguen todos, y lo que tarda otro en hacer de Host si se cae el suyo
const GRACE = 180 * TICK; // tiempo para reconectar antes de perder el sitio
const PARON = 20 * TICK, CALLA = 2 * TICK; // duelo online: lo que se espera en cada pelea a quien se cae, y el silencio que cuenta como caída (sin cobertura, una llamada, otra pestaña)
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, n);

// Sala transport-agnóstica: el servidor la usa con Socket.io y el modo solitario la ejecuta en el propio navegador.
// send(memberId, evento, datos) entrega; store.save(code|null, data) guarda y devuelve el código de partida.
// Formas del duelo: uno contra uno, equipos de dos o tres cabros por jugador, dos contra dos, torneo y, para uno solo, historia y Aguante
export const DUELOS = [false, true, 'tres', 'dos', 'torneo', 'historia', 'aguante'], SOLOS = ['historia', 'aguante'];
export const REPARTO = ['todos', 'azar', 'maquina', 'fiesta']; // arena: todos contra todos, equipos al azar o personas contra la máquina
// Quien no puso nombre y la máquina se llaman como el cabro que llevan ahora, aunque lo cambien
const ELIGE = 20 * TICK; // lo que tiene para elegir cabro quien entra con la aventura empezada
const nombre = m => m.mote || (m.bot || m.name === 'Cabro' ? CHARACTERS[m.ch].name : m.name);

export class Room {
  constructor(code, send, store) {
    Object.assign(this, { code, send, store, members: [], host: null, state: 'lobby', sim: null, ticks: 0, levelId: null, saveCode: null, savedAt: null, dirty: false, nextPid: 1, result: null, mode: 'bronca', reparto: 'todos', barril: 'juntos', chapa: 'todos', meter: 2, duos: false, plazas: 0, huecos: true, botLevel: 1, dif: 'normal', wins: {}, step: 'grupo', votes: {}, wait: 0, turno: [], cargan: new Set(), duena: null, esperaCarga: false, enRed: false, parada: null });
    this.progress = { unlocked: 0, weapons: [0, 1], totals: newStats(), clears: {}, etapas: {} };
  }
  // De los libres, primero los que ya se juegan en todos los modos y luego los de la aventura
  mejores(L) { const de = f => L.filter(c => f(CHARACTERS[c].id)), a = de(id => LISTOS[id]), b = de(id => INICIALES.includes(id)); return a.length ? a : b.length ? b : L; }
  get size() { return this.members.length; }
  member(id) { return this.members.find(m => m.id === id); }
  get humans() { return this.members.filter(m => !m.bot); }
  // Personajes disponibles: todos en pelea y mientras se reúne el grupo; en la aventura, los iniciales y los ganados
  chars() { if (this.step !== 'grupo' && MODES[this.mode].etapas) { const L = jugables(this.progress, this.members.length); return this.libre ? CHARACTERS.map((_, i) => i).filter(i => L.includes(i) || LISTOS[CHARACTERS[i].id]) : L; } /* en la página de prueba se puede jugar con todos los que ya tienen dibujos */ const P = this.step !== 'grupo' && MODES[this.mode].pelean; if (P) return CHARACTERS.map((_, i) => i).filter(i => P[CHARACTERS[i].id]); return CHARACTERS.map((_, i) => i).filter(i => this.step === 'grupo' || this.mode !== 'aventura' || i < STARTERS || Object.entries(UNLOCKS).some(([l, c]) => c === i && this.progress.clears[l])); }
  freeChar() { const used = this.members.map(m => m.ch); return this.mejores(this.chars().filter(i => !used.includes(i)))[0] ?? CHARACTERS.findIndex((_, i) => !used.includes(i)); }
  // Cada persona conserva el personaje que pidió (want); si el modo no lo permite, juega con otro libre y lo recupera después
  fit() {
    if (MODES[this.juega].repite && this.step !== 'grupo') { const L = this.chars(); this.members.forEach((m, i) => { const q = m.bot ? m.ch : m.want; m.ch = L.includes(q) ? q : L[i % L.length]; }); return; }
    const ok = this.chars(), used = new Set(), give = (m, c) => { m.ch = c; used.add(c); };
    const M = MODES[this.mode];
    if (M.turnos && this.step !== 'grupo') { // solo pelean dos: cada cual con el suyo o con uno de los que ya saben pelear; los demás conservan el que pidieron
      const L = this.pareja(), dos = new Set(L.map(m => m.pid)); for (const m of L) if (ok.includes(m.want ?? m.ch) && !used.has(m.want ?? m.ch)) give(m, m.want ?? m.ch); else m.sin = 1;
      for (const m of L) if (m.sin) { delete m.sin; give(m, ok.find(c => !used.has(c)) ?? ok[0]); }
      for (const m of this.members) if (!dos.has(m.pid)) { const w = m.want ?? m.ch; give(m, used.has(w) ? CHARACTERS.findIndex((_, c) => !used.has(c) && !this.members.some(q => q !== m && (q.want ?? q.ch) === c)) : w); }
      return;
    }
    const rest = this.humans.filter(m => (ok.includes(m.want) && !used.has(m.want) ? (give(m, m.want), false) : true));
    const libre = () => ok.find(c => !used.has(c)) ?? CHARACTERS.findIndex((_, c) => !used.has(c)); // si sois más que cabros, los demás miran
    for (const m of rest) give(m, libre());
    for (const m of this.members) if (m.bot) give(m, MODES[this.mode].pelean && !ok.includes(m.ch) ? libre() : used.has(m.ch) ? CHARACTERS.findIndex((_, c) => !used.has(c) && !this.members.some(q => q.bot && q !== m && q.ch === c)) : m.ch);
  }
  // Orden del duelo: primero las personas y, entre ellas, quien lleva más tiempo esperando. La máquina pelea solo si no hay dos personas
  fila() {
    const T = this.turno = [...this.turno.filter(p => this.members.some(m => m.pid === p)), ...this.members.map(m => m.pid).filter(p => !this.turno.includes(p))];
    const L = T.map(p => this.members.find(m => m.pid === p)); return [...L.filter(m => !m.bot && m.on), ...L.filter(m => m.bot), ...L.filter(m => !m.bot && !m.on)]; // quien se ha caído no pelea hasta que vuelva
  }
  pareja() { return this.fila().slice(0, 2); }
  // Manda lo que elija el Host; mientras no haya elegido, lo más votado
  count() {
    if (this.votes[this.host]) { this.mode = this.votes[this.host]; return; }
    const n = {}; for (const m of this.humans) { const v = this.votes[m.pid]; if (v) n[v] = (n[v] || 0) + 1; }
    const [best] = Object.entries(n).sort((a, b) => b[1] - a[1]); if (best) this.mode = best[0];
  }
  pending() { return this.humans.filter(m => m.on && !m.ready && m.pid !== this.host); }
  broadcast(ev, data) { for (const m of this.members) if (m.on && !m.bot) this.send(m.id, ev, data); }

  join(id, name, token) {
    if (this.size >= (this.state === 'lobby' && this.cupo && this.members.some(m => m.bot) ? this.cupo : MAX_PLAYERS)) {
      const O = this.sim?.orden || []; let b = this.members.findIndex(m => m.bot && !O.includes(m.pid)); if (b < 0) b = this.members.findIndex(m => m.bot); // una persona tiene prioridad sobre la máquina, mejor sobre una que no esté peleando
      if (b < 0) return { error: 'La sala está llena (máximo 5).' };
      this.sim?.removePlayer(this.members[b].pid); this.members.splice(b, 1);
    }
    const ch = this.freeChar();
    const m = { id, pid: this.nextPid++, name: clean(name, 14) || CHARACTERS[ch].name, token, ch, want: ch, on: true, left: 0, ready: false };
    this.members.push(m);
    this.host ??= m.pid; this.duena ??= m.pid;
    if (this.state === 'playing' && MODES[this.mode].etapas) m.elige = ELIGE; // la aventura ya ha empezado: primero elige cabro y luego cae en la calle
    else if (this.sim) this.sim.addPlayer(m.pid, ch, CHARACTERS[ch].id);
    this.sync();
    this.ponAlDia(m);
    return { code: this.code, pid: m.pid, token };
  }
  // Como echar una moneda: con el cabro elegido (o uno libre, si no se decide a tiempo), a la partida que ya está en marcha
  // Chapazo por equipos: alternos, o las personas juntas contra la máquina, que también completa su equipo. Con dos no hay equipos que hacer
  // Sitios elegidos para este juego; 0 si no se ha elegido o el juego no lo pregunta
  get cupo() { return MODES[this.mode].versus && !MODES[this.mode].turnos ? this.plazas : 0; }
  maquina() { const used = this.members.map(q => q.ch), free = this.mejores(this.chars().filter(c => !used.includes(c))), ch = free[Math.floor(Math.random() * free.length)] ?? this.freeChar(), pid = this.nextPid++; this.members.push({ id: `cpu${pid}`, pid, name: CHARACTERS[ch].name, ch, bot: true, on: true, left: 0 }); }
  // Pone o quita máquinas para que haya justo los jugadores elegidos
  llena() { const n = this.cupo; if (!n || !this.humans.length) return; const quiere = this.huecos ? Math.max(n, this.humans.length) : this.humans.length; while (this.size > quiere && this.members.some(m => m.bot)) this.members.splice(this.members.findLastIndex(m => m.bot), 1); while (this.size < quiere) this.maquina(); }
  ladosChapa() { if (this.chapa === 'todos' || this.size < 3) return null; const M = this.members, maq = this.chapa === 'maquina' && M.some(m => m.bot) && M.some(m => !m.bot), L = [...M].sort((a, b) => !!a.bot - !!b.bot); const N = [0, 0]; return Object.fromEntries(L.map(m => { const q = maq && !m.bot ? 0 : N[0] < N[1] ? 0 : N[1] < N[0] || maq ? 1 : 0; N[q]++; return [m.pid, q]; })); }
  mete(m, ch) { const L = this.chars(), libre = c => !this.members.some(q => q !== m && !q.elige && q.ch === c); m.elige = 0; m.ch = libre(ch) ? ch : L.find(libre) ?? this.freeChar(); m.want = m.ch; this.sim.addPlayer(m.pid, m.ch, CHARACTERS[m.ch].id); this.sync(); this.ponAlDia(m); }
  // Quien entra o vuelve con la partida empezada: dónde está y quién es
  ponAlDia(m) { if (m.elige) return; if (MODES[this.juega].torneo) this.sim?.input(m.pid, 'E'); if (this.sim) this.send(m.id, 'level', { id: this.levelId, state: this.state, mode: this.juega, pid: m.pid, fiesta: this.fiesta }); if (this.result) this.send(m.id, 'result', this.result); }
  rejoin(id, token) {
    const m = this.members.find(q => !q.bot && q.token === token);
    if (!m) return { error: 'Esa sala ya no te guarda el sitio.' };
    m.id = id; m.on = true; m.left = 0; m.vuelve = true; /* hasta que diga que ya tiene la pelea en pantalla */ if (m.pid === this.duena) this.host = m.pid;
    const p = this.sim?.players.get(m.pid);
    if (p) { p.ack = 0; p.queue.length = 0; }
    this.sync();
    this.ponAlDia(m);
    return { code: this.code, pid: m.pid, token };
  }
  drop(id) { const m = this.member(id); if (m) { m.on = false; m.left = this.ticks; m.mira = m.mirara = null; this.suelta(m.pid); this.sync(); } }
  // Lo que mira cada uno al elegir se reparte como mucho doce veces por segundo: quien mueve el cursor deprisa no llena la red
  miradas() {
    const L = this.humans.filter(m => (m.mirara ?? null) !== (m.mira ?? null)); if (!L.length) return; const entra = L.some(m => m.mira == null || m.mirara == null);
    for (const m of L) m.mira = m.mirara; if (entra) this.sync(); else for (const m of L) this.broadcast('mira', { pid: m.pid, ch: m.mira });
  }
  // Al caerse, deja de tener botones pulsados
  suelta(pid) { const S = this.sim, i = S?.cola ? S.orden.indexOf(pid) : -1, p = S?.players.get(pid); if (i >= 0) { S.ult[i] = 0; S.cola[i]?.clear(); } else if (p) { p.ult = 0; p.queue.length = 0; } }
  leave(id) {
    const i = this.members.findIndex(m => m.id === id);
    if (i < 0) return;
    const [m] = this.members.splice(i, 1);
    this.sim?.removePlayer(m.pid); delete this.votes[m.pid];
    this.cargan.delete(m.pid);
    if (this.host === m.pid) this.host = (this.humans.find(q => q.on) || this.humans[0])?.pid ?? null;
    if (this.duena === m.pid) {
      this.duena = this.host; this.saveCode = null; // el código de guardado es del Host que se va: el nuevo creará el suyo
    }
    if (!this.humans.length) this.members.length = 0;
    if (this.state === 'lobby') { this.count(); this.llena(); this.fit(); }
    // Si se va alguien antes de que empiece la pelea, se vuelve a montar con los que quedan
    if (this.state === 'playing' && MODES[this.mode].versus && this.sim.paquete && !this.sim.s && this.size) { if (this.size > 1) { this.start(this.levelId); return; } this.aSala(); }
    this.sync();
  }

  sync() {
    this.broadcast('room', {
      code: this.code, host: this.host, state: this.state, level: this.levelId, progress: this.progress, savedAt: this.savedAt, dirty: this.dirty, mode: this.mode, chars: MODES[this.mode].turnos ? CHARACTERS.map((_, i) => i) : this.chars(), libre: !!this.libre, doble: this.doble, reparto: this.reparto, barril: this.barril, chapa: this.chapa, meter: this.meter, duos: this.duos, plazas: this.plazas, huecos: this.huecos, eqs: this.eqs, botLevel: this.botLevel, dif: this.dif, wins: this.wins, step: this.step, votes: this.votes, wait: Math.ceil(this.wait / TICK * 1000), cargan: [...this.cargan], turno: this.fila().map(m => m.pid),
      members: this.members.map(m => ({ pid: m.pid, name: nombre(m), ch: m.ch, want: m.want ?? m.ch, on: m.on, bot: !!m.bot, mote: m.mote, eq: this.mode === 'lucha' && [true, 'tres'].includes(this.doble) && LISTOS[CHARACTERS[m.ch].id] ? equipo(CHARACTERS[m.ch].id, this.doble === 'tres' ? 2 : 1, m.eq) : undefined, elige: Math.ceil((m.elige || 0) / TICK), ready: !!m.bot || m.pid === this.host || !!m.ready, mira: m.mira ?? null })),
    });
  }

  // Punto único de entrada de mensajes del cliente. Todo lo que solo puede hacer el Host se comprueba aquí.
  async handle(id, ev, data) {
    const m = this.member(id);
    if (!m) return { error: 'No estás en la sala.' };
    const isHost = m.pid === this.host;
    switch (ev) {
      case 'in': m.oido = this.ticks; if (!this.parada || data === 'E') this.sim?.input(m.pid, data); return;
      case 'mira': m.mirara = this.state === 'lobby' && Number.isInteger(data) && CHARACTERS[data] ? data : null; return; // en qué cabro tiene puesto el cursor mientras elige; nada si no está eligiendo
      case 'cargado': m.vuelve = false; m.oido = this.ticks; if (this.cargan.delete(m.pid)) this.sync(); return; // ya tiene la partida en pantalla
      case 'entra': { // elige cabro con la aventura empezada
        if (!m.elige || this.state !== 'playing') return { error: 'Ahora no se puede.' };
        if (!Number.isInteger(data) || !this.chars().includes(data)) return { error: 'Ese personaje aún no está desbloqueado.' };
        if (this.members.some(q => q !== m && !q.elige && q.ch === data)) return { error: 'Ese personaje ya está cogido.' };
        this.mete(m, data); return { ok: true };
      }
      case 'traslado': return this.traslada(m, isHost, data);
      case 'char': {
        const ch = Number(typeof data === 'object' && data ? data.ch : data);
        let who = m;
        if (typeof data === 'object' && data?.pid) { who = this.members.find(q => q.bot && q.pid === data.pid); if (!isHost || !who) return { error: 'Solo el Host elige por la máquina.' }; }
        if (this.state !== 'lobby' || !Number.isInteger(ch) || !CHARACTERS[ch]) return { error: 'Personaje no válido.' };
        const libre = MODES[this.mode].turnos && this.step !== 'grupo'; // en el duelo se elige cualquiera: a quien aún no pelea lo sustituye fit()
        if (!libre && !this.chars().includes(ch)) return { error: 'Ese personaje aún no está desbloqueado.' };
        const taken = !(MODES[this.juega].repite && this.step !== 'grupo') && this.members.find(q => q !== who && q.ch === ch);
        if (taken?.bot && !who.bot) taken.ch = who.ch; // la máquina cede el sitio
        else if (taken) return { error: 'Ese personaje ya está cogido.' };
        who.ch = ch; if (!who.bot) who.want = ch; if (libre) this.fit(); this.sync(); return { ok: true };
      }
      case 'say': {
        if (this.ticks - (m.said ?? -999) < 90) return;
        m.said = this.ticks;
        const l = CHARACTERS[m.ch].lines, s = l[Math.floor(Math.random() * l.length)];
        if (this.sim) { if (!MODES[this.mode].versus) this.sim.ev('say', { p: m.pid, s, b: 1 }); } else this.broadcast('frase', { pid: m.pid, s });
        return;
      }
      case 'start': {
        if (!isHost) return { error: 'Solo el Host puede empezar.' };
        if (this.state === 'playing') return { error: 'Ya hay una partida en marcha.' };
        const M = MODES[this.mode], [id, desde] = String(data ?? '').split(':'); // «bodega:4»: Barrilazo sigue por esa pantalla
        if (!M.stages.some(q => q.id === id)) return { error: 'Ese escenario no existe.' };
        // Quien no ha acabado de elegir entra con el cabro que tenga puesto: nadie deja parado al resto
        const min = MODES[this.juega].minimo; if (min && this.size < min) return { error: `Para el torneo hacen falta ${min} cabros. Invita a alguien o añade a la máquina.` };
        if (this.mode === 'lucha' && this.doble === 'dos' && this.size < 4) return { error: 'Para el dos contra dos hacen falta cuatro. Invita a alguien o añade a la máquina.' };
        if (this.mode === 'lucha' && SOLOS.includes(this.doble) && this.humans.length > 1) return { error: 'Ese modo es para uno solo. Elige otro para jugar juntos.' };
        if (M.versus && !M.solo && this.size < 2) return { error: 'Hace falta al menos un rival. Invita a alguien o añade a la máquina.' };
        if (!M.versus && !M.etapas && levelIndex(id) > this.progress.unlocked) return { error: 'Ese nivel sigue bloqueado.' };
        if (M.etapas && !this.libre && !abiertas(this.progress).includes(id)) return { error: 'Primero hay que superar la etapa anterior.' };
        this.start(id, +desde || 0); return { ok: true };
      }
      case 'dif': { if (!isHost || typeof data !== 'string' || !Object.hasOwn(NIVELES, data)) return { error: 'Solo el Host cambia la dificultad.' }; this.dif = data; this.sync(); return { ok: true }; }
      case 'doble': { if (!isHost) return { error: 'Solo el Host cambia el duelo.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; if (SOLOS.includes(data) && this.humans.length > 1) return { error: 'Ese modo es para uno solo.' }; this.doble = DUELOS.includes(data) ? data : false; this.fit(); this.sync(); return { ok: true }; }
      // Los compañeros de cada uno cuando se pelea por equipos
      case 'equipo': { const q = data?.pid && isHost ? this.members.find(z => z.bot && z.pid === data.pid) : m; if (this.state !== 'lobby' || !q || !Array.isArray(data?.eq)) return { error: 'Ahora no se puede.' }; q.eq = [...new Set(data.eq.filter(c => typeof c === 'string' && Object.hasOwn(LISTOS, c)))].slice(0, 2); this.sync(); return { ok: true }; }
      case 'reparto': { if (!isHost || !REPARTO.includes(data)) return { error: 'Solo el Host elige los equipos.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; this.reparto = data; this.sync(); return { ok: true }; }
      case 'chapa': { if (!isHost || !['todos', 'equipos', 'maquina'].includes(data)) return { error: 'Solo el Host elige cómo se juega.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; this.chapa = data; this.sync(); return { ok: true }; }
      case 'barril': { if (!isHost || !['juntos', 'todos', 'equipos'].includes(data)) return { error: 'Solo el Host elige cómo se juega.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; this.barril = data; this.sync(); return { ok: true }; }
      case 'meter': { if (!isHost || ![2, 4].includes(data)) return { error: 'Solo el Host elige cómo se juega.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; this.meter = data; this.sync(); return { ok: true }; }
      case 'plazas': { // { n: cuántos jugáis, maquina: si los sitios libres los lleva la máquina }
        if (!isHost) return { error: 'Solo el Host elige cuántos jugáis.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; const n = Number(data?.n); if (!Number.isInteger(n) || n < 2 || n > MAX_PLAYERS) return { error: 'Podéis jugar de 2 a 5.' };
        if (n < this.humans.length) return { error: `Ya sois ${this.humans.length}.` }; this.plazas = n; this.huecos = data.maquina !== false; this.llena(); this.fit(); this.sync(); return { ok: true };
      }
      case 'duos': { if (!isHost) return { error: 'Solo el Host elige cómo se juega.' }; if (this.state !== 'lobby') return { error: 'Ahora no se puede.' }; this.duos = data === true; this.sync(); return { ok: true }; }
      case 'mode': {
        if (!isHost) return { error: 'Solo el Host cambia el modo.' };
        if (this.state !== 'lobby' || !Object.hasOwn(MODES, data)) return { error: 'Modo no válido.' };
        this.mode = data; this.votes = { [m.pid]: data }; this.step = 'modo'; this.fit(); this.sync(); return { ok: true };
      }
      case 'ready': // el Host siempre cuenta como preparado
        if (this.state !== 'lobby') return { error: 'Ahora no se puede.' };
        m.ready = data === true; this.sync(); return { ok: true };
      case 'step': {
        if (!isHost) return { error: 'Solo el Host puede avanzar.' };
        if (this.state !== 'lobby' || !['grupo', 'modo'].includes(data)) return { error: 'Ahora no se puede.' };
        this.step = data; this.fit(); this.sync(); return { ok: true };
      }
      case 'vote': {
        if (this.state !== 'lobby' || this.step !== 'modo' || typeof data !== 'string' || !Object.hasOwn(MODES, data)) return { error: 'Ahora no se puede votar.' };
        this.votes[m.pid] = data; this.count(); this.fit(); this.sync(); return { ok: true };
      }
      case 'kick': {
        const q = this.humans.find(h => h.pid === data);
        if (!isHost || !q || q === m) return { error: 'Solo el Host puede sacar a alguien.' };
        this.send(q.id, 'fuera', 'El Host te ha sacado de la sala.'); this.leave(q.id); return { ok: true };
      }
      case 'bot': { // añade, quita o cambia la dificultad de los rivales de la máquina
        if (!isHost) return { error: 'Solo el Host añade rivales.' };
        if (this.state !== 'lobby') return { error: 'Ahora no se puede.' };
        if (data?.level) this.botLevel = Math.max(1, Math.min(MODES[this.mode].niveles || 3, Math.floor(Number(data.level)) || 2));
        else if (data?.del) { this.members = this.members.filter(q => !(q.bot && q.pid === data.del)); if (this.plazas) this.plazas = Math.max(2, this.size); }
        else {
          if (this.size >= MAX_PLAYERS) return { error: 'Ya sois cinco.' };
          this.maquina(); if (this.plazas) { this.plazas = Math.max(this.plazas, this.size); this.huecos = true; }
        }
        this.sync(); return { ok: true };
      }
      case 'lobby':
        if (!isHost) return { error: 'Solo el Host puede volver al mapa.' };
        this.aSala(data === 'modo'); this.sync(); return { ok: true };
      case 'save': return this.save(isHost);
      default: return;
    }
  }

  // Quien juega solo abre su aventura a los demás: sigue aquí desde su último punto de control. Todo llega del navegador, así que se revisa
  async traslada(m, isHost, d) {
    if (!isHost || this.state !== 'lobby' || this.size > 1 || !d || typeof d !== 'object') return { error: 'Ahora no se puede.' };
    const n = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0))), id = String(d.id ?? ''), etapas = lee(d.etapas, n);
    if (!MODES.etapas.stages.some(q => q.id === id) || !abiertas({ etapas }).includes(id)) return { error: 'Esa etapa no existe.' };
    this.progress.etapas = etapas; this.mode = 'etapas'; this.step = 'modo'; if (typeof d.dif === 'string' && Object.hasOwn(NIVELES, d.dif)) this.dif = d.dif;
    for (const c of Array.isArray(d.maquinas) ? d.maquinas.slice(0, 3) : []) { await this.handle(m.id, 'bot', {}); if (CHARACTERS[c]) this.members.at(-1).ch = c; }
    if (CHARACTERS[d.ch]) m.want = d.ch; this.start(id); this.sim.retoma(d); return { ok: true };
  }

  // De vuelta a la sala. Para cambiar de modo no hace falta volver a prepararse
  aSala(modo) {
    this.sim = this.parada = null; this.state = 'lobby'; this.step = modo ? 'modo' : 'grupo'; this.votes = {}; this.wait = 0; this.levelId = null; this.result = null; this.cargan.clear(); for (const m of this.members) { m.elige = 0; delete m.mote; }
    if (!modo) for (const q of this.humans) q.ready = false; this.fit();
  }
  // El duelo por parejas es el mismo cartel de la sala con otra forma de jugarlo
  get fiesta() { return this.mode === 'bronca' && this.reparto === 'fiesta' ? 1 : 0; } // las tres pruebas de la arena en vez de la pelea
  get juega() { return this.mode === 'lucha' && this.doble ? (this.doble === 'torneo' ? 'torneo' : SOLOS.includes(this.doble) ? 'historia' : 'parejas') : this.mode; }
  start(id, ro = 0) {
    const M = MODES[this.mode];
    this.parada = null; for (const m of this.members) { m.elige = 0; m.esperado = 0; m.vuelve = false; m.oido = null; }
    for (const m of this.humans) m.ready = true;
    this.levelId = id; this.state = 'playing'; this.result = null; this.step = 'modo'; this.wait = !MODES[this.juega].torneo && !MODES[this.juega].relato && (M.versus || M.etapas) ? PRESENTA : 0; // el torneo ya presenta con su cuadro
    if (!M.versus && !M.etapas) this.members = this.members.filter(m => !m.bot); // la aventura es solo para personas
    this.fit(); this.cargan = new Set(this.esperaCarga ? this.humans.filter(m => m.on).map(m => m.pid) : []); this.desde = this.ticks;
    this.sim = MODES[this.juega].make(id, this.mode === 'chapas' ? { eq: this.ladosChapa() } : this.mode === 'parchis' ? { meter: this.meter, pareja: this.duos && this.size === 4 } : ['barriles', 'burbujas'].includes(this.mode) ? { modo: this.size > (this.barril === 'equipos' ? 2 : 1) ? this.barril : 'juntos', ro } : this.mode === 'lucha' ? { tipo: this.doble, desde: ro, parejas: this.juega !== 'parejas' ? 0 : this.doble === 'tres' ? 2 : 1, dos: this.doble === 'dos' } : M.versus ? {} : { weapons: this.progress.weapons, dif: this.dif });
    this.eqs = this.mode === 'bronca' ? this.equipos() : null; if (this.eqs) this.sim.o.eq = this.eqs; if (this.fiesta) this.sim.o.fiesta = 1;
    this.sim.nivel = Math.min(this.botLevel, M.niveles || 3); for (const m of M.turnos ? this.fila() : ['barriles', 'burbujas'].includes(this.mode) ? [...this.members].sort((a, b) => !!a.bot - !!b.bot) : this.members) this.sim.addPlayer(m.pid, m.ch, M.pelean && CHARACTERS[m.ch].id, m.bot);
    if (this.mode === 'lucha') for (const m of this.members) { const p = this.sim.players.get(m.pid); if (p) p.eq = m.eq; } this.encara();
    // La vida de los enemigos depende de cuántos sois
    if (!M.versus) for (const e of this.sim.enemies.splice(0)) this.sim.spawn(e.k, e.x, e.y);
    this.sync(); this.broadcast('level', { id: this.levelId, state: this.state, mode: this.juega, fiesta: this.fiesta });
  }
  // Modo historia y Aguante: la máquina cambia de cabro y de sitio en cada pelea
  encara() { const q = this.sim.rival, b = q && this.members.find(m => m.pid === q.pid); if (!b || this.sim.done || b.ch === q.ch && b.mote === q.mote && this.levelId === this.sim.sitio) return; b.ch = q.ch; b.mote = q.mote; this.levelId = this.sim.sitio; this.sync(); }
  // Equipos de la arena: { pid: 0 o 1 }, o nada si es todos contra todos. Con menos de tres no hay equipos
  equipos() {
    const L = this.members, hay = L.some(m => m.bot) && L.some(m => !m.bot); if (this.reparto === 'todos' || this.fiesta || L.length < 3 || this.reparto === 'maquina' && !hay) return null;
    if (this.reparto === 'maquina') return Object.fromEntries(L.map(m => [m.pid, m.bot ? 1 : 0]));
    const q = L.map(m => [Math.random(), m.pid]).sort((a, b) => a[0] - b[0]); return Object.fromEntries(q.map(([, pid], i) => [pid, i % 2]));
  }
  think() {
    const M = MODES[this.mode]; if (!M.think) return; // la lucha piensa dentro de su propio motor
    for (const m of this.members) if (m.bot) { const p = this.sim.players.get(m.pid); if (p) { m.seq = (m.seq || 0) + 1; let [b, w] = M.think(this.sim, p, this.botLevel); b = cargar(this.sim, p, b, this.botLevel); this.sim.input(m.pid, [[Math.max(m.seq, p.ack + 1), b, w]]); } }
  }

  async save(isHost) {
    if (!isHost) return { error: 'Solo el Host puede guardar la partida.' };
    if (this.host !== this.duena) return { error: 'Solo puede guardar quien creó la sala. Volverá a ser anfitrión en cuanto se conecte.' };
    try {
      const now = new Date().toISOString();
      const data = { v: 1, savedAt: now, progress: this.progress, team: this.members.map(m => ({ name: nombre(m), ch: m.ch })) }, code = await this.store.save(this.saveCode, data);
      this.saveCode = code; this.savedAt = now; this.dirty = false; this.sync();
      return { ok: true, saveCode: code, copia: this.store.seal?.(code, data), savedAt: now, next: LEVELS[Math.min(this.progress.unlocked, LEVELS.length - 1)].id };
    } catch (e) { console.error('Error al guardar', e); return { error: 'No se ha podido guardar. Inténtalo otra vez.' }; }
  }
  restore(code, data) {
    const p = data?.progress || {}, n = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
    this.progress.unlocked = n(p.unlocked, LEVELS.length - 1);
    this.progress.weapons = [...new Set([0, 1, ...(Array.isArray(p.weapons) ? p.weapons : [])])].filter(w => WEAPONS[w]);
    for (const k in this.progress.totals) this.progress.totals[k] = n(p.totals?.[k], 1e9);
    this.progress.clears = Object.fromEntries(LEVELS.filter(l => p.clears?.[l.id]).map(l => [l.id, n(p.clears[l.id], 1e6)]));
    this.progress.etapas = lee(p.etapas, n);
    this.saveCode = code; this.savedAt = data.savedAt || null;
  }

  tick() {
    this.ticks++; if (this.ticks % 5 === 0) this.miradas();
    for (const m of [...this.members]) if (!m.on && this.ticks - m.left > GRACE) this.leave(m.id);
    // Si se cae el Host, otro lleva la sala mientras tanto; al volver la recupera
    const h = this.members.find(m => m.pid === this.host); if (h && !h.on && this.ticks - h.left > RELEVO) { const q = this.humans.find(m => m.on); if (q) { this.host = q.pid; this.sync(); } }
    if (this.state !== 'playing' || !this.humans.some(m => m.on)) return;
    for (const m of this.members) if (m.elige && m.on && !--m.elige) this.mete(m, m.ch);
    if (this.wait > 0) { this.wait--; return; }
    if (this.cargan.size) { if (this.ticks - this.desde < CARGA && this.humans.some(m => m.on && this.cargan.has(m.pid))) return; this.cargan.clear(); this.sync(); }
    if (this.enRed && this.sim.enPelea && this.falta()) return;
    this.think();
    this.sim.step(); this.encara();
    if (this.sim.paquete) { if (this.ticks % 2 === 0 || this.sim.done) { const m = this.sim.paquete(); if (m) this.broadcast('l', m); } }
    else if (this.ticks % SNAP_EVERY === 0) this.broadcast('s', this.sim.snapshot());
    if (this.sim.done) this.finish();
  }

  // Duelo online: si a quien pelea se le va la conexión, la pelea se para un rato en vez de dejar que le peguen. Cada persona tiene PARON por partida; gastado, se sigue sin ella
  falta() {
    const L = this.sim.enPelea(); if (!L.length) { for (const m of this.members) m.oido = null; this.parada = null; return false; }
    const calla = this.parada ? TICK : CALLA, m = L.map(p => this.members.find(q => q.pid === p)).find(m => m && !m.bot && (m.esperado || 0) < PARON && (!m.on || m.vuelve || m.oido != null && this.ticks - m.oido > calla));
    if (!m) { if (this.parada) { this.parada = null; this.sim.frena(); this.sim.input(L[0], 'E'); for (const q of this.members) if (q.oido != null) q.oido = this.ticks; } return false; }
    if (!this.parada) this.sim.frena(); this.parada = m.pid; m.esperado = (m.esperado || 0) + 1;
    if (m.esperado % 15 === 1) { const d = this.sim.paquete(); if (d) this.broadcast('l', { ...d, z: Math.ceil((PARON - m.esperado) / TICK), q: m.pid }); }
    return true;
  }

  // Primero quien gana y al final quien paga: el último clasificado y, en empate, a quien más le han dado
  finishVersus() {
    const r = this.sim.result(), row = m => r.rows.find(q => q.pid === m.pid) || newStats();
    const rows = this.members.map(m => ({ ...newStats(), ...row(m), pid: m.pid, name: nombre(m), ch: m.ch, bot: !!m.bot })).sort((a, b) => (b.pid === r.winner) - (a.pid === r.winner) || (a.pos ?? 9) - (b.pos ?? 9) || (b.wins ?? 0) - (a.wins ?? 0) || (b.rounds ?? 0) - (a.rounds ?? 0) || a.paga - b.paga);
    for (const p of r.extra?.ganan || [r.winner]) if (p) this.wins[p] = (this.wins[p] || 0) + 1;
    let sigue; if (MODES[this.mode].turnos && !['torneo', 'historia'].includes(this.juega) && this.doble !== 'dos') { const dos = this.sim.orden, pierden = dos.filter(p => p !== r.winner); this.turno = [...(r.winner && dos.includes(r.winner) ? [r.winner] : []), ...this.turno.filter(p => !dos.includes(p)), ...pierden]; if (this.size > 2) sigue = this.pareja().map(nombre); } // quien gana se queda
    this.state = 'result'; this.result = { mode: this.juega, level: this.levelId, time: Math.round(this.sim.time), winner: r.winner, paga: rows.length > 1 ? (rows.filter(q => q.pos).at(-1) || rows.at(-1)).pid : null, rows, awards: awards(rows, true), next: null, sigue, ...r.extra };
    this.sync(); this.broadcast('result', this.result);
  }

  // Fin de una etapa de la aventura nueva
  finishEtapa() {
    const L = this.sim.filas(), time = Math.round(this.sim.time), rows = this.members.filter(m => !m.elige).map(m => ({ pid: m.pid, name: nombre(m), ch: m.ch, bot: !!m.bot, ...newStats(), ...L.find(q => q.pid === m.pid) }));
    for (const r of rows) if (!r.bot) for (const k in this.progress.totals) this.progress.totals[k] += Math.round(r[k] || 0);
    const g = apunta(this.progress, this.levelId, time, this.sim.s?.se === 2, this.sim.s?.oro ? cuantas(this.sim.s) : 0); this.dirty = true; this.state = 'result'; this.result = { mode: this.mode, ...g, level: this.levelId, time, rows, awards: awards(rows), next: siguiente(this.levelId) };
    this.sync(); this.broadcast('result', this.result);
  }
  finish() {
    if (MODES[this.mode].versus) { this.finishVersus(); return; } if (MODES[this.mode].etapas) { this.finishEtapa(); return; }
    const had = this.chars();
    const i = levelIndex(this.levelId), sim = this.sim, time = Math.round(sim.time);
    const rows = this.members.map(m => ({ pid: m.pid, name: nombre(m), ch: m.ch, ...(sim.players.get(m.pid)?.stats || newStats()) }));
    for (const r of rows) for (const k in this.progress.totals) this.progress.totals[k] += Math.round(r[k] || 0);
    const pr = this.progress, best = pr.clears[this.levelId];
    pr.weapons = [...sim.weapons]; pr.clears[this.levelId] = best ? Math.min(best, time) : time;
    pr.unlocked = Math.max(pr.unlocked, Math.min(i + 1, LEVELS.length - 1));
    this.dirty = true; this.state = 'result';
    const got = this.chars().filter(c => !had.includes(c));
    this.result = { mode: this.mode, unlocked: got, level: this.levelId, time, record: !best || time < best, rows, awards: awards(rows), next: LEVELS[i + 1]?.id || null };
    this.sync(); this.broadcast('result', this.result);
  }
}

// La máquina también carga: al ir a soltar el especial decide a veces mantenerlo un rato
export function cargar(sim, p, b, level) {
  if (p.anc > 0) return 0;
  // Un trago cuando hay sitio, y de vez en cuando se burla
  if (sim.pvp && p.gr && p.stun <= 0 && !(b & BTN.ATK) && !(p.keep > 0) && !(p.pb & (BTN.SPEC | BTN.BURLA)) && sim.live !== false) {
    const d = Math.min(...sim.foes(p).map(q => Math.hypot(q.x - p.x, q.y - p.y))), r = sim.rng();
    if (d > 230 && d < 9999 && !p.one) { if (p.tn > 0 && !(p.tr > 0) && r < 0.012 * level) return BTN.D | BTN.SPEC; if (r > 1 - 0.0025 * level && p.ki < 92 && d > 330) return BTN.BURLA; }
  }
  if (p.keep > 0) { p.keep = p.stun > 0 ? 0 : p.keep - 1; return p.keep ? b & ~(BTN.DASH | BTN.ATK) | BTN.SPEC : b & ~BTN.SPEC; }
  if ((b & BTN.SPEC) && !(b & BTN.U) && !(p.pb & BTN.SPEC) && p.gr && sim.rng() < [0, 0.2, 0.4, 0.5][level]) p.keep = Math.round(20 + sim.rng() * 50);
  return b;
}

// Premios absurdos de fin de nivel
function awards(rows, versus) {
  const top = (k, min, title, text) => { const r = [...rows].sort((a, b) => b[k] - a[k])[0]; return r && r[k] >= min ? { pid: r.pid, title, text: text(Math.round(r[k])) } : null; };
  return [
    !versus && top('friend', 1, 'Peor amigo', n => `${n} de daño a su propia gente`),
    top('drinks', 2, 'Hígado de acero', n => `${n} copas y sigue en pie`),
    top('dmg', 1, 'Máquina de repartir', n => `${n} de daño repartido`),
    top('deaths', 2, 'Turista del suelo', n => `${n} veces por los suelos`),
    top('water', 1, 'Conductor responsable', n => `${n} ${n > 1 ? 'vasos' : 'vaso'} de agua`),
    top('burgers', 2, 'Buffet libre', n => `${n} hamburguesas`),
    top('chapas', 10, 'Diógenes', n => `${n} chapas en el bolsillo`),
  ].filter(Boolean).slice(0, 4);
}

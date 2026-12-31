// Sonido: archivos de assets/ si existen y, si faltan o el navegador no los abre, sintetizador WebAudio.
import { assets, has } from './assets.js';
let ac, master, music, noise, timer = null, step = 0, next = 0, song = null;
export const sound = { on: true };
try { sound.on = localStorage.getItem('cabros.sonido') !== '0'; } catch { /* sin almacenamiento */ }

export function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); const comp = ac.createDynamicsCompressor(); master.connect(comp).connect(ac.destination); master.gain.value = sound.on ? 0.55 : 0;
    music = ac.createGain(); music.gain.value = 0.34; music.connect(master);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (song) play(song);
  }
  if (ac.state === 'suspended') ac.resume();
}
// En la versión de un solo archivo el audio va incrustado y la página puede tener fetch bloqueado
const bytes = async u => (u.startsWith('data:') ? Uint8Array.from(atob(u.slice(u.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer : (await fetch(u)).arrayBuffer());
export function toggleSound() { sound.on = !sound.on; try { localStorage.setItem('cabros.sonido', sound.on ? '1' : '0'); } catch { /* da igual */ } if (ac) master.gain.setTargetAtTime(sound.on ? 0.55 : 0, ac.currentTime, 0.02); return sound.on; }

function tone(type, f0, f1, dur, vol, { at = 0, out = master, attack = 0.004 } = {}) {
  const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function hiss(f0, f1, dur, vol, { at = 0, out = master, type = 'lowpass', q = 1 } = {}) {
  const t = Math.max(ac.currentTime, at || ac.currentTime), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur);
}
const later = (ms, fn) => setTimeout(fn, ms);
const SFX = {
  jump: () => tone('square', 240, 520, 0.14, 0.1), jump2: () => tone('square', 380, 860, 0.16, 0.1), dash: () => hiss(3000, 500, 0.2, 0.25, { type: 'bandpass' }),
  bounce: () => { tone('sine', 180, 900, 0.28, 0.3); }, swing: () => hiss(900, 3800, 0.13, 0.22, { type: 'bandpass', q: 2 }), throw: () => hiss(1200, 2600, 0.12, 0.16, { type: 'bandpass' }),
  rocket: () => { hiss(4000, 200, 0.4, 0.4); tone('sawtooth', 180, 60, 0.25, 0.2); }, hit: () => { tone('square', 220, 70, 0.1, 0.22); hiss(2600, 400, 0.08, 0.3); }, crash: () => { hiss(7000, 2500, 0.22, 0.28, { type: 'highpass' }); tone('triangle', 2400, 1500, 0.09, 0.1); },
  boom: () => { hiss(1600, 50, 0.65, 0.85); tone('sine', 130, 32, 0.5, 0.7); }, hurt: () => tone('sawtooth', 380, 110, 0.24, 0.2), chapa: () => { tone('square', 988, 988, 0.06, 0.06); later(55, () => tone('square', 1319, 1319, 0.2, 0.06)); },
  eat: () => [0, 90, 180].forEach(m => later(m, () => hiss(1400, 500, 0.06, 0.4))), seed: () => [523, 659, 784, 1047, 1319].forEach((f, i) => later(i * 55, () => tone('triangle', f, f, 0.25, 0.22))),
  drink: () => [0, 110, 220].forEach((m, i) => later(m, () => tone('sine', 280 + i * 60, 520 + i * 60, 0.09, 0.3))), water: () => { tone('sine', 700, 200, 0.4, 0.2); }, weapon: () => [392, 523, 784].forEach((f, i) => later(i * 90, () => tone('square', f, f, 0.2, 0.12))),
  check: () => [659, 880].forEach((f, i) => later(i * 100, () => tone('triangle', f, f, 0.3, 0.25))), die: () => { tone('square', 500, 60, 0.22, 0.16); hiss(2000, 200, 0.18, 0.25); }, down: () => [440, 392, 330, 220].forEach((f, i) => later(i * 130, () => tone('sawtooth', f, f * 0.94, 0.18, 0.12))),
  parry: () => { tone('triangle', 1800, 2600, 0.12, 0.3); hiss(6000, 3000, 0.1, 0.25, { type: 'highpass' }); }, slam: () => { tone('sine', 110, 30, 0.4, 0.8); hiss(700, 60, 0.35, 0.6); }, beam: () => { tone('sawtooth', 90, 240, 1, 0.3); hiss(900, 4000, 1, 0.25, { type: 'bandpass' }); },
  flash: () => { tone('sine', 1200, 3200, 0.12, 0.15); hiss(8000, 6000, 0.12, 0.2, { type: 'highpass' }); }, bell: () => [0, 130].forEach(m => later(m, () => tone('triangle', 2100, 2050, 0.16, 0.2))), ding: () => tone('triangle', 1568, 1560, 0.5, 0.25), say: () => [0, 70, 140, 210].forEach(m => later(m, () => tone('square', 170 + Math.random() * 130, 150, 0.06, 0.06))),
  rage: () => { tone('sawtooth', 70, 300, 0.8, 0.35); hiss(300, 2500, 0.8, 0.3); }, win: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => later([0, 110, 220, 330, 520, 700, 850][i], () => { tone('square', f, f, 0.24, 0.12); tone('triangle', f / 2, f / 2, 0.24, 0.2); })), ko: () => { hiss(3000, 40, 0.9, 0.9); tone('sine', 220, 28, 0.8, 0.8); [880, 660].forEach((f, i) => later(120 + i * 120, () => tone('square', f, f / 2, 0.25, 0.14))); }, block: () => { tone('triangle', 900, 600, 0.09, 0.25); hiss(3000, 1500, 0.07, 0.2, { type: 'bandpass' }); }, hyper: () => { tone('sawtooth', 110, 880, 0.5, 0.25); hiss(400, 6000, 0.5, 0.35); later(420, () => tone('square', 1319, 1319, 0.35, 0.16)); },
  ui: () => tone('triangle', 620, 780, 0.07, 0.15),
  carga: () => { tone('sawtooth', 90, 420, 0.9, 0.09); hiss(300, 2600, 0.9, 0.08, { type: 'bandpass', q: 3 }); }, lista: () => { tone('triangle', 880, 1760, 0.16, 0.28); tone('square', 1320, 1320, 0.1, 0.05); }, vuela: () => { hiss(500, 2600, 0.2, 0.26, { type: 'bandpass', q: 1.5 }); tone('sine', 300, 760, 0.18, 0.12); },
};
// Archivos opcionales (assets/music, assets/sfx): si existen, sustituyen al sintetizador
const bufs = new Map();
async function buffer(f) {
  if (!bufs.has(f)) bufs.set(f, bytes(assets.url(f)).then(b => ac.decodeAudioData(b)).catch(() => null));
  return bufs.get(f);
}
function sample(b, out, vol, loop, tono = 1) {
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = tono; g.gain.value = vol;
  if (loop) { s.loop = true; if (loop > 1 && b.duration > loop + 0.1) { s.loopStart = 0.1; s.loopEnd = 0.1 + loop; } }
  s.connect(g).connect(out); s.start(); return { s, g };
}
let loops = null; const getLoops = () => (loops ??= bytes(assets.url('music/loops.json')).then(b => JSON.parse(new TextDecoder().decode(b))).catch(() => ({})));
// tono: 1 normal, menos es más grave. vol: volumen
export function sfx(n, tono = 1, vol = 0.8) {
  if (!ac || !sound.on || ac.state !== 'running') return;
  const f = `sfx/${n === 'jump2' ? 'jump' : n}.mp3`; if (has(f)) buffer(f).then(b => (b ? sample(b, master, vol, 0, tono) : SFX[n]?.())); else SFX[n]?.();
}
// Sonido que se repite hasta que se le dice basta. dura: segundos del trozo que encaja consigo mismo (0: suena una vez). Se puede llamar vol() en cada fotograma
export function bucle(n, dura = 0, vol = 0) {
  let x = null, v = vol, fin = false; const f = `sfx/${n}.mp3`; if (!ac || !has(f)) return { vol() {}, fin() {} };
  buffer(f).then(b => { if (b && !fin) x = sample(b, master, v, dura); });
  return { vol(k) { if (Math.abs(k - v) < 0.01) return; v = k; x?.g.gain.setTargetAtTime(k, ac.currentTime, 0.12); }, fin() { if (fin) return; fin = true; if (!x) return; const q = x; x = null; q.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); setTimeout(() => q.s.stop(), 350); } };
}
export const prepara = L => { if (ac) for (const n of L) if (has(`sfx/${n}.mp3`)) buffer(`sfx/${n}.mp3`); };
// Lo descodificado ocupa sitio: se suelta lo que ya no hace falta
export const olvida = (re, menos) => { for (const k of bufs.keys()) if (re.test(k) && k !== `sfx/${menos}.mp3`) bufs.delete(k); };
export const despierto = () => ac?.state === 'running';
// La música acompaña a la pelea: vol 1 es lo normal y tono 1.06 la acelera un poco
let amb = []; export function ambiente(vol = 1, tono = 1) { if (!ac || (amb[0] === vol && amb[1] === tono && amb[2] === track)) return; amb = [vol, tono, track]; music.gain.setTargetAtTime(0.34 * vol, ac.currentTime, 0.12); track?.s.playbackRate.setTargetAtTime(tono, ac.currentTime, 0.4); }
let track = null;

// Mini secuenciador. Notas en semitonos desde la tónica; '.' es silencio.
const SONGS = {
  menu: { bpm: 100, root: 45, bass: '0...7...5...4...', lead: '12..16.17.16..12.11..12.16..11..', scale: 1, drums: 'k..hs..hk.khs.hh', wave: 'triangle' },
  w0: { bpm: 132, root: 45, chords: [0, 10, 8, 7], lead: '12.12.13.12..10.8|10.10.12.10..8.7|8.8.10.8..7.5|7...8...7..4.7', drums: 'k.hhs.hkk.hhs.sh', wave: 'square' },
  w1: { bpm: 144, root: 40, chords: [0, 0, 1, 3], lead: '0..3..7.6..3..1.|0..3..7.10..7.6.|1..5..8.7..5..1.|3..7..10.8.7.6.3', drums: 'k.k.s.h.k.kks.hh', wave: 'sawtooth' },
  w2: { bpm: 128, root: 41, chords: [0, 0, 3, 5], lead: '0.12.0.10.0.7.10.|0.12.0.15.0.12.10|3.15.3.14.3.10.7.|5.17.5.15.5.12.8.', drums: 'k.h.k.hhk.h.k.hs', wave: 'square' },
  arena: { bpm: 138, root: 43, chords: [0, 5, 7, 5], lead: '12.16.19.16.21.19|17.21.24.21.17..16|19.23.26.23.19..17|17.16.14.16.12...', drums: 'k.hhs.hkk.k.s.hh', wave: 'square' },
  duelo: { bpm: 152, root: 40, chords: [0, 3, 5, 6], lead: '12..12.15.12.10.7|15..15.17.15.12.10|17..17.18.17.15.12|18.17.15.12.10.7.6', drums: 'k.k.s..kk.k.s.hs', wave: 'sawtooth' },
  boss: { bpm: 164, root: 38, chords: [0, 1, 0, 6], lead: '12.12.13.12.15.13|13.13.15.13.16.15|12.12.13.12.18.17|18.17.15.13.12.11', drums: 'k.hks.hkkkhks.ss', wave: 'sawtooth' },
};
const parse = s => [...s.matchAll(/\d+|\./g)].map(([m]) => (m === '.' ? null : +m));
const midi = n => 440 * 2 ** ((n - 69) / 12);
// Acepta varios nombres, del más propio al más general: suena el primero que tenga archivo
// Los primeros temas están grabados 3 dB más altos que los nuevos: se bajan para que todos suenen igual
const FUERTES = new Set(['duelo', 'w0', 'w1', 'w2']);
export const hayTema = n => has(`music/${n}.mp3`);
export function play(name) {
  if (Array.isArray(name)) name = name.find(hayTema) || name.at(-1);
  if (song === name && (track || timer)) return;
  song = name; if (!ac) return; clearInterval(timer); timer = null;
  if (track) { const t = track; track = null; t.g.gain.setTargetAtTime(0, ac.currentTime, 0.15); setTimeout(() => t.s.stop(), 700); }
  if (!name) return;
  const f = `music/${name}.mp3`; if (!has(f)) { synth(name); return; }
  for (const k of bufs.keys()) if (k.startsWith('music/') && k !== f) bufs.delete(k); // un minuto descomprimido ocupa unos 20 MB
  Promise.all([buffer(f), getLoops()]).then(([b, L]) => { if (song !== name || track) return; if (b) track = sample(b, music, FUERTES.has(name) ? 1.07 : 1.5, name === 'victory' ? 0 : L[name] || 1); else synth(name); });
}
function synth(name) {
  if (name === 'victory') { SFX.win(); return; } if (!SONGS[name]) name = 'menu'; clearInterval(timer);
  const s = SONGS[name], bars = s.lead.split('|').map(b => { const n = parse(b); while (n.length < 16) n.push(null); return n.slice(0, 16); }), dt = 60 / s.bpm / 4, ch = s.chords || [0, 7, 5, 4]; step = 0; next = ac.currentTime + 0.05;
  timer = setInterval(() => {
    if (ac.state !== 'running') { next = ac.currentTime + 0.05; return; }
    if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.02;
    while (next < ac.currentTime + 0.16) {
      const i = step % 16, bar = Math.floor(step / 16) % ch.length, rep = Math.floor(step / 64) % 4, o = { at: next, out: music };
      const c = s.root + ch[bar]; if (i % 2 === 0) tone('triangle', midi(c + (i % 8 === 4 ? 12 : i % 8 === 6 ? 7 : 0)), midi(c + (i % 8 === 4 ? 12 : i % 8 === 6 ? 7 : 0)), dt * 1.8, 0.42, o);
      if (rep % 2 === 0 || i % 8 === 2) for (const k of i % 4 === 2 ? [0, 4, 7] : []) tone('square', midi(c + 24 + k), midi(c + 24 + k), dt * 0.9, 0.05, o);
      const n = bars[bar % bars.length][i]; if (n !== null && n !== undefined && rep !== 3) tone(s.wave, midi(s.root + 24 + n), midi(s.root + 24 + n), dt * 1.7, s.wave === 'sawtooth' ? 0.09 : 0.12, o);
      const d = s.drums[i]; if (d === 'k') tone('sine', 140, 42, 0.13, 0.7, o); if (d === 's') hiss(3500, 1400, 0.12, 0.35, o); if (d === 'h') hiss(9000, 7000, 0.035, 0.14, { ...o, type: 'highpass' });
      step++; next += dt;
    }
  }, 45);
}

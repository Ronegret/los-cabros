// Flaites y pijos: diez malos de la calle ancha, cada uno con su manera de atacar y su manera de esquivarlo.
// pega: [estado, desde, hasta, { d daño, lejos: sale volando, caja, ancho en profundidad }]. Lo que no se dice sale de la ficha.
import { HONDO, ronda, ve, grita } from './calle.js';
const c2 = v => Math.round(v * 100), ent = Math.trunc, sg = Math.sign, lim = (v, a, b) => (v < a ? a : v > b ? b : v);

export const FICHAS = {
  // Flaites
  maton: { nombre: 'El Matón', calle: 1, vida: 330, an: 25, al: 104, peso: 1.35, vel: 1.45, d: 60, avisa: 28, recoge: 58, chapas: 5, flojo: 1, caja: [0, 56, 30, 92], pega: [['ataca', 3, 8], ['ataca', 17, 22], ['fuerte', 2, 10, { d: 135, lejos: 1, caja: [0, 72, 20, 96] }]] },
  cadena: { nombre: 'Cadenas', calle: 1, vida: 190, an: 19, al: 94, peso: 1, vel: 1.6, d: 75, avisa: 36, recoge: 56, chapas: 3, flojo: 1, caja: [10, 108, 40, 92], pega: [['ataca', 2, 11], ['gira', 6, 30, { d: 60, lejos: 1, caja: [-66, 66, 20, 76], ancho: 3000 }]] },
  jefa: { nombre: 'La Jefa', calle: 1, vida: 300, an: 21, al: 98, peso: 1.15, vel: 1.75, d: 125, avisa: 42, recoge: 88, chapas: 6, caja: [0, 58, 16, 88], pega: [['ataca', 2, 60]] },
  petardos: { nombre: 'El Petardos', calle: 1, vida: 150, an: 18, al: 90, peso: 0.95, vel: 1.8, d: 0, avisa: 30, recoge: 62, chapas: 3 },
  cogotero: { nombre: 'El Cogotero', calle: 1, vida: 170, an: 19, al: 90, peso: 1, vel: 2.1, d: 15, avisa: 26, recoge: 52, chapas: 4, flojo: 1, agarra: 1, caja: [0, 44, 20, 80], pega: [['ataca', 2, 14]] },
  // Pijos
  heredero: { nombre: 'El Heredero', calle: 1, vida: 170, an: 19, al: 96, peso: 1, vel: 1.5, d: 80, avisa: 34, recoge: 60, chapas: 7, caja: [0, 66, 0, 70], pega: [['swing', 3, 10]] },
  guardaespaldas: { nombre: 'El Guardaespaldas', calle: 1, vida: 460, an: 27, al: 110, peso: 1.7, vel: 1.3, d: 130, avisa: 40, recoge: 78, dura: 200, guardia: 1, grande: 1, chapas: 7, caja: [-4, 44, 10, 96], pega: [['ataca', 1, 34], ['swing', 2, 9, { d: 95, caja: [0, 62, 40, 100] }]] },
  pituca: { nombre: 'La Pituca', calle: 1, vida: 190, an: 19, al: 94, peso: 0.95, vel: 1.6, d: 70, avisa: 30, recoge: 40, chapas: 6, caja: [-50, 50, 34, 80], pega: [['ataca', 5, 64, { ancho: 2400 }]] },
  esquiador: { nombre: 'El de la nieve', calle: 1, vida: 160, an: 20, al: 92, peso: 1, vel: 1.5, d: 90, avisa: 38, recoge: 64, chapas: 6, caja: [-8, 46, 0, 52], pega: [['ataca', 1, 90]] },
  capitan: { nombre: 'El Capitán', calle: 1, vida: 240, an: 23, al: 98, peso: 1.2, vel: 1.2, d: 0, avisa: 36, recoge: 66, chapas: 8 },
};
export const FRASES = {
  maton: ['¿Qué mirai?', '¡Te voy a sacar la cresta!', '¡Ven pa\' acá!'], cadena: ['¡Cuidado con la cadena!', '¡Al tiro!', '¿Andai perdido?'], jefa: ['¡Aquí mando yo!', '¡Córrete, sapo!', '¡Al tiro te alcanzo!'],
  petardos: ['¡Feliz año nuevo!', '¡Que empiece la fiesta!', '¡Fuegos para todos!'], cogotero: ['¡Pásame todo!', '¡Quietito!', '¡Ya te tengo!'],
  heredero: ['¡Fore!', '¿Tú eres socio?', '¡Mi padre es el dueño!'], guardaespaldas: ['Atrás.', 'Zona privada.', 'No está en la lista.'], pituca: ['¡Es piel de verdad!', '¡Qué ordinario, o sea!', '¡No me toques, tía!'],
  esquiador: ['¡Pista!', '¡En Baqueira no pasa esto!', '¡Directo a La Parva!'], capitan: ['¡A mi salud!', '¡Barra libre!', '¡Fuera de mi amarre!'],
};
export const TIROS = {
  // El petardo cae, chisporrotea en su redondel y revienta. La bengala va recta por la línea
  petardo: { r: 9, d: 0, g: 15, deja: 'mecha' }, mecha: { r: 9, d: 80, g: 0, vida: 44, suelo: 1, moja: 4400, bum: 1 }, bengala: { r: 11, d: 75, g: 0, vida: 90 },
  bola: { r: 8, d: 60, g: 0, vida: 80, flojo: 1 }, corcho: { r: 8, d: 55, g: 0, vida: 80, flojo: 1 },
  espuma: { r: 24, d: 30, g: 0, vida: 300, suelo: 1, queda: 1, wh: 1900 }, // no hace mucho daño, pero se resbala y al suelo
};
const PIJOS = new Set(['heredero', 'pituca', 'esquiador', 'capitan', 'rico']);
const cara = (e, p) => sg(p.x - e.x) || 1;
// Va recto por su línea hasta pasarse de largo o topar con el borde
const topa = (s, e, M) => { const Z = M.zona(s); return Z && (e.f < 0 ? e.x < (Z.x0 + 20) * 100 : e.x > (Z.x1 - 20) * 100); };
const recto = (s, e, M, k, x, y, v) => { const q = M.tira(s, e, k, e.f * x, y, v ? v * e.f : 0, 0); q.vh = 0; return q; };

export const NUEVOS = {
  // Dos puñetazos y, tras echar el brazo atrás, uno que te manda lejos: ahí toca cambiar de línea o cubrirse a tiempo
  maton(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 5600)) return; e.vh = 0;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 6) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = e.t < 6 || e.t > 14 && e.t < 20 ? 300 * e.f : 0; if (e.t >= 30) { M.pasa(e, 'carga'); M.ev({ t: 'avisa', e: e.id, k: e.k }); } }
    else if (e.e === 'carga') { e.vx = -25 * e.f; if (e.t < 14) e.f = cara(e, p); if (e.t >= Math.max(24, aviso)) M.pasa(e, 'fuerte'); }
    else if (e.e === 'fuerte') { e.vx = e.t < 9 ? 520 * e.f : ent(e.vx * 0.7); if (e.t >= 24) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // De lejos, latigazo por la línea; si te pegas a él, la hace girar alrededor
  cadena(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 10000)) return; e.vx = e.vh = 0;
    if (e.e === 'avisa') { if (e.t < aviso - 8) e.f = cara(e, p); if (e.t >= aviso) { const cerca = s.a.some(q => M.vivo(q) && Math.abs(q.x - e.x) < 5600 && Math.abs(q.ho - e.ho) < 3400); M.pasa(e, cerca ? 'gira' : 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t >= 22) M.pasa(e, 'recoge'); }
    else if (e.e === 'gira') { if (e.t >= 36) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Carrera con el bate: te sigue un poco al salir y luego ya no gira. Si falla, se queda sin aire
  jefa(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 17000, 1600)) return;
    if (e.e === 'avisa') { e.vx = -30 * e.f; e.vh = 0; if (e.t < aviso - 8) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); e.vh = 0; grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = 640 * e.f; e.vh = e.t < 12 ? lim(p.ho - e.ho, -90, 90) : 0; if (e.t >= 60 || topa(s, e, M) || e.t > 10 && (p.x - e.x) * e.f < -9000) { e.vh = 0; M.pasa(e, 'recoge'); } }
    else M.pasa(e, 'anda');
  },
  // Una vez petardos en redondo, otra una bengala recta
  petardos(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 19000, e.u ? 1300 : 5200)) return; e.vx = e.vh = 0;
    if (e.e === 'avisa') { if (e.t < aviso - 6) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); if (e.u) recto(s, e, M, 'bengala', 2800, 5800, 760); else for (let i = 0; i < 3; i++) { const t = 34 + i * 5, X = p.x + (i - 1) * 5600, q = M.tira(s, e, 'petardo', e.f * 2200, 7200, ent((X - e.x - e.f * 2200) / t), ent(-7200 / t + 15 * t / 2)); q.vh = ent((lim(p.ho + (i % 2 ? 0 : i - 1) * 2600, 600, HONDO - 600) - e.ho) / t); } e.u = e.u ? 0 : 1; } }
    else if (e.e === 'ataca') { if (e.t >= 22) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Busca la espalda y se cuelga del cuello: hay que machacar los botones o que un compañero se lo quite
  cogotero(s, e, p, D, M, N, aviso) {
    if (e.e === 'cuelga') {
      const q = s.a.find(a => a.pid === e.o); if (!q || q.e !== 'dano' || !q.so || e.t > 110) { if (q && q.e === 'dano') q.so = 0; M.pasa(e, 'mareo'); e.st = 80; e.vh = 0; e.x -= e.f * 2600; M.ev({ t: 'zafa', e: e.id, x: e.x, y: e.y + 6000 }); return; }
      q.so = 2; q.vx = 0; e.vx = 0; e.vh = 0; e.f = q.f; e.x = q.x - q.f * 1300; e.ho = lim(q.ho - 60, 0, HONDO); if (e.t % 22 === 0) { q.hp = Math.max(1, q.hp - 9); M.ev({ t: 'aprieta', p: q.pid, x: q.x, y: q.y + 7000 }); } return;
    }
    if (e.e === 'anda' && e.t > 20 && (p.x - e.x) * p.f < 0 && Math.abs(p.x - e.x) < 15000) { ve(e, p.x - p.f * 5200, p.ho > HONDO / 2 ? p.ho - 3400 : p.ho + 3400, c2(D.vel * 1.15)); e.f = cara(e, p); if (e.t < 150) return; } // de frente no: da la vuelta
    if (ronda(s, e, p, D, M, N, 6000)) return; e.vh = 0;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 5) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = e.t < 13 ? 520 * e.f : ent(e.vx * 0.8); if (e.t >= 22) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Dos pelotas de golf por la línea; si te acercas, el palo
  heredero(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 24000)) return; e.vx = e.vh = 0;
    if (e.e === 'avisa') { if (e.t < aviso - 6) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, Math.abs(p.x - e.x) < 7000 ? 'swing' : 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t === 5 || e.t === 41) recto(s, e, M, 'bola', 3200, 3600, 1000); if (e.t > 18 && e.t < 32) e.f = cara(e, p); if (e.t >= 56) M.pasa(e, 'recoge'); }
    else if (e.e === 'swing') { if (e.t >= 22) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Se pone delante del pijo que tenga cerca. De frente se cubre: hay que rodearlo, lanzarlo o pegarle tras la embestida
  guardaespaldas(s, e, p, D, M, N, aviso) {
    const j = e.e === 'anda' && e.t < 150 && s.en.find(q => PIJOS.has(q.k) && q.hp > 0 && Math.abs(q.x - e.x) < 26000); if (j) { ve(e, j.x + cara(j, p) * 4600, lim(j.ho + lim(p.ho - j.ho, -1200, 1200), 300, HONDO - 300), c2(D.vel)); if (Math.abs(p.x - e.x) > 900) e.f = cara(e, p); if (Math.abs(p.x - e.x) > 11000 || Math.abs(p.ho - e.ho) > 1400) return; }
    if (ronda(s, e, p, D, M, N, 12000)) return; e.vh = 0;
    if (e.e === 'avisa') { if (e.t === 1) e.u = Math.abs(p.x - e.x) < 6200 ? 1 : 0; e.vx = -20 * e.f; if (e.t < aviso - 10) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, e.u ? 'swing' : 'ataca'); grita(e, M); } }
    else if (e.e === 'swing') { e.vx = e.t < 5 ? 260 * e.f : 0; if (e.t >= 24) M.pasa(e, 'recoge'); }
    else if (e.e === 'ataca') { e.vx = topa(s, e, M) ? 0 : e.t < 30 ? 560 * e.f : ent(e.vx * 0.85); if (e.t >= 40) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Gira con el bolso y se te viene encima; acaba mareada
  pituca(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 9000, 2200)) return;
    if (e.e === 'avisa') { e.vx = e.vh = 0; e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { const f = e.f; ve(e, p.x, p.ho, 230); e.f = f; if (e.t >= 66) { e.vx = e.vh = 0; M.pasa(e, 'mareo'); e.st = 84; } }
    else M.pasa(e, 'anda');
  },
  // Se lanza agachado por la línea: se salta o se sale de ella
  esquiador(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 26000)) return; e.vh = 0;
    if (e.e === 'avisa') { e.vx = 0; if (e.t < aviso - 8) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { e.vx = Math.min(860, 260 + e.t * 50) * e.f; if (topa(s, e, M) || e.t >= 90 || e.t > 20 && (p.x - e.x) * e.f < -13000) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
  // Dos corchos por la línea y luego un charco de espuma delante: quien lo pisa, al suelo
  capitan(s, e, p, D, M, N, aviso) {
    if (ronda(s, e, p, D, M, N, 22000)) return; e.vx = e.vh = 0;
    if (e.e === 'avisa') { if (e.t < aviso - 6) e.f = cara(e, p); if (e.t >= aviso) { M.pasa(e, 'ataca'); grita(e, M); } }
    else if (e.e === 'ataca') { if (e.t === 4 || e.t === 30) recto(s, e, M, 'corcho', 3000, 6000, 880); if (e.t > 12 && e.t < 24) e.f = cara(e, p); if (e.t === 52 && s.pr.filter(q => q.k === 'espuma').length < 3) { const q = recto(s, e, M, 'espuma', 7600, 1800, 0); q.ho = e.ho; } if (e.t >= 66) M.pasa(e, 'recoge'); }
    else M.pasa(e, 'anda');
  },
};

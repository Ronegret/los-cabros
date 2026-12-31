// Flaites y pijos: cada uno ataca, avisa antes y se puede esquivar cambiando de línea o alejándose
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, empaca, desempaca, ENEMIGOS } from '../shared/aventura/motor.js';
import { FICHAS, NUEVOS, FRASES } from '../shared/aventura/banda.js';
import { BTN } from '../shared/config.js';
const TODOS = Object.keys(FICHAS);
// Un malo solo delante de un cabro quieto en mitad de la calle. mueve: qué pulsa el cabro
function escena(k, mueve = () => 0, tics = 900, n = 1, antes) {
  const s = crea('calle', 7); entra(s, 1, 'rodrigo'); if (n > 1) entra(s, 2, 'charles'); while (s.fase !== 'juega') paso(s, s.a.map(() => 0), []); s.en = []; s.pr = []; s.a.forEach((p, i) => { p.x = 60000 - i * 30000; p.ho = 7000; p.hp = 99999; });
  s.en.push({ id: 900, k, x: 80000, y: 0, vx: 0, vy: 0, f: -1, e: 'anda', t: 0, gr: 1, hp: ENEMIGOS[k].vida, mx: ENEMIGOS[k].vida, hs: 0, st: 0, cx: 0, o: 1, n: 0, gu: ENEMIGOS[k].dura || 0, u: 0, ul: 0, inv: 0, z: 0, q: 0, o2: 0, n2: 0, ho: 7000, vh: 0, bo: 0, bk: 0, vz: 0 }); antes?.(s);
  const V = { golpes: 0, avisos: 0, estados: new Set(), tiros: new Set(), s }; let av = -1;
  for (let i = 0; i < tics; i++) { const ev = []; s.en = s.en.filter(e => e.id === 900); const e = s.en[0]; if (!e) break; paso(s, s.a.map(p => mueve(s, e, p, i) || 0), ev); V.estados.add(e.e); s.pr.forEach(p => V.tiros.add(p.k)); for (const q of ev) { if (q.t === 'avisa') { V.avisos++; av = i; } if (q.t === 'dale' && q.p === 1) { V.golpes++; if (V.primero === undefined) V.primero = i - av; } if (q.t === 'agarra') V.agarra ??= i; if (q.t === 'zafa') V.zafa ??= i; } }
  return V;
}
test('los diez avisan y pegan a quien se queda quieto', () => { for (const k of TODOS) { const V = escena(k); assert.ok(V.avisos > 0, `${k} no avisa`); assert.ok(V.golpes > 0, `${k} no pega: ${[...V.estados]} ${[...V.tiros]}`); assert.ok(V.primero >= 24, `${k} avisa solo ${V.primero} tics`); assert.ok(NUEVOS[k] && FRASES[k].length > 2); } });
test('cada uno enseña todos sus ataques', () => {
  const V = {}; for (const k of TODOS) V[k] = escena(k, (s, e, p, i) => (i > 400 && Math.abs(e.x - p.x) > 4000 ? (e.x > p.x ? BTN.R : BTN.L) | (e.ho > p.ho + 700 ? BTN.D : e.ho < p.ho - 700 ? BTN.U : 0) : 0), 2400);
  assert.ok(V.maton.estados.has('fuerte')); assert.ok(V.cadena.estados.has('ataca') && V.cadena.estados.has('gira'), [...V.cadena.estados].join()); assert.ok(V.petardos.tiros.has('mecha') && V.petardos.tiros.has('bengala')); assert.ok(V.cogotero.estados.has('cuelga')); assert.ok(V.heredero.tiros.has('bola') && V.heredero.estados.has('swing'), [...V.heredero.estados].join()); assert.ok(V.pituca.estados.has('mareo')); assert.ok(V.capitan.tiros.has('corcho') && V.capitan.tiros.has('espuma'), [...V.capitan.tiros, ...V.capitan.estados].join());
});
test('cambiar de línea al ver el aviso salva de los que van rectos', () => {
  for (const k of ['maton', 'cadena', 'jefa', 'guardaespaldas', 'esquiador', 'heredero']) { let sube = 1; const V = escena(k, (s, e, p) => { if (['avisa', 'carga'].includes(e.e) && e.t === 14) sube = p.ho > 6600 ? 1 : 0; return ['avisa', 'carga', 'fuerte', 'ataca', 'gira'].includes(e.e) && (e.e !== 'avisa' && e.e !== 'carga' || e.t > 14) ? (sube ? BTN.U : BTN.D) : 0; }, 1500); const Q = escena(k, () => 0, 1500); assert.ok(V.golpes <= Q.golpes * 0.35, `${k}: ${V.golpes} esquivando y ${Q.golpes} quieto`); }
});
test('del Cogotero se sale machacando, y mucho antes que sin hacer nada', () => { const a = escena('cogotero', () => 0, 1500), b = escena('cogotero', (s, e, p, i) => (p.so && i % 8 < 4 ? BTN.ATK : 0), 1500); assert.ok(a.zafa && b.zafa, 'siempre se sale'); assert.ok(b.zafa - b.agarra < 60 && a.zafa - a.agarra > 85, `${b.zafa - b.agarra} machacando y ${a.zafa - a.agarra} quieto`); });
test('un compañero quita de encima al Cogotero', () => { let libre = 0; escena('cogotero', (s, e, p, i) => { if (p.pid !== 2) { if (e.e === 'dano' && !p.so) libre = 1; return 0; } if (e.e !== 'cuelga') return 0; const d = e.x - p.x; return Math.abs(d) > 4500 ? (d > 0 ? BTN.R : BTN.L) : i % 6 < 3 ? BTN.ATK : 0; }, 1500, 2, s => { s.a[1].x = 53000; }); assert.ok(libre); });
test('lo que hacen viaja entero por la red', () => { for (const k of TODOS) { const V = escena(k, () => 0, 260), c = desempaca(JSON.parse(JSON.stringify(empaca(V.s)))); for (const q of ['a', 'en', 'pr']) assert.deepEqual(JSON.parse(JSON.stringify(c[q])), JSON.parse(JSON.stringify(V.s[q])), `${k} ${q}`); } });

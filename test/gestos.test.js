// Mandos fáciles del móvil, jugados de verdad contra los tres motores: tres botones y la palanca.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BTN } from '../shared/config.js';
import { Gestos, poder } from '../client/src/gestos.js';
import * as D from '../shared/lucha/motor.js';
import * as B from '../shared/bronca/motor.js';
import * as A from '../shared/aventura/motor.js';

const MS = 1000 / 60, { L, R, D: AB } = BTN;
const yoD = s => { const f = s.a[0]; return { ki: f.ki / 100, tn: f.tn, aire: f.y > 0, f: f.f, ob: f.ob, da: f.e === 'golpe' && f.co === 1 && f.y === 0, corre: f.e === 'anda' && !!(f.b & (f.f > 0 ? R : L)) && Math.abs(s.a[1].x - f.x) > 22000 }; };
const yoB = s => { const f = s.a[0]; return { ki: f.ki / 100, tn: f.tn, aire: !f.g, f: f.f, ob: f.lo, escudo: 1, tabla: f.g > 1 }; };
const yoA = s => { const f = s.a[0]; return { ki: f.ki / 100, tn: f.tn, aire: !f.gr, f: f.f, ob: f.ob, da: f.e === 'golpe' && f.co === 1 && f.gr, corre: f.e === 'anda' }; };
const duelo = (dx = 50) => { const s = D.crea('rodrigo', 'charles'); while (s.fase !== 'lucha') D.paso(s, 0, 0); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; return [s, yoD, (b, ev) => D.paso(s, b, 0, ev)]; };
const arena = (dx = 50) => { const s = B.crea(['rodrigo', 'charles'], 'azotea', 3); while (s.fase !== 'lucha') B.paso(s, []); s.a[0].x = -dx * 50; s.a[1].x = dx * 50; s.a[0].f = 1; s.a[1].f = -1; return [s, yoB, (b, ev) => B.paso(s, [b, 0], ev)]; };
const etapa = () => { const s = A.crea('barrio', 5); A.entra(s, 1, 'rodrigo'); s.fase = 'juega'; return [s, yoA, (b, ev) => A.paso(s, [b], ev)]; };
// guion: { ms: g => ... }, lo que hacen los pulgares en cada momento
function juega([s, yo, paso], ms, guion, mira = () => {}) {
  const pide = [], g = new Gestos(k => pide.push(k)), ev = [], cola = Object.entries(guion).map(([t, f]) => [+t, f]).sort((a, b) => a[0] - b[0]);
  for (let t = 0; t < ms; t += MS) { while (cola.length && cola[0][0] <= t) cola.shift()[1](g, yo(s), t); paso(g.lee(yo(s), t), ev); mira(s); }
  return { s, ev, pide, golpes: ev.filter(e => e.t === 'golpe' && (e.p === 0 || e.p === 1 && s.a.length === 1)).map(e => e.k), da: ev.filter(e => e.t === 'da') };
}
const toca = (k, ...T) => Object.assign({}, ...T.map(t => ({ [t]: (g, y, n) => g.baja(k, y, n), [t + 60]: g => g.sube(k) })));

test('repetir Golpe encadena puños y patadas en el duelo y en la arena', () => {
  const T = [0, 170, 340, 510, 680, 850], d = juega(duelo(), 1500, toca('golpe', ...T)), a = juega(arena(), 1500, toca('golpe', ...T));
  for (const q of [d, a]) { assert.ok(q.golpes.some(k => k[0] === 'g') && q.golpes.some(k => k[0] === 'p'), q.golpes.join()); assert.ok(q.golpes.length >= 4, q.golpes.join()); assert.ok(q.da.length >= 3, `${q.da.length}`); }
});
test('mantener Golpe da el golpe único en los tres modos', () => {
  for (const m of [duelo, arena, etapa]) { const q = juega(m(), 900, { 0: (g, y, t) => g.baja('golpe', y, t), 700: g => g.sube('golpe') }); assert.ok(q.golpes.includes('cab'), `${m.name}: ${q.golpes}`); }
});
test('seguir andando hacia el rival echa a correr; andar hacia atrás no', () => {
  const v = new Set(); juega(duelo(900), 900, { 0: (g, y, t) => g.mueve(R, y, t) }, s => v.add(s.a[0].e)); assert.ok(v.has('corre'), [...v].join());
  const w = new Set(); juega(duelo(900), 900, { 0: (g, y, t) => g.mueve(L, y, t) }, s => w.add(s.a[0].e)); assert.ok(!w.has('corre') && !w.has('atras'), [...w].join());
});
test('dos empujones: esquiva hacia atrás en el duelo y rueda en la arena', () => {
  const dos = k => ({ 0: (g, y, t) => g.mueve(k, y, t), 70: (g, y, t) => g.mueve(0, y, t), 150: (g, y, t) => g.mueve(k, y, t), 400: (g, y, t) => g.mueve(0, y, t) });
  for (const [m, e] of [[duelo, 'atras'], [arena, 'rueda']]) { const v = new Set(); juega(m(200), 500, dos(L), s => v.add(s.a[0].e)); assert.ok(v.has(e), `${m.name}: ${[...v]}`); }
});
test('palanca torcida sin soltar no cuenta como dos empujones', () => {
  const g = new Gestos(); g.mueve(R, null, 0); g.mueve(R | AB, null, 40); g.mueve(AB, null, 80); g.mueve(R | AB, null, 120); assert.ok(!(g.lee(null, 130) & BTN.DASH));
});
test('palanca abajo cubre en todos; en la arena además para el golpe justo', () => {
  for (const m of [duelo, arena, etapa]) { const v = new Set(); juega(m(200), 400, { 0: (g, y, t) => g.mueve(AB, y, t) }, s => v.add(s.a[0].e)); assert.ok(v.has('cubre') && !v.has('rueda'), `${m.name}: ${[...v]}`); }
  const g = new Gestos(); g.mueve(AB, null, 0); assert.equal(g.lee({ escudo: 1 }, 0), BTN.DASH); assert.equal(g.lee({ escudo: 1, tabla: 1 }, 0), AB); assert.equal(g.lee({ escudo: 1, aire: 1 }, 0), AB);
});
test('el Especial cambia según el momento', () => {
  assert.equal(poder({ ki: 20 }), 'poder'); assert.equal(poder({ ki: 100 }), 'super'); assert.equal(poder({ ki: 100, aire: true }), 'poder'); assert.equal(poder({ ki: 20, tn: 1 }, AB), 'trago'); assert.equal(poder({ ki: 20, tn: 0 }, AB), 'poder'); assert.equal(poder({ ki: 100, rem: 1 }), 'remate'); assert.equal(poder(null), 'poder');
  const q = juega(duelo(), 400, toca('poder', 0)); assert.equal(q.golpes[0], 'e'); assert.deepEqual(q.pide, []);
  const [s, y, p] = duelo(); s.a[0].ki = 10000; assert.deepEqual(juega([s, y, p], 200, toca('poder', 0)).pide, ['super']);
});
test('cayendo fuera del tejado, el Especial solo ya es el golpe que te salva', () => {
  const [s, , p] = arena(); Object.assign(s.a[0], { x: -(B.borde(s, 1)[1] + 9000), y: -3000, vy: 0, g: 0, e: 'salto' }); const y = z => ({ ...yoB(z), cae: 1 });
  assert.equal(poder(y(s)), 'cae'); const q = juega([s, y, p], 200, { 0: (g, i, t) => { g.mueve(R | AB, i, t); g.baja('poder', i, t); }, 100: g => g.sube('poder') }); assert.equal(q.golpes[0], 'eb');
});
test('calle con profundidad: dos empujones arriba o abajo esquivan; andar hacia abajo no convierte el Especial en Trago', () => {
  const h = { hondo: true, ki: 20, tn: 1 }, { U, DASH, SPEC, ATK, PATADA } = BTN;
  for (const k of [U, AB, L, R]) { const g = new Gestos(); g.mueve(k, h, 0); g.mueve(0, h, 70); g.mueve(k, h, 150); assert.equal(g.lee(h, 151), k | DASH); }
  for (const k of [U, AB]) { const g = new Gestos(); g.mueve(k, { ki: 0 }, 0); g.mueve(0, null, 70); g.mueve(k, { ki: 0 }, 150); assert.ok(!(g.lee({ ki: 0 }, 151) & DASH)); }
  const pide = [], g = new Gestos(k => pide.push(k)); g.mueve(AB, h, 0); g.baja('poder', h, 300); assert.deepEqual(pide, []); assert.ok(g.lee(h, 301) & SPEC);
  g.sube('poder'); g.mueve(0, h, 900); g.mueve(AB, h, 2000); g.baja('poder', h, 2050); assert.deepEqual(pide, ['trago']);
  const c = new Gestos(); c.mueve(U, h, 0); c.baja('golpe', h, 500); c.lee(h, 501); c.sube('golpe'); c.baja('golpe', h, 700); assert.equal(c.lee(h, 701), U | PATADA); assert.ok(!(c.lee(h, 702) & ATK));
});

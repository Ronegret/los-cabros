// Encargos de cada etapa y lo que se hace entre varios
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, etapa } from '../shared/aventura/motor.js';
import { ETAPAS } from '../shared/aventura/etapas.js';
import { BAILE, MAREA, ENCARGOS, doradas, pide } from '../shared/aventura/retos.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { BTN } from '../shared/config.js';

const G = ['rodrigo', 'charles', 'migue', 'polonio', 'vegano'];
const enReto = (et, n, sem = 5) => { const s = crea(et, sem), J = etapa(et).zonas.findIndex(z => z.reto), Z = etapa(et).zonas[J]; for (let i = 0; i < n; i++) entra(s, i + 1, G[i]); s.fase = 'juega'; s.zh = (1 << J) - 1; s.ev = s.ev2 = -1; s.log = []; s.a.forEach((p, i) => { p.x = (Z.x0 + 170 + i * 30) * 100; }); return [s, Z, J]; };
const corre = (s, n, b = () => 0) => { for (let i = 0; i < n; i++) paso(s, s.a.map((p, j) => b(p, j)), s.log); };
const bots = s => { const m = s.a.map((_, i) => mente(i + 3)); return (p, i) => piensaCabro(s, p.pid, m[i], i === 0); };

test('cada etapa tiene un encargo y ninguno se repite', () => { const L = ETAPAS.map(e => e.zonas.filter(z => z.reto).map(z => z.reto.k)); assert.ok(L.every(l => l.length === 1)); assert.equal(new Set(L.flat()).size, ETAPAS.length); });
for (const { id } of ETAPAS) for (const n of [1, 2, 5]) test(`${id}: el encargo se cumple entre ${n} y deja seguir`, () => { const [s, Z, J] = enReto(id, n), b = bots(s); for (let i = 0; i < 60 * 200 && !(s.zh >> J & 1); i++) corre(s, 1, b); assert.ok(s.zh >> J & 1); assert.ok(s.log.some(e => e.t === 'cumplido')); assert.equal(s.zo, -1); });
for (const { id } of ETAPAS.filter(e => e.id !== 'paseo')) test(`${id}: sin hacer el encargo no se pasa, por muchos malos que caigan`, () => { const [s, , J] = enReto(id, 1); for (let i = 0; i < 1500; i++) { for (const e of s.en) if (e.k !== 'megafono') e.hp = 0; s.a[0].hp = 1000; s.a[0].y = 20000; s.a[0].vy = 0; corre(s, 1); } assert.ok(!(s.zh >> J & 1)); });
test('cuantos más cabros, más hay que hacer', () => { for (const id of ['poligono', 'feria']) { const [a, Z] = enReto(id, 1), [b] = enReto(id, 4); assert.ok(pide(b, Z) > pide(a, Z)); } });
test('la marea pega abajo y no en la sombrilla, también a los malos', () => {
  const [s, Z] = enReto('paseo', 2); corre(s, 60); assert.ok(s.ze < 0); const [a, b] = s.a, t = s.rq + MAREA.sube - s.rj; for (let i = 0; i < t + 30; i++) { a.x = (Z.x0 + 30) * 100; a.inv = 0; b.x = 565500; b.y = 9000; b.vy = 0; b.gr = 0; b.e = 'salto'; b.inv = 0; a.e = 'quieto'; for (const e of s.en) e.x = Z.x1 * 100 - 3000; corre(s, 1); if (a.hp < 1000) break; }
  assert.ok(a.hp < 1000); assert.equal(s.log.some(e => e.t === 'marea'), true); });
test('el baile: suma quien está en la dorada, y con la burla vale doble', () => {
  const [s, Z] = enReto('feria', 1); corre(s, 60); const w = (Z.x1 - Z.x0) / BAILE.n, f = s.a[0], uno = burla => { s.en = []; s.log = []; for (let i = 0; i < BAILE.compas * 2 && !s.log.some(e => e.t === 'paso'); i++) { const { q, L } = doradas(s); f.x = (Z.x0 + (L[0] + 0.5) * w) * 100; f.y = 0; f.gr = 1; f.inv = 5; s.en = []; corre(s, 1, () => (burla && q > BAILE.compas - 30 && q % 2 ? BTN.BURLA : 0)); } return s.log.find(e => e.t === 'paso')?.n; };
  assert.equal(uno(false), 1); assert.equal(uno(true), 2); });
test('¡a dos!: pegar los dos al mismo a la vez da más daño y Ki, y no solo', () => {
  const mide = dos => { const [s] = enReto('barrio', 2); s.zh = 1023; s.en = []; corre(s, 5); const [a, b] = s.a; s.en = []; s.en.push({ id: 900, k: 'jamon', x: 300000, y: 0, vx: 0, vy: 0, f: -1, e: 'recoge', t: -999, gr: 1, hp: 900, mx: 900, hs: 0, st: 0, cx: 0, o: 0, n: 0, gu: 170, u: 0, ul: 0, inv: 0, z: 0, q: 0, o2: 0, n2: 0, ho: 0, vh: 0 }); Object.assign(a, { x: 296000, y: 0, f: 1, gr: 1, ki: 0 }); Object.assign(b, { x: 304000, y: 0, f: -1, gr: 1, ki: 0 }); corre(s, 26, (p, i) => (s.n % 6 < 2 && (!i || dos) ? BTN.ATK : 0)); return s.log.some(e => e.t === 'ados'); };
  assert.equal(mide(true), true); assert.equal(mide(false), false); });
test('¡aúpa!: caer sobre un compañero agachado lanza más alto que cualquier salto', () => {
  const [s] = enReto('barrio', 2); s.zh = 1023; s.en = []; s.cs = []; const [a, b] = s.a; Object.assign(b, { x: 300000, y: 0, gr: 1 }); Object.assign(a, { x: 300000, y: 14000, gr: 0, vy: -100, e: 'salto' }); let alto = 0; for (let i = 0; i < 90; i++) { corre(s, 1, p => (p === b ? BTN.D : BTN.JUMP)); alto = Math.max(alto, a.y); } assert.ok(s.log.some(e => e.t === 'aupa')); assert.ok(alto > 30000, `${alto}`); });

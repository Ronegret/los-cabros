// La fiesta: tres pruebas con el motor de la arena
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, paso, huella, pone } from '../shared/bronca/motor.js';
import { DEBEN, REGLAS, PRUEBAS, mesas, orden } from '../shared/bronca/fiesta.js';
import { tablasEn } from '../shared/bronca/datos.js';
import { BroncaSim, Sesion } from '../shared/bronca/red.js';
import { mente, piensa } from '../shared/bronca/cpu.js';
import { BTN } from '../shared/config.js';

const ids = ['rodrigo', 'charles', 'rodrigo', 'charles', 'rodrigo'];
const corre = (s, n, b = [], ev = []) => { for (let i = 0; i < n; i++) paso(s, b, ev); return ev; };
const fiesta = (n = 3, i = 0) => { const s = crea(ids.slice(0, n), 'azotea', 5, null, [0, 1, 2]); if (i) { s.fi.i = i - 1; s.fase = 'corte'; s.ft = 1e6; paso(s, []); } while (s.fase !== 'lucha') paso(s, []); s.fi.sg = 1e9; return s; };
const quieto = (f, x) => Object.assign(f, { x, y: 0, g: 1, inv: 0, vx: 0, vy: 0 });

test('todos empiezan debiendo lo mismo y cada prueba sale en su escenario', () => {
  const s = crea(ids, 'azotea', 1, null, [0, 1, 2]); assert.ok(s.a.every(f => f.deu === DEBEN)); assert.equal(s.esc, PRUEBAS[0].esc); corre(s, REGLAS - 5); assert.equal(s.fase, 'intro');
  PRUEBAS.slice(0, 3).forEach((p, i) => assert.equal(fiesta(3, i).esc, p.esc));
});
test('la cuenta pasa al tocar, no vuelve al momento, y a quien le explota paga 20', () => {
  const s = fiesta(3); quieto(s.a[0], 0); quieto(s.a[1], 2000); quieto(s.a[2], 30000); Object.assign(s.fi, { de: 0, q: 400, cd: 0 }); const ev = corre(s, 10); assert.equal(s.fi.de, 1); assert.equal(ev.filter(e => e.t === 'pasa').length, 1);
  quieto(s.a[0], -30000); const antes = s.a[1].deu; s.fi.q = 1; const e2 = corre(s, 3); assert.ok(e2.some(e => e.t === 'explota' && e.p === 1)); assert.ok(s.a[1].deu - antes >= 20 && s.a[1].deu - antes <= 21);
});
test('una jarra quita 5 y la petaca 15, y nunca se debe menos de cero', () => {
  for (const [k, n] of [['jarra', 5], ['petaca', 15]]) { const s = fiesta(2, 1); quieto(s.a[0], 0); quieto(s.a[1], 30000); pone(s, k, 0, 9000).ve = 400; corre(s, 60); assert.equal(s.a[0].deu, DEBEN - n); s.a[0].deu = 2; quieto(s.a[0], 0); pone(s, k, 0, 9000).ve = 400; corre(s, 60); assert.equal(s.a[0].deu, 0); }
});
test('un barril que rueda suma 10 aunque te cubras, y saltando no te da', () => {
  for (const [b, debe] of [[[0], DEBEN + 10], [[BTN.DASH], DEBEN + 10], [null, DEBEN]]) {
    const s = fiesta(2, 2); quieto(s.a[0], 0); quieto(s.a[1], -35000); const o = pone(s, 'barril', 16000, 0); Object.assign(o, { on: 1, bo: 1, vx: -420, ro: 520, q: 1 });
    for (let i = 0; i < 50; i++) { if (!b) Object.assign(s.a[0], { y: 14000, vy: 0, g: 0 }); paso(s, b || []); } assert.equal(s.a[0].deu, debe);
  }
});
test('caerse cuesta 10 y no quita vidas', () => {
  const s = fiesta(3, 1), vi = s.a[0].vi; Object.assign(s.a[0], { x: 60000, y: -39000, g: 0, vy: -900 }); corre(s, 200); assert.equal(s.a[0].deu, DEBEN + 10); assert.equal(s.a[0].vi, vi);
});
test('cinco navegadores con retraso acaban igual que el servidor, y gana quien menos debe', () => {
  const S = new BroncaSim('azotea', { semilla: 9 }); S.o.fiesta = 1; ids.forEach((c, i) => S.addPlayer(i + 1, i % 2, c)); const red = [], viaje = (ida, f) => red.push([t + ida, f]); let t = 0;
  const C = ids.map((_, i) => { const c = new Sesion({ manda: d => viaje(2 + i, () => S.input(i + 1, d)), suceso: () => {}, retraso: 1 }); c.pid = i + 1; c.m = mente(i * 11 + 3); return c; });
  for (t = 0; t < 60 * 260 && !S.done; t++) { for (let k = 0; k < red.length;) if (red[k][0] <= t) red.splice(k, 1)[0][1](); else k++; S.step(); if (t % 2 === 0) { const p = S.paquete(); C.forEach((c, i) => viaje(2 + i, () => c.llega(structuredClone(p), c.pid))); } for (const c of C) if (c.s) c.tic(piensa(c.s, c.lado, c.m, 2)); }
  for (const c of C) assert.equal(c.fallos || 0, 0, 'huellas'); assert.ok(S.done); const R = S.result(), D = R.rows.map(q => q.paga); assert.equal(R.winner, R.rows[0].pid); assert.deepEqual(D, [...D].sort((a, b) => a - b)); assert.ok(R.rows.every(q => q.fiesta === 1));
});
test('si alguien se va con la cuenta encima la fiesta sigue y termina', () => {
  const S = new BroncaSim('azotea', { semilla: 4 }); S.o.fiesta = [0, 3, 4]; ids.slice(0, 3).forEach((c, i) => S.addPlayer(i + 1, 0, c)); const m = [1, 2, 3].map(mente); let fuera = false, t = 0;
  for (; t < 60 * 260 && !S.done; t++) { if (!fuera && S.s?.fi?.de === 0) { S.removePlayer(1); fuera = true; } if (S.s) S.s.a.forEach((f, i) => { if (!f.ido) S.input(i + 1, [S.s.n + 1, piensa(S.s, i, m[i], 2)]); }); S.step(); }
  assert.ok(fuera && S.done); assert.notEqual(S.result().winner, 1); assert.ok(!orden(S.s).some(f => f.i === 0));
});
test('quien deja el juego parado unos segundos vuelve al momento, y mientras tanto su cabro no sigue corriendo solo: se para y luego lo lleva la máquina', () => {
  const S = new BroncaSim('azotea', { semilla: 3 }); ids.slice(0, 3).forEach((c, i) => S.addPlayer(i + 1, 0, c)); const red = []; let t = 0; const viaje = f => red.push([t + 5, f]);
  const C = [0, 1, 2].map(i => { const c = new Sesion({ manda: d => viaje(() => S.input(i + 1, d)), suceso: () => {}, retraso: 1 }); c.pid = i + 1; return c; }); let peor = 0, solo = 0;
  for (; t < 1200; t++) { while (red.length && red[0][0] <= t) red.shift()[1](); S.step(); if (t % 2 === 0) { const p = S.paquete(); C.forEach(c => viaje(() => c.llega(structuredClone(p), c.pid))); }
    const parado = t >= 300 && t < 700; if (t === 365) assert.equal(S.s.a[0].b, 0); if (parado && t > 420) solo |= S.s.a[0].b; for (const c of C) if (c.s && !(parado && c === C[0])) c.tic(c === C[0] && t < 700 ? BTN.R : 0); if (t > 760) peor = Math.max(peor, S.s.n - C[0].s.n); }
  assert.ok(solo & (BTN.L | BTN.R)); assert.ok(peor < 10, `va ${peor} tics por detrás`); assert.equal(C[0].fallos || 0, 0);
});
const nueva = k => { const s = crea(ids.slice(0, 3), 'azotea', 5, null, [k, 0, 1]); while (s.fase !== 'lucha') paso(s, []); return s; };
test('salen tres pruebas distintas, y con otra semilla cambian', () => { const L = new Set(); for (let j = 1; j < 40; j++) { const { l } = crea(ids, 'azotea', j, null, 1).fi, q = [l & 7, l >> 3 & 7, l >> 6 & 7]; assert.equal(new Set(q).size, 3); q.forEach(v => L.add(v)); } assert.deepEqual([...L].sort(), PRUEBAS.map((_, i) => i)); });
test('mesa reservada: solo baja la cuenta de quien está solo encima', () => {
  const s = nueva(3); corre(s, 2); const t = [[-330, -150, 112], [150, 330, 112], [-95, 95, 216]][s.fi.z], pon = (f, d) => Object.assign(f, { x: (t[0] + t[1]) * 50 + d, y: t[2] * 100, g: s.fi.z + 2, vx: 0, inv: 0 }); s.fi.q = 1e6; quieto(s.a[1], 40000); quieto(s.a[2], -40000);
  pon(s.a[0], -3000); corre(s, 130); assert.ok(s.a[0].deu <= DEBEN - 12); const ya = s.a[0].deu; pon(s.a[1], 5000); corre(s, 130); assert.deepEqual([s.a[0].deu, s.a[1].deu], [ya, DEBEN]);
});
test('con cinco: la cuenta salpica a quien está cerca y hay dos mesas a la vez', () => {
  const s = fiesta(5); s.a.forEach((f, i) => quieto(f, [0, 7000, -9000, 30000, -30000][i])); Object.assign(s.fi, { de: 0, q: 1, cd: 9 }); corre(s, 2); assert.deepEqual(s.a.slice(1).map(f => f.deu), [DEBEN + 10, DEBEN + 10, DEBEN, DEBEN]);
  const m = crea(ids, 'azotea', 5, null, [3, 0, 1]); while (m.fase !== 'lucha') paso(m, []); corre(m, 2); const L = mesas(m); assert.equal(new Set(L).size, 2); L.forEach((k, i) => { const t = tablasEn(m.esc, 0)[k]; Object.assign(m.a[i], { x: (t[0] + t[1]) / 2, y: t[2], g: k + 2, vx: 0, inv: 0 }); }); m.a.slice(2).forEach((f, i) => quieto(f, i * 3000)); m.fi.q = 1e6; corre(m, 95); assert.ok(m.a[0].deu < DEBEN - 6 && m.a[1].deu < DEBEN - 6);
});
test('el simpa: cruzar quita 10; si el camarero mira, paga quien se mueve y no a quien le pegan', () => {
  const s = nueva(4); s.fi.sg = 1e6; quieto(s.a[0], 38500); corre(s, 12, [BTN.R]); assert.equal(s.a[0].deu, DEBEN - 10); assert.equal(s.a[0].la, 1);
  s.fi.m = 1; s.fi.sg = 1; quieto(s.a[1], 0); quieto(s.a[2], 4500); s.a[1].f = 1; corre(s, 60, [0, 0, 0]); assert.deepEqual(s.a.map(f => f.deu), [DEBEN - 10, DEBEN, DEBEN]); corre(s, 12, [0, BTN.ATK, 0]); assert.deepEqual(s.a.map(f => f.deu), [DEBEN - 10, DEBEN + 15, DEBEN]); assert.ok(s.a[2].pc > 0 || s.a[2].e !== 'quieto');
});
test('¡Agua va!: moja a quien se queda en lo rojo y no al de al lado, y siempre hay sitio seco', () => {
  const s = nueva(5); Object.assign(s.fi, { z: 0b000001, m: 1, q: 1, b: 1, ul: 1 }); quieto(s.a[0], -40000); quieto(s.a[1], -30000); quieto(s.a[2], 30000); corre(s, 15); assert.deepEqual(s.a.map(f => f.deu), [DEBEN + 10, DEBEN, DEBEN]);
  for (let j = 1; j < 6; j++) { const t = crea(ids.slice(0, 3), 'azotea', j, null, [5, 0, 1]); while (t.fase !== 'lucha') paso(t, []); let n = 0; for (let k = 0; k < 2000; k++) { const ev = []; paso(t, [], ev); for (const e of ev) if (e.t === 'agua') { n++; assert.ok(e.n > 0 && e.n < 63); } } assert.ok(n > 12); }
});
test('la tragaperras: cada golpe suelta una cosa, no dos, y al reventar llueven jarras y cambia de sitio', () => {
  const s = nueva(6); while (s.fi.q > 0 || s.fi.m <= 0) paso(s, []); const x = s.fi.z, n = s.fi.m; quieto(s.a[1], x > 0 ? -38000 : 38000); quieto(s.a[2], x > 0 ? -30000 : 30000); quieto(s.a[0], x * 100 - 5000); s.a[0].f = 1;
  let ev = corre(s, 1, [BTN.ATK]); corre(s, 30, [0], ev); assert.equal(ev.filter(e => e.t === 'premio').length, 1); assert.equal(s.fi.m, n - 1);
  s.fi.m = 1; quieto(s.a[0], x * 100 - 5000); s.a[0].f = 1; ev = corre(s, 1, [BTN.ATK]); corre(s, 30, [0], ev); assert.equal(ev.filter(e => e.t === 'gordo').length, 1); assert.notEqual(s.fi.z, x);
});

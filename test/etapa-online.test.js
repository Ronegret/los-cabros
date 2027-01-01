// La aventura entera entre cinco por la sala de verdad, con retraso, paquetes perdidos y cortes; y quién puede guardar lo conseguido
import test from 'node:test';
import assert from 'node:assert/strict';
import { Room } from '../shared/room.js';
import { SesionEtapa } from '../shared/aventura/red.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';
import { CHARACTERS } from '../shared/config.js';
import { ANCHAS } from '../shared/aventura/etapas.js';
import { apunta, doradas, lee, hallado, vuestros } from '../shared/aventura/sala.js';

async function partida(et, cortes = [], n = 5, prog = {}, red = null) {
  let r = 7, T = 0; const azar = () => (r = r * 16807 % 2147483647) / 2147483647, cola = [], turno = new Map(), G = [], disco = new Map(); let claves = 0;
  const pon = (k, f, firme) => { if (!red && !firme && azar() < 0.03) return; const t = Math.max(turno.get(k) || 0, T + (red ? red.lat + Math.floor(azar() * red.jit) + (azar() < red.tarde ? 2 * red.lat + 4 : 0) : 6 + Math.floor(azar() * 5))); turno.set(k, t); cola.push([t, f]); };
  const sala = new Room('AAAA', (id, ev, d) => { const c = G.find(q => q.id === id), j = JSON.stringify(d ?? null); if (c) pon(`b${id}`, () => c.id === id && c.on && c.llega(ev, JSON.parse(j)), true); }, { save: async (k, d) => { k ??= `CLAVE${++claves}`; disco.set(k, JSON.stringify(d)); return k; } });
  Object.assign(sala.progress.etapas, prog);
  for (let i = 0; i < n; i++) {
    const c = { i, id: `s${i}`, on: true, m: mente(11 + i), ses: null }; G.push(c); c.pid = sala.join(c.id, `J${i}`, `t${i}`).pid;
    c.llega = (ev, d) => { if (ev === 'level') { c.ses = new SesionEtapa({ manda: m => { const id = c.id, j = JSON.stringify(m); pon(`a${id}`, () => sala.handle(id, 'in', JSON.parse(j))); }, suceso(e) { (c.ve ??= {})[e.t] = (c.ve[e.t] || 0) + 1; } }); sala.handle(c.id, 'cargado'); } if (ev === 'result') c.fin = d; if (ev === 'room') c.sala = d; if (ev === 'l') c.ses?.llega(d, c.pid); };
    c.tic = () => { const s = c.on && c.ses?.s; if (!s) return; const l = G.find(q => q.on && s.a.some(p => p.pid === q.pid)); c.m.gente = [l.pid]; c.tics = (c.tics || 0) + 1; c.quieto = (c.quieto || 0) + (c.ses.tic(piensaCabro(s, c.pid, c.m, c === l)) ? 0 : 1); };
  }
  const H = (i, ev, d) => sala.handle(G[i].id, ev, d); await H(0, 'mode', 'etapas'); for (let i = 1; i < n; i++) await H(i, 'ready', true); assert.ok((await H(0, 'start', et)).ok);
  const pasa = () => { cola.sort((a, b) => a[0] - b[0]); while (cola.length && cola[0][0] <= T) cola.shift()[1](); };
  for (; T < 60 * 400 && sala.state === 'playing'; T++) { for (const [t, i, vuelve] of cortes) if (t === T) { const c = G[i]; if (vuelve === 'cae') Object.assign(sala.sim.s.a.find(p => p.pid === c.pid), { hp: 0, e: 'ko', t: 0, rev: 2, vi: 1, x: sala.sim.s.a.find(p => p.pid === c.pid).x - 20000 }); else if (vuelve) { c.on = true; c.id = `r${T}-${i}`; assert.ok(!sala.rejoin(c.id, `t${i}`).error); } else { c.on = false; sala.drop(c.id); } } pasa(); sala.tick(); if (sala.sim?.s) sala.sim.s.se = 2; for (const c of G) c.tic(); }
  for (let i = 0; i < 90; i++, T++) pasa(); // lo último que mandó el servidor tarda en llegar
  return { sala, G, H, disco };
}
test('cinco acaban la etapa con retraso y cortes, y solo guarda quien creó la sala', async () => {
  const { sala, G, H, disco } = await partida('barrio', [[900, 2], [1300, 2, 1], [1500, 0], [2300, 0, 1], [2500, 3], [2500, 4], [2900, 3, 1], [3000, 4, 1]]);
  assert.equal(sala.state, 'result'); assert.equal(sala.host, G[0].pid); assert.ok(G.every(c => c.fin?.level === 'barrio'), 'los cinco ven el final');
  assert.equal(disco.size, 0); for (const i of [1, 2, 3, 4]) assert.ok((await H(i, 'save')).error); assert.equal(disco.size, 0, 'los invitados no guardan');
  const v = await H(0, 'save'); assert.ok(v.ok); const d = JSON.parse(disco.get(v.saveCode)); assert.ok(d.progress.etapas.barrio > 0); assert.ok(hallado(d.progress, 'migue')); assert.ok(!('saveCode' in G[1].sala));
  const otra = new Room('BBBB', () => {}, { save: async () => 'X' }); otra.restore(v.saveCode, d); assert.deepEqual(otra.progress.etapas, sala.progress.etapas); assert.deepEqual(vuestros(otra.progress), vuestros(sala.progress)); assert.equal(vuestros(otra.progress).length, 6, 'Rodrigo, Charles, Toño, Migue, Marcial y Luchín');
});
test('si el anfitrión se cae, quien lleva la sala termina la etapa pero no puede guardar la partida ajena', async () => {
  const { sala, G, H, disco } = await partida('poligono', [[3600, 0]], 3, { barrio: 300 }); const t = sala.ticks;
  if (sala.members.some(m => m.pid === G[0].pid)) { assert.ok((await H(1, 'save')).error); assert.equal(disco.size, 0); } else { assert.equal(sala.duena, G[1].pid); assert.ok((await H(1, 'save')).ok); assert.ok((await H(2, 'save')).error); }
  assert.ok(t > 0 && G[1].fin && G[2].fin);
});
test('la calle ancha también llega al final con cinco, retraso y un corte', async () => {
  const { MODES } = await import('../shared/modes.js'), L = MODES.etapas.stages; if (!L.some(e => e.id === 'calle')) L.push({ id: 'calle', name: 'calle' });
  const { sala, G } = await partida('calle', [[1200, 2], [1800, 2, 1]]); assert.equal(sala.state, 'result'); assert.ok(G.every(c => c.fin?.level === 'calle')); assert.equal(sala.result.next, 'mercado2');
  assert.ok(sala.result.unlocked.includes(CHARACTERS.findIndex(c => c.id === 'tono')), 'la calle también libera a Toño');
});
test('lo conseguido en las calles anchas se guarda y se recupera entero', () => {
  const pr = { etapas: {} }; for (const e of ANCHAS) apunta(pr, e.id, 200, false, 2); apunta(pr, 'calle', 300, false, 1); const v = { etapas: lee(JSON.parse(JSON.stringify({ ...pr.etapas, d_nada: 3, d_metro2: 99 })), (x, m) => Math.min(x, m)) };
  assert.equal(v.etapas.calle, 200); assert.equal(doradas(v, 'calle'), 2); assert.equal(doradas(v, 'metro2'), 3); assert.ok(!('d_nada' in v.etapas)); assert.deepEqual(vuestros(v), vuestros(pr)); assert.ok(vuestros(v).length > vuestros({ etapas: {} }).length);
});
test('con mala conexión nadie se queda parado y los cinco ven las mismas chapas y el mismo final', async () => {
  const { sala, G } = await partida('calle', [[2600, 0], [3300, 0, 1], [5200, 3], [5700, 3, 1]], 5, {}, { lat: 9, jit: 7, tarde: 0.03 }), s = sala.sim.s;
  assert.equal(sala.state, 'result'); for (const c of G) { assert.ok(c.fin, 've el final'); assert.equal(c.ses.s.oro, s.oro); assert.equal(c.ses.s.fase, s.fase); assert.ok(c.quieto < c.tics * 0.15, `parado ${c.quieto} de ${c.tics}`); }
});
test('las vidas llegan iguales a los cinco, con cortes y mala conexión', async () => {
  const { sala, G } = await partida('calle', [[900, 1, 'cae'], [1500, 4], [1700, 4, 'cae'], [2300, 4, 1], [3300, 2, 'cae']], 5, {}, { lat: 9, jit: 7, tarde: 0.03 }), s = sala.sim.s; assert.equal(sala.state, 'result');
  for (const c of G.slice(0, 4)) { assert.ok(c.ve.sinvidas >= 2, 'ven quién se queda sin vidas'); assert.ok(c.ve.vuelve >= 2, 'y que vuelve'); } for (const c of G) assert.deepEqual(c.ses.s.a.map(p => p.vi), s.a.map(p => p.vi));
});

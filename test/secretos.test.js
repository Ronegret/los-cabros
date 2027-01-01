// Los escondidos: cada juego se puede ganar solo y en grupo, no se gana sin querer y se guarda
import test from 'node:test';
import assert from 'node:assert/strict';
import { crea, entra, paso, vivo, CABROS } from '../shared/aventura/motor.js';
import { ETAPAS, etapa } from '../shared/aventura/etapas.js';
import { BTN, CHARACTERS } from '../shared/config.js';
import { melodia, ensena, toca, PASO, sueno } from '../shared/aventura/secretos.js';
import { apunta, jugables, vuestros, lee, ESCONDIDOS } from '../shared/aventura/sala.js';
import { mente, piensaCabro } from '../shared/aventura/colega.js';

const nom = L => L.map(i => CHARACTERS[i].id);
function pon(id, n = 1, dx = 0) { const s = crea(id, 5), q = etapa(id).sec; ['rodrigo', 'charles', 'migue', 'polonio', 'vegano'].slice(0, n).forEach((c, i) => entra(s, i + 1, c)); s.fase = 'juega'; s.cp = 90; s.zh = 0xffff; s.ev = s.ev2 = 0x3fffffff; s.a.forEach((p, i) => { p.x = (q.x + dx + i * 24) * 100; p.y = q.y * 100; p.sx = p.x; p.sy = p.y; }); return [s, q]; }
const corre = (s, n, f = () => 0, ev = []) => { for (let i = 0; i < n && s.se < 2; i++) paso(s, s.a.map((p, j) => f(p, j, i)), ev); return ev; };
test('hay cuatro escondidos, uno por etapa y ninguno preso de un jefe', () => { assert.deepEqual(nom(ESCONDIDOS.map(q => CHARACTERS.findIndex(c => c.id === q.id))).sort(), ['migue', 'peter', 'polonio', 'vegano']); for (const q of ESCONDIDOS) assert.ok(!ETAPAS.some(e => e.libera === q.id)); });
// Va hasta la campana y le da
const toco = (s, q, mal = 0) => p => { if (s.su <= ensena(s)) return 0; const j = (melodia(s)[s.sp & 7] + mal) % 3, x = q.o[j] * 100 - 3600, d = x - p.x; if (d < -1900 || d > 900 || p.f < 0 && d < -300) return d > 0 ? BTN.R : BTN.L; if (p.f < 0) return s.n % 8 ? 0 : BTN.R; return s.n % 30 === 0 ? BTN.ATK : 0; };
test('Migue: repetir la melodía lo libera; fallar la repite y no hacer nada no gana', () => {
  let [s, q] = pon('barrio'); corre(s, 4000, toco(s, q)); assert.equal(s.se, 2); [s, q] = pon('barrio'); const ev = corre(s, 2500, toco(s, q, 1)); assert.equal(s.se, 1); assert.ok(ev.some(e => e.t === 'campana' && !e.n)); [s] = pon('barrio'); corre(s, 2500); assert.equal(s.sp, 0);
});
test('Polonio: copiar los pasos lo libera, en grupo antes', () => {
  const f = s => p => { if (s.su < PASO.ve + 6 || s.su > PASO.ve + 40) return 0; return { salta: s.su % 6 < 3 ? BTN.JUMP : 0, agacha: BTN.D, pega: s.su % 6 < 3 ? BTN.ATK : 0 }[toca(s)]; };
  const [s] = pon('feria'); corre(s, 3000, f(s)); assert.equal(s.se, 2); const [g] = pon('feria', 4, -40); corre(g, 3000, f(g)); assert.equal(g.se, 2); assert.ok(g.n < s.n); const [z] = pon('feria'); corre(z, 2000); assert.equal(z.sp, 0);
});
test('Peter: con un golpe no se despierta; metiendo ruido sí, solo y entre cinco', () => {
  for (const n of [1, 5]) { const [s] = pon('paseo', n, -50); corre(s, 60, (p, j, i) => (i === 5 ? BTN.ATK : 0)); assert.ok(s.se < 2); corre(s, 600); assert.equal(s.sp, 0); corre(s, 1500, (p, j, i) => ((i + j * 3) % 9 < 4 ? BTN.ATK : 0)); console.log(n, s.n, s.sp, sueno(s)); assert.equal(s.se, 2); }
});
test('El Vegano: las cinco lechugas se alcanzan saltando sin ayuda, hasta con el que menos salta', () => {
  const E = etapa('poligono'), q = E.sec; for (const c of ['rodrigo', 'charles']) { const v = CABROS[c].salto * 1.02, alto = v * v / 1.12 + (v * 0.9) ** 2 / 1.12; for (const [x, y] of q.o) { const pie = Math.max(...E.pisos.filter(p => x > p.x0 - 90 && x < p.x1 + 90).map(p => p.y)); assert.ok(pie + alto + 95 > y, `${c}: ${x}, ${y} desde ${pie} con ${Math.round(alto)}`); } }
  const [s] = pon('poligono'); q.o.forEach(([x, y], i) => { assert.ok(s.se < 2); s.a[0].x = x * 100; s.a[0].y = y * 100 - 3000; s.a[0].gr = 0; paso(s, [0], []); assert.equal(s.sp, i + 1); }); s.a[0].x = q.x * 100; s.a[0].y = 0; paso(s, [0], []); assert.equal(s.se, 2);
});
test('la máquina baila y hace ruido contigo', () => { for (const id of ['feria', 'paseo']) { const [s] = pon(id, 2, -40), m = mente(3); s.se = 1; const ev = corre(s, 1500, (p, j) => (j ? piensaCabro(s, p.pid, m) : 0)); assert.ok(id === 'feria' ? ev.some(e => e.t === 'clavado' && e.p === 2) : s.se === 2 || ev.some(e => e.t === 'golpe' && e.p === 2), id); } });
test('se guarda, sale una vez y nunca faltan cabros para el grupo', () => {
  const pr = { etapas: {} }; assert.deepEqual(nom(vuestros(pr)), ['rodrigo', 'charles', 'marcial', 'luchin']); assert.equal(jugables(pr).length, 5); assert.equal(jugables(pr, 1).length, 4); assert.equal(jugables(pr, 4).length, 4);
  assert.deepEqual(nom(apunta(pr, 'barrio', 300, true).unlocked), ['tono', 'migue']); assert.deepEqual(apunta(pr, 'barrio', 290, true).unlocked, []); assert.deepEqual(lee({ ...pr.etapas, s_nadie: 1 }, v => v), { barrio: 290, s_migue: 1 });
  for (const e of ETAPAS) apunta(pr, e.id, 100, true); assert.equal(vuestros(pr).length, 14);
});

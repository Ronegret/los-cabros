// Chapazo con el dedo en un móvil simulado: node scripts/ver-dedo.mjs [carpeta]. De pie y tumbado, con toques de verdad (CDP)
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { startServer } = await import('../server/index.js'), { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2] || '/tmp/v', port = 4000 + Math.floor(Math.random() * 3000), fallos = new Set(); await mkdir(dir, { recursive: true }); await startServer({ port, savesDir: '/tmp/ver-saves' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const prueba = async (nom, w, h, n) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => fallos.add(e.message)); await p.addInitScript(() => { window.__PRUEBA__ = 1; }); await p.goto(`http://localhost:${port}/`);
  for (const t of ['[data-a="jugar"]', '[data-k="solo"]']) { await p.waitForSelector(t, { timeout: 20000, state: 'attached' }); await p.waitForTimeout(500); await p.evaluate(t => document.querySelector(t).click(), t); } await p.waitForFunction(() => window.__red?.ask); await p.waitForTimeout(600);
  const manda = (ev, d) => p.evaluate(([ev, d]) => window.__red.ask(ev, d), [ev, d]); await manda('step', 'modo'); await manda('mode', 'chapas'); const hay = await p.evaluate(() => window.__red.room.members.length); for (let i = hay; i < n; i++) await manda('bot', {}); await manda('start', 'mesa');
  await p.waitForFunction(() => window.__chapa?.ses?.s?.fase === 'juega' && window.__chapa.lista, null, { timeout: 60000 });
  await p.evaluate(() => { const s = window.__red.room.sim?.s; if (s) s.a.forEach(f => { f.vi = f.tot = 99; }); });
  const t = await c.newCDPSession(p), toca = (type, ...P) => t.send('Input.dispatchTouchEvent', { type, touchPoints: P.map(([x, y], id) => ({ x, y, id })) }), ve = () => p.evaluate(() => { const E = window.__chapa, f = E.ses.s.a.find(q => q.pid === E.pid), [x, y] = E.ve(f.x, f.y), e = E.pixeles(); return { x: Math.round(x * e[0]), y: Math.round(y * e[1]), cd: f.cd, em: f.em, n: E.ses.s.n, vida: E.ses.s.l.includes(E.pid) }; }), mide = async (q, f) => { const a = await ve(); await f(); const z = await ve(); console.log(nom, q, 'dx', z.x - a.x, 'dy', z.y - a.y, 'empuje', z.cd, 'tics', z.n - a.n); };
  const X = w * 0.45, Y = h * 0.86, arrastra = async (dx, dy) => { await toca('touchStart', [X, Y]); for (let i = 1; i <= 8; i++) { await toca('touchMove', [X + dx * i / 8, Y + dy * i / 8]); await p.waitForTimeout(30); } await p.waitForTimeout(700); };
  await p.screenshot({ path: `${dir}/dedo-${nom}.png` });
  await mide('40 a la derecha', async () => { await arrastra(40, 0); }); await toca('touchEnd'); await mide('40 a la izquierda', () => arrastra(-40, 0)); await toca('touchEnd'); await mide('25 arriba', () => arrastra(0, -25)); await toca('touchEnd'); await mide('25 abajo', () => arrastra(0, 25));
  await mide('segundo dedo', async () => { await toca('touchStart', [X, Y + 25], [X + 60, Y - 40]); await p.waitForTimeout(150); }); await toca('touchEnd'); await p.waitForTimeout(1500);
  await mide('toque corto', async () => { const q = toca('touchStart', [X, Y]); await toca('touchEnd'); await q; await p.waitForTimeout(150); }); await p.waitForTimeout(1500);
  const bt = await p.evaluate(() => { const r = document.querySelector('.tactil .b-golpe').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await mide('botón', async () => { await toca('touchStart', bt); await p.waitForTimeout(150); await toca('touchEnd'); }); console.log(nom, 'dedo suelto', await p.evaluate(() => window.__chapa.dedo)); await c.close();
};
const solo = process.argv[3]; await Promise.all((solo ? [prueba('pie', 390, 844, 2)] : [prueba('pie', 390, 844, 2), prueba('tumbado', 844, 390, 2), prueba('cinco', 390, 844, 5)]).map(x => x.catch(e => fallos.add(e.message.slice(0, 300))))); console.log([...fallos].join('\n') || 'sin fallos'); await b.close(); process.exit(0);

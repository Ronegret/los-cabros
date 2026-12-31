// Fotos del duelo en un escenario: node juega.mjs club,santiago (desde la raíz del juego)
import { createRequire } from 'node:module';
const { startServer } = await import(process.cwd() + '/server/index.js'), { chromium } = createRequire('/home/user/esc/x.cjs')('playwright'); const port = 4000 + Math.floor(Math.random() * 3000); await startServer({ port, savesDir: '/tmp/ver-saves' });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), fallos = [];
for (const e of process.argv[2].split(',')) for (const [n, w, h] of [['pc', 1280, 720], ['movil', 390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', x => fallos.push(e + n + x.message)); p.on('response', r => r.status() >= 400 && fallos.push(e + r.status() + r.url())); await p.addInitScript(() => { window.__DUELO__ = true; }); await p.goto(`http://localhost:${port}/`);
  for (let i = 0; i < 6; i++) { if ((await p.textContent('[data-a="2"] b')) === { club: 'Club La Ola', santiago: 'Patio Buena Vista' }[e]) break; await p.click('[data-a="2"]'); }
  await p.click('[data-c="rodrigo"]'); await p.waitForFunction(() => window.__lucha?.lista && window.__lucha.v?.length && window.__red.room.sim?.s, null, { timeout: 60000 }); await p.waitForTimeout(3500); await p.screenshot({ path: `/home/user/esc/ju-${e}-${n}.png` });
  if (n === 'pc') { await p.evaluate(() => { const L = window.__lucha, bar = Object.values(L).find(q => q?.jamones); bar?.sacude(1, 0); }); await p.waitForTimeout(250); await p.screenshot({ path: `/home/user/esc/ju-${e}-golpe.png` }); } await p.close(); }
console.log(fallos.join('\n') || 'sin fallos'); await b.close(); process.exit(0);

// Fotos de la arena: node arena.mjs id:seg,… [pc|movil] (desde la raíz del juego)
import { createRequire } from 'node:module';
const { startServer } = await import(process.cwd() + '/server/index.js'), { chromium } = createRequire('/home/user/esc/x.cjs')('playwright'); const port = 4000 + Math.floor(Math.random() * 3000); await startServer({ port, savesDir: '/tmp/ver-saves' });
const LU = { mirador: 'mirador', tren: 'tren', luna: 'lunar', cubos: 'cubos', galeon: 'gale', glaciar: 'glaciar' }, V = { pc: [1280, 720], movil: [390, 844] };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), fallos = [];
for (const q of process.argv[2].split(',')) for (const n of (process.argv[3] || 'pc').split(',')) { const [e, ...S] = q.split(':'), [w, h] = V[n];
  const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', x => fallos.push(e + n + x.message)); p.on('response', r => r.status() >= 400 && fallos.push(e + r.status() + r.url())); await p.addInitScript(() => { window.__ARENA__ = true; try { localStorage.setItem('arena-guia', '1'); localStorage.setItem('cabros.arena-guia', '1'); } catch {} }); await p.goto(`http://localhost:${port}/`);
  await p.click('[data-j="pelea"]'); await p.click('[data-o]'); for (let i = 0; i < 14; i++) { if ((await p.textContent('[data-a="lugar"] b')).toLowerCase().includes(LU[e])) break; await p.click('[data-a="lugar"]'); } await p.click('button.listo'); await p.waitForTimeout(700); await p.click('[data-c="rodrigo"]');
  await p.waitForTimeout(1500); const sal = await p.$('text=Saltar'); if (sal) await sal.click().catch(() => {}); let t = 0; for (const s of S.length ? S : [9]) { await p.waitForTimeout((s - t) * 1000); t = +s; await p.screenshot({ path: `/home/user/esc/ar-${e}-${n}-${s}.png` }); } await p.close(); }
console.log(fallos.join('\n') || 'sin fallos'); await b.close(); process.exit(0);

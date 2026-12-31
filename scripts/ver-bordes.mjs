// Fotos de los objetos de la pelea con su borde (dorado para coger, rojo si hace daño): node scripts/ver-bordes.mjs [carpeta]
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
const { startServer } = await import('../server/index.js'), { chromium } = createRequire(import.meta.url)('playwright');
const dir = process.argv[2] || '/tmp/ver', port = 4000 + Math.floor(Math.random() * 3000); await startServer({ port, savesDir: '/tmp/ver-saves' }); await mkdir(dir, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), fallos = [];
const p = await b.newPage({ viewport: { width: 1100, height: 620 } }); p.on('pageerror', e => fallos.push(e.message)); await p.addInitScript(() => { window.__DUELO__ = true; }); await p.goto(`http://localhost:${port}/`); await p.click('[data-c="rodrigo"]');
await p.waitForFunction(() => window.__lucha?.lista && window.__lucha.v?.length && window.__red.room.sim?.s, null, { timeout: 60000 }); await p.waitForTimeout(600);
const pon = cs => p.evaluate(cs => { const S = window.__red.room.sim, s = S.s; for (const q of S.players.values()) q.bot = false; s.fase = 'lucha'; s.ft = 0; s.prox = 1e6; s.pr = []; s.a.forEach((f, i) => { f.ob = 0; f.e = 'quieto'; f.m = null; f.t = 0; f.x = i ? 24000 : -24000; }); s.cs = cs.map(c => ({ id: s.pid++, y: 0, vx: 0, vy: 0, e: 1, t: 0, p: -1, u: 0, ...c })); const m = s.cs.find(c => c.e === 2); if (m) s.a[m.p].ob = m.id; S.pide = true; }, cs);
await pon([{ k: 'barril', x: -14000 }, { k: 'vino', x: -7000 }, { k: 'botella', x: -1000 }, { k: 'jamon', x: 5000 }, { k: 'platano', x: 10000 }, { k: 'sorpresa', x: 16000 }, { k: 'barril', x: -24000, e: 2, p: 0 }]); await p.waitForTimeout(500); await p.screenshot({ path: `${dir}/suelo.png` });
await pon([{ k: 'platano', x: -5000, e: 4 }, { k: 'barril', x: -15000, e: 3, p: 0, vx: 500 }, { k: 'botella', x: -13000, y: 13000, e: 3, p: 0, vx: 500 }, { k: 'jamon', x: -16000, y: 19000, e: 3, p: 0, vx: 500 }]); await p.waitForTimeout(170); await p.screenshot({ path: `${dir}/lanzado.png` });
console.log(fallos.join('\n') || 'sin fallos'); await b.close(); process.exit(0);

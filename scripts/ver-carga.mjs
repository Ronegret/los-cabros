// Fotos de cada cabro quieto y andando con un barril y con un plátano cogidos: node scripts/ver-carga.mjs [carpeta] [id...]
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
const { startServer } = await import('../server/index.js'), { chromium } = createRequire(import.meta.url)('playwright');
const [dir = '/tmp/ver', ...ids] = process.argv.slice(2), port = 4000 + Math.floor(Math.random() * 3000); await startServer({ port, savesDir: '/tmp/ver-saves' });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), F = [], fallos = [];
for (const id of ids.length ? ids : ['jano', 'polonio', 'vegano']) {
  const p = await b.newPage({ viewport: { width: 720, height: 405 }, deviceScaleFactor: 1.5 }); p.on('pageerror', e => fallos.push(e.message)); await p.addInitScript(() => { window.__DUELO__ = true; }); await p.goto(`http://localhost:${port}/`); await p.click(`[data-c="${id}"]`);
  await p.waitForFunction(() => window.__lucha?.lista && window.__lucha.v?.length && window.__red.room.sim?.s, null, { timeout: 60000 }); await p.waitForTimeout(600);
  const foto = async () => { const v = await p.evaluate(() => { const g = window.__lucha, c = g.cameras.main, V = c.worldView, a = g.v[0], e = innerWidth / c.width; return { x: (a.x - V.x) * c.zoom * e, y: (a.y - V.y) * c.zoom * e, z: c.zoom * e }; }), w = 150 * v.z, h = 190 * v.z; F.push((await p.screenshot({ clip: { x: Math.max(0, v.x - w / 2), y: Math.max(0, v.y - h + 12 * v.z), width: w, height: h } })).toString('base64')); };
  for (const k of ['barril', 'platano']) {
    await p.evaluate(k => { const S = window.__red.room.sim, s = S.s; for (const q of S.players.values()) q.bot = false; s.fase = 'lucha'; s.ft = 0; s.prox = 1e6; s.pr = []; s.a.forEach((f, i) => { f.ob = 0; f.e = 'quieto'; f.m = null; f.t = 0; f.x = i ? 40000 : -30000; }); const id = s.pid++; s.cs = [{ id, k, x: -30000, y: 0, vx: 0, vy: 0, e: 2, t: 0, p: 0, u: 0 }]; s.a[0].ob = id; S.pide = true; }, k);
    await p.waitForTimeout(700); await foto(); await p.keyboard.down('KeyD'); for (let i = 0; i < 5; i++) { await p.waitForTimeout(90); await foto(); } await p.keyboard.up('KeyD'); await p.waitForTimeout(250); await foto(); await p.keyboard.press('KeyJ', { delay: 50 }); await p.waitForTimeout(40); await foto();
  }
  await p.close();
}
const h = await b.newPage({ viewport: { width: 1920, height: 304 * F.length / 8 } }); await h.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(8,240px)">${F.map(f => `<img width=240 src="data:image/jpeg;base64,${f}">`).join('')}`); await h.waitForTimeout(200); await mkdir(dir, { recursive: true }); await writeFile(`${dir}/carga.png`, await h.screenshot({ fullPage: true })); console.log(`${dir}/carga.png`, fallos.join('\n') || 'sin fallos'); await b.close(); process.exit(0);

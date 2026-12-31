// Fotos de un cabro en el duelo de verdad, con figurín: node scripts/ver-nueve.mjs <id> [remate|e|ea|eb|eA|super|baile] [rival] [carpeta]. Saca una hoja <id>-<que>.png con la secuencia
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
globalThis.process.env.PROV = '1';
const { startServer } = await import('../server/index.js'), { chromium } = createRequire(import.meta.url)('playwright');
const [id, que = 'remate', rival = 'charles', dir = '/tmp/ver'] = process.argv.slice(2), port = 4000 + Math.floor(Math.random() * 3000), sv = await startServer({ port, savesDir: '/tmp/ver-saves' });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +process.env.ANCHO || 640, height: +process.env.ALTO || 360 } }), fallos = [];
p.on('pageerror', e => fallos.push(e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GL Driver|WebGL|GPU/.test(m.text())) fallos.push(m.text()); });
await p.addInitScript(() => { window.__DUELO__ = true; window.__PROV__ = 1; }); await p.goto(`http://localhost:${port}/`); await p.waitForSelector(`[data-c="${id}"]`); 
await p.evaluate(async ([id, rival]) => { const { CHARACTERS } = await import('/shared/config.js'), i = c => CHARACTERS.findIndex(q => q.id === c); window.__rival = i(rival); document.querySelector(`[data-c="${id}"]`).click(); }, [id, rival]);
await p.waitForFunction(() => window.__lucha?.lista && window.__lucha.v?.length && window.__red.room.sim?.s, null, { timeout: 60000 });
// El rival quieto y los dos cerca, o el combate ya ganado
await p.evaluate(async ([que, rival]) => {
  const S = window.__red.room.sim, s = S.s, f = s.a[0], r = s.a[1]; for (const q of S.players.values()) q.bot = false; S.ult = [0, 0]; S.cola.forEach(c => c.clear()); s.prox = 1e6; f.x = -6000; r.x = ['e', 'super'].includes(que) ? 14000 : ['eA'].includes(que) ? 1000 : 0; f.ki = 10000; s.fase = 'lucha'; s.ft = 0;
  if (que === 'remate' || que === 'baile') { f.vic = 2; s.gana = 0; s.fase = 'ko'; s.ft = 99; s.hecho = 0; } S.pide = true; void rival;
}, [que, rival]);
await p.waitForTimeout(500);
const TECLA = { remate: [['KeyL']], e: [['KeyL']], ea: [['KeyD', 'KeyL']], eb: [['KeyA', 'KeyL']], eA: [['Space'], ['KeyL']], super: [['KeyW', 'KeyL']], baile: [] }[que], N = +process.env.FOTOS || (que === 'remate' ? 24 : 12), cada = +process.env.CADA || (que === 'remate' ? 230 : 90);
if (que === 'remate') await p.waitForFunction(() => window.__lucha.ses.s.fase === 'remate'); if (que === 'baile') await p.evaluate(() => { const S = window.__red.room.sim; S.s.hecho = 1; S.s.fase = 'ko'; S.s.ft = 71; S.pide = true; });
for (const [k, t] of TECLA.entries()) { if (k) await p.waitForTimeout(160); for (const q of t) await p.keyboard.down(q); await p.waitForTimeout(60); if (que !== 'ea' || !process.env.CARGA) for (const q of t.reverse()) await p.keyboard.up(q); }
const F = []; for (let i = 0; i < N; i++) { const t = Date.now(); F.push((await p.screenshot({ type: 'jpeg', quality: 80 })).toString('base64')); await p.waitForTimeout(Math.max(0, cada - (Date.now() - t))); }
const h = await b.newPage({ viewport: { width: 1600, height: 226 * Math.ceil(N / 4) } }); await h.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,400px)">${F.map(f => `<img width=400 src="data:image/jpeg;base64,${f}">`).join('')}`); await h.waitForTimeout(150); await mkdir(dir, { recursive: true }); await writeFile(`${dir}/${id}-${que}.png`, await h.screenshot({ fullPage: true }));
console.log(que === 'remate' ? `escena ${Math.round(await p.evaluate(() => window.__remMs || 0))} ms` : '', `${dir}/${id}-${que}.png`, fallos.length ? 'FALLOS:\n' + [...new Set(fallos)].join('\n') : 'sin fallos'); await b.close(); process.exit(0);

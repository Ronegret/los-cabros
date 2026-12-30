// Pasa a webp las capas de arte/azotea.py con el navegador (usa la letra del juego)
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), E = process.argv[3] || 'azotea', D = E === 'azotea' ? process.argv[2] : `${process.argv[2]}/${E}`, L = new URL('../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', import.meta.url), S = new URL(`../client/assets/arena/${E}/`, import.meta.url);
const b = await chromium.launch(), letra = (await readFile(L)).toString('base64');
await mkdir(S, { recursive: true });
for (const n of (await readdir(D)).filter(f => f.endsWith('.svg')).map(f => f.slice(0, -4))) {
  const svg = await readFile(`${D}/${n}.svg`, 'utf8'), [, w, h] = /width="(\d+)" height="(\d+)"/.exec(svg), p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.setContent(`<style>@font-face{font-family:Anton;src:url(data:font/woff2;base64,${letra})}body{margin:0}svg{display:block}</style>${svg}`); await p.evaluate(() => document.fonts.load('40px Anton'));
  const png = await p.screenshot({ omitBackground: true }), url = await p.evaluate(async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.86); }, png.toString('base64'));
  const f = Buffer.from(url.split(',')[1], 'base64'); await writeFile(new URL(`${n}.webp`, S), f); console.log(n, w, h, Math.round(f.length / 1024), 'KB'); await p.close();
}
await b.close();

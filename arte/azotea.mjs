// Pasa a webp las capas de arte/azotea.py con el navegador (usa la letra del juego)
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), D = process.argv[2], L = new URL('../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2', import.meta.url), S = new URL('../client/assets/lucha/azotea/', import.meta.url);
const b = await chromium.launch(), letra = (await readFile(L)).toString('base64');
for (const n of ['cielo', 'ciudad', 'azotea']) {
  const svg = await readFile(`${D}/${n}.svg`, 'utf8'), [, w, h] = /width="(\d+)" height="(\d+)"/.exec(svg), p = await b.newPage({ viewport: { width: +w, height: +h } });
  await p.setContent(`<style>@font-face{font-family:Anton;src:url(data:font/woff2;base64,${letra})}body{margin:0}svg{display:block}</style>${svg}`); await p.evaluate(() => document.fonts.load('40px Anton'));
  const png = await p.screenshot({ omitBackground: true }), url = await p.evaluate(async s => { const i = new Image(); i.src = `data:image/png;base64,${s}`; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', 0.86); }, png.toString('base64'));
  const f = Buffer.from(url.split(',')[1], 'base64'); await writeFile(new URL(`${n}.webp`, S), f); console.log(n, w, h, Math.round(f.length / 1024), 'KB'); await p.close();
}
await b.close();

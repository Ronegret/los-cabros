// Pasa los dibujos de arte/objetos/*.svg a client/assets/poderes/obj/*.webp (300 px de alto como mucho): node scripts/objetos-svg.mjs [nombres...]
import { createRequire } from 'node:module';
import { readFile, writeFile, readdir } from 'node:fs/promises';
const { chromium } = createRequire(import.meta.url)('playwright'), R = new URL('..', import.meta.url).pathname, L = process.argv.slice(2).length ? process.argv.slice(2) : (await readdir(R + 'arte/objetos')).filter(f => f.endsWith('.svg')).map(f => f.replace('.svg', ''));
const b = await chromium.launch(), p = await b.newPage();
for (const n of L) {
  const svg = (await readFile(`${R}arte/objetos/${n}.svg`, 'utf8')).replace(/(<svg[^>]*?) width="[^"]+" height="[^"]+"/, (t, a) => (/viewBox/.test(t) || !/^<svg[^>]*$/.test(a) ? a : t)), d = await p.evaluate(async svg => {
    const [, , w, h] = /viewBox="([^"]+)"/.exec(svg)[1].split(/[ ,]+/).map(Number), k = Math.max(300, h > 900 ? h : 0) / Math.max(w, h), i = new Image(), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', `<svg width="${c.width}" height="${c.height}" `)); await i.decode(); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.92);
  }, svg); await writeFile(`${R}client/assets/poderes/obj/${n}.webp`, Buffer.from(d.split(',')[1], 'base64')); console.log(n);
}
await b.close();

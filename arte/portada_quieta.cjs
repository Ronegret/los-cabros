// Saca client/portada/h.jpg y v.jpg (la portada quieta) del final de la intro. Uso: node arte/portada_quieta.cjs
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright'), R = path.join(__dirname, '../client');
const T = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
(async () => {
  const s = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<body style="margin:0"><canvas style="width:100vw;height:100vh;display:block"></canvas>'); } fs.readFile(R + q.url, (e, b) => { r.setHeader('content-type', T[path.extname(q.url)] || 'application/octet-stream'); r.statusCode = e ? 404 : 200; r.end(b); }); }).listen(0);
  const b = await chromium.launch();
  for (const [f, width, height] of [['h', 1600, 900], ['v', 720, 1558]]) { const p = await b.newPage({ viewport: { width, height } }); await p.goto(`http://localhost:${s.address().port}/`);
    await p.evaluate(async () => { const { intro } = await import('/src/intro.js'), i = await intro(document.querySelector('canvas'), f => '/portada/a/' + f, { quieto: true }); i.foto(18.4); }); await p.screenshot({ path: `${R}/portada/${f}.jpg`, quality: 84, type: 'jpeg' }); }
  await b.close(); s.close();
})();

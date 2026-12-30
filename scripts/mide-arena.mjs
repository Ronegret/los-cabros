// Mide la fluidez de la arena en este ordenador, con su navegador de verdad: node scripts/mide-arena.mjs [segundos] [puerto]
// Sirve dist-arena solo en 127.0.0.1, juega sola la máquina con 4 rivales y con 1, escribe los números y se cierra. La ventana tiene que estar a la vista.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [seg = '60', puerto = '8471'] = process.argv.slice(2), R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist-arena'), PRUEBAS = ['4', '1'], M = { html: 'text/html', webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json' };
const guion = n => `<script>(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s);while(!q('[data-j]'))await e(200);await e(800);q('[data-j="pelea"]').click();q('[data-o]').click();for(const [k,v] of [['gente','${PRUEBAS[n]}'],['nivel','Difícil']])for(let i=0;i<5&&q('[data-a="'+k+'"] b').textContent!==v;i++)q('[data-a="'+k+'"]').click();q('.listo').click();await e(700);q('[data-c="rodrigo"]').click();
while(!window.__bronca?.v?.length)await e(200);let oculta=0;const S=setInterval(()=>{oculta+=document.hidden?1:0;const s=__bronca.ses?.s;if(s)for(const f of s.a){f.ki=Math.min(10000,f.ki+60);f.vi=3}},250);await e(${seg}000);clearInterval(S);const t=[...document.querySelectorAll('pre')].map(p=>p.textContent).join('');
await fetch('/informe',{method:'POST',body:'RIVALES ${PRUEBAS[n]} | ventana '+innerWidth+'x'+innerHeight+' densidad '+devicePixelRatio+' | veces oculta '+oculta+'\\n'+t});${n + 1 < PRUEBAS.length ? `location.href='/p${n + 1}#medir'` : `document.body.innerHTML='<h1 style="color:#fff">Medida terminada. Puedes cerrar esta pestaña.</h1>'`}})()</script>`;
const s = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') { let b = ''; q.on('data', d => { b += d; }).on('end', () => { console.log(b + '\n'); r.end(); if (b.startsWith(`RIVALES ${PRUEBAS.at(-1)} `)) setTimeout(() => process.exit(0), 1500); }); return; }
  const n = u === '/' ? 0 : +(u.match(/^\/p(\d)$/)?.[1] ?? NaN), f = path.join(R, isNaN(n) ? u : 'index.html'); if (!f.startsWith(R)) { r.writeHead(403).end(); return; }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); r.end(isNaN(n) ? b : b + guion(n)); });
}).listen(+puerto, '127.0.0.1', () => console.log(`Abre http://127.0.0.1:${puerto}/#medir`));
setTimeout(() => { console.log('Sin respuesta: se cierra'); process.exit(1); }, (+seg * 2 + 120) * 1000);

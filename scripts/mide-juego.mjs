// Mide la fluidez del juego entero en este ordenador, con su navegador de verdad: node scripts/mide-juego.mjs [segundos por modo] [puerto]
// Sirve dist-juego solo en 127.0.0.1 y juega los tres modos con botones al azar. Escribe los números y se cierra. La ventana tiene que estar a la vista.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [seg = '45', puerto = '8472'] = process.argv.slice(2), R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist-juego'), M = { html: 'text/html', webp: 'image/webp', mp3: 'audio/mpeg', json: 'application/json' };
const guion = `<script>(async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),manda=b=>fetch('/informe',{method:'POST',body:b});
while(!q('[data-a=solo]'))await e(200);await e(800);q('[data-a=solo]').click();while(!window.__red?.room)await e(200);const n=window.__red;for(let i=0;i<3;i++)await n.ask('bot',{});await n.ask('bot',{level:3});
const T=['KeyA','KeyD','Space','KeyJ','KeyK','KeyL'],tecla=(t,c)=>window.dispatchEvent(new KeyboardEvent(t,{code:c,key:c.slice(-1).toLowerCase(),bubbles:true}));
for(const [m,s] of [['bronca','azotea'],['lucha','bar'],['etapas','barrio']]){await n.ask('mode',m);const r=await n.ask('start',s);let c0=performance.now();while(!(n.room.state==='playing'&&n.room.sim?.time>0)&&performance.now()-c0<30000){q('.vi-ya')?.click();await e(100);}const carga=Math.round(performance.now()-c0);await e(2500);
let F=[],a=0,oculta=0,vivo=1,otra=0;const f=t=>{if(a)F.push(t-a);a=t;if(vivo)requestAnimationFrame(f)};requestAnimationFrame(f);const fin=performance.now()+${+seg}*1000;
while(performance.now()<fin){oculta+=document.hidden||!document.hasFocus()?1:0;const c=T[Math.random()*T.length|0];tecla('keydown',c);await e(60+Math.random()*160);tecla('keyup',c);if(n.room.state==='result'){otra++;await n.ask('start',s);await e(500);}}
vivo=0;const O=[...F].sort((x,y)=>x-y),p=k=>O[Math.min(O.length-1,O.length*k|0)].toFixed(1),mas=k=>F.filter(x=>x>k).length;
await manda(m+' | ventana '+innerWidth+'x'+innerHeight+' x'+devicePixelRatio+' | carga '+carga+' ms | fps '+(1000*F.length/F.reduce((x,y)=>x+y,0)).toFixed(1)+' | mediana '+p(.5)+' p99 '+p(.99)+' peor '+O.at(-1).toFixed(0)+' ms | >34: '+mas(34)+' >50: '+mas(50)+' >100: '+mas(100)+' de '+F.length+' | reinicios '+otra+' | tirones (s:ms) '+(()=>{let t=0;return F.map(x=>[t+=x,x]).filter(q=>q[1]>50).slice(0,20).map(q=>(q[0]/1000).toFixed(1)+':'+q[1].toFixed(0)).join(' ')})()+' | sin foco '+oculta+' | nitidez '+JSON.stringify(window.__fluidez?.k??window.__fluidez?.escala??''));
await n.ask('lobby','modo');await e(1500);}
await manda('FIN');document.body.innerHTML='<h1 style="color:#fff">Medida terminada. Puedes cerrar esta pestaña.</h1>';})().catch(x=>fetch('/informe',{method:'POST',body:'ERROR '+x.stack}))</script>`;
http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') { let b = ''; q.on('data', d => { b += d; }).on('end', () => { console.log(b); r.end(); if (/^(FIN|ERROR)/.test(b)) setTimeout(() => process.exit(0), 1000); }); return; }
  const f = path.join(R, u === '/' ? 'index.html' : u); if (!f.startsWith(R)) { r.writeHead(403).end(); return; }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': M[f.split('.').pop()] || 'application/octet-stream' }); r.end(u === '/' ? b + guion : b); });
}).listen(+puerto, '127.0.0.1', () => console.log(`Abre http://127.0.0.1:${puerto}/`));
setTimeout(() => { console.log('Sin respuesta: se cierra'); process.exit(1); }, (+seg * 3 + 150) * 1000);

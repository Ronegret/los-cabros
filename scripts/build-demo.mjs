// Empaqueta la versión en solitario en dist/: un HTML y la carpeta music. Sin la carpeta también funciona, con música sintetizada: npm run build:demo
import { build } from 'esbuild';
import { readFile, writeFile, readdir, mkdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(R, ...p);
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', json: 'application/json', woff2: 'font/woff2' };
const data = async f => `data:${MIME[path.extname(f).slice(1)]};base64,${(await readFile(f)).toString('base64')}`;
const inline = s => s.replace(/<\/script/gi, '<\\/script');

const files = {};
for (const f of (await readdir(at('client/img'))).filter(f => f.endsWith('.webp'))) files[`img/${f}`] = await data(at('client/img', f));
for (const f of await readdir(at('client/assets'), { recursive: true }).catch(() => [])) if (MIME[path.extname(f).slice(1)]) { const k = f.split(path.sep).join('/'); files[k] = /^music\/.*mp3$/.test(k) ? k : await data(at('client/assets', f)); } // la música va en archivos aparte
for (const f of ['h.jpg', 'v.jpg', 'logo.webp']) files[`portada/${f}`] = await data(at('client/portada', f));

let css = await readFile(at('client/src/estilo.css'), 'utf8') + await readFile(at('client/src/lobby.css'), 'utf8') + await readFile(at('client/src/marcador.css'), 'utf8') + await readFile(at('client/src/portada.css'), 'utf8') + await readFile(at('client/src/controles.css'), 'utf8');
for (const [m, f] of css.matchAll(/url\(\/fonts\/([^)]+)\)/g)) css = css.replace(m, `url(${await data(at('node_modules/@fontsource', f))})`);
const js = (await build({ entryPoints: [at('client/src/main.js')], bundle: true, format: 'esm', write: false, target: 'es2022' })).outputFiles[0].text;
const phaser = await readFile(at('node_modules/phaser/dist/phaser.min.js'), 'utf8');

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>Los Cabros</title>
<meta name="claude:search" content="Juego de navegador en 2D de pelea y plataformas con dibujo de cómic. Tres modos: arena contra varios rivales, duelo uno contra uno y aventura por niveles con jefes. Se juega con teclado o con mandos táctiles contra la máquina.">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<style>${css}</style></head><body><div id="juego"></div><div id="ui"></div>
<script>window.__DEMO__=true;window.__ARCHIVOS__=${JSON.stringify(files)}</script>
<script>${inline(phaser)}</script>
<script type="module">${inline(js)}</script></body></html>`;
await mkdir(at('dist'), { recursive: true });
await cp(at('client/assets/music'), at('dist/music'), { recursive: true }).catch(() => {});
await writeFile(at('dist/index.html'), html);
console.log(`dist/index.html ${(html.length / 1e6).toFixed(1)} MB`);

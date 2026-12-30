// Empaqueta la versión en solitario en dist/: un HTML y la carpeta music. Sin la carpeta también funciona, con música sintetizada: npm run build:demo
import { build } from 'esbuild';
import { readFile, writeFile, readdir, mkdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(R, ...p);
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', json: 'application/json', woff2: 'font/woff2' };
const data = async f => `data:${MIME[path.extname(f).slice(1)]};base64,${(await readFile(f)).toString('base64')}`;
const inline = s => s.replace(/<\/script/gi, '<\\/script');

const suelto = /^(lucha|aventura)\/[^/]+\.webp$/; // hojas de fotogramas: en archivos aparte para que la página pese poco
const files = {}, V = process.argv[2] === 'etapa', AR = process.argv[2] === 'arena', D = process.argv[2] === 'duelo' || V || AR, SALE = V ? 'dist-etapa' : AR ? 'dist-arena' : D ? 'dist-duelo' : 'dist'; // «duelo»: solo la pelea nueva, para probarla antes de publicarla
const valeArena = k => !/^lucha\/tono|-hd-/.test(k) && /^(sfx|lucha\/(?!bar\/(?!fondo)))|^poderes\/(fx|obj|cara)\/|^titulos\/(a-pelear|gana-|ko|vs)|^marcador\/|^img\/(cara|ficha)-|^characters\/[a-z]+\/(special|idle)\.webp|^music\/(arena|victory|menu)\.mp3|loops/.test(k);
const valeE = k => /^lucha\/([^/]+\.webp|cara\/)|^(aventura|sfx|bosses\/(promesas|frigotron))\/|^backgrounds\/(azotea|barrio)|^poderes\/fx\/|^poderes\/obj\/(rodrigo|charles|cosa|cabro|jarra)_|^img\/cara-|^characters\/(tono|carreno)\/(idle|win)\.webp|^music\/(w0|w2|boss|victory|menu)\.mp3|loops/.test(k);
const vale = k => V ? valeE(k) : AR ? valeArena(k) : !D || !/tono/.test(k) && /^(lucha|sfx)\/|^poderes\/fx\/|^poderes\/obj\/(rodrigo|charles|cosa|cabro|jarra)_|^titulos\/(a-pelear|gana-(rodrigo|charles)|ko|vs)|^marcador\/|^img\/(cara|ficha)-(rodrigo|charles)|^characters\/(rodrigo|charles)\/(special|idle)\.webp|^music\/(duelo|victory|menu)\.mp3|loops/.test(k);
for (const f of (await readdir(at('client/img'))).filter(f => f.endsWith('.webp') && vale(`img/${f}`))) files[`img/${f}`] = await data(at('client/img', f));
for (const f of await readdir(at('client/assets'), { recursive: true }).catch(() => [])) if (MIME[path.extname(f).slice(1)]) { const k = f.split(path.sep).join('/'); if (vale(k)) files[k] = /^music\/.*mp3$/.test(k) || (D && suelto.test(k)) ? k : await data(at('client/assets', f)); } // la música va en archivos aparte
for (const f of ['h.jpg', 'v.jpg', 'logo.webp']) files[`portada/${f}`] = await data(at('client/portada', f));

let css = await readFile(at('client/src/estilo.css'), 'utf8') + await readFile(at('client/src/lobby.css'), 'utf8') + await readFile(at('client/src/marcador.css'), 'utf8') + await readFile(at('client/src/portada.css'), 'utf8') + await readFile(at('client/src/controles.css'), 'utf8') + await readFile(at('client/src/aventura/aventura.css'), 'utf8');
for (const [m, f] of css.matchAll(/url\(\/fonts\/([^)]+)\)/g)) css = css.replace(m, `url(${await data(at('node_modules/@fontsource', f))})`);
const js = (await build({ entryPoints: [at('client/src/main.js')], bundle: true, format: 'esm', write: false, target: 'es2022' })).outputFiles[0].text;
const phaser = await readFile(at('node_modules/phaser/dist/phaser.min.js'), 'utf8');

const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>${V ? 'Los Cabros: aventura por etapas' : AR ? 'Los Cabros: arena nueva' : D ? 'Los Cabros: duelo nuevo' : 'Los Cabros'}</title>${V ? '<meta name="claude:search" content="Juego de aventura en cómic por etapas, de avanzar y pegar (beat em up). Eliges a Rodrigo o a Charles, cruzas la calle de los bares y un polígono con cintas y prensas, y peleas con los jefes Don Promesas y Frigotrón. Con teclado, mando o móvil.">' : AR ? '<meta name="claude:search" content="Juego de lucha en dibujo de cómic para probar una arena en la azotea de un bar, de dos a cinco luchadores contra la máquina. Se elige personaje, rivales y dificultad; gana quien no sale volando de la pantalla. Caen objetos que se recogen y se tiran. Pelea de plataformas tipo Smash, con teclado, mando o pantalla táctil.">' : ''}
<meta name="claude:search" content="${V ? 'Dos etapas de la aventura de Los Cabros: Rodrigo y Charles cruzan el barrio y el polígono a golpes para rescatar a Toño y a El Carreño. Acción 2D con dibujo de cómic, plataformas y jefe final. Teclado, mando o táctil.' : AR ? 'Juego de pelea 2D de 2 a 5 cabros en la azotea de un bar, con dibujo de cómic: manda a los demás a la calle, tira plátanos, barriles y cajas de vino. Se juega contra la máquina con teclado, mando o controles táctiles.' : D ? 'Juego de lucha 2D uno contra uno con dibujo de cómic en un bar: Rodrigo contra Charles, con combos, poderes y súper. Se juega contra la máquina con teclado, mando o controles táctiles.' : 'Juego de navegador en 2D de pelea y plataformas con dibujo de cómic. Tres modos: arena contra varios rivales, duelo uno contra uno y aventura por niveles con jefes. Se juega con teclado o con mandos táctiles contra la máquina.'}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<style>${css}</style></head><body><div id="juego"></div><div id="ui"></div>
<script>window.__DEMO__=true;${V ? 'window.__ETAPA__=true;' : AR ? 'window.__ARENA__=true;' : D ? 'window.__DUELO__=true;' : ''}window.__ARCHIVOS__=${JSON.stringify(files)}</script>
<script>${inline(phaser)}</script>
<script type="module">${inline(js)}</script></body></html>`;
await mkdir(at(SALE), { recursive: true });
await cp(at('client/assets/music'), at(SALE, 'music'), { recursive: true, filter: f => !D || !/mp3$/.test(f) || (V ? /(w0|w2|boss|victory|menu)\.mp3$/ : AR ? /(arena|victory|menu)\.mp3$/ : /(duelo|victory|menu)\.mp3$/).test(f) }).catch(() => {});
if (D) for (const k in files) if (suelto.test(k)) await cp(at('client/assets', k), at(SALE, k));
await writeFile(at(SALE, 'index.html'), html);
console.log(`${SALE}/index.html ${(html.length / 1e6).toFixed(1)} MB`);

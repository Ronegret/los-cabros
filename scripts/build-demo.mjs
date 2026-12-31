// Empaqueta la versión en solitario en dist/: un HTML y la carpeta music. Sin la carpeta también funciona, con música sintetizada: npm run build:demo
import { statSync } from 'node:fs';
import { build } from 'esbuild';
import { readFile, writeFile, readdir, mkdir, cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(R, ...p);
const MIME = { webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', json: 'application/json', woff2: 'font/woff2' };
const data = async f => `data:${MIME[path.extname(f).slice(1)]};base64,${(await readFile(f)).toString('base64')}`;
const inline = s => s.replace(/<\/script/gi, '<\\/script');

const suelto = process.argv[2] === 'etapa' ? /^((lucha|aventura)\/[^/]+|(characters|bosses|sala)\/.+)\.webp$/ : /^(lucha|aventura)\/[^/]+\.webp$/; // hojas de fotogramas: en archivos aparte para que la página pese poco
const files = {}, V = process.argv[2] === 'etapa', AR = process.argv[2] === 'arena', J = process.argv[2] === 'juego', D = process.argv[2] === 'duelo' || V || AR, SALE = J ? 'dist-juego' : V ? 'dist-etapa' : AR ? 'dist-arena' : D ? 'dist-duelo' : 'dist'; // «duelo»: solo la pelea nueva, para probarla antes de publicarla
const valeArena = k => !/-hd-/.test(k) && /^(sfx|lucha\/(?!(bar|playa|feria)\/(?!fondo)))|^poderes\/(fx|obj|cara)\/|^titulos\/(a-pelear|gana-|ko|vs)|^marcador\/|^img\/(cara|ficha)-|^characters\/[a-z]+\/(special|idle)\.webp|^music\/(arena\w*|fiesta|cabrotiti|victory|menu)\.mp3|loops/.test(k);
const valeE = k => /^lucha\/([^/]+\.webp|cara\/)|^(aventura|sfx|bosses\/(promesas|frigotron|gordzilla|batidora|revisor|dolorosa))\/|^characters\/(migue|polonio|vegano)\/(run1|run2|attack)\.webp|^backgrounds\/(azotea|barrio)|^poderes\/(fx|cara)\/|^poderes\/obj\/((rodrigo|charles|tono|carreno|isa|migue|luis|vegano|sammy|jano|polonio|peter|cosa|cabro|jarra)_|peter_sillon)|^poderes\/cara\/migue\.webp|^img\/cara-|^characters\/(tono|carreno|jano|sammy|luis|isa|migue|luis|polonio|vegano|peter)\/(idle|win|hurt|jump|special)\.webp|^sala\/(rodrigo|rodrigo-golpe|charles|charles-gana|cartel-etapas)\.webp|^music\/(w0|w1|w2|arena|duelo|boss|victory|menu|select|barrio|poligono|paseo|feria|metro|torre)\.mp3|loops/.test(k);
const valeD = k => !/^lucha\/(azotea|noria|bodega)\/|^sfx\/arena-/.test(k) && /^(lucha|sfx)\/|^poderes\/(fx|cara)\/|^poderes\/obj\/(rodrigo|charles|tono|carreno|isa|migue|luis|vegano|sammy|jano|polonio|peter|cosa|cabro|jarra)_|^titulos\/(a-pelear|gana-(rodrigo|charles|tono|carreno|isa|migue|luis|vegano|sammy|jano|polonio|peter)|ko|vs)|^marcador\/|^img\/(cara|ficha)-(rodrigo|charles|tono|carreno|isa|migue|luis|vegano|sammy|jano|polonio|peter)|^characters\/(rodrigo|charles|tono|carreno|isa|migue|luis|vegano|sammy|jano|polonio|peter)\/(special|idle)\.webp|^music\/(duelo\w*|cabrotiti|victory|menu)\.mp3|loops/.test(k);
const suma = k => /^aventura\//.test(k) && statSync(at('client/assets', k)).size < 13000; // los pequeños de la calle van en su paquete: la página admite 512 archivos como mucho
const sitio = k => k.match(/^lucha\/([a-z]+)\/(?!mini|ciudad)/)?.[1], lugar = k => J && ![undefined, 'cara', 'busto', 'fuegos'].includes(sitio(k)) && `lucha/${sitio(k)}.json`; // cada escenario, en su paquete: solo baja el elegido
const fuera = k => J && !lugar(k) && /^(lucha|aventura|bosses|sala|titulos)\/|^sfx\/amb-/.test(k) && !suma(k); // «juego»: la sala con los tres modos nuevos. Los dibujos van en archivos aparte y cada pantalla baja solo los suyos
const paquete = k => lugar(k) || (!J || /^(music|portada|sfx)\//.test(k) || fuera(k) ? '' : /^(characters|bosses|aventura)\//.test(k) ? 'aventura.json' : 'pelea.json'); // los pequeños de las peleas, en dos paquetes que llegan mientras se elige cabro
const vale = k => J ? !/^backgrounds\/|^bosses\/[a-z]+\/(idle|attack|special|hurt)|^characters\/[a-z]+\/anim/.test(k) && (/^(sala\/|titulos\/|music\/select|characters\/(migue|polonio|vegano|tono|carreno|jano|sammy|luis|isa|peter)\/)/.test(k) || valeE(k) || valeArena(k) || valeD(k)) : V ? valeE(k) : AR ? valeArena(k) : !D || valeD(k);
for (const f of (await readdir(at('client/img'))).filter(f => f.endsWith('.webp') && vale(`img/${f}`))) files[`img/${f}`] = await data(at('client/img', f));
for (const f of await readdir(at('client/assets'), { recursive: true }).catch(() => [])) if (MIME[path.extname(f).slice(1)]) { const k = f.split(path.sep).join('/'); if (vale(k)) files[k] = /^music\/.*mp3$/.test(k) || (D && suelto.test(k)) || fuera(k) ? k : await data(at('client/assets', f)); } // la música va en archivos aparte
for (const f of ['h.jpg', 'v.jpg', 'logo.webp']) files[`portada/${f}`] = await data(at('client/portada', f));

let css = await readFile(at('client/src/estilo.css'), 'utf8') + await readFile(at('client/src/lobby.css'), 'utf8') + await readFile(at('client/src/marcador.css'), 'utf8') + await readFile(at('client/src/portada.css'), 'utf8') + await readFile(at('client/src/controles.css'), 'utf8') + await readFile(at('client/src/aventura/aventura.css'), 'utf8');
for (const [m, f] of css.matchAll(/url\(\/fonts\/([^)]+)\)/g)) css = css.replace(m, `url(${await data(at('node_modules/@fontsource', f))})`);
const js = (await build({ entryPoints: [at('client/src/main.js')], bundle: true, format: 'esm', write: false, target: 'es2022', minifyWhitespace: J, minifySyntax: J })).outputFiles[0].text;
const phaser = await readFile(at('node_modules/phaser/dist/phaser.min.js'), 'utf8');

const packs = {}; for (const k in files) { const p = paquete(k); if (p) { (packs[p] ??= {})[k] = files[k]; files[k] = ''; } }
const pide = Object.keys(packs).length ? `
{ const P = {}, baja = f => (P[f] ??= fetch(f, { priority: 'low' }).then(async r => { if (!r.ok) throw new Error(f); Object.assign(window.__ARCHIVOS__, await r.json()); }).catch(e => { delete P[f]; throw e; }));
  const hay = ${JSON.stringify(Object.keys(packs))};
  window.__PIDE__ = (modo, sitio) => Promise.all(['pelea.json', ...(modo === 'etapas' ? ['aventura.json'] : []), ...hay.filter(f => modo && modo !== 'etapas' && f === "lucha/" + sitio + ".json")].map(baja));
  const ya = () => setTimeout(() => window.__PIDE__().catch(() => {}), 5000); if (document.readyState === 'complete') ya(); else addEventListener('load', ya); }` : '';
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>${V ? 'Los Cabros: aventura por etapas' : AR ? 'Los Cabros: arena nueva' : D ? 'Los Cabros: duelo nuevo' : J ? 'Los Cabros: el juego con sala y tres modos' : 'Los Cabros'}</title>${V ? '<meta name="claude:search" content="Juego de aventura en cómic por etapas, de avanzar y pegar (beat em up). Eliges a Rodrigo o a Charles, cruzas la calle de los bares, un polígono, el paseo marítimo, una feria de noche, el metro y la torre de un banco, y peleas con seis jefes. Con teclado, mando o móvil.">' : AR ? '<meta name="claude:search" content="Juego de lucha en dibujo de cómic para probar una arena en la azotea de un bar, de dos a cinco luchadores contra la máquina. Se elige personaje, rivales y dificultad; gana quien no sale volando de la pantalla. Caen objetos que se recogen y se tiran. Pelea de plataformas tipo Smash, con teclado, mando o pantalla táctil.">' : ''}
<meta name="claude:search" content="${V ? 'Seis etapas de la aventura de Los Cabros: Rodrigo y Charles cruzan el barrio, el polígono, la playa, la feria, el metro y la torre del banco a golpes para rescatar a sus amigos. Acción 2D con dibujo de cómic, plataformas y jefe final. Teclado, mando o táctil.' : AR ? 'Juego de pelea 2D de 2 a 5 cabros en la azotea de un bar, con dibujo de cómic: manda a los demás a la calle, tira plátanos, barriles y cajas de vino. Se juega contra la máquina con teclado, mando o controles táctiles.' : D ? 'Juego de lucha 2D uno contra uno con dibujo de cómic en un bar: Rodrigo, Charles, Toño, El Carreño, Isa, Migue y Luis, con combos, poderes y súper. Se juega contra la máquina con teclado, mando o controles táctiles.' : J ? 'Los Cabros completo para probarlo contra la máquina: portada, sala para elegir cabro y rivales, y tres modos en dibujo de cómic: arena de 2 a 5 en una azotea, duelo uno contra uno por turnos y aventura por etapas con jefes. Teclado, mando o táctil.' : 'Juego de navegador en 2D de pelea y plataformas con dibujo de cómic. Tres modos: arena contra varios rivales, duelo uno contra uno y aventura por niveles con jefes. Se juega con teclado o con mandos táctiles contra la máquina.'}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<style>${css}</style></head><body><div id="juego"></div><div id="ui">${J ? '<p style="position:absolute;inset:0;display:grid;place-items:center;margin:0;color:#ffe9c0;font:400 28px Anton,Impact,sans-serif">Abriendo el bar…</p>' : ''}</div>
<script>window.__DEMO__=true;${V ? 'window.__ETAPA__=true;' : AR ? 'window.__ARENA__=true;' : D ? 'window.__DUELO__=true;' : ''}window.__ARCHIVOS__=${JSON.stringify(files)}</script>
<script>${inline(phaser)}</script>
<script type="module">${inline(js)}${pide}</script></body></html>`;
await mkdir(at(SALE), { recursive: true });
await cp(at('client/assets/music'), at(SALE, 'music'), { recursive: true, filter: f => !(D || J) || !/mp3$/.test(f) || (J ? /(\w+)\.mp3$/ : V ? /(w0|w1|w2|arena|duelo|boss|victory|menu|select|barrio|poligono|paseo|feria|metro|torre)\.mp3$/ : AR ? /(arena\w*|fiesta|cabrotiti|victory|menu)\.mp3$/ : /(duelo\w*|cabrotiti|victory|menu)\.mp3$/).test(f) }).catch(() => {});
if (D || J) for (const k in files) if (J ? fuera(k) && files[k] === k : suelto.test(k)) await cp(at('client/assets', k), at(SALE, k));
if (J) await cp(at('client/portada/a'), at(SALE, 'portada/a'), { recursive: true }); // la intro de la portada, suelta
await writeFile(at(SALE, 'index.html'), html); for (const p in packs) await writeFile(at(SALE, p), JSON.stringify(packs[p]));
console.log(`${SALE}/index.html ${(html.length / 1e6).toFixed(1)} MB`);

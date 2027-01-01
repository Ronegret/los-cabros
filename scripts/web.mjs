// La web del juego sin servidor: portada, dibujos y código en dist-web/. Se sirve desde un sitio que no se duerme y
// habla con el servidor de las salas, cuya dirección va en SERVIDOR: SERVIDOR=https://… node scripts/web.mjs
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(R, ...p), S = at('dist-web'), servidor = (process.env.SERVIDOR || '').replace(/\/$/, '');
if (!/^https?:\/\/[\w.:-]+$/.test(servidor)) throw new Error('Falta SERVIDOR, la dirección del servidor de las salas.');
await rm(S, { recursive: true, force: true }); await mkdir(S);
await cp(at('client'), S, { recursive: true }); await cp(at('shared'), path.join(S, 'shared'), { recursive: true });
const lleva = async (de, a) => { await mkdir(path.dirname(path.join(S, a)), { recursive: true }); await cp(at('node_modules', de), path.join(S, a)); };
await lleva('phaser/dist/phaser.min.js', 'vendor/phaser.js'); await lleva('socket.io/client-dist/socket.io.min.js', 'socket.io/socket.io.js');
for (const [, f] of (await readFile(at('client/src/estilo.css'), 'utf8')).matchAll(/url\(\/fonts\/([^)]+)\)/g)) await lleva(`@fontsource/${f}`, `fonts/${f}`);
const todo = await readdir(at('client/assets'), { recursive: true }); await writeFile(path.join(S, 'assets.json'), JSON.stringify(todo.map(f => f.split(path.sep).join('/')).filter(f => /\.(jpg|png|webp|mp3|json)$/.test(f))));
const html = await readFile(at('client/index.html'), 'utf8'), va = html.replace('<script src="vendor/phaser.js">', `<script>window.__SERVIDOR__=${JSON.stringify(servidor)};${process.env.AMIGOS !== 'no' ? '' : 'window.__SIN_AMIGOS__=true;'}</script>\n<script src="vendor/phaser.js">`);
if (va === html) throw new Error('No encuentro dónde poner la dirección del servidor.'); await writeFile(path.join(S, 'index.html'), va); console.log(`dist-web lista, con las salas en ${servidor}`);

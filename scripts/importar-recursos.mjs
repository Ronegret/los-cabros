// Prepara los recursos originales para el navegador: node scripts/importar-recursos.mjs <carpeta assets>   (necesita ffmpeg)
// Audio: MP3, porque los iPhone algo antiguos no abren OGG. La música lleva 0,3 s repetidos al final y loops.json
// guarda su duración exacta: así el bucle empalma limpio aunque el MP3 añada silencio en los extremos.
import { execFileSync as run } from 'node:child_process';
import { readdirSync, mkdirSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2]; if (!src) { console.error('Falta la carpeta de origen'); process.exit(1); }
const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '../client/assets');
const ff = (...a) => run('ffmpeg', ['-v', 'error', '-y', ...a]);
const list = d => (existsSync(path.join(src, d)) ? readdirSync(path.join(src, d)) : []);
const loops = {};
mkdirSync(path.join(out, 'music'), { recursive: true }); mkdirSync(path.join(out, 'sfx'), { recursive: true });
for (const f of list('music').filter(f => f.endsWith('.ogg'))) {
  const a = path.join(src, 'music', f), n = path.basename(f, '.ogg'), o = path.join(out, 'music', `${n}.mp3`);
  if (n === 'victory') { ff('-i', a, '-b:a', '96k', o); continue; }
  loops[n] = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a]).toString();
  ff('-i', a, '-filter_complex', '[0]asplit[x][y];[y]atrim=0:0.3[z];[x][z]concat=n=2:v=0:a=1', '-b:a', '96k', o);
}
writeFileSync(path.join(out, 'music/loops.json'), JSON.stringify(loops, null, 1));
for (const f of list('sfx').filter(f => f.endsWith('.ogg'))) ff('-i', path.join(src, 'sfx', f), '-b:a', '80k', path.join(out, 'sfx', f.replace('.ogg', '.mp3')));
if (list('backgrounds').length) mkdirSync(path.join(out, 'backgrounds'), { recursive: true });
for (const f of list('backgrounds').filter(f => f.endsWith('.jpg'))) copyFileSync(path.join(src, 'backgrounds', f), path.join(out, 'backgrounds', f));
for (const c of list('characters')) for (const f of list(`characters/${c}`).filter(f => f.endsWith('.png'))) { mkdirSync(path.join(out, 'characters', c), { recursive: true }); copyFileSync(path.join(src, 'characters', c, f), path.join(out, 'characters', c, f)); }
console.log('Recursos listos en client/assets');

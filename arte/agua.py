# Junta el agua y la lejía de los balcones (dibujos de diseño: agua_dibuja.py) en una hoja. python3 arte/agua.py
import json, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent; AN = {'chorro': (110, 330), 'salpicon': (260, 232), 'charco': (180, 60)}
W = 2048; x = y = al = 0; P = {}; im = Image.new('RGBA', (W, 4096))
for f in sorted((R / 'arte/pintados/agua').glob('*.webp')):
    m = Image.open(f).convert('RGBA'); a = AN[f.stem.split('-')[1]]; b = m.getchannel('A').point(lambda v: 255 * (v > 6)).getbbox()
    if b[0] == 0 or b[1] == 0 or b[2] == m.width or b[3] == m.height: print('OJO, toca el borde:', f.stem, b, m.size)
    m = m.crop(b)
    if x + m.width + 4 > W: x = 0; y += al + 4; al = 0
    im.paste(m, (x, y)); P[f.stem.replace('-', '_')] = [x, y, m.width, m.height, a[0] - b[0], a[1] - b[1]]; x += m.width + 4; al = max(al, m.height)
im = im.crop((0, 0, W, y + al + 2)); im.save(R / 'client/assets/aventura/agua.webp', quality=92, method=6); print(im.size)
H = R / 'client/src/aventura/hoja.js'; T = [l for l in H.read_text().split('\n') if l and not l.startswith('export const AGUA =')]; H.write_text('\n'.join(T + ['export const AGUA = ' + json.dumps(P, separators=(',', ':')) + ';']) + '\n')

# Junta las monedas y premios (oro.webp) y los fuegos artificiales (fuegos.webp), dibujos de diseño (oro_dibuja.py, fuegos_dibuja.py). python3 arte/oro.py
import json, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent; A = R / 'arte/pintados'
def junta(L, W, sale, marca):
    x = y = al = 0; P = {}; im = Image.new('RGBA', (W, 4096))
    for n, m, ox, oy in L:
        if x + m.width + 4 > W: x = 0; y += al + 4; al = 0
        im.paste(m, (x, y)); P[n] = [x, y, m.width, m.height, ox, oy]; x += m.width + 4; al = max(al, m.height)
    im = im.crop((0, 0, W, y + al + 2)); im.save(R / f'client/assets/aventura/{sale}.webp', quality=92, method=6); print(sale, im.size)
    H = R / 'client/src/aventura/hoja.js'; T = [l for l in H.read_text().split('\n') if l and not l.startswith(f'export const {marca} =')]; H.write_text('\n'.join(T + [f'export const {marca} = ' + json.dumps(P, separators=(',', ':')) + ';']) + '\n')
def tira(f, n): m = Image.open(f).convert('RGBA'); w = m.width // n; return [m.crop((i * w, 0, i * w + w, m.height)) for i in range(n)]
L = [(f'oro{i}', m, 60, 60) for i, m in enumerate(tira(A / 'oro/moneda.webp', 8))] + [(f'brillo{i}', m, 60, 60) for i, m in enumerate(tira(A / 'oro/destello.webp', 4))]
for n in ('billete', 'lingote', 'saco'): m = Image.open(A / f'oro/{n}.webp').convert('RGBA'); L.append((n, m, m.width // 2, m.height // 2))
for n, f, h in (('burger', 'burger', 128), ('agua', 'agua_botella', 150), ('chupito', 'chupito_rojo', 116)):  # apoyados abajo; h, alto en la hoja
    m = Image.open(A / f'oro/{f}.webp').convert('RGBa'); m = m.resize((round(m.width * h / m.height), h), Image.LANCZOS).convert('RGBA'); L.append((n, m, m.width // 2, h - 4))
junta(L, 1024, 'oro', 'ORO')
G = 332; junta([(f'fuego_{c}{i}', m.convert('RGBa').resize((G, G), Image.LANCZOS).convert('RGBA'), G // 2, G // 2) for c in ('oro', 'rojo', 'verde', 'azul') for i, m in enumerate(tira(A / f'fuegos/fuego-{c}.webp', 9))], 2048, 'fuegos', 'FUEGOS')

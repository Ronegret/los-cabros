# Objetos pintados que sustituyen a los de las hojas viejas: cosas10.webp y OBJETOS_NUEVOS en hoja.js. Cada uno sale del mismo tamaño en pantalla que el que quita.
# python3 arte/objetos_pinokio.py   (los dibujos, en arte/objetos-pinokio)
import re, json, pathlib
from PIL import Image
R = pathlib.Path(__file__).resolve().parent; HJ = R.parent / 'client/src/aventura/hoja.js'
# nombre en el juego: (dibujo, hoja de la que se toma el tamaño, se ajusta por alto o ancho)
Q = dict(barril=('barril_aventura', 'HOJA', 'h'), bidon=('bidon', 'HOJA', 'h'), semilla=('semilla', 'HOJA', 'h'), burger=('burger', 'ORO', 'h'), agua=('agua_botella', 'ORO', 'h'), chupito=('chupito_rojo', 'ORO', 'h'), regalo=('regalo', 'HOJA', 'h'), regalos=('regalos', 'FERIA', 'h'), nevera=('nevera', 'COSTA', 'w'), papelera=('papelera_calle', 'METRO', 'w'), archivador=('archivador', 'TORRE', 'h'), jaula=('jaula', 'HOJA', 'h'), llave=('llave', 'HOJA', 'h'), lazo=('lazo', 'FERIA', 'h'), plato=('plato', 'COSTA', 'w'))
s = HJ.read_text(); H = {m[1]: json.loads(m[2]) for m in re.finditer(r'export const (\w+) = (\{"\w+":\[.*?\]\});', s)}
L = []
for n, (f, h, e) in Q.items():
    _, _, w0, h0, px, py = H[h][n]; k = 1.15 if h == 'ORO' else 1  # las monedas y la comida se pintan a 0,23 y no a 0,2
    im = Image.open(R / f'objetos-pinokio/{f}.webp').convert('RGBA'); im = im.crop(im.getbbox()); z = k * (h0 / im.height if e == 'h' else w0 / im.width)
    im = im.convert('RGBa').resize((round(im.width * z), round(im.height * z)), Image.LANCZOS).convert('RGBA'); L.append((n, im, px / w0, py / h0))
L.sort(key=lambda q: -q[1].height); x = y = alto = 0; D = {}; W = 2048; P = []
for n, im, a, b in L:
    if x + im.width > W: x, y, alto = 0, y + alto + 4, 0
    P.append((im, x, y)); D[n] = [x, y, im.width, im.height, round(im.width * a), round(im.height * b)]; x += im.width + 4; alto = max(alto, im.height)
S = Image.new('RGBA', (max(q[1] + q[0].width for q in P), y + alto)); [S.paste(im, (a, b)) for im, a, b in P]
S.save(R.parent / 'client/assets/aventura/cosas10.webp', quality=92, method=6); print(S.size, D)
l = 'export const OBJETOS_NUEVOS = ' + json.dumps(D, separators=(',', ':')) + ';\n'; s = re.sub(r'export const OBJETOS_NUEVOS = .*\n', '', s); HJ.write_text(s.rstrip('\n') + '\n' + l)

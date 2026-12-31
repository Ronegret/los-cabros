"""Cabros de cuerpo entero para la sala, el selector y los carteles.
python3 arte/sala.py <los-doce-comic.jpg> <carpeta dibujado>   ->  client/assets/sala/<id>[-pose].webp
Los que ya tienen dibujos propios usan los suyos (guardia, golpe y celebración); el resto, su figura de la lámina de los doce."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
SALE = os.path.join(os.path.dirname(__file__), '../client/assets/sala'); ALTO = 640
IDS = ['rodrigo', 'charles', 'migue', 'polonio', 'tono', 'vegano', 'carreno', 'luis', 'isa', 'jano', 'peter', 'sammy']
def guarda(im, n, alto=ALTO):
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()); k = alto / im.height
    im.resize((round(im.width * k), alto), Image.LANCZOS).save(f'{SALE}/{n}.webp', quality=88, method=6); print(n, im.size)
hoja = Image.open(sys.argv[1]).convert('RGB'); X, Y, W, H = [28, 622, 1216, 1812], [224, 1095, 1964], 560, 762
for i, c in enumerate(IDS):
    x, y = X[i % 4], Y[i // 4]; im = hoja.crop((x, y, x + W, y + H)); a = np.asarray(im).astype(int); bg = np.median(a[:30, :30].reshape(-1, 3), 0)
    d = np.abs(a - bg).max(2); L, n = nd.label(d < 12); borde = set(np.unique(np.r_[L[0], L[-1], L[:, 0], L[:, -1]])) - {0}
    fuera = np.isin(L, list(borde)); T = np.bincount(L.ravel())  # los huecos cerrados entre brazo y cuerpo tienen justo el color del fondo
    for q in range(1, n + 1):
        if q not in borde and T[q] > 300 and np.abs(np.median(a[L == q], 0) - bg).max() < 3: fuera |= L == q
    s, _ = nd.label(~fuera); s = s == np.argmax(np.bincount(s.ravel())[1:]) + 1
    m = Image.fromarray((nd.binary_erosion(s, iterations=2) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.9)); im = im.convert('RGBA'); im.putalpha(m); guarda(im, c)
D = sys.argv[2]
for c, P in {'rodrigo': {'': 'reposo_00', '-golpe': 'directo_02'}, 'charles': {'': 'reposo_00', '-golpe': 'directo_02', '-gana': 'burla_04'}, 'carreno': {'': 'reposo_00', '-golpe': 'directo_02'}}.items():
    for p, f in P.items(): guarda(Image.open(f'{D}/{c}/{f}.png').convert('RGBA'), c + p)
# Fondos de los tres carteles, con los escenarios del juego
A = os.path.join(SALE, '..'); abre = lambda f: Image.open(f'{A}/{f}.webp').convert('RGBA')
def ancho(f, w): im = abre(f); return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
def cartel(n, capas):
    o = Image.new('RGBA', (800, 620)); [o.alpha_composite(im, (max(0, x), max(0, y)), (max(0, -x), max(0, -y))) for im, x, y in capas]; o.convert('RGB').save(f'{SALE}/cartel-{n}.webp', quality=82, method=6)
cartel('lucha', [(ancho('lucha/bar/fondo', 1240), -220, -60)])
cartel('bronca', [(ancho('lucha/azotea/cielo', 1110), -150, 0), (ancho('lucha/azotea/ciudad', 1100), -150, 170), (ancho('lucha/azotea/azotea', 1000), -100, 60)])
cartel('etapas', [(ancho('aventura/cielo2', 1110), -310, 0), (ancho('aventura/lejos', 1100), -100, 190), (ancho('aventura/casa_bar', 720), -90, 40), (ancho('aventura/casa_kebab', 860), 625, 65), (ancho('aventura/suelo', 800), 0, 530)])

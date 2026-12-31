# Carteles de las seis etapas anchas y del modo arena con los fondos pintados: python3 arte/lugares_pintados.py <carpeta listos>
import sys
import cv2, numpy as np
from PIL import Image
# En apaisado los cabros y el título tapan los rótulos: allí va la versión «-liso», con los letreros del centro en blanco
LETRAS = {'poligono2': [(420, 450, 785, 515)], 'paseo2': [(400, 240, 795, 345), (535, 538, 680, 660)], 'feria2': [(475, 200, 725, 290), (400, 695, 800, 785)], 'metro2': [(530, 194, 675, 250), (505, 668, 700, 775)], 'torre2': [(462, 460, 740, 497)]}
def liso(L, n):
    a = np.array(L.convert('RGB'))
    if n == 'torre2': a[367:405, 480:760] = a[367:405, 474:475]  # la viga es lisa
    for x, y, x2, y2 in LETRAS[n]:
        q = a[y:y2, x:x2]; m = np.abs(q.astype(int) - np.median(q[[0, 1, 2, -3, -2, -1]], axis=(0, 1))).max(2) > 26; m[:3] = m[-3:] = m[:, :3] = m[:, -3:] = 0
        a[y:y2, x:x2] = cv2.inpaint(q.copy(), cv2.dilate(m.astype('uint8'), np.ones((7, 7))), 5, cv2.INPAINT_TELEA)
    return Image.fromarray(a)
A, B = 'client/assets/', sys.argv[1] + '/'
for n, d, c, x in (('poligono2', 'poligono', 'poligono-a', 0), ('paseo2', 'paseo', 'paseo-a', 0), ('feria2', 'feria-calle', 'feria-a', 0), ('metro2', 'metro', 'metro-a', 0), ('torre2', 'torre', 'torre-a', 0)):
    s = Image.open(f'{B}{d}/cielo-{d.split("-")[0]}.webp').convert('RGBA'); k = 1 / 1.11; s = s.resize((round(s.width * k), round(s.height * k)), Image.LANCZOS)
    L = Image.new('RGBA', (2400, 1350), s.getpixel((9, s.height - 5))); y = 541 - round(891 * k)
    for i in range(0, 2400, s.width): L.alpha_composite(s, (i, max(0, y)), (0, max(0, -y)))
    L.alpha_composite(Image.open(f'{B}{d}/{c}.webp').convert('RGBA'))
    for M, k in ((L, ''), (liso(L, n), '-liso')): M.crop((x, 90 if n == 'metro2' else 130, x + 1210, 882 if n == 'metro2' else 922)).resize((1100, 720), Image.LANCZOS).convert('RGB').save(f'{A}sala/lugar-etapa-{n}{k}.webp', quality=84, method=6)
for r, k in ((A + 'aventura/barrio-a.webp', ''), (B + 'barrio/barrio-a-sin-rotulo.webp', '-liso')):
    b = Image.open(r).convert('RGBA'); c = Image.open(A + 'aventura/cielo-barrio.webp').convert('RGBA').resize(b.size); c.alpha_composite(b)
    c.crop((1175, 100, 2385, 892)).resize((1100, 720), Image.LANCZOS).convert('RGB').save(f'{A}sala/lugar-etapa-calle{k}.webp', quality=84, method=6)
f = Image.open(A + 'lucha/azotea/pintado.webp').convert('RGBA'); d = Image.open(A + 'lucha/azotea/azotea.webp').convert('RGBA'); d = d.resize((1700, round(d.height * 1700 / d.width)), Image.LANCZOS)
f.alpha_composite(d, (350, 600))
f.convert('RGB').crop((450, 20, 1950, 1182)).resize((800, 620), Image.LANCZOS).save(A + 'sala/cartel-bronca.webp', quality=84, method=6)

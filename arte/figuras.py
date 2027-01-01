"""Los doce de la lámina aprobada (31-12-2026) para la sala y para elegir cabro.
python3 arte/figuras.py [carpeta dibujado; sin ella, solo los que se mueven, de arte/dibujos]  ->  client/assets/sala/<id>.webp, cab-<id>.webp (la cara para la cuadrícula) y mueve-<id>.webp (guardia y golpe de quien ya tiene sus dibujos)"""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
D = sys.argv[1] if len(sys.argv) > 1 else ''; R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SALE = f'{R}/client/assets/sala'; ALTO = 720
# dibujo, fondo (v verde, m magenta), altura respecto a Rodrigo y cara: centro x, centro y y ancho del recorte, en tantos por uno del alto del dibujo
L = {'rodrigo': (None, '', 1, 0), 'charles': ('g_charles2', 'v', 1.05, 0), 'migue': ('g_migue2', 'v', 1.1, 0), 'polonio': ('g_polonio', 'm', 1.05, 0), 'tono': ('g_tono3', 'm', .9, 0), 'vegano': ('g_vegano2', 'm', .95, 0),
     'carreno': ('g_carreno', 'v', 1, 0), 'luis': ('g_luis2', 'm', 1, 0), 'isa': ('g_isa', 'v', 1, 0), 'jano': ('g_jano', 'm', 1, 0), 'peter': ('g_peter', 'm', 1, 0), 'sammy': ('g_sammy2', 'v', 1, 0)}
CARA = json.load(open(f'{R}/arte/caras.json')) if os.path.exists(f'{R}/arte/caras.json') else {}
def recorta(f, k):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    ex = g - np.maximum(r, b) if k == 'v' else np.minimum(r, b) - g; m = np.median(ex[10:80, 10:80]); al = np.clip(1 - (ex - 11) / (m * .7 - 11), 0, 1)
    lab, n = nd.label(al > .3); s = nd.sum(al > .3, lab, range(1, n + 1)); al *= nd.binary_dilation(lab == 1 + np.argmax(s), iterations=2); q = np.maximum(ex - 3, 0)
    o = np.dstack([r, g - q, b, al * 255] if k == 'v' else [r - q, g, b - q, al * 255]); return Image.fromarray(o.clip(0, 255).astype('uint8'), 'RGBA')
caja = lambda im: im.getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()
if D:
  for c, (f, k, h, _) in L.items():
      im = recorta(f'{D}/guardias/{f}.jpg', k) if f else Image.open(f'{D}/rodrigo/reposo_00.png').convert('RGBA'); im = im.crop(caja(im)); H = round(ALTO * h / 1.1)
      if c in CARA:
          x, y, w = [v * im.height for v in CARA[c]]; im.crop((round(x - w / 2), round(y - w / 2), round(x + w / 2), round(y + w / 2))).resize((260, 260), Image.LANCZOS).save(f'{SALE}/cab-{c}.webp', quality=86, method=6)
      im.resize((round(im.width * H / im.height), H), Image.LANCZOS).save(f'{SALE}/{c}.webp', quality=88, method=6); print(c, im.size)
# Fotogramas: guardia, su golpe y celebración. Pies en (720, 1258) del lienzo de 1440; escala para que la guardia mida lo mismo que la figura quieta
V = 'victoria_00 victoria_03 victoria_06 victoria_09'
G = {c: {'reposo': '00 03 06 09', 'golpe': g, 'gana': V} for c, g in {'rodrigo': 'pesazo_00 pesazo_02 pesazo_03 pesazo_05', 'charles': 'pausa_00 pausa_02 pausa_03', 'tono': 'juguete_01 juguete_02 juguete_04', 'migue': 'guirazo_00 guirazo_01 guirazo_02', 'luis': 'bofetada_00 bofetada_01 bofetada_02', 'vegano': 'berenjenazo_00 berenjenazo_01 berenjenazo_02', 'sammy': 'girosalsa_00 girosalsa_01 girosalsa_02', 'jano': 'saque_00 saque_01 saque_02', 'polonio': 'salsa_00 salsa_01 salsa_02', 'peter': 'anestesia_00 anestesia_01 anestesia_02', 'carreno': 'selfi_00 selfi_01 selfi_02', 'isa': 'sueltagato_00 sueltagato_01 sueltagato_02', 'marcial': 'camara_00 camara_01 camara_02', 'luchin': 'podcast_00 podcast_01 podcast_02'}.items()}
K = .8; M = {}
for c, P in G.items():
    F = []; M[c] = {'k': round(ALTO / 1.1 / (700 * K), 4)}
    for p, l in P.items():
        for n in l.split():
            im = Image.open(f'{R}/arte/dibujos/{c}/{n if "_" in n else p + "_" + n}.png').convert('RGBA'); b = caja(im); im = im.crop(b); F.append((p, im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS), round((b[0] - 720) * K), round((b[1] - 1258) * K)))
    x = y = h = 0; T = []
    for p, im, ox, oy in F:
        if x + im.width > 2048: x = 0; y += h + 2; h = 0
        T.append((p, im, x, y)); M[c].setdefault(p, []).append([x, y, im.width, im.height, ox, oy]); x += im.width + 2; h = max(h, im.height)
    S = Image.new('RGBA', (2048, y + h)); [S.paste(im, (x, y)) for _, im, x, y in T]; S.save(f'{SALE}/mueve-{c}.webp', quality=82, method=6); print(c, S.size)
open(f'{R}/client/src/elige-datos.js', 'w').write('// Generado por arte/figuras.py: fotogramas de client/assets/sala/mueve-<id>.webp. x, y, ancho, alto y esquina respecto a los pies\nexport default ' + json.dumps(M, separators=(',', ':')) + ';\n')

# La pose de golpe suelta (carteles y viñetas) sale de los mismos fotogramas
import json as _j
D = _j.loads(open(f'{R}/client/src/elige-datos.js').read().split('export default ')[1].rstrip().rstrip(';'))
for c, n in (('rodrigo', 1), ('carreno', 1)):
    x, y, w, h = D[c]['golpe'][n][:4]; k = D[c]['k']
    Image.open(f'{R}/client/assets/sala/mueve-{c}.webp').convert('RGBA').crop((x, y, x + w, y + h)).resize((round(w * k), round(h * k)), Image.LANCZOS).save(f'{R}/client/assets/sala/{c}-golpe.webp', quality=88)

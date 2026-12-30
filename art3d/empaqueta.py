"""Recorta los fotogramas, los junta en un atlas WebP y escribe client/src/anim/<id>.js con sus medidas."""
import json, glob, sys, numpy as np; from PIL import Image; import animaciones as A
id_, src = sys.argv[1], sys.argv[2]; raiz = __file__.rsplit('/', 2)[0] if '/' in __file__ else '..'
A.viste(id_); meta = {}; [meta.update(json.load(open(f))) for f in glob.glob(f'{src}/meta*.json')]
fr = []
for c, (n, dur, bucle, _) in A.CLIPS.items():
    for i in range(n):
        k = f'{c}_{i:02d}'; im = Image.open(f'{src}/{k}.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 6] = 0; ys, xs = np.nonzero(a[..., 3]); N = im.width
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; fr.append([k, a[y0:y1, x0:x1], x0, y0])
N = 480; ancho = 2048; fx, fy = 240, None
from estudio_medidas import PIE; fy = PIE
sitio = {}; x = y = alto = 1
for k, a, x0, y0 in sorted(fr, key=lambda f: -f[1].shape[0]):
    h, w = a.shape[:2]
    if x + w + 2 > ancho: x = 1; y += alto + 2; alto = 0
    sitio[k] = (x, y); x += w + 2; alto = max(alto, h)
H = y + alto + 1; out = np.zeros((H, ancho, 4), 'u1')
clips = {c: dict(d=d, l=b, f=[]) for c, (n, d, b, _) in A.CLIPS.items()}
for k, a, x0, y0 in fr:
    h, w = a.shape[:2]; X, Y = sitio[k]; out[Y:Y + h, X:X + w] = a; m = meta[k]; clips[k[:-3]]['f'].append([X, Y, w, h, int(fx - x0), int(round(fy - y0)), round(m[0] - fx), round(m[1] - fy)])
Image.fromarray(out).save(f'{raiz}/client/assets/characters/{id_}/anim.webp', quality=88, method=5)
paso = round(2 * A.PASO / A.APOYO * 80); js = f"// Generado por art3d/empaqueta.py. Cada fotograma: x, y, ancho, alto, pie x, pie y, mano x, mano y.\nexport default {json.dumps(dict(paso=paso, alto=240, clips=clips), separators=(',', ':'))};\n"
open(f'{raiz}/client/src/anim/{id_}.js', 'w').write(js); print(len(fr), 'fotogramas', out.shape, paso)

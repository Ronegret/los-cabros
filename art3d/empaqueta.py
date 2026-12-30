"""Recorta los fotogramas, los junta en un atlas WebP y escribe client/src/anim/<id>.js con sus medidas."""
import json, glob, os, sys, numpy as np; from PIL import Image; import animaciones as A, lucha
id_, src = sys.argv[1], sys.argv[2]; raiz = __file__.rsplit('/', 2)[0] if '/' in __file__ else '..'
lucha.instala(id_)
if os.path.exists(f'{src}/clips.json'):  # clips dibujados (dibujados.py): traen sus propios fotogramas y tramos
    for c, q in json.load(open(f'{src}/clips.json')).items(): A.CLIPS[c] = (q['n'], *A.CLIPS[c][1:]); A.FASES.pop(c, None); q['p'] and A.FASES.__setitem__(c, tuple(q['p']))
meta = {}; [meta.update(json.load(open(f))) for f in glob.glob(f'{src}/meta*.json')]
fr = []
for c, (n, dur, bucle, _) in A.CLIPS.items():
    for i in range(n):
        k = f'{c}_{i:02d}'; im = Image.open(f'{src}/{k}.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 6] = 0; ys, xs = np.nonzero(a[..., 3]); N = im.width
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; fr.append([k, a[y0:y1, x0:x1], x0, y0, N])
from estudio_medidas import PIE
N = fr[0][4]; q = N / 480; fx, fy = N / 2, PIE * q; ancho = 4095; T3 = lambda n: -(-n // 3) * 3  # todo en múltiplos de 3: la hoja ligera es exactamente 2/3 de la nítida
sitio = {}; x = y = 3; alto = 0
for k, a, x0, y0, _ in sorted(fr, key=lambda f: -f[1].shape[0]):
    h, w = map(T3, a.shape[:2])
    if x + w + 3 > ancho: x = 3; y += alto + 3; alto = 0
    sitio[k] = (x, y); x += w + 3; alto = max(alto, h)
H = y + alto + 3; out = np.zeros((H, ancho, 4), 'u1')
clips = {c: dict(d=d, l=b, f=[], **({'p': A.FASES[c]} if c in A.FASES else {})) for c, (n, d, b, _) in A.CLIPS.items()}
for k, a, x0, y0, _ in fr:
    h, w = a.shape[:2]; X, Y = sitio[k]; out[Y:Y + h, X:X + w] = a; m = meta[k]; clips[k[:-3]]['f'].append([X, Y, T3(w), T3(h), int(fx - x0), int(round(fy - y0)), round(m[0] - fx), round(m[1] - fy)])
im = Image.fromarray(out); d = f'{raiz}/client/assets/lucha'; os.makedirs(d, exist_ok=True); im.save(f'{d}/{id_}-hd.webp', quality=86, method=5)
pre = out.astype('f4'); pre[..., :3] *= pre[..., 3:] / 255; import cv2; r = cv2.resize(pre, (ancho * 2 // 3, H * 2 // 3), interpolation=cv2.INTER_AREA); r[..., :3] *= 255 / np.maximum(r[..., 3:], 1); Image.fromarray(r.clip(0, 255).astype('u1')).save(f'{d}/{id_}.webp', quality=86, method=5)
paso = round(2 * A.PASO / A.APOYO * N / 6); js = f"// Generado por art3d/empaqueta.py. Medidas de la hoja nítida (ancho w). Cada fotograma: x, y, ancho, alto, pie x, pie y, mano x, mano y.\nexport default {json.dumps(dict(paso=paso, alto=N // 2, w=ancho, clips=clips), separators=(',', ':'))};\n"
open(f'{raiz}/client/src/lucha/anim-{id_}.js', 'w').write(js); print(len(fr), 'fotogramas', out.shape, paso)

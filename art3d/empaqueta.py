"""Recorta los fotogramas, los junta en un atlas WebP y escribe client/src/anim/<id>.js con sus medidas."""
import json, glob, os, sys, numpy as np; from PIL import Image; import animaciones as A, lucha
id_, src = sys.argv[1], sys.argv[2]; raiz = os.environ.get('SALIDA') or (__file__.rsplit('/', 2)[0] if '/' in __file__ else '..')
Q = json.load(open(f'{src}/clips.json')) if os.path.exists(f'{src}/clips.json') else {}
if Q.get('solo'):  # nacido dibujado (encargo.py): todos sus clips vienen de la carpeta, sin figura 3D
    A.CLIPS.clear(); A.FASES = {}
    for c, q in Q['clips'].items(): A.CLIPS[c] = (q['n'], q['d'], q['l'], None); q['p'] and A.FASES.__setitem__(c, tuple(q['p']))
else: lucha.instala(id_)
if Q and not Q.get('solo'):  # clips dibujados (dibujados.py): traen sus propios fotogramas y tramos
    for c, q in Q.items(): A.CLIPS[c] = (q['n'], *(A.CLIPS[c][1:] if c in A.CLIPS else (q['d'], q['l'], None))); A.FASES.pop(c, None); q['p'] and A.FASES.__setitem__(c, tuple(q['p']))
meta = {}; [meta.update(json.load(open(f))) for f in glob.glob(f'{src}/meta*.json')]
FILO = 5 if id_ in ('tono', 'charles', 'migue', 'sammy') else 0  # los que van de negro llevan un filo de luz por fuera de la línea: sin él se pierden en los escenarios oscuros
from brasa import punta; brasas = {}
def filo(a):
    import cv2; r = FILO; b = np.pad(a, ((r, r), (r, r), (0, 0))); A3 = b[..., 3]; k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r - 1, 2 * r - 1))
    L = cv2.GaussianBlur(cv2.dilate(A3, k), (0, 0), .9).astype("f4") * .8 / 255; t = A3.astype('f4') / 255; o = t + L * (1 - t); c = (b[..., :3] * t[..., None] + np.array([196, 206, 222.]) * (L * (1 - t))[..., None]) / np.maximum(o, 1e-3)[..., None]
    return np.dstack([c, o * 255]).clip(0, 255).round().astype('u1')
fr = []
for c, (n, dur, bucle, _) in A.CLIPS.items():
    for i in range(n):
        k = f'{c}_{i:02d}'; im = Image.open(f'{src}/{k}.png').convert('RGBA'); a = np.array(im); a[a[..., 3] < 6] = 0; ys, xs = np.nonzero(a[..., 3]); N = im.width
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; t = a[y0:y1, x0:x1]; brasas[k] = punta(t) if id_ == 'tono' else None; fr.append([k, filo(t) if FILO else t, x0 - FILO, y0 - FILO, N])
from estudio_medidas import PIE
N = fr[0][4]; q = N / 480; fx, fy = N / 2, PIE * q; T3 = lambda n: -(-n // 3) * 3  # todo en múltiplos de 3: la hoja ligera es exactamente 2/3 de la nítida
LADO = 3072  # nítida de 3072 (cabe en cualquier ordenador) y ligera de 2048 (cabe en cualquier móvil); lo que no entra pasa a otra hoja
igual = {}; copia = {}  # el mismo dibujo en dos movimientos ocupa un solo hueco
for f in fr: copia[f[0]] = igual.setdefault((f[1].shape, f[1].tobytes()), f[0])
sitio = {}; hoja = 0; x = y = 3; alto = 0; altos = []
for k, a, x0, y0, _ in sorted((f for f in fr if copia[f[0]] == f[0]), key=lambda f: -f[1].shape[0]):
    h, w = map(T3, a.shape[:2])
    if x + w + 3 > LADO: x = 3; y += alto + 3; alto = 0
    if y + h + 3 > LADO: altos.append(y); hoja += 1; x = y = 3; alto = 0
    sitio[k] = (x, y, hoja); x += w + 3; alto = max(alto, h)
altos.append(y + alto + 3); hojas = [np.zeros((H, LADO, 4), 'u1') for H in altos]
clips = {c: dict(d=d, l=b, f=[], **({'p': A.FASES[c]} if c in A.FASES else {})) for c, (n, d, b, _) in A.CLIPS.items()}
for k, a, x0, y0, _ in fr:
    h, w = a.shape[:2]; X, Y, P = sitio[copia[k]]; hojas[P][Y:Y + h, X:X + w] = a; m = meta[k]; clips[k[:-3]]['f'].append([X, Y, T3(w), T3(h), int(fx - x0), int(round(fy - y0)), round(m[0] - fx), round(m[1] - fy), P] + ([] if not brasas[k] else [round(brasas[k][0] + FILO + x0 - fx), round(brasas[k][1] + FILO + y0 - fy)]))
# Largo del paso: cuánto avanza un ciclo entero (dos pasos) para que el pie que apoya no patine. 100 unidades = N * 700 / 1440; un zapato mide unas 22
def zancada(c, vuelo):
    m = 0
    for k, a, *_ in fr:
        if k[:-3] == c: xs = np.nonzero((a[-round(N * .066 * 2):, :, 3] > 128).any(0))[0]; m = max(m, (xs.max() - xs.min()) / (N * 7 / 1440) - 22)
    return round(2 * m * vuelo)
for c, vuelo in (('anda', 1), ('dash', 1.25)):
    if c in clips: clips[c]['z'] = zancada(c, vuelo)
for c, q in Q.get('clips', Q).items():  # andar medido dibujo a dibujo (pasos, en dibujados.py)
    if isinstance(q, dict) and 'ph' in q: clips[c].update(z=q['z'], ph=q['ph'])
    if isinstance(q, dict) and 'cen' in q: clips[c].update({k: q[k] for k in ('cen', 'ad') if k in q})  # cargando: dónde va lo grande, y si el ciclo ya anda hacia delante
d = f'{raiz}/client/assets/lucha'; os.makedirs(d, exist_ok=True); import cv2; [os.remove(f) for f in glob.glob(f'{d}/{id_}*.webp')]
for n, out in enumerate(hojas):
    Image.fromarray(out).save(f'{d}/{id_}-hd-{n}.webp', quality=86, method=5); pre = out.astype('f4'); pre[..., :3] *= pre[..., 3:] / 255
    r = cv2.resize(pre, (LADO * 2 // 3, out.shape[0] * 2 // 3), interpolation=cv2.INTER_AREA); r[..., :3] *= 255 / np.maximum(r[..., 3:], 1); Image.fromarray(r.clip(0, 255).astype('u1')).save(f'{d}/{id_}-{n}.webp', quality=86, method=5)
paso = round(2 * A.PASO / A.APOYO * N / 6); js = f"// Generado por art3d/empaqueta.py. Medidas de la hoja nítida (ancho w). Cada fotograma: x, y, ancho, alto, pie x, pie y, mano x, mano y, hoja (y punta del cigarro x, y).\nexport default {json.dumps(dict(paso=paso, alto=N // 2, w=LADO, hojas=len(hojas), clips=clips), separators=(',', ':'))};\n"
open(f'{raiz}/client/src/lucha/anim-{id_}.js', 'w').write(js); print(len(fr), 'fotogramas,', len(sitio), 'distintos', altos, paso)

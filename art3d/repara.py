"""Limpia en la textura las manchas que deja la proyección en zonas ocultas (cara interior de los brazos, sienes, manos).
uso: repara.py <id> <modelo.npz> <textura> <salida.png>. Cada cuerpo dice sus reglas en LIMPIA(col, v, w) -> [(vértices, color malo, color bueno)]."""
import sys, importlib, cv2, numpy as np
C = importlib.import_module('cuerpos.' + sys.argv[1]); d = np.load(sys.argv[2]); v, t, uv = d['v'], d['t'], d['uv']; w = {k[2:]: d[k] for k in d.files if k.startswith('w|')}
im = cv2.imread(sys.argv[3]).astype('f4') / 255; H, W = im.shape[:2]; rgb = im[..., ::-1]; px = np.stack([uv[..., 0] % 1 * (W - 1), (1 - uv[..., 1] % 1) * (H - 1)], -1); sal = rgb.copy()
for nombre, donde, malo, bueno in C.LIMPIA(v, w):
    m = np.zeros((H, W), 'u1'); f = np.where(donde[t].min(1))[0]
    for q in f: cv2.fillConvexPoly(m, (px[q] * 16).round().astype('i4'), 255, cv2.LINE_AA, 4)
    zona = cv2.dilate(m, np.ones((3, 3), 'u1')) > 0; mal = malo(rgb) & zona; mal = (cv2.dilate(mal.astype('u1'), np.ones((5, 5), 'u1')) > 0) & zona; bien = bueno(rgb) & zona & ~mal; c = np.median(rgb[bien], 0); print(nombre, len(f), 'malos', mal.sum(), 'buenos', bien.sum(), 'color', (c * 255).round())
    a = cv2.GaussianBlur(mal.astype('f4'), (0, 0), 1.5)[..., None] * zona[..., None]; a = np.maximum(a, mal[..., None]); sal = sal * (1 - a) + c * a
cv2.imwrite(sys.argv[4], (sal[..., ::-1] * 255).clip(0, 255).astype('u1'))

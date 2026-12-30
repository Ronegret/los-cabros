"""Caras pintadas para cuerpos que ya traen el dibujo proyectado: encaja la neutra sobre la cabeza de la malla y arrastra las demás con el mismo ajuste.
uso: caras2.py <malla.npz> <textura> <carpeta con cara_*.png> <salida>. Mismo lienzo que caras_pintadas.py (1 px = .001, y -.36...36, z 3.03..2.11)."""
import sys, os, bpy, cv2, numpy as np; from mathutils.bvhtree import BVHTree
npz, tex, src, dst = sys.argv[1:5]; os.makedirs(dst, exist_ok=True); W, H, q = 720, 920, 3
d = np.load(npz); v, t, uv = d['v'], d['t'], d['uv']; T = cv2.imread(tex); ar = BVHTree.FromPolygons(v.tolist(), t.tolist()); ref = np.zeros((H // q, W // q, 3), 'u1'); hay = np.zeros((H // q, W // q), 'u1')
for j in range(H // q):
    for i in range(W // q):
        r = ar.ray_cast((3, (i + .5) * q * .001 - .36, 3.03 - (j + .5) * q * .001), (-1, 0, 0))
        if r[0]:
            a, b, c = v[t[r[2]]]; w = np.linalg.lstsq(np.stack([a - c, b - c], 1), np.array(r[0]) - c, rcond=None)[0]; m = (uv[r[2]][0] * w[0] + uv[r[2]][1] * w[1] + uv[r[2]][2] * (1 - w.sum())) % 1; ref[j, i] = T[int((1 - m[1]) * (T.shape[0] - 1)), int(m[0] * (T.shape[1] - 1))]; hay[j, i] = 255
ref = cv2.resize(ref, (W, H), interpolation=cv2.INTER_CUBIC); hay = cv2.resize(hay, (W, H)); cv2.imwrite(f'{dst}/_ref.png', ref); g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), 3).astype('f4') / 255
neu = cv2.imread(f'{src}/cara_neutra.png'); S = neu.shape[0]; zona = np.zeros((H, W), 'u1'); zona[200:720, 130:590] = 255; zona &= hay; mejor = None
for k in np.arange(.9, 1.75, .05):  # escala aproximada por correlación del centro de la cara
    p = cv2.resize(neu, None, fx=k * 768 / S, fy=k * 768 / S); c = g(ref)[260:620, 190:530]; r = cv2.matchTemplate(g(p), c, cv2.TM_CCOEFF_NORMED) if p.shape[0] > 380 else None
    if r is None: continue
    _, m, _, (x, y) = cv2.minMaxLoc(r); mejor = max(mejor or (0,), (m, k * 768 / S, x - 190, y - 260))
m, k, x, y = mejor; M = np.array([[1 / k, 0, x / k], [0, 1 / k, y / k]], 'f4'); print('correlación', round(m, 3), 'escala', round(k, 2))
N = cv2.invertAffineTransform(M).astype('f4'); cc, N = cv2.findTransformECC(g(neu), g(ref), N, cv2.MOTION_AFFINE, (3, 200, 1e-6), zona, 5); M = cv2.invertAffineTransform(N); print('ajuste', round(cc, 4)); L = {}
for n in ('neutra', 'furia', 'susto', 'risa', 'dolor', 'burla'): L[n] = cv2.warpAffine(cv2.imread(f'{src}/cara_{n}.png'), M, (W, H), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP if k < 1 else cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE).astype('f4')
gan = np.median((ref.astype('f4') + 4)[zona > 0] / (L['neutra'] + 4)[zona > 0], 0); print('ganancia', gan.round(3))
for n in L: L[n] = L[n] * gan
corte = float(sys.argv[5]) if len(sys.argv) > 5 else 2.56; z = 3.03 - np.arange(H) * .001; baja = np.clip((corte + .015 - z) / .03, 0, 1)[:, None, None]; mez = lambda a, b: a * (1 - baja) + b * baja
G = dict(normal=L['neutra'], decidido=L['neutra'], furia=L['furia'], susto=L['susto'], risa=L['risa'], dolor=L['dolor'], burla=L['burla'], grito=mez(L['furia'], L['risa']), cerrado=mez(L['risa'], L['neutra']), mareo=mez(L['burla'], L['susto']))
for n, a in G.items(): cv2.imwrite(f'{dst}/{n}.png', np.clip(a, 0, 255).astype('u1'))
cv2.imwrite(f'{dst}/_hoja.png', cv2.resize(np.hstack([ref, G['decidido'], G['furia'], G['grito'], G['cerrado'], G['mareo']]).astype('u1'), None, fx=.4, fy=.4))

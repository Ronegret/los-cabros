"""Pasa a cómic las caras pintadas de un cabro (lienzo de caras2.py): color plano de su paleta, una sombra y línea de tinta en los rasgos.
uso: caras_planas.py <id> <caras> <salida>. PLANA en cuerpos/<id>.py: piel, sombra, pelo, pelo oscuro, y cajas (x0, y0, x1, y1) de ojos y boca donde puede haber blanco."""
import cv2, numpy as np, glob, os, sys, importlib
i, src, dst = sys.argv[1:4]; Q = importlib.import_module('cuerpos.' + i).PLANA; os.makedirs(dst, exist_ok=True)
rgb = lambda h: np.array([int(h[k:k + 2], 16) for k in (4, 2, 0)], 'f4'); COL = np.array([rgb(h) for h in (*Q['col'], 'fbf8f2', '3a1512', 'c2604f', Q.get('iris', '3a2a20'))], 'f4'); INK = rgb('1c0d08'); kn = lambda n: np.ones((n, n), 'u1')
for f in sorted(glob.glob(src + '/*.png')):
    n = os.path.basename(f)
    if n[0] == '_': continue
    a = cv2.resize(cv2.imread(f), None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    for _ in range(6): a = cv2.bilateralFilter(a, 13, 28, 9)
    A = a.astype('f4'); B, G, R = A[..., 0], A[..., 1], A[..., 2]; g = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype('f4'); g2 = cv2.GaussianBlur(g, (0, 0), 9)
    U = Q.get('piel', 118); k = np.where(g > U, 0, 2).astype('u1'); k[(k == 0) & (g2 < Q.get('luz', 168))] = 1; k[(k == 2) & (cv2.GaussianBlur(g, (0, 0), 4) < Q.get('negro', 48))] = 3
    if 'gris' in Q: k[(k < 2) & (R - B < Q['gris']) & (g < 125)] = 2
    caja = lambda c: (lambda m: (cv2.rectangle(m, (c[0] * 2, c[1] * 2), (c[2] * 2, c[3] * 2), 1, -1), m)[1] > 0)(np.zeros(k.shape, 'u1')); ojos, boca = caja(Q['ojos']), caja(Q['boca'])
    k = cv2.medianBlur(k, 21); k0 = np.where(g > U - 13, 0, 3).astype('u1'); k = np.where(boca & (g < 60) & (R - B > 4) & (n in ('risa.png', 'susto.png', 'grito.png', 'dolor.png')), 5, k).astype('u1')
    k[boca & (R - B > Q.get('labio', 95)) & (g < 150)] = 6; W = Q.get('blanco', (150, 42)); bl = (ojos | boca) & (np.minimum(B, G) > W[0]) & (R - B < np.where(ojos, W[1], 52)); bl = cv2.morphologyEx(bl.astype('u1'), cv2.MORPH_OPEN, kn(5)); k[bl > 0] = 4; k[ojos & (g < Q.get('pupila', 70))] = 3
    if 'iris' in Q: k[ojos & (G - R > 6) & (G - B > 14) & (g > 45)] = 7
    k = cv2.medianBlur(k, 7); q = COL[k]; d = cv2.GaussianBlur(g, (0, 0), 2) - cv2.GaussianBlur(g, (0, 0), 7); t = (d < np.where(cv2.dilate((k > 1).astype('u1') * (k < 4), kn(9)) > 0, -9, -6)).astype('u1')
    pelo = ((k == 2) | (k == 3)).astype('u1'); bor = cv2.morphologyEx(pelo, cv2.MORPH_GRADIENT, kn(5)) * (cv2.dilate(((k < 2) | (k == 4)).astype('u1'), kn(5))); m, L, S, _ = cv2.connectedComponentsWithStats(t, connectivity=8); t = (S[:, 4] >= 90)[L] & (L > 0) & ~((cv2.erode(pelo, kn(9)) > 0) & (S[:, 4] < 500)[L]); t = t | (bor > 0)
    t = cv2.GaussianBlur(t.astype('f4'), (0, 0), 1.5); t = np.clip((t - .45) * 3 + .5, 0, 1)[..., None]; cv2.imwrite(f'{dst}/{n}', cv2.resize((q * (1 - t) + INK * t).astype('u1'), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))

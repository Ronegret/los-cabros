"""Caras de cómic pintadas de frente (1024 px, todas con el mismo encuadre) puestas en el lienzo de la cabeza por puntos: ojos y boca.
uso: caras_comic.py <id> <carpeta caras> <salida> [mezcla del tono de piel]. Mismo lienzo que caras2.py (1 px = .001)."""
import sys, os, cv2, importlib, numpy as np
i, src, dst = sys.argv[1:4]; C = importlib.import_module('cuerpos.' + i); os.makedirs(dst, exist_ok=True); W, H = 720, 920
ex, ey, by = C.COMIC['ojos'][0], C.COMIC['ojos'][1], C.COMIC['boca']; o = C.OJO; sx = o['y'] * 2000 / (2 * ex); sy = sx * C.COMIC.get('alto', .92)
M = np.array([[sx, 0, 360 - 512 * sx], [0, sy, (3.03 - o['z']) * 1000 - ey * sy]], 'f4')
MAPA = dict(normal='normal', decidido='decidido', furia='furia', susto='susto', risa='risa', dolor='dolor', burla='burla', grito='golpe', cerrado='ojos_cerrados', mareo='cansado')
cab = np.zeros((1024, 1024), 'u1'); cv2.fillPoly(cab, [np.round(np.array(C.COMIC['cabeza']) * 1024 / 500).astype('i4')], 255)
_, L = cv2.distanceTransformWithLabels(255 - cab, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yx = np.zeros((L.max() + 1, 2), int); q = np.argwhere(cab > 0); yx[L[q[:, 0], q[:, 1]]] = q  # fuera de la cabeza se repite el borde: ni orejas, ni cuello, ni fondo
for n, f in MAPA.items():
    a = cv2.imread(f'{src}/{f}.png'); piel = a[180:240, 480:560].reshape(-1, 3); piel = np.median(piel, 0); zona = np.zeros((1024, 1024), bool); zona[:300] = True; zona[:380, :290] = True; a[zona & (a[..., 2] > 170)] = piel; a = a[yx[L][..., 0], yx[L][..., 1]]; a = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); cv2.imwrite(f'{dst}/{n}.png', a)
print('escala', round(sx, 3), round(sy, 3), 'boca en z', 3.03 - ((by - ey) * sy) / 1000 - (3.03 - o['z']))

"""Punta del cigarro en cada dibujo de Toño, para que la brasa la siga: la pieza blanca y alargada que asoma por fuera de la silueta."""
import numpy as np; from scipy import ndimage as nd
def punta(a):  # a: dibujo recortado sin filo. Devuelve x, y dentro del recorte, o None si no lleva cigarro a la vista
    b = a.astype(int); lleno = b[..., 3] > 128; m = lleno & (b[..., :3].min(-1) > 150) & (np.ptp(b[..., :3], -1) < 45); l, n = nd.label(m, np.ones((3, 3))); mejor = None
    fuera = nd.distance_transform_edt(np.pad(lleno, 1))[1:-1, 1:-1]
    for j in range(1, n + 1):
        ys, xs = np.nonzero(l == j)
        if not 14 < len(ys) < 160 or np.median(fuera[ys, xs]) > 6: continue
        c = np.array([xs.mean(), ys.mean()]); p = np.c_[xs, ys] - c; w, v = np.linalg.eigh(np.cov(p.T)); L = np.sqrt(np.maximum(w, .01))
        if L[1] / max(L[0], .5) < 1.7: continue
        d = v[:, 1]; k = np.abs(p @ d).max(); q = [c + d * s * k for s in (1, -1)]
        t = max(q, key=lambda z: z[0])  # la punta mira siempre hacia el rival
        if mejor is None or L[1] > mejor[0]: mejor = (L[1], t)
    return mejor and [int(round(z)) for z in mejor[1]]

"""Escultura por distancias (SDF): formas suaves que se funden, pasadas a malla. Unidades: el personaje mide 3."""
import numpy as np
from skimage.measure import marching_cubes

V = lambda *a: np.array(a, float)
def norm(p): return np.sqrt((p * p).sum(-1))
def elip(p, c, r):
    q = (p - V(*c)) / V(*r); k0 = norm(q); k1 = norm(q / V(*r)); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
def cap(p, a, b, ra, rb=None):  # cápsula cónica
    a, b = V(*a), V(*b); rb = ra if rb is None else rb; ab = b - a; h = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return norm(p - a - h[..., None] * ab) - (ra + (rb - ra) * h)
def caja(p, c, r, red, R=None):
    q = p - V(*c); q = q @ R if R is not None else q; q = np.abs(q) - (V(*r) - red); return norm(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - red
def une(a, b, k=0.06):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def resta(a, b, k=0.03): return -une(-a, b, k)
def corta(a, b, k=0.03): return -une(-a, -b, k)
def rot(eje, g):
    a = np.radians(g); c, s = np.cos(a), np.sin(a)
    return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[eje]

_perm = np.random.default_rng(7).random((33, 33, 33)); _perm[-1] = _perm[0]; _perm[:, -1] = _perm[:, 0]; _perm[:, :, -1] = _perm[:, :, 0]
def ruido(p, f=1.0):  # ruido de valor suave, 0..1
    q = np.mod(p * f + 100, 32); i = q.astype(int); t = q - i; t = t * t * (3 - 2 * t); r = 0
    for x in (0, 1):
        for y in (0, 1):
            for z in (0, 1): r = r + _perm[i[..., 0] + x, i[..., 1] + y, i[..., 2] + z] * (t[..., 0] if x else 1 - t[..., 0]) * (t[..., 1] if y else 1 - t[..., 1]) * (t[..., 2] if z else 1 - t[..., 2])
    return r

def malla(f, lo, hi, paso):
    """f(p) -> distancia. Devuelve vértices y triángulos."""
    lo, hi = V(*lo), V(*hi); n = np.ceil((hi - lo) / paso).astype(int) + 1
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * paso for i in range(3)], indexing='ij'), -1)
    d = f(g.reshape(-1, 3)).reshape(n).astype(np.float32); v, t, _, _ = marching_cubes(d, 0, spacing=(paso,) * 3); return v + lo, t[:, ::-1]

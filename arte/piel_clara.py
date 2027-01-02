"""Aclara la piel de un cabro sin tocar ropa, pelo ni objetos: python3 arte/piel_clara.py <png o carpeta> ...  Solo sobre originales con la piel morena: dos pasadas aclaran dos veces."""
import glob, os, sys
import numpy as np
from PIL import Image
# brillo de la piel de antes -> color de ahora: línea, iris, sombra, piel, brillo
X = [0, 55, 97, 134, 190, 255]; Y = [(0, 0, 0), (98, 54, 38), (214, 148, 118), (245, 194, 160), (255, 222, 196), (255, 255, 255)]
def aclara(a):
    c = a[..., :3].astype('f4'); r, g, b = c[..., 0], c[..., 1], c[..., 2]; M = np.maximum(r, 1); l = .299 * r + .587 * g + .114 * b
    h = (g - b) / np.maximum(r - b, 1); w = np.clip(((r - b) / M - .24) / .12, 0, 1) * np.clip((h - .1) / .1, 0, 1) * np.clip((.72 - h) / .08, 0, 1) * (r >= g)
    n = np.stack([np.interp(l, X, [y[k] for y in Y]) for k in range(3)], -1); o = a.copy(); o[..., :3] = (c + (n - c) * w[..., None]).round().clip(0, 255); return o
if __name__ == '__main__':
    for f in sum([glob.glob(f'{p}/**/*.png', recursive=True) if os.path.isdir(p) else [p] for p in sys.argv[1:]], []): Image.fromarray(aclara(np.array(Image.open(f).convert('RGBA')))).save(f, compress_level=9)

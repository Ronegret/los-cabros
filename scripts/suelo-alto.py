# El suelo sigue hacia abajo para el móvil de pie: repite las dos últimas filas de tablas en perspectiva desde el punto de fuga. python3 scripts/suelo-alto.py
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates
R = 'client/assets/lucha/'; W, V, FIN = 3280, -130, 1180
for e, aprox in {'bar': (453, 549), 'playa': (449, 598), 'feria': (440, 577), 'club': (449, 598), 'santiago': (449, 598), **dict.fromkeys(('playanoche', 'terraza', 'neones', 'rio', 'isla'), (525, 612))}.items():
    if sys.argv[1:] and e not in sys.argv[1:]: continue
    b = np.asarray(Image.open(f'{R}{e}/barra.webp').convert('RGB')).astype(float)
    raya = b.mean(2).mean(1); a, c = (q - 9 + int(np.argmin(raya[q - 9:q + 10])) for q in aprox); s = (c - V) / (a - V)
    y = np.arange(c, FIN, 2.0) - V; k = np.floor(np.log(y / (a - V)) / np.log(s) + 1e-6); f = s ** k; x = np.arange(0, W, 2.0) - W / 2
    ys = np.repeat((y / f + V)[:, None], len(x), 1); xs = x[None] / f[:, None] + W / 2 - .5
    o = np.stack([map_coordinates(b[..., i], [ys, xs], order=1, mode='nearest') for i in range(3)], -1)
    t = np.clip((np.arange(len(y)) * 2 + c - 617) / (FIN - 617), 0, 1)[:, None, None]; o *= 1 - .62 * t
    Image.fromarray(o.clip(0, 255).astype('uint8')).save(f'{R}{e}/suelo.webp', quality=84); m = o[-4:].mean((0, 1)).astype(int); print(e, a, c, round(s, 3), 'y', c + 1228, '0x%02x%02x%02x' % tuple(m))

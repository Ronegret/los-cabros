"""Andar con algo en alto: el tronco de «lleva» sobre las piernas de «retro», cosidos por la cintura. CINTURA: fila (lienzo de 720) donde acaba la ropa de arriba en «lleva»."""
import os, glob, numpy as np; from PIL import Image
CINTURA = {'rodrigo': 486, 'charles': 492, 'tono': 483, 'carreno': 482, 'isa': 482, 'migue': 460, 'luis': 478}
# De negro sobre negro no hay costura que buscar: a mano, el bajo de la chaqueta en «lleva» y en los cuatro dibujos de «atras»
BAJO = {'charles': (497, 480, (498, 492, 498, 500)), 'tono': (481, 464, (497, 487, 486, 485))}
# Palma de la mano de delante en «lleva» (lienzo de 720): ahí se apoya lo que carga
PALMA = {'rodrigo': (486, 307), 'charles': (480, 270), 'tono': (457, 283), 'carreno': (470, 302), 'isa': (448, 288), 'migue': (474, 228), 'luis': (470, 250)}
def borde(A, y, x):  # tramo opaco de esa fila que pasa por x
    v = A[y, :, 3] > 128; a = b = x
    while v[a - 1]: a -= 1
    while v[b + 1]: b += 1
    return a, b
def cose(sale, id_, clips, meta):
    n = clips.get('retro', {}).get('n'); f = f'{sale}/lleva_00.png'
    if not n or id_ not in CINTURA or not os.path.exists(f): return
    T = np.array(Image.open(f).convert('RGBA')).astype('f4'); q = T.shape[0] / 720; c = round(CINTURA[id_] * q); b = round(9 * q); P = lambda a: np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3:]])
    for k in range(n):
        R = np.array(Image.open(f'{sale}/retro_{k:02d}.png').convert('RGBA')).astype('f4'); t = P(T[c - b:c + b]); mejor = None
        if id_ in BAJO:
            c, y1, L = BAJO[id_]; h = k / n * 4; i = int(h); yr = round(L[i] + (L[(i + 1) % 4] - L[i]) * (h - i)); m = lambda A, y: int(np.median(np.nonzero(A[y, :, 3] > 128)[0]))
            a, z = borde(T, y1, m(T, y1)); u, w = borde(R, yr - 14, m(R, yr - 14)); mejor = (0, round((u + w - a - z) / 2), yr - c); T = T.copy(); T[y1:c + 2, :a - 1] = 0; T[y1:c + 2, z + 2:] = 0
        else:
         for dy in range(round(-20 * q), round(20 * q) + 1, 1):  # cuánto se mueve el tronco para caer sobre estas piernas
             r = P(R[c + dy - b:c + dy + b]); 
             for dx in range(round(-90 * q), round(60 * q) + 1, 2):
                 e = np.abs(np.roll(t, dx, 1) - r).mean() + abs(dy) * .03
                 if mejor is None or e < mejor[0]: mejor = (e, dx, dy)
        e, dx, dy = mejor; U = np.roll(T, (dy, dx), (0, 1)); y = c + dy; o = R.copy(); o[:y] = U[:y]
        for j in range(3): w = (j + 1) / 4; o[y - 1 + j] = U[y - 1 + j] * (1 - w) + R[y - 1 + j] * w
        Image.fromarray(o.clip(0, 255).astype('u1')).save(f'{sale}/llevanda_{k:02d}.png'); meta[f'llevanda_{k:02d}'] = [PALMA[id_][0] * q + dx, PALMA[id_][1] * q + dy]; os.remove(f'{sale}/retro_{k:02d}.png'); del meta[f'retro_{k:02d}']; print('llevanda', k, dx, dy, round(float(e), 1))
    for k in list(meta):
        if k in ('lleva_00', 'tira_00'): meta[k] = [v * q for v in PALMA[id_]]
    clips['llevanda'] = clips.pop('retro')  # andar hacia atrás es el andar de siempre al revés: así ningún pie resbala

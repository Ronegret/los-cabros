"""Caras contenidas de Rodrigo (caras-rodrigo-2.zip) llevadas al lienzo de caras_pintadas.py, con la piel y la barba del color del cuerpo aprobado.
uso: caras_serenas.py <carpeta con cara_*.png> <cara antigua de referencia> <salida>"""
import sys, os, cv2, numpy as np
src, ref, dst = sys.argv[1:4]; os.makedirs(dst, exist_ok=True); W, H = 720, 920; Y, Z = np.meshgrid(np.arange(W) * .001 - .36, 3.03 - np.arange(H) * .001); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
ZM = [3.03, 3.0, 2.733, 2.665, 2.546, 2.462, 2.17, 2.11]; FIL = [55, 77, 273, 307, 399, 452, 604, 640]; CX, K = 381, .001376
f = np.interp(-Z, [-a for a in ZM], FIL).astype('f4'); u = (CX + Y / K).astype('f4'); f = cv2.GaussianBlur(f, (0, 0), 14)
lin = lambda a: (a.astype('f4') / 255) ** 2.2; R = lin(cv2.imread(ref)); caja = lambda a, y0, y1, z0, z1: np.median(a[(abs(Y) > y0) & (abs(Y) < y1) & (Z > z0) & (Z < z1)], 0)
L = {n: lin(cv2.remap(cv2.imread(f'{src}/cara_{n}.png'), u, f, cv2.INTER_CUBIC)) for n in ('neutra', 'furia', 'susto', 'risa', 'dolor', 'burla')}
gp = caja(R, 0, .10, 2.80, 2.90) / caja(L['neutra'], 0, .10, 2.80, 2.90); gb = caja(R, .02, .15, 2.24, 2.34) / caja(L['neutra'], .02, .15, 2.24, 2.34); print('piel', gp.round(2), 'barba', gb.round(2))
def color(a):
    g = cv2.GaussianBlur(a, (0, 0), 1.2); l = g.max(-1); s = 1 - g.min(-1) / l.clip(1e-3); piel = ss(.20, .42, l)[..., None]; q = ss(.05, .28, s)[..., None]; k = gb * (1 - piel) + (gp ** .85) * piel; return a * (1 + (k - 1) * np.maximum(q, 1 - piel))
L = {n: color(a) for n, a in L.items()}; baja = ss(2.60, 2.57, Z)[..., None]; mez = lambda a, b, m=baja: a * (1 - m) + b * m
G = dict(normal=L['neutra'], decidido=L['neutra'], furia=L['furia'], grito=L['furia'], susto=L['susto'], risa=L['risa'], dolor=L['dolor'], burla=L['burla'], cerrado=mez(L['dolor'], L['neutra']), mareo=mez(L['susto'], L['burla']))
for n, a in G.items(): cv2.imwrite(f'{dst}/{n}.png', (np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype('u1'))

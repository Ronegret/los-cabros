"""Lleva las caras pintadas de frente a un lienzo común (y, z de la malla en reposo) y compone las que faltan.
uso: caras_pintadas.py <carpeta con cara_*.png> <salida>. Lienzo: 1 px = .001, y de -.36 a .36, z de 3.03 a 2.11."""
import sys, os, numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); W, H = 720, 920; Y, Z = np.meshgrid(np.arange(W) * .001 - .36, 3.03 - np.arange(H) * .001)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# por foto: centro x, unidades por px, filas de coronilla, oreja, ojos, base de la nariz, línea de la boca y punta de la barba
F = dict(furia=(380, .00143, 62, 246, 299, 392, 446, 655), dolor=(382, .00143, 60, 244, 281, 362, 430, 648), susto=(380, .00143, 59, 246, 271, 360, 436, 640), risa=(384, .00125, 51, 227, 272, 351, 450, 708))
ZM = [3.0, 2.733, 2.665, 2.546, 2.462, 2.17]
def muestra(im, x, y):
    x = np.clip(x, 0, im.shape[1] - 1.01); y = np.clip(y, 0, im.shape[0] - 1.01); i, j = x.astype(int), y.astype(int); u, v = (x - i)[..., None], (y - j)[..., None]
    return (im[j, i] * (1 - u) + im[j, i + 1] * u) * (1 - v) + (im[j + 1, i] * (1 - u) + im[j + 1, i + 1] * u) * v
L = {}; mez = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
for g, (cx, k, *fil) in F.items():
    im = np.asarray(Image.open(f'{src}/cara_{g}.png').convert('RGB'), float) / 255.; f = np.interp(-Z, [-a for a in ZM], fil)
    f = np.where(Z > 3, fil[0] - (Z - 3) * 700, f); a = muestra(im, cx + Y / k, f) ** 2.2; sat = 1 - a.min(-1) / a.max(-1).clip(1e-4); w = np.maximum(ss(.12, .42, sat), np.maximum(ss(.15, .18, abs(Y)), ss(2.72, 2.75, Z)))[..., None]
    if g == 'furia': piel = np.median(a[(abs(Y) < .08) & (Z > 2.80) & (Z < 2.90)], 0); gan = (np.array([222, 146, 104]) / 255) ** 2.2 / piel; print('piel', piel, gan)
    L[g] = a * (1 + (np.maximum(gan, 0) - 1) * w) * (w + (1 - w) * np.array([1.0, .93, .78])); q = a = L[g]; m = ss(.0, .25, (a[..., 2] - .62 * a[..., 0]) / a.max(-1).clip(.02)) * ss(2.45, 2.50, Z) * (ss(.15, .19, abs(Y)) + (Z > 2.72) + (Z < 2.62)).clip(0, 1); lu = a.mean(-1, keepdims=True); L[g] = mez(a, lu * np.array([1.75, .85, .45]), m)
baja = ss(2.566, 2.538, Z); ojo = lambda s: np.exp(-np.maximum(0, abs(Y - s * .105) / .075 - .6) ** 2 * 6 - np.maximum(0, abs(Z - 2.662) / .05 - .5) ** 2 * 6)
def lengua(a):  # lengua fuera, sobre el labio
    c = .01 + .02 * ss(2.46, 2.33, Z); r = np.where(Z > 2.39, .052, np.sqrt(np.clip(.052 ** 2 - (Z - 2.39) ** 2, 0, None))); d = abs(Y - c) / r.clip(1e-4); m = ss(1.0, .90, d) * (Z < 2.468) * (Z > 2.339); s = .62 + .38 * np.sqrt(np.clip(1 - d ** 2, 0, 1)) - .28 * np.exp(-((Y - c) / .006) ** 2) * (Z > 2.37); return mez(a, np.array([.72, .13, .12]) * s[..., None], m)
G = dict(L); G['decidido'] = G['normal'] = L['furia']; G['grito'] = mez(L['furia'], L['risa'], baja); G['cerrado'] = mez(L['furia'], L['dolor'], np.maximum(ojo(-1) * (Z < 2.69), ojo(1) * (Z < 2.69)))
G['cerrado'] = mez(L['furia'], L['risa'], np.maximum(ojo(-1), ojo(1)) * ss(2.700, 2.685, Z)); G['burla'] = lengua(mez(mez(L['furia'], L['risa'], baja), L['dolor'], ss(-.01, .02, Y) * (1 - baja))); G['mareo'] = lengua(mez(L['susto'], L['dolor'], baja))
for g, a in G.items(): Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype('uint8')).save(f'{dst}/{g}.png')

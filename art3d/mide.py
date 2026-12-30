"""Vista de frente y de lado (sin perspectiva) de una malla importada, con rejilla cada .1 y números cada .5, para medir articulaciones. uso: mide.py npz textura salida.png [zoom]"""
import sys, bpy, numpy as np; from PIL import Image, ImageDraw; from mathutils.bvhtree import BVHTree
d = np.load(sys.argv[1]); v, t, uv = d['v'], d['t'], d['uv']; tex = np.asarray(Image.open(sys.argv[2]).convert('RGB')); cab = len(sys.argv) > 4; k = 300 if not cab else 900; z0, z1 = (0, 3.02) if not cab else (2.0, 3.02); R = .95 if not cab else .5
arbol = BVHTree.FromPolygons(v.tolist(), t.tolist())
def color(i, p):
    a, b, c = v[t[i]]; M = np.stack([a - c, b - c], 1); w = np.linalg.lstsq(M, p - c, rcond=None)[0]; q = uv[i][0] * w[0] + uv[i][1] * w[1] + uv[i][2] * (1 - w.sum()); q = q % 1; return tex[int((1 - q[1]) * (tex.shape[0] - 1)), int(q[0] * (tex.shape[1] - 1))]
def vista(lado):
    W, H = int(2 * R * k), int((z1 - z0) * k); im = np.full((H, W, 3), 60, 'u1')
    for j in range(H):
        for i in range(W):
            u, z = i / k - R, z1 - j / k; r = arbol.ray_cast((3, u, z), (-1, 0, 0)) if not lado else arbol.ray_cast((u, -3, z), (0, 1, 0))
            if r[0]: im[j, i] = color(r[2], np.array(r[0]))
    im = Image.fromarray(im); D = ImageDraw.Draw(im)
    for n in range(-10, 31):
        a = n / 10
        if -R < a < R: x = (a + R) * k; D.line((x, 0, x, H), fill=(255, 255, 0) if n % 5 == 0 else (120, 200, 255)); D.text((x + 2, 2), f'{a:.1f}', fill=(255, 255, 255))
        if z0 <= a <= z1: y = (z1 - a) * k; D.line((0, y, W, y), fill=(255, 255, 0) if n % 5 == 0 else (120, 200, 255)); D.text((2, y + 1), f'{a:.1f}', fill=(255, 255, 255))
    return im
A, B = vista(0), vista(1); M = Image.new('RGB', (A.width * 2 + 8, A.height)); M.paste(A, (0, 0)); M.paste(B, (A.width + 8, 0)); M.save(sys.argv[3])

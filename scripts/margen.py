#!/usr/bin/env python3
"""Mide el borde de los cabros en las hojas del duelo: python3 scripts/margen.py [hoja.webp ...]
Tanto por ciento del contorno exterior que es claro en vez de línea negra. Un margen de color por fuera del dibujo lo dispara."""
import glob, sys, numpy as np, cv2
R = __file__.rsplit('/', 2)[0] if '/' in __file__ else '..'
for f in sys.argv[1:] or sorted(glob.glob(f'{R}/client/assets/lucha/*-hd-*.webp')):
    a = cv2.imread(f, -1).astype('f4'); A = a[..., 3]; m = (A > 100).astype('u1'); y = a[..., :3] @ np.float32([.114, .587, .299])
    d = cv2.distanceTransform(m, cv2.DIST_L2, 3); s = (d > 0) & (d <= 2); ext = (A > 20) & (A <= 200)
    print(f"{f.rsplit('/', 1)[1]:24} borde claro {100 * (y[s] > 110).mean():5.1f} %   luz media {y[s].mean():5.0f}   suavizado {y[ext].mean():5.0f}")

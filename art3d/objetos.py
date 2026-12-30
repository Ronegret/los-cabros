"""Objetos de mano hechos a medida, en ejes de la mano: el puño en (0,0,-.22), +X sale por el pulgar y -Z sigue el antebrazo. Cada uno: (v, caras, color, metal, rugosidad)."""
import numpy as np
from escultor import V, ruido
def rejilla(nu, nv): return np.array([[i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j] for i in range(nu - 1) for j in range(nv - 1)])
def une(*P):
    v, t, c, n = [], [], [], 0
    for a, b, d in P: v.append(a); t.append(b + n); c.append(d); n += len(a)
    return np.concatenate(v), np.concatenate(t), np.concatenate(c)
A = np.linspace(0, 2 * np.pi, 41)
def torno(pf, eje=2, col=None): P = np.array([[(r * np.cos(a), r * np.sin(a), z) for a in A] for z, r in pf]).reshape(-1, 3); return P, rejilla(len(pf), 41), np.tile(col, (len(P), 1))
def tubo(c, r, col):
    c = np.asarray(c, float); d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; P = []
    for p, q, rr in zip(c, d, np.broadcast_to(r, len(c))): n = V(0, 1, 0); m = np.cross(q, n); P.append([p + rr * (np.cos(a) * n + np.sin(a) * m) for a in A])
    return np.array(P).reshape(-1, 3), rejilla(len(c), 41), np.tile(col, (len(c) * 41, 1))
def pesa(R=.30):  # pesa rusa de hierro con franja dorada y base plana
    cz = -.22 - .23 - R * .92; h = np.linspace(-np.pi * .36, np.pi / 2, 40); pf = [(-R * .90, .001), (-R * .90, R * .40)] + [(R * np.sin(a), max(.001, R * np.cos(a))) for a in h]; v, t, _ = torno(pf, col=V(1, 1, 1)); oro = (abs(v[:, 2]) < R * .20) & (np.hypot(v[:, 0], v[:, 1]) > R * .5); g = .75 + .5 * ruido(v, 14); c = np.where(oro[:, None], V(.80, .36, .03), V(.055, .052, .055)) * g[:, None]; v = v + V(0, 0, cz)
    u = np.linspace(0, 1, 40); a = np.pi * (1 - u); x = .185 * np.sign(np.cos(a)) * abs(np.cos(a)) ** .55; z = -.22 - .27 + .27 * np.sin(a) ** .5; return (*une((v, t, c), tubo(np.stack([x, 0 * x, z], -1), .050, V(.075, .07, .07))), .55, .36)
def petaca():  # petaca de acero, el tapón hacia el pulgar
    pf = [(-.17, .001), (-.17, .115), (-.155, .13), (.10, .13), (.135, .10), (.15, .045), (.17, .045), (.17, .052), (.215, .052), (.22, .001)]; v, t, c = torno(pf, col=V(.62, .60, .56)); cu = (v[:, 2] > -.10) & (v[:, 2] < .06); c = np.where(cu[:, None], V(.20, .075, .025), c); v = np.stack([v[:, 2] * 1.3 + .20, v[:, 0] * .62, v[:, 1] * 1.2 - .24], -1); return v, t, c, .6, .28
OBJ = dict(pesa=pesa, petaca=petaca)

"""De la malla importada al modelo listo para animar: corta la boca y reparte los pesos. uso: modelo2.py rodrigo entrada.npz textura.png salida.npz"""
import sys, importlib, numpy as np, bpy, bmesh
from PIL import Image; from escultor import *
C = importlib.import_module('cuerpos.' + sys.argv[1]); J = C.J; d = np.load(sys.argv[2]); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
B = C.BOCA; me = bpy.data.meshes.new('m'); me.from_pydata(d['v'].tolist(), [], d['t'].tolist()); me.uv_layers.new().data.foreach_set('uv', d['uv'].astype('f4').ravel()); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
F = [f for f in bm.faces if (c := f.calc_center_median()).x > .10 and abs(c.z - B['z']) < .06 and abs(c.y) < B['ancho'] + .02]
geo = {*F, *(e for f in F for e in f.edges), *(v for f in F for v in f.verts)}; r = bmesh.ops.bisect_plane(bm, geom=list(geo), dist=1e-6, plane_co=(0, 0, B['z']), plane_no=(0, 0, 1))
corte = [e for e in bm.edges if not hasattr(C, 'PINTADA') and all(abs(v.co.z - B['z']) < 1e-5 and v.co.x > .10 and abs(v.co.y) < B['ancho'] for v in e.verts)]; bmesh.ops.split_edges(bm, edges=corte); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); bm.verts.index_update()
abajo = np.zeros(len(bm.verts), bool)
for v in bm.verts: abajo[v.index] = (sum(f.calc_center_median().z for f in v.link_faces) / max(1, len(v.link_faces))) < B['z'] if abs(v.co.z - B['z']) < 1e-5 else v.co.z < B['z']
bm.to_mesh(me); v = np.array([x.co for x in me.vertices]); t = np.array([p.vertices for p in me.polygons]); uv = np.array([x.uv for x in me.uv_layers[0].data]).reshape(-1, 3, 2); print('corte', len(corte), v.shape, t.shape)
im = np.array(Image.open(sys.argv[3]).convert('RGB')) / 255.; h, w = im.shape[:2]; col = np.zeros((len(v), 3)); q = uv.reshape(-1, 2) % 1; col[t.ravel()] = im[((1 - q[:, 1]) * (h - 1)).astype(int), (q[:, 0] * (w - 1)).astype(int)]
W = {}; x, y, z = v.T; ay = abs(y)
E = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); E = np.concatenate([E, E[:, ::-1]])
def alisa(a, n):  # difunde un peso por la superficie
    g = np.bincount(E[:, 0], minlength=len(v)).clip(1)
    for _ in range(n): a = .5 * a + .5 * np.bincount(E[:, 0], a[E[:, 1]], len(v)) / g
    return a
pelo = (alisa(C.PELO(col, v).astype(float), 10) > .45).astype(float); cab = np.maximum(pelo, ss(J['cabeza'][2] + .02, J['cabeza'][2] + .10, z)); cab[(z > J['cabeza'][2] + .12)] = 1; cab = np.where(C.FUERA(col, v), 0, cab) if hasattr(C, 'FUERA') else cab; cab = alisa(cab, 2); sep = .50 - getattr(C, 'SEP', .50); ab_ = ay + sep; DZ = getattr(C, 'DZ', 0); resto = 1 - cab
def br_linea(u, lado):  # LINEA = (z, |y|) del hueco entre brazo y tronco a cada altura
    L = np.interp(z, *zip(*C.LINEA)); DB = getattr(C, 'DB', 0); a = .012 + .06 * ss(1.85 + DB, 2.1 + DB, z); return ss(L - a, L + a, ay) * np.maximum(ss(-.14, .12, u), z < 1.95 + DB) * lado * (z > getattr(C, 'BAJO', .96))
tr = 0
for k, s in (('C', -1), ('L', 1)):
    a, b, c = J['brazo' + k], J['antebrazo' + k], J['mano' + k]; e = (b - a) / norm(b - a); f = (c - b) / norm(c - b); u = (v - a) @ e; rad = norm(v - a - u[:, None] * e); lado = y * s > 0
    br = ss(-.14, .12, u) * ss(.42, .30, rad) * ss(.34, .50, ab_) * lado; lejos = (ab_ > .44 + .07 * ss(2.0, 1.8, z)) & lado & (z > .95) & (z < 2.0) & (ab_ > .50); br = np.where(lejos, 1, br); br = br * (z > .98) * np.where((z < 1.75) & (ab_ < .5), 0, 1); br = br_linea(u, lado) if hasattr(C, 'LINEA') else br; br = alisa(br, 22 if hasattr(C, 'LINEA') else 6) * resto
    q = ss(-.10, .10, (v - b) @ ((e + f) / norm(e + f))); m = ss(-.05, .05, (v - c) @ f); W['brazo' + k] = br * (1 - q); W['antebrazo' + k] = br * q * (1 - m); W['mano' + k] = br * q * m; tr = tr + br
    hp, r, p = J['muslo' + k], J['pierna' + k], J['pie' + k]; l = ss(-.04, .04, y * s) * ss(1.24, 1.0, z) * (1 - np.minimum(1, tr if k == 'L' else br)); q = ss(r[2] + .10, r[2] - .10, z); m = ss(p[2] + .05, p[2] - .05, z); W['muslo' + k] = l * (1 - q); W['pierna' + k] = l * q * (1 - m); W['pie' + k] = l * q * m
pier = sum(W[b + k] for b in ('muslo', 'pierna', 'pie') for k in 'CL'); tr = tr + pier; r = np.clip(resto - tr, 0, 1); q = ss(1.22, 1.72, z); W['pecho'] = r * q; W['pelvis'] = r * (1 - q); W['cabeza'] = cab; T = sum(W.values()).clip(1e-6); 
iguala = alisa((C.CALVA(v, col)).astype(float), 6) * ss(.10, .26, col.min(-1)) * .30 if hasattr(C, 'CALVA') else np.zeros(len(v)); gana = 1.45 + .75 * pier * (z > .22) - .2 * (z < .2) + .25 * W['pecho'] + .25 * W['pelvis']; marron = cab * (col.min(-1) < .22) * (z > 2.1) * (col.sum(-1) > .1); gana = gana + 1.0 * alisa(marron, 3); 
# cara pintada: cuánto manda la proyección de frente en cada vértice, y relieve suavizado debajo (las cejas y la boca las pone la pintura)
p = v[t]; nf = np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0]); nv = np.stack([np.bincount(t.ravel(), np.repeat(nf[:, i], 3), len(v)) for i in range(3)], -1); nx = alisa(nv[:, 0] / norm(nv).clip(1e-12), 6)
pinta = ss(.22, .55, nx) * ss(.215, .165, ay) * ss(.5, .9, cab) * ss(2.17, 2.21, z) * (x > -.02); nariz = np.exp(-np.maximum(0, ay / .062 - .75) ** 2 * 14) * ss(2.525, 2.545, z) * ss(2.70, 2.66, z); llano = alisa(ss(.0, .08, x) * cab * ss(2.30, 2.40, z) * ss(2.86, 2.78, z) * ss(.225, .18, ay) * (1 - nariz), 5)
proy = np.c_[y, z].copy()
# relieve de la cara como mapa de alturas de la superficie exterior, suavizado; solo se mueve la profundidad, así la pintura no se deforma
gy, gz, pa = np.arange(-.34, .34, .006), np.arange(2.14, 3.02, .006), .006; from mathutils.bvhtree import BVHTree; tc = t[cab[t].min(1) > .5]; arbol = BVHTree.FromPolygons(v.tolist(), tc.tolist()); H = np.array([[(lambda r: r[0].x if r[0] else -1)(arbol.ray_cast((1, a, b), (-1, 0, 0))) for b in gz] for a in gy]); peso = (H > -.05).astype(float); H = np.where(peso > 0, H, 0)
def borra(a, s):
    k = np.exp(-np.arange(-int(3 * s), int(3 * s) + 1) ** 2 / (2 * s * s)); 
    for e in (0, 1): a = np.apply_along_axis(lambda q: np.convolve(q, k, 'same'), e, a)
    return a
def lee(M):
    u, w = np.clip((y - gy[0]) / pa, 0, len(gy) - 1.01), np.clip((z - gz[0]) / pa, 0, len(gz) - 1.01); i, j = u.astype(int), w.astype(int); u, w = u - i, w - j; return (M[i, j] * (1 - u) + M[i + 1, j] * u) * (1 - w) + (M[i, j + 1] * (1 - u) + M[i + 1, j + 1] * u) * w
# la cara es una lámina propia sobre ese relieve, con el borde transparente; la malla de debajo se hunde un poco para que no asome
YY, ZZ = np.meshgrid(gy, gz, indexing='ij'); aY = abs(YY); N = np.exp(-np.maximum(0, aY / .062 - .75) ** 2 * 14) * ss(2.525 + DZ, 2.545 + DZ, ZZ) * ss(2.70 + DZ, 2.66 + DZ, ZZ); g5, g1 = (borra(H * peso, q) / borra(peso, q).clip(1e-6) for q in (4., 1.3)); X = g5 * (1 - N) + g1 * N; fr = ss(2.76, 2.82, ZZ); X = X * (1 - fr) + g1 * fr; bw = ss(2.42, 2.34, ZZ); X = X * (1 - bw) + (borra(H * peso, 2.) / borra(peso, 2.).clip(1e-6)) * bw
dx, dz = np.gradient(X, pa); pend = 1 / np.sqrt(1 + dx ** 2 + dz ** 2); alfa = ss(.30, .62, borra(pend, 2.) / borra(np.ones_like(pend), 2.)) * ss(.225, .165, aY) * ss(2.185, 2.23, ZZ) * ss(2.90, 2.77, ZZ) * (borra(peso, 1.5) / borra(np.ones_like(peso), 1.5) > .8)
if hasattr(C, 'MARCO'): m = C.MARCO; alfa = ss(.25, .55, borra(pend, 2.) / borra(np.ones_like(pend), 2.)) * ss(m[1], m[0], aY) * ss(m[2], m[3], ZZ) * ss(m[5], m[4], ZZ) * (borra(peso, 1.5) / borra(np.ones_like(peso), 1.5) > .8)
nY, nZ = X.shape; cv = np.stack([X + .006, YY, ZZ], -1).reshape(-1, 3); ct = np.array([[i * nZ + j, (i + 1) * nZ + j, (i + 1) * nZ + j + 1, i * nZ + j + 1] for i in range(nY - 1) for j in range(nZ - 1)]); ca = alfa.ravel(); ok = ca[ct].max(1) > 0; ct = ct[ok]
v = v.copy(); hunde = lee(alfa); v[:, 0] = x - np.maximum(0, x - (lee(X) - .012 * hunde)) * ss(.0, .5, hunde) * (cab > .5); pinta = pinta * 0
if hasattr(C, 'MANDIBULA'):  # la barba se recoge hacia la barbilla en vez de caer cuadrada
    lim = np.interp(z, *zip(*C.MANDIBULA)); f = np.minimum(1, lim / np.maximum(ay, 1e-4)); f = 1 - (1 - f) * cab * np.maximum(ss(-.16, -.02, x), ss(2.54, 2.47, z)); v[:, 1] = y * f
b0, bk = getattr(C, 'BARBA', (0, 1)); m = (z < b0) * cab; v[:, 2] = z + m * (b0 - z) * (1 - bk); cproy = cv[:, 1:].copy(); cv[:, 2] += np.maximum(0, b0 - cv[:, 2]) * (1 - bk); lin = lambda c: np.asarray(c, float) ** 2.2; cl = lin(col); piel = (cl[:, 0] > cl[:, 2] * 2.0) & (col.max(-1) > .42); es_pelo = (cab > .5) & (col.max(-1) < .42)
zonas = dict(piel=piel, pelo=es_pelo, pecho=(cab < .5) & ~piel & (tr - pier < .9) & (z > 1.42) | (cab < .5) & (z > 1.95) & ~piel, piernas=(z < 1.40) & (z > .27) & (ay < .52) & ~piel, pies=(z < .22))
tinte = np.ones((len(v), 3)); cuenta = np.zeros(len(v)); suma = np.zeros((len(v), 3))
for n, m in (zonas.items() if hasattr(C, 'COLOR') else ()):
    media = cl[m].mean(0); k = np.clip(lin(np.array(C.COLOR[n]) / 255.) / media, .3, 6); print(n, m.sum(), media.round(3), k.round(2)); p = alisa(m.astype(float), 2); suma += p[:, None] * k; cuenta += p
tinte = (suma + .02 * 1.4) / (cuenta + .02)[:, None] if hasattr(C, 'COLOR') else np.ones((len(v), 3))
np.savez(sys.argv[4], cv=cv, ct=ct, ca=ca, cproy=cproy, pinta=pinta, proy=proy, tinte=tinte, gana=gana, iguala=iguala, v=v, t=t, uv=uv, abajo=abajo, **{'w|' + k: a / T for k, a in W.items()}); print(T.min(), T.max())

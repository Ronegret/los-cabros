"""De la malla importada al modelo listo para animar: corta la boca y reparte los pesos. uso: modelo2.py rodrigo entrada.npz textura.png salida.npz"""
import sys, importlib, numpy as np, bpy, bmesh
from PIL import Image; from escultor import *
C = importlib.import_module('cuerpos.' + sys.argv[1]); J = C.J; d = np.load(sys.argv[2]); ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
B = C.BOCA; me = bpy.data.meshes.new('m'); me.from_pydata(d['v'].tolist(), [], d['t'].tolist()); me.uv_layers.new().data.foreach_set('uv', d['uv'].astype('f4').ravel()); bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
F = [f for f in bm.faces if (c := f.calc_center_median()).x > .10 and abs(c.z - B['z']) < .06 and abs(c.y) < B['ancho'] + .02]
geo = {*F, *(e for f in F for e in f.edges), *(v for f in F for v in f.verts)}; r = bmesh.ops.bisect_plane(bm, geom=list(geo), dist=1e-6, plane_co=(0, 0, B['z']), plane_no=(0, 0, 1))
corte = [e for e in bm.edges if all(abs(v.co.z - B['z']) < 1e-5 and v.co.x > .10 and abs(v.co.y) < B['ancho'] for v in e.verts)]; bmesh.ops.split_edges(bm, edges=corte); bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3]); bm.verts.index_update()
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
pelo = (alisa(C.PELO(col, v).astype(float), 10) > .45).astype(float); cab = np.maximum(pelo, ss(J['cabeza'][2] + .02, J['cabeza'][2] + .10, z)); cab[(z > J['cabeza'][2] + .12)] = 1; cab = alisa(cab, 2); resto = 1 - cab
tr = 0
for k, s in (('C', -1), ('L', 1)):
    a, b, c = J['brazo' + k], J['antebrazo' + k], J['mano' + k]; e = (b - a) / norm(b - a); f = (c - b) / norm(c - b); u = (v - a) @ e; rad = norm(v - a - u[:, None] * e); lado = y * s > 0
    br = ss(-.14, .12, u) * ss(.42, .30, rad) * ss(.34, .50, ay) * lado; lejos = (ay > .44 + .07 * ss(2.0, 1.8, z)) & lado & (z > .95) & (z < 2.0) & (ay > .50); br = np.where(lejos, 1, br); br = br * (z > .98) * np.where((z < 1.75) & (ay < .5), 0, 1); br = alisa(br, 6) * resto
    q = ss(-.10, .10, (v - b) @ ((e + f) / norm(e + f))); m = ss(-.05, .05, (v - c) @ f); W['brazo' + k] = br * (1 - q); W['antebrazo' + k] = br * q * (1 - m); W['mano' + k] = br * q * m; tr = tr + br
    hp, r, p = J['muslo' + k], J['pierna' + k], J['pie' + k]; l = ss(-.04, .04, y * s) * ss(1.24, 1.0, z) * (1 - np.minimum(1, tr if k == 'L' else br)); q = ss(r[2] + .10, r[2] - .10, z); m = ss(p[2] + .05, p[2] - .05, z); W['muslo' + k] = l * (1 - q); W['pierna' + k] = l * q * (1 - m); W['pie' + k] = l * q * m
pier = sum(W[b + k] for b in ('muslo', 'pierna', 'pie') for k in 'CL'); tr = tr + pier; r = np.clip(resto - tr, 0, 1); q = ss(1.22, 1.72, z); W['pecho'] = r * q; W['pelvis'] = r * (1 - q); W['cabeza'] = cab; T = sum(W.values()).clip(1e-6); 
iguala = alisa((C.CALVA(v, col)).astype(float), 6) * ss(.10, .26, col.min(-1)) * .65 if hasattr(C, 'CALVA') else np.zeros(len(v)); gana = 1.45 + .75 * pier * (z > .22) - .2 * (z < .2) + .25 * W['pecho'] + .25 * W['pelvis']; np.savez(sys.argv[4], gana=gana, iguala=iguala, v=v, t=t, uv=uv, abajo=abajo, **{'w|' + k: a / T for k, a in W.items()}); print(T.min(), T.max())

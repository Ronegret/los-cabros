"""Esqueleto, cara y fotografía: coloca el modelo en una pose y lo retrata en Blender con fondo transparente."""
import bpy, numpy as np, sys
from escultor import *
import rodrigo as M
J = M.J; R = lambda e, g: rot(e, g)
PADRE = {'pecho': 'pelvis', 'cabeza': 'pecho', **{f'{b}{k}': p + (k if p not in ('pecho', 'pelvis') else '') for k in 'CL' for b, p in (('brazo', 'pecho'), ('antebrazo', 'brazo'), ('mano', 'antebrazo'), ('muslo', 'pelvis'), ('pierna', 'muslo'), ('pie', 'pierna'))}}
ORDEN = ['pelvis', 'pecho', 'cabeza'] + [b + k for k in 'CL' for b in ('brazo', 'antebrazo', 'mano', 'muslo', 'pierna', 'pie')]
ESC = {}  # escala de huesos por fotograma (puño grande al pegar)

def pierna(P, T, k, s_):
    """Coloca el pie donde se pide: pie{k} = (x, alto, giro) con alto = separación del suelo del punto más bajo."""
    G, o, _ = T; x, alto, gi, *sep = P['suelo' + k]; a = np.radians(gi); yy = s_ * (sep[0] if sep else .27)
    t = V(x, yy, alto + .19 * np.cos(a) + (.21 * np.sin(a) if a > 0 else .42 * np.sin(-a))); h = o + G @ (J['muslo' + k] - J['pelvis']); d = G.T @ (t - h); l1, l2 = M.LARGO['muslo'], M.LARGO['pierna']
    L = min(norm(d), (l1 + l2) * .998); d = d * L / norm(d); th = np.pi - np.arccos(np.clip((l1 ** 2 + l2 ** 2 - L ** 2) / (2 * l1 * l2), -1, 1)); zc = l1 + l2 * np.cos(th); b = np.arcsin(np.clip(d[1] / zc, -1, 1)); xp = -l2 * np.sin(th); zp = -zc * np.cos(b)
    f = np.arctan2(d[0], d[2]) - np.arctan2(xp, zp); f = (f + np.pi) % (2 * np.pi) - np.pi; pel = np.radians(P.get('pelvis', (0, 0, 0))[0]); P['muslo' + k] = (np.degrees(-f), np.degrees(b) * s_); P['rodilla' + k] = np.degrees(th); P['pie' + k] = gi + np.degrees(pel + f + th)

def huesos(P):
    """Pose -> transformaciones (G, origen) por hueso. Ángulos en grados; positivo es hacia delante."""
    g = lambda k, d=0: P.get(k, d); T = {}; rel = {}
    pel = g('pelvis', (0, 0, 0)); rel['pelvis'] = R('z', pel[1]) @ R('y', pel[0]) @ R('x', pel[2])
    pc = g('pecho', (0, 0, 0)); P = dict(P); o0 = J['pelvis'] + V(g('x', 0), 0, g('z', 0))
    for k, s in (('C', -1), ('L', 1)):
        if 'suelo' + k in P: pierna(P, (rel['pelvis'], o0, 0), k, s)
    g = lambda k, d=0: P.get(k, d); rel['pecho'] = R('z', pc[1]) @ R('y', pc[0]) @ R('x', pc[2])
    cb = g('cabeza', (0, 0, 0)); rel['cabeza'] = R('z', cb[1] - 15) @ R('y', cb[0]) @ R('x', cb[2])
    for k, s in (('C', -1), ('L', 1)):
        b = g('brazo' + k, (0, 12, 0)); A = R('x', 45 * s); q = R('y', -b[0]) @ R('x', b[1] * s) @ R('z', (b[2] if len(b) > 2 else 0) * s); rel['brazo' + k] = q @ A.T  # del reposo en A a la pose
        rel['antebrazo' + k] = A @ R('y', -g('codo' + k, 15)) @ A.T; m = g('muneca' + k, (0, 0)); rel['mano' + k] = A @ R('z', m[1] * s) @ R('y', -m[0]) @ A.T
        u = g('muslo' + k, (0, 4)); rel['muslo' + k] = R('y', -u[0]) @ R('x', u[1] * s) @ R('z', (u[2] if len(u) > 2 else 0) * s); rel['pierna' + k] = R('y', g('rodilla' + k, 3)); rel['pie' + k] = R('y', -g('pie' + k, 0))
    for b in ORDEN:
        if b == 'pelvis': G = rel[b]; o = J[b] + V(g('x', 0), 0, g('z', 0))
        else: Gp, op, rp = T[PADRE[b]]; o = op + Gp @ (J[b] - J[PADRE[b]]); G = Gp @ rel[b]
        T[b] = (G, o, J[b])
    return T

def material(n, ru, sss=0, brillo=.4, pelusa=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; a = nt.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; nt.links.new(a.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = ru; b.inputs['Specular IOR Level'].default_value = brillo
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .04, .02); b.inputs['Subsurface Scale'].default_value = .5
    if pelusa: b.inputs['Sheen Weight'].default_value = pelusa
    return m
def rejilla(nu, nv): return np.array([[i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j] for i in range(nu - 1) for j in range(nv - 1)])

class Estudio:
    def __init__(s, npz, tam=512, muestras=20):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.sc = sc = bpy.context.scene; s.ob = {}
        D = np.load(npz); s.pz = {}
        for k in D.files:
            q = k.split('|'); d = s.pz.setdefault(q[0], {'w': {}})
            if q[1] == 'w': d['w'][q[2]] = D[k]
            else: d[q[1]] = D[k]
        s.mat = {'tela': material('tela', .85, pelusa=.08, brillo=.2), 'piel': material('piel', .40, .15, .45), 'goma': material('goma', .45), 'pelo': material('pelo', .48, brillo=.5), 'ojo': material('ojo', .08, brillo=.8), 'boca': material('boca', .3), 'metal': material('metal', .30)}; s.mat['metal'].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .75
        for n, d in s.pz.items(): s.nuevo(n, d['v'], d['t'], d['c'], str(d['m']))
        # ojos, párpados, cejas, dientes y lengua: superficies paramétricas que cambian con el gesto
        u, v = np.meshgrid(np.linspace(0, np.pi, 24), np.linspace(-np.pi, np.pi, 40), indexing='ij'); s.esf = np.stack([np.cos(u), np.sin(u) * np.cos(v), np.sin(u) * np.sin(v)], -1).reshape(-1, 3); s.Fe = rejilla(24, 40)
        for n, m, F, N in [(a + k, m, F, N) for k in 'CL' for a, m, F, N in (('ojo', 'ojo', s.Fe, 960), ('psup', 'piel', rejilla(14, 22), 308), ('pinf', 'piel', rejilla(14, 22), 308), ('ceja', 'pelo', rejilla(16, 13), 208))] + [('dsup', 'ojo', rejilla(24, 9), 216), ('dinf', 'ojo', rejilla(24, 9), 216), ('lengua', 'boca', s.Fe, 960)]:
            s.nuevo(n, np.zeros((N, 3)), F, np.ones((N, 3)), m)
        # barril: perfil girado alrededor de su eje, con asa y empuñadura (ejes de la mano: +X sale por el pulgar)
        pf = [(.0, .0), (.0, .20), (.03, .225), (.07, .225), (.085, .20), (.10, .205), (.14, .262), (.25, .275), (.27, .29), (.30, .29), (.32, .275), (.50, .275), (.52, .29), (.55, .29), (.57, .275), (.68, .262), (.72, .205), (.735, .20), (.75, .225), (.79, .225), (.80, .20), (.74, .185), (.735, .06), (.755, .055), (.755, .0)]
        an = np.linspace(0, 2 * np.pi, 49); K = np.array([[(x, rr * np.cos(a), rr * np.sin(a)) for a in an] for x, rr in pf]).reshape(-1, 3); s.keg = K + V(.17, .02, -.20)
        cl = np.array([.30, .285, .26]) * (.55 + .7 * ruido(K * V(1, 1, 1), 5) + .25 * ruido(K, 19))[:, None]; s.nuevo('barril', K, rejilla(len(pf), 49), cl, 'metal')
        q = np.linspace(0, 1, 14); G = np.array([[(-.10 + .30 * t, .036 * np.cos(a), .036 * np.sin(a)) for a in an] for t in q]).reshape(-1, 3) + V(0, .02, -.20); s.mango = G; s.nuevo('mango', G, rejilla(14, 49), np.full((len(G), 3), .012), 'goma')
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.75, .62, .50, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .30
        def luz(n, pos, e, col, t):
            l = bpy.data.lights.new(n, 'AREA'); l.energy = e; l.color = col; l.size = t; o = bpy.data.objects.new(n, l); sc.collection.objects.link(o); o.location = pos; import mathutils; o.rotation_euler = (mathutils.Vector((0, 0, 1.5)) - o.location).to_track_quat('-Z', 'Y').to_euler()
        luz('clave', (1.6, -4.2, 4.6), 250, (1, .94, .86), 1.8); luz('relleno', (-4.2, -2.6, 1.6), 40, (1, .82, .6), 3); luz('oro', (3.0, 3.6, 3.0), 850, (1, .60, .16), 1.0); luz('contra', (-3.4, 3.2, 3.4), 850, (1, .62, .18), 1.0)
        c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 4.4; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); a = np.radians(5); o.location = (0, -10 * np.cos(a), 1.5 + 10 * np.sin(a)); o.rotation_euler = (np.pi / 2 - a, 0, 0); sc.camera = o; s.cam = c
        r = sc.render; r.engine = 'CYCLES'; r.resolution_x = r.resolution_y = tam; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.image_settings.compression = 15; sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = .35
        cy = sc.cycles; cy.samples = muestras; cy.use_denoising = True; cy.max_bounces = 4; cy.use_adaptive_sampling = True; r.use_persistent_data = True
    def nuevo(s, n, v, t, c, m):
        me = bpy.data.meshes.new(n); me.from_pydata(np.asarray(v).tolist(), [], np.asarray(t).tolist()); a = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel()); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.materials.append(s.mat[m]); o = bpy.data.objects.new(n, me); s.sc.collection.objects.link(o); s.ob[n] = o
    def pon(s, n, v, c=None):
        me = s.ob[n].data; me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); me.update()
        if c is not None: me.color_attributes['c'].data.foreach_set('color', np.c_[c, np.ones(len(c))].astype('f4').ravel())
    def sup(s, y, z):  # x de la cara en (y, z), para apoyar las cejas
        x = np.linspace(.05, .5, 90); p = np.stack([x, np.full(90, y), np.full(90, z)], -1); d = M.cabeza(p); i = np.where(d < 0)[0]; return x[i[-1]] if len(i) else .25
    def cara(s, gesto, mira, X):
        g = M.GESTOS[gesto]; Rx = lambda a: np.radians(a)
        for k, q in (('C', -1), ('L', 1)):
            c = V(.238, q * .127, .465); r = .098; mx, mz = mira; mx = mx - q * .28 if g.get('bizco') else mx; d = V(1, np.sin(mx), np.sin(mz)); d /= norm(d)
            e = s.esf @ np.stack([d, np.cross(V(0, 0, 1), d) / norm(np.cross(V(0, 0, 1), d)), V(0, 0, 1)]); a = np.arccos(np.clip(e @ d, -1, 1)); f = g['pupila']
            col = np.where((a < .20 * f ** .5)[:, None], V(.004, .003, .003), np.where((a < .40 * f ** .5)[:, None], V(.16, .06, .02), np.where((a < .45 * f ** .5)[:, None], V(.03, .012, .006), V(.88, .87, .85)))); br = np.arccos(np.clip(e @ (V(.9, -.28, .34) / norm(V(.9, -.28, .34))), -1, 1)) < .1; col[br] = 1.0
            s.pon('ojo' + k, X(c + e * r), col); sup = g.get('sup2', g['sup']) if k == 'L' else g['sup']
            for n, a0, a1 in (('psup', 175, 70 - 120 * sup), ('pinf', -175, -70 + 120 * g['inf'])):
                t, u = np.meshgrid(np.linspace(a0, a1, 14), np.linspace(-1, 1, 22), indexing='ij'); u = np.arcsin(u * .995); caida = 1 if n == 'psup' else -1; ang = Rx(t); rr = r * 1.075 + .006 * (np.arange(14)[:, None] > 11)
                pl = np.stack([np.cos(u) * np.cos(ang), np.sin(u), np.cos(u) * np.sin(ang)], -1) * rr[..., None]; s.pon(n + k, X(c + pl.reshape(-1, 3)), np.tile(M.PIEL * .82, (308, 1)))
            h, gi = g['ceja'][0 if k == 'C' else 1]; t = np.linspace(0, 1, 16); y = (.035 + .215 * t); z = .578 + h + .03 * np.sin(t * 3.1) - .012 * t + np.tan(Rx(gi)) * (y - .13); gr = .047 * np.sin(np.clip(t * .82 + .17, 0, 1) * np.pi) ** .6 + .006
            P = np.array([[s.sup(q * yy, min(zz, .72)) + .012, q * yy, zz] for yy, zz in zip(y, z)]); an = np.linspace(0, 2 * np.pi, 13); w = P[:, None] + gr[:, None, None] * np.stack([np.cos(an) * .62, 0 * an, np.sin(an)], -1)[None]; w = w.reshape(-1, 3); s.pon('ceja' + k, X(w), M.BARBA * .8 * (.75 + .5 * ruido(w * V(1, 1, 1), 30))[:, None])
        b = g['boca']; z0 = .215 + b.get('z', 0)
        def fila(n, za, zb, on):
            a, h = np.meshgrid(np.linspace(-1, 1, 24), np.linspace(0, 1, 9), indexing='ij'); y = a * b['ancho'] * 1.02; x = .345 - .9 * y ** 2 + .012 * np.sin(h * np.pi); z = za + (zb - za) * h + b['curva'] * a ** 2 * .5; v = np.stack([x, y, z], -1).reshape(-1, 3) if on else np.zeros((216, 3)) + V(.1, 0, .3)
            junta = np.abs((a * 3.6 + 50) % 1 - .5) > .45; s.pon(n, X(v), np.where(junta.reshape(-1, 1), V(.42, .38, .33), V(.86, .83, .76)))
        dn = g['dientes']; fila('dsup', z0 + b['alto'] * 1.15, z0 + (b['alto'] * .28 if dn == 1 else .003), dn > 0); fila('dinf', z0 - b['alto'] * 1.15, z0 - .003, dn == 2)
        l = g.get('lengua', 0); e = s.esf * (V(.13, b['ancho'] * .62, .035) if l == 1 else V(.05, .055, .10)) + (V(.27, 0, z0 - b['alto'] * .72) if l == 1 else V(.385, .01, z0 - .075)); s.pon('lengua', X(e if l else e * 0 + V(.1, 0, .3)), np.tile(V(.62, .10, .09), (960, 1)))
    def posa(s, P, gesto='normal', mira=(0, 0), manos=('puno', 'puno'), giro=-42, barril=None):
        T = huesos(P); Y = R('z', giro + P.get('giro', 0)); ap = P.get('aplasta', 1); piv = V(0, 0, 0)
        esc = {'cabeza': 1.13, **P.get('escala', {})}; vuelta = R('y', P.get('vuelta', 0)); cv = V(0, 0, 1.35)
        def fin(v): v = (v - cv) @ vuelta.T + cv if P.get('vuelta') else v; v = v * V(1 / ap ** .5, 1 / ap ** .5, ap); return v @ Y.T + V(P.get('dx', 0), 0, P.get('dz', 0))
        def X(b): G, o, j = T[b]; e = esc.get(b, 1); return lambda v: fin(((v - j) * e) @ G.T + o)
        s.fin, s.T = fin, T
        usa = {f'mano_{m}_{k}' for m, k in zip(manos, 'CL')} | {'barba_' + gesto, 'camiseta', 'brazoC', 'brazoL', 'pantalon', 'zapatoC', 'zapatoL', 'cabeza'}
        for n, d in s.pz.items():
            o = s.ob[n]; H = None; o.hide_render = n not in usa
            if o.hide_render: continue
            v = d['v']; s.pon(n, sum(w[:, None] * X(b)(v) for b, w in d['w'].items() if w.max() > 0))
        for n, v in (('barril', s.keg), ('mango', s.mango)):
            s.ob[n].hide_render = not barril
            if barril:
                k = barril; A = rot('x', 45 if k == 'L' else -45); w = (v * V(1, 1 if k == 'L' else -1, 1)) @ A.T + J['mano' + k]; s.pon(n, X('mano' + k)(w))
        H = X('cabeza'); s.cara(gesto, mira, lambda v: H(np.asarray(v) + J['cabeza']))
        # cabeza: la escultura está en local; llevarla a su sitio
        for n in ('cabeza', 'barba_' + gesto): s.pon(n, H(s.pz[n]['v'] + J['cabeza']))
    def suelo(s):  # z del punto más bajo de las zapatillas
        return min(np.array([v.co[2] for v in s.ob[z].data.vertices]).min() for z in ('zapatoC', 'zapatoL'))
    def encuadra(s, unidades): s.cam.ortho_scale = unidades; o = s.sc.camera; a = np.radians(5); h = unidades * .5 - .75; o.location = (0, -10 * np.cos(a), h + 10 * np.sin(a)); s.h = h; s.u = unidades
    def pixel(s, p):  # punto del mundo -> píxel de la imagen
        a = np.radians(5); n = s.sc.render.resolution_x; q = np.asarray(p) - V(0, 0, s.h); return (n / 2 + q[0] * n / s.u, n / 2 - (q[2] * np.cos(a) + q[1] * np.sin(a)) * n / s.u)
    def mano(s, k): G, o, j = s.T['mano' + k]; return s.pixel(s.fin(o + G @ (rot('x', 45 if k == 'L' else -45) @ V(0, 0, -.2))))
    def foto(s, f): s.sc.render.filepath = f; bpy.ops.render.render(write_still=True)

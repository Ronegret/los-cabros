"""Dibuja el cuerpo animado como una viñeta: color plano por zonas, una sombra de corte limpio y línea negra. Mismo esqueleto y mismos clips que estudio2.
Blender solo da datos por píxel (color de la textura, normal, profundidad, posición en reposo y zona del cuerpo); el dibujo se compone aquí a doble tamaño y se reduce."""
from skimage.morphology import skeletonize
import os, tempfile, cv2, numpy as np, bpy, OpenEXR
from estudio2 import Estudio2, V, norm
LUZ = V(-.52, -.58, .68); LUZ = LUZ / norm(LUZ); hexa = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], 'f4') / 255
class Comic(Estudio2):
    HONDO = .035
    def __init__(s, id_, npz, tex, tam=840):
        d = dict(np.load(npz)); d['ct'] = d['ct'][(d['ca'][d['ct']] > .5).all(1)]; d['ca'] = np.ones_like(d['ca']); npz = tempfile.mktemp('.npz'); np.savez(npz, **d)  # la cara, con borde limpio: en plano no hay nada que fundir
        super().__init__(id_, npz, tex, tam * 2, 1); s.tam = tam;
        sc = s.sc; r = sc.render; vl = sc.view_layers[0]; cy = sc.cycles
        cy.use_denoising = cy.use_adaptive_sampling = False; cy.samples = 1; cy.max_bounces = 0; cy.transparent_max_bounces = 8; cy.pixel_filter_type = 'BOX'; cy.filter_width = .01; r.film_transparent = True
        for o in list(sc.collection.objects):
            if o.type == 'LIGHT': bpy.data.objects.remove(o)
        r.image_settings.media_type = 'MULTI_LAYER_IMAGE'; r.image_settings.file_format = 'OPEN_EXR_MULTILAYER'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; r.image_settings.exr_codec = 'ZIPS'; vl.use_pass_normal = vl.use_pass_z = True
        for n in ('ALB', 'REP', 'ZON'): a = vl.aovs.add(); a.name = n; a.type = 'COLOR'
        g = lambda *b: sum(s.w[x][:, 0] for x in b); me = s.ob['cuerpo'].data; z = np.c_[g('cabeza'), g('brazoC', 'brazoL', 'antebrazoC', 'antebrazoL', 'manoC', 'manoL'), g('pelvis', 'musloC', 'musloL', 'piernaC', 'piernaL', 'pieC', 'pieL')]
        for n, a in (('rep', s.v), ('zon', z)): me.attributes.new(n, 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', a.astype('f4').ravel())
        for i, (n, m) in enumerate(s.mat.items()):
            nt = m.node_tree; ns = nt.nodes; b = ns.get('Principled BSDF')
            if not b: continue
            def aov(k, sock=None, val=None):
                q = ns.new('ShaderNodeOutputAOV'); q.aov_name = k
                if sock: nt.links.new(sock, q.inputs['Color'])
                else: q.inputs['Color'].default_value = val
            def attr(k): q = ns.new('ShaderNodeAttribute'); q.attribute_name = k; return q.outputs['Vector']
            img = next((x for x in ns if x.type == 'TEX_IMAGE'), None); src = img.outputs[0] if img else (b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None); aov('ALB', src, None if src else tuple(b.inputs['Base Color'].default_value))
            if n == 'cuerpo': aov('REP', attr('rep')); aov('ZON', attr('zon'))
            else: aov('ZON', None, (0, 0, 0, 1)); aov('REP', None, (0, 0, 9 if n == 'cara' else 8, 1))
    def datos(s):
        f = tempfile.mktemp('.exr'); s.sc.render.filepath = f; bpy.ops.render.render(write_still=True); ch = {k: c for p in OpenEXR.File(f, separate_channels=True).parts for k, c in p.channels.items()}; os.remove(f); D = {}
        for k, c in ch.items(): q = k.split('.'); D.setdefault(q[-2] if len(q) > 1 else '', {})[q[-1]] = np.asarray(c.pixels, 'f4')
        if not {'Depth', 'Z'} & set(D): raise KeyError(sorted(ch))
        j = lambda n, l: np.stack([D[n][x] for x in l], -1); r = lambda n: j(n, 'RGB' if 'R' in D[n] else 'XYZ')
        return dict(alfa=D['Combined']['A'] > .5, z=next(iter(next(v for q, v in D.items() if q in ('Depth', 'Z')).values())), n=r('Normal'), alb=r('ALB').clip(0, 1) ** (1 / 2.2), rep=r('REP'), zon=r('ZON'))
    def foto(s, f):
        d = s.datos(); s.d = d; A = d['alfa']; cara = (d['rep'][..., 2] > 8.5) & A; cosa = (d['rep'][..., 2] > 7.5) & ~cara & A; base, sombra, clase = s.C.VINETA(d, cara, cosa)
        n = cv2.GaussianBlur(d['n'] * A[..., None], (0, 0), 5); n /= np.linalg.norm(n, axis=-1, keepdims=True).clip(1e-4); luz = n @ LUZ; osc = (luz < .30) & A; osc = cv2.medianBlur(osc.astype('u1') * 255, 9) > 127; bri = (luz > .93) & A
        c = np.where((osc & ~cara)[..., None], base * sombra, base); c = np.where((bri & ~cara)[..., None], c * .82 + .18 * np.minimum(1, c * 1.5 + .08), c)
        # líneas: silueta, un miembro delante de otro, pliegues marcados y cambio de color
        z = np.where(A, d['z'], 30.); k3 = np.ones((3, 3), 'u1'); salto = (z - cv2.erode(z, k3)) > np.where(cara, .2, .07); L1 = (salto & A) | (cv2.dilate(A.astype('u1'), k3) > 0) & ~A
        cl = clase.astype('u1'); L2 = (cv2.dilate(cl, k3) != cl) & A; q = cv2.GaussianBlur(d['n'] * A[..., None], (0, 0), 2.6); hondo = -(cv2.Sobel(q[..., 0], cv2.CV_32F, 1, 0, ksize=3) - cv2.Sobel(q[..., 2], cv2.CV_32F, 0, 1, ksize=3)) / 8
        lejos = cv2.distanceTransform((A & ~cv2.dilate(L1.astype('u1'), k3).astype(bool)).astype('u1'), cv2.DIST_L2, 3) > 9; L3 = skeletonize((hondo > s.HONDO) & lejos & ~cara)  # solo los pliegues que se hunden, a una línea
        def limpia(m, a): q, l, st, _ = cv2.connectedComponentsWithStats(m.astype('u1'), connectivity=8); return (st[:, 4] >= a)[l] & (l > 0)
        g = s.tam / 420; e = lambda t: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (t | 1, t | 1)); tin = lambda m, t: cv2.dilate(m.astype('u1'), e(int(t)))
        T = tin(limpia(L1, 14), 5 * g / 2 + 2) | tin(limpia(L2, 24), 2 * g) | tin(limpia(L3, 34), 1.6 * g); T = cv2.GaussianBlur(T.astype('f4'), (0, 0), 1.4); T = np.clip((T - .5) * 2.4 + .5, 0, 1); s.partes = (L1, L2, L3)
        neg = V(.141, .059, .031) * .8; a = np.maximum(A.astype('f4'), T); c = np.where(A[..., None], c, neg); c = c * (1 - T[..., None]) + neg * T[..., None]
        o = cv2.resize(np.dstack([c * a[..., None], a]).astype('f4'), (s.tam, s.tam), interpolation=cv2.INTER_AREA); o[..., :3] /= o[..., 3:].clip(1e-3); cv2.imwrite(f, (o[..., [2, 1, 0, 3]].clip(0, 1) * 255 + .5).astype('u1'))
    def pixel(s, p): x, y = super().pixel(p); return x / 2, y / 2

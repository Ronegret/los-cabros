"""Igual que estudio.py pero con una malla con textura (GLB): huesos, gestos por deformación de la cara y fotografía."""
import importlib, numpy as np, bpy; import estudio as E0; from estudio import Estudio, rejilla, material, ORDEN, PADRE; from escultor import *
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# boca: abre (grados de mandíbula), curva (+ sonríe), ancho; ceja: (altura, sube la punta interior) cerca/lejos
CARA = dict(
    normal=dict(abre=0, curva=0, sup=.20, inf=.05, ceja=[(.008, .03)] * 2, pup=1), decidido=dict(abre=0, curva=.004, sup=.28, inf=.10, ceja=[(0, .006)] * 2, pup=1),
    furia=dict(abre=11, curva=-.012, sup=.30, inf=.24, ceja=[(-.012, -.012)] * 2, pup=.8, juntos=1), grito=dict(abre=23, curva=0, sup=.08, inf=.06, ceja=[(-.002, -.004)] * 2, pup=.8, lengua=1),
    susto=dict(abre=17, curva=-.012, estrecha=.62, sup=-.02, inf=-.02, ceja=[(.055, .075)] * 2, pup=.55), dolor=dict(abre=10, curva=-.022, sup=.74, inf=.66, ceja=[(-.004, .055), (-.010, .02)], pup=1, juntos=1),
    risa=dict(abre=20, curva=.030, sup=.56, inf=.62, ceja=[(.040, .035)] * 2, pup=1, lengua=1), burla=dict(abre=12, curva=.022, sup=.62, sup2=.12, inf=.12, ceja=[(-.008, .0), (.055, .03)], pup=1, lengua=2),
    mareo=dict(abre=11, curva=-.012, sup=.42, inf=.10, ceja=[(.03, .05), (.012, .03)], pup=.7, lengua=2, bizco=1), cerrado=dict(abre=0, curva=.004, sup=.72, inf=.62, ceja=[(-.002, .012)] * 2, pup=1))

BARBILLA = dict(grito=.055, risa=.05, burla=.05, susto=.035, mareo=.02)  # cuánto baja la barba al abrir la boca
class Estudio2(Estudio):
    def __init__(s, id_, npz, tex, tam=480, muestras=24, barril=None):
        s.C = importlib.import_module('cuerpos.' + id_); s.J = s.C.J; vac = '/tmp/art/vacio.npz'; np.savez(vac); super().__init__(vac, tam, muestras)
        for n in list(s.ob):
            if n[:4] in ('ceja', 'barr', 'mang') : o = s.ob.pop(n); bpy.data.objects.remove(o)
        d = np.load(npz); s.v, s.t, s.ab = d['v'], d['t'], d['abajo']; s.w = {k[2:]: d[k][:, None] for k in d.files if k[:2] == 'w|'}
        def conimagen(n, f, ru, g=1.0):
            m = material(n, ru, brillo=.22); nt = m.node_tree; i = nt.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f); b = nt.nodes['Principled BSDF']; c = nt.nodes.new('ShaderNodeBrightContrast'); h = nt.nodes.new('ShaderNodeHueSaturation'); h.inputs['Value'].default_value = g; h.inputs['Saturation'].default_value = 1.22; nt.links.new(i.outputs[0], h.inputs['Color']); nt.links.new(h.outputs[0], b.inputs['Base Color']); return m
        s.mat['cuerpo'] = conimagen('cuerpo', tex, .78, 1.45)
        def malla(n, v, t, uv, m):
            s.nuevo(n, v, t, np.ones((len(v), 3)), m); s.ob[n].data.uv_layers.new().data.foreach_set('uv', uv.astype('f4').ravel())
        malla('cuerpo', s.v, s.t, d['uv'], 'cuerpo'); s.iguala = d['iguala']; s.tinte = d['tinte']; s.keg = None
        import objetos; s.obj = {}
        for n, f in objetos.OBJ.items(): v, t, c, me, ru = f(); s.mat[n] = material(n, ru, brillo=.5); s.mat[n].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = me; s.nuevo(n, v, t, c, n); s.obj[n] = v
        s.nuevo('fondo', np.zeros((400, 3)), rejilla(20, 20), np.tile(V(.05, .006, .006), (400, 1)), 'boca')
        # orientación de reposo de cada hueso: lleva el canónico (colgando hacia -Z) a la malla
        def A(a, b): u = V(0, 0, -1); w = (b - a) / norm(b - a); c = np.cross(u, w); k = np.array([[0, -c[2], c[1]], [c[2], 0, -c[0]], [-c[1], c[0], 0]]); return np.eye(3) + k + k @ k / (1 + u @ w)
        J = s.J; s.A = {b: np.eye(3) for b in ORDEN}
        for k in 'CL': s.A['brazo' + k] = A(J['brazo' + k], J['antebrazo' + k]); s.A['antebrazo' + k] = A(J['antebrazo' + k], J['mano' + k]); s.A['mano' + k] = A(J['mano' + k], s.nudillos(k)); s.A['muslo' + k] = A(J['muslo' + k], J['pierna' + k]); s.A['pierna' + k] = A(J['pierna' + k], J['pie' + k])
        im = np.array(__import__('PIL.Image').Image.open(tex).convert('RGB')) / 255.; o = s.C.OJO; i = np.argmin(norm(s.v[s.t].mean(1) - V(.25, o['y'] * 1.15, o['z'] - .075))); q = d['uv'][i].mean(0); piel = im[int((1 - q[1]) * (im.shape[0] - 1)), int(q[0] * (im.shape[1] - 1))]; s.piel = piel ** 2.2 * 1.45; print('piel', piel)
        nt = s.mat['cuerpo'].node_tree; b = nt.nodes['Principled BSDF']; a = b.inputs['Base Color'].links[0].from_socket; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'iguala'; mx.inputs[7].default_value = (*(s.piel * V(.92, .84, .80)), 1); nt.links.new(at.outputs['Fac'], mx.inputs[0]); nt.links.new(a, mx.inputs[6]); nt.links.new(mx.outputs[2], b.inputs['Base Color']); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'tinte'; hs = [n for n in nt.nodes if n.type == 'HUE_SAT'][0]; hs.inputs['Value'].default_value = 1; hs.inputs['Saturation'].default_value = 1; mu = nt.nodes.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; mu.clamp_result = False; nt.links.new(hs.outputs[0], mu.inputs[6]); nt.links.new(at.outputs['Color'], mu.inputs[7]); nt.links.new(mu.outputs[2], mx.inputs[6]); s.ob['cuerpo'].data.attributes.new('tinte', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[s.tinte, np.ones(len(s.tinte))].astype('f4').ravel()); s.ob['cuerpo'].data.attributes.new('iguala', 'FLOAT', 'POINT').data.foreach_set('value', s.iguala.astype('f4'))
        # cara pintada del gesto, proyectada de frente sobre la malla en reposo
        import os; s.caras = os.environ.get('CARAS', '/tmp/art/caras'); s.cv = d['cv']; m = material('cara', .62, brillo=.25); s.mat['cara'] = m; s.nuevo('cara', s.cv, d['ct'], np.ones((len(s.cv), 3)), 'cara'); me = s.ob['cara'].data
        q = d['cproy'][d['ct'].ravel()]; me.uv_layers.new(name='cara').data.foreach_set('uv', np.c_[(q[:, 0] + .36) / .72, (q[:, 1] - 2.11) / .92].astype('f4').ravel()); me.attributes.new('alfa', 'FLOAT', 'POINT').data.foreach_set('value', d['ca'].astype('f4')); s.icara = {g: bpy.data.images.load(f'{s.caras}/{g}.png') for g in CARA}
        nt = m.node_tree; b = nt.nodes['Principled BSDF']; s.ncara = nt.nodes.new('ShaderNodeTexImage'); s.ncara.image = s.icara['normal']; at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'alfa'; nt.links.new(s.ncara.outputs[0], b.inputs['Base Color']); nt.links.new(at.outputs['Fac'], b.inputs['Alpha'])
        for n in ('fondo', 'dsup', 'dinf', 'lengua', *(a + k for a in ('ojo', 'psup', 'pinf') for k in 'CL')): s.ob[n].hide_render = True
        # superficie de la cara: x en (y, z)
        f = s.v[(s.v[:, 0] > .05) & (s.v[:, 2] > J['cabeza'][2])]; s.xcara = lambda y, z: f[np.argsort((f[:, 1] - y) ** 2 + (f[:, 2] - z) ** 2)[:6], 0].max()
        s.xojo = {k: s.xcara(q * o['y'], o['z']) - o['hondo'] for k, q in (('C', -1), ('L', 1))}
    def nudillos(s, k):
        """Hacia dónde apunta el puño en la malla (sale colgando de la postura en A): sirve para ponerlo recto con el antebrazo."""
        o = s.J['mano' + k]; q = s.v[s.w['mano' + k][:, 0] > .95] - o; a = q.mean(0); a /= norm(a); return o + q[np.argsort(q @ a)[-max(60, len(q) // 5):]].mean(0)
    def huesos(s, P):
        J, L1, L2 = s.J, norm(s.J['muslo' + 'C'] - s.J['piernaC']), norm(s.J['piernaC'] - s.J['pieC']); P = dict(P); g = lambda k, d=0: P.get(k, d); C = {}; R3 = lambda a: rot('z', a[1]) @ rot('y', a[0]) @ rot('x', a[2]); T = {}
        C['pelvis'] = R3(g('pelvis', (0, 0, 0))); o0 = J['pelvis'] + V(g('x', 0), 0, g('z', 0)); alt = J['pieC'][2]
        for k, s_ in (('C', -1), ('L', 1)):
            if 'suelo' + k not in P: continue
            x, al, gi, *sep = P['suelo' + k]; a = np.radians(gi); G = C['pelvis']; t = V(x - .04, s_ * (sep[0] if sep else .27) * 1.12, al + alt * np.cos(a) + (.17 * np.sin(a) if a > 0 else .40 * np.sin(-a))); h = o0 + G @ (J['muslo' + k] - J['pelvis']); d = G.T @ (t - h); L = min(norm(d), (L1 + L2) * .998); d = d * L / norm(d)
            th = np.pi - np.arccos(np.clip((L1 ** 2 + L2 ** 2 - L ** 2) / (2 * L1 * L2), -1, 1)); zc = L1 + L2 * np.cos(th); b = np.arcsin(np.clip(d[1] / zc, -1, 1)); f = np.arctan2(d[0], d[2]) - np.arctan2(-L2 * np.sin(th), -zc * np.cos(b)); f = (f + np.pi) % (2 * np.pi) - np.pi
            P['muslo' + k] = (np.degrees(-f), np.degrees(b) * s_); P['rodilla' + k] = np.degrees(th); P['pie' + k] = gi + g('pelvis', (0, 0, 0))[0] + np.degrees(f + th)
        C['pecho'] = C['pelvis'] @ R3(g('pecho', (0, 0, 0))); cb = g('cabeza', (0, 0, 0)); C['cabeza'] = C['pecho'] @ R3((cb[0], cb[1] + getattr(s.C, 'GIRO', 0), cb[2]))
        for k, s_ in (('C', -1), ('L', 1)):
            b = g('brazo' + k, (0, 12, 0)); m = g('muneca' + k, (0, 0)); m = (m[0] + s.C.__dict__.get('MUNECA', 17), m[1]); u = g('muslo' + k, (0, 4))
            C['brazo' + k] = C['pecho'] @ rot('y', -b[0]) @ rot('x', (b[1] + getattr(s.C, 'ABRE', 0)) * s_) @ rot('z', b[2] * s_); C['antebrazo' + k] = C['brazo' + k] @ rot('y', -g('codo' + k, 15)); C['mano' + k] = C['antebrazo' + k] @ rot('z', m[1] * s_) @ rot('y', -m[0])
            C['muslo' + k] = C['pelvis'] @ rot('y', -u[0]) @ rot('x', u[1] * s_); C['pierna' + k] = C['muslo' + k] @ rot('y', g('rodilla' + k, 3)); C['pie' + k] = C['pierna' + k] @ rot('y', -g('pie' + k, 0))
        for b in ORDEN:
            G = C[b] @ s.A[b].T; o = o0 if b == 'pelvis' else T[PADRE[b]][1] + T[PADRE[b]][0] @ (J[b] - J[PADRE[b]]); T[b] = (G, o, J[b])
        s.CAN = C; return T
    def gestua(s, g, mira):
        """Deforma la cara en reposo: cejas, mandíbula y comisuras. Devuelve la malla y la función de la mandíbula."""
        c, B, Q = CARA[g], s.C.BOCA, s.C.CEJA; v = s.v.copy(); x, y, z = s.v.T; fr = ss(.02, .12, x) * (z > s.J['cabeza'][2] - .3)
        for q, (h, inn) in ():
            u = (y * q - Q['y']) / Q['sy']; m = np.exp(-np.maximum(0, np.abs(u) - .7) ** 2 * 5) * np.exp(-((z - Q['z']) / Q['sz']) ** 2 * (.55 if h + inn > 0 else 1)) * fr * ss(-.004, .012, y * q); v[:, 2] += m * (h + inn * np.clip(.5 - u * .6, 0, 1))
        s.ncara.image = s.icara[g]; k = BARBILLA.get(g, 0); s.cvg = s.cv + V(.25, 0, -1) * (k * ss(2.52, 2.36, s.cv[:, 2]))[:, None]; return s.v + V(.25, 0, -1) * (k * ss(2.52, 2.36, z) * s.w['cabeza'][:, 0])[:, None], None
        a = np.radians(c['abre']); bx, bz = B['bisagra']; an = B['ancho']
        def baja(p, w): p = np.asarray(p, float); r = p - V(bx, 0, bz); k = rot('y', np.degrees(a)); return p + ((r @ k.T) - r) * np.reshape(w, (-1, 1))
        dentro = 1 - ss(an * .72, an * 1.02, np.abs(y)); blando = ss(B['z'] + .035, B['z'] - .10, z); w = (dentro * s.ab + (1 - dentro) * blando) * ss(-.02, .13, x) * (z < B['z'] + .06) * s.w['cabeza'][:, 0]; w = np.where((s.ab == 0) & (dentro > .5), 0, w)
        v = baja(v, w); com = np.exp(-((np.abs(y) - an) / .05) ** 2 - ((z - B['z']) / .06) ** 2) * fr; v[:, 2] += com * c['curva']; v[:, 1] *= 1 - (1 - c.get('estrecha', 1)) * np.exp(-(y / .14) ** 2 - ((z - B['z']) / .10) ** 2) * fr * .8
        return v, baja
    def ojos(s, g, mira, X, bizco=0):
        c, o = CARA[g], s.C.OJO; r = o['r']
        for n in ('ojo', 'psup', 'pinf'):
            for k in 'CL': s.ob[n + k].hide_render = g in s.C.NEUTRA
        if g in s.C.NEUTRA: return
        for k, q in (('C', -1), ('L', 1)):
            p = V(s.xojo[k], q * o['y'], o['z']); mx = mira[0] - q * .3 * c.get('bizco', 0); d = V(1, np.sin(mx), np.sin(mira[1])); d /= norm(d); l = np.cross(V(0, 0, 1), d); l /= norm(l); e = s.esf @ np.stack([d, l, np.cross(d, l)]); a = np.arccos(np.clip(e @ d, -1, 1)); f = c['pup'] ** .5
            col = np.where((a < .26 * f)[:, None], V(.004, .003, .003), np.where((a < .50 * f)[:, None], V(.13, .045, .012), np.where((a < .57 * f)[:, None], V(.02, .009, .005), V(.80, .78, .74)))); n = V(.88, -.30, .36); col[np.arccos(np.clip(e @ (n / norm(n)), -1, 1)) < .13] = 1.; s.pon('ojo' + k, X(p + e * r), col); sup = c.get('sup2', c['sup']) if k == 'L' else c['sup']
            for nn, a0, a1 in (('psup', 175, 78 - 130 * sup), ('pinf', -175, -72 + 120 * c['inf'])):
                t, u = np.meshgrid(np.linspace(a0, a1, 14), np.linspace(-1, 1, 22), indexing='ij'); u = np.arcsin(u * .995); an = np.radians(t); rr = r * 1.07 + .004 * (np.arange(14)[:, None] > 11); pl = np.stack([np.cos(u) * np.cos(an), np.sin(u), np.cos(u) * np.sin(an)], -1) * rr[..., None]; cc = np.tile(s.piel * V(.74, .56, .48), (308, 1)); cc[12 * 22:] *= .35 if nn == 'psup' else .7; s.pon(nn + k, X(p + pl.reshape(-1, 3)), cc)
    def boca(s, g, baja, X):
        c, B = CARA[g], s.C.BOCA; an, z0, xd = B['ancho'], B['z'], B['dientes']; ab = c['abre'] > 0
        u, w = np.meshgrid(np.linspace(-1, 1, 20), np.linspace(-1, 1, 20), indexing='ij'); q = np.stack([B['fondo'] - .05 * (1 - u * u) * (1 - w * w), u * (an + .015), z0 - .055 + w * .085], -1).reshape(-1, 3); s.pon('fondo', X(q if ab else q * 0 + V(.05, 0, z0)))
        def fila(n, za, zb, on, w):
            a, h = np.meshgrid(np.linspace(-1, 1, 24), np.linspace(0, 1, 9), indexing='ij'); yy = a * an * .93; p = np.stack([xd - 3.2 * yy ** 2 + .006 * np.sin(h * np.pi), yy, za + (zb - za) * h], -1).reshape(-1, 3); jun = np.abs((a * 3.6 + 50) % 1 - .5) > .455; s.pon(n, X(baja(p, w)) if on else X(p * 0 + V(.05, 0, z0)), np.where(jun.reshape(-1, 1), V(.40, .36, .30), V(1, .97, .88)))
        ju = c.get('juntos', 0); alt = 2 * np.sin(np.radians(c['abre'])) * .27 if ju else .03; fila('dsup', z0 + .012, z0 - (alt * .27 if ju else .026), ab, 0); fila('dinf', z0 - .02, z0 + (alt * .22 if ju else .004), ab and (ju or c['abre'] > 15), 1)
        l = c.get('lengua', 0); e = s.esf * (V(.07, an * .60, .020) if l == 1 else V(.030, .036, .066)) + (V(xd - .06, 0, z0 - .012) if l == 1 else V(xd + .062, .006, z0 - .030)); s.pon('lengua', X(baja(e, 1)) if l else X(e * 0 + V(.05, 0, z0)), np.tile(V(.55, .075, .07), (960, 1)))
    def posa(s, P, gesto='normal', mira=(0, 0), manos=None, giro=-42, barril=None):
        J, C = s.J, s.C; T = s.huesos(P); Y = rot('z', giro + P.get('giro', 0)); ap = P.get('aplasta', 1); esc = {'cabeza': C.CABEZA, 'manoC': C.MANO, 'manoL': C.MANO}; esc = {b: esc.get(b, 1) * P.get('escala', {}).get(b, 1) for b in ORDEN}; vu = rot('y', P.get('vuelta', 0)); cv = V(0, 0, 1.35)
        def fin(v): v = (v - cv) @ vu.T + cv if P.get('vuelta') else v; gd = getattr(C, 'GORDO', 1.07); v = v * V(gd / ap ** .5, gd / ap ** .5, ap); return v @ Y.T + V(P.get('dx', 0), 0, P.get('dz', 0))
        def X(b): G, o, j = T[b]; return lambda v: fin(((np.asarray(v) - j) * esc[b]) @ G.T + o)
        s.fin, s.T = fin, T; v, baja = s.gestua(gesto, mira); s.pon('cuerpo', sum(w * X(b)(v) for b, w in s.w.items())); s.pon('cara', X('cabeza')(s.cvg));
        llevan = {n: k for n, k in (barril or {}).items()}  # {'pesa': 'C', 'petaca': 'L'}
        for n, v in s.obj.items():
            s.ob[n].hide_render = n not in llevan
            if n in llevan and llevan[n] == 'B': s.pon(n, X('cabeza')(v + C.LABIO)); s.brasa = s.fin(s.T['cabeza'][0] @ (C.CABEZA * (v[-1] + C.LABIO - J['cabeza'])) + s.T['cabeza'][1]); continue
            if n in llevan: k = llevan[n]; s.pon(n, fin(v * P.get('pesa', 1) @ s.CAN['mano' + k].T + T['mano' + k][1]) if n == 'pesa' else fin(v @ s.CAN['mano' + k].T + T['mano' + k][1]))
    def mano(s, k): return s.pixel(s.fin(s.T['mano' + k][1] + s.CAN['mano' + k] @ V(0, 0, -.22)))

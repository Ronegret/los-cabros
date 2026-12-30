"""Medidas de Rodrigo sobre su malla (3 unidades de alto, mira a +X): articulaciones y rasgos de la cara."""
from escultor import V
J = {'pelvis': V(-.03, 0, 1.20), 'pecho': V(-.04, 0, 1.52), 'cabeza': V(-.06, 0, 2.40)}
for k, s in (('C', -1), ('L', 1)):
    J |= {'brazo' + k: V(-.08, s * .47, 2.13), 'antebrazo' + k: V(-.12, s * .66, 1.72), 'mano' + k: V(-.03, s * .745, 1.42), 'muslo' + k: V(-.03, s * .20, 1.14), 'pierna' + k: V(-.045, s * .30, .69), 'pie' + k: V(-.12, s * .375, .24)}
CABEZA = 1.38; BARBA = (2.44, .74)  # por debajo de esa altura la barba se acorta
NEUTRA = {'normal', 'decidido'}; MANO = 1.1; PINTADA = True; GIRO = -27
OJO = dict(y=.096, z=2.662, r=.060, hondo=.043)
CALVA = lambda v, c: (v[:, 2] > 2.60) & (c.min(-1) > .22)  # piel que se iguala de color (la textura trae la luz pintada)
CEJA = dict(y=.10, z=2.72, sy=.085, sz=.042)
BOCA = dict(z=2.484, ancho=.088, bisagra=(-.06, 2.56), fondo=.16, dientes=.222)
COLOR = dict(piel=(224, 148, 108), pelo=(108, 62, 36), pecho=(27, 23, 21), piernas=(98, 92, 40), pies=(226, 216, 196))  # colores medidos en la lámina aprobada
PELO = lambda c, v: ((c[:, 0] - c[:, 2] > .02) | (c.sum(-1) > .6)) & (v[:, 2] > 2.14) & (abs(v[:, 1]) < .36)  # lo que va con la cabeza (la barba cae sobre la camiseta negra)
def VINETA(d, cara, cosa):  # colores de su lámina
    import numpy as np, cv2; from comic import hexa
    H, a, r, w = cara.shape, d['alb'], d['rep'], d['zon']; z = r[..., 2]; l = cv2.medianBlur((a.max(-1) * 255).astype('u1'), 5) / 255.; m = cv2.GaussianBlur(a, (0, 0), 1.5); cal = m[..., 0] - m[..., 2]
    cab, bra, pie = w[..., 0] > .5, w[..., 1] > .5, w[..., 2] > .5; piel = (cal > .16) & (m[..., 0] > .34); k = np.full(H, 1)  # 1 camiseta
    k[bra & (piel | (z < 1.80))] = 2; k[pie & ~bra] = 3; k[(z < .235) & pie] = 4; k[cab] = 2; k[cab & ~((cal > .2) & (l > .52))] = 5; k[cosa] = 6; k[cara] = 2
    par = [('ffffff', 'ffffff'), ('4a4540', '2e221c'), ('edb78f', 'c28d71'), ('bba587', '927b65'), ('f8f4ea', 'c7c4c2'), ('554338', '3f2b21'), ('ffffff', 'a89a9a')]  # luz y sombra de cada zona, medidas en la lámina
    P = np.array([hexa(a) for a, _ in par], 'f4'); S = np.array([hexa(b) / hexa(a) for a, b in par], 'f4')
    c = P[k]; tat = (k == 2) & bra & (z > 1.36) & (l < cv2.blur(l.astype('f4'), (41, 41)) - .005) & (l < .6); c = np.where(tat[..., None], c * hexa('8a8788'), c); c = np.where((cosa | cara)[..., None], a, c); return c, S[k], k

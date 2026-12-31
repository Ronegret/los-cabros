"""Toño: chaqueta de cuero, pelo de punta y cigarro en la boca. Cuerpo con el dibujo ya proyectado (3 unidades de alto, mira a +X)."""
from escultor import V
J = {'pelvis': V(-.04, 0, 1.20), 'pecho': V(-.05, 0, 1.50), 'cabeza': V(-.02, 0, 2.17)}
for k, s in (('C', -1), ('L', 1)):
    J |= {'brazo' + k: V(-.06, s * .36, 1.98), 'antebrazo' + k: V(-.03, s * .54, 1.62), 'mano' + k: V(.13, s * .63, 1.25), 'muslo' + k: V(-.03, s * .19, 1.12), 'pierna' + k: V(-.02, s * .30, .68), 'pie' + k: V(-.09, s * .40, .26)}
CABEZA = 1.04; MANO = 1.15; PINTADA = True; GIRO = -27; NEUTRA = {'normal', 'decidido'}; SEP = .38; ABRE = 0; GORDO = 1.05; DZ = -.13; DB = -.10
OJO = dict(y=.13, z=2.53, r=.05, hondo=.04); CEJA = dict(y=.13, z=2.66, sy=.08, sz=.04); BOCA = dict(z=2.31, ancho=.08, bisagra=(-.06, 2.36), fondo=.16, dientes=.22)
PLANA = dict(col=('c4865a', 'a0663f', '40302a', '2a1f1b'), ojos=(136, 400, 610, 600), boca=(215, 640, 505, 800), luz=100, negro=34, piel=70, gris=48, labio=999, blanco=(112, 78), pupila=46, iris='6f9a52')
MARCO = (.205, .245, 2.19, 2.22, 2.74, 2.80); CORTE = 2.42
PELO = lambda c, v: (v[:, 0] > .08) & (v[:, 2] > 2.13) & (c[:, 0] > .42) & (c[:, 0] > c[:, 2] * 1.35)
FUERA = lambda c, v: (v[:, 2] < 2.29) & (c[:, 0] < .42)  # el cuello de la chaqueta va con el pecho
ARMA, VASO = 'cigarro', 'botellin'; LABIO = V(.30, .035, 2.295)  # el cigarro cuelga de aquí
LINEA = ((1.0, .43), (1.1, .39), (1.2, .42), (1.3, .43), (1.4, .42), (1.5, .39), (1.6, .375), (1.7, .37), (1.8, .36), (1.9, .34), (2.0, .31), (2.1, .28))
from cuerpos.comun import *
def LIMPIA(v, w):
    x, y, z = v.T; m = w['manoC'] + w['manoL']
    return [('manos', (m > .8) & (z < 1.20), lambda c: ~es_piel(c) & ~oscuro(c) | es_azul(c), es_piel)]
def VINETA(d, cara, cosa):  # chaqueta marrón, camiseta cruda, vaqueros con vuelta y botas
    import numpy as np, cv2; from comic import hexa
    H, a, r, w = cara.shape, d['alb'], d['rep'], d['zon']; z, y = r[..., 2], np.abs(r[..., 1]); m = cv2.GaussianBlur(a, (0, 0), 2.5); cal, l = m[..., 0] - m[..., 2], m.max(-1)
    cab, bra, pie = w[..., 0] > .5, w[..., 1] > .5, w[..., 2] > .5; k = np.full(H, 1); k[~bra & (r[..., 0] > .05) & (y < .25) & (z > 1.18) & (l > .42)] = 6; k[~bra & ~cab & (r[..., 0] > .02) & (y < .2) & (z > 2.02) & (cal > .22)] = 2
    k[bra & (z < 1.235)] = 2; k[(z < 1.19) & ~bra] = 3; k[(z < .385) & (z > .25) & pie] = 8; k[(z < .27) & pie] = 4; k[cab] = np.where((l > .42) & (cal > .12), 2, 5)[cab]; k[cab & (z < 2.29) & (l < .40) & (r[..., 0] < .1)] = 1; k[cosa] = 7; k[cara] = 2
    par = [('ffffff', 'ffffff'), ('5e4536', '422f25'), ('c4865a', 'a0663f'), ('4f7299', '365270'), ('7a4e2c', '56361f'), ('40302a', '2a1f1b'), ('d8cbb0', 'ab9d82'), ('ffffff', 'a89a9a'), ('86a5c4', '6384a4')]
    P = np.array([hexa(q) for q, _ in par], 'f4'); S = np.array([hexa(b) / hexa(q) for q, b in par], 'f4'); c = P[k]; return np.where((cosa | cara)[..., None], a, c), S[k], k

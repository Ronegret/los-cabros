"""Charles: ancho, capucha y barba. Cuerpo con el dibujo ya proyectado (3 unidades de alto, mira a +X)."""
from escultor import V
J = {'pelvis': V(.02, 0, 1.20), 'pecho': V(0, 0, 1.55), 'cabeza': V(.06, 0, 2.38)}
for k, s in (('C', -1), ('L', 1)):
    J |= {'brazo' + k: V(-.03, s * .50, 2.12), 'antebrazo' + k: V(0, s * .70, 1.74), 'mano' + k: V(.20, s * .745, 1.37), 'muslo' + k: V(.02, s * .24, 1.12), 'pierna' + k: V(.02, s * .37, .72), 'pie' + k: V(-.05, s * .44, .26)}
CABEZA = 1.22; MANO = 1.12; PINTADA = True; GIRO = -27; NEUTRA = {'normal', 'decidido'}; SEP = .50; ABRE = 7; GORDO = 1.03; DZ = .015
OJO = dict(y=.10, z=2.66, r=.05, hondo=.04); CEJA = dict(y=.1, z=2.72, sy=.08, sz=.04); BOCA = dict(z=2.46, ancho=.08, bisagra=(-.06, 2.56), fondo=.16, dientes=.22)
PLANA = dict(col=('f0b592', 'dda080', '5b3a26', '432a1b'), ojos=(225, 325, 500, 425), boca=(245, 500, 475, 640))
MARCO = (.150, .205, 2.235, 2.29, 2.80, 2.86); CORTE = 2.585
PELO = lambda c, v: (v[:, 0] > .13) & (v[:, 2] > 2.235) & (abs(v[:, 1]) < .24) & ((c.sum(-1) < 1.02) | (c[:, 0] - c[:, 2] > .30)) & ~((c[:, 0] > .45) & (c[:, 0] < .70) & (c[:, 0] - c[:, 2] > .2))
FUERA = lambda c, v: (v[:, 2] < 2.56) & ((v[:, 0] < -.06) | (abs(v[:, 1]) > .235))  # capucha: va con el pecho
ARMA, VASO = 'mando', 'lata'
LINEA = ((1.0, .53), (1.2, .50), (1.35, .53), (1.5, .51), (1.6, .56), (1.7, .58), (1.8, .53), (1.9, .51), (2.0, .46), (2.1, .42))
from cuerpos.comun import *
def LIMPIA(v, w):
    x, y, z = v.T; m = w['manoC'] + w['manoL']
    return [('manos', (m > .8) & (z < 1.28), lambda c: ~es_piel(c) & ~oscuro(c) | es_azul(c), es_piel),
            ('axilas', (w['cabeza'] < .1) & (z > 1.3) & (z < 2.1) & (abs(y) > .36) & (m < .1), lambda c: c.max(-1) < .19, lambda c: (c[..., 0] > c[..., 2] * 1.5) & (c.max(-1) > .35))]
def VINETA(d, cara, cosa):  # sudadera marrón, camiseta gris, vaqueros y botas
    import numpy as np, cv2; from comic import hexa
    H, a, r, w = cara.shape, d['alb'], d['rep'], d['zon']; z, y = r[..., 2], np.abs(r[..., 1]); m = cv2.GaussianBlur(a, (0, 0), 2.5); cal, l = m[..., 0] - m[..., 2], m.max(-1)
    cab, bra, pie = w[..., 0] > .5, w[..., 1] > .5, w[..., 2] > .5; k = np.full(H, 1); k[(cal < .15) & ~bra & (r[..., 0] > .1) & (y < .30) & (z > 1.24)] = 6
    k[bra & (z < 1.335)] = 2; k[bra & (z < 1.40) & (l > .66)] = 2; k[(z < 1.24) & ~bra & (cal < .06)] = 3; k[(z < .235) & pie] = 4; k[cab] = np.where((l > .62) & (cal > .16), 2, 5)[cab]; k[cab & (z < 2.56) & (cal > .2) & (l < .62) & (y > .23)] = 1; k[cosa] = 7; k[cara] = 2
    par = [('ffffff', 'ffffff'), ('b8763a', '8a5226'), ('f0b592', 'c88a6e'), ('4a6f9e', '304c74'), ('5a4334', '3a2a20'), ('5b3a26', '3c2517'), ('b9bcc0', '8d9096'), ('ffffff', 'a89a9a')]
    P = np.array([hexa(q) for q, _ in par], 'f4'); S = np.array([hexa(b) / hexa(q) for q, b in par], 'f4'); c = P[k]; return np.where((cosa | cara)[..., None], a, c), S[k], k

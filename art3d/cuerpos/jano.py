"""Jano: tenista, gorra hacia atrás. Cuerpo con el dibujo ya proyectado (3 unidades de alto, mira a +X)."""
from escultor import V
J = {'pelvis': V(-.03, 0, 1.24), 'pecho': V(-.04, 0, 1.55), 'cabeza': V(-.04, 0, 2.35)}
for k, s in (('C', -1), ('L', 1)):
    J |= {'brazo' + k: V(-.10, s * .38, 2.10), 'antebrazo' + k: V(-.10, s * .53, 1.76), 'mano' + k: V(.02, s * .61, 1.44), 'muslo' + k: V(-.03, s * .18, 1.20), 'pierna' + k: V(-.03, s * .28, .78), 'pie' + k: V(-.08, s * .37, .27)}
CABEZA = 1.18; MANO = 1.15; PINTADA = True; GIRO = -27; NEUTRA = {'normal', 'decidido'}; SEP = .36; ABRE = 0; GORDO = 1.05; DZ = -.02
OJO = dict(y=.10, z=2.635, r=.05, hondo=.04); CEJA = dict(y=.1, z=2.71, sy=.08, sz=.04); BOCA = dict(z=2.465, ancho=.08, bisagra=(-.06, 2.52), fondo=.16, dientes=.22)
MARCO = (.150, .190, 2.345, 2.385, 2.73, 2.765); CORTE = 2.52
AZUL = lambda c: c[:, 2] > c[:, 0] + .08
PELO = lambda c, v: (v[:, 0] > .02) & (v[:, 2] > 2.33) & (abs(v[:, 1]) < .22) & ~AZUL(c)
FUERA = lambda c, v: (v[:, 2] < 2.42) & AZUL(c)
ARMA, VASO = 'raqueta', 'pelota'
LINEA = ((1.0, .50), (1.1, .43), (1.2, .42), (1.4, .42), (1.5, .38), (1.6, .34), (1.7, .35), (1.8, .345), (1.9, .37), (2.0, .33), (2.1, .30))
from cuerpos.comun import *
def LIMPIA(v, w):
    x, y, z = v.T; m = w['manoC'] + w['manoL']
    return [('manos', (m > .8) & (z < 1.36), lambda c: ~es_piel(c) & ~oscuro(c) | es_azul(c), es_piel),
            ('sienes', (w['cabeza'] > .9) & (z > 2.36) & (z < 2.70) & (x > -.10) & (abs(y) < .205), lambda c: (sat(c) < .24) & (c.max(-1) > .5), es_piel)]

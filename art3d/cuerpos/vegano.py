"""El Vegano: fino, chándal azul. Cuerpo con el dibujo ya proyectado (3 unidades de alto, mira a +X)."""
from escultor import V
J = {'pelvis': V(-.03, 0, 1.24), 'pecho': V(-.04, 0, 1.55), 'cabeza': V(-.02, 0, 2.31)}
for k, s in (('C', -1), ('L', 1)):
    J |= {'brazo' + k: V(-.06, s * .36, 2.08), 'antebrazo' + k: V(-.05, s * .53, 1.74), 'mano' + k: V(.06, s * .63, 1.41), 'muslo' + k: V(-.03, s * .17, 1.18), 'pierna' + k: V(-.04, s * .27, .74), 'pie' + k: V(-.10, s * .375, .26)}
CABEZA = 1.18; MANO = 1.15; PINTADA = True; GIRO = -27; NEUTRA = {'normal', 'decidido'}; SEP = .36; ABRE = 0; GORDO = 1.05; DZ = -.04
OJO = dict(y=.10, z=2.615, r=.05, hondo=.04); CEJA = dict(y=.1, z=2.71, sy=.08, sz=.04); BOCA = dict(z=2.45, ancho=.08, bisagra=(-.06, 2.50), fondo=.16, dientes=.22)
MARCO = (.150, .195, 2.315, 2.355, 2.79, 2.835); CORTE = 2.505
ROJO = lambda c: (c[:, 0] > .45) & (c[:, 1] < .33)
PELO = lambda c, v: (v[:, 0] > .02) & (v[:, 2] > 2.29) & (abs(v[:, 1]) < .22) & ~ROJO(c) & (c[:, 0] > c[:, 2])
FUERA = lambda c, v: (v[:, 2] < 2.37) & (ROJO(c) | (c[:, 2] > c[:, 0] + .05))
ARMA, VASO = 'apio', 'batido'
LINEA = ((1.0, .49), (1.1, .48), (1.2, .43), (1.3, .43), (1.4, .42), (1.5, .375), (1.6, .34), (1.7, .335), (1.8, .36), (1.9, .38), (2.0, .34), (2.1, .30))
from cuerpos.comun import *
def LIMPIA(v, w):
    x, y, z = v.T; m = w['manoC'] + w['manoL']; b = w['brazoC'] + w['brazoL'] + w['antebrazoC'] + w['antebrazoL'] + m
    return [('manos', (m > .8) & (z < 1.33), lambda c: ~es_piel(c) & ~oscuro(c) | es_azul(c), es_piel),
            ('sienes', (w['cabeza'] > .9) & (z > 2.34) & (z < 2.76) & (x > -.10) & (abs(y) < .205), lambda c: (sat(c) < .24) & (c.max(-1) > .5), es_piel),
            ('mangas', (w['cabeza'] < .1) & (z > 1.36) & (z < 2.17) & (abs(y) > .17) & (m < .1) & ~((b > .5) & (z < 1.52)), lambda c: (c[..., 0] > c[..., 2] * 1.06) | (c.max(-1) < .22) | ((c[..., 1] > c[..., 2] * .9) & (sat(c) > .2)), es_azul)]
